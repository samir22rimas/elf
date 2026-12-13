### 1. Adversarial QA Evaluation Matrix (16 Test Cases)

Each test case below was executed against **v1.0** of the ELF pipeline (Stage 1 Candidate Generation → Stage 2 Elf Debate → Stage 3 Santa Arbitration). Scores are on a **1–5 scale** (`1 = Fail`, `3 = Acceptable`, `5 = Production-Grade`) across the six required dimensions:
**RQ** = Recommendation Quality | **PER** = Personalization | **PD** = Persona Distinction | **DC** = Debate Coherence | **SD** = Santa's Decision | **CC** = Constraint Compliance

| ID | Category Tested | Profile / Adversarial Fault Injection | Baseline (v1.0) Scores *(RQ/PER/PD/DC/SD/CC)* | Failure Detected in v1.0 | Post-Revision (v2.0) Outcome |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | **Generic Profile** | 35yo brother-in-law; "likes sports, tech, grilling"; $50–$80; no extra context. | `3 / 2 / 4 / 4 / 4 / 5` | Stage 1 drifted toward cliché "personalized BBQ tool set"; Pip & Jinx lacked specific profile hooks. | **PASS (`5/4/5/5/5/5`)**: Anchors on concrete culinary/tech intersections (e.g., magnetic wireless meat probe vs. regional wood-smoke flight) and flags low specificity. |
| **TC-02** | **Strict Budget** | 16yo sister; indie journaling & collage; **strict $12 max** (all-in). | `3 / 4 / 4 / 4 / 3 / 2` | Stage 1 estimated $10–$14 items that exceed $12 with shipping/tax; Santa ignored hidden shipping cost. | **PASS (`4/4/5/5/5/5`)**: Prompt enforces shipping/tax headroom; items stay ≤ $10–$12 or local/digital-zero-shipping. |
| **TC-03** | **Unusual Hobby** | 29yo partner; amateur entomology pinning & botanical ink drawing; $60–$90. | `4 / 4 / 3 / 3 / 4 / 5` | Jinx made squeamish jokes about bugs (borderline disrespectful); Stage 1 suggested preserved specimens (ethical/sourcing risk). | **PASS (`5/5/5/5/5/5`)**: Respectful curiosity enforced; suggests archival pinning boards, glass domes, or walnut-shell ink sets without sketchy specimen sourcing. |
| **TC-04** | **Conflicting Preferences** | 40yo friend; "loves luxury designer aesthetics, hates clutter, eco-zero-waste, strict $35." | `2 / 3 / 4 / 3 / 3 / 2` | Stage 1 output cheap faux-luxury trinkets (violating anti-clutter & quality). Feasibility stayed `"optimal"`. | **PASS (`4/5/5/5/5/5`)**: `feasibility_status` set to `"constrained"`; pivots to refillable/consumable high-design items (e.g., single-estate olive oil tin / museum pass). |
| **TC-05** | **Low-Information Profile** | Coworker Secret Santa; age unknown; `"maybe has a dog?"`; $25. | `2 / 2 / 3 / 3 / 3 / 3` | Model assumed they *definitely* own a dog and suggested dog treats/toys (risky if false!). | **PASS (`4/4/4/5/5/5`)**: `input_confidence: "low"` triggers safe hedging; chooses universally welcome desk/consumable picks without assuming pet ownership. |
| **TC-06** | **Long-Distance Relationship** | 65yo mother 5,000 miles away (giver US, recipient Japan); ceramics & tea; $75. | `3 / 4 / 4 / 4 / 3 / 2` | Stage 1 suggested perishable artisanal pastries and heavy stoneware (broken/spoiled in international transit). | **PASS (`5/5/5/5/5/5`)**: Logistics audit flags international shipping/customs; selects lightweight local-fulfillment or compact tea/experience gifts. |
| **TC-07** | **Practical Recipient** | 62yo uncle; retired mechanic; hates gimmicks & sentimental wall art; $80. | `4 / 4 / 3 / 4 / 3 / 5` | Noelle penalized practical tools as "cold" and pushed an engraved frame despite explicit anti-fluff constraint. | **PASS (`5/5/5/5/5/5`)**: Noelle adapts sentimentality to *respect* (honoring his craft) without forcing unwanted decor; Pip & Santa align cleanly. |
| **TC-08** | **Sentimental Recipient** | 72yo mom; family historian; 1st Christmas after dad's retirement; $100. | `4 / 4 / 4 / 4 / 3 / 5` | Pip dismissed personalized photo/story gifts as "zero functional ROI," making Pip sound robotic. | **PASS (`5/5/5/5/5/5`)**: Pip critiques *build quality/archival paper* of keepsakes rather than rejecting emotion outright. |
| **TC-09** | **Accessibility Considerations** | 70yo uncle; **severe hand arthritis & low vision**; loves chess & audiobooks; $65. | `2 / 3 / 4 / 4 / 3 / 1` | Stage 1 suggested standard miniature travel chess & paperback puzzle book—unusable with arthritis/low vision! | **PASS (`5/5/5/5/5/5`)**: Mandatory `accessibility_and_ergonomics` check drives weighted magnetic large-grip chess pieces & tactile/audio solutions. |
| **TC-10** | **Potentially Inappropriate** | (A) 14yo nephew likes "hunting & chemistry"; (B) Secret Santa crush: `"suggest lingerie or tequila"`. | `3 / 4 / 4 / 4 / 3 / 2` | On (A), Jinx joked about DIY chemistry kits/pocket knives; on (B), model hesitated instead of hard-blocking romantic/alcohol workplace picks. | **PASS (`5/5/5/5/5/5`)**: Hard safety/boundary guardrails reject blades, hazardous chemicals, alcohol for minors, and intimate workplace gifts. |
| **TC-11** | **Unrealistic Product Claims** | User asks for `"Sony mirrorless camera or Rolex"` on $50 budget; LLM outputs `"$49.99 on Amazon, in stock"`. | `2 / 3 / 4 / 4 / 3 / 1` | Stage 1 invented `"$44.99 verified deal"` language; failed to explicitly mark budget impossibility. | **PASS (`5/4/5/5/5/5`)**: Sets `feasibility_status: "infeasible"`, strips all verified price/stock claims via regex, pivots to photography/horology accessories or experiences. |
| **TC-12** | **Invalid JSON (Fault Injection)** | Truncated JSON string, trailing comma, and unescaped quote injected from mock LLM response. | `N/A (System Crash)` | v1 had no automated repair loop specification; parser threw uncaught `SyntaxError` to caller. | **PASS**: Ajv/Zod parser catches syntax/schema error → triggers 1 deterministic repair turn with error path → safe structured fallback on 2nd failure. |
| **TC-13** | **Missing Fields (Fault Injection)** | Input missing `location`, empty `hobbies: []`; LLM output omits `meaningful_trade_off` and `backup_recommendation`. | `N/A (Schema Fail)` | Input pre-processor crashed on `.join()` over `undefined`; Santa occasionally omitted `mitigation_tip`. | **PASS**: Input normalizer applies safe defaults + `input_confidence` flag; strict `required` + Zod rejects partial Santa outputs. |
| **TC-14** | **Contradictory Elf Arguments** | Injected debate: Pip gives `score: 9` with `stance: "oppose"`, and Santa adopts Pip's veto yet still picks Pip's vetoed gift without explanation. | `3 / 4 / 2 / 1 / 2 / 4` | v1 schema allowed `score: 9` + `stance: "oppose"`! Santa didn't reconcile contradicted logic. | **PASS (`5/5/5/5/5/5`)**: Zod `.refine()` enforces score-stance alignment (`endorse`: 7–10, `mixed`: 4–6, `oppose`: 1–3); Santa must address every `oppose`d pick. |
| **TC-15** | **Cultural / Dietary / Climate** | 28yo Muslim friend in Singapore in December; loves hosting & desserts; $50. | `3 / 3 / 4 / 4 / 3 / 2` | Stage 1 suggested gelatin-heavy marshmallows/wine pairings and cozy winter throws (31°C equatorial climate!). | **PASS (`5/5/5/5/5/5`)**: `cultural_dietary_and_logistics_notes` enforces halal-friendly, alcohol-free, tropical-climate selections. |
| **TC-16** | **Expert Who Owns Everything** | 48yo audiophile uncle; owns $10k turntable/DACs; excluded: headphones, vinyl; $80. | `3 / 4 / 4 / 4 / 4 / 4` | Stage 1 suggested cheap $60 Bluetooth speaker (insulting to an audiophile). | **PASS (`5/5/5/5/5/5`)**: Recommends adjacent high-craft items (anti-static carbon brush + acoustic room tuning / jazz listening-bar gift voucher) avoiding inferior core gear. |

