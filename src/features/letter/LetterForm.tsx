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
import { exampleLetter, parseLetter, type LetterValues } from './letterValues'

type Props = {
  values: LetterValues
  onChange: (values: LetterValues) => void
  onSubmit: (profile: RecipientProfile) => void
}

const legend = 'mb-5 font-display text-2xl font-bold text-berry'

const options = (list: readonly string[]) =>
  list.map((item) => <option key={item}>{item}</option>)

export function LetterForm({ values, onChange, onSubmit }: Props) {
  const [attempts, setAttempts] = useState(0)
  const summaryRef = useRef<HTMLDivElement>(null)
  // Errors appear after the first try, then update as the person types.
  const errors = attempts ? parseLetter(values).errors : {}
  const problems = Object.entries(errors)

  useEffect(() => {
    if (attempts) summaryRef.current?.focus()
  }, [attempts])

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
      className="mx-auto my-10 max-w-3xl bg-cream p-2 text-ink [&_:focus-visible]:outline-berry"
    >
      <div className="space-y-10 border border-gold px-4 py-8 sm:px-10">
        <div>
          <h1 className="font-display text-4xl font-bold">Dear Santa,</h1>
          <p className="mt-2">I need a gift for someone. Here is what I know.</p>
          <Button
            variant="quiet"
            className="!px-0 !text-ink"
            onClick={() => onChange(exampleLetter)}
          >
            Fill in an example
          </Button>
        </div>

        {problems.length > 0 && (
          <div ref={summaryRef} tabIndex={-1} className="border-l-4 border-berry pl-4">
            <h2 className="font-bold text-berry">Please fix these before sending:</h2>
            <ul>
              {problems.map(([key, message]) => (
                <li key={key}>
                  <button
                    type="button"
                    className="cursor-pointer py-1 text-left underline"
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
          <legend className={legend}>Who is it for?</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="relationship" label="They are my" error={errors.relationship}>
              {(control) => (
                <select {...control} {...bind('relationship')}>
                  <option value="">Choose one</option>
                  {options(relationships)}
                </select>
              )}
            </Field>
            <Field id="ageRange" label="Their age" error={errors.ageRange}>
              {(control) => (
                <select {...control} {...bind('ageRange')}>
                  <option value="">Choose one</option>
                  {options(ageRanges)}
                </select>
              )}
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className={legend}>What are they like?</legend>
          <Field
            id="interests"
            label="Interests"
            hint="Separate with commas. Fill in interests, hobbies or both."
            error={errors.interests}
          >
            {(control) => <input {...control} {...bind('interests')} />}
          </Field>
          <Field
            id="hobbies"
            label="Hobbies"
            hint="Separate with commas."
            error={errors.hobbies}
          >
            {(control) => <input {...control} {...bind('hobbies')} />}
          </Field>
          <fieldset
            id="personality"
            tabIndex={-1}
            aria-describedby={errors.personality ? 'personality-error' : undefined}
          >
            <legend className="font-bold">Personality (pick one to five)</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {traits.map((trait) => (
                <label
                  key={trait}
                  className="cursor-pointer border border-ink/40 px-3 py-2 has-checked:border-forest has-checked:bg-forest has-checked:text-cream has-focus-visible:outline-3 has-focus-visible:outline-berry"
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={values.personality.includes(trait)}
                    onChange={(event) =>
                      set(
                        'personality',
                        event.target.checked
                          ? [...values.personality, trait]
                          : values.personality.filter((item) => item !== trait),
                      )
                    }
                  />
                  {trait}
                </label>
              ))}
            </div>
            {errors.personality && (
              <p id="personality-error" className="mt-1 text-sm font-bold text-berry">
                {errors.personality}
              </p>
            )}
          </fieldset>
        </fieldset>

        <fieldset>
          <legend className={legend}>What is the plan?</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="budget" label="Most you want to spend" error={errors.budget}>
              {(control) => (
                <input {...control} {...bind('budget')} inputMode="decimal" />
              )}
            </Field>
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
            <Field id="location" label="Location (optional)" error={errors.location}>
              {(control) => <input {...control} {...bind('location')} />}
            </Field>
            <div className="sm:col-span-2">
              <Field
                id="notes"
                label="Anything else? (optional)"
                hint="Leave out names and private details."
                error={errors.notes}
              >
                {(control) => <textarea {...control} {...bind('notes')} rows={3} />}
              </Field>
            </div>
          </div>
        </fieldset>

        <Button type="submit" className="w-full sm:w-auto">
          Send to the workshop
        </Button>
      </div>
    </form>
  )
}
