import type { ElvesResult, Gift } from '../../shared/results'
import type { RecipientProfile } from '../../shared/schemas'

// title, category, lowest and highest share of the budget, description, why it fits
const ideas = [
  [
    'A film camera and two rolls',
    'object',
    0.7,
    0.95,
    'A tested second-hand compact camera with film to start straight away.',
    'Every shot counts, which suits someone who likes to notice things.',
  ],
  [
    'A recipe book you start together',
    'handmade',
    0.15,
    0.3,
    'A blank book with your first few family recipes written in by hand.',
    'It carries your shared history and leaves room for theirs.',
  ],
  [
    'A sketchbook and fineliner set',
    'object',
    0.25,
    0.4,
    'A hardback sketchbook with pens in several line widths.',
    'Small enough to carry, so ideas get drawn when they arrive.',
  ],
  [
    'A cooking evening for two',
    'experience',
    0.45,
    0.7,
    'You pick a dish neither of you has made, shop for it and cook it together.',
    'The present is your time, plus a story about how it turned out.',
  ],
  [
    'A spice tin for their kitchen',
    'consumable',
    0.3,
    0.5,
    'Six local spices in labelled jars, with one mystery blend.',
    'Useful every week, with one small surprise inside.',
  ],
] as const

export function sampleGifts({ budget }: RecipientProfile): Gift[] {
  const share = (fraction: number) =>
    Math.min(budget.max, Number((budget.max * fraction).toPrecision(2)))

  return ideas.map(([title, category, low, high, description, whyItFits], index) => ({
    id: `g${index + 1}`,
    title,
    category,
    currency: budget.currency,
    priceMin: share(low),
    priceMax: share(high),
    description,
    whyItFits,
    matchedAttributes: [category],
    practicalityNotes: 'Check recipient preferences and budget headroom before buying.',
    searchKeywords: [title.toLowerCase()],
    alternatives: [],
  }))
}

// One row per elf: scores for gifts g1 to g5.
const marks = { pip: [6, 7, 9, 6, 8], noelle: [8, 10, 6, 9, 5], jinx: [10, 5, 4, 8, 7] }

export function sampleResult(profile: RecipientProfile): ElvesResult {
  return {
    gifts: sampleGifts(profile),
    scores: (['pip', 'noelle', 'jinx'] as const).flatMap((elf) =>
      marks[elf].map((score, index) => ({ elf, giftId: `g${index + 1}`, score })),
    ),
    turns: [
      {
        elf: 'pip',
        round: 1,
        giftId: 'g3',
        argument:
          'The sketchbook gets used on day one. No batteries, no refills for months, and it survives the bottom of a bag.',
      },
      {
        elf: 'noelle',
        round: 1,
        giftId: 'g2',
        argument:
          'A recipe book with your handwriting in it says “you belong with us” every time it is opened.',
      },
      {
        elf: 'jinx',
        round: 1,
        giftId: 'g1',
        argument:
          'A film camera! Nobody knows how the photos turned out for weeks. That is two presents: the camera and the suspense.',
      },
      {
        elf: 'pip',
        round: 2,
        giftId: 'g1',
        targetElf: 'jinx',
        argument:
          'Suspense costs money, Jinx. Every new roll and every print comes out of their pocket, not yours.',
      },
      {
        elf: 'noelle',
        round: 2,
        giftId: 'g3',
        targetElf: 'pip',
        argument:
          'Useful, yes. But anyone could buy that sketchbook. Where are you in it, Pip?',
      },
      {
        elf: 'jinx',
        round: 2,
        giftId: 'g2',
        targetElf: 'noelle',
        argument:
          'A mostly blank book is homework with a ribbon on it. Where is the gasp when they open it?',
      },
    ],
    closingClash: [
      { elf: 'pip', line: 'Pick something that gets used next month, not shelved.' },
      { elf: 'noelle', line: 'Meaning lasts longer than novelty.' },
      { elf: 'jinx', line: 'A gift should spark a smile the second the ribbon drops.' },
    ],
    consensusType: 'split_decision',
    decisionGuide: {
      summary: 'Each elf highlights a different priority for your recipient.',
      choosePracticalIf: 'They value everyday tools with zero upkeep.',
      chooseSentimentalIf: 'Personal history and shared memories matter most.',
      chooseChaoticIf: 'You want an unforgettable surprise moment.',
    },
  }
}