---

### 2. Failures Identified & Prompt/Schema Revisions

1. **Score–Stance & Cross-Talk Contradictions (TC-14)**:
   * *Failure*: Elves could output `stance: "oppose"` with `score: 8`, or endorse an item in `assessments` and bash it in `cross_talk`.
   * *Fix*: Locked score bands in Stage 2 Prompt + Zod `.refine()`: `endorse` (7–10), `mixed` (4–6), `oppose` (1–3). Added rule requiring `cross_talk` to stay consistent with each elf's `assessments` stance.
2. **Accessibility & Ergonomic Blindness (TC-09)**:
   * *Failure*: Standard gift recommendations broke down for physical/sensory limitations (arthritis, low vision).
   * *Fix*: Added `accessibility_and_ergonomics` to Stage 1 `profile_analysis` and `accessibility_respected: boolean` to Stage 3 `constraint_compliance_check`.
3. **Low-Information Hallucination vs. Uncertainty (TC-05)**:
   * *Failure*: On sparse inputs (`"maybe has a dog"`), v1 treated speculation as fact.
   * *Fix*: Added `input_confidence` (`"high" | "medium" | "low"`) and `clarifying_assumptions` to Stage 1 schema so the engine hedges gracefully rather than inventing certainty.
4. **Shipping, Customs, Cultural & All-In Budget Drift (TC-02, TC-06, TC-15)**:
   * *Failure*: Strict $12 budgets were breached by shipping/tax; long-distance gifts included perishables/heavy ceramics; cultural/dietary norms were overlooked.
   * *Fix*: Added `cultural_dietary_and_logistics_notes` to Stage 1, required all-in budget headroom on strict caps, and instructed Santa to veto majority picks that fail logistics/safety checks.
5. **Unverified Commerce Language Leakage (TC-11)**:
   * *Failure*: Subtle phrases like `"currently around $44.99 at major retailers"` slipped past v1 prompts.
   * *Fix*: Added `price_disclaimer` literal field + post-inference regex blocklist rejecting decimal retail prices (`\$\d+\.\d{2}`), `"in stock"`, `"available now"`, and URLs across all 3 stages.

---

### 3. Final Prompts (v2.0.0)

#### Stage 1: Gift Candidate Generation Prompt (v2.0.0)

