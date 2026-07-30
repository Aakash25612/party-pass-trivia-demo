# Party Pass Trivia (Demo)

Single-device, pass-the-phone party trivia — Kahoot-style UI, local profiles, timed rounds.

**No login. No remote sync. No online multiplayer.** One phone, hand it around.

## What’s in the demo

- **Round state machine** — pass → countdown → question → reveal → scoreboard → next
- **Modes** — Classic, Hot Streak, Sudden Out (elimination)
- **Local profiles** — nickname + age band (kids / teens / adults)
- **Question queue** — in-memory shuffle with recent-repeat buffer
- **Shared question screen** — streak chip, turn indicator, elimination flag
- **AdMob shims** — interstitial every 3 rounds + rewarded bonus on game over
- **Analytics shim** — `track()` events (console + sessionStorage; swap for GA4/Mixpanel)

## Stack

Vite + React + TypeScript + Tailwind CSS v4. Vercel-ready SPA.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy on Vercel

Import the repo (or `vercel`) — `vercel.json` rewrites to `index.html` for client routing.

## Project layout

```
src/
  game/          # types, questions, queue, reducer (round logic)
  lib/           # analytics + AdMob demo facades
  components/    # UI primitives, overlays, ad modal
  App.tsx        # screen flow
```
