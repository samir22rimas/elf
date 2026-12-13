import { elves } from '../../../shared/personas'
import { Button } from '../../components/Button'
import { GiftTag } from '../../components/GiftTag'

const strings = ['h-6 sm:h-10', 'h-6 sm:h-28', 'h-6 sm:h-16']

const steps = [
  ['You write a letter', 'Tell us who they are, what they love and your budget.'],
  ['The elves argue', 'Each one defends a different gift and challenges the others.'],
  ['Santa decides', 'He picks one gift and tells you why it suits them.'],
]

export function Landing({ onStart }: { onStart: () => void }) {
  return (
    <>
      <section className="grid items-center gap-14 py-14 lg:grid-cols-[1fr_1.1fr] lg:py-24">
        <div>
          <h1 className="font-display text-5xl leading-[1.05] font-bold text-balance sm:text-6xl">
            Find the gift that says what you mean.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-cream/85">
            Three elves will argue over what to give someone you love. Santa settles it.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Button onClick={onStart}>Write your letter</Button>
            <a
              href="#how"
              className="py-3 font-bold underline decoration-gold underline-offset-8"
            >
              See how they decide
            </a>
          </div>
        </div>

        <ul
          aria-label="Meet the elves"
          className="grid items-start gap-x-4 border-t-2 border-gold sm:grid-cols-3"
        >
          {elves.map((elf, index) => (
            <li
              key={elf.id}
              className="mx-auto flex w-full max-w-60 origin-top flex-col items-center motion-safe:animate-swing"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <span aria-hidden="true" className={`w-px bg-gold ${strings[index]}`} />
              <GiftTag>
                <div className="text-center">
                  <h2 className="font-display text-3xl font-bold text-berry">
                    {elf.name}
                  </h2>
                  <p className="text-sm">{elf.title}</p>
                  <p className="mt-4 font-display text-lg leading-snug">{elf.question}</p>
                </div>
              </GiftTag>
            </li>
          ))}
        </ul>
      </section>

      <section id="how" className="scroll-mt-6 border-t border-gold/40 py-16">
        <h2 className="font-display text-3xl font-bold">How the workshop decides</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li key={title} className="flex gap-5">
              <span
                aria-hidden="true"
                className="font-display text-5xl leading-none text-gold-light"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 text-cream/80">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
