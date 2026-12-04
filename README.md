# K-Vote Optimizer — V1

A mobile-first planner for international K-pop fans who want to spend their
music-show voting budget where their fandom is structurally strongest.

No backend, no login. Everything is stored in `localStorage`.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 with a custom warm palette
- `lucide-react` icons
- `html-to-image` for the downloadable strategy card
- Plus Jakarta Sans via `next/font/google`

## Features

- **Group and rival selectors** — an editorial roster of artists promoting in
  December 2026 (IVE, EXO-KASE, RIIZE, PLAVE, TAEYEON, NCT DREAM, TXT, ATEEZ,
  ENHYPEN, RESCENE, ILLIT, TWS, P1Harmony), plus free-form custom names. The
  matchup compares your group against a named rival.
- **CIRCLE-based indices** — Digital comes from the CIRCLE Global K-pop Chart
  (streaming), Physical from the CIRCLE Album Chart and SNS from the CIRCLE
  Social Chart. @KshowAnalysis1 converts them into 0–10,000 indices. Pre-vote
  is the 0–10,000 score derived from the show app's pre-vote ranking. Presets
  are sample profiles; paste the current values.
- **Confidence score, not a win probability** — a 0–100 projected weighted
  score share. 50 is a tie. It is explicitly labelled as a confidence score so
  the app never pretends to forecast the final result.
- **Budget → votes automatically** — enter a monthly budget and the app
  converts it at the selected show's editable votes-per-$1 rate. Wallet credits
  add free votes on top. There is no separate vote-drop slider.
- **2026 free-vote wallet** — Mubeat Heart Beats, Muniverse Ad Lumys, LiNC
  Fan Points, Higher Rubies, Idol Champ Ruby Chamsims and Fancast Blue Hearts,
  with per-app conversion rates and ad-farming caps. Each wallet is capped at a
  realistic planning maximum.
- **Mnet Plus direct ads** — no saved credits; the 5 pre-vote ads + 1 live ad
  per day (6 votes) are applied automatically when M Countdown is selected.
- **Show selector** — the seven major shows with their scoring weights and a
  muted matchup dot (you ahead / too close / rival ahead) in a responsive grid.
- **SHOW K-POP (Arirang TV)** — Digital 45%, Pre-Vote 15%, Live Vote 15%,
  Physical 10%, SNS 10%, Broadcast 5%. Mubeat covers both vote categories,
  which together are 30% of the score.
- **Transparent category table** — every category shows its weight and the
  projected points for both sides. Vote categories use the pre-vote index plus
  your planned votes; broadcast, on-air and committee use the average fandom
  index.
- **Strategy card** — a charcoal editorial PNG export for X/Twitter with your
  group monogram and name, the strongest matchup, your current pick for
  comparison, any rival-favored show and the best target's planned votes. On
  iOS the card opens the native share sheet (Save Image / Save to Files); if
  that is unavailable, an inline preview can be long-pressed to save the PNG.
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

- **Confidence is a share, not a probability.** Each category is scored as a
  head-to-head share: `you / (you + rival)`. The confidence is the weighted
  average of those shares, so it always lands between 0 and 100 and 50 is a tie.
  A value of 62 means "projected to take 62% of the weighted score", not "62%
  chance to win".
- **Data sources.** Digital is the CIRCLE Global K-pop Chart (streaming),
  Physical is the CIRCLE Album Chart and SNS is the CIRCLE Social Chart.
  @KshowAnalysis1 compiles them into 0–10,000 indices. Pre-vote comes from the
  selected show app's pre-vote ranking, converted to the same 0–10,000 scale.
  Edit the fields when new numbers are published.
- **Votes use the same scale as the fandom index.** Your planned pre-vote and
  live votes are added to your side's 0–10,000 support value. This is a
  planning convention, not a claim that one vote equals one index point.
- **Vote split.** Planned votes are split between the show's pre-vote and live
  categories in proportion to those categories' weights. There is no invented
  total vote pool.
- **No hidden boosts.** The previous `+20` drop boost, live-vote prior and
  logistic probability curve are gone. The table in the app adds up to the
  confidence score directly.
- **Too-close band.** For display only, 45–55 is labelled "Too close", below 45
  "Rival ahead" and above 55 "You ahead". These are descriptive bands, not
  forecasts.
- **The strongest matchup** is the show with the highest confidence for the
  current plan. It is not a marginal-ROI calculation.
- **Paid rates are editable per show.** The default 180–400 votes/$1 values are
  planning estimates. Change them in the Wallet tab to match the packs you
  actually buy.
- **Wallets.** Credits are converted at the app's pre-vote rate when the show
  has a pre-vote category; live-only apps use their live rate. Mnet Plus direct
  ads are 5 pre-vote + 1 live ad per day (6 votes) and are auto-applied only to
  M Countdown.
- **The Show** has no 2026 saveable wallet mapped, so its free-vote balance is 0
  and it is funded by the paid top-up capacity.
- **Budget** is capped at 1,000 in the selected currency. Each wallet has a
  per-app planning maximum shown on its card.

## Storage

`localStorage` uses schema v4. Older schemas are migrated: budget, group, show,
wallet credits and strength scores are preserved; the named rival and per-show
paid rates fall back to their defaults when absent. The old vote-drop
allocation is ignored because the plan is now driven by the budget.
