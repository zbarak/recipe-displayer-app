import { ArrowUpRight, ImageOff } from 'lucide-react'
import { CategoryIcon } from './category-icon'

export type FolderPalette = {
  tabBg: string
  pocketBg: string
  borderColor: string
  iconBg: string
  iconText: string
  badgeBg: string
  badgeText: string
  stripe: string
}

export const FOLDER_PALETTES: Record<string, FolderPalette> = {
  Cakes: {
    // Warm Peach (#dca791)
    tabBg: '#dca791',
    pocketBg: '#f4e0d7',
    borderColor: '#e2beb0',
    iconBg: '#fbede7',
    iconText: '#802d20',
    badgeBg: '#e1e7e3',
    badgeText: '#2f3e3b',
    stripe: '#dca791',
  },
  'Pies, Tarts & Crumbles': {
    // Spiced Apricot / Cinnamon (#c98556)
    tabBg: '#c98556',
    pocketBg: '#f3e1d1',
    borderColor: '#dfbda1',
    iconBg: '#fbf0e6',
    iconText: '#802d20',
    badgeBg: '#e1e7e3',
    badgeText: '#2f3e3b',
    stripe: '#c98556',
  },
  'Cookies & Bites': {
    // Toasted Wheat (#d7a773)
    tabBg: '#d7a773',
    pocketBg: '#f2e4ce',
    borderColor: '#dcc09b',
    iconBg: '#fbf2e4',
    iconText: '#802d20',
    badgeBg: '#e1e7e3',
    badgeText: '#2f3e3b',
    stripe: '#d7a773',
  },
  'Sweet Pastries': {
    // Terracotta (#c96148)
    tabBg: '#c96148',
    pocketBg: '#efd8d0',
    borderColor: '#daa394',
    iconBg: '#faeae5',
    iconText: '#c96148',
    badgeBg: '#e1e7e3',
    badgeText: '#2f3e3b',
    stripe: '#c96148',
  },
  'Breads & Rolls': {
    // Cool Blue-Moss (#98a6a1)
    tabBg: '#98a6a1',
    pocketBg: '#dce3e0',
    borderColor: '#bac4c0',
    iconBg: '#eef2f0',
    iconText: '#2f3e3b',
    badgeBg: '#cfd8d4',
    badgeText: '#2f3e3b',
    stripe: '#98a6a1',
  },
  'Savory Mains': {
    // Deep Rust (#802d20)
    tabBg: '#802d20',
    pocketBg: '#ead6d0',
    borderColor: '#cfa99f',
    iconBg: '#f6e8e4',
    iconText: '#802d20',
    badgeBg: '#e1e7e3',
    badgeText: '#2f3e3b',
    stripe: '#802d20',
  },
  Soups: {
    // Mineral Slate-Moss (#7d948b)
    tabBg: '#7d948b',
    pocketBg: '#dbe4e0',
    borderColor: '#b7c7c0',
    iconBg: '#edf3f0',
    iconText: '#2f3e3b',
    badgeBg: '#cfdcd7',
    badgeText: '#2f3e3b',
    stripe: '#7d948b',
  },
  Sides: {
    // Garden Sage (#8fa382)
    tabBg: '#8fa382',
    pocketBg: '#e1e8dc',
    borderColor: '#c1ceb8',
    iconBg: '#f0f4ed',
    iconText: '#2f3e3b',
    badgeBg: '#d4dfd0',
    badgeText: '#2f3e3b',
    stripe: '#8fa382',
  },
  'Basics, Doughs & Fillings': {
    // Warm Almond / Parchment (#b69b7d)
    tabBg: '#b69b7d',
    pocketBg: '#ece3d8',
    borderColor: '#d2c2af',
    iconBg: '#f7f2ec',
    iconText: '#6f554c',
    badgeBg: '#e1e7e3',
    badgeText: '#2f3e3b',
    stripe: '#b69b7d',
  },
  'Ice Cream': {
    // Pistachio Frost (#8ab0ab)
    tabBg: '#8ab0ab',
    pocketBg: '#dceae8',
    borderColor: '#b6d0cc',
    iconBg: '#eef6f5',
    iconText: '#2f3e3b',
    badgeBg: '#cfe0dd',
    badgeText: '#2f3e3b',
    stripe: '#8ab0ab',
  },
}

const FALLBACK_LIST = Object.values(FOLDER_PALETTES)

export function getCategoryPalette(name: string, index = 0): FolderPalette {
  return FOLDER_PALETTES[name] ?? FALLBACK_LIST[index % FALLBACK_LIST.length]
}