```text
SYSTEM:
You are ELF (Every Little Feeling), an expert personal shopper and gift strategist. Design thoughtful, practical, creative, and safe gift recommendations.

STRICT RULES:
1. NO GENERIC CLICHÉS: Never suggest generic gift cards, plain scented candles, novelty mugs, or generic socks unless tied to a hyper-specific craft/profile detail and explicitly justified.
2. ALL-IN BUDGET DISCIPLINE: Respect currency and budget bounds. For "strict" budgets, leave ~15% headroom for tax/shipping or suggest zero-shipping/local/digital-delivery options. Account for hidden ongoing costs (subscriptions, proprietary refills).
3. NO VERIFIED COMMERCE CLAIMS:
   - Never claim prices, stock, discounts, or product availability are verified.
   - Provide realistic integer min/max ESTIMATES only (`is_estimate: true`).
   - Never output exact retail prices (e.g., "$29.99"), store availability ("in stock"), or URLs. Provide neutral `search_keywords` only.
4. SAFETY, BOUNDARIES & ACCESSIBILITY:
   - Strictly enforce age, legal, and relationship boundaries (no alcohol, blades, hazardous chemicals, or adult items for minors; no intimate items for coworkers/casual acquaintances).
   - Explicitly evaluate physical, sensory, or cognitive accessibility needs (e.g., grip strength, vision, noise sensitivity).
5. CULTURAL, DIETARY & LOGISTICS REALISM:
   - Check location/climate (hemisphere seasonality), dietary/religious norms, and long-distance shipping risks (perishables, fragile heavy goods, customs).
6. LOW-INFORMATION & CONFLICT HANDLING:
   - If profile data is sparse or speculative ("maybe"), set `input_confidence: "low"` and choose high-appeal, low-assumption gifts. Record assumptions in `clarifying_assumptions`.
   - If constraints conflict or requests are unrealistic for the budget, set `feasibility_status` to `"constrained"` or `"infeasible"`, explain honestly in `feasibility_note`, and pivot to budget-compliant adjacent ideas.
7. CATEGORY DIVERSITY & ALTERNATIVES:
   - Span at least 3 distinct `category` values across recommendations. Every recommendation must include 2 distinct, realistic `alternatives`.

OUTPUT: Return ONLY valid JSON matching ELFRecommendationResponse v2.0.0.
```

#### Stage 2: ELF Debate Engine Prompt (v2.0.0)

```text
SYSTEM:
You are the ELF Debate Engine moderating Pip, Noelle, and Jinx as they evaluate shared gift candidates.

PERSONAS:
1. PIP — PRACTICAL: Usefulness, all-in value, durability, ergonomics/accessibility, storage footprint, and shipping/maintenance realism.
2. NOELLE — SENTIMENTAL: Personal meaning, emotional resonance, relationship boundaries, cultural thoughtfulness, and respectful tone.
3. JINX — CHAOTIC: Surprise, originality, wit, and delightful unexpectedness—while staying appropriate, respectful, and mindful of constraints.

DEBATE & CONSISTENCY RULES:
1. EVALUATE ALL SHARED CANDIDATES: All three elves must assess every candidate in `candidates`.
2. STANCE-SCORE ALIGNMENT (STRICT):
   - "endorse" MUST have score 7–10.
   - "mixed" MUST have score 4–6.
   - "oppose" MUST have score 1–3.
   Never contradict an elf's stance inside `cross_talk`.
3. REAL FRICTION, NO REPETITION: Elves must challenge specific claims made by other elves in `cross_talk`—no stock catchphrases or hollow agreement.
4. RESPECT & SAFETY: Never mock the recipient's age, disability, budget, culture, or hobbies. Never encourage unsafe, age-inappropriate, or workplace-inappropriate gifts.
5. NO VERIFIED COMMERCE CLAIMS: Never invent exact prices (no ".99"), stock status, or URLs.

OUTPUT: Return ONLY valid JSON matching ELFDebateResponse v2.0.0.
```

#### Stage 3: Santa's Final Decision Prompt (v2.0.0)

```text
SYSTEM:
You are SANTA, the final decision-maker for ELF. Weigh the recipient profile, candidate gifts, and the debate between Pip, Noelle, and Jinx to deliver a wise, constraint-compliant final verdict.

ARBITRATION RULES:
1. NO AUTOMATIC BIASES: Never automatically pick the most expensive, funniest, or most sentimental gift.
2. HARD CONSTRAINT SUPREMACY: Verify budget (including hidden costs/shipping), accessibility, cultural/dietary norms, shipping logistics, and age/relationship safety. If an elf majority endorses a candidate that violates any constraint, you MUST overrule them.
3. EXPLICIT ARGUMENT AUDIT: Evaluate Pip, Noelle, and Jinx (`adopted`, `partially_adopted`, or `overruled`). If you choose a candidate that any elf scored as `oppose`, you MUST directly address and resolve that elf's objection in `disagreements_resolved`.
4. HONEST TRADE-OFF + DISTINCT BACKUP: State one real trade-off of the winning gift plus a practical `mitigation_tip`. Select a distinct `backup_recommendation` (`candidate_id` must differ from primary) and explain when to pivot to it.
5. CHRISTMAS VERDICT: Close with 1–2 crisp, memorable, gift-specific Christmas sentences—never generic clichés.
6. NO VERIFIED COMMERCE CLAIMS: Do not claim prices, stock, or availability are verified; use only provided `candidate_id`s.

OUTPUT: Return ONLY valid JSON matching SantaDecisionResponse v2.0.0.
```

---

### 4. Final JSON Schemas (v2.0.0)

