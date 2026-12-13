import { Button } from '../../components/Button'

type Props = {
  message: string
  backLabel: string
  onBack: () => void
  onRetry?: () => void
}

export function ErrorNotice({ message, backLabel, onBack, onRetry }: Props) {
  return (
    <section className="mx-auto max-w-xl py-24 text-center">
      <div role="alert">
        <h1 className="font-display text-4xl font-bold">The workshop hit a snag.</h1>
        <p className="mt-4 text-cream/85">{message} Your answers are saved.</p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-6">
        {onRetry && <Button onClick={onRetry}>Try again</Button>}
        <Button variant="quiet" onClick={onBack}>
          {backLabel}
        </Button>
      </div>
    </section>
  )
}
