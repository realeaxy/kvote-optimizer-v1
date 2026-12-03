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
  top-up capacity for the selected show, kept separate from farmed credits.
- **Show selector** — the seven major shows with their scoring weights and a
  muted status dot (invest / push / blocked) in a responsive grid.
- **SHOW K-POP (Arirang TV)** — Digital 45%, Pre-Vote 15%, Live Vote 15%,
  Physical 10%, SNS 10%, Broadcast 5%. Mubeat covers both vote categories,
  which together are 30% of the score.
- **Win simulator** — strength and pre-vote sliders for your group vs. the main
  competitor, a separate vote drop, live weighted scores, point gap, and a
  smooth win probability estimate.
- **Smart ROI advisor** — an editorial banner that tells you to invest, push,
  or save your budget, including the extra votes/budget needed to take 1st.
  If the current budget cannot cover that gap, the banner says so instead of
  suggesting an unaffordable spend.
- **Strategy card** — a charcoal editorial PNG export for X/Twitter with your
  group monogram and name, the best target, your current pick for comparison,
  any show below the blocked threshold, probability and the best show's own
  vote drop. On iOS the card opens the native share sheet (Save Image / Save
  to Files); if that is unavailable, an inline preview can be long-pressed to
  save the PNG.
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

## Social preview

The root layout exposes Open Graph and Twitter `summary_large_image` metadata.
The public card is `public/og-image.png` (1200 × 630). On Vercel the absolute
URL is derived from `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`; set
`NEXT_PUBLIC_SITE_URL` to override it for a custom domain.

## Model notes

- Win probability is a heuristic based on the show's scoring weights, your
  category scores and the projected vote share. It is not a forecast.
- The strategy card's best target is the show with the highest projected win
  probability for your current vote drop. It is not a marginal-ROI calculation.
- Wallet credits are converted at the app's pre-vote rate when the show has a
  pre-vote category; live-only apps use their live rate. Mnet Plus direct ads
  are 5 pre-vote + 1 live ad per day (6 votes) and are auto-applied only to
  M Countdown.
- The vote drop is simulated as one pool. Pre-vote categories start from the
  known pre-vote score and add up to +20 index points from the drop. Live vote
  starts from a smoothed known pre-vote share (50/50 when both are 0) and adds
  the same bounded boost, so a zero drop does not hand the rival 100% of the
  category.
- The Show has no 2026 saveable wallet mapped, so its free-vote balance is 0
  and it is funded by the paid top-up capacity.
- Paid top-up rates, vote pools, competitor strengths and scoring weights are
  planning estimates. This is a fan-made tool and is not affiliated with
  broadcasters or voting apps.
- Budget inputs are capped at 1,000 in the selected currency. Each wallet has
  a per-app planning maximum (shown on its card) so credits stay within a
  realistic farming stockpile and the simulator stays responsive.

## Storage

`localStorage` uses schema v3. Older demo wallet keys are ignored and reset to
the current 2026 wallet defaults, while budget, group, show, vote drop and
slider settings are preserved.
