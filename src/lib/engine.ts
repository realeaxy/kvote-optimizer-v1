import {
  CATEGORY_LABELS,
  EUR_PER_USD,
  MAX_ALLOCATION,
  PLATFORMS,
  PRE_VOTE_CATEGORIES,
  SHOWS,
  VOTE_CATEGORIES,
} from "./data";
import type {
  AppState,
  CategoryKey,
  Currency,
  PlatformId,
  Projection,
  Show,
  ShowRecommendation,
  Status,
  StrengthKey,
  VotePlan,
} from "./types";

export const MAX_SIM_VOTES = MAX_ALLOCATION;
export const TIE_LOW = 45;
export const TIE_HIGH = 55;

export function toUsd(amount: number, currency: Currency): number {
  return currency === "USD" ? amount : amount / EUR_PER_USD;
}

export function fromUsd(usd: number, currency: Currency): number {
  return currency === "USD" ? usd : usd * EUR_PER_USD;
}

export function budgetToVotes(usd: number, votesPerUsd: number): number {
  return Math.max(0, Math.floor(usd * votesPerUsd));
}

export function paidRateFor(state: AppState, show: Show): number {
  return state.paidRates?.[show.id] ?? show.paidVotesPerUsd;
}

function voteWeights(show: Show): {
  preWeight: number;
  liveWeight: number;
  totalWeight: number;
} {
  const preWeight = PRE_VOTE_CATEGORIES.reduce(
    (sum, key) => sum + (show.weights[key] ?? 0),
    0,
  );
  const liveWeight = show.weights.liveVote ?? 0;
  return { preWeight, liveWeight, totalWeight: preWeight + liveWeight };
}

/**
 * Wallet credits are converted per vote type, not as one blended pool. When a
 * platform supports both pre-vote and live vote, its credits are split by the
 * show's vote weights and converted at each app's own rate.
 */
export function platformFreeVotesForShow(
  platformId: PlatformId,
  show: Show,
  credits: number,
): { preVote: number; liveVote: number } {
  const platform = PLATFORMS[platformId];
  const { preWeight, liveWeight, totalWeight } = voteWeights(show);

  if (!platform.saveable) {
    if (preWeight > 0 && liveWeight > 0) {
      return {
        preVote: platform.directPreVotes ?? 0,
        liveVote: platform.directLiveVotes ?? 0,
      };
    }
    if (preWeight > 0) {
      return {
        preVote: platform.directDailyVotes ?? platform.directPreVotes ?? 0,
        liveVote: 0,
      };
    }
    if (liveWeight > 0) {
      return {
        preVote: 0,
        liveVote: platform.directDailyVotes ?? platform.directLiveVotes ?? 0,
      };
    }
    return { preVote: 0, liveVote: 0 };
  }

  const canPre = preWeight > 0 && platform.preVoteCost !== null;
  const canLive = liveWeight > 0 && platform.liveVoteCost !== null;

  if (canPre && canLive && totalWeight > 0) {
    return {
      preVote: Math.floor(
        (credits * (preWeight / totalWeight)) /
          (platform.preVoteCost as number),
      ),
      liveVote: Math.floor(
        (credits * (liveWeight / totalWeight)) /
          (platform.liveVoteCost as number),
      ),
    };
  }
  if (canPre) {
    return {
      preVote: Math.floor(credits / (platform.preVoteCost as number)),
      liveVote: 0,
    };
  }
  if (canLive) {
    return {
      preVote: 0,
      liveVote: Math.floor(credits / (platform.liveVoteCost as number)),
    };
  }
  if (platform.preVoteCost) {
    return {
      preVote: Math.floor(credits / platform.preVoteCost),
      liveVote: 0,
    };
  }
  if (platform.liveVoteCost) {
    return {
      preVote: 0,
      liveVote: Math.floor(credits / platform.liveVoteCost),
    };
  }
  return { preVote: 0, liveVote: 0 };
}

