import { profileSchema, type RecipientProfile } from '../../../shared/schemas'

// What the inputs hold: plain strings, converted to a RecipientProfile on submit.
export const emptyLetter = {
  relationship: '',
  ageRange: '',
  interests: '',
  hobbies: '',
  personality: [] as string[],
  budget: '',
  currency: 'XAF',
  occasion: 'Christmas',
  location: '',
  notes: '',
}

export type LetterValues = typeof emptyLetter
export type LetterErrors = Partial<Record<keyof LetterValues, string>>

export const exampleLetter: LetterValues = {
  relationship: 'Sibling',
  ageRange: '18-25',
  interests: 'music, football, photography',
  hobbies: 'cooking, sketching',
  personality: ['Creative', 'Funny'],
  budget: '25000',
  currency: 'XAF',
  occasion: 'Christmas',
  location: 'Douala',
  notes: 'She has just moved into her first flat.',
}

const toList = (text: string) =>
  text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

function normalizeBudget(raw: string): number | undefined {
  const cleaned = raw.trim().replace(/[\s,$€£]/g, '')
  if (!cleaned) return undefined
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : Number.NaN
}

export function parseLetter(values: LetterValues): {
  profile?: RecipientProfile
  errors: LetterErrors
} {
  const result = profileSchema.safeParse({
    ...values,
    interests: toList(values.interests),
    hobbies: toList(values.hobbies),
    budget: { max: normalizeBudget(values.budget), currency: values.currency },
  })

  const errors: LetterErrors = {}
  // Zod skips the cross-field rule while other fields fail, so check it here too.
  if (!toList(values.interests).length && !toList(values.hobbies).length) {
    errors.interests = 'Add at least one interest or hobby.'
  }
  for (const issue of result.error?.issues ?? []) {
    const key = issue.path[0] as keyof LetterValues
    errors[key] ??= issue.message
  }
  return { profile: result.data, errors }
}
