import { z } from 'zod'
import { AppError } from './errors.js'

const envSchema = z.object({
  AI_MODE: z.enum(['mock', 'live']).default('mock'),
  GEMINI_API_KEY: z.string().default(''),
  GEMINI_MODEL: z.string().default('gemini-3.8-flash'),
  GEMINI_FALLBACK_MODEL: z.string().default('gemini-3.5-flash-lite'),
  GEMINI_THINKING: z.enum(['minimal', 'low', 'medium', 'high']).default('low'),
  AI_TIMEOUT_MS: z.coerce.number().int().positive().default(90_000),
})

export function getConfig() {
  const result = envSchema.safeParse(process.env)
  if (
    !result.success ||
    (result.data.AI_MODE === 'live' && !result.data.GEMINI_API_KEY)
  ) {
    console.error(JSON.stringify({ event: 'bad_configuration' }))
    throw new AppError('AI_UNAVAILABLE')
  }
  return result.data
}
