import type { Gift } from '../../../shared/results'
import type { RecipientProfile } from '../../../shared/schemas'
import { Button } from '../../components/Button'

type Props = {
  gifts: Gift[]
  profile: RecipientProfile
  note: string
  onDebate: () => void
  onEdit: () => void
  onRestart: () => void
}

export function GiftList({ gifts, profile, note, onDebate, onEdit, onRestart }: Props) {
  const amount = (value: number) => value.toLocaleString('en')

  return (
    <section className="py-12">
      <h1 className="font-display text-4xl font-bold text-balance sm:text-5xl">
        {gifts.length} ideas for your {profile.relationship.toLowerCase()}
      </h1>
      <p className="mt-3 text-cream/85">{note}</p>

      <ul className="mt-10 bg-cream px-5 text-ink sm:px-10">
        {gifts.map((gift) => (
          <li
            key={gift.id}
            className="grid gap-3 border-b border-gold py-8 last:border-0 md:grid-cols-[1fr_14rem] md:gap-10"
          >
            <div>
              <h2 className="font-display text-2xl font-bold text-berry">{gift.title}</h2>
              <p className="mt-2 max-w-xl">{gift.description}</p>
              <p className="mt-3 max-w-xl border-l-2 border-gold pl-3 text-ink/80">
                {gift.whyItFits}
              </p>
            </div>
            <p className="md:text-right">
              <span className="block font-display text-xl font-bold">
                {amount(gift.priceMin)} to {amount(gift.priceMax)} {gift.currency}
              </span>
              <span className="text-sm text-ink/75">Estimate, {gift.category}</span>
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap items-center gap-8">
        <Button onClick={onDebate}>Call the elves to the table</Button>
        <Button variant="quiet" onClick={onEdit}>
          Edit your letter
        </Button>
        <Button variant="quiet" onClick={onRestart}>
          Start again for someone else
        </Button>
      </div>
    </section>
  )
}
