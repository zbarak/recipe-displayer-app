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
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-sm font-medium text-muted-foreground shadow-2xs transition-colors hover:border-primary/40 hover:text-foreground active:scale-95"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              All folders
            </button>
          </div>
        )}

        <div className="hidden flex-col items-start gap-2 text-left lg:flex">
          <h1 className="pb-0.5 font-serif text-4xl font-bold tracking-tight text-stone-900" dir="auto">
            {heading}
          </h1>
          <p className="max-w-xl text-lg text-stone-500" dir="auto">
            {subheading}
          </p>
        </div>

        <div className="relative hidden h-px w-full bg-stone-200 lg:block">
          <div className="absolute top-0 left-0 -mt-[1px] h-[3px] w-24 rounded-full bg-primary" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-left">{filters}</div>

          {isHomeView && totalRecipesCount > 0 && (
            <button
              type="button"
              onClick={onShowAllRecipes}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-sm"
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
            <div className="flex items-center gap-2.5 border-b border-border/70 pb-3" dir="ltr">
              <FolderOpen className="size-5 text-primary" aria-hidden="true" />
              <h2
                id="folders-heading"
                className="font-serif text-xl font-semibold text-foreground lg:text-2xl"
              >
                Categories
              </h2>
              <span className="rounded-full bg-muted/60 px-2.5 py-0.5 text-sm font-medium text-muted-foreground tabular-nums">
                {folders.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 xl:grid-cols-3">
              {folders.map((folder) => (
                <CategoryFolderCard
                  key={folder.name}
                  name={folder.name}
                  count={folder.count}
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
              <div
                className="flex items-center justify-between gap-3 border-b border-border/70 pb-3"
                dir="ltr"
              >
                <div className="flex items-center gap-2.5">
                  <Clock className="size-5 text-primary" aria-hidden="true" />
                  <h2
                    id="recent-heading"
                    className="font-serif text-xl font-semibold text-foreground lg:text-2xl"
                  >
                    Recently viewed
                  </h2>
                  <span className="rounded-full bg-muted/60 px-2.5 py-0.5 text-sm font-medium text-muted-foreground tabular-nums">
                    {recentRecipes.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClearRecent}
                  className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground hover:underline"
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
          <div className="flex items-center gap-3 border-b border-border/70 pb-3" dir="ltr">
            <h2
              id="feed-heading"
              className="font-serif text-xl font-semibold text-foreground lg:text-2xl"
              dir="auto"
            >
              <span className="lg:hidden">{heading}</span>
              <span className="hidden lg:inline">Recipes</span>
            </h2>
            <span
              className="rounded-full bg-muted/60 px-2.5 py-0.5 text-sm font-medium text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              {recipes.length}
            </span>
          </div>

          {recipes.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
              <SearchX className="size-8 text-muted-foreground" aria-hidden="true" />
              <p className="font-medium">{emptyTitle}</p>
              <p className="max-w-xs text-sm text-pretty text-muted-foreground">
                {emptyDescription}
              </p>
              <Button variant="outline" onClick={onReset} className="mt-2">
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
