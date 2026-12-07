import { useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { isGrandfathered, saveOnboardingAnswers } from '../lib/access'
import { clearAnswers, loadAnswers, storeAnswers, type OnboardingAnswers } from '../lib/onboarding'
import { getCustomerInfo, hasEntitlement, logInPurchases, logOutPurchases, purchasesSupported } from '../lib/purchases'
import Login from '../pages/Login'
import Onboarding from '../pages/Onboarding'
import Paywall from '../pages/Paywall'
import ResetPassword from '../pages/ResetPassword'

type AuthGateProps = {
  children: (session: Session) => ReactNode
}

// Who sees what:
//
// Signed out (new user):  Onboarding → Paywall → "Create account"
//                         ("I already have an account" → Sign in)
// Signed in:              app if grandfathered (signed up before the paywall)
//                         or has the RevenueCat entitlement, otherwise Paywall.
//
// A purchase made before the account exists belongs to RevenueCat's
// anonymous user and is carried over by logInPurchases() at sign-up.
export default function AuthGate({ children }: AuthGateProps) {
  // undefined = still checking, null = signed out, Session = signed in
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  // Clicking a password-reset email link lands back here with a valid
  // session (Supabase signs the user in as part of the recovery flow), but
  // they still need to pick a new password before going any further — so
  // this is tracked separately from `session` and takes priority below.
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (event === 'SIGNED_OUT') logOutPurchases().catch(() => {})
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (session === undefined) return <Loading />
  if (recovery) return <ResetPassword onDone={() => setRecovery(false)} />
  if (session === null) return <SignedOutFlow />
  return <AccessCheck key={session.user.id} session={session} render={children} />
}

function SignedOutFlow() {
  const [answers, setAnswers] = useState<OnboardingAnswers | null>(() => loadAnswers())
  const [signingIn, setSigningIn] = useState(false)
  // Did this device already buy (anonymously, before creating the account)?
  const [paid, setPaid] = useState<boolean | null>(purchasesSupported ? null : false)

  useEffect(() => {
    if (!answers || !purchasesSupported) return
    getCustomerInfo()
      .then((info) => setPaid(hasEntitlement(info)))
      .catch(() => setPaid(false))
  }, [answers])

  if (signingIn) return <Login initialMode="signin" onBack={() => setSigningIn(false)} />

  if (!answers) {
    return (
      <Onboarding
        onComplete={(a) => {
          storeAnswers(a)
          setAnswers(a)
        }}
        onSignIn={() => setSigningIn(true)}
      />
    )
  }

  if (paid === null) return <Loading />

  if (!paid) {
    return (
      <Paywall
        answers={answers}
        onUnlocked={() => setPaid(true)}
        secondaryAction={{ label: 'Sign in', onClick: () => setSigningIn(true) }}
      />
    )
  }

  return <Login initialMode="signup" signupSubtitle="You're in! Create your account to save your plan." />
}

function AccessCheck({ session, render }: { session: Session; render: (session: Session) => ReactNode }) {
  const userId = session.user.id
  const [allowed, setAllowed] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false

    // Answers from an onboarding done before sign-up: save them to the
    // profile now that there is an account.
    const pending = loadAnswers()
    if (pending) {
      saveOnboardingAnswers(userId, pending)
        .then(clearAnswers)
        .catch(() => {})
    }

    Promise.all([isGrandfathered(userId), logInPurchases(userId).catch(() => null)]).then(([free, info]) => {
      if (!cancelled) setAllowed(free || hasEntitlement(info))
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  if (allowed === null) return <Loading />
  if (allowed) return <>{render(session)}</>

  return (
    <Paywall
      answers={loadAnswers()}
      onUnlocked={() => setAllowed(true)}
      secondaryAction={{ label: 'Sign out', onClick: () => supabase.auth.signOut() }}
    />
  )
}

function Loading() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 text-neutral-400">
      Loading…
    </div>
  )
}
