'use client'

import { useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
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

  const flat = groups.flatMap((g, gi) => g.steps.map((_, si) => `${gi}-${si}`))
  const total = flat.length
  const currentKey = flat.find((k) => !done.has(k))
  const progress = total ? (done.size / total) * 100 : 0

  function toggle(key: string) {
    setDone((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  let stepNumber = 0

  return (
    <section
      aria-labelledby="instructions-heading"
      className={cn(
        'rounded-2xl border border-t-[3px] border-t-moss-deep bg-card p-5 shadow-[0_2px_4px_rgba(45,30,24,0.04),0_14px_30px_-20px_rgba(45,30,24,0.22)] transition-colors sm:p-6',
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
              onClick={() => setDone(new Set())}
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
                const isCurrent = cookingMode && key === currentKey
                stepNumber += 1
                return (
                  <li key={key}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isDone}
                      aria-label={`${labels.step} ${stepNumber}`}
                      onClick={() => toggle(key)}
                      className={cn(
                        'group flex w-full gap-3.5 rounded-xl p-3 text-start transition-all',
                        isCurrent ? 'bg-accent/70 ring-1 ring-primary/35' : 'hover:bg-secondary/35',
                      )}
                    >
                      <span
                        className={cn(
                          'flex shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold tabular-nums transition-all',
                          cookingMode ? 'size-9 text-sm' : 'size-7',
                          isDone
                            ? 'border-primary bg-primary text-primary-foreground'
                            : isCurrent
                              ? 'border-primary bg-card text-primary'
                              : 'border-moss-deep/75 bg-secondary/60 text-moss-ink group-hover:border-primary/60 group-hover:text-rust',
                        )}
                        aria-hidden="true"
                      >
                        {isDone ? <Check className="size-4" /> : stepNumber}
                      </span>
                      <span className="flex flex-1 flex-col gap-2.5">
                        {(step.title || (step.wait_time_minutes && step.wait_time_minutes > 0)) && (
                          <span className="flex flex-wrap items-center gap-2 pt-0.5">
                            {step.title && (
                              <h4 className="font-serif text-lg font-semibold text-rust">{step.title}</h4>
                            )}
                            {step.wait_time_minutes && step.wait_time_minutes > 0 ? (
                              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-moss-deep/65 bg-secondary/85 px-2.5 py-0.5 text-xs font-medium text-moss-ink">
                                <span aria-hidden="true">⏱</span>
                                <bdi>
                                  Wait time:{' '}
                                  {step.wait_time_minutes < 60
                                    ? `${step.wait_time_minutes} minutes`
                                    : `${Math.floor(step.wait_time_minutes / 60)} hour${Math.floor(step.wait_time_minutes / 60) > 1 ? 's' : ''}${step.wait_time_minutes % 60 > 0 ? ` ${step.wait_time_minutes % 60} min` : ''}`}
                                </bdi>
                              </span>
                            ) : null}
                          </span>
                        )}
                        <span
                          className={cn(
                            'leading-relaxed text-pretty transition-all',
                            cookingMode ? 'pt-1 text-xl' : 'pt-0.5 text-[15px]',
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
                      </span>
                    </button>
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