export function freeVotePlanForShow(
  free: Record<PlatformId, number>,
  show: Show,
): { preVote: number; liveVote: number; total: number } {
  let preVote = 0;
  let liveVote = 0;

  for (const id of show.wallets) {
    const split = platformFreeVotesForShow(id, show, free[id] ?? 0);
    preVote += split.preVote;
    liveVote += split.liveVote;
  }

  return { preVote, liveVote, total: preVote + liveVote };
}

export function freeVotesForShow(
  free: Record<PlatformId, number>,
  show: Show,
): number {
  return freeVotePlanForShow(free, show).total;
}

export function buildVotePlan(
  free: Record<PlatformId, number>,
  usd: number,
  show: Show,
  votesPerUsd: number,
): VotePlan {
  const freePlan = freeVotePlanForShow(free, show);
  const paidTotal = budgetToVotes(usd, votesPerUsd);
  const { preWeight, totalWeight } = voteWeights(show);
  const paidPre =
    totalWeight > 0 ? Math.floor((paidTotal * preWeight) / totalWeight) : 0;
  const paidLive = totalWeight > 0 ? paidTotal - paidPre : 0;

  return {
    total: freePlan.total + paidTotal,
    free: freePlan.total,
    paid: paidTotal,
    preVote: {
      free: freePlan.preVote,
      paid: paidPre,
      total: freePlan.preVote + paidPre,
    },
    liveVote: {
      free: freePlan.liveVote,
      paid: paidLive,
      total: freePlan.liveVote + paidLive,
    },
  };
}

export function availableVotes(
  free: Record<PlatformId, number>,
  usd: number,
  show: Show,
  votesPerUsd: number,
): number {
  return buildVotePlan(free, usd, show, votesPerUsd).total;
}

function headToHead(you: number, rival: number): number {
  const total = you + rival;
  return total > 0 ? (you / total) * 100 : 50;
}

function rawScores(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  preVoteVotes: number,
  liveVoteVotes: number,
): { scoreYou: number; rows: Projection["rows"] } {
  let scoreYou = 0;
  const rows = (Object.entries(show.weights) as [CategoryKey, number][]).map(
    ([key, weight]) => {
      let you: number;

      if (key === "digital" || key === "physical" || key === "sns") {
        you = headToHead(strengths[key] * 100, competitor[key] * 100);
      } else if (PRE_VOTE_CATEGORIES.includes(key)) {
        you = headToHead(
          strengths.preVote * 100 + preVoteVotes,
          competitor.preVote * 100,
        );
      } else if (key === "liveVote") {
        you = headToHead(
          strengths.preVote * 100 + liveVoteVotes,
          competitor.preVote * 100,
        );
      } else {
        const avgYou =
          (strengths.digital + strengths.physical + strengths.sns) / 3;
        const avgRival =
          (competitor.digital + competitor.physical + competitor.sns) / 3;
        you = headToHead(avgYou * 100, avgRival * 100);
      }

      const rival = 100 - you;
      const youPoints = (you * weight) / 100;
      scoreYou += youPoints;
      return {
        key,
        label: CATEGORY_LABELS[key],
        weight,
        you,
        rival,
        youPoints,
        rivalPoints: (rival * weight) / 100,
        isVote: VOTE_CATEGORIES.includes(key),
      };
    },
  );

  return { scoreYou, rows };
}

function rawScoreWithExtraVotes(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  plan: VotePlan,
  extraVotes: number,
): number {
  const { preWeight, totalWeight } = voteWeights(show);
  const extraPre =
    totalWeight > 0 ? (extraVotes * preWeight) / totalWeight : 0;
  const extraLive = totalWeight > 0 ? extraVotes - extraPre : 0;
  return rawScores(
    show,
    strengths,
    competitor,
    plan.preVote.total + extraPre,
    plan.liveVote.total + extraLive,
  ).scoreYou;
}

