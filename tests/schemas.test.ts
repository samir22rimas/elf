import { describe, expect, it } from 'vitest'
import { checkDebate, checkDecision, checkGifts } from '../server/ai/checks'
import giftsJson from '../server/ai/fixtures/tc09.gifts.json'
import verdictJson from '../server/ai/fixtures/tc09.verdict.json'
import { debateSchema, decisionSchema, giftsSchema } from '../shared/ai'

describe('the chess example (TC-09)', () => {
  it('passes every schema and rule', () => {
    const gifts = giftsSchema.parse(giftsJson)
    const debate = debateSchema.parse(verdictJson.stage2_debate)
    const decision = decisionSchema.parse(verdictJson.stage3_santa_decision)

    expect([
      ...checkGifts(gifts, { max: 65, currency: 'USD' }),
      ...checkDebate(debate, gifts),
      ...checkDecision(decision, gifts),
    ]).toEqual([])
  })

  it('rejects a score that contradicts its stance (TC-14)', () => {
    const broken = structuredClone(verdictJson.stage2_debate)
    broken.candidate_debates[0]!.assessments.pip.stance = 'oppose'

    expect(debateSchema.safeParse(broken).success).toBe(false)
  })

  it('rejects candidate titles that do not match their ids', () => {
    const gifts = giftsSchema.parse(giftsJson)
    const debate = structuredClone(debateSchema.parse(verdictJson.stage2_debate))
    debate.candidate_debates[0]!.candidate_title = 'Invented title'

    expect(checkDebate(debate, gifts)).toContain(
      `Candidate title mismatch: ${debate.candidate_debates[0]!.candidate_id}.`,
    )
  })

  it('rejects Santa titles that do not match their candidate ids', () => {
    const gifts = giftsSchema.parse(giftsJson)
    const decision = structuredClone(
      decisionSchema.parse(verdictJson.stage3_santa_decision),
    )
    decision.primary_recommendation.candidate_title = 'Invented title'

    expect(checkDecision(decision, gifts)).toContain(
      `Primary candidate title mismatch: ${decision.primary_recommendation.candidate_id}.`,
    )
  })
})
