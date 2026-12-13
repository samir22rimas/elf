import { useState } from 'react'
import { elves, type ElfId } from '../../../shared/personas'
import type { ElvesResult } from '../../../shared/results'
import { Button } from '../../components/Button'

type Props = { result: ElvesResult; onVerdict: () => void; onBack: () => void }

export function Debate({ result, onVerdict, onBack }: Props) {
  const [shown, setShown] = useState(1)
  const { gifts, turns, scores } = result
  const turn = turns[shown - 1]!
  const done = shown === turns.length
  const title = (id: string) => gifts.find((gift) => gift.id === id)?.title
  const name = (id?: ElfId) => elves.find((elf) => elf.id === id)?.name
  const pick = (id: ElfId) =>
    turns.slice(0, shown).find((t) => t.elf === id && t.round === 1)

  return (
    <section className="py-10">
      <h1 className="font-display text-4xl font-bold">The workshop table</h1>
      <p className="mt-2 text-gold-light">
        {turn.round === 1 ? 'Round one: the pitches' : 'Round two: the pushback'}
      </p>

      <ul className="mt-8 grid grid-cols-3 items-end gap-2 border-b-8 border-gold sm:gap-5">
        {elves.map((elf) => {
          const active = elf.id === turn.elf
          const chosen = pick(elf.id)
          return (
            <li
              key={elf.id}
              aria-current={active || undefined}
              className={`flex h-full flex-col border-t-4 px-2 pt-3 pb-4 text-center text-ink transition-transform motion-reduce:transition-none ${active ? '-translate-y-3 border-berry bg-cream' : 'border-gold bg-cream/75'}`}
            >
              <h2 className="font-display text-2xl font-bold text-berry">{elf.name}</h2>
              <p className="text-xs">{elf.title}</p>
              <p className="mt-3 text-sm font-bold sm:text-base">
                {chosen ? title(chosen.giftId) : 'Waiting to speak'}
              </p>
            </li>
          )
        })}
      </ul>

      <div aria-live="polite" className="mx-auto mt-10 min-h-48 max-w-2xl text-center">
        <p className="font-bold text-gold-light">
          {turn.targetElf
            ? `${name(turn.elf)} challenges ${name(turn.targetElf)} over ${title(turn.giftId)}`
            : `${name(turn.elf)} backs ${title(turn.giftId)}`}
        </p>
        <p className="mt-3 font-display text-2xl leading-snug">{turn.argument}</p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-6">
        <Button onClick={done ? onVerdict : () => setShown(shown + 1)}>
          {done ? 'Take it to Santa' : `Next argument (${shown} of ${turns.length})`}
        </Button>
        <Button variant="quiet" onClick={done ? () => setShown(1) : onVerdict}>
          {done ? 'Replay' : 'Skip to Santa'}
        </Button>
        <Button variant="quiet" onClick={onBack}>
          Back to the ideas
        </Button>
      </div>

      {shown >= 3 && (
        <table className="mt-12 w-full bg-cream text-left text-ink">
          <caption className="pb-3 text-left font-bold text-cream">
            Each elf’s score out of 10
          </caption>
          <thead>
            <tr className="border-b-2 border-gold">
              <th scope="col" className="p-3">
                Gift
              </th>
              {elves.map((elf) => (
                <th key={elf.id} scope="col" className="p-2 text-center">
                  {elf.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {gifts.map((gift) => (
              <tr key={gift.id} className="border-b border-gold/50">
                <th scope="row" className="p-3 font-normal">
                  {gift.title}
                </th>
                {elves.map((elf) => (
                  <td key={elf.id} className="p-2 text-center font-display text-xl">
                    {scores.find((s) => s.elf === elf.id && s.giftId === gift.id)?.score}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
