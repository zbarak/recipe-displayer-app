import { ImageOff } from 'lucide-react'
import { CategoryIcon } from './category-icon'

type CategoryFolderCardProps = {
  name: string
  count: number
  previewImages: string[]
  onOpen: () => void
}

export function CategoryFolderCard({
  name,
  count,
  previewImages,
  onOpen,
}: CategoryFolderCardProps) {
  const photos = previewImages.filter(Boolean).slice(0, 3)

  return (
    <button
      type="button"
      onClick={onOpen}
      dir="ltr"
      className="group relative flex flex-col text-start focus-visible:outline-none"
    >
      {/* Top folder tab */}
      <div className="flex items-end">
        <div className="h-3.5 w-20 rounded-t-xl border border-b-0 border-border/90 bg-secondary transition-colors group-hover:border-primary/30 group-hover:bg-accent sm:h-4 sm:w-24" />
      </div>

      {/* Main folder body */}
      <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl rounded-tl-none border border-border/90 bg-secondary/75 shadow-[0_1px_2px_oklch(0.22_0.012_50/0.05),0_10px_26px_-18px_oklch(0.22_0.012_50/0.25)] transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:border-primary/35 group-hover:shadow-[0_2px_4px_oklch(0.22_0.012_50/0.05),0_22px_42px_-20px_oklch(0.22_0.012_50/0.35)] group-focus-visible:ring-2 group-focus-visible:ring-ring group-active:scale-[0.99]">
        {/* Photo preview pocket */}
        <div className="relative h-24 w-full overflow-hidden px-2.5 pt-2.5 sm:h-32 sm:px-3.5 sm:pt-3">
          {photos.length > 0 ? (
            <div
              className="grid h-full gap-1.5 sm:gap-2"
              style={{ gridTemplateColumns: `repeat(${photos.length}, minmax(0, 1fr))` }}
            >
              {photos.map((src, idx) => (
                <div
                  key={src}
                  className="relative h-full overflow-hidden rounded-t-lg bg-muted shadow-xs ring-1 ring-black/8 transition-transform duration-500 ease-out group-hover:-translate-y-1"
                  style={{ transitionDelay: `${idx * 35}ms` }}
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center rounded-t-lg border border-dashed border-border/80 bg-card/50 text-muted-foreground/60">
              <ImageOff className="size-5" aria-hidden="true" />
            </div>
          )}
        </div>

        {/* Front folder pocket */}
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-2 border-t border-border/80 bg-card p-3.5 shadow-[0_-6px_16px_-10px_oklch(0.22_0.012_50/0.18)] sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground sm:size-9 sm:rounded-xl">
              <CategoryIcon name={name} className="size-4 sm:size-4.5" />
            </span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
              {count}
            </span>
          </div>

          <div>
            <h3 className="font-serif text-[15px] leading-snug font-semibold text-foreground transition-colors group-hover:text-primary sm:text-lg">
              {name}
            </h3>
            <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
              {count === 1 ? '1 recipe' : `${count} recipes`}
            </p>
          </div>
        </div>
      </div>
    </button>
  )
}