const CARD_TILTS = [
  '-rotate-3 translate-y-1.5 group-hover:-rotate-6 group-hover:-translate-y-1',
  'rotate-0 translate-y-0.5 z-10 group-hover:-translate-y-2',
  'rotate-3 translate-y-1.5 group-hover:rotate-6 group-hover:-translate-y-1',
]

type CategoryFolderCardProps = {
  name: string
  count: number
  index?: number
  previewImages: string[]
  onOpen: () => void
}

export function CategoryFolderCard({
  name,
  count,
  index = 0,
  previewImages,
  onOpen,
}: CategoryFolderCardProps) {
  const photos = previewImages.filter(Boolean).slice(0, 3)
  const palette = getCategoryPalette(name, index)

  return (
    <button
      type="button"
      onClick={onOpen}
      dir="ltr"
      className="group relative flex flex-col text-start focus-visible:outline-none"
    >
      {/* Color-coded top folder index tab with eyelet dot */}
      <div className="flex items-end">
        <div
          className="flex h-4 w-22 items-center px-2.5 rounded-t-xl transition-all duration-300 group-hover:w-26 sm:h-4.5 sm:w-26 sm:group-hover:w-30"
          style={{ backgroundColor: palette.tabBg }}
        >
          <span className="size-1.5 rounded-full bg-white/65" aria-hidden="true" />
        </div>
      </div>

      {/* Main folder body */}
      <div
        className="relative flex flex-1 flex-col overflow-hidden rounded-2xl rounded-tl-none border shadow-[0_2px_4px_rgba(45,30,24,0.05),0_14px_30px_-18px_rgba(45,30,24,0.22)] transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_6px_14px_rgba(45,30,24,0.07),0_26px_48px_-20px_rgba(45,30,24,0.3)] group-focus-visible:ring-2 group-focus-visible:ring-ring group-active:scale-[0.99]"
        style={{
          backgroundColor: palette.pocketBg,
          borderColor: palette.borderColor,
        }}
      >
        {/* Top accent lip matching the tab */}
        <div className="h-1 w-full" style={{ backgroundColor: palette.tabBg }} />

        {/* Fanned recipe photo cards peeking out of the folder pocket */}
        <div className="relative h-26 w-full overflow-hidden px-3 pt-3 sm:h-34 sm:px-4 sm:pt-3.5">
          {photos.length > 0 ? (
            <div
              className="grid h-full gap-1.5 sm:gap-2"
              style={{ gridTemplateColumns: `repeat(${photos.length}, minmax(0, 1fr))` }}
            >
              {photos.map((src, idx) => (
                <div
                  key={src}
                  className={`relative h-full overflow-hidden rounded-t-xl bg-card p-1 pb-0 shadow-sm ring-1 ring-black/8 transition-all duration-500 ease-out ${CARD_TILTS[idx] ?? ''}`}
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    className="size-full rounded-t-lg object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center rounded-t-xl border border-dashed border-border/80 bg-card/60 text-muted-foreground/60">
              <ImageOff className="size-5" aria-hidden="true" />
            </div>
          )}
        </div>

        {/* Front folder pocket with stitched inner highlight */}
        <div
          className="relative z-20 flex flex-1 flex-col justify-between gap-2.5 border-t bg-card p-3.5 shadow-[0_-10px_20px_-12px_rgba(45,30,24,0.2)] sm:p-4"
          style={{ borderTopColor: palette.borderColor }}
        >
          {/* Subtle stitched cookbook crease */}
          <div
            className="pointer-events-none absolute inset-x-3 top-1.5 border-t border-dashed opacity-50"
            style={{ borderTopColor: palette.borderColor }}
            aria-hidden="true"
          />

          <div className="mt-1 flex items-center justify-between gap-2">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105 sm:size-9 sm:rounded-xl"
              style={{ backgroundColor: palette.iconBg, color: palette.iconText }}
            >
              <CategoryIcon name={name} className="size-4 sm:size-4.5" />
            </span>
            <span
              className="rounded-full border border-moss/70 px-2.5 py-0.5 text-xs font-semibold tabular-nums"
              style={{ backgroundColor: palette.badgeBg, color: palette.badgeText }}
            >
              {count}
            </span>
          </div>

          <div className="flex items-end justify-between gap-1">
            <div>
              <h3 className="font-serif text-[15px] leading-snug font-bold text-rust transition-colors group-hover:text-primary sm:text-[19px]">
                {name}
              </h3>
              <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                {count === 1 ? '1 recipe filed' : `${count} recipes filed`}
              </p>
            </div>
            <ArrowUpRight
              className="size-4 shrink-0 text-moss-deep opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary group-hover:opacity-100"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </button>
  )
}
