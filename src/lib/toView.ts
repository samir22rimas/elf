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
    matchedAttributes: item.matched_attributes,
    practicalityNotes: item.practicality_notes,
    searchKeywords: item.search_keywords,
    alternatives: item.alternatives.map((alt) => ({
      title: alt.title,
      pivotType: alt.pivot_type.replaceAll('_', ' '),
      reason: alt.reason,
      priceMin: alt.estimated_price_range.min,
      priceMax: alt.estimated_price_range.max,
      currency: alt.estimated_price_range.currency,
      searchKeywords: alt.search_keywords,
    })),
  }))

export function toDebate(gifts: Gift[], debate: Debate): ElvesResult {
  const { elf_picks, closing_clash, consensus_type, decision_guide } =
    debate.roundtable_verdict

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
        giftId: elf_picks[id].candidate_id,
        argument: elf_picks[id].one_line_pitch,
      })),
      // Preserve every cross-talk rebuttal across candidates so the debate feels alive.
      ...debate.candidate_debates.flatMap((item) =>
        item.cross_talk.map((line) => ({
          elf: line.speaker,
          round: 2 as const,
          giftId: item.candidate_id,
          targetElf: line.target,
          argument: line.rebuttal,
        })),
      ),
    ],
    closingClash: closing_clash.map((line) => ({
      elf: line.speaker,
      line: line.line,
    })),
    consensusType: consensus_type,
    decisionGuide: {
      summary: decision_guide.summary,
      choosePracticalIf: decision_guide.choose_practical_if,
      chooseSentimentalIf: decision_guide.choose_sentimental_if,
      chooseChaoticIf: decision_guide.choose_chaotic_if,
    },
  }
}
