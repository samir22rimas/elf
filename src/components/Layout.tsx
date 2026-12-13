import type { ReactNode, Ref } from 'react'
import { Button } from './Button'
import { WorkshopLogoMark } from './Illustrations'

export type WorkshopStage =
  'landing' | 'letter' | 'loading' | 'error' | 'gifts' | 'debate' | 'verdict'

type Props = {
  children: ReactNode
  mainRef: Ref<HTMLElement>
  onHome: () => void
  onStart?: () => void
  stage?: WorkshopStage
}

const workflowSteps = [
  { id: 'letter', label: 'Letter', number: '01' },
  { id: 'gifts', label: 'Ideas', number: '02' },
  { id: 'debate', label: 'Debate', number: '03' },
  { id: 'verdict', label: 'Verdict', number: '04' },
] as const

const stepIndexMap: Record<WorkshopStage, number> = {
  landing: -1,
  letter: 0,
  loading: 1,
  error: 0,
  gifts: 1,
  debate: 2,
  verdict: 3,
}

export function Layout({ children, mainRef, onHome, onStart, stage = 'landing' }: Props) {
  const activeStep = stepIndexMap[stage]
  const inWorkshop = stage !== 'landing'

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-ivory focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lg"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-gold/10 bg-pine-night/75 backdrop-blur-md">
        <div className="mx-auto flex h-17 max-w-6xl items-center justify-between gap-4 px-5 sm:h-20 sm:px-8">
          <button
            type="button"
            onClick={onHome}
            className="group flex cursor-pointer items-center gap-3 rounded-full py-1 pr-2 text-left transition-opacity hover:opacity-95"
          >
            <WorkshopLogoMark className="size-9 shrink-0 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
            <span className="flex items-baseline gap-2.5">
              <span className="font-display text-xl font-bold tracking-tight text-ivory sm:text-2xl">
                ELF
              </span>
              <span className="hidden text-xs font-medium text-cream/70 sm:inline">
                Every Little Feeling
              </span>
            </span>
            <span className="sr-only">, back to the start</span>
          </button>

          {!inWorkshop ? (
            <>
              <nav
                aria-label="Primary"
                className="hidden items-center gap-1 rounded-full border border-gold/20 bg-forest-elevated/55 p-1 backdrop-blur-md md:flex"
              >
                <a
                  href="#top"
                  className="rounded-full border border-gold/20 bg-forest-soft/90 px-4 py-1.5 text-xs font-semibold text-ivory transition-colors"
                >
                  Home
                </a>
                <a
                  href="#quickstart"
                  className="rounded-full px-4 py-1.5 text-xs font-medium text-cream/80 transition-colors hover:text-gold-light"
                >
                  Quick Start
                </a>
                <a
                  href="#council"
                  className="rounded-full px-4 py-1.5 text-xs font-medium text-cream/80 transition-colors hover:text-gold-light"
                >
                  The Council
                </a>
                <a
                  href="#how"
                  className="rounded-full px-4 py-1.5 text-xs font-medium text-cream/80 transition-colors hover:text-gold-light"
                >
                  How It Works
                </a>
              </nav>

              {onStart && (
                <Button size="sm" onClick={onStart}>
                  Get Started <span aria-hidden="true">→</span>
                </Button>
              )}
            </>
          ) : (
            <nav
              aria-label="Workshop progress"
              className="flex items-center gap-1.5 sm:gap-2"
            >
              <ol className="flex items-center gap-1 sm:gap-2">
                {workflowSteps.map((step, index) => {
                  const isCurrent = index === activeStep
                  const isDone = index < activeStep
                  return (
                    <li key={step.id} className="flex items-center gap-1 sm:gap-2">
                      <span
                        aria-current={isCurrent ? 'step' : undefined}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors sm:px-3 ${
                          isCurrent
                            ? 'border-gold/60 bg-forest-elevated text-ivory'
                            : isDone
                              ? 'border-gold/25 bg-forest/60 text-gold-light'
                              : 'border-gold/10 bg-transparent text-cream/45'
                        }`}
                      >
                        <span className="tabular-nums text-[10px] opacity-75">
                          {step.number}
                        </span>
                        <span className={isCurrent ? 'inline' : 'hidden sm:inline'}>
                          {step.label}
                        </span>
                      </span>
                      {index < workflowSteps.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="hidden h-px w-3 bg-gold/25 sm:block"
                        />
                      )}
                    </li>
                  )
                })}
              </ol>
            </nav>
          )}
        </div>
      </header>

      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-5 outline-none sm:px-8"
      >
        {children}
      </main>

      <footer className="mt-16 border-t border-gold/15 bg-pine-night/60">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-5 py-8 text-sm text-cream/70 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-3">
            <WorkshopLogoMark className="size-6 opacity-85" />
            <div>
              <p className="font-display font-medium text-cream/90">
                ELF — Every Little Feeling
              </p>
              <p className="text-xs text-cream/55">
                Three elf perspectives, arbitrated by Santa.
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-cream/60 sm:text-right">
            Gift ideas are AI-assisted suggestions. Confirm availability and prices before
            buying.
          </p>
        </div>
      </footer>
    </div>
  )
}
