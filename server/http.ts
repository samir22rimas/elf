import type { z } from 'zod'
import { AppError } from './errors.js'

// Vercel allows 300 s for the function. Stop early enough to still send an error.
const BUDGET_MS = 280_000
const RATE_WINDOW_MS = 10 * 60_000
const RATE_LIMIT_MAX = 30
const ipHits = new Map<string, number[]>()

function enforceRateLimit(request: Request, now: number) {
  if (process.env.NODE_ENV === 'test' || process.env.DISABLE_RATE_LIMIT === '1') return

  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = forwarded || request.headers.get('x-real-ip') || 'local'
  const cutoff = now - RATE_WINDOW_MS
  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > cutoff)

  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent)
    throw new AppError('RATE_LIMITED')
  }

  recent.push(now)
  ipHits.set(ip, recent)

  // Bound memory in long-lived dev processes.
  if (ipHits.size > 500) {
    for (const [key, stamps] of ipHits) {
      const valid = stamps.filter((ts) => ts > cutoff)
      if (valid.length) ipHits.set(key, valid)
      else ipHits.delete(key)
    }
  }
}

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
    enforceRateLimit(request, started)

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
