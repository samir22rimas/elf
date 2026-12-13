import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ageRanges,
  currencies,
  occasions,
  relationships,
  traits,
  type RecipientProfile,
} from '../../../shared/schemas'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import {
  emptyLetter,
  exampleLetter,
  parseLetter,
  type LetterValues,
} from './letterValues'

type Props = {
  values: LetterValues
  onChange: (values: LetterValues) => void
  onSubmit: (profile: RecipientProfile) => void
  onBack?: () => void
}

const sectionTitle = 'mb-4 font-display text-xl font-semibold text-berry sm:text-2xl'

const budgetPresets: Record<string, string[]> = {
  XAF: ['10000', '25000', '50000'],
  EUR: ['25', '50', '100'],
  USD: ['25', '50', '100'],
}

const options = (list: readonly string[]) =>
  list.map((item) => (
    <option key={item} value={item}>
      {item}
    </option>
  ))

export function LetterForm({ values, onChange, onSubmit, onBack }: Props) {
  const [attempts, setAttempts] = useState(0)
  const summaryRef = useRef<HTMLDivElement>(null)
  // Errors appear after the first try, then update live as the user edits.
  const errors = attempts ? parseLetter(values).errors : {}
  const problems = Object.entries(errors)
  const selectedTraits = values.personality.length
  const quickBudgets = budgetPresets[values.currency] ?? budgetPresets.USD!

  useEffect(() => {
    if (attempts && problems.length > 0) summaryRef.current?.focus()
  }, [attempts, problems.length])

  const set = <K extends keyof LetterValues>(key: K, value: LetterValues[K]) =>
    onChange({ ...values, [key]: value })

  const bind = (key: Exclude<keyof LetterValues, 'personality'>) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) => set(key, event.target.value),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const { profile } = parseLetter(values)
    if (profile) onSubmit(profile)
    else setAttempts((count) => count + 1)
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="surface-paper mx-auto my-8 max-w-3xl p-5 sm:my-10 sm:p-10 [&_:focus-visible]:outline-berry"
    >
      <div className="space-y-9">
        <div className="flex flex-col justify-between gap-4 border-b border-gold/30 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-berry uppercase">
              Step 1 · Workshop Letter
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-ink sm:text-4xl">
              Dear Santa,
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted sm:text-base">
              Share who you are gifting and what matters to them. Fields marked{' '}
              <span className="font-semibold text-berry">*</span> are required.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onChange(exampleLetter)}
              className="cursor-pointer rounded-full border border-ink/20 bg-white/80 px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-forest hover:bg-white"
            >
              Fill in an example
            </button>
            <button
              type="button"
              onClick={() => {
                setAttempts(0)
                onChange(emptyLetter)
              }}
              className="cursor-pointer px-2 py-2 text-xs font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Clear
            </button>
          </div>
        </div>

        {problems.length > 0 && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            className="rounded-xl border border-berry/35 bg-berry/8 p-4 outline-none"
          >
            <h2 className="text-sm font-bold text-berry sm:text-base">
              Please fix these before sending to the workshop:
            </h2>
            <ul className="mt-2 space-y-1 text-sm">
              {problems.map(([key, message]) => (
                <li key={key}>
                  <button
                    type="button"
                    className="cursor-pointer py-0.5 text-left font-medium text-ink underline decoration-berry/60 underline-offset-4 hover:text-berry"
                    onClick={() => document.getElementById(key)?.focus()}
                  >
                    {message}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <fieldset>
          <legend className={sectionTitle}>Who is it for?</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="relationship"
              label="They are my"
              required
              error={errors.relationship}
            >
              {(control) => (
                <select {...control} {...bind('relationship')}>
                  <option value="">Choose one</option>
                  {options(relationships)}
                </select>
              )}
            </Field>
            <Field id="ageRange" label="Their age range" required error={errors.ageRange}>
              {(control) => (
                <select {...control} {...bind('ageRange')}>
                  <option value="">Choose one</option>
                  {options(ageRanges)}
                </select>
              )}
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-5 border-t border-gold/25 pt-7">
          <legend className={sectionTitle}>What are they like?</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="interests"
              label="Interests"
              hint="Comma-separated (fill interests, hobbies, or both)."
              error={errors.interests}
            >
              {(control) => (
                <input
                  {...control}
                  {...bind('interests')}
                  placeholder="e.g. specialty coffee, photography"
                />
              )}
            </Field>
            <Field
              id="hobbies"
              label="Hobbies"
              hint="Comma-separated activities they enjoy."
              error={errors.hobbies}
            >
              {(control) => (
                <input
                  {...control}
                  {...bind('hobbies')}
                  placeholder="e.g. cooking, sketching, hiking"
                />
              )}
            </Field>
          </div>

          <fieldset
            id="personality"
            tabIndex={-1}
            aria-describedby={errors.personality ? 'personality-error' : undefined}
            className="outline-none"
          >
            <div className="flex items-baseline justify-between gap-2">
              <legend className="text-sm font-semibold text-ink sm:text-base">
                Personality traits{' '}
                <span className="ml-1 text-berry" aria-hidden="true">
                  *
                </span>
              </legend>
              <span className="tabular-nums text-xs font-medium text-ink-muted">
                {selectedTraits} of 5 selected
              </span>
            </div>
            <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
              Pick 1 to 5 traits that best describe them.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {traits.map((trait) => {
                const checked = values.personality.includes(trait)
                const atLimit = !checked && selectedTraits >= 5
                return (
                  <label
                    key={trait}
                    className={`inline-flex min-h-10 items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                      checked
                        ? 'cursor-pointer border-forest bg-forest text-ivory shadow-xs'
                        : atLimit
                          ? 'cursor-not-allowed border-ink/10 bg-ink/5 text-ink/40'
                          : 'cursor-pointer border-ink/20 bg-white/80 text-ink hover:border-forest/60 hover:bg-white'
                    } has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-berry`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      disabled={atLimit}
                      checked={checked}
                      onChange={(event) =>
                        set(
                          'personality',
                          event.target.checked
                            ? [...values.personality, trait].slice(0, 5)
                            : values.personality.filter((item) => item !== trait),
                        )
                      }
                    />
                    {trait}
                  </label>
                )
              })}
            </div>
            {errors.personality && (
              <p
                id="personality-error"
                className="mt-2 text-xs font-semibold text-berry sm:text-sm"
              >
                {errors.personality}
              </p>
            )}
          </fieldset>
        </fieldset>

        <fieldset className="border-t border-gold/25 pt-7">
          <legend className={sectionTitle}>What is the plan?</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Field id="budget" label="Maximum budget" required error={errors.budget}>
                {(control) => (
                  <input
                    {...control}
                    {...bind('budget')}
                    inputMode="decimal"
                    placeholder={values.currency === 'XAF' ? 'e.g. 25000' : 'e.g. 50'}
                  />
                )}
              </Field>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-ink-muted">
                  Quick fill:
                </span>
                {quickBudgets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => set('budget', preset)}
                    className="tabular-nums cursor-pointer rounded-full border border-ink/15 bg-white/75 px-2.5 py-0.5 text-xs font-medium text-ink transition-colors hover:border-forest hover:bg-white"
                  >
                    {Number(preset).toLocaleString('en')} {values.currency}
                  </button>
                ))}
              </div>
            </div>

            <Field id="currency" label="Currency">
              {(control) => (
                <select {...control} {...bind('currency')}>
                  {options(currencies)}
                </select>
              )}
            </Field>

            <Field id="occasion" label="Occasion">
              {(control) => (
                <select {...control} {...bind('occasion')}>
                  {options(occasions)}
                </select>
              )}
            </Field>

            <Field
              id="location"
              label="Location (optional)"
              meta={`${values.location.length}/60`}
              error={errors.location}
            >
              {(control) => (
                <input
                  {...control}
                  {...bind('location')}
                  maxLength={60}
                  placeholder="e.g. Douala, Paris, Toronto"
                />
              )}
            </Field>

            <div className="sm:col-span-2">
              <Field
                id="notes"
                label="Anything else? (optional)"
                hint="Context like lifestyle, dietary notes, or space limits—leave out full names."
                meta={`${values.notes.length}/400`}
                error={errors.notes}
              >
                {(control) => (
                  <textarea
                    {...control}
                    {...bind('notes')}
                    rows={3}
                    maxLength={400}
                    placeholder="e.g. Just moved into her first apartment; prefers clutter-free gifts."
                  />
                )}
              </Field>
            </div>
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gold/25 pt-6">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="cursor-pointer py-2 text-sm font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              ← Back to overview
            </button>
          ) : (
            <span />
          )}
          <Button type="submit" variant="crimson" size="lg" className="w-full sm:w-auto">
            Send to the workshop <span aria-hidden="true">→</span>
          </Button>
        </div>
      </div>
    </form>
  )
}
