'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatAmount, translateUnit, type Labels } from '@/lib/recipe-utils'
import type { IngredientGroup } from '@/lib/recipes'

export function IngredientsCard({
  groups,
  scale,
  labels,
  cookingMode,
  rtl,
}: {
  groups: IngredientGroup[]
  scale: number
  labels: Labels
  cookingMode: boolean
  rtl: boolean
}) {
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const total = groups.reduce((sum, g) => sum + g.items.length, 0)

  function toggle(key: string) {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  return (
    <section
      aria-labelledby="ingredients-heading"
      className="relative overflow-hidden rounded-2xl border border-border/90 border-t-[3px] border-t-primary bg-card p-5 shadow-[0_2px_4px_rgba(45,30,24,0.04),0_14px_30px_-20px_rgba(45,30,24,0.22)] sm:p-6"
    >
      {/* Index-card header with double cookbook rule */}
      <div className="mb-4 border-b-[3px] border-double border-wheat/65 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="ingredients-heading" className="font-serif text-2xl font-bold text-rust sm:text-[28px]">
            {labels.ingredients}
          </h2>
          <span className="rounded-full border border-moss/80 bg-secondary/85 px-2.5 py-0.5 text-xs font-semibold text-moss-ink tabular-nums">
            <bdi>
              {checked.size}/{total}
            </bdi>{' '}
            {labels.items}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {groups.map((group, gi) => (
          <div key={group.section ?? gi}>
            {group.section && (
              <div className="mb-2 flex items-center gap-2">
                <h3 className="text-xs font-bold tracking-wider text-rust uppercase">
                  {group.section}
                </h3>
                <span className="h-px flex-1 bg-wheat/55" aria-hidden="true" />
              </div>
            )}
            <ul className="flex flex-col">
              {group.items.map((item, ii) => {
                const key = `${gi}-${ii}`
                const done = checked.has(key)
                const all = [
                  { val: item.metric_amount, u: item.metric_unit },
                  { val: item.amount, u: item.unit },
                  { val: item.imperial_amount, u: item.imperial_unit },
                ].filter((m): m is { val: number; u: string | undefined } => typeof m.val === 'number' && m.val > 0)

                return (
                  <li key={key}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      onClick={() => toggle(key)}
                      className={cn(
                        'group flex w-full items-center gap-2.5 rounded-lg border-b border-moss/60 px-1.5 text-start transition-colors last:border-0 hover:bg-secondary/35',
                        cookingMode ? 'py-3.5 text-lg' : 'py-2.5 text-[15px]',
                      )}
                    >
                      <span
                        className={cn(
                          'flex size-5 shrink-0 items-center justify-center rounded-md border transition-all',
                          done
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-moss-deep/75 bg-background group-hover:border-primary/70',
                        )}
                        aria-hidden="true"
                      >
                        <Check className={cn('size-3.5 transition-transform', done ? 'scale-100' : 'scale-0')} />
                      </span>
                      <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
                        {all.length > 0 && (
                          <span
                            className={cn(
                              'flex shrink-0 flex-col items-start font-semibold text-rust tabular-nums transition-opacity',
                              done && 'opacity-40',
                            )}
                          >
                            <span>
                              <bdi>{formatAmount(all[0].val * scale, all[0].u || '')}</bdi>
                              {all[0].u && (
                                <span className="ms-1 font-normal text-muted-foreground">
                                  {translateUnit(all[0].u, rtl, all[0].val * scale)}
                                </span>
                              )}
                            </span>
                            {all.slice(1).map((sec, idx) => (
                              <span key={idx} className="mt-0.5 text-[0.85em] font-normal text-moss-ink/80">
                                <bdi>{formatAmount(sec.val * scale, sec.u || '')}</bdi>
                                {sec.u && <span className="ms-1">{translateUnit(sec.u, rtl, sec.val * scale)}</span>}
                              </span>
                            ))}
                          </span>
                        )}
                        <span
                          className={cn(
                            'min-w-0 flex-1 transition-all',
                            done && 'text-muted-foreground line-through decoration-primary/40',
                          )}
                        >
                          {item.name}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
