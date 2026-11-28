'use client'

import { useState } from 'react'
import { CirclePlay, ExternalLink, ImageOff, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Labels } from '@/lib/recipe-utils'
import type { Recipe } from '@/lib/recipes'

export function RecipeHero({
  recipe,
  labels,
  activeTags,
  onTagClick,
}: {
  recipe: Recipe
  labels: Labels
  activeTags: string[]
  onTagClick: (tag: string) => void
}) {
  const [activeImage, setActiveImage] = useState(0)
  const main = recipe.images[activeImage]
  const category = recipe.category.split('>').map((c) => c.trim()).join(' · ')

  const hasSecondaryContent =
    Boolean(recipe.youtube_url || recipe.original_url) ||
    Boolean(recipe.before_starting && recipe.before_starting.length > 0) ||
    Boolean(recipe.tips && recipe.tips.length > 0)

  return (
    <section className="grid gap-6 md:grid-cols-[1.05fr_1fr] md:items-center md:gap-10">
      <div className="contents md:flex md:flex-col md:gap-4">
        <div className="order-1 flex flex-col gap-4 md:order-none">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-moss-deep/60 bg-secondary/85 px-3 py-1 text-xs font-semibold tracking-wider text-moss-ink uppercase">
            {category}
          </span>
          <div>
            <h1 className="font-serif text-4xl leading-[1.06] font-bold text-balance text-rust sm:text-5xl lg:text-[54px]">
              {recipe.title}
            </h1>
            {recipe.hebrew_title && (
              <p dir="auto" className="mt-2 font-serif text-xl text-primary italic sm:text-2xl">
                {recipe.hebrew_title}
              </p>
            )}
          </div>
          {recipe.description && (
            <p className="max-w-prose text-base leading-relaxed text-pretty text-muted-foreground">
              {recipe.description}
            </p>
          )}

          {recipe.tags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
              {recipe.tags.map((tag) => {
                const active = activeTags.includes(tag)
                return (
                  <li key={tag}>
                    <button
                      type="button"
                      dir="auto"
                      aria-pressed={active}
                      onClick={() => onTagClick(tag)}
                      className={cn(
                        'rounded-full border px-3 py-0.5 text-xs font-medium transition-colors',
                        active
                          ? 'border-primary bg-primary text-primary-foreground shadow-2xs'
                          : 'border-moss-deep/60 bg-secondary/75 text-moss-ink hover:border-primary/60 hover:bg-card hover:text-rust',
                      )}
                    >
                      #{tag}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {hasSecondaryContent && (
          <div className="order-3 flex flex-col gap-4 md:order-none">
            {(recipe.youtube_url || recipe.original_url) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {recipe.youtube_url && (
                  <a
                    href={recipe.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1.5 text-sm font-medium text-primary transition-all hover:bg-primary hover:text-primary-foreground"
                  >
                    <CirclePlay className="size-4" aria-hidden="true" />
                    {labels.video}
                  </a>
                )}
                {recipe.original_url && (
                  <a
                    href={recipe.original_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-moss-deep/65 bg-secondary/80 px-3.5 py-1.5 text-sm font-medium text-moss-ink transition-all hover:border-moss-deep hover:bg-secondary hover:shadow-xs"
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    {labels.source}
                  </a>
                )}
              </div>
            )}

            {recipe.before_starting && recipe.before_starting.length > 0 && (
              <div className="mt-2 rounded-xl border border-wheat/55 bg-wheat/15 p-4 shadow-xs">
                <h3 className="mb-2 text-sm font-semibold tracking-wide text-rust uppercase">Before Starting</h3>
                <ul className="flex flex-col gap-1.5 text-sm text-foreground/85">
                  {recipe.before_starting.map((note, i) => (
                     <li key={i} className="flex gap-2">
                       <span className="mt-0.5 text-primary">•</span> 
                       <span>{note}</span>
                     </li>
                  ))}
                  {(() => {
                    const totalWaitTime = recipe.instructions?.reduce((total, section) => {
                      return total + section.steps.reduce((secTotal, step) => {
                        return secTotal + (step.wait_time_minutes || 0);
                      }, 0);
                    }, 0) || 0;

                    if (totalWaitTime > 0) {
                      const formatWaitTime = (minutes: number) => {
                        if (minutes < 60) return `${minutes} minutes`;
                        const h = Math.floor(minutes / 60);
                        const m = minutes % 60;
                        return `${h} hour${h > 1 ? 's' : ''}${m > 0 ? ` ${m} min` : ''}`;
                      };
                      return (
                        <li className="mt-2 flex gap-2 font-medium text-rust">
                          <span className="mt-0.5 text-primary">⏱</span>
                          <span>Total waiting time: {formatWaitTime(totalWaitTime)}</span>
                        </li>
                      )
                    }
                    return null;
                  })()}
                </ul>
              </div>
            )}

            {recipe.tips && recipe.tips.length > 0 && (
              <details className="group mt-2 rounded-xl border border-peach/65 bg-peach/20 shadow-xs">
                <summary className="flex cursor-pointer list-none items-center justify-between p-4 text-sm font-semibold tracking-wide text-rust uppercase [&::-webkit-details-marker]:hidden">
                  {labels.tips || 'Tips'}
                  <ChevronDown className="size-4 text-rust/70 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4">
                  <ul className="flex flex-col gap-1.5 text-sm text-foreground/85">
                    {recipe.tips.map((note, i) => (
                       <li key={i} className="flex gap-2">
                         <span className="mt-0.5 text-primary">•</span> 
                         <span>{note}</span>
                       </li>
                    ))}
                  </ul>
                </div>
              </details>
            )}
          </div>
        )}
      </div>
      <div className="order-2 flex flex-col gap-3 md:order-none">
        <div className="rounded-2xl border border-border/90 bg-card p-2 shadow-[0_18px_42px_-22px_rgba(45,30,24,0.3)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary/45 ring-1 ring-black/6">
            {main ? (
              <img
                key={main}
                src={main}
                alt={recipe.title}
                className="size-full object-cover animate-in fade-in duration-500"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-moss-deep">
                <ImageOff className="size-8" aria-hidden="true" />
                <span className="sr-only">No image</span>
              </div>
            )}
          </div>
        </div>
        {recipe.images.length > 1 && (
          <div className="flex gap-2" role="group" aria-label="Photos">
            {recipe.images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActiveImage(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={i === activeImage}
                className={cn(
                  'size-16 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-background transition-all',
                  i === activeImage ? 'ring-primary' : 'opacity-70 ring-transparent hover:opacity-100',
                )}
              >
                <img src={src} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