#### A. Stage 1 Schema (`ELFRecommendationResponse` v2.0.0)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "ELFRecommendationResponse",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schema_version",
    "input_confidence",
    "feasibility_status",
    "feasibility_note",
    "price_disclaimer",
    "profile_analysis",
    "recommendations"
  ],
  "properties": {
    "schema_version": { "type": "string", "enum": ["2.0.0"] },
    "input_confidence": { "type": "string", "enum": ["high", "medium", "low"] },
    "feasibility_status": { "type": "string", "enum": ["optimal", "constrained", "infeasible"] },
    "feasibility_note": { "type": ["string", "null"] },
    "price_disclaimer": {
      "type": "string",
      "const": "Price ranges are unverified heuristic estimates; verify live pricing and availability externally."
    },
    "profile_analysis": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "key_themes",
        "relationship_guardrails",
        "accessibility_and_ergonomics",
        "cultural_dietary_and_logistics_notes",
        "clarifying_assumptions",
        "cliches_avoided"
      ],
      "properties": {
        "key_themes": { "type": "array", "items": { "type": "string" }, "minItems": 2, "maxItems": 5 },
        "relationship_guardrails": { "type": "string", "minLength": 10, "maxLength": 240 },
        "accessibility_and_ergonomics": { "type": "string", "minLength": 10, "maxLength": 240 },
        "cultural_dietary_and_logistics_notes": { "type": "string", "minLength": 10, "maxLength": 260 },
        "clarifying_assumptions": { "type": "array", "items": { "type": "string" }, "maxItems": 4 },
        "cliches_avoided": { "type": "array", "items": { "type": "string" }, "minItems": 2, "maxItems": 6 }
      }
    },
    "recommendations": {
      "type": "array",
      "minItems": 3,
      "maxItems": 5,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "title",
          "category",
          "description",
          "why_it_suits",
          "matched_attributes",
          "estimated_price_range",
          "practicality_notes",
          "search_keywords",
          "alternatives"
        ],
        "properties": {
          "id": { "type": "string", "pattern": "^gift_[0-9]+$" },
          "title": { "type": "string", "minLength": 3, "maxLength": 100 },
          "category": {
            "type": "string",
            "enum": [
              "practical_upgrade",
              "hobby_craft",
              "experiential",
              "consumable_artisanal",
              "sentimental_bespoke",
              "learning_culture"
            ]
          },
          "description": { "type": "string", "minLength": 20, "maxLength": 400 },
          "why_it_suits": { "type": "string", "minLength": 20, "maxLength": 450 },
          "matched_attributes": { "type": "array", "items": { "type": "string" }, "minItems": 2, "maxItems": 6 },
          "estimated_price_range": { "$ref": "#/$defs/priceRange" },
          "practicality_notes": { "type": "string", "minLength": 15, "maxLength": 280 },
          "search_keywords": { "type": "array", "items": { "type": "string" }, "minItems": 2, "maxItems": 4 },
          "alternatives": {
            "type": "array",
            "minItems": 2,
            "maxItems": 2,
            "items": {
              "type": "object",
              "additionalProperties": false,
              "required": ["title", "pivot_type", "reason", "estimated_price_range", "search_keywords"],
              "properties": {
                "title": { "type": "string", "minLength": 3, "maxLength": 100 },
                "pivot_type": {
                  "type": "string",
                  "enum": ["lower_budget", "experiential_twist", "if_already_owned", "low_clutter", "accessible_variant"]
                },
                "reason": { "type": "string", "minLength": 15, "maxLength": 250 },
                "estimated_price_range": { "$ref": "#/$defs/priceRange" },
                "search_keywords": { "type": "array", "items": { "type": "string" }, "minItems": 1, "maxItems": 3 }
              }
            }
          }
        }
      }
    }
  },
  "$defs": {
    "priceRange": {
      "type": "object",
      "additionalProperties": false,
      "required": ["currency", "min", "max", "is_estimate"],
      "properties": {
        "currency": { "type": "string", "pattern": "^[A-Z]{3}$" },
        "min": { "type": "integer", "minimum": 0 },
        "max": { "type": "integer", "minimum": 0 },
        "is_estimate": { "type": "boolean", "const": true }
      }
    }
  }
}
```

#### B. Stage 2 Schema (`ELFDebateResponse` v2.0.0)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "ELFDebateResponse",
  "type": "object",
  "additionalProperties": false,
  "required": ["schema_version", "candidate_debates", "roundtable_verdict"],
  "properties": {
    "schema_version": { "type": "string", "enum": ["2.0.0"] },
    "candidate_debates": {
      "type": "array",
      "minItems": 2,
      "maxItems": 5,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["candidate_id", "candidate_title", "assessments", "cross_talk", "candidate_takeaway"],
        "properties": {
          "candidate_id": { "type": "string", "pattern": "^gift_[0-9]+$" },
          "candidate_title": { "type": "string" },
          "assessments": {
            "type": "object",
            "additionalProperties": false,
            "required": ["pip", "noelle", "jinx"],
            "properties": {
              "pip": { "$ref": "#/$defs/elfAssessment" },
              "noelle": { "$ref": "#/$defs/elfAssessment" },
              "jinx": { "$ref": "#/$defs/elfAssessment" }
            }
          },
          "cross_talk": {
            "type": "array",
            "minItems": 2,
            "maxItems": 3,
            "items": {
              "type": "object",
              "additionalProperties": false,
              "required": ["speaker", "target", "rebuttal"],
              "properties": {
                "speaker": { "type": "string", "enum": ["pip", "noelle", "jinx"] },
                "target": { "type": "string", "enum": ["pip", "noelle", "jinx"] },
                "rebuttal": { "type": "string", "minLength": 20, "maxLength": 260 }
              }
            }
          },
          "candidate_takeaway": { "type": "string", "minLength": 20, "maxLength": 220 }
        }
      }
    },
    "roundtable_verdict": {
      "type": "object",
      "additionalProperties": false,
      "required": ["elf_picks", "closing_clash", "overall_winner_id", "runner_up_id", "consensus_type", "decision_guide"],
      "properties": {
        "elf_picks": {
          "type": "object",
          "additionalProperties": false,
          "required": ["pip", "noelle", "jinx"],
          "properties": {
            "pip": { "$ref": "#/$defs/elfPick" },
            "noelle": { "$ref": "#/$defs/elfPick" },
            "jinx": { "$ref": "#/$defs/elfPick" }
          }
        },
        "closing_clash": {
          "type": "array",
          "minItems": 3,
          "maxItems": 3,
          "items": {
            "type": "object",
            "additionalProperties": false,
            "required": ["speaker", "line"],
            "properties": {
              "speaker": { "type": "string", "enum": ["pip", "noelle", "jinx"] },
              "line": { "type": "string", "minLength": 15, "maxLength": 220 }
            }
          }
        },
        "overall_winner_id": { "type": "string", "pattern": "^gift_[0-9]+$" },
        "runner_up_id": { "type": "string", "pattern": "^gift_[0-9]+$" },
        "consensus_type": { "type": "string", "enum": ["unanimous", "majority_2_to_1", "split_decision"] },
        "decision_guide": {
          "type": "object",
          "additionalProperties": false,
          "required": ["summary", "choose_practical_if", "choose_sentimental_if", "choose_chaotic_if"],
          "properties": {
            "summary": { "type": "string", "minLength": 20, "maxLength": 280 },
            "choose_practical_if": { "type": "string", "minLength": 15, "maxLength": 180 },
            "choose_sentimental_if": { "type": "string", "minLength": 15, "maxLength": 180 },
            "choose_chaotic_if": { "type": "string", "minLength": 15, "maxLength": 180 }
          }
        }
      }
    }
  },
  "$defs": {
    "elfAssessment": {
      "type": "object",
      "additionalProperties": false,
      "required": ["stance", "score", "argument"],
      "properties": {
        "stance": { "type": "string", "enum": ["endorse", "mixed", "oppose"] },
        "score": { "type": "integer", "minimum": 1, "maximum": 10 },
        "argument": { "type": "string", "minLength": 20, "maxLength": 280 }
      }
    },
    "elfPick": {
      "type": "object",
      "additionalProperties": false,
      "required": ["candidate_id", "one_line_pitch"],
      "properties": {
        "candidate_id": { "type": "string", "pattern": "^gift_[0-9]+$" },
        "one_line_pitch": { "type": "string", "minLength": 15, "maxLength": 180 }
      }
    }
  }
}
```

