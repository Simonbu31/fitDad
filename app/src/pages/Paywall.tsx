import { useEffect, useState } from 'react'
import { APP_STORE_URL, PRIVACY_URL, TERMS_URL } from '../lib/config'
import { GOALS, buildPlan, type OnboardingAnswers } from '../lib/onboarding'
import {
  getPackages,
  hasEntitlement,
  isNativeApp,
  purchase,
  purchasesSupported,
  restore,
  type PurchasesPackage,
} from '../lib/purchases'

type PaywallProps = {
  answers: OnboardingAnswers | null
  /** Called once the user has the entitlement (bought or restored). */
  onUnlocked: () => void
  /** Shown as a small link: "Sign in" before an account exists, "Sign out" after. */
  secondaryAction: { label: string; onClick: () => void }
}

const FEATURES = [
  'Your 12-week strength plan, set by set',
  'Rest timer that keeps running when the phone locks',
  'Automatic personal records and progress charts',
  'Streaks that keep you consistent',
]

export default function Paywall({ answers, onUnlocked, secondaryAction }: PaywallProps) {
  const [packages, setPackages] = useState<{ monthly?: PurchasesPackage; lifetime?: PurchasesPackage } | null>(null)
  const [selected, setSelected] = useState<'monthly' | 'lifetime'>('monthly')
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [restoreEmpty, setRestoreEmpty] = useState(false)

  function load() {
    setLoadFailed(false)
    getPackages()
      .then(setPackages)
      .catch(() => setLoadFailed(true))
  }

  useEffect(() => {
    if (purchasesSupported) load()
  }, [])

  const plan = answers ? buildPlan(answers) : null
  const goalLabel = answers ? GOALS.find((g) => g.id === answers.goal)?.label : null

  const monthly = packages?.monthly
  const lifetime = packages?.lifetime
  const trial = monthly?.product.introPrice
  const hasTrial = !!trial && trial.price === 0
  const chosen = selected === 'monthly' ? monthly : lifetime

  async function handleBuy() {
    if (!chosen) return
    setBusy('buy')
    setError(null)
    try {
      const info = await purchase(chosen)
      if (info && hasEntitlement(info)) onUnlocked()
    } catch {
      setError('The purchase did not go through. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  async function handleRestore() {
    setBusy('restore')
    setError(null)
    setRestoreEmpty(false)
    try {
      const info = await restore()
      if (hasEntitlement(info)) onUnlocked()
      else setRestoreEmpty(true)
    } catch {
      setError("Couldn't restore purchases. Check your internet connection.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="min-h-dvh bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <div className="min-h-dvh max-w-md mx-auto px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col gap-5">
        <div className="pt-4">
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
            {plan ? 'Unlock your plan' : 'Fit Dad Premium'}
          </p>
          <h1 className="text-3xl font-bold leading-tight mt-1">
            {plan ? plan.headline : 'Get stronger, one workout at a time'}
          </h1>
          {goalLabel && <p className="text-neutral-500 dark:text-neutral-400 mt-2">Goal: {goalLabel}</p>}
        </div>

        <ul className="flex flex-col gap-2.5">
          {FEATURES.map((f) => (
            <li key={f} className="flex gap-3 items-start">
              <span className="text-green-600 dark:text-green-400 font-bold">✓</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>

        {!isNativeApp ? (
          <WebNotice />
        ) : !purchasesSupported || loadFailed ? (
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 text-center flex flex-col gap-3">
            <p className="text-neutral-500 dark:text-neutral-400">Couldn't load the offers.</p>
            <button onClick={load} className="text-blue-600 dark:text-blue-400 font-semibold">
              Try again
            </button>
          </div>
        ) : !packages ? (
          <p className="text-center text-neutral-400 py-8">Loading offers…</p>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              {monthly && (
                <PlanOption
                  selected={selected === 'monthly'}
                  onClick={() => setSelected('monthly')}
                  title={hasTrial ? '7 days free' : 'Monthly'}
                  detail={hasTrial ? `then ${monthly.product.priceString} / month` : `${monthly.product.priceString} / month`}
                  badge={hasTrial ? 'Try free' : undefined}
                />
              )}
              {lifetime && (
                <PlanOption
                  selected={selected === 'lifetime'}
                  onClick={() => setSelected('lifetime')}
                  title="Lifetime"
                  detail={`${lifetime.product.priceString} once, yours forever`}
                  badge="Best value"
                />
              )}
              {!monthly && !lifetime && (
                <p className="text-center text-neutral-400">No offers available right now.</p>
              )}
            </div>

            <button
              onClick={handleBuy}
              disabled={!chosen || busy !== null}
              className="w-full py-4 rounded-2xl bg-blue-600 text-white text-lg font-bold shadow-lg shadow-blue-600/20 disabled:opacity-50 active:scale-[0.98] transition"
            >
              {busy === 'buy'
                ? 'Please wait…'
                : selected === 'monthly' && hasTrial
                  ? 'Start my free week'
                  : selected === 'lifetime'
                    ? 'Unlock for life'
                    : 'Subscribe'}
            </button>

            <p className="text-xs text-neutral-400 text-center leading-relaxed">
              {selected === 'monthly' ? (
                <>
                  {hasTrial && `Free for 7 days, then ${monthly?.product.priceString} per month. `}
                  Payment is charged to your Apple ID{hasTrial ? ' when the free trial ends' : ''}. The subscription
                  renews automatically unless cancelled at least 24 hours before the end of the current period. Manage
                  or cancel it anytime in your App Store account settings.
                </>
              ) : (
                <>One-time payment charged to your Apple ID. No subscription.</>
              )}
            </p>
          </>
        )}

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
        {restoreEmpty && (
          <p className="text-sm text-neutral-500 text-center">No previous purchase found for this Apple ID.</p>
        )}

        <div className="mt-auto flex flex-col items-center gap-3 text-sm text-neutral-400">
          <div className="flex gap-5">
            {purchasesSupported && (
              <button onClick={handleRestore} disabled={busy !== null}>
                {busy === 'restore' ? 'Restoring…' : 'Restore purchases'}
              </button>
            )}
            <button onClick={secondaryAction.onClick}>{secondaryAction.label}</button>
          </div>
          <div className="flex gap-5 text-xs">
            <a href={TERMS_URL} target="_blank" rel="noreferrer">
              Terms of Use
            </a>
            <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

function PlanOption(props: { selected: boolean; onClick: () => void; title: string; detail: string; badge?: string }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className={`relative w-full text-left px-4 py-4 rounded-2xl border-2 transition ${
        props.selected
          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50'
          : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900'
      }`}
    >
      {props.badge && (
        <span className="absolute -top-2.5 right-4 text-xs font-bold bg-blue-600 text-white px-2.5 py-0.5 rounded-full">
          {props.badge}
        </span>
      )}
      <div className="text-lg font-bold">{props.title}</div>
      <div className="text-sm text-neutral-500 dark:text-neutral-400">{props.detail}</div>
    </button>
  )
}

// Purchases only exist in the iOS app, and the web build cannot see them, so
// web visitors without free (grandfathered) access are sent to the app.
function WebNotice() {
  return (
    <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-5 text-center flex flex-col gap-3">
      <p className="font-semibold">Fit Dad lives in the iPhone app.</p>
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        Start your free week there. Your plan is waiting for you.
      </p>
      <a
        href={APP_STORE_URL}
        className="w-full py-3 rounded-2xl bg-blue-600 text-white font-bold"
        target="_blank"
        rel="noreferrer"
      >
        Get the iPhone app
      </a>
    </div>
  )
}
