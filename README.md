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
