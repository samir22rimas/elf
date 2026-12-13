import type { ReactNode } from 'react'

type ControlProps = {
  id: string
  className: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

type Props = {
  id: string
  label: string
  hint?: string
  error?: string
  meta?: string
  required?: boolean
  children: (control: ControlProps) => ReactNode
}

export function Field({ id, label, hint, error, meta, required, children }: Props) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean)

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-semibold text-ink sm:text-base">
          {label}
          {required && (
            <span className="ml-1 text-berry" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {meta && (
          <span className="tabular-nums text-xs font-medium text-ink-muted">{meta}</span>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-xs text-ink-muted sm:text-sm">
          {hint}
        </p>
      )}
      {children({
        id,
        className: `mt-1.5 min-h-11 w-full rounded-xl border bg-white/85 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/55 transition-colors focus:border-forest focus:bg-white focus:outline-none sm:text-base ${
          error ? 'border-berry ring-1 ring-berry/25' : 'border-ink/20'
        }`,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy.join(' ') || undefined,
      })}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs font-semibold text-berry sm:text-sm"
        >
          {error}
        </p>
      )}
    </div>
  )
}
