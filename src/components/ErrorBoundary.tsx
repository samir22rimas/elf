import { Component, type ErrorInfo, type ReactNode } from 'react'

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
        <main className="mx-auto max-w-xl py-24 text-center">
          <h1 className="font-display text-4xl font-bold">The workshop hit a snag.</h1>
          <p className="mt-4 text-cream/85">
            Something unexpected happened. Reload the page to start again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-8 cursor-pointer rounded-sm bg-berry px-7 py-3.5 text-lg font-bold ring-1 ring-gold"
          >
            Reload
          </button>
        </main>
      )
    }
    return this.props.children
  }
}
