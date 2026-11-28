import { BookOpen } from 'lucide-react'

export function AppLogo({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      dir="ltr"
      className="flex items-center gap-2.5 rounded-xl text-start transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      aria-label="My Recipe Collection, go to main page"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-rust text-cream shadow-sm ring-1 ring-black/10 sm:size-9">
        <BookOpen className="size-4 sm:size-4.5" aria-hidden="true" />
      </span>
      <span className="font-serif text-xl font-bold tracking-tight whitespace-nowrap text-rust sm:text-[21px]">
        My Recipe Collection
      </span>
    </button>
  )
}
