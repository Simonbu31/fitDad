# Fit Dad 💪

A super simple workout tracker built for one person: your dad, start his
3-month strength training plan right now.

**Live app:** https://simonbu31.github.io/fitDad/

## What it does

- **Start Workout** → walks through the plan's exercises one at a time
  (6 from the plan + Bicep Curls and Leg Raises as finishers), with a quick
  warm-up checklist first. Choose Straight Sets or Superset mode.
- Log each set with big +/- steppers (weight in kg, reps) — pre-filled with
  what you lifted last time.
- Built-in rest timer (3 min for the big lifts, 90 sec for the rest) with a
  sound + vibration when it's done.
- Automatic personal-record detection — a set only counts as a PR if you've
  logged that exercise before, so your very first session doesn't trigger a
  false PR. Hitting one shows a confetti celebration and pings a phone
  notification.
- **Progress** page: current streak, a training-day calendar, PR list, and a
  weight-over-time chart for every exercise.
- Workout data is saved to the cloud (Supabase) so it survives across
  devices and browser resets.

## Stack

- React + TypeScript + Vite, Tailwind CSS
- Supabase (Postgres) for storage, no login — a single shared dataset since
  this is a single-user app
- [ntfy.sh](https://ntfy.sh) for push notifications, called directly from
  the browser
- Deployed to GitHub Pages

## Local development

```bash
cd app
npm install
npm run dev
```

## Deploying

```bash
cd app
npm run deploy
```

This builds the app and pushes `dist/` to the `gh-pages` branch, which
GitHub Pages serves from.

### iOS build — read before every archive

```bash
cd app
npm run ios        # build:ios → cap sync → verify:ios → opens Xcode
```

> ⚠️ **Never run `npm run build` + `npx cap sync` for iOS.** `npm run build`
> is the *web* build: it prefixes every asset with `/fitDad/` (the GitHub
> Pages path). Inside the native app that path doesn't exist, the app can't
> load its own JavaScript, and it opens to a **completely white screen**.
> That's exactly how 1.2.1 (6) shipped broken (see history below).
> `npm run ios` / `npm run sync:ios` always use `build:ios` and end with
> `verify:ios`, which fails loudly if `/fitDad/` paths ended up in the iOS
> bundle.

Before uploading a build:
1. `npm run sync:ios` passes (the ✔ line from `verify:ios`).
2. Run the app once in the Simulator from Xcode and check that the login
   screen actually appears, **even for a "metadata-only" release**. Every
   upload ships whatever is in `ios/App/App/public` at that moment.
3. Bump `CURRENT_PROJECT_VERSION`, and `MARKETING_VERSION` too if the
   current version has already been released.

## The plan

`Papas Drei Monate Transformation.pdf` is the original training plan this
app is built around: 2 sessions/week, 6 exercises, same workout both days.

## Backlog / known issues

Not urgent at current user counts, but worth revisiting as the app picks up
more users beyond just family:

- **Sign-up is fully open** — anyone with the app link can create an
  account, no invite/approval step. Fine for friends-and-family growth;
  consider gating this if the app is ever shared more broadly.
- **No email verification on sign-up** — deliberately disabled to avoid
  Supabase's mailer rate limits (see the auth history below). Means if
  someone typos their email at sign-up, "Forgot password" can't reach them
  since Supabase never confirmed they own that address.

## App Store submission history

- **2026-09-04** — Submitted build 1.0 (2) for App Review.
- **2026-09-09** — Rejected under **Guideline 5.2.5 (Legal — Intellectual
  Property)**: the app icon was a direct render of Apple's own Color Emoji
  artwork (💪), which is copyrighted and confusingly similar to an Apple
  product. Apple's exact wording: "Imagery that is similar to Apple Emoji in
  one of the app icons."
- **2026-09-18** — Fix applied and resubmitted as build 1.0 (3):
  - Replaced the app icon (`AppIcon.appiconset`, `icon-192.png`,
    `icon-512.png`, `apple-touch-icon.png`) with original artwork — no
    Apple emoji imagery, full-bleed 1024×1024 with no baked-in corner
    rounding or alpha channel (iOS applies its own mask).
  - Dropped the same 💪 emoji from the in-app "Fit Dad" wordmark on the
    Home and Login screens, since it was used logo-style there too.
    Left ordinary mid-sentence emoji use (e.g. "nice work! 💪") alone —
    that's normal copy, not a logo/icon element.
  - Bumped `CURRENT_PROJECT_VERSION` to 3 in the Xcode project (Apple
    requires a higher build number than the last reviewed one).
  - Re-attached the new build in App Store Connect, answered the export
    compliance question (standard HTTPS encryption, no French-specific
    declaration needed), and resubmitted for review with a note pointing
    the reviewer at the 5.2.5 fix.
- **2026-11-09** — Prepped a build for submission: rest timer now survives a
  locked screen (anchors the countdown to a wall-clock end time, adds a
  Screen Wake Lock, and schedules a delayed ntfy push as a fallback for when
  the screen is manually locked) and always rings exactly once. Initially
  bumped only `CURRENT_PROJECT_VERSION` to 5, keeping `MARKETING_VERSION` at
  1.1 — Xcode's distribution step then rejected the archive with "Invalid
  Pre-Release Train. The train version '1.1' is closed for new build
  submissions," revealing that 1.1 had already been approved and released at
  some point outside what's logged here. Bumped `MARKETING_VERSION` to 1.2
  (keeping build 5, which was never part of the closed 1.1 train) to fix it.
  Re-archived, uploaded build 1.2 (5), answered export compliance in App
  Store Connect (standard HTTPS encryption, not France-specific — same
  answer as the 1.0 (3) submission), attached the build to a new 1.2
  version, added release notes, and submitted for App Review.
- **2026-11-28** — Built and uploaded 1.2.1 (6), a keyword-only update with
  the same app code as 1.2. It carries the new App Store metadata from the
  Astro keyword research (gym log, rest timer, superset, rep/PR tracker),
  documented in `APP_STORE_LISTING.md`. `MARKETING_VERSION` is 1.2.1, so 1.3
  stays free for the Push/Pull/Legs update (now planned as build 7). The
  App Review password moved out of the repo into the git-ignored
  `REVIEW_CREDENTIALS.local.md`. The command-line upload
  (`xcodebuild -exportArchive`) failed with an "App Store Connect
  Credentials Error", so the build went up through the Xcode Organizer.
- **2026-11-29** — ⚠️ **Incident: 1.2.1 (6) opened to a white screen.** Right
  after the App Store update, the app showed only a blank white screen on
  launch. **Cause:** the iOS bundle for 1.2.1 was made with the web build
  (`npm run build`) instead of `npm run build:ios` before `cap sync`. Its
  `index.html` loaded `/fitDad/assets/index-….js`, which only exists on
  GitHub Pages, so the native app never loaded its JavaScript. **Why it got
  through:**
  - Nothing checked the bundle.
  - The release was "keyword-only", so nobody launched it before upload.
  - The in-app crash screen only caught JS errors, not a missing script
    file, so even that stayed silent.
  - App Review apparently didn't catch it either.

  **Fix:** 1.2.2 (7), built from the 1.2.1 code (no PostHog yet) with
  `build:ios`, and verified in the Simulator. **Safeguards added:**
  - `verify:ios` fails the build on `/fitDad/` paths.
  - `npm run ios` / `sync:ios` always run the correct build plus that check.
  - The crash screen now also reports assets that fail to load.
  - The "iOS build" checklist above.

  Push/Pull/Legs moves to 1.3 (8). Until 1.2.2 is live, the web app works
  as a stand-in with the same login.
- **2026-11-29** — Uploaded 1.2.2 (7) through the Xcode Organizer. The CLI
  `-exportArchive` upload failed again with "App Store Connect Credentials
  Error". Export compliance is now answered as **"None of the algorithms
  mentioned above"**: the app only uses the HTTPS that iOS itself provides,
  which is exempt. Earlier builds answered "standard algorithms" + "not
  distributed in France", but the app *is* available in France, so that
  answer was inaccurate. Release notes were set for en-US, de-DE and en-GB,
  and the stale 5.2.5 paragraph in the review notes was replaced. Submitted
  for App Review with automatic release, no expedited review requested.
- **2026-12-07** — Paywall + onboarding (branch `feature/paywall-onboarding`)
  built as **1.2.3 (8)** and uploaded through the Xcode Organizer (CLI upload
  still fails with the credentials error). Push/Pull/Legs therefore needs
  build 9 or later. Set up for it: App Store Connect subscription group
  "Fit Dad Premium" with `com.simonburkhardt.fitdad.premium.monthly`
  (€4.99/month, 1 week free) and non-consumable
  `com.simonburkhardt.fitdad.premium.lifetime` (€49.99); RevenueCat project
  "Fit Dad" with entitlement `premium` and offering `default`
  (Monthly + Lifetime); Supabase table `grandfathered_users` (existing users,
  minus the review account, keep the app free). Export compliance: "None of
  the algorithms mentioned above". Build 8 goes to the internal TestFlight
  group "Team" only. Still open before release: review screenshots for both
  products, App Privacy label + privacy policy (onboarding now asks age,
  height, weight), re-run the grandfather insert.
