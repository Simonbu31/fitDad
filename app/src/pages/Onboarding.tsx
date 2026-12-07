import { useEffect, useState, type ReactNode } from 'react'
import Stepper from '../components/Stepper'
import {
  BODY_TYPES,
  EXPERIENCE,
  GOALS,
  OBSTACLES,
  OBSTACLE_ANSWER,
  TARGET_BODY_TYPES,
  WHYS,
  WHY_PHRASES,
  buildPlan,
  type BodyType,
  type Experience,
  type Goal,
  type Obstacle,
  type OnboardingAnswers,
  type Why,
} from '../lib/onboarding'

type OnboardingProps = {
  onComplete: (answers: OnboardingAnswers) => void
  onSignIn: () => void
}

const STEPS = ['welcome', 'goal', 'why', 'body', 'bodyType', 'target', 'experience', 'obstacle', 'building', 'plan'] as const
type Step = (typeof STEPS)[number]
// Steps that count towards the progress bar (the question screens).
const QUESTION_STEPS: Step[] = ['goal', 'why', 'body', 'bodyType', 'target', 'experience', 'obstacle']

export default function Onboarding({ onComplete, onSignIn }: OnboardingProps) {
  const [step, setStep] = useState<Step>('welcome')
  const [goal, setGoal] = useState<Goal | null>(null)
  const [whys, setWhys] = useState<Why[]>([])
  const [age, setAge] = useState(38)
  const [heightCm, setHeightCm] = useState(180)
  const [weightKg, setWeightKg] = useState(88)
  const [bodyType, setBodyType] = useState<BodyType | null>(null)
  const [targetBodyType, setTargetBodyType] = useState<BodyType | null>(null)
  const [experience, setExperience] = useState<Experience | null>(null)
  const [obstacle, setObstacle] = useState<Obstacle | null>(null)

  const index = STEPS.indexOf(step)
  const next = () => setStep(STEPS[index + 1])
  const back = () => setStep(STEPS[index - 1])

  // Single-choice questions advance on tap, after a beat so the selection
  // is visible.
  function choose<T>(set: (v: T) => void, value: T) {
    set(value)
    setTimeout(next, 220)
  }

  function finish() {
    onComplete({
      goal: goal!,
      whys,
      age,
      heightCm,
      weightKg,
      bodyType: bodyType!,
      targetBodyType: targetBodyType!,
      experience: experience!,
      obstacle: obstacle!,
      completedAt: new Date().toISOString(),
    })
  }

  if (step === 'welcome') {
    return (
      <Screen>
        <div className="flex-1 flex flex-col justify-center text-center gap-5">
          <h1 className="text-4xl font-bold tracking-tight">Fit Dad</h1>
          <p className="text-2xl font-semibold leading-snug">
            Become the strongest version of yourself. For you and for your kids.
          </p>
          <p className="text-neutral-500 dark:text-neutral-400">
            Answer a few questions and get a strength plan that fits a dad's life.
          </p>
        </div>
        <PrimaryButton onClick={next}>Get started</PrimaryButton>
        <button onClick={onSignIn} className="text-sm text-neutral-400 mt-4 py-2">
          I already have an account
        </button>
      </Screen>
    )
  }

  if (step === 'building') return <Building onDone={next} />

  if (step === 'plan') {
    const plan = buildPlan({ goal: goal!, heightCm, weightKg, experience: experience! })
    const goalLabel = GOALS.find((g) => g.id === goal)!.label
    const whyLabels = WHYS.filter((w) => whys.includes(w.id)).map((w) => WHY_PHRASES[w.id])
    return (
      <Screen>
        <div className="flex-1 flex flex-col gap-5 pt-4">
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
            Your personal plan is ready
          </p>
          <h1 className="text-3xl font-bold leading-tight">{plan.headline}</h1>

          <div className="grid grid-cols-3 gap-3">
            <Stat value={`${plan.sessionsPerWeek}×`} label="per week" />
            <Stat value={`${plan.minutesPerSession}`} label="min / session" />
            <Stat value={`${plan.weeks}`} label="weeks" />
          </div>

          <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col gap-3 text-sm">
            <Row label="Goal" value={goalLabel} />
            <Row label="Today" value={`${weightKg} kg · BMI ${plan.bmi.toFixed(1)}`} />
            {plan.targetWeightKg !== null && plan.targetWeightKg < weightKg && (
              <Row label="In 12 weeks" value={`≈ ${plan.targetWeightKg} kg`} highlight />
            )}
            <Row label="Strength" value={`up to +${plan.strengthGainPct}% on the main lifts`} highlight />
          </div>

          {whyLabels.length > 0 && (
            <p className="text-neutral-600 dark:text-neutral-300">
              You told us you want to {whyLabels.join(' and ')}. This plan is built to get you there.
            </p>
          )}
          {obstacle && (
            <p className="text-neutral-600 dark:text-neutral-300">
              <span className="font-semibold">Your biggest obstacle:</span> {OBSTACLE_ANSWER[obstacle]}
            </p>
          )}
          <p className="text-xs text-neutral-400">
            Estimates based on typical results for beginners following the plan consistently.
          </p>
        </div>
        <PrimaryButton onClick={finish}>Start my plan</PrimaryButton>
      </Screen>
    )
  }

  const questionIndex = QUESTION_STEPS.indexOf(step)

  return (
    <Screen>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={back} className="text-neutral-400 text-2xl leading-none px-1" aria-label="Back">
          ‹
        </button>
        <div className="flex-1 h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${((questionIndex + 1) / QUESTION_STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {step === 'goal' && (
        <Question title="What's your main goal?">
          {GOALS.map((g) => (
            <Option key={g.id} selected={goal === g.id} onClick={() => choose(setGoal, g.id)}>
              <span className="text-2xl">{g.emoji}</span> {g.label}
            </Option>
          ))}
        </Question>
      )}

      {step === 'why' && (
        <>
          <Question title="Why does this matter to you?" subtitle="Pick everything that's true.">
            {WHYS.map((w) => (
              <Option
                key={w.id}
                selected={whys.includes(w.id)}
                onClick={() => setWhys((cur) => (cur.includes(w.id) ? cur.filter((x) => x !== w.id) : [...cur, w.id]))}
              >
                <span className="text-2xl">{w.emoji}</span> {w.label}
              </Option>
            ))}
          </Question>
          <PrimaryButton onClick={next} disabled={whys.length === 0}>
            Continue
          </PrimaryButton>
        </>
      )}

      {step === 'body' && (
        <>
          <Question title="Where are you starting from?" subtitle="We use this to set realistic targets.">
            <div className="flex flex-col gap-6 py-2">
              <Stepper label="Age" value={age} step={1} min={16} unit="years" onChange={setAge} />
              <Stepper label="Height" value={heightCm} step={1} min={120} unit="cm" onChange={setHeightCm} />
              <Stepper label="Weight" value={weightKg} step={1} min={40} unit="kg" onChange={setWeightKg} />
            </div>
          </Question>
          <PrimaryButton onClick={next}>Continue</PrimaryButton>
        </>
      )}

      {step === 'bodyType' && (
        <Question title="How would you describe your body today?">
          {BODY_TYPES.map((b) => (
            <Option key={b.id} selected={bodyType === b.id} onClick={() => choose(setBodyType, b.id)}>
              <span className="flex flex-col">
                <span>{b.label}</span>
                <span className="text-sm font-normal text-neutral-500 dark:text-neutral-400">{b.detail}</span>
              </span>
            </Option>
          ))}
        </Question>
      )}

      {step === 'target' && (
        <Question title="And where do you want to be?">
          {TARGET_BODY_TYPES.map((b) => (
            <Option key={b.id} selected={targetBodyType === b.id} onClick={() => choose(setTargetBodyType, b.id)}>
              <span className="flex flex-col">
                <span>{b.label}</span>
                <span className="text-sm font-normal text-neutral-500 dark:text-neutral-400">{b.detail}</span>
              </span>
            </Option>
          ))}
        </Question>
      )}

      {step === 'experience' && (
        <Question title="How much have you trained before?">
          {EXPERIENCE.map((e) => (
            <Option key={e.id} selected={experience === e.id} onClick={() => choose(setExperience, e.id)}>
              {e.label}
            </Option>
          ))}
        </Question>
      )}

      {step === 'obstacle' && (
        <Question title="What has stopped you so far?">
          {OBSTACLES.map((o) => (
            <Option key={o.id} selected={obstacle === o.id} onClick={() => choose(setObstacle, o.id)}>
              <span className="text-2xl">{o.emoji}</span> {o.label}
            </Option>
          ))}
        </Question>
      )}
    </Screen>
  )
}

