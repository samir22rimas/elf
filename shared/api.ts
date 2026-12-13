import { z } from 'zod'
import { giftsSchema, type Debate, type Decision, type Gifts } from './ai.js'
import { profileSchema } from './schemas.js'

export const giftsRequestSchema = z.object({ profile: profileSchema })
export const debateRequestSchema = z.object({
  profile: profileSchema,
  gifts: giftsSchema,
})

type Meta = { requestId: string; source: 'live' | 'mock' }
export type GiftsResponse = Meta & { gifts: Gifts }
export type DebateResponse = Meta & { debate: Debate; decision: Decision }

export type ErrorCode =
  | 'INVALID_INPUT'
  | 'METHOD_NOT_ALLOWED'
  | 'TOO_LARGE'
  | 'AI_REFUSED'
  | 'RATE_LIMITED'
  | 'INTERNAL'
  | 'AI_BAD_OUTPUT'
  | 'AI_UNAVAILABLE'
  | 'AI_TIMEOUT'

export type ErrorResponse = {
  requestId: string
  error: {
    code: ErrorCode
    message: string
    retryable: boolean
    retryAfterSeconds?: number
  }
}
