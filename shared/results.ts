import type { ElfId } from './personas.js'

export type GiftAlternative = {
  title: string
  pivotType: string
  reason: string
  priceMin: number
  priceMax: number
  currency: string
  searchKeywords: string[]
}

export type Gift = {
  id: string
  title: string
  category: string
  description: string
  whyItFits: string
  priceMin: number
  priceMax: number
  currency: string
  matchedAttributes: string[]
  practicalityNotes: string
  searchKeywords: string[]
  alternatives: GiftAlternative[]
}

export type ElvesResult = {
  gifts: Gift[]
  scores: { elf: ElfId; giftId: string; score: number }[]
  turns: {
    elf: ElfId
    round: 1 | 2
    giftId: string
    targetElf?: ElfId
    argument: string
  }[]
  closingClash: { elf: ElfId; line: string }[]
  consensusType: 'unanimous' | 'majority_2_to_1' | 'split_decision'
  decisionGuide: {
    summary: string
    choosePracticalIf: string
    chooseSentimentalIf: string
    chooseChaoticIf: string
  }
}