const BUILD_LINES = ['Analysing your answers…', 'Matching exercises to your level…', 'Setting your targets…']

function Building({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const line = Math.min(BUILD_LINES.length - 1, Math.floor(pct / 34))

  useEffect(() => {
    const tick = setInterval(() => setPct((p) => Math.min(100, p + 2)), 60)
    return () => clearInterval(tick)
  }, [])

  useEffect(() => {
    if (pct >= 100) {
      const t = setTimeout(onDone, 400)
      return () => clearTimeout(t)
    }
  }, [pct, onDone])

  return (
    <Screen>
      <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center">
        <div className="text-6xl font-bold tabular-nums">{pct}%</div>
        <div className="w-full h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-lg text-neutral-500 dark:text-neutral-400">{BUILD_LINES[line]}</p>
      </div>
    </Screen>
  )
}

function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <div className="min-h-dvh max-w-md mx-auto px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col">
        {children}
      </div>
    </div>
  )
}

function Question({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex-1 flex flex-col gap-3">
      <h1 className="text-2xl font-bold leading-tight">{title}</h1>
      {subtitle && <p className="text-neutral-500 dark:text-neutral-400 -mt-1">{subtitle}</p>}
      <div className="flex flex-col gap-3 mt-3">{children}</div>
    </div>
  )
}

function Option({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left flex items-center gap-3 px-4 py-4 rounded-2xl border-2 text-lg font-semibold transition active:scale-[0.99] ${
        selected
          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50'
          : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900'
      }`}
    >
      {children}
    </button>
  )
}

function PrimaryButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full py-4 rounded-2xl bg-blue-600 text-white text-lg font-bold shadow-lg shadow-blue-600/20 disabled:opacity-40 active:scale-[0.98] transition"
    >
      {children}
    </button>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 py-3 text-center">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-neutral-500 dark:text-neutral-400">{label}</div>
    </div>
  )
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className={`font-semibold text-right ${highlight ? 'text-green-600 dark:text-green-400' : ''}`}>{value}</span>
    </div>
  )
}
