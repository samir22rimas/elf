import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'quiet'
}

const styles = {
  primary: 'rounded-sm bg-berry px-7 py-3.5 ring-1 ring-gold hover:bg-berry-dark',
  quiet: 'py-3 underline decoration-gold underline-offset-8 hover:decoration-2',
}

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`cursor-pointer text-lg font-bold text-cream transition-colors ${styles[variant]} ${className}`}
      {...props}
    />
  )
}
