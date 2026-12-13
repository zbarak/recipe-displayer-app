'use client'

import { useState } from 'react'
import { Check, ChevronDown, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Labels } from '@/lib/recipe-utils'
import type { InstructionGroup } from '@/lib/recipes'

export function InstructionsCard({
  groups,
  labels,
  cookingMode,
}: {
  groups: InstructionGroup[]
  labels: Labels
  cookingMode: boolean
}) {
  const [done, setDone] = useState<Set<string>>(new Set())
  const [peeked, setPeeked] = useState<Set<string>>(new Set())

  const flat = groups.flatMap((g, gi) => g.steps.map((_, si) => `${gi}-${si}`))
  const total = flat.length
  const currentKey = flat.find((k) => !done.has(k))
  const progress = total ? (done.size / total) * 100 : 0

  function toggleDone(key: string) {
    setDone((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
    // Always reset peek state when checking or unchecking so newly checked steps collapse cleanly
    setPeeked((prev) => {
      if (!prev.has(key)) return prev
      const next = new Set(prev)
      next.delete(key)
      return next
    })
  }

  function togglePeek(key: string) {
    setPeeked((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function resetAll() {
    setDone(new Set())
    setPeeked(new Set())
  }

  let stepNumber = 0

  return (
    <section
      aria-labelledby="instructions-heading"
      className={cn(
        'min-w-0 w-full rounded-2xl border border-t-[3px] border-t-moss-deep bg-card p-5 shadow-[0_2px_4px_rgba(45,30,24,0.04),0_14px_30px_-20px_rgba(45,30,24,0.22)] transition-colors sm:p-6',
        cookingMode ? 'border-primary/40 ring-4 ring-primary/10' : 'border-border/90',
      )}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 id="instructions-heading" className="font-serif text-2xl font-bold text-rust sm:text-[28px]">
          {labels.instructions}
        </h2>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-moss/80 bg-secondary/85 px-2.5 py-0.5 text-xs font-semibold text-moss-ink tabular-nums">
            <bdi>
              {done.size}/{total}
            </bdi>{' '}
            {labels.steps}
          </span>
          {done.size > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="flex items-center gap-1 rounded-full border border-moss/70 bg-secondary/50 px-2 py-0.5 text-xs font-medium text-moss-ink transition-colors hover:bg-secondary"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              {labels.reset}
            </button>
          )}
        </div>
      </div>

      <div
        className="mb-6 h-1.5 overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuenow={done.size}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={labels.instructions}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out rtl:ms-auto"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex flex-col gap-6">
        {groups.map((group, gi) => (
          <div key={group.section ?? gi}>
            {group.section && (
              <div className="mb-2.5 flex items-center gap-2">
                <h3 className="text-xs font-bold tracking-wider text-rust uppercase">
                  {group.section}
                </h3>
                <span className="h-px flex-1 bg-moss/80" aria-hidden="true" />
              </div>
            )}
            <ol className="flex flex-col gap-1.5">
              {group.steps.map((step, si) => {
                const key = `${gi}-${si}`
                const isDone = done.has(key)
                const isPeeked = peeked.has(key)
                const isCollapsibleDone = cookingMode && isDone
                const isCollapsed = isCollapsibleDone && !isPeeked
                const isCurrent = cookingMode && key === currentKey
                const hasWaitTime = (step.wait_time_minutes ?? 0) > 0
                const hasHeaderRow = Boolean(step.title) || hasWaitTime || isCollapsibleDone
                stepNumber += 1
                const currentStepNum = stepNumber

                return (
                  <li key={key}>
                    <div
                      onClick={() => {
                        if (isCollapsibleDone) togglePeek(key)
                        else toggleDone(key)
                      }}
                      className={cn(
                        'group flex w-full cursor-pointer gap-3.5 rounded-xl text-start transition-all select-none',
                        isCollapsed
                          ? 'items-center border border-moss/45 bg-secondary/25 px-3 py-2 hover:bg-secondary/45'
                          : 'items-start p-3',
                        !isCollapsed &&
                          (isCurrent
                            ? 'bg-accent/70 ring-1 ring-primary/35'
                            : 'hover:bg-secondary/35'),
                      )}
                    >
                      {/* Step circle: always toggles checked/unchecked */}
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        aria-label={`${labels.step} ${currentStepNum}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleDone(key)
                        }}
                        className={cn(
                          'flex shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold tabular-nums transition-all active:scale-95',
                          isCollapsed
                            ? 'size-7 text-xs'
                            : cookingMode
                              ? 'size-9 text-sm'
                              : 'size-7',
                          isDone
                            ? 'border-primary bg-primary text-primary-foreground shadow-2xs hover:bg-primary/85'
                            : isCurrent
                              ? 'border-primary bg-card text-primary'
                              : 'border-moss-deep/75 bg-secondary/60 text-moss-ink group-hover:border-primary/60 group-hover:text-rust',
                        )}
                      >
                        {isDone ? <Check className="size-4" aria-hidden="true" /> : currentStepNum}
                      </button>

                      {/* Step content area: checks step when incomplete, or peeks open/closed when completed in Cooking Mode */}
                      <div className="flex min-w-0 flex-1 flex-col">
                        {hasHeaderRow && (
                          <div className="flex min-w-0 items-center justify-between gap-2">
                            <div
                              className={cn(
                                'flex min-w-0 flex-1 items-center gap-2',
                                !isCollapsed && 'flex-wrap',
                              )}
                            >
                              {step.title ? (
                                <h4
                                  className={cn(
                                    'min-w-0 font-serif font-semibold transition-colors',
                                    isCollapsed
                                      ? 'line-clamp-1 flex-1 text-base text-muted-foreground line-through decoration-primary/35'
                                      : cn(
                                          'text-lg text-rust',
                                          isDone && 'text-muted-foreground/80 line-through decoration-primary/35',
                                        ),
                                  )}
                                >
                                  {step.title}
                                </h4>
                              ) : isCollapsed ? (
                                <span className="line-clamp-1 min-w-0 flex-1 text-sm font-medium text-muted-foreground line-through decoration-primary/35">
                                  {step.text}
                                </span>
                              ) : null}

                              {!isCollapsed && hasWaitTime && (
                                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-moss-deep/65 bg-secondary/85 px-2.5 py-0.5 text-xs font-medium text-moss-ink">
                                  <span aria-hidden="true">⏱</span>
                                  <bdi>
                                    Wait time:{' '}
                                    {(step.wait_time_minutes ?? 0) < 60
                                      ? `${step.wait_time_minutes} minutes`
                                      : `${Math.floor((step.wait_time_minutes ?? 0) / 60)} hour${Math.floor((step.wait_time_minutes ?? 0) / 60) > 1 ? 's' : ''}${(step.wait_time_minutes ?? 0) % 60 > 0 ? ` ${(step.wait_time_minutes ?? 0) % 60} min` : ''}`}
                                  </bdi>
                                </span>
                              )}
                            </div>

                            {isCollapsibleDone && (
                              <button
                                type="button"
                                aria-expanded={!isCollapsed}
                                aria-label={
                                  isCollapsed
                                    ? `Expand ${labels.step} ${currentStepNum}`
                                    : `Collapse ${labels.step} ${currentStepNum}`
                                }
                                onClick={(e) => {
                                  e.stopPropagation()
                                  togglePeek(key)
                                }}
                                className="flex size-7 shrink-0 items-center justify-center rounded-full text-moss-ink/80 transition-colors hover:bg-secondary hover:text-rust"
                              >
                                <ChevronDown
                                  className={cn(
                                    'size-4 transition-transform duration-200',
                                    isCollapsed ? '-rotate-90 rtl:rotate-90' : 'rotate-0',
                                  )}
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </div>
                        )}

                        {/* Collapsible body (step text + optional step photos) */}
                        <div
                          aria-hidden={isCollapsed}
                          className={cn(
                            'grid transition-[grid-template-rows,opacity,margin] duration-250 ease-out',
                            isCollapsed
                              ? 'pointer-events-none mt-0 grid-rows-[0fr] opacity-0'
                              : cn('grid-rows-[1fr] opacity-100', hasHeaderRow ? 'mt-2' : 'mt-0'),
                          )}
                        >
                          <div className="flex min-w-0 flex-col gap-2.5 overflow-hidden">
                            <span
                              className={cn(
                                'leading-relaxed text-pretty transition-all',
                                cookingMode ? 'pt-0.5 text-xl' : 'pt-0.5 text-[15px]',
                                isDone && 'text-muted-foreground/70 line-through decoration-primary/30',
                              )}
                            >
                              {step.text}
                            </span>

                            {step.image && (
                              <div className="flex w-full flex-wrap justify-center gap-3 pt-1">
                                {(Array.isArray(step.image) ? step.image : [step.image])
                                  .filter(Boolean)
                                  .map((imgUrl, idx) => (
                                    <div
                                      key={idx}
                                      className="rounded-xl border border-border/90 bg-background/60 p-1.5 shadow-xs"
                                    >
                                      <img
                                        src={imgUrl}
                                        alt=""
                                        className={cn(
                                          'h-auto w-full max-w-sm rounded-lg transition-opacity',
                                          isDone && 'opacity-50',
                                        )}
                                      />
                                    </div>
                                  ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  )
}
