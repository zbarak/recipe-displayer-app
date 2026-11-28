import { BookOpen } from 'lucide-react'

export function AppLogo({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl text-start transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      aria-label="Culinary Notebook, go to Discover"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-rust text-cream shadow-sm ring-1 ring-black/10">
        <BookOpen className="size-4.5" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span className="block font-serif text-xl font-bold tracking-tight text-rust">Culinary Notebook</span>
        <span className="block text-xs font-medium text-moss-ink/80">מחברת המתכונים שלי</span>
      </span>
    </button>
  )
}
