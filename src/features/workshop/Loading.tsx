import { useEffect, useState } from 'react'
import { elves } from '../../../shared/personas'
import { Button } from '../../components/Button'
import { ElfPortrait, SantaPortrait } from '../../components/Illustrations'

const stages = {
  gifts: {
    title: 'The workshop is gathering gift ideas',
    detail: 'Checking your recipient clues, budget bounds, and accessibility notes.',
    steps: [
      'Reading your letter & key themes',
      'Filtering clichés & budget bounds',
      'Drafting tailored gift candidates',
    ],
  },
  debate: {
    title: 'The elves are debating around the table',
    detail: 'Pip, Noelle, and Jinx are scoring every gift before Santa arbitrates.',
    steps: [
      'Pip, Noelle & Jinx scoring each gift',
      'Cross-talk rebuttals & closing clash',
      'Santa preparing the final sealed verdict',
    ],
  },
}

type Props = { what: keyof typeof stages; onCancel: () => void }

export function Loading({ what, onCancel }: Props) {
  const [seconds, setSeconds] = useState(0)
  const copy = stages[what]

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((value) => value + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [what])

  const activePhase = seconds < 6 ? 0 : seconds < 18 ? 1 : 2
  const mins = Math.floor(seconds / 60)
  const secs = String(seconds % 60).padStart(2, '0')

  return (
    <section className="mx-auto my-12 max-w-xl">
      <div className="surface-card flex flex-col items-center p-7 text-center sm:p-10">
        <div aria-hidden="true" className="flex items-center justify-center -space-x-2">
          {elves.map((elf, index) => (
            <div
              key={elf.id}
              className="motion-safe:animate-pulse"
              style={{ animationDelay: `${index * 220}ms` }}
            >
              <ElfPortrait
                elf={elf.id}
                className="size-14 rounded-full ring-2 ring-pine-night sm:size-16"
              />
            </div>
          ))}
          {what === 'debate' && (
            <div
              className="motion-safe:animate-pulse"
              style={{ animationDelay: '660ms' }}
            >
              <SantaPortrait className="size-16 rounded-full ring-2 ring-pine-night sm:size-18" />
            </div>
          )}
        </div>

        <div role="status" aria-live="polite" className="mt-7">
          <p className="tabular-nums inline-flex items-center gap-2 rounded-full border border-gold/25 bg-pine-night/60 px-3 py-1 text-xs font-medium text-gold-light">
            <span className="size-1.5 rounded-full bg-gold-light motion-safe:animate-ping" />
            Working · {mins}:{secs}
          </p>
          <h1 className="mt-4 font-display text-3xl font-semibold text-ivory sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-cream/80 sm:text-base">
            {copy.detail}
          </p>
        </div>

        <ol className="mt-7 w-full space-y-2.5 text-left">
          {copy.steps.map((label, index) => {
            const isCurrent = index === activePhase
            const isDone = index < activePhase
            return (
              <li
                key={label}
                className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors sm:text-sm ${
                  isCurrent
                    ? 'border-gold/50 bg-forest-soft/75 text-ivory'
                    : isDone
                      ? 'border-gold/20 bg-pine-night/35 text-gold-light'
                      : 'border-gold/10 bg-pine-night/25 text-cream/50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${
                    isCurrent ? 'bg-gold-light' : isDone ? 'bg-pip' : 'bg-cream/25'
                  }`}
                />
                <span>{label}</span>
              </li>
            )
          })}
        </ol>

        <p className="mt-5 text-xs text-cream/55">
          Live AI reasoning typically takes 15–60 seconds.
        </p>

        <Button variant="secondary" size="sm" className="mt-6" onClick={onCancel}>
          Cancel and go back
        </Button>
      </div>
    </section>
  )
}
