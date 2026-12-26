'use client'

import { BookOpen, Layers, Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { SuitId } from '@/lib/meal-prep'
import type { CategoryCount } from '@/lib/recipe-utils'
import { cn } from '@/lib/utils'
import { AppLogo } from './app-logo'
import { CategoryIcon } from './category-icon'

export type AppSectionMode = 'recipes' | 'meal-prep'

type SuitCountItem = {
  id: 'all' | Exclude<SuitId, 'any'>
  label: string
  pip: string
  count: number
}

type DiscoverSidebarProps = {
  mode: AppSectionMode
  onModeChange: (mode: AppSectionMode) => void
  mealPrepHandCount: { filled: number; total: number }
  suitItems?: SuitCountItem[]
  onSelectSuit?: (suit: 'all' | Exclude<SuitId, 'any'>) => void
  query: string
  onQueryChange: (value: string) => void
  categories: CategoryCount[]
  totalCount: number
  activeCategory: string | null
  onSelectCategory: (category: string | null) => void
  onHome: () => void
}

export function DiscoverSidebar({
  mode,
  onModeChange,
  mealPrepHandCount,
  suitItems = [],
  onSelectSuit,
  query,
  onQueryChange,
  categories,
  totalCount,
  activeCategory,
  onSelectCategory,
  onHome,
}: DiscoverSidebarProps) {
  const items: { name: string | null; label: string; count: number }[] = [
    { name: null, label: 'All folders', count: totalCount },
    ...categories.map((c) => ({ name: c.name, label: c.name, count: c.count })),
  ]

  return (
    <div className="flex h-full flex-col" dir="ltr">
      <div className="px-4 pt-6 pb-4">
        <AppLogo onClick={onHome} />
      </div>

      {/* Mode Switcher: Recipe Collection vs. Meal Prep */}
      <div className="px-4 pb-4">
        <div
          role="tablist"
          aria-label="Website section"
          className="grid grid-cols-2 gap-1 rounded-2xl border border-moss-deep/55 bg-sidebar-accent/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'recipes'}
            onClick={() => onModeChange('recipes')}
            className={cn(
              'flex h-9 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all',
              mode === 'recipes'
                ? 'bg-card text-rust shadow-xs ring-1 ring-foreground/6'
                : 'text-sidebar-foreground/80 hover:text-rust',
            )}
          >
            <BookOpen className="size-3.5" />
            <span>Recipes</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'meal-prep'}
            onClick={() => onModeChange('meal-prep')}
            className={cn(
              'flex h-9 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all',
              mode === 'meal-prep'
                ? 'bg-rust text-cream shadow-xs'
                : 'text-sidebar-foreground/80 hover:text-rust',
            )}
          >
            <Layers className="size-3.5" />
            <span>Meal Prep</span>
            {mealPrepHandCount.filled > 0 && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.2 text-[11px] font-bold tabular-nums',
                  mode === 'meal-prep'
                    ? 'bg-cream/20 text-cream'
                    : 'bg-primary/15 text-rust',
                )}
              >
                {mealPrepHandCount.filled}
              </span>
            )}
          </button>
        </div>
      </div>

      {mode === 'recipes' ? (
        <>
          <div className="px-4">
            <label htmlFor="sidebar-search" className="sr-only">
              Search recipes, tags, or ingredients
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="sidebar-search"
                type="search"
                dir="auto"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search recipes…"
                className="h-10 rounded-xl bg-background pr-9 pl-9 shadow-xs [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          <nav aria-label="Categories" className="mt-6 flex-1 overflow-y-auto px-3">
            <p className="px-2 pb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Categories
            </p>
            <ul className="flex flex-col gap-0.5">
              {items.map((item) => {
                const active = activeCategory === item.name
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(item.name)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm transition-colors',
                        active
                          ? 'bg-card font-medium text-foreground shadow-xs ring-1 ring-foreground/6'
                          : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      )}
                    >
                      <CategoryIcon
                        name={item.name}
                        className={cn('size-4', active ? 'text-primary' : 'text-muted-foreground')}
                      />
                      <span className="flex-1 truncate text-start">{item.label}</span>
                      <span
                        className={cn(
                          'min-w-5 rounded-full px-1.5 text-center text-xs tabular-nums',
                          item.count === 0 ? 'text-muted-foreground/50' : 'text-muted-foreground',
                          active && 'bg-primary/10 text-primary',
                        )}
                      >
                        {item.count}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>

          <p
            className="border-t border-dashed border-moss-deep/55 px-5 py-4 text-left font-serif text-sm text-moss-ink/85 italic"
            dir="ltr"
          >
            {totalCount} recipes in your collection
          </p>
        </>
      ) : (
        <>
          <nav aria-label="Meal Prep Card Suits" className="mt-2 flex-1 overflow-y-auto px-3">
            <p className="px-2 pb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Card Suits
            </p>
            <ul className="flex flex-col gap-0.5">
              {suitItems.map((suit) => (
                <li key={suit.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSuit?.(suit.id)}
                    className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm text-sidebar-foreground/85 transition-colors hover:bg-card hover:text-foreground"
                  >
                    <span className="text-base">{suit.pip}</span>
                    <span className="flex-1 truncate text-start">{suit.label}</span>
                    <span className="min-w-5 rounded-full bg-sidebar-accent px-1.5 text-center text-xs text-muted-foreground tabular-nums">
                      {suit.count}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mx-2 mt-6 rounded-2xl border border-moss-deep/50 bg-card/75 p-3.5 text-xs leading-relaxed text-moss-ink">
              <p className="font-serif text-sm font-bold text-rust">Auto-Saved Hand</p>
              <p className="mt-1 text-muted-foreground">
                {mealPrepHandCount.filled} of {mealPrepHandCount.total} slots filled. Feel free to jump into{' '}
                <strong>Recipes</strong> anytime—your hand stays right where you left it.
              </p>
            </div>
          </nav>

          <p
            className="border-t border-dashed border-moss-deep/55 px-5 py-4 text-left font-serif text-sm text-moss-ink/85 italic"
            dir="ltr"
          >
            Weekly Meal Prep Deck
          </p>
        </>
      )}
    </div>
  )
}
