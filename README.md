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

- **Simple by default** — the Plan tab opens with one rival, a single matchup
  score and a short budget step. The cutoff/target two-step model, eligibility
  slots and the full score table are still available under **Advanced view**.
- **Group and rival** — an editorial roster of artists promoting in December
  2026, plus free-form custom names. You can switch your group and the rival to
  beat from the same screen.
- **CIRCLE-based indices** — Digital comes from the CIRCLE Global K-pop Chart
  (streaming), Physical from the CIRCLE Album Chart and SNS from the CIRCLE
  Social Chart. @KshowAnalysis1 converts them into 0–10,000 indices. Pre-vote
  is the 0–10,000 score derived from the show app's pre-vote ranking. Presets
  are sample profiles; paste the current values.
- **Data trust labels** — every dataset is marked **Sample data** or
  **Verified data** with an update date. The badge appears on the plan, the
  data editor and the exported strategy card, so a shared image never claims
  more certainty than the data supports.
- **Matchup score** — a deterministic 0–100 weighted share, shown fandom-only
  and with your plan. 50 is a tie. It is not a win probability.
- **One-tap gap cover** — the budget card shows the votes and paid cost needed
  to reach a tie, and **Cover the gap** allocates exactly that amount from the
  remaining monthly budget.
- **Monthly budget cap + per-show allocation** — set the monthly budget once,
  then give each show its own share. The plan uses only that show's allocation;
  the rest stays available for other shows.
- **2026 free-vote wallet** — Mubeat Heart Beats, Mubeat tickets, Muniverse Ad
  Lumys, LiNC Fan Points, Higher Rubies, Idol Champ Ruby Chamsims and Fancast
  Blue Hearts, with per-app conversion rates and ad-farming caps. Each wallet is
  capped at a realistic planning maximum. Credits are converted per vote type:
  apps that support both pre-vote and live split their credits by the show's
  vote weights and use each app's own rate.
- **Mnet Plus direct ads** — no saved credits; the 5 pre-vote ads + 1 live ad
  per day (6 votes) are applied automatically when M Countdown is selected.
- **Show selector** — the seven major shows with their scoring weights. Each
  card shows the matchup score and marks the current best show.
- **SHOW K-POP (Arirang TV)** — Digital 45%, Pre-Vote 15%, Live Vote 15%,
  Physical 10%, SNS 10%, Broadcast 5%. Pre-vote uses Mubeat tickets: 5 ads = 1
  ticket, up to 50 ads a day (10 tickets = 10 pre-votes).
- **Advanced two-step view** — compare against a cutoff rival (the group in the
  last eligible slot) and a target rival, with editable slots and a full
  category table. The cutoff is not a hard exclusion; the app shows the votes
  needed to climb in.
- **Strategy card** — a charcoal editorial PNG export for X/Twitter with your
  group monogram and name, the best show, the matchup score, your current pick
  and the votes still needed for a tie. It never includes wallet or budget data.
  On iOS the card opens the native share sheet (Save Image / Save to Files); if
  that is unavailable, an inline preview can be long-pressed to save the PNG.
- **Responsive shell** — mobile bottom navigation and a full-width desktop and
  tablet workspace with a two-column dashboard.
- **Tests** — the scoring, vote-plan, tie-gap, currency and recommendation
  helpers are covered by Vitest.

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
- `npm test` — Vitest unit tests for the scoring and allocation helpers

## Social preview

The root layout exposes Open Graph and Twitter `summary_large_image` metadata.
The public card is `public/og-image.png` (1200 × 630). On Vercel the absolute
URL is derived from `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`; set
`NEXT_PUBLIC_SITE_URL` to override it for a custom domain.

## Model notes

- **Matchup score is a share, not a probability.** Each category is scored as a
  head-to-head share: `you / (you + rival)`. The matchup score is the weighted
  average of those shares, so it always lands between 0 and 100 and 50 is a tie.
  The simple view shows one score for the selected rival; the advanced view
  shows the cutoff and target steps. A value of 62 means "projected to take 62%
  of the weighted score", not "62% chance to win". Win probability is not shown
  until there is data that can support it.
