import type { z } from 'zod'
import { getConfig } from '../config.js'
import { AppError } from '../errors.js'
import { geminiProvider } from './gemini.js'
import { mockProvider } from './mock.js'
import type { Provider, Stage } from './provider.js'

type Options<T> = {
  stage: Stage
  input: object
  schema: z.ZodType<T>
  check: (value: T) => string[]
  deadline: number
  provider?: Provider
}

// Call, parse, validate, check. One repair attempt, then give up.
export async function generate<T>(options: Options<T>): Promise<T> {
  const { stage, schema, check, deadline } = options
  const config = getConfig()
  const live = config.AI_MODE === 'live'
  const provider = options.provider ?? (live ? geminiProvider : mockProvider)
  const original = JSON.stringify(options.input)
  let input = original

  for (let attempt = 1; attempt <= 2; attempt++) {
    const timeout = Math.min(config.AI_TIMEOUT_MS, deadline - Date.now())
    if (timeout <= 0) throw new AppError('AI_TIMEOUT')
    const reply = await provider(stage, input, timeout)

    let problems: string[]
    try {
      const parsed = schema.safeParse(JSON.parse(reply))
      if (parsed.success) {
        // The chess example won't match your budget, so rules apply to live replies only.
        problems = live || options.provider ? check(parsed.data) : []
        if (!problems.length) return parsed.data
      } else {
        problems = parsed.error.issues
          .slice(0, 8)
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      }
    } catch {
      problems = ['The reply was not valid JSON.']
    }

    console.error(JSON.stringify({ stage, attempt, rejected: problems }))
    input = `${original}\n\nYour previous reply was rejected. Fix these problems and return the full JSON again:\n${problems.join('\n')}\n\nPrevious reply:\n${reply}`
  }
  throw new AppError('AI_BAD_OUTPUT')
}
