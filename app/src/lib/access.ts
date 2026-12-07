import { supabase } from './supabase'
import type { OnboardingAnswers } from './onboarding'

/**
 * True for accounts created before the paywall launched — they keep Fit Dad
 * free. Rows live in `grandfathered_users`, which clients can read but never
 * write (see supabase/migrations/20261205_paywall_grandfather_onboarding.sql).
 * Any error (offline, table missing) counts as "not grandfathered", so the
 * worst case is a paywall with a working Restore button, never free access.
 */
export async function isGrandfathered(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('grandfathered_users' as never)
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  return !error && !!data
}

export async function saveOnboardingAnswers(userId: string, answers: OnboardingAnswers): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, onboarding: answers } as never, { onConflict: 'id' })
  if (error) throw error
}
