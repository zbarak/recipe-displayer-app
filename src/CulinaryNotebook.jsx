import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DiscoverSidebar } from '@/components/discover-sidebar'
import { MobileFeedHeader } from '@/components/mobile-feed-header'
import { DiscoverFeed } from '@/components/discover-feed'
import { RecipeTopBar } from '@/components/recipe-topbar'
import { RecipeView } from '@/components/recipe-view'
import { QuickFilters } from '@/components/quick-filters'

const RECENT_STORAGE_KEY = 'culinary-notebook:recent-recipes'
const MAX_RECENT = 6

const CATEGORY_ORDER = [
  'Cookies',
  'Cakes & Tarts',
  'Breakfast & Pastries',
  'Breads & Doughs',
  'Savory Mains',
  'Soups & Sides',
]

function readInitialRecentIds(initialActivePath) {
  let saved = []
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (Array.isArray(parsed)) saved = parsed
  } catch {
    // Ignore storage errors
  }

  if (initialActivePath) {
    const next = [initialActivePath, ...saved.filter((id) => id !== initialActivePath)].slice(
      0,
      MAX_RECENT,
    )
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota / private mode errors
    }
    return next
  }

  return saved
}

export default function CulinaryNotebook({ recipeList, selectedRecipe, activePath }) {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || null
  const showAll = searchParams.get('all') === '1'
  const activeTags = useMemo(() => searchParams.getAll('tag'), [searchParams])

  const [recentIds, setRecentIds] = useState(() => readInitialRecentIds(activePath))

  const clearRecent = () => {
    setRecentIds([])
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  const setQuery = (q) => {
    const hadQuery = Boolean(searchParams.get('q'))
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (q) next.set('q', q)
        else next.delete('q')
        next.delete('recipe')
        return next
      },
      { replace: hadQuery && Boolean(q) },
    )
  }

  const setCategory = (c) => {
    if (c === null) {
      setSearchParams({})
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set('category', c)
      next.delete('all')
      next.delete('recipe')
      return next
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const showAllRecipes = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete('category')
      next.delete('recipe')
      next.set('all', '1')
      return next
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const setActiveTags = (updater) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      const currentTags = next.getAll('tag')
      const newTags = typeof updater === 'function' ? updater(currentTags) : updater
      next.delete('tag')
      newTags.forEach((t) => next.append('tag', t))
      next.delete('recipe')
      return next
    })
  }

  const onSelectRecipe = (id) => {
    if (id) {
      setRecentIds((prev) => {
        const next = [id, ...prev.filter((item) => item !== id)].slice(0, MAX_RECENT)
        try {
          localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next))
        } catch {
          // Ignore storage quota / private mode errors
        }
        return next
      })
    }
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (id) next.set('recipe', id)
      else next.delete('recipe')
      return next
    })
  }

  const [scale, setScale] = useState(1)
  const [cookingMode, setCookingMode] = useState(false)

  // 1. Complete metadata for all recipes from _index.json
  const allRecipes = useMemo(() => recipeList || [], [recipeList])

  // 2. Derive category folders (ordered nicely, with recipe counts and up to 3 preview photos)
  const folders = useMemo(() => {
    const grouped = new Map()
    for (const r of allRecipes) {
      if (!r.category) continue
      if (!grouped.has(r.category)) {
        grouped.set(r.category, { name: r.category, count: 0, previewImages: [] })
      }
      const entry = grouped.get(r.category)
      entry.count += 1
      if (r.images?.[0] && entry.previewImages.length < 3) {
        entry.previewImages.push(r.images[0])
      }
    }

    return Array.from(grouped.values()).sort((a, b) => {
      const ia = CATEGORY_ORDER.indexOf(a.name)
      const ib = CATEGORY_ORDER.indexOf(b.name)
      if (ia !== -1 && ib !== -1) return ia - ib
      if (ia !== -1) return -1
      if (ib !== -1) return 1
      return a.name.localeCompare(b.name)
    })
  }, [allRecipes])

  const categories = useMemo(
    () => folders.map(({ name, count }) => ({ name, count })),
    [folders],
  )

  // 3. Resolve recently viewed recipes against loaded index
  const recentRecipes = useMemo(() => {
    const byId = new Map(allRecipes.map((r) => [r.id, r]))
    return recentIds.map((id) => byId.get(id)).filter(Boolean)
  }, [allRecipes, recentIds])

  // 4. Filter recipes
  const filtered = useMemo(() => {
    let result = allRecipes
    if (category) {
      result = result.filter((r) => r.category === category)
    }
    if (activeTags.length > 0) {
      result = result.filter((r) => activeTags.every((t) => (r.tags || []).includes(t)))
    }
    if (query) {
      const q = query.toLowerCase()
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          (r.hebrew_title || '').toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          (r.tags || []).some((t) => t.toLowerCase().includes(q)),
      )
    }
    return result
  }, [allRecipes, category, query, activeTags])

  // 5. Compute tag counts for QuickFilters based on current category/query context
  const tagCounts = useMemo(() => {
    let baseList = allRecipes
    if (category) baseList = baseList.filter((r) => r.category === category)
    if (query) {
      const q = query.toLowerCase()
      baseList = baseList.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          (r.hebrew_title || '').toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          (r.tags || []).some((t) => t.toLowerCase().includes(q)),
      )
    }
    const counts = {}
    for (const r of baseList) {
      for (const t of r.tags || []) {
        counts[t] = (counts[t] || 0) + 1
      }
    }
    return counts
  }, [allRecipes, category, query])

  const isHomeView = !category && !showAll && !query.trim() && activeTags.length === 0

  const heading = isHomeView
    ? 'My Recipe Collection'
    : query.trim()
      ? 'Search results'
      : category
        ? category
        : activeTags.length === 1
          ? activeTags[0]
          : activeTags.length > 1
            ? 'Filtered recipes'
            : 'All recipes'

  const subheading = isHomeView
    ? 'Browse by category folder or filter by tags.'
    : query.trim()
      ? `Matching “${query.trim()}”${category ? ` in ${category}` : ''}`
      : category
        ? activeTags.length > 0
          ? `Filtered by ${activeTags.join(', ')} in ${category}.`
          : `Everything filed under ${category}.`
        : activeTags.length > 0
          ? `Matching ${activeTags.join(' + ')} across all folders.`
          : 'Every recipe in your collection.'

  const resetFeed = () => {
    setSearchParams({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const searchTag = (tag) => {
    setSearchParams({ tag })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goHome() {
    onSelectRecipe(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function exportHtml() {
    alert('Export HTML is coming in Phase 3!')
  }

  const normalizedSelectedRecipe = selectedRecipe ? { ...selectedRecipe } : null
  if (normalizedSelectedRecipe && normalizedSelectedRecipe.instructions) {
    normalizedSelectedRecipe.instructions = normalizedSelectedRecipe.instructions.map((section) => ({
      ...section,
      steps: section.steps
        ? section.steps.map((step) => (typeof step === 'string' ? { text: step, image: '' } : step))
        : [],
    }))
  }

  const recipe = normalizedSelectedRecipe
    ? {
        title: '',
        category: '',
        description: '',
        tags: [],
        images: [],
        ingredients: [],
        instructions: [],
        trial_notes: [],
        ...normalizedSelectedRecipe,
        id: activePath,
      }
    : null

  // Ensure scroll top on recipe load
  useEffect(() => {
    if (activePath) {
      window.scrollTo({ top: 0 })
    }
  }, [activePath])

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-sidebar-border bg-sidebar lg:block">
        <DiscoverSidebar
          query={query}
          onQueryChange={setQuery}
          categories={categories}
          totalCount={allRecipes.length}
          activeCategory={isHomeView ? null : (category ?? '__filtered__')}
          onSelectCategory={setCategory}
          onHome={resetFeed}
        />
      </aside>

      <div className="lg:pl-72">
        {recipe ? (
          <div
            key={recipe.id}
            className="animate-in fade-in slide-in-from-right-8 duration-300 ease-out lg:slide-in-from-right-0"
          >
            <RecipeTopBar
              recipe={recipe}
              cookingMode={cookingMode}
              onToggleCookingMode={() => setCookingMode((v) => !v)}
              onBack={goHome}
              onHome={resetFeed}
              onExport={exportHtml}
            />
            <main>
              <RecipeView
                key={recipe.id}
                recipe={recipe}
                scale={scale}
                onScaleChange={setScale}
                cookingMode={cookingMode}
                activeTags={activeTags}
                onTagClick={searchTag}
              />
            </main>
          </div>
        ) : (
          <>
            <MobileFeedHeader
              query={query}
              onQueryChange={setQuery}
              onHome={resetFeed}
            />
            <main>
              <DiscoverFeed
                isHomeView={isHomeView}
                folders={folders}
                recentRecipes={recentRecipes}
                totalRecipesCount={allRecipes.length}
                recipes={filtered}
                heading={heading}
                subheading={subheading}
                filters={
                  <QuickFilters
                    active={activeTags}
                    counts={tagCounts}
                    onToggle={(t) =>
                      setActiveTags((prev) =>
                        prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
                      )
                    }
                    onClear={() => setActiveTags([])}
                  />
                }
                emptyTitle="No recipes found"
                emptyDescription="Try adjusting your search or tag filters."
                onSelectCategory={setCategory}
                onShowAllRecipes={showAllRecipes}
                onBackToFolders={resetFeed}
                onClearRecent={clearRecent}
                onOpen={onSelectRecipe}
                onReset={resetFeed}
              />
            </main>
          </>
        )}
      </div>
    </div>
  )
}
