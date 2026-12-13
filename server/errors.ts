import type { ErrorCode } from '../shared/api.js'

const errors: Record<ErrorCode, [status: number, message: string, retryable: boolean]> = {
  INVALID_INPUT: [400, 'Please check your letter and try again.', false],
  METHOD_NOT_ALLOWED: [405, 'Use POST for this address.', false],
  TOO_LARGE: [413, 'That request is too large.', false],
  AI_REFUSED: [
    422,
    'The elves can’t help with that request. Try changing your letter.',
    false,
  ],
  RATE_LIMITED: [429, 'The workshop is very busy. Wait a minute and try again.', true],
  INTERNAL: [500, 'Something went wrong in the workshop.', true],
  AI_BAD_OUTPUT: [502, 'The elves got muddled. Please try again.', true],
  AI_UNAVAILABLE: [503, 'The elves are unavailable right now.', true],
  AI_TIMEOUT: [504, 'The elves took too long. Please try again.', true],
}

export class AppError extends Error {
  readonly status: number
  readonly safeMessage: string
  readonly retryable: boolean

  constructor(readonly code: ErrorCode) {
    super(code)
    ;[this.status, this.safeMessage, this.retryable] = errors[code]
  }
}
