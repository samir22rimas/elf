import type { Debate } from '../../../shared/ai'
import { elves } from '../../../shared/personas'

export function Evaluations({ debate }: { debate: Debate }) {
  const name = (id: string) => elves.find((elf) => elf.id === id)?.name

  return (
    <section className="mb-12 bg-cream px-5 py-6 text-ink [&_:focus-visible]:outline-berry">
      <h2 className="font-display text-2xl font-bold">Everything the elves said</h2>
      {debate.candidate_debates.map((item) => (
        <details key={item.candidate_id} className="border-b border-gold py-3">
          <summary className="cursor-pointer font-bold">{item.candidate_title}</summary>
          {elves.map(({ id }) => (
            <p key={id} className="mt-3">
              <strong>
                {name(id)} ({item.assessments[id].stance}):
              </strong>{' '}
              {item.assessments[id].argument}
            </p>
          ))}
          {item.cross_talk.map((line, index) => (
            <p key={index} className="mt-3 border-l-2 border-gold pl-3">
              {name(line.speaker)} to {name(line.target)}: {line.rebuttal}
            </p>
          ))}
          <p className="mt-3 font-bold">{item.candidate_takeaway}</p>
        </details>
      ))}
      <h3 className="mt-6 font-bold">Closing words</h3>
      {debate.roundtable_verdict.closing_clash.map((line, index) => (
        <p key={index} className="mt-2">
          {name(line.speaker)}: {line.line}
        </p>
      ))}
    </section>
  )
}
