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

- **Group and two rivals** — an editorial roster of artists promoting in
  December 2026, plus free-form custom names. You pick a **cutoff rival** (the
  group in the last eligible slot) and a **target rival** (the group you want
  to beat). The matchup shows both steps.
- **CIRCLE-based indices** — Digital comes from the CIRCLE Global K-pop Chart
  (streaming), Physical from the CIRCLE Album Chart and SNS from the CIRCLE
  Social Chart. @KshowAnalysis1 converts them into 0–10,000 indices. Pre-vote
  is the 0–10,000 score derived from the show app's pre-vote ranking. Presets
  are sample profiles; paste the current values.
- **Two-step confidence** — every show is evaluated as **Step 1: pass the
  cutoff** and **Step 2: beat the target**. Each step shows fandom-only
  confidence, confidence with your plan and the exact delta. Both are 0–100
  projected weighted shares; 50 is a tie.
- **Eligibility slots** — each show has an editable number of eligible slots
  (M Countdown 2, Music Bank 2, SHOW K-POP 2, The Show 3, Music Core 3,
  Inkigayo 3, Show Champion 5). The cutoff is the group in the last eligible
  slot. If your group is behind it, the app shows the path to climb in.
- **Monthly budget cap + per-show allocation** — set the monthly budget once in
  Wallet, then give each show its own share in Your plan. The plan uses only
  that show's allocation; the rest stays available for other shows. The plan
  card shows the monthly budget, the paid spend, the allocation slider and the
  remaining budget.
- **2026 free-vote wallet** — Mubeat Heart Beats, Muniverse Ad Lumys, LiNC
  Fan Points, Higher Rubies, Idol Champ Ruby Chamsims and Fancast Blue Hearts,
  with per-app conversion rates and ad-farming caps. Each wallet is capped at a
  realistic planning maximum. Credits are converted per vote type: apps that
  support both pre-vote and live split their credits by the show's vote
  weights and use each app's own rate.
- **Mnet Plus direct ads** — no saved credits; the 5 pre-vote ads + 1 live ad
  per day (6 votes) are applied automatically when M Countdown is selected.
- **Show selector** — the seven major shows with their scoring weights and a
  muted cutoff dot. Each card shows the target confidence and whether the
  cutoff is passed.
- **SHOW K-POP (Arirang TV)** — Digital 45%, Pre-Vote 15%, Live Vote 15%,
  Physical 10%, SNS 10%, Broadcast 5%. Mubeat covers both vote categories,
  which together are 30% of the score.
- **Transparent category table** — every category shows its weight and the
  projected points for both sides. A toggle switches between the cutoff and
  target comparisons. The note reports the exact free + paid votes used for
  pre-vote and live; broadcast, on-air and committee use the average fandom
  index.
- **Strategy card** — a charcoal editorial PNG export for X/Twitter with your
  group monogram and name, the best two-step path, the cutoff and target
  confidence, your current pick for comparison, any hard cutoff and the best
  target's planned votes. On iOS the card opens the native share sheet (Save
  Image / Save to Files); if that is unavailable, an inline preview can be
  long-pressed to save the PNG.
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
  The hero shows two steps, and each step shows fandom-only confidence and
  confidence with your plan. A value of 62 means "projected to take 62% of the
  weighted score", not "62% chance to win".
- **Two-step eligibility.** Every show is evaluated against two rivals: the
  **cutoff** (the group in the last eligible slot) and the **target** (the group
  you want to beat). The cutoff is #2 on a 2-slot show, #3 on a 3-slot show and
  #5 on a 5-slot show. Pass the cutoff first; the target confidence is the next
  step.
- **The cutoff is not a hard exclusion.** If your group is behind it, the app
  shows the votes needed to pass it. Votes can move a #4 group into the top N;
  the target step then becomes available.
- **Data sources.** Digital is the CIRCLE Global K-pop Chart (streaming),
  Physical is the CIRCLE Album Chart and SNS is the CIRCLE Social Chart.
  @KshowAnalysis1 compiles them into 0–10,000 indices. Pre-vote comes from the
  selected show app's pre-vote ranking, converted to the same 0–10,000 scale.
  Edit the fields when new numbers are published.
- **Votes use the same scale as the fandom index.** Your planned pre-vote and
  live votes are added to your side's 0–10,000 support value. This is a
  planning convention, not a claim that one vote equals one index point.
- **Vote split.** Free wallet votes and paid votes are tracked separately for
  pre-vote and live. The plan's split is the same one used in the category
  table, so the votes and the confidence score always agree. There is no
  invented total vote pool.
- **Diminishing returns.** Once your side already dominates a vote category,
  extra votes move the share less. The plan impact is displayed as a delta
  against fandom-only confidence, so this is visible rather than hidden.
- **No hidden boosts.** The previous `+20` drop boost, live-vote prior and
  logistic probability curve are gone. The table in the app adds up to the
  confidence score directly.
- **Too-close band.** For display only, 45–55 is labelled "Too close", below 45
  "Rival ahead" and above 55 "You ahead". These are descriptive bands, not
  forecasts.
- **The best path** is the show with the best two-step result: eligible shows
  first, then the highest target confidence; if none are eligible, the closest
  cutoff. It is not a marginal-ROI calculation.
- **Budget is a shared monthly cap.** Set it once in Wallet. Each show has its
  own allocation in Your plan; the plan uses only that allocation, and the
  remaining budget stays available for other shows. Reducing the monthly budget
  scales existing allocations down proportionally.
- **Allocations start at 0.** No show receives paid budget automatically. Move
  the “Paid budget for this show” slider or use the remaining budget to
  allocate. Free wallet votes still apply without an allocation.
- **Paid rates are editable per show.** The default 180–400 votes/$1 values are
  planning estimates. Change them in the Wallet tab to match the packs you
  actually buy.
- **Wallets.** Credits are converted per vote type. When an app supports both
  pre-vote and live, its credits are split by the show's vote weights and
  converted at each app's rate. Live-only apps use their live rate. Mnet Plus
  direct ads are 5 pre-vote + 1 live ad per day (6 votes) and are auto-applied
  only to M Countdown.
- **The Show** has no 2026 saveable wallet mapped, so its free-vote balance is 0
  and it is funded by the paid top-up capacity.
- **Budget cap.** The monthly budget is capped at 1,000 in the selected
  currency. Each wallet has a per-app planning maximum shown on its card.

## Storage

`localStorage` uses schema v6. Older schemas are migrated: budget, group, show,
wallet credits, allocations and strength scores are preserved. The previous
single rival becomes both the target and the initial cutoff; per-show slots
fall back to their defaults. The old vote-drop allocation is ignored.
