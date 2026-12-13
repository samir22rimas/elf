import { GoogleGenAI } from '@google/genai'
import { getConfig } from '../config.js'
import { AppError } from '../errors.js'
import type { Provider } from './provider.js'
import { relax } from './relax.js'
import { spec } from './spec.generated.js'

export const geminiProvider: Provider = async (stage, input, timeoutMs) => {
  const config = getConfig()
  const ai = new GoogleGenAI({ apiKey: config.GEMINI_API_KEY })
  const models = [config.GEMINI_MODEL, config.GEMINI_FALLBACK_MODEL]
  const schema = relax(spec.schemas[stage]) as Record<string, unknown>
  const deadline = Date.now() + timeoutMs
  let useSchema = true
  let attempt = 0
  let lastStatus: number | undefined

  while (attempt < models.length) {
    const model = models[attempt]!
    const started = Date.now()
    if (started >= deadline) throw new AppError('AI_TIMEOUT')
    try {
      const interaction = await ai.interactions.create(
        {
          model,
          system_instruction: useSchema
            ? spec.prompts[stage]
            : `${spec.prompts[stage]}\n\nFollow this JSON Schema:\n${JSON.stringify(schema)}`,
          input,
          store: false,
          generation_config: { thinking_level: config.GEMINI_THINKING },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            ...(useSchema && { schema }),
          },
        },
        { timeout: deadline - started, maxRetries: 0 },
      )
      console.log(JSON.stringify({ stage, model, ms: Date.now() - started }))
      if (!interaction.output_text) throw new AppError('AI_REFUSED')
      return interaction.output_text
    } catch (error) {
      if (error instanceof AppError) throw error
      const { status, name = '', message = '' } = error as Error & { status?: number }
      const detail = status === 400 ? message.slice(0, 300) : undefined
      console.error(JSON.stringify({ stage, model, status, name, detail }))

      // Schema still too complex: ask for plain JSON and describe the shape instead.
      if (status === 400 && useSchema && message.includes('too many states')) {
        useSchema = false
        continue
      }
      if (/timeout|abort/i.test(name)) throw new AppError('AI_TIMEOUT')
      if (status !== 429 && !(status && status >= 500)) {
        throw new AppError('AI_UNAVAILABLE')
      }
      // Busy or out of quota: try the fallback model.
      lastStatus = status
      attempt++
      await new Promise((resolve) => setTimeout(resolve, 1500))
    }
  }
  throw new AppError(lastStatus === 429 ? 'RATE_LIMITED' : 'AI_UNAVAILABLE')
}
