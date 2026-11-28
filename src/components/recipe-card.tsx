import { Badge } from '@/components/ui/badge'
import { categoryTrail, formatTag } from '@/lib/recipe-utils'
import type { Recipe } from '@/lib/recipes'
import { getCategoryPalette } from './category-folder-card'
import { CategoryIcon } from './category-icon'

const MAX_TAGS = 2

export function RecipeCard({ recipe, onOpen }: { recipe: Recipe; onOpen: (id: string) => void }) {
  const visibleTags = recipe.tags.slice(0, MAX_TAGS)
  const hiddenCount = recipe.tags.length - visibleTags.length
  const palette = getCategoryPalette(recipe.category)

  return (
    <button
      type="button"
      onClick={() => onOpen(recipe.id)}
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border/90 bg-card text-start shadow-[0_2px_4px_rgba(45,30,24,0.04),0_12px_28px_-18px_rgba(45,30,24,0.22)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-moss-deep hover:shadow-[0_6px_14px_rgba(45,30,24,0.06),0_24px_48px_-20px_rgba(45,30,24,0.3)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.99]"
    >
      {/* Subtle category-coded top ribbon */}
      <div className="h-1 w-full" style={{ backgroundColor: palette.stripe }} />

      {/* Framed cookbook plate image */}
      <div className="px-2.5 pt-2.5">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-secondary/50 ring-1 ring-black/6">
          {recipe.images[0] ? (
            <img
              src={recipe.images[0]}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-secondary/45 text-moss-deep">
              <CategoryIcon name={recipe.category} className="size-8 opacity-65" />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-5 pt-4 pb-5" dir="ltr">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
          <CategoryIcon name={recipe.category} className="size-3.5 text-primary" />
          <span>{categoryTrail(recipe)}</span>
        </p>

        <h3
          dir="auto"
          className="font-serif text-xl leading-snug font-semibold text-balance text-rust transition-colors group-hover:text-primary sm:text-[22px]"
        >
          {recipe.title}
        </h3>

        {recipe.description && (
          <p dir="auto" className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {recipe.description}
          </p>
        )}

        {visibleTags.length > 0 && (
          <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-dashed border-border/80 pt-3">
            {visibleTags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="border border-moss/80 bg-secondary/85 text-moss-ink capitalize"
              >
                {formatTag(tag)}
              </Badge>
            ))}
            {hiddenCount > 0 && (
              <Badge
                variant="outline"
                className="border-moss/80 bg-secondary/40 text-moss-ink"
                aria-label={`${hiddenCount} more tags`}
              >
                +{hiddenCount}
              </Badge>
            )}
          </div>
        )}
      </div>
    </button>
  )
}
