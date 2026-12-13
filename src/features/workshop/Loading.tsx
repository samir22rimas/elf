import { Button } from '../../components/Button'

const text = {
  gifts: ['The workshop is busy.', 'The elves are gathering gift ideas.'],
  debate: ['The elves are arguing.', 'Then Santa will weigh what they said.'],
}

type Props = { what: keyof typeof text; onCancel: () => void }

export function Loading({ what, onCancel }: Props) {
  const [title, detail] = text[what]

  return (
    <section className="flex flex-col items-center py-20 text-center">
      <div aria-hidden="true" className="flex w-64 justify-around border-t-2 border-gold">
        {['h-8', 'h-16', 'h-11'].map((height, index) => (
          <span
            key={height}
            className="flex origin-top flex-col items-center motion-safe:animate-swing motion-safe:[animation-direction:alternate] motion-safe:[animation-iteration-count:infinite]"
            style={{ animationDelay: `${index * 250}ms` }}
          >
            <span className={`w-px bg-gold ${height}`} />
            <span className="size-12 border-2 border-gold bg-cream" />
          </span>
        ))}
      </div>
      <div role="status" className="mt-12">
        <h1 className="font-display text-4xl font-bold">{title}</h1>
        <p className="mt-3 text-cream/85">{detail} This can take a minute or two.</p>
      </div>
      <Button variant="quiet" className="mt-8" onClick={onCancel}>
        Cancel
      </Button>
    </section>
  )
}
