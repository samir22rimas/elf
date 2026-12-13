import type { ReactNode } from 'react'

export function GiftTag({ children }: { children: ReactNode }) {
  return <div className="tag h-full w-full px-4 pt-9 pb-6 text-ink">{children}</div>
}
