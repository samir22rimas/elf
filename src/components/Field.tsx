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
  children: (control: ControlProps) => ReactNode
}

export function Field({ id, label, hint, error, children }: Props) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean)

  return (
    <div>
      <label htmlFor={id} className="block font-bold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-ink/75">
          {hint}
        </p>
      )}
      {children({
        id,
        className: `mt-1 w-full border-b-2 bg-white/50 px-3 py-2.5 ${error ? 'border-berry' : 'border-ink/40'}`,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy.join(' ') || undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-bold text-berry">
          {error}
        </p>
      )}
    </div>
  )
}
