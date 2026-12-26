import { BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

export function AppLogo({
  onClick,
  compactOnMobile = false,
}: {
  onClick: () => void
  compactOnMobile?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      dir="ltr"
      className="flex min-w-0 items-center gap-2 rounded-xl text-start transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:gap-2.5"
      aria-label="My Recipe Collection, go to main page"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-rust text-cream shadow-sm ring-1 ring-black/10 sm:size-9">
        <BookOpen className="size-4 sm:size-4.5" aria-hidden="true" />
      </span>
      <span
        className={cn(
          'truncate font-serif text-base font-bold tracking-tight text-rust sm:text-lg',
          compactOnMobile && 'hidden sm:inline',
        )}
      >
        My Recipe Collection
      </span>
    </button>
  )
}
