import { z } from 'zod'

export const relationships = [
  'Friend',
  'Partner',
  'Parent',
  'Child',
  'Sibling',
  'Colleague',
  'Other',
] as const
export const ageRanges = [
  '0-3',
  '4-7',
  '8-12',
  '13-17',
  '18-25',
  '26-40',
  '41-60',
  '60+',
] as const
export const occasions = [
  'Christmas',
  'Birthday',
  'Anniversary',
  'Thank you',
  'Other',
] as const
export const currencies = ['XAF', 'EUR', 'USD'] as const
export const traits = [
  'Curious',
  'Calm',
  'Funny',
  'Creative',
  'Adventurous',
  'Practical',
  'Sentimental',
  'Outgoing',
  'Quiet',
  'Stylish',
] as const

const items = z
  .array(z.string().max(40, 'Keep each one under 40 characters.'))
  .max(8, 'List up to 8, separated by commas.')

export const profileSchema = z
  .object({
    relationship: z.enum(relationships, 'Choose who they are to you.'),
    ageRange: z.enum(ageRanges, 'Choose an age range.'),
    interests: items,
    hobbies: items,
    personality: z
      .array(z.enum(traits))
      .min(1, 'Pick at least one trait.')
      .max(5, 'Pick no more than five traits.'),
    budget: z.object({
      max: z
        .number('Enter your budget as a number.')
        .positive('Enter a budget above zero.'),
      currency: z.enum(currencies),
    }),
    occasion: z.enum(occasions),
    location: z.string().trim().max(60, 'Keep the location under 60 characters.'),
    notes: z.string().trim().max(400, 'Keep your notes under 400 characters.'),
  })
  .refine((profile) => profile.interests.length + profile.hobbies.length > 0, {
    path: ['interests'],
    message: 'Add at least one interest or hobby.',
  })

export type RecipientProfile = z.infer<typeof profileSchema>
