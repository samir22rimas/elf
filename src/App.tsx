import { useEffect, useRef, useState } from 'react'
import type { Debate as DebateData, Decision, Gifts } from '../shared/ai'
import type { RecipientProfile } from '../shared/schemas'
import { Layout } from './components/Layout'
import { Debate } from './features/debate/Debate'
import { Evaluations } from './features/debate/Evaluations'
import { GiftList } from './features/gifts/GiftList'
import { Landing } from './features/landing/Landing'
import { LetterForm } from './features/letter/LetterForm'
import { emptyLetter } from './features/letter/letterValues'
import { Verdict } from './features/verdict/Verdict'
import { ErrorNotice } from './features/workshop/ErrorNotice'
import { Loading } from './features/workshop/Loading'
import { ApiFailure, getDebate, getGifts } from './lib/api'
import { toDebate, toGifts } from './lib/toView'

type Job = 'gifts' | 'debate'
type Screen =
  | { stage: 'landing' | 'letter' | 'gifts' | 'debate' | 'verdict' }
  | { stage: 'loading'; job: Job }
  | { stage: 'error'; job: Job; failure: ApiFailure }
type Ideas = { gifts: Gifts; source: 'mock' | 'live' }
type Outcome = { debate: DebateData; decision: Decision }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ stage: 'landing' })
  const [letter, setLetter] = useState(emptyLetter)
  const [profile, setProfile] = useState<RecipientProfile>()
  const [ideas, setIdeas] = useState<Ideas>()
  const [outcome, setOutcome] = useState<Outcome>()
  // The request in progress. A ref blocks duplicates before React re-renders.
  const request = useRef<AbortController | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  const previousStage = useRef(screen.stage)

  useEffect(() => {
    if (previousStage.current === screen.stage) return
    previousStage.current = screen.stage
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [screen.stage])

  // Requests start from clicks, not effects, so Strict Mode can't send them twice.
  async function run<T>(
    job: Job,
    task: (signal: AbortSignal) => Promise<T>,
    done: (value: T) => void,
  ) {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setScreen({ stage: 'loading', job })
    try {
      const value = await task(controller.signal)
      if (!controller.signal.aborted) done(value)
    } catch (error) {
      if (controller.signal.aborted) return
      const failure =
        error instanceof ApiFailure ? error : new ApiFailure('Something went wrong.')
      setScreen({ stage: 'error', job, failure })
    } finally {
      if (request.current === controller) request.current = null
    }
  }

  function go(stage: 'landing' | 'letter' | 'gifts' | 'debate' | 'verdict') {
    request.current?.abort()
    request.current = null
    setScreen({ stage })
  }

  function fetchGifts(next: RecipientProfile) {
    setProfile(next)
    setIdeas(undefined)
    setOutcome(undefined)
    void run(
      'gifts',
      (signal) => getGifts(next, signal),
      (value) => {
        setIdeas(value)
        setScreen({ stage: 'gifts' })
      },
    )
  }

  function openDebate() {
    if (outcome) return go('debate')
    if (!profile || !ideas) return go('letter')
    void run(
      'debate',
      (signal) => getDebate(profile, ideas.gifts, signal),
      (value) => {
        setOutcome(value)
        setScreen({ stage: 'debate' })
      },
    )
  }

  const edit = () => go('letter')
  const restart = () => {
    setLetter(emptyLetter)
    edit()
  }
  const gifts = ideas ? toGifts(ideas.gifts) : []
  const note =
    ideas?.source === 'mock'
      ? 'Demo example. These ideas are not based on your letter.'
      : (ideas?.gifts.feasibility_note ?? 'Prices are estimates, so check before buying.')

  return (
    <Layout mainRef={mainRef} onHome={() => go('landing')}>
      {screen.stage === 'landing' && <Landing onStart={edit} />}
      {screen.stage === 'letter' && (
        <LetterForm values={letter} onChange={setLetter} onSubmit={fetchGifts} />
      )}
      {screen.stage === 'loading' && (
        <Loading
          what={screen.job}
          onCancel={() => go(screen.job === 'debate' ? 'gifts' : 'letter')}
        />
      )}
      {screen.stage === 'error' && (
        <ErrorNotice
          message={screen.failure.message}
          backLabel={screen.job === 'debate' ? 'Back to the ideas' : 'Edit your letter'}
          onBack={() => go(screen.job === 'debate' ? 'gifts' : 'letter')}
          onRetry={
            screen.failure.retryable
              ? () =>
                  screen.job === 'debate' ? openDebate() : profile && fetchGifts(profile)
              : undefined
          }
        />
      )}
      {screen.stage === 'gifts' && profile && (
        <GiftList
          gifts={gifts}
          profile={profile}
          note={note}
          onDebate={openDebate}
          onEdit={edit}
          onRestart={restart}
        />
      )}
      {screen.stage === 'debate' && outcome && (
        <>
          <Debate
            result={toDebate(gifts, outcome.debate)}
            onVerdict={() => go('verdict')}
            onBack={() => go('gifts')}
          />
          <Evaluations debate={outcome.debate} />
        </>
      )}
      {screen.stage === 'verdict' && outcome && (
        <Verdict
          gifts={gifts}
          decision={outcome.decision}
          onReplay={() => go('debate')}
          onEdit={edit}
          onRestart={restart}
        />
      )}
    </Layout>
  )
}
