'use client'

import { useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChefHat,
  CirclePlay,
  Download,
  ExternalLink,
  Layers,
  Share2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Recipe } from '@/lib/recipes'

type TopBarProps = {
  recipe: Recipe
  cookingMode: boolean
  onToggleCookingMode: () => void
  onBack: () => void
  onHome: () => void
  onExport: () => void
  fromMealPrep?: boolean
  onReturnToMealPrep?: () => void
}

export function RecipeTopBar({
  recipe,
  cookingMode,
  onToggleCookingMode,
  onBack,
  onHome,
  onExport,
  fromMealPrep,
  onReturnToMealPrep,
}: TopBarProps) {
  const [copied, setCopied] = useState(false)

  async function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.title, text: recipe.description, url })
        return
      } catch {
        // User dismissed the native share sheet; fall through to copy.
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      onExport()
    }
  }

  const crumbs = recipe.category.split('>').map((c) => c.trim())

  return (
    <header dir="ltr" className="sticky top-0 z-30 w-full max-w-full overflow-x-clip border-b border-moss/80 bg-[#e6ece8]/90 backdrop-blur-md">
      <div className="flex h-14 items-center gap-1.5 px-3 sm:gap-2 sm:px-6">
        {!(fromMealPrep && onReturnToMealPrep) && (
          <Button
            variant="ghost"
            size="icon-lg"
            className="text-moss-ink lg:hidden"
            onClick={onBack}
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </Button>
        )}

        <button
          type="button"
          onClick={onHome}
          aria-label="Go to main landing page"
          title="Main page"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-rust text-cream shadow-sm ring-1 ring-black/10 transition-all hover:bg-rust/90 active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <BookOpen className="size-4.5" aria-hidden="true" />
        </button>

        {fromMealPrep && onReturnToMealPrep && (
          <button
            type="button"
            onClick={onReturnToMealPrep}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-rust/30 bg-[#faeae5] px-2.5 text-xs font-bold whitespace-nowrap text-rust shadow-2xs transition-colors hover:bg-[#f5dcd4] sm:px-3"
          >
            <ArrowLeft className="size-3.5 shrink-0" />
            <Layers className="hidden size-3.5 shrink-0 sm:inline" />
            <span>
              <span className="hidden sm:inline">Back to </span>Meal Prep
            </span>
          </button>
        )}

        <nav aria-label="Breadcrumb" className="hidden min-w-0 flex-1 sm:block">
          <ol className="flex items-center gap-1.5 truncate text-sm font-medium text-moss-ink/85">
            {crumbs.map((c, i) => (
              <li key={c} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden="true">/</span>}
                <span>{c}</span>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex-1 sm:hidden" />

        <div className="flex items-center gap-1.5">
          {recipe.youtube_url && (
            <Button
              variant="ghost"
              size="sm"
              className="hidden md:inline-flex"
              nativeButton={false}
              render={<a href={recipe.youtube_url} target="_blank" rel="noopener noreferrer" />}
            >
              <CirclePlay />
              Video
            </Button>
          )}
          {recipe.original_url && (
            <Button
              variant="ghost"
              size="sm"
              className="hidden md:inline-flex"
              nativeButton={false}
              render={<a href={recipe.original_url} target="_blank" rel="noopener noreferrer" />}
            >
              <ExternalLink />
              Source
            </Button>
          )}

          <Button
            variant="outline"
            size="icon-lg"
            onClick={handleShare}
            aria-label={copied ? 'Link copied' : 'Share recipe'}
            className="bg-card"
          >
            {copied ? <Check className="text-primary" /> : <Share2 />}
          </Button>
          <Button variant="outline" onClick={onExport} className="h-9 bg-card px-3">
            <Download />
            <span className="hidden sm:inline">Export HTML</span>
            <span className="sr-only sm:hidden">Export HTML</span>
          </Button>
          <Button
            onClick={onToggleCookingMode}
            aria-pressed={cookingMode}
            className={cn(
              'h-9 px-3 transition-all',
              cookingMode
                ? 'bg-primary text-primary-foreground shadow-md ring-4 ring-primary/20'
                : 'border-rust bg-rust text-cream hover:bg-rust/90',
            )}
          >
            <ChefHat />
            <span className="hidden sm:inline">{cookingMode ? 'Cooking…' : 'Cooking Mode'}</span>
            <span className="sr-only sm:hidden">Cooking Mode</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
