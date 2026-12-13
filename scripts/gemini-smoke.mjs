// Confirms the key, model and structured output work. Prints no secrets.
import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
const model = process.env.GEMINI_MODEL
const started = Date.now()

try {
  const interaction = await ai.interactions.create({
    model,
    input: 'Name one small Christmas gift.',
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: { gift: { type: 'string' } },
        required: ['gift'],
      },
    },
  })
  console.log(model, `${Date.now() - started} ms`, interaction.output_text)
} catch (error) {
  console.error(model, 'failed with status', error.status, error.message)
  process.exitCode = 1
}
