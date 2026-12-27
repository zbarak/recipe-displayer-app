import { useState, useMemo, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BookOpen, Layers } from 'lucide-react'
import { AppLogo } from '@/components/app-logo'
import { DiscoverSidebar } from '@/components/discover-sidebar'
import { DiscoverFeed } from '@/components/discover-feed'
import { MealPrepView } from '@/components/meal-prep/meal-prep-view'
import { RecipeTopBar } from '@/components/recipe-topbar'
import { RecipeView } from '@/components/recipe-view'
import { QuickFilters } from '@/components/quick-filters'
import {
  loadMealPrepBundle,
  readPersistedMealPrepState,
  writePersistedMealPrepState,
} from '@/lib/meal-prep'
import { cn } from '@/lib/utils'

const RECENT_STORAGE_KEY = 'culinary-notebook:recent-recipes'
const MAX_RECENT = 6

const CATEGORY_ORDER = [
  'Cakes',
  'Pies, Tarts & Crumbles',
  'Cookies & Bites',
  'Sweet Pastries',
  'Breads & Rolls',
  'Savory Mains',
  'Soups',
  'Sides',
  'Basics, Doughs & Fillings',
  'Ice Cream',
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

  const mode = searchParams.get('mode') === 'meal-prep' ? 'meal-prep' : 'recipes'
  const fromMealPrep = searchParams.get('from') === 'meal-prep'
  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || null
  const showAll = searchParams.get('all') === '1'
  const activeTags = useMemo(() => searchParams.getAll('tag'), [searchParams])

  const [recentIds, setRecentIds] = useState(() => readInitialRecentIds(activePath))

  // Meal Prep Bundle & Persistent Deck State
  const [mealPrepPool, setMealPrepPool] = useState(null)
  const [mealPrepAliases, setMealPrepAliases] = useState(null)
  const [mealPrepCards, setMealPrepCards] = useState([])
  const [mealPrepLoading, setMealPrepLoading] = useState(true)
  const [deckState, setDeckState] = useState(() => readPersistedMealPrepState())
  const [sidebarSuitJump, setSidebarSuitJump] = useState(null)

  useEffect(() => {
    let cancelled = false
    loadMealPrepBundle()
      .then((bundle) => {
        if (cancelled) return
        setMealPrepPool(bundle.pool)
        setMealPrepAliases(bundle.aliases)
        setMealPrepCards(bundle.cards)
      })
      .catch(() => {
        // Keep empty pool if _meal-prep isn't deployed yet
      })
      .finally(() => {
        if (!cancelled) setMealPrepLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const updateDeckState = useCallback((updater) => {
    setDeckState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      writePersistedMealPrepState(next)
      return next
    })
  }, [])

  const mealPrepHandCount = useMemo(() => {
    const validIds = mealPrepLoading ? null : new Set(mealPrepCards.map((c) => c.id))
    return {
      filled: deckState.slots.filter((s) => Boolean(s.cardId) && (!validIds || validIds.has(s.cardId))).length,
      total: deckState.slots.length,
    }
  }, [deckState.slots, mealPrepCards, mealPrepLoading])

  const suitSidebarItems = useMemo(
    () => [
      { id: 'all', label: 'All Cards', pip: '🃏', count: mealPrepCards.length },
      {
        id: 'protein',
        label: 'Proteins',
        pip: '🥩',
        count: mealPrepCards.filter((c) => c.suit === 'protein').length,
      },
      {
        id: 'carb',
        label: 'Carbs & Bases',
        pip: '🍚',
        count: mealPrepCards.filter((c) => c.suit === 'carb').length,
      },
      {
        id: 'veggie',
        label: 'Veggies & Sides',
        pip: '🥦',
        count: mealPrepCards.filter((c) => c.suit === 'veggie').length,
      },
      {
        id: 'soup',
        label: 'Soups & One-Pot',
        pip: '🍲',
        count: mealPrepCards.filter((c) => c.suit === 'soup').length,
      },
    ],
    [mealPrepCards],
  )

  const switchSectionMode = (targetMode) => {
    if (targetMode === 'meal-prep') {
      setSearchParams({ mode: 'meal-prep' })
    } else {
      setSearchParams({})
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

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
        next.delete('mode')
        next.delete('from')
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
      next.delete('mode')
      next.delete('from')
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
      next.delete('mode')
      next.delete('from')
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
      next.delete('mode')
      next.delete('from')
      const currentTags = next.getAll('tag')
      const newTags = typeof updater === 'function' ? updater(currentTags) : updater
      next.delete('tag')
      newTags.forEach((t) => next.append('tag', t))
      next.delete('recipe')
      return next
    })
  }

  const recordRecentRecipe = (id) => {
    if (!id) return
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

  const onSelectRecipe = (id) => {
    recordRecentRecipe(id)
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete('mode')
      next.delete('from')
      if (id) next.set('recipe', id)
      else next.delete('recipe')
      return next
    })
  }

  const onOpenRecipeFromMealPrep = (id) => {
    recordRecentRecipe(id)
    setSearchParams({ recipe: id, from: 'meal-prep' })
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

  // 3. Resolve recently viewed recipes against loaded index (auto-migrating moved folder paths by filename)
  const recentRecipes = useMemo(() => {
    const byId = new Map(allRecipes.map((r) => [r.id, r]))
    const byFilename = new Map(
      allRecipes.map((r) => [String(r.id || '').split('/').pop(), r]),
    )
    const seen = new Set()
    const resolved = []
    for (const id of recentIds) {
      const rec = byId.get(id) || byFilename.get(String(id || '').split('/').pop())
      if (rec && !seen.has(rec.id)) {
        seen.add(rec.id)
        resolved.push(rec)
      }
    }
    return resolved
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

  const effectiveSidebarMode = activePath && fromMealPrep ? 'meal-prep' : mode

  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-sidebar-border bg-sidebar lg:block">
        <DiscoverSidebar
          mode={effectiveSidebarMode}
          onModeChange={switchSectionMode}
          mealPrepHandCount={mealPrepHandCount}
          suitItems={suitSidebarItems}
          onSelectSuit={(suit) => {
            if (mode !== 'meal-prep' || activePath) {
              setSearchParams({ mode: 'meal-prep' })
            }
            setSidebarSuitJump(suit)
          }}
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
        {/* Mobile Section Navigation Bar (Recipes vs. Meal Prep) */}
        {!recipe && (
          <header
            dir="ltr"
            className="sticky top-0 z-30 flex w-full max-w-full items-center justify-between gap-2 border-b border-moss/75 bg-[#e6ece8]/90 px-3.5 py-2 backdrop-blur-md sm:px-6 lg:hidden"
          >
            <AppLogo onClick={resetFeed} compactOnMobile />
            <div
              role="tablist"
              aria-label="Website section"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-moss-deep/60 bg-sidebar-accent/80 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'recipes'}
                onClick={() => switchSectionMode('recipes')}
                className={cn(
                  'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap transition-all',
                  mode === 'recipes'
                    ? 'bg-card text-rust shadow-2xs'
                    : 'text-moss-ink/85',
                )}
              >
                <BookOpen className="size-3.5 shrink-0" />
                <span>Recipes</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'meal-prep'}
                onClick={() => switchSectionMode('meal-prep')}
                className={cn(
                  'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap transition-all',
                  mode === 'meal-prep'
                    ? 'bg-rust text-cream shadow-2xs'
                    : 'text-moss-ink/85',
                )}
              >
                <Layers className="size-3.5 shrink-0" />
                <span>Meal Prep</span>
                {mealPrepHandCount.filled > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 text-[11px] font-bold tabular-nums',
                      mode === 'meal-prep' ? 'bg-cream/20 text-cream' : 'bg-primary/15 text-rust',
                    )}
                  >
                    {mealPrepHandCount.filled}
                  </span>
                )}
              </button>
            </div>
          </header>
        )}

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
              fromMealPrep={fromMealPrep}
              onReturnToMealPrep={() => switchSectionMode('meal-prep')}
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
        ) : mode === 'meal-prep' ? (
          <main>
            <MealPrepView
              pool={mealPrepPool}
              aliases={mealPrepAliases}
              cards={mealPrepCards}
              loading={mealPrepLoading}
              deckState={deckState}
              onUpdateDeckState={updateDeckState}
              onOpenRecipe={onOpenRecipeFromMealPrep}
              externalSuitFilter={sidebarSuitJump}
              onClearExternalSuitFilter={() => setSidebarSuitJump(null)}
            />
          </main>
        ) : (
          <main>
            <DiscoverFeed
              isHomeView={isHomeView}
              folders={folders}
              recentRecipes={recentRecipes}
              totalRecipesCount={allRecipes.length}
              recipes={filtered}
              query={query}
              onQueryChange={setQuery}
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
        )}
      </div>
    </div>
  )
}
