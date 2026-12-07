// Safe to expose in client-side code: this is the publishable/anon key,
// meant to be public and protected by Row Level Security on the database.
export const SUPABASE_URL = 'https://qsgkxvarnolcufawpcvh.supabase.co'
export const SUPABASE_ANON_KEY =
  'sb_publishable_MxSjKbGQJZplj35eya57tA_snycn4mU'

// Where password-reset emails link back to. Always the web app, even when
// "Forgot password" is tapped from inside the native iOS shell — there's no
// deep-link handling back into the native app (removed along with magic
// links), so the reset step always happens in the browser.
export const PUBLIC_APP_URL = 'https://simonbu31.github.io/fitDad/'

// RevenueCat — public iOS SDK key (starts with "appl_"). Like the Supabase
// anon key above it is meant to ship inside the app. Empty until the
// RevenueCat project is set up; the paywall then shows a "not available"
// message instead of crashing.
export const REVENUECAT_IOS_API_KEY: string = 'appl_zWmtzcgsmdHGFwWhTCywqzJobiu'
// The entitlement that unlocks the app (RevenueCat → Product catalog →
// Entitlements). Both the monthly subscription and lifetime grant it.
export const ENTITLEMENT_ID = 'premium'

// Required on the paywall by App Store guideline 3.1.2.
export const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
export const PRIVACY_URL = 'https://simonbu31.github.io/fitDad/privacy.html'
export const APP_STORE_URL = 'https://apps.apple.com/app/id6808625590'
