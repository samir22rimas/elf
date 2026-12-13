import type { Debate, Gifts } from '../../shared/ai'
import { elves } from '../../shared/personas'
import type { ElvesResult, Gift } from '../../shared/results'

export const toGifts = (gifts: Gifts): Gift[] =>
  gifts.recommendations.map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category.replaceAll('_', ' '),
    description: item.description,
    whyItFits: item.why_it_suits,
    priceMin: item.estimated_price_range.min,
    priceMax: item.estimated_price_range.max,
    currency: item.estimated_price_range.currency,
  }))

export function toDebate(gifts: Gift[], debate: Debate): ElvesResult {
  const picks = debate.roundtable_verdict.elf_picks

  return {
    gifts,
    scores: debate.candidate_debates.flatMap((item) =>
      elves.map(({ id }) => ({
        elf: id,
        giftId: item.candidate_id,
        score: item.assessments[id].score,
      })),
    ),
    turns: [
      ...elves.map(({ id }) => ({
        elf: id,
        round: 1 as const,
        giftId: picks[id].candidate_id,
        argument: picks[id].one_line_pitch,
      })),
      // One rebuttal per elf, if the debate has one.
      ...elves.flatMap(({ id }) => {
        for (const item of debate.candidate_debates) {
          const talk = item.cross_talk.find((line) => line.speaker === id)
          if (talk) {
            return [
              {
                elf: id,
                round: 2 as const,
                giftId: item.candidate_id,
                targetElf: talk.target,
                argument: talk.rebuttal,
              },
            ]
          }
        }
        return []
      }),
    ],
  }
}
