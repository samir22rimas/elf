import { z } from 'zod'

// Gemini does not enforce string lengths, so allow 50% over the spec before rejecting.
const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(Math.ceil(max * 1.5))
const list = <T extends z.ZodType>(item: T, min: number, max: number) =>
  z.array(item).min(min).max(max)

const elf = z.enum(['pip', 'noelle', 'jinx'])
const giftId = z.string().regex(/^gift_[0-9]+$/)
const version = z.literal('2.0.0')
const price = z
  .object({
    currency: z.string().regex(/^[A-Z]{3}$/),
    min: z.int().min(0),
    max: z.int().min(0),
    is_estimate: z.literal(true),
  })
  .refine((p) => p.min <= p.max, 'Price min is above max.')

const alternative = z.object({
  title: text(100),
  pivot_type: z.enum([
    'lower_budget',
    'experiential_twist',
    'if_already_owned',
    'low_clutter',
    'accessible_variant',
  ]),
  reason: text(250),
  estimated_price_range: price,
  search_keywords: list(text(80), 1, 3),
})

const recommendation = z.object({
  id: giftId,
  title: text(100),
  category: z.enum([
    'practical_upgrade',
    'hobby_craft',
    'experiential',
    'consumable_artisanal',
    'sentimental_bespoke',
    'learning_culture',
  ]),
  description: text(400),
  why_it_suits: text(450),
  matched_attributes: list(text(80), 2, 6),
  estimated_price_range: price,
  practicality_notes: text(280),
  search_keywords: list(text(80), 2, 4),
  alternatives: z.array(alternative).length(2),
})

// Stage 1
export const giftsSchema = z.object({
  schema_version: version,
  input_confidence: z.enum(['high', 'medium', 'low']),
  feasibility_status: z.enum(['optimal', 'constrained', 'infeasible']),
  feasibility_note: text(400).nullable(),
  price_disclaimer: text(200),
  profile_analysis: z.object({
    key_themes: list(text(100), 2, 5),
    relationship_guardrails: text(240),
    accessibility_and_ergonomics: text(240),
    cultural_dietary_and_logistics_notes: text(260),
    clarifying_assumptions: list(text(200), 0, 4),
    cliches_avoided: list(text(120), 2, 6),
  }),
  recommendations: list(recommendation, 3, 5),
})

// Stage 2
const assessment = z
  .object({
    stance: z.enum(['endorse', 'mixed', 'oppose']),
    score: z.int().min(1).max(10),
    argument: text(280),
  })
  .refine(({ stance, score }) => {
    const expected = score >= 7 ? 'endorse' : score >= 4 ? 'mixed' : 'oppose'
    return stance === expected
  }, 'Score does not match stance.')

const elfPick = z.object({ candidate_id: giftId, one_line_pitch: text(180) })

export const debateSchema = z.object({
  schema_version: version,
  candidate_debates: list(
    z.object({
      candidate_id: giftId,
      candidate_title: text(120),
      assessments: z.object({ pip: assessment, noelle: assessment, jinx: assessment }),
      cross_talk: list(
        z
          .object({ speaker: elf, target: elf, rebuttal: text(260) })
          .refine((t) => t.speaker !== t.target, 'An elf cannot rebut itself.'),
        2,
        3,
      ),
      candidate_takeaway: text(220),
    }),
    2,
    5,
  ),
  roundtable_verdict: z.object({
    elf_picks: z.object({ pip: elfPick, noelle: elfPick, jinx: elfPick }),
    closing_clash: z.array(z.object({ speaker: elf, line: text(220) })).length(3),
    overall_winner_id: giftId,
    runner_up_id: giftId,
    consensus_type: z.enum(['unanimous', 'majority_2_to_1', 'split_decision']),
    decision_guide: z.object({
      summary: text(280),
      choose_practical_if: text(180),
      choose_sentimental_if: text(180),
      choose_chaotic_if: text(180),
    }),
  }),
})

// Stage 3
export const decisionSchema = z.object({
  schema_version: version,
  arbitration_summary: z.object({
    competing_arguments_weighed: z
      .array(
        z.object({
          elf,
          key_point: text(200),
          santa_assessment: z.enum(['adopted', 'partially_adopted', 'overruled']),
          reasoning: text(240),
        }),
      )
      .length(3),
    disagreements_resolved: list(text(260), 1, 3),
    constraint_compliance_check: z.object({
      budget_respected: z.boolean(),
      accessibility_respected: z.boolean(),
      relationship_and_age_appropriate: z.boolean(),
      notes: text(240),
    }),
  }),
  primary_recommendation: z.object({
    candidate_id: giftId,
    candidate_title: text(120),
    why_it_wins: text(380),
    meaningful_trade_off: text(260),
    mitigation_tip: text(220),
  }),
  backup_recommendation: z.object({
    candidate_id: giftId,
    candidate_title: text(120),
    why_backup_is_appropriate: text(300),
    when_to_choose_backup_instead: text(240),
  }),
  christmas_verdict: text(240),
})

export type Gifts = z.infer<typeof giftsSchema>
export type Debate = z.infer<typeof debateSchema>
export type Decision = z.infer<typeof decisionSchema>
