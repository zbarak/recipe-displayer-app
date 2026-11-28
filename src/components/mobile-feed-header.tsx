'use client'

import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AppLogo } from './app-logo'

type MobileFeedHeaderProps = {
  query: string
  onQueryChange: (value: string) => void
  onHome: () => void
}

export function MobileFeedHeader({
  query,
  onQueryChange,
  onHome,
}: MobileFeedHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(query !== '')

  function closeSearch() {
    onQueryChange('')
    setSearchOpen(false)
  }

  return (
    <header
      dir="ltr"
      className="sticky top-0 z-30 border-b border-moss/80 bg-[#e6ece8]/90 backdrop-blur-xl lg:hidden"
    >
      <div className="grid h-16 grid-cols-[2.5rem_1fr_2.5rem] items-center px-3.5">
        <div aria-hidden="true" />
        <div className="flex justify-center">
          <AppLogo onClick={onHome} />
        </div>
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-full text-moss-ink"
            onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
            aria-label={searchOpen ? 'Close search' : 'Search recipes'}
            aria-expanded={searchOpen}
            aria-controls="mobile-search"
          >
            {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
          </Button>
        </div>
      </div>

      {searchOpen && (
        <div className="px-4 pb-3.5 animate-in fade-in slide-in-from-top-1 duration-200">
          <label htmlFor="mobile-search" className="sr-only">
            Search recipes, tags, or ingredients
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="mobile-search"
              type="search"
              dir="auto"
              autoFocus
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search recipes, tags…"
              className="h-11 rounded-full bg-card pl-10 text-base shadow-xs"
            />
          </div>
        </div>
      )}
    </header>
  )
}
