import { useState, type FormEvent } from 'react'
import { elves, type ElfId } from '../../../shared/personas'
import { currencies, relationships } from '../../../shared/schemas'
import { Button } from '../../components/Button'
import { ElfPortrait, PineSprig, SantaPortrait } from '../../components/Illustrations'
import { emptyLetter, type LetterValues } from '../letter/letterValues'

type Props = {
  onStart: (prefill?: Partial<LetterValues>) => void
}

type StarterPreset = {
  id: string
  label: string
  summary: string
  values: Partial<LetterValues>
}

const starterPresets: StarterPreset[] = [
  {
    id: 'partner',
    label: 'Partner · Cozy & stylish',
    summary: 'Coffee, film & quiet evenings',
    values: {
      relationship: 'Partner',
      ageRange: '26-40',
      interests: 'specialty coffee, film photography, slow mornings',
      hobbies: 'reading, cooking together',
      personality: ['Sentimental', 'Stylish', 'Calm'],
      occasion: 'Christmas',
    },
  },
  {
    id: 'sibling',
    label: 'Sibling · Creative & funny',
    summary: 'Music, cooking & first apartment',
    values: {
      relationship: 'Sibling',
      ageRange: '18-25',
      interests: 'music, football, photography',
      hobbies: 'cooking, sketching',
      personality: ['Creative', 'Funny'],
      occasion: 'Christmas',
      notes: 'Just moved into their first flat.',
    },
  },
  {
    id: 'parent',
    label: 'Parent · Practical & calm',
    summary: 'Herbal tea, garden & baking',
    values: {
      relationship: 'Parent',
      ageRange: '41-60',
      interests: 'herbal tea, gardening, local history',
      hobbies: 'baking, walking',
      personality: ['Practical', 'Calm'],
      occasion: 'Christmas',
    },
  },
  {
    id: 'friend',
    label: 'Friend · Adventurous',
    summary: 'Hiking, board games & travel',
    values: {
      relationship: 'Friend',
      ageRange: '26-40',
      interests: 'hiking, board games, craft chocolate',
      hobbies: 'travel, journaling',
      personality: ['Adventurous', 'Curious', 'Outgoing'],
      occasion: 'Christmas',
    },
  },
]

const councilPreview: Record<
  ElfId,
  {
    role: string
    badgeClass: string
    stanceLabel: string
    argument: string
    rebuttalTarget: string
  }
> = {
  pip: {
    role: 'Practical',
    badgeClass: 'border-pip/40 bg-pip/15 text-emerald-200',
    stanceLabel: 'Defends everyday usefulness',
    argument:
      '“Stoneware keeps heat longer and replaces three chipped mugs. It earns counter space every morning in January.”',
    rebuttalTarget: 'Checks Jinx on novelty clutter',
  },
  noelle: {
    role: 'Sentimental',
    badgeClass: 'border-noelle/45 bg-noelle/15 text-rose-200',
    stanceLabel: 'Defends personal meaning',
    argument:
      '“Pair it with a handwritten note about their Sunday ritual—now a simple cup becomes a memory they hold onto.”',
    rebuttalTarget: 'Softens Pip’s utility-only lens',
  },
  jinx: {
    role: 'Chaotic',
    badgeClass: 'border-jinx/45 bg-jinx/15 text-amber-200',
    stanceLabel: 'Defends surprise & delight',
    argument:
      '“A plain mug is polite; slip in an unexpected small-batch chili-cocoa tin and a riddle card so they actually grin.”',
    rebuttalTarget: 'Pushes past safe defaults',
  },
}

const elfDetails: Record<
  ElfId,
  {
    focus: string
    description: string
    accentBar: string
    roleColor: string
  }
> = {
  pip: {
    focus: 'Longevity, fit & real utility',
    description:
      'Guards your budget and rejects dust-collectors. Pip asks whether the gift actually fits their daily habits and space.',
    accentBar: 'bg-pip',
    roleColor: 'text-emerald-300',
  },
  noelle: {
    focus: 'Emotional resonance & warmth',
    description:
      'Reads between the lines of your letter. Noelle champions gifts that carry a quiet story, ritual, or shared memory.',
    accentBar: 'bg-noelle',
    roleColor: 'text-rose-300',
  },
  jinx: {
    focus: 'Originality & joyful surprise',
    description:
      'Breaks ties and vetoes predictable picks. Jinx brings playful twists they would never buy for themselves.',
    accentBar: 'bg-jinx',
    roleColor: 'text-amber-300',
  },
}