- **Data trust.** Every dataset is either **Sample** or **Verified**. Sample
  values are illustrative and are labelled on the plan and the share card.
  Verified means the user has pasted current numbers and marked them as
  verified; the app stores the date but does not fetch the data itself.
- **Data sources.** Digital is the CIRCLE Global K-pop Chart (streaming),
  Physical is the CIRCLE Album Chart and SNS is the CIRCLE Social Chart.
  @KshowAnalysis1 compiles them into 0–10,000 indices. Pre-vote comes from the
  selected show app's pre-vote ranking, converted to the same 0–10,000 scale.
  Edit the fields when new numbers are published.
- **Advanced two-step eligibility.** The advanced view evaluates every show
  against two rivals: the **cutoff** (the group in the last eligible slot) and
  the **target** (the group you want to beat). The cutoff is #2 on a 2-slot
  show, #3 on a 3-slot show and #5 on a 5-slot show. Pass the cutoff first; the
  target score is the next step. The cutoff is not a hard exclusion: if your
  group is behind it, the app shows the votes needed to climb in.
- **Votes use the same scale as the fandom index.** Your planned pre-vote and
  live votes are added to your side's 0–10,000 support value. This is a
  planning convention, not a claim that one vote equals one index point.
- **Vote split.** Free wallet votes and paid votes are tracked separately for
  pre-vote and live. The plan's split is the same one used in the category
  table, so the votes and the matchup score always agree. There is no invented
  total vote pool.
- **Diminishing returns.** Once your side already dominates a vote category,
  extra votes move the share less. The plan impact is displayed as a delta
  against the fandom-only score, so this is visible rather than hidden.
- **No hidden boosts.** The previous `+20` drop boost, live-vote prior and
  logistic probability curve are gone. The table in the app adds up to the
  matchup score directly.
- **Too-close band.** For display only, 45–55 is labelled "Too close", below 45
  "Rival ahead" and above 55 "You ahead". These are descriptive bands, not
  forecasts.
- **The best path** in the simple view is the show with the highest matchup
  score. In the advanced view it is the show with the best two-step result:
  eligible shows first, then the highest target score; if none are eligible,
  the closest cutoff. It is not a marginal-ROI calculation.
- **Budget is a shared monthly cap.** Set it once. Each show has its own
  allocation; the plan uses only that allocation, and the remaining budget stays
  available for other shows. **Cover the gap** allocates the amount needed for a
  tie, capped by what is left. Reducing the monthly budget scales existing
  allocations down proportionally.
- **Allocations start at 0.** No show receives paid budget automatically. Use
  **Cover the gap**, move the budget slider or use the remaining budget. Free
  wallet votes still apply without an allocation.
- **Paid rates are editable per show.** The default 180–400 votes/$1 values are
  planning estimates. Change them in the advanced Budget tab to match the packs
  you actually buy.
- **Wallets.** Credits are converted per vote type. When an app supports both
  pre-vote and live, its credits are split by the show's vote weights and
  converted at each app's rate. Live-only apps use their live rate. Mnet Plus
  direct ads are 5 pre-vote + 1 live ad per day (6 votes) and are auto-applied
  only to M Countdown. SHOW K-POP pre-vote uses a separate Mubeat ticket wallet:
  1 ticket = 1 pre-vote, 5 ads per ticket, capped at 50 ads / 10 tickets a day.
  Tickets are not mixed with Mubeat Heart Beats.
- **The Show** has no 2026 saveable wallet mapped, so its free-vote balance is 0
  and it is funded by the paid top-up capacity.
- **Budget cap.** The monthly budget is capped at 1,000 in the selected
  currency. Each wallet has a per-app planning maximum shown on its card.

## Storage

`localStorage` uses schema v7. Older schemas are migrated: budget, group, show,
wallet credits, allocations and strength scores are preserved. The previous
single rival becomes both the target and the initial cutoff; per-show slots
fall back to their defaults. Existing data starts as **Sample** and can be
marked **Verified** in the data editor. The old vote-drop allocation is
ignored.
