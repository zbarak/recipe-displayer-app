'use client'

import { useState, type ReactNode } from 'react'
import { ArrowLeft, Clock, FolderOpen, LayoutGrid, Search, SearchX, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Recipe } from '@/lib/recipes'
import { cn } from '@/lib/utils'
import { CategoryFolderCard } from './category-folder-card'
import { RecipeCard } from './recipe-card'

export type CategoryFolder = {
  name: string
  count: number
  previewImages: string[]
}

function WavyUnderline({ className, width = 124 }: { className?: string; width?: number }) {
  return (
    <svg
      width={width}
      height="10"
      viewBox="0 0 124 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('text-moss-deep', className)}
      aria-hidden="true"
    >
      <path
        d="M2 5.5C9.5 1.5 17 9.5 24.5 5.5C32 1.5 39.5 9.5 47 5.5C54.5 1.5 62 9.5 69.5 5.5C77 1.5 84.5 9.5 92 5.5C99.5 1.5 107 9.5 114.5 5.5C117.5 3.9 120 3.5 122 4.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ClosingSquiggle() {
  return (
    <div aria-hidden="true" className="mt-6 flex items-center justify-center pt-4 pb-2">
      <svg
        width="172"
        height="12"
        viewBox="0 0 172 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-moss-deep"
      >
        <path
          d="M2 6C10.5 1.5 19 10.5 27.5 6C36 1.5 44.5 10.5 53 6C61.5 1.5 70 10.5 78.5 6C87 1.5 95.5 10.5 104 6C112.5 1.5 121 10.5 129.5 6C138 1.5 146.5 10.5 155 6C161 2.8 166 3.5 170 5.5"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

function LandingBackdropIllustrations() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Top-left: Tilted balloon whisk behind/near the left side of the hero */}
      <img
        src="/illustrations/whisk.webp"
        alt=""
        className="absolute top-3 left-2 w-20 -rotate-[28deg] opacity-[0.17] sm:top-5 sm:left-8 sm:w-26 sm:opacity-[0.20] lg:left-12 lg:w-30"
      />

      {/* Top-right: Wheat stalks tilted further to the right */}
      <img
        src="/illustrations/wheat.webp"
        alt=""
        className="absolute top-9 right-1 w-24 rotate-[16deg] opacity-[0.22] sm:top-10 sm:right-6 sm:w-32 sm:opacity-[0.25] lg:right-14 lg:w-36"
      />

      {/* Upper-middle: Sourdough loaf drifting organically behind the top folder edge */}
      <img
        src="/illustrations/loaf.webp"
        alt=""
        className="absolute top-[245px] right-[14%] w-28 -rotate-[14deg] opacity-[0.18] sm:top-[265px] sm:right-[22%] sm:w-36 sm:opacity-[0.21]"
      />

      {/* Mid-left: Gingham jam jar peeking out along the left side */}
      <img
        src="/illustrations/jam.webp"
        alt=""
        className="absolute top-[47%] -left-2 w-22 rotate-[14deg] opacity-[0.19] sm:left-3 sm:w-28 sm:opacity-[0.22] lg:left-8 lg:w-32"
      />

      {/* Lower-right: Teapot peeking out lower down on the right */}
      <img
        src="/illustrations/teapot.webp"
        alt=""
        className="absolute top-[69%] -right-3 w-26 -rotate-[15deg] opacity-[0.19] sm:right-4 sm:w-34 sm:opacity-[0.22] lg:right-12 lg:w-38"
      />

      {/* Lower-left-center: Honey pot spaced organically near the bottom */}
      <img
        src="/illustrations/honey.webp"
        alt=""
        className="absolute bottom-14 left-[12%] w-22 rotate-[12deg] opacity-[0.19] sm:bottom-16 sm:left-[20%] sm:w-28 sm:opacity-[0.22]"
      />
    </div>
  )
}

