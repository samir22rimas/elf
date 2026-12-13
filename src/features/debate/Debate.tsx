import { useEffect, useState } from 'react'
import { elves, type ElfId } from '../../../shared/personas'
import type { ElvesResult } from '../../../shared/results'
import { Button } from '../../components/Button'
import { ElfPortrait } from '../../components/Illustrations'

type Props = { result: ElvesResult; onVerdict: () => void; onBack: () => void }

const elfRoleBadges: Record<ElfId, string> = {
  pip: 'border-pip/40 bg-pip/15 text-emerald-200',
  noelle: 'border-noelle/45 bg-noelle/15 text-rose-200',
  jinx: 'border-jinx/45 bg-jinx/15 text-amber-200',
}

const consensusLabels: Record<ElvesResult['consensusType'], string> = {
  unanimous: 'Unanimous agreement',
  majority_2_to_1: '2-to-1 majority',
  split_decision: 'Split council',
}

export function Debate({ result, onVerdict, onBack }: Props) {
  const [shown, setShown] = useState(1)
  const { gifts, turns, scores, closingClash, consensusType, decisionGuide } = result
  const turn = turns[shown - 1]!
  const done = shown === turns.length
  const title = (id: string) => gifts.find((gift) => gift.id === id)?.title
  const name = (id?: ElfId) => elves.find((elf) => elf.id === id)?.name
  const pick = (id: ElfId) =>
    turns.slice(0, shown).find((t) => t.elf === id && t.round === 1)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (target && /INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY/.test(target.tagName)) return
      if (event.key === 'ArrowRight' && !done) {
        setShown((current) => Math.min(turns.length, current + 1))
      } else if (event.key === 'ArrowLeft' && shown > 1) {
        setShown((current) => Math.max(1, current - 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [done, shown, turns.length])

  const progressPct = Math.round((shown / turns.length) * 100)

  return (
    <section className="py-10 sm:py-12">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-gold-light uppercase">
            Step 3 · The Workshop Debate
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-ivory sm:text-5xl">
            The workshop table
          </h1>
          <p className="mt-2 text-sm font-medium text-gold-light sm:text-base">
            {turn.round === 1
              ? 'Round 1: Opening pitches for their top picks'
              : 'Round 2: Cross-talk & pushback across candidates'}
          </p>
        </div>
        <span className="tabular-nums self-start rounded-full border border-gold/25 bg-forest-elevated/80 px-3.5 py-1 text-xs font-semibold text-cream/85 sm:self-auto">
          Turn {shown} of {turns.length}
        </span>
      </div>

      {/* Progress bar */}
      <div
        aria-hidden="true"
        className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-forest-elevated"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold to-gold-light transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Responsive Elf Council Seats */}
      <ul className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {elves.map((elf) => {
          const active = elf.id === turn.elf
          const chosen = pick(elf.id)
          return (
            <li
              key={elf.id}
              aria-current={active || undefined}
              className={`rounded-2xl border p-4 transition-all duration-200 motion-reduce:transition-none ${
                active
                  ? 'border-gold bg-ivory text-ink shadow-[0_14px_34px_-12px_rgb(0_0_0/0.65)] sm:-translate-y-1.5'
                  : 'border-gold/20 bg-forest-elevated/65 text-cream/85'
              }`}
            >
              <div className="flex items-center gap-3">
                <ElfPortrait elf={elf.id} className="size-12 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2
                      className={`font-display text-xl font-bold ${
                        active ? 'text-berry' : 'text-ivory'
                      }`}
                    >
                      {elf.name}
                    </h2>
                    {active && (
                      <span className="rounded-full bg-berry px-2 py-0.5 text-[10px] font-bold tracking-wide text-ivory uppercase">
                        Speaking
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${active ? 'text-ink-muted' : 'text-cream/65'}`}>
                    {elf.title}
                  </p>
                </div>
              </div>

              <div
                className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium ${
                  active
                    ? 'border border-gold/30 bg-cream text-ink'
                    : 'border border-gold/10 bg-pine-night/45 text-cream/80'
                }`}
              >
                <span className="block text-[10px] tracking-wider uppercase opacity-70">
                  Top pick
                </span>
                <span className="mt-0.5 block font-semibold">
                  {chosen ? title(chosen.giftId) : 'Waiting to pitch…'}
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      {/* Active Speech Stage */}
      <div
        aria-live="polite"
        className="surface-card mx-auto mt-7 p-6 text-center sm:p-9"
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${elfRoleBadges[turn.elf]}`}
          >
            {turn.round === 1 ? 'Opening Pitch' : 'Cross-Talk Rebuttal'}
          </span>
          <span className="text-xs font-semibold text-gold-light sm:text-sm">
            {turn.targetElf
              ? `${name(turn.elf)} challenges ${name(turn.targetElf)} over ${title(turn.giftId)}`
              : `${name(turn.elf)} backs ${title(turn.giftId)}`}
          </span>
        </div>

        <p className="mx-auto mt-4 max-w-2xl font-display text-xl leading-snug text-ivory sm:text-2xl">
          “{turn.argument}”
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={shown <= 1}
            onClick={() => setShown((current) => Math.max(1, current - 1))}
          >
            ← Previous
          </Button>
          <Button
            size="lg"
            onClick={done ? onVerdict : () => setShown((current) => current + 1)}
          >
            {done
              ? 'Take it to Santa →'
              : `Next argument (${shown} of ${turns.length}) →`}
          </Button>
          <Button variant="quiet" onClick={done ? () => setShown(1) : onVerdict}>
            {done ? 'Replay debate' : 'Skip to Santa'}
          </Button>
        </div>
        <div className="mt-3">
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer py-1 text-xs font-medium text-cream/65 underline underline-offset-4 hover:text-ivory"
          >
            Back to gift ideas
          </button>
        </div>
      </div>

      {/* Closing Clash & Decision Guide once debate unfolds */}
      {done && (
        <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="surface-card p-6">
            <div className="flex items-center justify-between gap-2 border-b border-gold/15 pb-3">
              <h2 className="font-display text-xl font-semibold text-ivory">
                Closing clash
              </h2>
              <span className="rounded-full border border-gold/30 bg-pine-night/60 px-2.5 py-0.5 text-xs font-medium text-gold-light">
                {consensusLabels[consensusType]}
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {closingClash.map((item) => (
                <li
                  key={item.elf}
                  className="flex items-start gap-3 rounded-xl border border-gold/15 bg-pine-night/45 p-3.5"
                >
                  <ElfPortrait elf={item.elf} className="size-9 shrink-0" />
                  <p className="text-sm leading-relaxed text-cream/90">
                    <strong className="font-semibold text-gold-light">
                      {name(item.elf)}:
                    </strong>{' '}
                    “{item.line}”
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-paper p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              Roundtable decision guide
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {decisionGuide.summary}
            </p>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="rounded-lg border border-ink/10 bg-cream/70 p-3">
                <dt className="text-xs font-bold text-forest uppercase">
                  Choose Pip’s practical path if
                </dt>
                <dd className="mt-0.5 text-ink">{decisionGuide.choosePracticalIf}</dd>
              </div>
              <div className="rounded-lg border border-ink/10 bg-cream/70 p-3">
                <dt className="text-xs font-bold text-berry uppercase">
                  Choose Noelle’s sentimental path if
                </dt>
                <dd className="mt-0.5 text-ink">{decisionGuide.chooseSentimentalIf}</dd>
              </div>
              <div className="rounded-lg border border-ink/10 bg-cream/70 p-3">
                <dt className="text-xs font-bold text-jinx uppercase">
                  Choose Jinx’s surprise path if
                </dt>
                <dd className="mt-0.5 text-ink">{decisionGuide.chooseChaoticIf}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Score Matrix */}
      {shown >= 3 && (
        <div className="surface-paper mt-8 overflow-hidden p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              Council scorecard (out of 10)
            </h2>
            <span className="text-xs text-ink-muted">
              7–10 Endorse · 4–6 Mixed · 1–3 Oppose
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-110 text-left text-sm text-ink">
              <thead>
                <tr className="border-b border-gold/45 text-xs tracking-wider text-ink-muted uppercase">
                  <th scope="col" className="py-2.5 pr-4">
                    Gift candidate
                  </th>
                  {elves.map((elf) => (
                    <th key={elf.id} scope="col" className="px-3 py-2.5 text-center">
                      {elf.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gifts.map((gift) => (
                  <tr key={gift.id} className="border-b border-ink/10 last:border-0">
                    <th scope="row" className="py-3 pr-4 font-semibold text-ink">
                      {gift.title}
                    </th>
                    {elves.map((elf) => {
                      const score = scores.find(
                        (s) => s.elf === elf.id && s.giftId === gift.id,
                      )?.score
                      const tone =
                        score !== undefined && score >= 7
                          ? 'text-forest font-bold'
                          : score !== undefined && score <= 3
                            ? 'text-berry font-semibold'
                            : 'text-ink-muted font-semibold'
                      return (
                        <td
                          key={elf.id}
                          className={`tabular-nums px-3 py-3 text-center font-display text-xl ${tone}`}
                        >
                          {score}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
