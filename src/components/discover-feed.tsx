import { ArrowLeft, Clock, FolderOpen, LayoutGrid, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import type { Recipe } from '@/lib/recipes'
import { CategoryFolderCard } from './category-folder-card'
import { RecipeCard } from './recipe-card'

export type CategoryFolder = {
  name: string
  count: number
  previewImages: string[]
}

type DiscoverFeedProps = {
  isHomeView: boolean
  folders: CategoryFolder[]
  recentRecipes: Recipe[]
  totalRecipesCount: number
  recipes: Recipe[]
  heading: string
  subheading: string
  filters: ReactNode
  emptyTitle: string
  emptyDescription: string
  onSelectCategory: (category: string) => void
  onShowAllRecipes: () => void
  onBackToFolders: () => void
  onClearRecent: () => void
  onOpen: (id: string) => void
  onReset: () => void
}

export function DiscoverFeed({
  isHomeView,
  folders,
  recentRecipes,
  totalRecipesCount,
  recipes,
  heading,
  subheading,
  filters,
  emptyTitle,
  emptyDescription,
  onSelectCategory,
  onShowAllRecipes,
  onBackToFolders,
  onClearRecent,
  onOpen,
  onReset,
}: DiscoverFeedProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 py-5 animate-in fade-in duration-300 sm:px-6 sm:py-7 lg:gap-9 lg:px-10 lg:py-10">
      {/* Top header & Tags dropdown */}
      <div className="flex flex-col gap-4" dir="ltr">
        {!isHomeView && (
          <div>
            <button
              type="button"
              onClick={onBackToFolders}
              className="inline-flex items-center gap-1.5 rounded-full border border-moss-deep/65 bg-secondary/80 px-3.5 py-1.5 text-sm font-medium text-moss-ink shadow-2xs transition-colors hover:border-moss-deep hover:bg-secondary active:scale-95"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              All folders
            </button>
          </div>
        )}

        <div className="hidden flex-col items-start gap-1.5 text-left lg:flex">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-moss-ink/75 uppercase">
            Personal Kitchen Archive
          </span>
          <h1 className="font-serif text-4xl font-bold tracking-tight text-rust sm:text-5xl" dir="auto">
            {heading}
          </h1>
          <p className="max-w-xl font-serif text-xl italic text-muted-foreground" dir="auto">
            {subheading}
          </p>
        </div>

        <div className="relative hidden h-px w-full bg-moss/80 lg:block">
          <div className="absolute top-0 left-0 -mt-[1px] flex items-center">
            <span className="h-[3px] w-20 rounded-l-full bg-primary" />
            <span className="h-[3px] w-10 rounded-r-full bg-moss-deep" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-left">{filters}</div>

          {isHomeView && totalRecipesCount > 0 && (
            <button
              type="button"
              onClick={onShowAllRecipes}
              className="inline-flex items-center gap-1.5 rounded-full border border-moss-deep/55 bg-secondary/65 px-3.5 py-1.5 text-xs font-medium text-moss-ink transition-colors hover:border-moss-deep hover:bg-secondary sm:text-sm"
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              All recipes ({totalRecipesCount})
            </button>
          )}
        </div>
      </div>

      {isHomeView ? (
        <>
          {/* Category Folders Section */}
          <section aria-labelledby="folders-heading" className="flex flex-col gap-4 sm:gap-5">
            <div className="flex items-center gap-3 pb-1" dir="ltr">
              <span className="flex size-7 items-center justify-center rounded-lg border border-moss/80 bg-secondary/80 text-moss-ink">
                <FolderOpen className="size-4" aria-hidden="true" />
              </span>
              <h2
                id="folders-heading"
                className="font-serif text-2xl font-semibold text-rust lg:text-3xl"
              >
                Recipe Folders
              </h2>
              <span className="rounded-full border border-moss/80 bg-secondary/85 px-2.5 py-0.5 text-xs font-semibold text-moss-ink tabular-nums">
                {folders.length}
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-moss via-border to-transparent" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 xl:grid-cols-3">
              {folders.map((folder, index) => (
                <CategoryFolderCard
                  key={folder.name}
                  name={folder.name}
                  count={folder.count}
                  index={index}
                  previewImages={folder.previewImages}
                  onOpen={() => onSelectCategory(folder.name)}
                />
              ))}
            </div>
          </section>

          {/* Recently Viewed Section */}
          {recentRecipes.length > 0 && (
            <section
              aria-labelledby="recent-heading"
              className="mt-2 flex flex-col gap-4 sm:gap-5"
            >
              <div className="flex items-center gap-3 pb-1" dir="ltr">
                <span className="flex size-7 items-center justify-center rounded-lg border border-moss/80 bg-secondary/80 text-moss-ink">
                  <Clock className="size-4" aria-hidden="true" />
                </span>
                <h2
                  id="recent-heading"
                  className="font-serif text-2xl font-semibold text-rust lg:text-3xl"
                >
                  Recently Viewed
                </h2>
                <span className="rounded-full border border-moss/80 bg-secondary/85 px-2.5 py-0.5 text-xs font-semibold text-moss-ink tabular-nums">
                  {recentRecipes.length}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-moss via-border to-transparent" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onClearRecent}
                  className="text-xs font-medium text-moss-ink/80 transition-colors hover:text-rust hover:underline"
                >
                  Clear
                </button>
              </div>

              <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
                {recentRecipes.map((recipe) => (
                  <li key={recipe.id}>
                    <RecipeCard recipe={recipe} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        /* Opened Folder / Filtered Recipes Section */
        <section aria-labelledby="feed-heading" className="flex flex-col gap-4 lg:gap-5">
          <div className="flex items-center gap-3 pb-1" dir="ltr">
            <h2
              id="feed-heading"
              className="font-serif text-2xl font-semibold text-rust lg:text-3xl"
              dir="auto"
            >
              <span className="lg:hidden">{heading}</span>
              <span className="hidden lg:inline">Recipes</span>
            </h2>
            <span
              className="rounded-full border border-moss/80 bg-secondary/85 px-2.5 py-0.5 text-xs font-semibold text-moss-ink tabular-nums"
              aria-live="polite"
            >
              {recipes.length}
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-moss via-border to-transparent" aria-hidden="true" />
          </div>

          {recipes.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-moss-deep/70 bg-secondary/35 px-6 py-16 text-center">
              <SearchX className="size-8 text-moss-ink/70" aria-hidden="true" />
              <p className="font-serif text-xl font-semibold text-rust">{emptyTitle}</p>
              <p className="max-w-xs text-sm text-pretty text-muted-foreground">
                {emptyDescription}
              </p>
              <Button variant="outline" onClick={onReset} className="mt-2 border-moss-deep/70 bg-card">
                Back to all folders
              </Button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
              {recipes.map((recipe) => (
                <li key={recipe.id}>
                  <RecipeCard recipe={recipe} onOpen={onOpen} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
