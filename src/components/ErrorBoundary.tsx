import { Component, type ErrorInfo, type ReactNode } from 'react'
import { WorkshopLogoMark } from './Illustrations'

type Props = { children: ReactNode }
type State = { failed: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(
      JSON.stringify({
        event: 'react_error',
        name: error.name,
        detail: error.message,
        componentStack: info.componentStack,
      }),
    )
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="mx-auto flex min-h-dvh max-w-xl items-center px-5 py-16">
          <div className="surface-card w-full p-8 text-center">
            <WorkshopLogoMark className="mx-auto size-12" />
            <h1 className="mt-5 font-display text-3xl font-semibold text-ivory sm:text-4xl">
              The workshop hit a snag.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-cream/80 sm:text-base">
              Something unexpected happened in the interface. Reload to restore your
              session safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-7 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[#f5e3b5]/65 bg-gradient-to-b from-[#eed598] via-[#dfbe72] to-[#c49a45] px-7 py-2.5 font-semibold text-ink shadow-md hover:brightness-105"
            >
              Reload workshop
            </button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
