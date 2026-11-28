import { FlaskConical, NotebookPen } from 'lucide-react'
import { formatNoteDate, type Labels } from '@/lib/recipe-utils'
import type { TrialNote } from '@/lib/recipes'

export function TrialNotes({
  notes,
  labels,
  rtl,
}: {
  notes: TrialNote[]
  labels: Labels
  rtl: boolean
}) {
  const sorted = [...notes].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <section
      aria-labelledby="notes-heading"
      className="rounded-2xl border border-moss-deep/65 bg-secondary/65 p-5 shadow-xs sm:p-6"
    >
      <div className="mb-5 flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg border border-moss/80 bg-card text-rust shadow-2xs">
          <FlaskConical className="size-4" aria-hidden="true" />
        </span>
        <h2 id="notes-heading" className="font-serif text-2xl font-bold text-rust sm:text-[28px]">
          {labels.notes}
        </h2>
      </div>

      {sorted.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-moss-deep/65 bg-card/75 p-4 text-sm text-moss-ink/85">
          <NotebookPen className="size-4 shrink-0 text-primary" aria-hidden="true" />
          {labels.notesEmpty}
        </div>
      ) : (
        <ol className="relative flex flex-col gap-4 border-s-2 border-dashed border-moss-deep ps-6">
          {sorted.map((note, i) => (
            <li key={`${note.date}-${i}`} className="relative">
              <span
                className="absolute top-4 -start-[31px] size-3 rounded-full border-2 border-card bg-primary shadow-sm"
                aria-hidden="true"
              />
              <article className="rounded-xl border border-moss/70 bg-card p-4 shadow-2xs">
                <time
                  dateTime={note.date}
                  className="font-serif text-sm font-semibold italic text-rust"
                >
                  {formatNoteDate(note.date, rtl)}
                </time>
                <p className="mt-1.5 leading-relaxed text-pretty">{note.note}</p>
              </article>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
