import type { Debate, Decision, Gifts } from '../../shared/ai.js'
import type { RecipientProfile } from '../../shared/schemas.js'

// Rules a schema cannot express. Each returns a list of problems to send back for repair.
const CLAIMS =
  /https?:\/\/|www\.|\bin stock\b|\bavailable now\b|[$€]\s?\d+[.,]\d{2}\b|\b\d+[.,]\d{2}\s?(USD|EUR|XAF|FCFA)\b/i

const claims = (value: unknown) =>
  CLAIMS.test(JSON.stringify(value))
    ? ['Remove URLs, stock claims and exact prices.']
    : []

const unknownIds = (ids: string[], gifts: Gifts) => {
  const known = new Set(gifts.recommendations.map((gift) => gift.id))
  return ids.filter((id) => !known.has(id)).map((id) => `Unknown candidate id: ${id}.`)
}

export function checkGifts(gifts: Gifts, budget: RecipientProfile['budget']): string[] {
  const all = gifts.recommendations
  const prices = all.flatMap((gift) => [
    gift.estimated_price_range,
    ...gift.alternatives.map((item) => item.estimated_price_range),
  ])
  const problems = claims(gifts)
  if (new Set(all.map((gift) => gift.id)).size !== all.length) {
    problems.push('Candidate ids must be unique.')
  }
  if (new Set(all.map((gift) => gift.title.trim().toLowerCase())).size !== all.length) {
    problems.push('Candidate titles must be distinct.')
  }
  if (new Set(all.map((gift) => gift.category)).size < 3) {
    problems.push('Use at least 3 categories.')
  }
  if (
    prices.some((p) => p.currency !== budget.currency || p.max <= 0 || p.max > budget.max)
  ) {
    problems.push(
      `Every price must be in ${budget.currency}, above 0 and at most ${budget.max}.`,
    )
  }
  return problems
}

export function checkDebate(debate: Debate, gifts: Gifts): string[] {
  const { elf_picks, overall_winner_id, runner_up_id } = debate.roundtable_verdict
  const debated = debate.candidate_debates.map((item) => item.candidate_id)
  const picks = Object.values(elf_picks).map((pick) => pick.candidate_id)
  const giftTitles = new Map(gifts.recommendations.map((gift) => [gift.id, gift.title]))
  const problems = [
    ...claims(debate),
    ...unknownIds([...debated, ...picks, overall_winner_id, runner_up_id], gifts),
  ]
  for (const item of debate.candidate_debates) {
    if (giftTitles.get(item.candidate_id) !== item.candidate_title) {
      problems.push(`Candidate title mismatch: ${item.candidate_id}.`)
    }
  }
  if (gifts.recommendations.some((gift) => !debated.includes(gift.id))) {
    problems.push('Debate every candidate.')
  }
  if (overall_winner_id === runner_up_id)
    problems.push('Winner and runner-up must differ.')
  return problems
}

export function checkDecision(decision: Decision, gifts: Gifts): string[] {
  const primary = decision.primary_recommendation.candidate_id
  const backup = decision.backup_recommendation.candidate_id
  const elves = decision.arbitration_summary.competing_arguments_weighed.map((a) => a.elf)
  const giftTitles = new Map(gifts.recommendations.map((gift) => [gift.id, gift.title]))
  const problems = [...claims(decision), ...unknownIds([primary, backup], gifts)]
  if (giftTitles.get(primary) !== decision.primary_recommendation.candidate_title) {
    problems.push(`Primary candidate title mismatch: ${primary}.`)
  }
  if (giftTitles.get(backup) !== decision.backup_recommendation.candidate_title) {
    problems.push(`Backup candidate title mismatch: ${backup}.`)
  }
  if (primary === backup) problems.push('The backup must differ from the primary.')
  if (new Set(elves).size !== 3) problems.push('Weigh each elf exactly once.')
  return problems
}
