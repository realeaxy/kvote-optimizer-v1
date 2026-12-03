# K-Vote Optimizer — V1

A mobile-first planner for international K-pop fans who want to spend their
music-show voting budget where it can actually change the result.

No backend, no login. Everything is stored in `localStorage`.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 with a custom warm palette
- `lucide-react` icons
- `html-to-image` for the downloadable strategy card
- Plus Jakarta Sans via `next/font/google`

## Features

- **Group selector** — an editorial roster of artists promoting in December
  2026 (IVE, EXO-KASE, RIIZE, PLAVE, TAEYEON, NCT DREAM, TXT, ATEEZ, ENHYPEN,
  RESCENE, ILLIT, TWS, P1Harmony) plus a free-form Custom Group option. The
  selected artist's monogram and name appear in the dashboard header, simulator
  and exported card, and persist locally.
- **Artist starter profiles** — switching roster artists loads a distinct
  Digital / Physical / SNS / Pre-Voting profile and rival scenario, while your
  budget, free credits and vote drop stay untouched.
- **Interactive Strength Matchup** — a clearly labelled what-if panel invites
  testers to drag the sliders or type raw 0–10,000 scores, with both controls
  kept in sync and probabilities recalculated instantly.
- **Pre-Voting vs. vote drop** — known pre-vote scores are entered separately
  from the extra votes you plan to inject, so the simulator mirrors the
  prediction graphics shared on X.
- **Budget & free-credit wallet** — monthly budget in USD/EUR plus free credits
  for Beats (Mnet Plus), Chamsim (Idol Champ), Star Planet (The Show) and
  Mubeat (Music Core), with per-platform paid-vote conversion.
- **Show selector** — the six major shows with their scoring weights and a
  muted status dot (invest / push / blocked) in a responsive grid.
- **Win simulator** — strength and pre-vote sliders for your group vs. the main
  competitor, a separate vote drop, live weighted scores, point gap, and a
  smooth win probability estimate.
- **Smart ROI advisor** — an editorial banner that tells you to invest, push,
  or save your budget, including the extra votes/budget needed to take 1st.
- **Strategy card** — a charcoal editorial PNG export for X/Twitter with your
  group monogram and name, best show, shows to skip, probability and votes.
- **Responsive shell** — mobile bottom navigation and a full-width desktop and
  tablet workspace with a two-column dashboard.

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint

## Notes

Vote conversion rates, competitor vote pools and strengths are illustrative
demo estimates for planning. This is a fan-made tool and is not affiliated with
broadcasters or voting apps.
