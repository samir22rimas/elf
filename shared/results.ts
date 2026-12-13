import type { ElfId } from './personas.js'

export type Gift = {
  id: string
  title: string
  category: string
  description: string
  whyItFits: string
  priceMin: number
  priceMax: number
  currency: string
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
}