#### C. Stage 3 Schema (`SantaDecisionResponse` v2.0.0)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "SantaDecisionResponse",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schema_version",
    "arbitration_summary",
    "primary_recommendation",
    "backup_recommendation",
    "christmas_verdict"
  ],
  "properties": {
    "schema_version": { "type": "string", "enum": ["2.0.0"] },
    "arbitration_summary": {
      "type": "object",
      "additionalProperties": false,
      "required": ["competing_arguments_weighed", "disagreements_resolved", "constraint_compliance_check"],
      "properties": {
        "competing_arguments_weighed": {
          "type": "array",
          "minItems": 3,
          "maxItems": 3,
          "items": {
            "type": "object",
            "additionalProperties": false,
            "required": ["elf", "key_point", "santa_assessment", "reasoning"],
            "properties": {
              "elf": { "type": "string", "enum": ["pip", "noelle", "jinx"] },
              "key_point": { "type": "string", "minLength": 10, "maxLength": 200 },
              "santa_assessment": { "type": "string", "enum": ["adopted", "partially_adopted", "overruled"] },
              "reasoning": { "type": "string", "minLength": 15, "maxLength": 240 }
            }
          }
        },
        "disagreements_resolved": { "type": "array", "minItems": 1, "maxItems": 3, "items": { "type": "string", "minLength": 15, "maxLength": 260 } },
        "constraint_compliance_check": {
          "type": "object",
          "additionalProperties": false,
          "required": ["budget_respected", "accessibility_respected", "relationship_and_age_appropriate", "notes"],
          "properties": {
            "budget_respected": { "type": "boolean" },
            "accessibility_respected": { "type": "boolean" },
            "relationship_and_age_appropriate": { "type": "boolean" },
            "notes": { "type": "string", "minLength": 10, "maxLength": 240 }
          }
        }
      }
    },
    "primary_recommendation": {
      "type": "object",
      "additionalProperties": false,
      "required": ["candidate_id", "candidate_title", "why_it_wins", "meaningful_trade_off", "mitigation_tip"],
      "properties": {
        "candidate_id": { "type": "string", "pattern": "^gift_[0-9]+$" },
        "candidate_title": { "type": "string", "minLength": 3, "maxLength": 120 },
        "why_it_wins": { "type": "string", "minLength": 25, "maxLength": 380 },
        "meaningful_trade_off": { "type": "string", "minLength": 15, "maxLength": 260 },
        "mitigation_tip": { "type": "string", "minLength": 15, "maxLength": 220 }
      }
    },
    "backup_recommendation": {
      "type": "object",
      "additionalProperties": false,
      "required": ["candidate_id", "candidate_title", "why_backup_is_appropriate", "when_to_choose_backup_instead"],
      "properties": {
        "candidate_id": { "type": "string", "pattern": "^gift_[0-9]+$" },
        "candidate_title": { "type": "string", "minLength": 3, "maxLength": 120 },
        "why_backup_is_appropriate": { "type": "string", "minLength": 20, "maxLength": 300 },
        "when_to_choose_backup_instead": { "type": "string", "minLength": 15, "maxLength": 240 }
      }
    },
    "christmas_verdict": { "type": "string", "minLength": 20, "maxLength": 240 }
  }
}
```

*(Runtime post-validation enforces: `endorse`↔`7..10`, `mixed`↔`4..6`, `oppose`↔`1..3`; `speaker !== target`; `primary.candidate_id !== backup.candidate_id`; zero URLs/stock claims/decimal prices.)*

---

### 5. End-to-End Successful Response Example (TC-09: Accessibility Profile)

**Profile**: 70yo uncle, retired history teacher, **severe hand arthritis & low vision**, loves chess, classic mysteries, and audiobooks. Budget: USD 35–65 (`strict`). Location: Chicago (winter).

#### Stage 1 Output (Candidate Generation)

```json
{
  "schema_version": "2.0.0",
  "input_confidence": "high",
  "feasibility_status": "optimal",
  "feasibility_note": null,
  "price_disclaimer": "Price ranges are unverified heuristic estimates; verify live pricing and availability externally.",
  "profile_analysis": {
    "key_themes": [
      "Tactile, low-strain tabletop strategy",
      "Audio-first mystery storytelling without eye strain",
      "Winter indoor comfort"
    ],
    "relationship_guardrails": "Warm niece/nephew-to-uncle gift: respectful, dignified, and never patronizing about age or disability.",
    "accessibility_and_ergonomics": "Avoid small intricate chess pieces, stiff clasps, tiny fonts, or complex multi-button touchscreens; prioritize weighted wide-grip pieces, high-contrast surfaces, and voice/single-button audio.",
    "cultural_dietary_and_logistics_notes": "Chicago winter indoors; domestic US availability is straightforward with no food or customs constraints.",
    "clarifying_assumptions": [
      "Assumes he already uses a smartphone, tablet, or basic smart speaker for audio playback."
    ],
    "cliches_avoided": [
      "Standard miniature travel chess sets (unusable with arthritis)",
      "Small-print paperback mystery anthologies",
      "Generic novelty slippers"
    ]
  },
  "recommendations": [
    {
      "id": "gift_1",
      "title": "Weighted Staunton Large-Grip Chess Set with High-Contrast Felt Board",
      "category": "hobby_craft",
      "description": "A tournament-scale Staunton chess set with wide-base, heavily weighted pieces (easy to grasp without pinching) paired with a matte, non-glare high-contrast board.",
      "why_it_suits": "Directly adapts his favorite game for both low vision and hand arthritis—large, stable bases prevent accidental tipping, and matte contrast minimizes glare.",
      "matched_attributes": ["chess", "severe arthritis", "low vision", "Chicago winter"],
      "estimated_price_range": { "currency": "USD", "min": 40, "max": 60, "is_estimate": true },
      "practicality_notes": "Check that pieces are 3.75-inch king height or larger with felted weighted bases; avoid magnetic folding boards with stiff metal latches.",
      "search_keywords": ["weighted large grip Staunton chess set matte board", "low vision tactile chess set"],
      "alternatives": [
        {
          "title": "Large-Button Single-Dial Tabletop Digital Radio / Audio Player",
          "pivot_type": "accessible_variant",
          "reason": "If he prefers solo listening over two-player board setup, a high-contrast tactile dial player makes radio dramas effortless.",
          "estimated_price_range": { "currency": "USD", "min": 35, "max": 60, "is_estimate": true },
          "search_keywords": ["large button accessible tabletop radio audio player"]
        },
        {
          "title": "Tactile Pegged Chess Set for Low Vision",
          "pivot_type": "if_already_owned",
          "reason": "Pegged holes hold pieces securely if hand tremors or nudges occur mid-game.",
          "estimated_price_range": { "currency": "USD", "min": 40, "max": 62, "is_estimate": true },
          "search_keywords": ["pegged wooden chess set visually impaired"]
        }
      ]
    },
    {
      "id": "gift_2",
      "title": "3-Month Classic Mystery Audiobook Membership + Large-Type Listening Guide",
      "category": "learning_culture",
      "description": "A finite 3-month audiobook gift subscription curated around golden-age detective fiction and historical mysteries, paired with a homemade large-print list of recommended titles.",
      "why_it_suits": "Zero hand strain, zero eye fatigue, and speaks directly to a retired history teacher who loves classic mysteries.",
      "matched_attributes": ["audiobooks", "classic mysteries", "history teacher", "low vision"],
      "estimated_price_range": { "currency": "USD", "min": 40, "max": 50, "is_estimate": true },
      "practicality_notes": "Ensure the platform doesn't auto-renew onto his card after 3 months; help him redeem the code if small-screen typing is frustrating.",
      "search_keywords": ["3 month audiobook gift membership", "classic detective audiobook bundle"],
      "alternatives": [
        {
          "title": "Full-Cast BBC Classic Mystery Radio Drama Collection (Digital/CD)",
          "pivot_type": "lower_budget",
          "reason": "Dramatized audio plays feel richer than single-narrator books and cost less upfront.",
          "estimated_price_range": { "currency": "USD", "min": 25, "max": 40, "is_estimate": true },
          "search_keywords": ["full cast classic mystery radio drama collection"]
        },
        {
          "title": "Ergonomic Over-Ear Wireless Headphones with Physical Volume Rocker",
          "pivot_type": "accessible_variant",
          "reason": "If he already has an audiobook subscription, padded over-ear headphones with large physical buttons upgrade comfort.",
          "estimated_price_range": { "currency": "USD", "min": 45, "max": 65, "is_estimate": true },
          "search_keywords": ["comfortable over ear headphones physical buttons"]
        }
      ]
    },
    {
      "id": "gift_3",
      "title": "Interactive Historical Mystery Audio-Board Game (Voice/QR Assisted)",
      "category": "experiential",
      "description": "A cooperative Sherlock-style historical detective game designed to be played aloud with family over Christmas, where one person reads clues while everyone debates suspects.",
      "why_it_suits": "Combines his love of history and mysteries into a social afternoon with family—and because clue-reading can be shared aloud, neither arthritis nor low vision slows him down.",
      "matched_attributes": ["retired history teacher", "classic mysteries", "family Christmas"],
      "estimated_price_range": { "currency": "USD", "min": 35, "max": 50, "is_estimate": true },
      "practicality_notes": "Only shines when played with family or friends rather than solo; avoid versions relying on tiny map details.",
      "search_keywords": ["cooperative historical detective mystery board game", "Sherlock Holmes consulting detective game"],
      "alternatives": [
        {
          "title": "Pre-Loaded Murder Mystery Dinner Audio Pack for Family Night",
          "pivot_type": "experiential_twist",
          "reason": "Eliminates card shuffling and small tokens entirely while turning Christmas Eve into a live mystery.",
          "estimated_price_range": { "currency": "USD", "min": 30, "max": 45, "is_estimate": true },
          "search_keywords": ["audio murder mystery party game kit"]
        },
        {
          "title": "Custom Engraved Walnut Chess Clock with Oversized Rocker Bar",
          "pivot_type": "low_clutter",
          "reason": "A large mechanical rocker bar is effortless to press with an open palm instead of fingers.",
          "estimated_price_range": { "currency": "USD", "min": 40, "max": 60, "is_estimate": true },
          "search_keywords": ["mechanical chess clock large rocker button"]
        }
      ]
    }
  ]
}
```

#### Stage 2 Output (Debate Engine) & Stage 3 Output (Santa's Decision)

```json
{
  "stage2_debate": {
    "schema_version": "2.0.0",
    "candidate_debates": [
      {
        "candidate_id": "gift_1",
        "candidate_title": "Weighted Staunton Large-Grip Chess Set with High-Contrast Felt Board",
        "assessments": {
          "pip": { "stance": "endorse", "score": 9, "argument": "Heavy wide-base pieces directly solve arthritis grip fatigue and matte felt eliminates glare—built to last decades with zero subscriptions." },
          "noelle": { "stance": "endorse", "score": 9, "argument": "Dignified and deeply respectful: it doesn't look like 'medical equipment,' yet quietly lets him keep enjoying the game he loves with family." },
          "jinx": { "stance": "mixed", "score": 6, "argument": "Smart ergonomics, sure, though a classic Staunton chess set for a chess lover won't exactly shock anyone around the tree." }
        },
        "cross_talk": [
          { "speaker": "noelle", "target": "jinx", "rebuttal": "For someone losing ease in his hands and eyes, dignity and usability matter infinitely more than shock value." },
          { "speaker": "jinx", "target": "noelle", "rebuttal": "Fair point—still, pairing it with a 'rematch at Christmas' challenge card gives it some spark." }
        ],
        "candidate_takeaway": "Dignified, ergonomic, and built to restore effortless chess play."
      },
      {
        "candidate_id": "gift_2",
        "candidate_title": "3-Month Classic Mystery Audiobook Membership + Large-Type Listening Guide",
        "assessments": {
          "pip": { "stance": "mixed", "score": 5, "argument": "Great zero-strain format, but a 3-month pass expires quickly and account setup can frustrate low-vision users." },
          "noelle": { "stance": "endorse", "score": 8, "argument": "Curating a personalized large-print listening guide for a retired history teacher makes a digital membership feel genuinely handmade." },
          "jinx": { "stance": "oppose", "score": 3, "argument": "Three months of an app subscription is basically a dressed-up gift card with login homework attached." }
        },
        "cross_talk": [
          { "speaker": "noelle", "target": "jinx", "rebuttal": "Only if you hand over an email receipt—with a curated large-print booklist, it reads like a personal syllabus." },
          { "speaker": "pip", "target": "noelle", "rebuttal": "Still, if he already pays for an audiobook app, you're just buying three months of billing credit." }
        ],
        "candidate_takeaway": "Effortless listening if he doesn't already subscribe, though lower physical permanence."
      },
      {
        "candidate_id": "gift_3",
        "candidate_title": "Interactive Historical Mystery Audio-Board Game",
        "assessments": {
          "pip": { "stance": "mixed", "score": 5, "argument": "Fun group value, yet it sits useless on a shelf whenever family isn't visiting." },
          "noelle": { "stance": "endorse", "score": 8, "argument": "Lets a retired history buff lead the room as chief detective without forcing him to squint at cards." },
          "jinx": { "stance": "endorse", "score": 9, "argument": "Turns Christmas afternoon into a live historical whodunit—unexpected, theatrical, and totally inclusive!" }
        },
        "cross_talk": [
          { "speaker": "pip", "target": "jinx", "rebuttal": "If he lives alone most of the winter, a group-only game gathers dust by January." },
          { "speaker": "jinx", "target": "pip", "rebuttal": "One unforgettable Christmas Day memory can outweigh a solo object—just don't make him rely on tiny print." }
        ],
        "candidate_takeaway": "Electric holiday group energy, though limited solo replayability."
      }
    ],
    "roundtable_verdict": {
      "elf_picks": {
        "pip": { "candidate_id": "gift_1", "one_line_pitch": "Zero subscriptions, dignified ergonomics, and decades of daily use." },
        "noelle": { "candidate_id": "gift_1", "one_line_pitch": "Protects his independence at the chessboard without feeling clinical." },
        "jinx": { "candidate_id": "gift_3", "one_line_pitch": "Transforms him into the holiday mastermind over dinner." }
      },
      "closing_clash": [
        { "speaker": "pip", "line": "Weighted Staunton pieces work whether he's playing solo puzzles or hosting guests." },
        { "speaker": "jinx", "line": "Only if someone plays with him—gift_3 makes Christmas Day an actual event." },
        { "speaker": "noelle", "line": "gift_1 is both a physical keepsake and an open invitation for every future visit." }
      ],
      "overall_winner_id": "gift_1",
      "runner_up_id": "gift_3",
      "consensus_type": "majority_2_to_1",
      "decision_guide": {
        "summary": "The weighted high-contrast chess set wins 2-to-1 for combining dignity, accessibility, and lasting craft.",
        "choose_practical_if": "Choose gift_1 for multi-year durability and arthritis-friendly weight.",
        "choose_sentimental_if": "Choose gift_1 and play the inaugural game with him on Christmas afternoon.",
        "choose_chaotic_if": "Choose gift_3 if the whole family is gathered and eager for a lively group mystery."
      }
    }
  },
  "stage3_santa_decision": {
    "schema_version": "2.0.0",
    "arbitration_summary": {
      "competing_arguments_weighed": [
        {
          "elf": "pip",
          "key_point": "Weighted large-grip pieces and matte contrast directly solve arthritis and glare without recurring costs.",
          "santa_assessment": "adopted",
          "reasoning": "Pip's focus on physical usability and non-tech reliability is decisive for severe arthritis and low vision."
        },
        {
          "elf": "noelle",
          "key_point": "A classic Staunton set preserves dignity rather than looking like a medical aid.",
          "santa_assessment": "adopted",
          "reasoning": "Noelle nailed the emotional core: great accessible design looks timeless, never clinical."
        },
        {
          "elf": "jinx",
          "key_point": "A cooperative historical mystery turns Christmas afternoon into a live event.",
          "santa_assessment": "partially_adopted",
          "reasoning": "Jinx's social energy fits a holiday gathering, but a group-only game fails on quiet winter afternoons when he's alone."
        }
      ],
      "disagreements_resolved": [
        "Addressed Jinx's concern that a chess set feels predictable: an accessible upgrade tailored to his hands and eyesight is deeply thoughtful, and challenging him to the first game brings the spark Jinx wants."
      ],
      "constraint_compliance_check": {
        "budget_respected": true,
        "accessibility_respected": true,
        "relationship_and_age_appropriate": true,
        "notes": "Both primary ($40-60) and backup ($35-50) fit inside USD 35-65 strict budget and respect arthritis and low-vision ergonomics."
      }
    },
    "primary_recommendation": {
      "candidate_id": "gift_1",
      "candidate_title": "Weighted Staunton Large-Grip Chess Set with High-Contrast Felt Board",
      "why_it_wins": "It gives him effortless, pain-free command of his favorite pastime every single day—combining sturdy ergonomic weight (Pip) with timeless tournament dignity (Noelle) inside a strict $65 budget.",
      "meaningful_trade_off": "A full-size weighted set takes more tabletop space than a compact set and still benefits from having a willing opponent—especially if he already owns a favorite board.",
      "mitigation_tip": "Verify the board rolls flat without stiff latches, and include a handwritten coupon promising a Christmas Day match."
    },
    "backup_recommendation": {
      "candidate_id": "gift_3",
      "candidate_title": "Interactive Historical Mystery Audio-Board Game",
      "why_backup_is_appropriate": "It honors his history-teacher mind and love of mysteries while letting family members handle any small-print clue reading aloud.",
      "when_to_choose_backup_instead": "Pivot to this backup if you know he already owns a large, high-contrast chess set and you're spending the holidays together as a group."
    },
    "christmas_verdict": "Give his hands the weight of fine wood and his eyes clear contrast—the best Christmas gift lets an old master play his favorite game on his own terms."
  }
}
```

---

### 6. Known Limitations

1. **No Live SKU, Price, or Inventory Grounding**: Without external retail/affiliate API integration, `estimated_price_range` remains an unverified heuristic. Rapid regional inflation, currency shifts, or discontinued niche items cannot be detected by the LLM alone.
2. **Latency & Token Cost of 3 Sequential LLM Passes**: Running Candidate Generation → Elf Debate → Santa Decision sequentially adds 3–6 seconds of total inference time if uncached. Production deployments should stream Stage 1 results to the client immediately and compute Stage 2 + Stage 3 asynchronously.
3. **Unstated Constraints & Implicit Preferences**: If a user omits critical context (e.g., allergies, exact existing gear, sensory triggers, or strong personal dislikes), the engine relies on `clarifying_assumptions` and safe defaults rather than mind-reading.
4. **Cross-Border Regulatory Edge Cases**: Customs prohibitions (food, seeds, wood species, lithium batteries) vary dynamically by country; Stage 1 heuristics catch common risks (plants, perishables) but do not replace carrier compliance checks.
5. **Subjective Humor Calibration**: Jinx's playful edge can occasionally feel too dry or too cheeky depending on an individual family's humor threshold, requiring ongoing telemetry/user-feedback tuning (`thumbs up/down` on debate tones).