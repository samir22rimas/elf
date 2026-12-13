import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import debateHandler from '../api/debate'
import giftsHandler from '../api/gifts'
import { checkGifts } from '../server/ai/checks'
import giftsJson from '../server/ai/fixtures/tc09.gifts.json'
import verdictJson from '../server/ai/fixtures/tc09.verdict.json'
import { generate } from '../server/ai/generate'
import { AppError } from '../server/errors'
import { debateSchema, decisionSchema, giftsSchema } from '../shared/ai'
import {
  emptyLetter,
  exampleLetter,
  parseLetter,
} from '../src/features/letter/letterValues'
import { toDebate, toGifts } from '../src/lib/toView'

describe('parseLetter', () => {
  it('accepts the example letter and normalizes comma or currency budgets', () => {
    const withComma = parseLetter({ ...exampleLetter, budget: '25,000' })
    expect(withComma.profile?.budget.max).toBe(25000)
    expect(withComma.errors).toEqual({})

    const withSymbol = parseLetter({ ...exampleLetter, budget: '$50', currency: 'USD' })
    expect(withSymbol.profile?.budget.max).toBe(50)
  })

  it('rejects missing interests/hobbies, invalid budgets, and invalid trait counts', () => {
    const empty = parseLetter({ ...emptyLetter, budget: 'abc' })
    expect(empty.profile).toBeUndefined()
    expect(empty.errors.relationship).toBeTruthy()
    expect(empty.errors.interests).toBeTruthy()
    expect(empty.errors.personality).toBeTruthy()
    expect(empty.errors.budget).toBeTruthy()
  })
})

describe('toGifts and toDebate view mappers', () => {
  it('retains search keywords, alternatives, all cross-talk turns, and closing clash', () => {
    const gifts = giftsSchema.parse(giftsJson)
    const debate = debateSchema.parse(verdictJson.stage2_debate)
    const viewGifts = toGifts(gifts)

    expect(viewGifts).toHaveLength(gifts.recommendations.length)
    expect(viewGifts[0]?.searchKeywords.length).toBeGreaterThan(0)
    expect(viewGifts[0]?.alternatives).toHaveLength(2)

    const viewDebate = toDebate(viewGifts, debate)
    const totalCrossTalk = debate.candidate_debates.reduce(
      (sum, item) => sum + item.cross_talk.length,
      0,
    )
    expect(viewDebate.turns).toHaveLength(3 + totalCrossTalk)
    expect(viewDebate.closingClash).toHaveLength(3)
    expect(viewDebate.decisionGuide.choosePracticalIf.length).toBeGreaterThan(0)
  })
})

describe('checkGifts edge cases', () => {
  it('flags zero-price estimates, budget overflow, and duplicate titles', () => {
    const gifts = structuredClone(giftsSchema.parse(giftsJson))
    gifts.recommendations[0]!.estimated_price_range.max = 0
    gifts.recommendations[1]!.title = gifts.recommendations[0]!.title

    const problems = checkGifts(gifts, { max: 65, currency: 'USD' })
    expect(problems).toContain('Candidate titles must be distinct.')
    expect(problems).toContain('Every price must be in USD, above 0 and at most 65.')
  })
})

describe('generate repair loop', () => {
  it('retries once after invalid JSON and succeeds on repaired output', async () => {
    let calls = 0
    const result = await generate({
      stage: 'gifts',
      input: { test: true },
      schema: giftsSchema,
      check: () => [],
      deadline: Date.now() + 10_000,
      provider: async () => {
        calls++
        return calls === 1 ? 'not-json' : JSON.stringify(giftsJson)
      },
    })

    expect(calls).toBe(2)
    expect(result.recommendations.length).toBeGreaterThanOrEqual(3)
  })

  it('throws AI_BAD_OUTPUT when both attempts fail validation', async () => {
    await expect(
      generate({
        stage: 'gifts',
        input: { test: true },
        schema: giftsSchema,
        check: () => ['Forced violation'],
        deadline: Date.now() + 10_000,
        provider: async () => JSON.stringify(giftsJson),
      }),
    ).rejects.toMatchObject({ code: 'AI_BAD_OUTPUT' } satisfies Partial<AppError>)
  })
})

describe('API route handlers in mock mode', () => {
  const prevMode = process.env.AI_MODE

  beforeEach(() => {
    process.env.AI_MODE = 'mock'
  })

  afterEach(() => {
    if (prevMode === undefined) delete process.env.AI_MODE
    else process.env.AI_MODE = prevMode
  })

  it('rejects non-POST and invalid input on /api/gifts', async () => {
    const getRes = await giftsHandler.fetch(new Request('http://localhost/api/gifts'))
    expect(getRes.status).toBe(405)

    const badRes = await giftsHandler.fetch(
      new Request('http://localhost/api/gifts', {
        method: 'POST',
        body: JSON.stringify({ profile: {} }),
      }),
    )
    expect(badRes.status).toBe(400)
  })

  it('completes the full /api/gifts -> /api/debate mock flow', async () => {
    const { profile } = parseLetter(exampleLetter)
    expect(profile).toBeDefined()

    const giftsRes = await giftsHandler.fetch(
      new Request('http://localhost/api/gifts', {
        method: 'POST',
        body: JSON.stringify({ profile }),
      }),
    )
    expect(giftsRes.status).toBe(200)
    const giftsBody = (await giftsRes.json()) as { source: string; gifts: unknown }
    expect(giftsBody.source).toBe('mock')
    const parsedGifts = giftsSchema.parse(giftsBody.gifts)

    const debateRes = await debateHandler.fetch(
      new Request('http://localhost/api/debate', {
        method: 'POST',
        body: JSON.stringify({ profile, gifts: parsedGifts }),
      }),
    )
    expect(debateRes.status).toBe(200)
    const debateBody = (await debateRes.json()) as {
      source: string
      debate: unknown
      decision: unknown
    }
    expect(debateBody.source).toBe('mock')
    expect(debateSchema.safeParse(debateBody.debate).success).toBe(true)
    expect(decisionSchema.safeParse(debateBody.decision).success).toBe(true)
  })
})
