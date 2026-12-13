import type { z } from 'zod'
import { AppError } from './errors.js'

// Vercel allows 300 s for the function. Stop early enough to still send an error.
const BUDGET_MS = 280_000

export async function handle<T>(
  request: Request,
  schema: z.ZodType<T>,
  maxBytes: number,
  run: (body: T, deadline: number) => Promise<object>,
): Promise<Response> {
  const requestId = crypto.randomUUID()
  const started = Date.now()
  const headers = { 'cache-control': 'no-store' }
  const log = (status: number, code?: string) =>
    console.log(JSON.stringify({ requestId, status, code, ms: Date.now() - started }))

  try {
    if (request.method !== 'POST') throw new AppError('METHOD_NOT_ALLOWED')
    const text = await request.text()
    if (new TextEncoder().encode(text).length > maxBytes) throw new AppError('TOO_LARGE')

    let raw: unknown
    try {
      raw = JSON.parse(text)
    } catch {
      throw new AppError('INVALID_INPUT')
    }
    const body = schema.safeParse(raw)
    if (!body.success) throw new AppError('INVALID_INPUT')

    const result = await run(body.data, started + BUDGET_MS)
    log(200)
    return Response.json({ requestId, ...result }, { headers })
  } catch (error) {
    const known = error instanceof AppError ? error : new AppError('INTERNAL')
    log(known.status, known.code)
    const { code, safeMessage: message, retryable } = known
    const retryAfterSeconds = code === 'RATE_LIMITED' ? 60 : undefined
    return Response.json(
      { requestId, error: { code, message, retryable, retryAfterSeconds } },
      { status: known.status, headers },
    )
  }
}
