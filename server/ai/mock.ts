import type { Provider } from './provider.js'
import { spec } from './spec.generated.js'

export const mockProvider: Provider = async (stage) => {
  const { gifts, verdict } = spec.mocks
  const replies = {
    gifts,
    debate: verdict.stage2_debate,
    decision: verdict.stage3_santa_decision,
  }
  return JSON.stringify(replies[stage])
}
