import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'crimson' | 'quiet' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
}

const base =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 font-semibold tracking-[-0.01em] transition-all duration-200 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:translate-y-0'

const variants: Record<Variant, string> = {
  primary:
    'rounded-full border border-[#f5e3b5]/65 bg-gradient-to-b from-[#eed598] via-[#dfbe72] to-[#c49a45] text-ink shadow-[0_2px_10px_rgb(4_12_8/0.45),inset_0_1px_0_rgb(255_255_255/0.45)] hover:brightness-105 active:brightness-95',
  secondary:
    'rounded-full border border-gold/30 bg-forest-elevated/75 text-cream shadow-[0_1px_4px_rgb(4_12_8/0.35)] backdrop-blur-sm hover:border-gold/60 hover:bg-forest-soft/80 hover:text-ivory',
  crimson:
    'rounded-full border border-gold/45 bg-berry text-ivory shadow-[0_2px_8px_rgb(4_12_8/0.4),inset_0_1px_0_rgb(255_255_255/0.16)] hover:border-gold-light/65 hover:bg-berry-soft active:bg-berry-dark',
  quiet:
    'rounded-lg px-2 py-2 text-cream/90 underline decoration-gold/70 decoration-1 underline-offset-8 hover:text-ivory hover:decoration-gold-light hover:decoration-2',
  ghost:
    'rounded-full border border-transparent text-cream/80 hover:border-gold/20 hover:bg-forest-elevated/60 hover:text-ivory',
}

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-2.5 text-sm sm:text-base',
  lg: 'px-7 py-3 text-base',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: Props) {
  const sizeClass = variant === 'quiet' ? 'text-base font-semibold' : sizes[size]
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${sizeClass} ${className}`}
      {...props}
    />
  )
}
