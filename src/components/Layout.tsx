import type { ReactNode, Ref } from 'react'

type Props = {
  children: ReactNode
  mainRef: Ref<HTMLElement>
  onHome: () => void
}

export function Layout({ children, mainRef, onHome }: Props) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 sm:px-8">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:bg-cream focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <header className="flex items-center justify-between border-b border-gold/40 py-4">
        <button
          type="button"
          onClick={onHome}
          className="flex cursor-pointer items-center gap-3 font-display text-2xl font-bold"
        >
          <img src="/favicon.svg" alt="" className="size-9" />
          ELF<span className="sr-only">, back to the start</span>
        </button>
        <p className="font-display text-gold-light">Every Little Feeling</p>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <footer className="border-t border-gold/40 py-5 text-sm text-cream/75">
        Gift ideas are suggestions. Check prices before you buy.
      </footer>
    </div>
  )
}
