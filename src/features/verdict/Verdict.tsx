import { useEffect, useRef, useState } from 'react'
import type { Decision } from '../../../shared/ai'
import { elves } from '../../../shared/personas'
import type { Gift } from '../../../shared/results'
import { Button } from '../../components/Button'
import { ElfPortrait, SantaPortrait } from '../../components/Illustrations'

type Props = {
  gifts: Gift[]
  decision: Decision
  onReplay: () => void
  onEdit: () => void
  onRestart: () => void
}

const assessmentBadge: Record<
  Decision['arbitration_summary']['competing_arguments_weighed'][number]['santa_assessment'],
  { label: string; style: string }
> = {
  adopted: { label: 'Adopted', style: 'bg-forest/15 text-forest' },
  partially_adopted: { label: 'Partially adopted', style: 'bg-gold/25 text-ink' },
  overruled: { label: 'Overruled', style: 'bg-berry/15 text-berry' },
}

const price = (gift?: Gift) =>
  gift &&
  `${gift.priceMin.toLocaleString('en')} to ${gift.priceMax.toLocaleString('en')} ${gift.currency} (estimate)`

export function Verdict({ gifts, decision, onReplay, onEdit, onRestart }: Props) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const primary = decision.primary_recommendation
  const backup = decision.backup_recommendation
  const find = (id: string) => gifts.find((gift) => gift.id === id)
  const primaryGift = find(primary.candidate_id)
  const backupGift = find(backup.candidate_id)
  const compliance = decision.arbitration_summary.constraint_compliance_check

  useEffect(() => {
    if (open) titleRef.current?.focus()
  }, [open])

  async function copyVerdictSummary() {
    const lines = [
      `ELF — Santa's Final Pick: ${primary.candidate_title}`,
      primaryGift ? `Estimated price: ${price(primaryGift)}` : '',
      `Why it wins: ${primary.why_it_wins}`,
      `Trade-off: ${primary.meaningful_trade_off}`,
      `Santa's tip: ${primary.mitigation_tip}`,
      primaryGift?.searchKeywords.length
        ? `Search terms: ${primaryGift.searchKeywords.join(', ')}`
        : '',
      `Backup pick: ${backup.candidate_title} — ${backup.when_to_choose_backup_instead}`,
    ].filter(Boolean)

    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts.
    }
  }

  if (!open) {
    return (
      <section className="mx-auto my-12 max-w-xl">
        <div className="surface-card flex flex-col items-center p-8 text-center sm:p-12">
          <SantaPortrait className="size-24" />
          <p className="mt-5 text-xs font-semibold tracking-[0.12em] text-gold-light uppercase">
            Step 4 · Final Arbitration
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ivory sm:text-4xl">
            Santa has weighed every argument.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-cream/80 sm:text-base">
            Pip, Noelle, and Jinx have rested their cases. Break the wax seal to reveal
            the final recommendation, trade-offs, and backup gift.
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-8 flex size-40 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-gold-light/70 bg-berry font-display text-lg font-bold text-ivory shadow-[0_14px_34px_-10px_rgb(0_0_0/0.7),inset_0_2px_0_rgb(255_255_255/0.2)] transition-transform duration-200 hover:scale-105 hover:bg-berry-soft motion-reduce:transition-none"
          >
            <span>Break the seal</span>
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="surface-paper mx-auto my-8 max-w-3xl p-6 transition-all duration-500 motion-reduce:transition-none starting:translate-y-4 starting:opacity-0 sm:my-10 sm:p-10 [&_:focus-visible]:outline-berry">
      <div className="space-y-8">
        <div className="flex flex-col items-center border-b border-gold/30 pb-7 text-center">
          <SantaPortrait className="size-16" />
          <p className="mt-3 text-xs font-bold tracking-[0.12em] text-berry uppercase">
            Santa’s Sealed Choice
          </p>
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="mt-2 font-display text-3xl font-bold text-balance text-ink outline-none sm:text-4xl"
          >
            {primary.candidate_title}
          </h1>
          {primaryGift && (
            <p className="tabular-nums mt-2 text-sm font-semibold text-forest sm:text-base">
              {price(primaryGift)}
            </p>
          )}
          {primaryGift && primaryGift.searchKeywords.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {primaryGift.searchKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full border border-ink/15 bg-cream px-3 py-1 text-xs font-medium text-ink-muted"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
          <div className="mt-5">
            <button
              type="button"
              onClick={copyVerdictSummary}
              className="cursor-pointer rounded-full border border-ink/20 bg-white/85 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-forest hover:bg-white"
            >
              {copied ? 'Verdict summary copied' : 'Copy full gift summary'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-base leading-relaxed text-ink sm:text-lg">
            {primary.why_it_wins}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-ink/12 bg-cream/75 p-4">
              <p className="text-xs font-bold tracking-[0.08em] text-berry uppercase">
                Honest trade-off
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                {primary.meaningful_trade_off}
              </p>
            </div>
            <div className="rounded-xl border border-ink/12 bg-cream/75 p-4">
              <p className="text-xs font-bold tracking-[0.08em] text-forest uppercase">
                Santa’s mitigation tip
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                {primary.mitigation_tip}
              </p>
            </div>
          </div>
        </div>

        <blockquote className="border-y border-gold/35 py-5 text-center font-display text-xl leading-snug text-berry sm:text-2xl">
          “{decision.christmas_verdict}”
        </blockquote>

        {/* Constraint Compliance */}
        <div className="rounded-xl border border-ink/12 bg-cream/65 p-4 sm:p-5">
          <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
            Workshop safety &amp; constraint check
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <span
              className={`rounded-full px-3 py-1 ${
                compliance.budget_respected
                  ? 'bg-forest/15 text-forest'
                  : 'bg-berry/15 text-berry'
              }`}
            >
              {compliance.budget_respected ? '✓ Budget respected' : '! Budget stretched'}
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                compliance.accessibility_respected
                  ? 'bg-forest/15 text-forest'
                  : 'bg-berry/15 text-berry'
              }`}
            >
              {compliance.accessibility_respected
                ? '✓ Accessibility verified'
                : '! Check ergonomics'}
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                compliance.relationship_and_age_appropriate
                  ? 'bg-forest/15 text-forest'
                  : 'bg-berry/15 text-berry'
              }`}
            >
              {compliance.relationship_and_age_appropriate
                ? '✓ Age & relationship appropriate'
                : '! Review appropriateness'}
            </span>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
            {compliance.notes}
          </p>
        </div>

        {/* Backup Gift */}
        <div className="rounded-2xl border border-gold/40 bg-cream p-5 sm:p-6">
          <p className="text-xs font-bold tracking-[0.1em] text-berry uppercase">
            Backup Recommendation
          </p>
          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold text-ink">
              {backup.candidate_title}
            </h2>
            {backupGift && (
              <span className="tabular-nums text-xs font-semibold text-forest sm:text-sm">
                {price(backupGift)}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            {backup.why_backup_is_appropriate}
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            <strong className="text-ink">When to pivot:</strong>{' '}
            {backup.when_to_choose_backup_instead}
          </p>
        </div>

        {/* Arbitration Audit */}
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">
            How Santa weighed the elves
          </h2>
          <div className="mt-4 space-y-3">
            {decision.arbitration_summary.competing_arguments_weighed.map((item) => {
              const elfMeta = elves.find((elf) => elf.id === item.elf)
              const badge = assessmentBadge[item.santa_assessment]
              return (
                <div
                  key={item.elf}
                  className="flex items-start gap-3.5 rounded-xl border border-ink/12 bg-cream/60 p-4"
                >
                  <ElfPortrait elf={item.elf} className="size-11 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-base font-bold text-ink">
                        {elfMeta?.name}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.style}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-forest">
                      Key point: {item.key_point}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {item.reasoning}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          {decision.arbitration_summary.disagreements_resolved.length > 0 && (
            <div className="mt-4 rounded-xl border border-ink/10 bg-cream/55 p-4">
              <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
                Disagreements resolved
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
                {decision.arbitration_summary.disagreements_resolved.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 border-t border-gold/25 pt-6">
          <Button variant="crimson" size="lg" onClick={onRestart}>
            Find another gift
          </Button>
          <Button variant="secondary" onClick={onEdit} className="!text-ivory">
            Edit your letter
          </Button>
          <button
            type="button"
            onClick={onReplay}
            className="cursor-pointer px-3 py-2 text-sm font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Hear the debate again
          </button>
        </div>
      </div>
    </section>
  )
}
