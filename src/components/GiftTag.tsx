import type { ReactNode } from 'react'

export function GiftTag({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`tag h-full w-full px-5 pt-9 pb-6 text-ink ${className}`}>
      {children}
    </div>
  )
}
