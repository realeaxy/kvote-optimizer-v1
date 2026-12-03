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
- **2026 free-vote wallet** — Mubeat Heart Beats, Muniverse Ad Lumys, LiNC
  Fan Points, Higher Rubies, Idol Champ Ruby Chamsims and Fancast Blue Hearts,
  with per-app conversion rates and ad-farming caps. Credits are converted into
  free votes for the selected show.
- **Mnet Plus direct ads** — no saved credits; the 5 pre-vote ads + 1 live ad
  per day (6 votes) are applied automatically when M Countdown is selected.
- **Monthly budget** — USD/EUR budget turns into a clearly labelled paid
  top-up estimate for the selected show, kept separate from farmed credits.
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

Vote conversion rates, farming caps and competitor vote pools are set up for
planning around the 2026 app routines. Paid top-up rates and strength indexes
are illustrative estimates. This is a fan-made tool and is not affiliated with
broadcasters or voting apps.

`localStorage` uses schema v3. Older demo wallet keys are ignored and reset to
the current 2026 wallet defaults, while non-wallet settings are preserved.
