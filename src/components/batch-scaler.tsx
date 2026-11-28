'use client'

import { useState } from 'react'
import { Scale } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Labels } from '@/lib/recipe-utils'

const PRESETS = [0.5, 1, 2]

export function BatchScaler({
  scale,
  onScaleChange,
  labels,
}: {
  scale: number
  onScaleChange: (value: number) => void
  labels: Labels
}) {
  const [custom, setCustom] = useState('')
  const isCustom = !PRESETS.includes(scale)

  function handleCustom(value: string) {
    setCustom(value)
    const parsed = Number.parseFloat(value.replace(',', '.'))
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 50) onScaleChange(parsed)
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-moss-deep/65 bg-secondary/65 p-3 shadow-xs sm:p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-moss-ink">
        <span className="flex size-8 items-center justify-center rounded-lg border border-moss/80 bg-card text-rust shadow-2xs">
          <Scale className="size-4" aria-hidden="true" />
        </span>
        {labels.batch}
      </div>
      <div
        className="flex items-center gap-1 rounded-xl border border-moss/80 bg-card/80 p-1"
        role="radiogroup"
        aria-label={labels.batch}
        dir="ltr"
      >
        {PRESETS.map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={scale === value}
            onClick={() => {
              setCustom('')
              onScaleChange(value)
            }}
            className={cn(
              'min-w-12 rounded-lg px-3 py-1.5 text-sm font-semibold tabular-nums transition-all',
              scale === value
                ? 'bg-rust text-cream shadow-sm'
                : 'text-moss-ink/80 hover:text-rust',
            )}
          >
            {value}×
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm font-medium text-moss-ink/85">
        <span>{labels.custom}</span>
        <span className="relative" dir="ltr">
          <input
            type="number"
            inputMode="decimal"
            min={0.1}
            max={50}
            step={0.25}
            value={custom}
            onChange={(e) => handleCustom(e.target.value)}
            placeholder="1.5"
            className={cn(
              'h-9 w-20 rounded-lg border bg-card pr-6 pl-2.5 text-sm font-semibold text-foreground tabular-nums outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40',
              isCustom ? 'border-primary' : 'border-moss-deep/60',
            )}
          />
          <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-xs text-moss-ink/70">
            ×
          </span>
        </span>
      </label>
    </div>
  )
}
