import { useMemo, useState } from 'react'
import { Check, ClipboardCheck, Copy, RotateCcw, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  SUIT_PALETTES,
  type DeckIngredientsSummary,
  type MergedIngredientRow,
} from '@/lib/meal-prep'
import { cn } from '@/lib/utils'

type DeckSummaryModalProps = {
  open: boolean
  onClose: () => void
  summary: DeckIngredientsSummary
  checkedIngredients: Record<string, boolean>
  onToggleIngredient: (key: string) => void
  onResetChecked: () => void
}

export function DeckSummaryModal({
  open,
  onClose,
  summary,
  checkedIngredients,
  onToggleIngredient,
  onResetChecked,
}: DeckSummaryModalProps) {
  const [groupByAisle, setGroupByAisle] = useState(true)
  const [copied, setCopied] = useState(false)

  const groupedSingle = useMemo(() => {
    if (!groupByAisle) {
      return [['All Dish-Specific Ingredients', [...summary.single].sort((a, b) => a.label.localeCompare(b.label))]] as [
        string,
        MergedIngredientRow[],
      ][]
    }
    const map = new Map<string, MergedIngredientRow[]>()
    for (const row of summary.single) {
      const aisle = row.aisle || 'Other'
      if (!map.has(aisle)) map.set(aisle, [])
      map.get(aisle)!.push(row)
    }
    return Array.from(map.entries())
  }, [summary.single, groupByAisle])

  if (!open) return null

  const checkedCount =
    summary.shared.filter((r) => checkedIngredients[r.key]).length +
    summary.single.filter((r) => checkedIngredients[r.key]).length

  async function handleCopyList() {
    const lines: string[] = ["THIS WEEK'S MEAL PREP DECK:"]
    summary.activeCards.forEach((card) => {
      lines.push(`- ${card.emoji} ${card.title}`)
    })

    const remainingShared = summary.shared.filter((r) => !checkedIngredients[r.key])
    if (remainingShared.length > 0) {
      lines.push('\nSHARED INGREDIENTS (2+ MEALS):')
      remainingShared.forEach((item) => {
        const meals = item.usedInCards.map((c) => c.cardTitle).join(' + ')
        lines.push(`[ ] ${item.label} — ${item.totalSummary} (${meals})`)
      })
    }

    const remainingSingle = summary.single.filter((r) => !checkedIngredients[r.key])
    if (remainingSingle.length > 0) {
      lines.push('\nOTHER INGREDIENTS:')
      remainingSingle.forEach((item) => {
        const meal = item.usedInCards[0]?.cardTitle || ''
        lines.push(`[ ] ${item.label} — ${item.totalSummary}${meal ? ` (${meal})` : ''}`)
      })
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div
      dir="ltr"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deck-summary-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231612]/55 p-3 backdrop-blur-xs animate-in fade-in duration-150 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border bg-card text-left shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border/80 bg-[#f6efe8]/80 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
              English Grocery &amp; Prep Checklist
            </p>
            <h2 id="deck-summary-title" className="mt-0.5 font-serif text-xl font-bold text-rust sm:text-2xl">
              Deck of the Week — Ingredients
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              {summary.totalUniqueIngredients} unique ingredients across {summary.activeCards.length} dealt cards
              {checkedCount > 0 ? ` • ${checkedCount} checked off` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close summary"
            className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {/* Active Dealt Cards Strip */}
          <div className="flex flex-wrap gap-1.5">
            {summary.activeCards.map((card, i) => {
              const suit = SUIT_PALETTES[card.suit]
              return (
                <span
                  key={`${card.id}-${i}`}
                  style={{
                    backgroundColor: suit.badgeBg,
                    borderColor: suit.border,
                    color: suit.ink,
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold"
                >
                  <span>{card.emoji}</span>
                  <span>{card.title}</span>
                </span>
              )
            })}
          </div>

          {/* Shared Ingredients Section */}
          <section className="rounded-2xl border border-[#b3cbbd] bg-[#edf4ef]/75 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-[#294536]" />
                <h3 className="font-serif text-base font-bold text-[#294536] sm:text-lg">
                  Shared Across Meals ({summary.shared.length})
                </h3>
              </div>
              <span className="text-xs text-[#294536]/80">
                Used in 2+ cards (Hebrew &amp; English merged)
              </span>
            </div>

            {summary.shared.length === 0 ? (
              <p className="rounded-xl bg-card/80 px-3.5 py-3 text-xs text-muted-foreground">
                No overlapping ingredients between the cards currently in your hand.
              </p>
            ) : (
              <ul className="space-y-2">
                {summary.shared.map((item) => {
                  const isChecked = Boolean(checkedIngredients[item.key])
                  return (
                    <li key={item.key}>
                      <label
                        className={cn(
                          'flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-border/80 bg-card p-3 transition-colors hover:border-[#648874]',
                          isChecked && 'opacity-60',
                        )}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={cn(
                              'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                              isChecked
                                ? 'border-[#547864] bg-[#547864] text-white'
                                : 'border-moss-deep bg-background',
                            )}
                          >
                            {isChecked && <Check className="size-3.5" />}
                          </span>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => onToggleIngredient(item.key)}
                            className="sr-only"
                          />

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline gap-2">
                              <span
                                className={cn(
                                  'text-sm font-bold text-foreground',
                                  isChecked && 'line-through',
                                )}
                              >
                                {item.label}
                              </span>
                              <span className="rounded-md bg-[#edf4ef] px-1.5 py-0.5 text-xs font-semibold text-[#294536]">
                                {item.totalSummary}
                              </span>
                            </div>

                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {item.usedInCards.map((usage) => (
                                <span
                                  key={usage.cardId}
                                  className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-background/80 px-2 py-0.5 text-xs text-muted-foreground"
                                >
                                  <span>{usage.emoji}</span>
                                  <span className="font-medium text-foreground/85">
                                    {usage.cardTitle}
                                  </span>
                                  <span>({usage.amountSummary})</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-full bg-[#e4eee8] px-2 py-0.5 text-xs font-semibold text-[#294536]">
                          {item.usedInCards.length} cards
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Dish-Specific Ingredients Section */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-base font-bold text-rust sm:text-lg">
                Other Ingredients ({summary.single.length})
              </h3>
              <div className="inline-flex rounded-xl border border-border bg-background p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setGroupByAisle(true)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 font-medium transition-colors',
                    groupByAisle ? 'bg-card text-foreground shadow-2xs' : 'text-muted-foreground',
                  )}
                >
                  By Aisle
                </button>
                <button
                  type="button"
                  onClick={() => setGroupByAisle(false)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 font-medium transition-colors',
                    !groupByAisle ? 'bg-card text-foreground shadow-2xs' : 'text-muted-foreground',
                  )}
                >
                  A–Z
                </button>
              </div>
            </div>

            {groupedSingle.map(([groupTitle, rows]) => (
              <div key={groupTitle} className="space-y-1.5">
                {groupByAisle && (
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {groupTitle}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {rows.map((item) => {
                    const isChecked = Boolean(checkedIngredients[item.key])
                    const cardUsage = item.usedInCards[0]
                    return (
                      <label
                        key={item.key}
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-border/85 bg-background/70 px-3 py-2 text-xs transition-colors hover:border-moss-deep',
                          isChecked && 'opacity-55',
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={cn(
                              'flex size-4.5 shrink-0 items-center justify-center rounded border transition-colors',
                              isChecked
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-moss-deep bg-card',
                            )}
                          >
                            {isChecked && <Check className="size-3" />}
                          </span>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => onToggleIngredient(item.key)}
                            className="sr-only"
                          />
                          <div className="min-w-0">
                            <div className={cn('truncate font-semibold text-foreground', isChecked && 'line-through')}>
                              {item.label}
                            </div>
                            {cardUsage && (
                              <div className="truncate text-muted-foreground">
                                {cardUsage.emoji} {cardUsage.cardTitle}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="shrink-0 font-medium text-muted-foreground">
                          {item.totalSummary}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            ))}
          </section>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 bg-[#f6efe8]/75 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onResetChecked}
            disabled={checkedCount === 0}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-rust disabled:opacity-40"
          >
            <RotateCcw className="size-3.5" />
            Uncheck all
          </button>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onClose} className="bg-card">
              Done
            </Button>
            <Button
              onClick={handleCopyList}
              className="bg-rust text-cream hover:bg-rust/90"
            >
              {copied ? <ClipboardCheck className="size-4" /> : <Copy className="size-4" />}
              {copied ? 'Copied English List!' : 'Copy Shopping List'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
