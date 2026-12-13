import type { Debate } from '../../../shared/ai'
import { elves } from '../../../shared/personas'

const stanceStyle = {
  endorse: 'bg-forest/12 text-forest',
  mixed: 'bg-gold/20 text-ink',
  oppose: 'bg-berry/12 text-berry',
} as const

export function Evaluations({ debate }: { debate: Debate }) {
  const name = (id: string) => elves.find((elf) => elf.id === id)?.name

  return (
    <section className="surface-paper mb-12 p-5 sm:p-7 [&_:focus-visible]:outline-berry">
      <div className="border-b border-gold/30 pb-4">
        <h2 className="font-display text-2xl font-bold text-ink">
          Full candidate breakdown
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Expand any gift to inspect every elf’s written evaluation and cross-talk notes.
        </p>
      </div>

      <div className="divide-y divide-gold/25">
        {debate.candidate_debates.map((item) => (
          <details key={item.candidate_id} className="py-4">
            <summary className="flex cursor-pointer items-center justify-between gap-3 font-display text-lg font-semibold text-ink select-none">
              <span>{item.candidate_title}</span>
              <span className="text-xs font-sans font-medium text-ink-muted">
                Read assessments
              </span>
            </summary>

            <div className="mt-4 space-y-3 text-sm">
              {elves.map(({ id }) => {
                const assessment = item.assessments[id]
                return (
                  <div
                    key={id}
                    className="rounded-xl border border-ink/10 bg-cream/65 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="font-semibold text-ink">{name(id)}</strong>
                      <span
                        className={`tabular-nums rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${stanceStyle[assessment.stance]}`}
                      >
                        {assessment.stance} · {assessment.score}/10
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-ink-muted">
                      {assessment.argument}
                    </p>
                  </div>
                )
              })}

              {item.cross_talk.length > 0 && (
                <div className="space-y-2 border-l-2 border-gold pl-3.5">
                  {item.cross_talk.map((line, index) => (
                    <p key={index} className="text-ink">
                      <span className="font-semibold">
                        {name(line.speaker)} → {name(line.target)}:
                      </span>{' '}
                      {line.rebuttal}
                    </p>
                  ))}
                </div>
              )}

              <p className="rounded-lg bg-forest/8 px-3.5 py-2.5 font-medium text-forest">
                Takeaway: {item.candidate_takeaway}
              </p>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
