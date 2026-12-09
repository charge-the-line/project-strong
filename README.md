# Project Strong

Move freely. Get stronger. Go further.

A mobile-first, adaptive personal training and wellness app. Plain HTML, CSS and JavaScript modules.
No build step, no account, no server, no paid API. All data stays on the phone.

## Put it on Ashley's iPhone (same steps as Fizzle)

1. On github.com, create a new **public** repository named `project-strong`.
2. In GitHub Desktop: File > Clone Repository > `project-strong`.
3. Copy everything in this folder into the cloned folder (keep the `js` and `tests` folders as folders).
4. In GitHub Desktop: type a summary such as "First version", click **Commit to main**, then **Push origin**.
5. On github.com: the repository > Settings > Pages > Source: **Deploy from a branch** > Branch: **main**, folder **/ (root)** > Save.
6. Wait about a minute. The app is at `https://charge-the-line.github.io/project-strong/`.
7. On her iPhone, open that address in **Safari** > Share > **Add to Home Screen**. Open it from the Home Screen icon from then on.

Opening it from the Home Screen matters: that is what gives the app durable storage, full-screen layout and the option to allow notifications.

## Updating later

Change files, commit and push. In `sw.js`, bump `VERSION` (for example `ps-v2`) so phones pick up the new files.

## What works today (Phase 1, web)

- Onboarding, motivation profile and a one-question-at-a-time ability check that can be finished later
- Rule-based adaptive engine with a separate level for every skill (24 skill tracks, 91 exercises)
- Daily workout built from the weekly template, in 30, 15 and 5 minute versions, home or gym, outdoor or treadmill
- Guided workout: animated demo with start/end positions, sets, reps, load, rest and hold timers, run/walk interval timer, skip, replace, pause, feedback
- Feedback changes the next workout: reps, seconds, weight, level up, level down, holds, knee-friendly swaps
- Body maps: per-exercise muscles, today's map, coverage heat map, tightness and discomfort map, per-region detail
- Skill trees, baselines versus now, personal records, achievements, measurements, progress photos, run log
- Hydration, protein and simple nutrition, sleep and steps entry, Coke tracker with savings, supplements, lab results
- Weekly check-in and four-week reassessment
- Reminders while the app is open, plus a one-tap export of reminders to iPhone Calendar (those alert when the app is closed, including on Apple Watch)
- Apple Health **export-file** import (steps, sleep, weight, water, workouts), marked as imported
- Backup export and import, reset program, delete all data, offline use after first load

## What a web app cannot do (and the path to it)

| Wanted | Status | Path |
| --- | --- | --- |
| Live Apple Health sync | Not possible from a web app. Nothing in the app pretends otherwise. | Phase 2: wrap in a native iOS shell (Capacitor or React Native) with HealthKit. Needs an Apple Developer account ($99/yr) and a cloud Mac build, since there is no Mac here. `js/engine.js`, `js/lib.js` and the saved data format carry over unchanged. |
| Apple Watch app | Not possible from a web app. | Phase 3: watchOS companion once the native shell exists. |
| Notifications while closed | Web apps on iPhone need a push server for that. | Use the Calendar export now. Native local notifications in Phase 2. |
| Video demos | Demos are a jointed illustrated figure, kept simple on purpose. | Each exercise in `js/lib.js` can take a video clip later. |

## Check the engine

    node tests/engine.test.mjs

These tests cover the scenarios in section 28 of the spec that are engine logic (assessment, too easy, too hard,
knee discomfort, stiffness, missed workout, Coke math, unconfirmed days, recovery days, and so on).

## Files

- `index.html`, `styles.css` — shell and look
- `js/lib.js` — exercises, skill tracks, assessment tests, achievements, education text
- `js/engine.js` — the adaptive engine (pure logic, no screen code)
- `js/figure.js` — the demo figure and poses · `js/bodymap.js` — the body map
- `js/run.js` — onboarding, ability check, guided workout · `js/views.js` — Today, Plan, Progress
- `js/wellness.js` — Wellness · `js/profile.js` — Profile, reminders, data · `js/health.js` — Apple Health file import
- `js/store.js` — on-device storage (IndexedDB plus a small backup copy)

Exercise guidance only, not medical advice.
