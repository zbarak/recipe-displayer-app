'use client'

import { useEffect, useRef, useState, type ComponentType, type SVGProps } from 'react'
import {
  Check,
  Cherry,
  ChevronDown,
  Hand,
  Leaf,
  MilkOff,
  Tag,
  Timer,
  WheatOff,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

function ChocolateBarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M6 13V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v9" />
      <path d="M6 7.5h12" />
      <path d="M12 2v11.5" />
      <path d="M5 13.5 8.5 12 12 13.5 15.5 12 19 13.5V20a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" />
    </svg>
  )
}

export type QuickFilterTag =
  | 'Chocolate'
  | 'Fruits'
  | 'No Mixer'
  | 'Vegan'
  | 'Dairy-Free'
  | 'Gluten-Free'
  | 'Quick Recipes'

export const QUICK_FILTERS: { tag: QuickFilterTag; label: string }[] = [
  { tag: 'Chocolate', label: 'Chocolate' },
  { tag: 'Fruits', label: 'Fruits' },
  { tag: 'No Mixer', label: 'No Mixer' },
  { tag: 'Vegan', label: 'Vegan' },
  { tag: 'Dairy-Free', label: 'Dairy-Free' },
  { tag: 'Gluten-Free', label: 'Gluten-Free' },
  { tag: 'Quick Recipes', label: 'Quick Recipes' },
]

type TagIcon = ComponentType<SVGProps<SVGSVGElement>>

const icons: Record<QuickFilterTag, TagIcon> = {
  'Chocolate': ChocolateBarIcon,
  'Fruits': Cherry,
  'No Mixer': Hand,
  'Vegan': Leaf,
  'Dairy-Free': MilkOff,
  'Gluten-Free': WheatOff,
  'Quick Recipes': Timer,
}

type QuickFiltersProps = {
  active: string[]
  counts: Record<string, number>
  onToggle: (tag: string) => void
  onClear: () => void
}

export function QuickFilters({ active, counts, onToggle, onClear }: QuickFiltersProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} dir="ltr" className="relative flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-all active:scale-95',
          active.length > 0 || open
            ? 'border-primary/50 bg-primary/12 text-rust shadow-xs'
            : 'border-moss-deep/65 bg-secondary/85 text-moss-ink shadow-xs hover:border-moss-deep hover:bg-secondary',
        )}
      >
        <Tag className="size-3.5" aria-hidden="true" />
        <span>Tags</span>
        {active.length > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground tabular-nums">
            {active.length}
          </span>
        )}
        <ChevronDown
          className={cn('size-3.5 opacity-70 transition-transform duration-200', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {/* Show compact removable pills only for currently selected tags */}
      {active.map((tag) => {
        const Icon = icons[tag as QuickFilterTag]
        return (
          <button
            key={tag}
            type="button"
            onClick={() => onToggle(tag)}
            aria-label={`Remove ${tag} filter`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
          >
            {Icon && <Icon className="size-3" aria-hidden="true" />}
            <span>{tag}</span>
            <X className="size-3 opacity-70" aria-hidden="true" />
          </button>
        )
      })}

      {active.length > 1 && (
        <button
          type="button"
          onClick={onClear}
          className="px-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:underline"
        >
          Clear all
        </button>
      )}

      {open && (
        <div
          role="menu"
          aria-label="Filter by tags"
          className="absolute top-full left-0 z-40 mt-2 w-64 rounded-2xl border border-border bg-card p-1.5 shadow-xl ring-1 ring-foreground/5 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between px-2.5 py-1.5">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Filter by tags
            </span>
            {active.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="text-xs font-medium text-primary hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          <ul className="flex flex-col gap-0.5">
            {QUICK_FILTERS.map(({ tag, label }) => {
              const Icon = icons[tag]
              const isActive = active.includes(tag)
              const count = counts[tag] ?? 0
              return (
                <li key={tag}>
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={isActive}
                    onClick={() => onToggle(tag)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-primary/10 font-medium text-primary'
                        : 'text-foreground/85 hover:bg-muted/70',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-4 shrink-0 items-center justify-center rounded border transition-colors',
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-input bg-background',
                      )}
                      aria-hidden="true"
                    >
                      <Check className={cn('size-3 transition-transform', isActive ? 'scale-100' : 'scale-0')} />
                    </span>
                    <Icon className="size-4 shrink-0 opacity-80" aria-hidden="true" />
                    <span className="flex-1 text-start">{label}</span>
                    <span
                      className={cn(
                        'text-xs tabular-nums',
                        isActive ? 'text-primary/80' : 'text-muted-foreground',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
