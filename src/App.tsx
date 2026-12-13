import { useEffect, useRef, useState } from 'react'
import {
  debateSchema,
  decisionSchema,
  giftsSchema,
  type Debate as DebateData,
  type Decision,
  type Gifts,
} from '../shared/ai'
import { profileSchema, type RecipientProfile } from '../shared/schemas'
import { Layout } from './components/Layout'
import { Debate } from './features/debate/Debate'
import { Evaluations } from './features/debate/Evaluations'
import { GiftList } from './features/gifts/GiftList'
import { Landing } from './features/landing/Landing'
import { LetterForm } from './features/letter/LetterForm'
import { emptyLetter, type LetterValues } from './features/letter/letterValues'
import { Verdict } from './features/verdict/Verdict'
import { ErrorNotice } from './features/workshop/ErrorNotice'
import { Loading } from './features/workshop/Loading'
import { ApiFailure, getDebate, getGifts } from './lib/api'
import { toDebate, toGifts } from './lib/toView'

type Job = 'gifts' | 'debate'
type StableStage = 'landing' | 'letter' | 'gifts' | 'debate' | 'verdict'
type Screen =
  | { stage: StableStage }
  | { stage: 'loading'; job: Job }
  | { stage: 'error'; job: Job; failure: ApiFailure }
type Ideas = { gifts: Gifts; source: 'mock' | 'live' }
type Outcome = { debate: DebateData; decision: Decision }

const STORAGE_KEY = 'elf_workshop_v1'

function loadPersistedState(): {
  stage: StableStage
  letter: LetterValues
  profile?: RecipientProfile
  ideas?: Ideas
  outcome?: Outcome
} {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return { stage: 'landing', letter: emptyLetter }
    const data = JSON.parse(raw) as Record<string, unknown>
    const letter =
      data.letter && typeof data.letter === 'object'
        ? { ...emptyLetter, ...(data.letter as Partial<LetterValues>) }
        : emptyLetter
    const profile = profileSchema.safeParse(data.profile).data
    const parsedGifts = giftsSchema.safeParse(
      (data.ideas as Ideas | undefined)?.gifts,
    ).data
    const source = (data.ideas as Ideas | undefined)?.source
    const ideas =
      parsedGifts && (source === 'mock' || source === 'live')
        ? { gifts: parsedGifts, source }
        : undefined
    const parsedDebate = debateSchema.safeParse(
      (data.outcome as Outcome | undefined)?.debate,
    ).data
    const parsedDecision = decisionSchema.safeParse(
      (data.outcome as Outcome | undefined)?.decision,
    ).data
    const outcome =
      parsedDebate && parsedDecision
        ? { debate: parsedDebate, decision: parsedDecision }
        : undefined

    const requested = data.stage as StableStage
    let stage: StableStage = 'landing'
    if (requested === 'verdict' && outcome && ideas && profile) stage = 'verdict'
    else if (requested === 'debate' && outcome && ideas && profile) stage = 'debate'
    else if (requested === 'gifts' && ideas && profile) stage = 'gifts'
    else if (requested === 'letter') stage = 'letter'

    return { stage, letter, profile, ideas, outcome }
  } catch {
    return { stage: 'landing', letter: emptyLetter }
  }
}

export default function App() {
  const [initial] = useState(loadPersistedState)
  const [screen, setScreen] = useState<Screen>({ stage: initial.stage })
  const [letter, setLetter] = useState<LetterValues>(initial.letter)
  const [profile, setProfile] = useState<RecipientProfile | undefined>(initial.profile)
  const [ideas, setIdeas] = useState<Ideas | undefined>(initial.ideas)
  const [outcome, setOutcome] = useState<Outcome | undefined>(initial.outcome)
  // The request in progress. A ref blocks duplicates before React re-renders.
  const request = useRef<AbortController | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  const previousStage = useRef(screen.stage)

  useEffect(() => {
    const stableStage: StableStage =
      screen.stage === 'loading' || screen.stage === 'error'
        ? screen.job === 'debate' && ideas
          ? 'gifts'
          : 'letter'
        : screen.stage
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ stage: stableStage, letter, profile, ideas, outcome }),
      )
    } catch {
      // Ignore storage quota / privacy mode errors.
    }
  }, [screen, letter, profile, ideas, outcome])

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

  function go(stage: StableStage) {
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
  const startLetter = (prefill?: Partial<LetterValues>) => {
    if (prefill) setLetter({ ...emptyLetter, ...prefill })
    go('letter')
  }
  const restart = () => {
    setLetter(emptyLetter)
    setProfile(undefined)
    setIdeas(undefined)
    setOutcome(undefined)
    edit()
  }
  const gifts = ideas ? toGifts(ideas.gifts) : []
  const note =
    ideas?.source === 'mock'
      ? 'Sample output for demonstration. Switch AI_MODE=live with a GEMINI_API_KEY to personalize for your letter.'
      : (ideas?.gifts.feasibility_note ??
        'Prices are heuristic estimates—always confirm live pricing before purchasing.')

  return (
    <Layout
      mainRef={mainRef}
      stage={screen.stage}
      onHome={() => go('landing')}
      onStart={() => startLetter()}
    >
      {screen.stage === 'landing' && <Landing onStart={startLetter} />}
      {screen.stage === 'letter' && (
        <LetterForm
          values={letter}
          onChange={setLetter}
          onSubmit={fetchGifts}
          onBack={() => go('landing')}
        />
      )}
      {screen.stage === 'loading' && (
        <Loading
          what={screen.job}
          onCancel={() => go(screen.job === 'debate' ? 'gifts' : 'letter')}
        />
      )}
      {screen.stage === 'error' && (
        <ErrorNotice
          key={`${screen.job}-${screen.failure.message}-${screen.failure.retryAfterSeconds ?? 0}`}
          message={screen.failure.message}
          retryAfterSeconds={screen.failure.retryAfterSeconds}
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
      {screen.stage === 'gifts' && profile && ideas && (
        <GiftList
          gifts={gifts}
          profile={profile}
          note={note}
          source={ideas.source}
          feasibility={ideas.gifts.feasibility_status}
          analysis={ideas.gifts.profile_analysis}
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
