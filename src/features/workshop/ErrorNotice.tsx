import { useEffect, useState } from 'react'
import { Button } from '../../components/Button'

type Props = {
  message: string
  backLabel: string
  retryAfterSeconds?: number
  onBack: () => void
  onRetry?: () => void
}

export function ErrorNotice({
  message,
  backLabel,
  retryAfterSeconds,
  onBack,
  onRetry,
}: Props) {
  const [waitLeft, setWaitLeft] = useState(retryAfterSeconds ?? 0)

  useEffect(() => {
    if (waitLeft <= 0) return
    const timer = window.setInterval(() => {
      setWaitLeft((value) => (value > 0 ? value - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [waitLeft])

  return (
    <section className="mx-auto my-14 max-w-xl">
      <div className="surface-card p-7 text-center sm:p-10">
        <div
          aria-hidden="true"
          className="mx-auto flex size-12 items-center justify-center rounded-full border border-berry/45 bg-berry/15 text-rose-200"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        </div>

        <div role="alert" className="mt-5">
          <h1 className="font-display text-3xl font-semibold text-ivory sm:text-4xl">
            The workshop hit a snag.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-cream/85 sm:text-base">
            {message} Your letter and answers are safely preserved.
          </p>
          {waitLeft > 0 && (
            <p className="tabular-nums mt-3 text-xs font-semibold text-gold-light">
              Suggested cooldown before retrying: {waitLeft}s
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {onRetry && (
            <Button onClick={onRetry} disabled={waitLeft > 0}>
              {waitLeft > 0 ? `Retry in ${waitLeft}s` : 'Try again'}
            </Button>
          )}
          <Button variant="secondary" onClick={onBack}>
            {backLabel}
          </Button>
        </div>
      </div>
    </section>
  )
}
