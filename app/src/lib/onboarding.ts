// Onboarding answers and the personal plan built from them.
//
// New users answer these before they have an account, so the answers live
// in localStorage until sign-up, then get saved to profiles.onboarding.

export type Goal = 'build_muscle' | 'lose_fat' | 'get_stronger' | 'more_energy'
export type Why = 'keep_up_with_kids' | 'role_model' | 'confidence' | 'long_healthy_life'
export type BodyType = 'slim' | 'average' | 'some_extra' | 'overweight'
export type Experience = 'never' | 'long_ago' | 'on_and_off' | 'regular'
export type Obstacle = 'no_time' | 'motivation' | 'dont_know_how' | 'tired'

export type OnboardingAnswers = {
  goal: Goal
  whys: Why[]
  age: number
  heightCm: number
  weightKg: number
  bodyType: BodyType
  targetBodyType: BodyType
  experience: Experience
  obstacle: Obstacle
  completedAt: string
}

export const GOALS: { id: Goal; emoji: string; label: string }[] = [
  { id: 'build_muscle', emoji: '💪', label: 'Build muscle' },
  { id: 'lose_fat', emoji: '🔥', label: 'Lose belly fat' },
  { id: 'get_stronger', emoji: '🏋️', label: 'Get stronger' },
  { id: 'more_energy', emoji: '⚡', label: 'More energy for the day' },
]

export const WHYS: { id: Why; emoji: string; label: string }[] = [
  { id: 'keep_up_with_kids', emoji: '🧒', label: 'Keep up with my kids' },
  { id: 'role_model', emoji: '🦸', label: 'Be a role model' },
  { id: 'confidence', emoji: '😎', label: 'Feel confident in my body again' },
  { id: 'long_healthy_life', emoji: '❤️', label: 'Be around and healthy for a long time' },
]

// The same reasons, phrased for "You told us you want to …".
export const WHY_PHRASES: Record<Why, string> = {
  keep_up_with_kids: 'keep up with your kids',
  role_model: 'be a role model',
  confidence: 'feel confident in your body again',
  long_healthy_life: 'be around and healthy for a long time',
}

export const BODY_TYPES: { id: BodyType; label: string; detail: string }[] = [
  { id: 'slim', label: 'Slim', detail: 'Little fat, little muscle' },
  { id: 'average', label: 'Average', detail: 'A bit soft around the middle' },
  { id: 'some_extra', label: 'Some extra weight', detail: 'Dad bod, belly is noticeable' },
  { id: 'overweight', label: 'Overweight', detail: 'Clearly more weight than I want' },
]

export const TARGET_BODY_TYPES: { id: BodyType; label: string; detail: string }[] = [
  { id: 'slim', label: 'Lean', detail: 'Visible abs, athletic' },
  { id: 'average', label: 'Fit', detail: 'Strong, flat belly' },
  { id: 'some_extra', label: 'Strong & solid', detail: 'Big and powerful' },
]

export const EXPERIENCE: { id: Experience; label: string }[] = [
  { id: 'never', label: "I've never really trained" },
  { id: 'long_ago', label: 'I used to, but it was years ago' },
  { id: 'on_and_off', label: 'On and off, never consistent' },
  { id: 'regular', label: 'I train regularly' },
]

export const OBSTACLES: { id: Obstacle; emoji: string; label: string }[] = [
  { id: 'no_time', emoji: '⏰', label: 'No time between work and family' },
  { id: 'motivation', emoji: '🛋️', label: 'I start, then lose motivation' },
  { id: 'dont_know_how', emoji: '🤷', label: "I don't know what to do at the gym" },
  { id: 'tired', emoji: '😴', label: "I'm always tired" },
]

export const OBSTACLE_ANSWER: Record<Obstacle, string> = {
  no_time: 'Just 2 sessions a week, about 45 minutes each. That fits even a busy dad week.',
  motivation: 'Streaks, personal records and progress charts keep you coming back.',
  dont_know_how: 'Every exercise, set and rep is planned for you. Just follow along.',
  tired: 'Strength training is one of the best ways to get your energy back.',
}

const DRAFT_KEY = 'fitdad.onboarding'

export function loadAnswers(): OnboardingAnswers | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw) as OnboardingAnswers) : null
  } catch {
    return null
  }
}

export function storeAnswers(answers: OnboardingAnswers): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(answers))
  } catch {
    // Private mode etc. — the flow still works, the answers just aren't kept.
  }
}

export function clearAnswers(): void {
  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    // ignore
  }
}

export type Plan = {
  bmi: number
  weeks: number
  sessionsPerWeek: number
  minutesPerSession: number
  /** Projected body weight after `weeks`, only for fat-loss goals. */
  targetWeightKg: number | null
  /** Rough expected strength gain on the main lifts, in percent. */
  strengthGainPct: number
  headline: string
}

// Deliberately conservative numbers: ~0.5 kg/week fat loss, capped at a
// healthy BMI; beginners gain strength fastest. These are motivating
// estimates, and the plan screen says so.
export function buildPlan(a: Pick<OnboardingAnswers, 'goal' | 'heightCm' | 'weightKg' | 'experience'>): Plan {
  const weeks = 12
  const h = a.heightCm / 100
  const bmi = a.weightKg / (h * h)

  let targetWeightKg: number | null = null
  if (a.goal === 'lose_fat') {
    const healthyFloor = 24 * h * h
    targetWeightKg = Math.round(Math.max(a.weightKg - 0.5 * weeks, Math.min(a.weightKg, healthyFloor)))
  }

  const strengthGainPct = { never: 50, long_ago: 40, on_and_off: 30, regular: 15 }[a.experience]

  const headline = {
    build_muscle: 'Visible muscle in 12 weeks',
    lose_fat: targetWeightKg && targetWeightKg < a.weightKg ? `${a.weightKg - targetWeightKg} kg lighter in 12 weeks` : 'A flatter belly in 12 weeks',
    get_stronger: `Up to ${strengthGainPct}% stronger in 12 weeks`,
    more_energy: 'More energy in 12 weeks',
  }[a.goal]

  return { bmi, weeks, sessionsPerWeek: 2, minutesPerSession: 45, targetWeightKg, strengthGainPct, headline }
}
