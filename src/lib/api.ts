import { z } from 'zod'
import { debateSchema, decisionSchema, giftsSchema, type Gifts } from '../../shared/ai'
import type { RecipientProfile } from '../../shared/schemas'

export class ApiFailure extends Error {
  constructor(
    message: string,
    readonly retryable = true,
    readonly retryAfterSeconds?: number,
  ) {
    super(message)
  }
}

const source = z.enum(['mock', 'live'])
const giftsResponse = z.object({ source, gifts: giftsSchema })
const debateResponse = z.object({
  source,
  debate: debateSchema,
  decision: decisionSchema,
})
const errorResponse = z.object({
  error: z.object({
    message: z.string(),
    retryable: z.boolean(),
    retryAfterSeconds: z.number().int().positive().optional(),
  }),
})

async function post<T>(
  path: string,
  body: object,
  schema: z.ZodType<T>,
  signal: AbortSignal,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(290_000)]),
    })
  } catch (error) {
    if (signal.aborted) throw error
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new ApiFailure('The workshop took too long to respond. Please try again.')
    }
    throw new ApiFailure('We couldn’t reach the workshop. Check your connection.')
  }

  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const failure = errorResponse.safeParse(data)
    if (!failure.success) throw new ApiFailure('The workshop is unavailable right now.')
    const { message, retryable, retryAfterSeconds } = failure.data.error
    throw new ApiFailure(message, retryable, retryAfterSeconds)
  }

  const result = schema.safeParse(data)
  if (!result.success) {
    throw new ApiFailure('The elves sent back an incomplete answer. Please try again.')
  }
  return result.data
}

export const getGifts = (profile: RecipientProfile, signal: AbortSignal) =>
  post('/api/gifts', { profile }, giftsResponse, signal)

export const getDebate = (profile: RecipientProfile, gifts: Gifts, signal: AbortSignal) =>
  post('/api/debate', { profile, gifts }, debateResponse, signal)
