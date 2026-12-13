// Gemini rejects schemas with many length and count limits ("too many states").
// Turn those limits into descriptions the model can read. Zod still enforces them.
const limits = [
  'minLength',
  'maxLength',
  'minItems',
  'maxItems',
  'pattern',
  'minimum',
  'maximum',
]

export function relax(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(relax)
  if (typeof node !== 'object' || node === null) return node

  const out: Record<string, unknown> = {}
  const notes: string[] = []
  for (const [key, value] of Object.entries(node)) {
    if (limits.includes(key) && typeof value !== 'object') {
      notes.push(`${key}: ${String(value)}`)
    } else if (key === 'const') {
      if (typeof value === 'string') out.enum = [value]
      else notes.push(`must be ${String(value)}`)
    } else {
      out[key] = relax(value)
    }
  }
  if (notes.length) out.description = notes.join(', ')
  return out
}
