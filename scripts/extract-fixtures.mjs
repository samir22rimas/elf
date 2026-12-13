import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const spec = readFileSync('docs/engine-spec.md', 'utf8')
const blocks = [...spec.matchAll(/```json\s*?\n([\s\S]*?)\n\s*```/g)].flatMap((match) => {
  try {
    return [JSON.parse(match[1])]
  } catch {
    return []
  }
})

function save(name, matches) {
  const value = blocks.find(matches)
  if (!value) throw new Error(`No JSON block in the spec for ${name}`)
  writeFileSync(`server/ai/fixtures/${name}`, JSON.stringify(value, null, 2) + '\n')
  console.log('Saved', name)
}

mkdirSync('server/ai/fixtures', { recursive: true })
save('tc09.gifts.json', (v) => v.profile_analysis && v.recommendations)
save('tc09.verdict.json', (v) => v.stage2_debate && v.stage3_santa_decision)
