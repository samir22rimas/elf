import { checkDebate, checkDecision } from '../server/ai/checks.js'
import { generate } from '../server/ai/generate.js'
import { getConfig } from '../server/config.js'
import { handle } from '../server/http.js'
import { debateSchema, decisionSchema } from '../shared/ai.js'
import { debateRequestSchema } from '../shared/api.js'

export default {
  fetch: (request: Request) =>
    handle(request, debateRequestSchema, 48_000, async ({ profile, gifts }, deadline) => {
      const candidates = gifts.recommendations
      const debate = await generate({
        stage: 'debate',
        input: { profile, candidates },
        schema: debateSchema,
        check: (value) => checkDebate(value, gifts),
        deadline,
      })
      const decision = await generate({
        stage: 'decision',
        input: { profile, candidates, debate },
        schema: decisionSchema,
        check: (value) => checkDecision(value, gifts),
        deadline,
      })
      return { source: getConfig().AI_MODE, debate, decision }
    }),
}
