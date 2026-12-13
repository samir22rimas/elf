export type Stage = 'gifts' | 'debate' | 'decision'

// Returns the model's raw text. Validation happens outside the provider.
export type Provider = (stage: Stage, input: string, timeoutMs: number) => Promise<string>
