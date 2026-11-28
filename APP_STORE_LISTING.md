# App Store Connect — listing draft

Paste these into the corresponding fields when setting up the app record.

## App name, subtitle & keywords (ASO update 2026-11-27)

Based on Astro keyword research (popularity / difficulty in brackets).
Keywords only target features the app really has: gym log, rest timer,
superset mode, rep/set logging, PR detection, progress charts. No words
are repeated across title, subtitle and keyword field — Apple combines
them automatically (e.g. "gym" + "timer" → "gym timer").

### English (U.S.) — US store
- **App name (30 max):** `FitDad: Gym Log & Rest Timer` (28)
- **Subtitle (30 max):** `Superset, Rep & PR Tracker` (26)
- **Keywords (100 max):**
  `dad,set,progress,lift,workout,journal,bench,press,beginner,strength,weights,plan,father,muscle` (94)

Main targets: superset (31/7), rest timer (21/13), bench press (19/19),
pr tracker (9/9), set tracker (20/36), rep tracker (27/40),
progress tracker (32/41), lift tracker (24/41), gym log (39/44),
workout journal (31/48), dad (37/39).

### German — DE store
- **App name (30 max):** `FitDad: Gym Log & Pausentimer` (29)
- **Subtitle (30 max):** `Trainingstagebuch & Superset` (28)
- **Keywords (100 max):**
  `tagebuch,timer,tracker,krafttraining,anfänger,papa,vater,fitnessstudio,trainingsplan,rekord` (91)

Main targets: superset (24/21), gym log (35/47), gym timer (27/50),
trainingstagebuch (40/56), gym tagebuch (25/56), papa (37/39).

### English (U.K.) — also indexed by the DE store
Use the same name, subtitle and keywords as English (U.S.). This adds
extra German-store coverage for e.g. strength training (24/57) and
gym workout (38/63) without using up the German fields.

### Previous values (for reference)
- App name: `FitDad: become a fit dad now!`
- Subtitle: `Simple workout tracker`
- Keywords: `workout,gym,strength,training,tracker,fitness,exercise,reps,sets,progress`

## Category
Primary: Health & Fitness

## Description

Fit Dad is the simplest way to track a strength training plan — built for
someone just starting out at the gym, not a power user.

- Start a workout and follow along, one exercise at a time
- Log weight and reps with big, easy-to-tap steppers
- Built-in rest timer between sets, with a sound when it's done
- Optional Superset mode for a faster, more intense session
- See your streak, personal records, and progress charts for every exercise
- Get a push notification of your own when you finish a workout or hit a PR

No clutter, no ads, no subscriptions — just a clean way to see yourself get
stronger week over week.

## Support URL
https://github.com/Simonbu31/fitDad/issues

## Marketing URL (optional)
https://simonbu31.github.io/fitDad/

## Privacy Policy URL
https://simonbu31.github.io/fitDad/privacy.html

## Copyright
2026 Simon Burkhardt

## Age Rating questionnaire
Answer "None" / "No" to everything — no objectionable content, no
user-generated content shared with others, no gambling, etc. This app
should land at 4+.

## App Privacy ("nutrition label") — Data Types Collected

| Data type | Collected? | Linked to identity? | Used for tracking? | Purpose |
|---|---|---|---|---|
| Email Address | Yes | Yes | No | App Functionality (account/sign-in) |
| Other User Content (workout logs: exercise, weight, reps, dates) | Yes | Yes | No | App Functionality |

Everything else (Contacts, Location, Financial Info, Health & Fitness data
via HealthKit, Identifiers, Usage Data, Diagnostics, etc.) → **Not Collected**.

No data is used for tracking (per Apple's definition — no cross-app/cross-site
tracking, no data broker sharing, no third-party advertising).

## App Review — Review Notes

```
Sign-in uses a plain email + password account. Please use this test
account:

Email: burkhardt.simon+applereview@gmx.de
Password: (see REVIEW_CREDENTIALS.local.md — local only, git-ignored)

This account starts with no data. Feel free to tap "Start Workout" to try
the full flow: warm-up checklist → log a few sets → rest timer → finish
workout → view progress.

The app also supports account deletion in-app (Settings → Delete account).
```

## Version notes (What's New — first submission)
Initial release.

## Screenshots needed
Capture from Simulator (iPhone 15 Pro or similar, 6.7"/6.9" display
required size) at minimum:
1. Home screen (Start Workout button, streak)
2. Active workout screen mid-set (Stepper + Log Set)
3. Rest timer overlay
4. Progress screen (streak calendar + charts)
5. PR celebration screen (optional but eye-catching)

Use `xcrun simctl io <device> screenshot <path>.png` on the booted
simulator, same approach used during development.
