import { useState } from 'react'
import type { Gifts } from '../../../shared/ai'
import type { Gift } from '../../../shared/results'
import type { RecipientProfile } from '../../../shared/schemas'
import { Button } from '../../components/Button'

type Props = {
  gifts: Gift[]
  profile: RecipientProfile
  note: string
  source: 'mock' | 'live'
  feasibility: Gifts['feasibility_status']
  analysis?: Gifts['profile_analysis']
  onDebate: () => void
  onEdit: () => void
  onRestart: () => void
}

const feasibilityLabels: Record<
  Gifts['feasibility_status'],
  { label: string; style: string }
> = {
  optimal: {
    label: 'Optimal budget match',
    style: 'border-pip/45 bg-pip/15 text-emerald-200',
  },
  constrained: {
    label: 'Tight constraints',
    style: 'border-jinx/45 bg-jinx/15 text-amber-200',
  },
  infeasible: {
    label: 'Adjusted for budget',
    style: 'border-berry/45 bg-berry/15 text-rose-200',
  },
}

export function GiftList({
  gifts,
  profile,
  note,
  source,
  feasibility,
  analysis,
  onDebate,
  onEdit,
  onRestart,
}: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const amount = (value: number) => value.toLocaleString('en')
  const feasibilityMeta = feasibilityLabels[feasibility]

  function sampleImagesUrl(gift: Gift) {
    const query = [gift.title, ...gift.searchKeywords].filter(Boolean).join(' ')
    return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`
  }

  async function copyKeywords(giftId: string, keywords: string[]) {
    try {
      await navigator.clipboard.writeText(keywords.join(' '))
      setCopiedId(giftId)
      window.setTimeout(() => {
        setCopiedId((current) => (current === giftId ? null : current))
      }, 2000)
    } catch {
      // Clipboard may be blocked in restricted browser contexts; fail silently.
    }
  }

  return (
    <section className="py-10 sm:py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-gold-light uppercase">
            Step 2 · Shortlisted Candidates
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-balance text-ivory sm:text-5xl">
            {gifts.length} ideas for your {profile.relationship.toLowerCase()}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm text-cream/80 sm:text-base">{note}</p>
        </div>
        <span
          className={`inline-flex self-start rounded-full border px-3 py-1 text-xs font-semibold sm:self-auto ${feasibilityMeta.style}`}
        >
          {feasibilityMeta.label}
        </span>
      </div>

      {source === 'mock' && (
        <div
          role="note"
          className="mt-6 rounded-2xl border border-gold/35 bg-forest-elevated/80 px-5 py-3.5 text-sm text-cream/90"
        >
          <strong className="font-semibold text-gold-light">Demo Mode active:</strong>{' '}
          These sample recommendations come from the built-in workshop fixture
          (`AI_MODE=mock`) rather than a live AI generation for your letter.
        </div>
      )}

      {analysis && (
        <div className="surface-card mt-6 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tracking-[0.08em] text-gold-light uppercase">
              Themes spotted:
            </span>
            {analysis.key_themes.map((theme) => (
              <span
                key={theme}
                className="rounded-full border border-gold/25 bg-pine-night/55 px-3 py-0.5 text-xs font-medium text-ivory"
              >
                {theme}
              </span>
            ))}
          </div>
          {analysis.cliches_avoided.length > 0 && (
            <p className="mt-3 text-xs text-cream/70">
              <span className="font-semibold text-cream/90">Clichés skipped:</span>{' '}
              {analysis.cliches_avoided.join(' · ')}
            </p>
          )}
        </div>
      )}

      <ul className="mt-7 space-y-5">
        {gifts.map((gift, index) => (
          <li key={gift.id} className="surface-paper p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-4 border-b border-gold/25 pb-5 md:flex-row md:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tabular-nums rounded-full bg-forest px-2.5 py-0.5 text-xs font-semibold text-ivory">
                    0{index + 1}
                  </span>
                  <span className="rounded-full border border-ink/15 bg-cream px-2.5 py-0.5 text-xs font-semibold capitalize text-ink-muted">
                    {gift.category}
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-2xl font-bold text-berry sm:text-[1.7rem]">
                  {gift.title}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink sm:text-base">
                  {gift.description}
                </p>
              </div>

              <div className="shrink-0 rounded-xl border border-gold/35 bg-cream px-4 py-3 md:min-w-52 md:text-right">
                <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                  Estimated range
                </p>
                <p className="tabular-nums mt-0.5 font-display text-xl font-bold text-ink">
                  {amount(gift.priceMin)}–{amount(gift.priceMax)} {gift.currency}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="border-l-2 border-gold pl-3.5">
                <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
                  Why it fits
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink">{gift.whyItFits}</p>
              </div>
              <div className="border-l-2 border-forest/35 pl-3.5">
                <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
                  Practicality &amp; care
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                  {gift.practicalityNotes}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
              <div className="flex flex-wrap gap-1.5">
                {gift.matchedAttributes.map((attr) => (
                  <span
                    key={attr}
                    className="rounded-full bg-forest/10 px-2.5 py-1 text-xs font-medium text-forest"
                  >
                    {attr}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={sampleImagesUrl(gift)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-forest/35 bg-forest/8 px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:border-forest hover:bg-forest/15"
                  aria-label={`View sample images for ${gift.title}`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="size-3.5"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <circle cx="8.5" cy="9" r="1.5" />
                    <path d="m21 15-4.5-4.5L7 20" />
                  </svg>
                  View sample images
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>

                {gift.searchKeywords.length > 0 && (
                  <button
                    type="button"
                    onClick={() => copyKeywords(gift.id, gift.searchKeywords)}
                    className="cursor-pointer rounded-full border border-ink/20 bg-white/80 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-forest hover:bg-white"
                  >
                    {copiedId === gift.id
                      ? 'Search keywords copied'
                      : `Copy search terms: “${gift.searchKeywords[0]}”`}
                  </button>
                )}
              </div>
            </div>

            {gift.alternatives.length > 0 && (
              <details className="mt-4 rounded-xl border border-ink/10 bg-cream/65 px-4 py-2.5">
                <summary className="cursor-pointer text-xs font-semibold text-ink select-none">
                  View {gift.alternatives.length} backup twists for this idea
                </summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {gift.alternatives.map((alt) => (
                    <div
                      key={alt.title}
                      className="rounded-lg border border-ink/10 bg-ivory p-3 text-xs"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-ink">{alt.title}</span>
                        <span className="tabular-nums shrink-0 font-semibold text-berry">
                          {amount(alt.priceMin)}–{amount(alt.priceMax)} {alt.currency}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-medium capitalize text-forest">
                        {alt.pivotType}
                      </p>
                      <p className="mt-1 leading-relaxed text-ink-muted">{alt.reason}</p>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-9 flex flex-wrap items-center gap-4">
        <Button size="lg" onClick={onDebate}>
          Call the elves to the table <span aria-hidden="true">→</span>
        </Button>
        <Button variant="secondary" onClick={onEdit}>
          Edit your letter
        </Button>
        <Button variant="quiet" onClick={onRestart}>
          Start again for someone else
        </Button>
      </div>
    </section>
  )
}