const workshopSteps = [
  {
    number: '01',
    title: 'Write a brief letter',
    detail:
      'Share who they are, a few interests or personality traits, and your budget in any supported currency.',
  },
  {
    number: '02',
    title: 'Hear the elves debate',
    detail:
      'Pip, Noelle, and Jinx score every candidate and challenge each other across two structured rounds.',
  },
  {
    number: '03',
    title: 'Break Santa’s seal',
    detail:
      'Santa arbitrates their arguments and delivers one clear recommendation, the key trade-off, and a backup.',
  },
] as const

export function Landing({ onStart }: Props) {
  const [activeElf, setActiveElf] = useState<ElfId>('noelle')
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null)
  const [relationship, setRelationship] = useState('')
  const [interests, setInterests] = useState('')
  const [budget, setBudget] = useState('')
  const [currency, setCurrency] = useState<string>(emptyLetter.currency)

  const currentVoice = councilPreview[activeElf]
  const activeElfMeta = elves.find((elf) => elf.id === activeElf)!

  function applyPreset(preset: StarterPreset) {
    setSelectedPreset(preset.id)
    setRelationship(preset.values.relationship ?? '')
    setInterests(preset.values.interests ?? '')
  }

  function handleQuickStart(event: FormEvent) {
    event.preventDefault()
    const presetValues =
      starterPresets.find((preset) => preset.id === selectedPreset)?.values ?? {}

    onStart({
      ...presetValues,
      ...(relationship ? { relationship } : {}),
      ...(interests.trim() ? { interests: interests.trim() } : {}),
      ...(budget.trim() ? { budget: budget.trim() } : {}),
      currency,
    })
  }

  return (
    <div id="top" className="pb-10">
      {/* Hero with seamless workshop illustration */}
      <section className="relative pt-8 pb-6 lg:pt-14 lg:pb-12">
        {/* Desktop seamless artwork layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -right-8 hidden w-[74%] overflow-hidden lg:block"
        >
          <img
            src="/workshop-hero.jpg"
            alt=""
            className="h-full w-full object-cover object-[72%_center] opacity-95"
          />
          {/* Edge fades so artwork melts seamlessly into #091811 canvas */}
          <div className="absolute inset-0 bg-gradient-to-r from-pine-night via-pine-night/75 via-28% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-pine-night via-transparent via-20% to-pine-night/70" />
          <div className="absolute inset-0 bg-gradient-to-l from-pine-night/85 via-transparent via-18% to-transparent" />
        </div>

        <div className="relative z-10 max-w-xl motion-safe:animate-fade-up lg:py-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-forest-elevated/75 px-3.5 py-1.5 text-xs font-medium text-gold-light backdrop-blur-sm">
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
              className="size-3.5 text-gold-light"
            >
              <path d="M8 1.5l1.85 3.75 4.15.6-3 2.92.71 4.13L8 10.95 4.29 12.9l.71-4.13-3-2.92 4.15-.6L8 1.5z" />
            </svg>
            AI-Powered Christmas Gift Finder
          </div>

          <h1 className="mt-5 font-display text-4xl leading-[1.06] font-bold tracking-tight text-balance text-ivory sm:text-5xl lg:text-[3.65rem]">
            Find the gift that says{' '}
            <span className="font-semibold text-gold-light">what you mean.</span>
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-cream/85 sm:text-lg">
            Tell us who you&apos;re gifting, and let our three elves debate from opposing
            angles before Santa seals the perfect choice.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button size="lg" onClick={() => onStart()}>
              Start Finding Gifts <span aria-hidden="true">→</span>
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() =>
                document.getElementById('council')?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Meet the Council
            </Button>
          </div>

          <div className="mt-8 flex items-center gap-3.5">
            <div className="flex -space-x-2">
              {elves.map((elf) => (
                <ElfPortrait
                  key={elf.id}
                  elf={elf.id}
                  className="size-8 rounded-full ring-2 ring-pine-night"
                />
              ))}
            </div>
            <p className="text-xs font-medium text-cream/75 sm:text-sm">
              <span className="text-ivory">Pip</span> (Practical) ·{' '}
              <span className="text-ivory">Noelle</span> (Sentimental) ·{' '}
              <span className="text-ivory">Jinx</span> (Chaotic)
            </p>
          </div>
        </div>

        {/* Mobile / tablet framed illustration */}
        <div className="relative mt-8 overflow-hidden rounded-2xl border border-gold/20 bg-pine-night lg:hidden">
          <img
            src="/workshop-hero.jpg"
            alt="Santa Claus and three workshop elves—Pip, Noelle, and Jinx—gathered around a glowing wrapped Christmas gift"
            className="aspect-[16/10] w-full object-cover object-[70%_35%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pine-night/80 via-transparent to-transparent"
          />
        </div>

        {/* Floating Quick-Start Pill Bar */}
        <div id="quickstart" className="relative z-20 mt-6 scroll-mt-24 lg:mt-10">
          <form
            onSubmit={handleQuickStart}
            className="rounded-3xl border border-gold/25 bg-pine-night/85 p-4 shadow-[0_24px_50px_-15px_rgb(0_0_0/0.8)] backdrop-blur-md sm:p-5 lg:rounded-full lg:py-3 lg:pr-3 lg:pl-7"
          >
            <div className="grid items-center gap-3.5 lg:grid-cols-[1.2fr_1fr_1.15fr_0.95fr_auto] lg:gap-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="hidden size-10 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-forest-elevated/80 text-gold-light sm:flex"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="size-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 12v8H4v-8M2 7h20v5H2V7zm10 13V7m0 0H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zm0 0h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z"
                    />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-ivory sm:text-lg">
                    Who are we gifting?
                  </p>
                  <p className="truncate text-xs text-cream/65">
                    A friend, family member, or someone special
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="quick-relationship" className="sr-only">
                  Relationship
                </label>
                <select
                  id="quick-relationship"
                  value={relationship}
                  onChange={(event) => setRelationship(event.target.value)}
                  className="min-h-11 w-full rounded-full border border-gold/20 bg-forest-elevated/75 px-4 py-2 text-sm text-ivory focus:border-gold-light focus:outline-none"
                >
                  <option value="" className="bg-pine-night text-cream">
                    e.g. a friend
                  </option>
                  {relationships.map((item) => (
                    <option key={item} value={item} className="bg-pine-night text-ivory">
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quick-interests" className="sr-only">
                  What do they love?
                </label>
                <input
                  id="quick-interests"
                  type="text"
                  placeholder="Likes: coffee, sketching…"
                  value={interests}
                  onChange={(event) => setInterests(event.target.value)}
                  className="min-h-11 w-full rounded-full border border-gold/20 bg-forest-elevated/75 px-4 py-2 text-sm text-ivory placeholder:text-cream/50 focus:border-gold-light focus:outline-none"
                />
              </div>

              <div className="flex gap-1.5">
                <label htmlFor="quick-budget" className="sr-only">
                  Budget
                </label>
                <input
                  id="quick-budget"
                  type="text"
                  inputMode="decimal"
                  placeholder="Budget"
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                  className="min-h-11 min-w-0 flex-1 rounded-full border border-gold/20 bg-forest-elevated/75 px-4 py-2 text-sm text-ivory placeholder:text-cream/50 focus:border-gold-light focus:outline-none"
                />
                <select
                  aria-label="Currency"
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value)}
                  className="min-h-11 rounded-full border border-gold/20 bg-forest-elevated/75 px-3 py-2 text-xs font-semibold text-gold-light focus:border-gold-light focus:outline-none"
                >
                  {currencies.map((item) => (
                    <option key={item} value={item} className="bg-pine-night text-ivory">
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <Button type="submit" size="md" className="w-full lg:w-auto">
                Find the Perfect Gift <span aria-hidden="true">→</span>
              </Button>
            </div>
          </form>

          {/* 1-click starter templates */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="mr-1 font-medium text-cream/60">Quick templates:</span>
            {starterPresets.map((preset) => {
              const isActive = selectedPreset === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 transition-colors ${
                    isActive
                      ? 'border-gold bg-forest-soft text-ivory'
                      : 'border-gold/20 bg-forest-elevated/45 text-cream/80 hover:border-gold/45 hover:text-ivory'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => onStart(emptyLetter)}
              className="cursor-pointer px-2 py-1.5 font-semibold text-gold-light underline decoration-gold/50 underline-offset-4 hover:decoration-gold-light"
            >
              Blank letter
            </button>
          </div>
        </div>
      </section>

      {/* 4-Pillar Workshop Strip */}
      <section
        aria-label="Workshop highlights"
        className="mt-4 grid grid-cols-1 gap-4 border-y border-gold/15 py-7 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-forest-elevated/70 text-gold-light"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="size-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"
              />
            </svg>
          </span>
          <div>
            <p className="text-sm font-semibold text-ivory">Smart AI Suggestions</p>
            <p className="text-xs text-cream/65">Tailored to traits &amp; budget</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-forest-elevated/70 text-gold-light"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="size-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 20h5v-2a4 4 0 00-4-4h-1m-4 6H2v-2a4 4 0 014-4h3m4 6v-2a4 4 0 00-4-4m4-5a3 3 0 11-6 0 3 3 0 016 0zm7 2a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
              />
            </svg>
          </span>
          <div>
            <p className="text-sm font-semibold text-ivory">Three Elves. One Debate.</p>
            <p className="text-xs text-cream/65">Practical, sentimental &amp; chaotic</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-forest-elevated/70 text-berry-soft"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="size-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </span>
          <div>
            <p className="text-sm font-semibold text-ivory">Santa’s Final Pick</p>
            <p className="text-xs text-cream/65">Clear verdict plus backup option</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-forest-elevated/70 text-gold-light"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="size-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
          </span>
          <div>
            <p className="text-sm font-semibold text-ivory">Every Little Feeling</p>
            <p className="text-xs text-cream/65">Thoughtful gifting without guesswork</p>
          </div>
        </div>
      </section>

      {/* Interactive Council & Santa Arbitration */}
      <section id="council" className="scroll-mt-24 pt-16 pb-10 sm:pt-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-gold-light uppercase">
              The Workshop Council
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ivory sm:text-4xl">
              Three distinct voices, kept honest by Santa
            </h2>
          </div>
          <PineSprig className="h-4 w-28 text-gold-light" />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {elves.map((elf) => {
            const detail = elfDetails[elf.id]
            const preview = councilPreview[elf.id]
            return (
              <article
                key={elf.id}
                className="surface-card relative flex flex-col justify-between overflow-hidden p-6"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1 ${detail.accentBar}`}
                />
                <div>
                  <div className="flex items-center gap-4">
                    <ElfPortrait elf={elf.id} className="size-16 shrink-0" />
                    <div>
                      <p
                        className={`text-xs font-semibold tracking-[0.08em] uppercase ${detail.roleColor}`}
                      >
                        {preview.role}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-ivory">
                        {elf.name}
                      </h3>
                      <p className="text-xs text-cream/65">{elf.title}</p>
                    </div>
                  </div>

                  <blockquote className="mt-5 border-l-2 border-gold/45 pl-3.5 font-display text-lg leading-snug text-gold-light">
                    “{elf.question}”
                  </blockquote>

                  <p className="mt-3 text-sm leading-relaxed text-cream/75">
                    {detail.description}
                  </p>
                </div>

                <p className="mt-5 border-t border-gold/15 pt-3 text-xs font-medium text-cream/60">
                  Focus: <span className="text-cream/90">{detail.focus}</span>
                </p>
              </article>
            )
          })}
        </div>

        {/* Interactive Sample Debate + Santa Capstone */}
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="surface-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/15 pb-3.5">
              <span className="text-xs font-semibold tracking-[0.1em] text-gold-light uppercase">
                Sample Debate · Stoneware Pour-Over Mug
              </span>
              <div
                role="tablist"
                aria-label="Inspect elf stance"
                className="flex gap-1.5"
              >
                {elves.map((elf) => {
                  const selected = elf.id === activeElf
                  return (
                    <button
                      key={elf.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveElf(elf.id)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-gold bg-forest-soft text-ivory'
                          : 'border-gold/20 bg-pine-night/45 text-cream/70 hover:text-ivory'
                      }`}
                    >
                      {elf.name}
                    </button>
                  )
                })}
              </div>
            </div>

            <div
              role="tabpanel"
              aria-label={`${activeElfMeta.name}'s argument`}
              className="mt-4"
            >
              <p className="text-xs font-semibold text-gold-light">
                {activeElfMeta.name} · {currentVoice.stanceLabel}
              </p>
              <p className="mt-2 font-display text-xl leading-snug text-ivory">
                {currentVoice.argument}
              </p>
              <p className="mt-3 text-xs text-cream/65">{currentVoice.rebuttalTarget}</p>
            </div>
          </div>

          <div className="surface-paper flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
            <SantaPortrait className="size-18 shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-bold tracking-[0.12em] text-berry uppercase">
                Final Arbitration · Santa Claus
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold text-ink">
                One sealed verdict—with trade-offs &amp; backup
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                Santa evaluates who made the strongest case and seals one confident gift
                plus a backup option.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How the Workshop Decides */}
      <section
        id="how"
        className="scroll-mt-24 border-t border-gold/15 pt-14 pb-8 sm:pt-18"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-gold-light uppercase">
              How it works
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ivory sm:text-4xl">
              From a few clues to a confident decision
            </h2>
          </div>
          <Button variant="secondary" onClick={() => onStart()}>
            Start your letter <span aria-hidden="true">→</span>
          </Button>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {workshopSteps.map((step) => (
            <li
              key={step.number}
              className="rounded-2xl border border-gold/15 bg-forest-elevated/45 p-6"
            >
              <span className="tabular-nums font-display text-3xl font-semibold text-gold-light">
                {step.number}
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-ivory">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/75">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
