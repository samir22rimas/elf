import { checkGifts } from '../server/ai/checks.js'
import { generate } from '../server/ai/generate.js'
import { getConfig } from '../server/config.js'
import { handle } from '../server/http.js'
import { giftsSchema } from '../shared/ai.js'
import { giftsRequestSchema } from '../shared/api.js'

export default {
  fetch: (request: Request) =>
    handle(request, giftsRequestSchema, 16_000, async ({ profile }, deadline) => {
      const { budget, ...rest } = profile
      const gifts = await generate({
        stage: 'gifts',
        input: { profile: { ...rest, budget: { ...budget, min: 0, type: 'strict' } } },
        schema: giftsSchema,
        check: (value) => checkGifts(value, budget),
        deadline,
      })
      gifts.price_disclaimer =
        'Price ranges are unverified heuristic estimates; verify live pricing and availability externally.'
      return { source: getConfig().AI_MODE, gifts }
    }),
}