type DiscoverFeedProps = {
  isHomeView: boolean
  folders: CategoryFolder[]
  recentRecipes: Recipe[]
  totalRecipesCount: number
  recipes: Recipe[]
  query: string
  onQueryChange: (value: string) => void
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
  query,
  onQueryChange,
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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(query !== '')
  const showSearchInput = mobileSearchOpen || query !== ''

  function toggleMobileSearch() {
    if (showSearchInput) {
      onQueryChange('')
      setMobileSearchOpen(false)
    } else {
      setMobileSearchOpen(true)
    }
  }

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip">
      {isHomeView && <LandingBackdropIllustrations />}

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 pt-7 pb-10 animate-in fade-in duration-300 sm:px-6 sm:pt-9 lg:gap-9 lg:px-10 lg:py-11">
        {/* Editorial Hero Header (no top bar — directly on the warm page canvas) */}
        <div className="relative flex flex-col gap-4" dir="ltr">
          {!isHomeView ? (
            <div className="relative z-10">
              <button
                type="button"
                onClick={onBackToFolders}
                className="inline-flex items-center gap-1.5 rounded-full border border-moss-deep/65 bg-secondary/80 px-3.5 py-1.5 text-sm font-medium text-moss-ink shadow-2xs transition-colors hover:border-moss-deep hover:bg-secondary active:scale-95"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                All folders
              </button>
            </div>
          ) : (
            <span className="relative z-10 text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
              Homemade & Tested
            </span>
          )}

          <div className="relative z-10 flex flex-col items-start gap-2 text-left">
            <h1
              className="font-serif text-[38px] leading-[1.03] font-bold tracking-tight text-rust sm:text-5xl lg:text-[56px]"
              dir="auto"
            >
              {isHomeView ? (
                <>
                  My Recipe
                  <br className="sm:hidden" /> Collection.
                </>
              ) : (
                heading
              )}
            </h1>
            <WavyUnderline className="mt-1" />
            <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base" dir="auto">
              {subheading}
            </p>
          </div>

          {/* Action row: Tags dropdown + Mobile search toggle + All recipes shortcut */}
          <div className="relative z-20 mt-1 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 text-left">
              {filters}

              <button
                type="button"
                onClick={toggleMobileSearch}
                aria-expanded={showSearchInput}
                aria-controls="feed-mobile-search"
                className={cn(
                  'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-all active:scale-95 lg:hidden',
                  showSearchInput
                    ? 'border-primary/50 bg-primary/12 text-rust shadow-xs'
                    : 'border-moss-deep/65 bg-secondary/85 text-moss-ink shadow-xs hover:border-moss-deep hover:bg-secondary',
                )}
              >
                {showSearchInput ? (
                  <>
                    <X className="size-3.5" aria-hidden="true" />
                    <span>Close</span>
                  </>
                ) : (
                  <>
                    <Search className="size-3.5" aria-hidden="true" />
                    <span>Search</span>
                  </>
                )}
              </button>
            </div>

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

          {showSearchInput && (
            <div className="relative z-20 animate-in fade-in slide-in-from-top-1 duration-200 lg:hidden">
              <label htmlFor="feed-mobile-search" className="sr-only">
                Search recipes, tags, or categories
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="feed-mobile-search"
                  type="search"
                  dir="auto"
                  autoFocus
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  placeholder="Search recipes, tags…"
                  className="h-11 rounded-full border-moss-deep/65 bg-card pl-10 text-base shadow-xs"
                />
              </div>
            </div>
          )}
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
                  className="font-serif text-xl font-bold text-rust lg:text-2xl"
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
                    className="font-serif text-xl font-bold text-rust lg:text-2xl"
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

            <ClosingSquiggle />
          </>
        ) : (
          /* Opened Folder / Filtered Recipes Section */
          <section aria-labelledby="feed-heading" className="flex flex-col gap-4 lg:gap-5">
            <div className="flex items-center gap-3 pb-1" dir="ltr">
              <h2
                id="feed-heading"
                className="font-serif text-xl font-bold text-rust lg:text-2xl"
              >
                Recipes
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
                <p className="font-serif text-xl font-bold text-rust">{emptyTitle}</p>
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
    </div>
  )
}