function requiredVotesForTie(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  plan: VotePlan,
): number | null {
  if (rawScoreWithExtraVotes(show, strengths, competitor, plan, 0) >= 50) {
    return plan.total;
  }

  if (
    rawScoreWithExtraVotes(show, strengths, competitor, plan, MAX_SIM_VOTES) <
    50
  ) {
    return null;
  }

  let low = 0;
  let high = MAX_SIM_VOTES;
  for (let index = 0; index < 64; index += 1) {
    const mid = (low + high) / 2;
    if (rawScoreWithExtraVotes(show, strengths, competitor, plan, mid) >= 50) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return plan.total + Math.ceil(high);
}

export function statusFromConfidence(confidence: number): Status {
  if (confidence < TIE_LOW) return "behind";
  if (confidence <= TIE_HIGH) return "close";
  return "ahead";
}

export function project(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  plan: VotePlan,
  votesPerUsd = show.paidVotesPerUsd,
): Projection {
  const { scoreYou: rawYou, rows } = rawScores(
    show,
    strengths,
    competitor,
    plan.preVote.total,
    plan.liveVote.total,
  );
  const { scoreYou: rawFandom } = rawScores(
    show,
    strengths,
    competitor,
    0,
    0,
  );
  const confidence = Math.round(rawYou * 10) / 10;
  const fandomConfidence = Math.round(rawFandom * 10) / 10;
  const planDelta = Math.round((confidence - fandomConfidence) * 10) / 10;
  const scoreRival = Math.round((100 - rawYou) * 10) / 10;
  const gap = Math.round((confidence - (100 - confidence)) * 100) / 100;
  const requiredVotes = requiredVotesForTie(
    show,
    strengths,
    competitor,
    plan,
  );
  const extraVotes =
    requiredVotes === null ? 0 : Math.max(0, requiredVotes - plan.total);
  const extraCostUsd =
    extraVotes > 0 && votesPerUsd > 0 ? extraVotes / votesPerUsd : 0;

  return {
    show,
    votes: plan.total,
    votePlan: plan,
    confidence,
    fandomConfidence,
    planDelta,
    scoreYou: Math.round(rawYou * 100) / 100,
    scoreRival,
    gap,
    status: statusFromConfidence(confidence),
    rows,
    requiredVotes,
    extraVotes,
    extraCostUsd,
  };
}

export function buildRecommendations(state: AppState): ShowRecommendation[] {
  const target = state.rivals.target.strengths;
  const cutoff = state.rivals.cutoff.strengths;

  return SHOWS.map((show) => {
    const rate = paidRateFor(state, show);
    const spendUsd = toUsd(state.spend[show.id] ?? 0, state.currency);
    const plan = buildVotePlan(state.free, spendUsd, show, rate);
    const targetProjection = project(
      show,
      state.strengths,
      target,
      plan,
      rate,
    );
    const cutoffProjection = project(
      show,
      state.strengths,
      cutoff,
      plan,
      rate,
    );
    return {
      show,
      projection: targetProjection,
      cutoff: cutoffProjection,
      eligible: cutoffProjection.confidence >= 50,
      availableVotes: plan.total,
      votes: plan.total,
    };
  });
}

export function bestAndSkip(recommendations: ShowRecommendation[]): {
  best: ShowRecommendation;
  skips: ShowRecommendation[];
} {
  const score = (item: ShowRecommendation) =>
    item.eligible ? 1000 + item.projection.confidence : item.cutoff.confidence;

  const sorted = [...recommendations].sort((a, b) => score(b) - score(a));
  const best = sorted[0];
  // "Skips" are shows where even the cutoff path is structurally weak.
  const skips = sorted
    .filter(
      (item) =>
        item.show.id !== best.show.id &&
        !item.eligible &&
        item.cutoff.confidence < TIE_LOW,
    )
    .slice(-2)
    .reverse();

  return { best, skips };
}
