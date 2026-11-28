import posthog from 'posthog-js'
import { Capacitor } from '@capacitor/core'
import { POSTHOG_KEY, POSTHOG_HOST } from './config'

// Anonymous usage stats only: app opens plus a few core events.
// No autocapture, no session replay. Does nothing while POSTHOG_KEY is empty.
let started = false

export function initAnalytics() {
  if (started || !POSTHOG_KEY) return
  started = true
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: 'identified_only',
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    loaded: (ph) => {
      ph.register({ app: 'fitdad', platform: Capacitor.isNativePlatform() ? 'ios' : 'web' })
      ph.capture('app_opened')
    },
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') track('app_opened')
  })
}

export function track(event: string, props?: Record<string, unknown>) {
  if (started) posthog.capture(event, props)
}
