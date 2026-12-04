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
} from "./types";

export const MAX_SIM_VOTES = MAX_ALLOCATION;
export const LEVEL_LOW = 45;
export const LEVEL_HIGH = 55;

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

export function platformPreVotes(
  platform: PlatformId,
  credits: number,
): number {
  const cost = PLATFORMS[platform].preVoteCost;
  return cost ? Math.max(0, Math.floor(credits / cost)) : 0;
}

export function platformLiveVotes(
  platform: PlatformId,
  credits: number,
): number {
  const cost = PLATFORMS[platform].liveVoteCost;
  return cost ? Math.max(0, Math.floor(credits / cost)) : 0;
}

export function freeVotesForShow(
  free: Record<PlatformId, number>,
  show: Show,
): number {
  const hasPreVote = PRE_VOTE_CATEGORIES.some(
    (key) => show.weights[key] !== undefined,
  );

  return show.wallets.reduce((total, id) => {
    const platform = PLATFORMS[id];
    if (!platform.saveable) {
      return total + (platform.directDailyVotes ?? 0);
    }

    const credits = free[id] ?? 0;
    if (hasPreVote && platform.preVoteCost) {
      return total + Math.floor(credits / platform.preVoteCost);
    }
    if (platform.liveVoteCost) {
      return total + Math.floor(credits / platform.liveVoteCost);
    }
    if (platform.preVoteCost) {
      return total + Math.floor(credits / platform.preVoteCost);
    }
    return total;
  }, 0);
}

export function availableVotes(
  free: Record<PlatformId, number>,
  usd: number,
  show: Show,
  votesPerUsd: number,
): number {
  return freeVotesForShow(free, show) + budgetToVotes(usd, votesPerUsd);
}

function headToHead(you: number, rival: number): number {
  const total = you + rival;
  return total > 0 ? (you / total) * 100 : 50;
}

function voteSplit(
  show: Show,
  votes: number,
): { preVoteVotes: number; liveVoteVotes: number } {
  const preWeight = PRE_VOTE_CATEGORIES.reduce(
    (sum, key) => sum + (show.weights[key] ?? 0),
    0,
  );
  const liveWeight = show.weights.liveVote ?? 0;
  const total = preWeight + liveWeight;
  if (total <= 0) return { preVoteVotes: 0, liveVoteVotes: 0 };
  return {
    preVoteVotes: (votes * preWeight) / total,
    liveVoteVotes: (votes * liveWeight) / total,
  };
}

function categoryShare(
  key: CategoryKey,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  preVoteVotes: number,
  liveVoteVotes: number,
): number {
  if (key === "digital" || key === "physical" || key === "sns") {
    return headToHead(strengths[key] * 100, competitor[key] * 100);
  }

  if (PRE_VOTE_CATEGORIES.includes(key)) {
    const you = strengths.preVote * 100 + preVoteVotes;
    const rival = competitor.preVote * 100;
    return headToHead(you, rival);
  }

  if (key === "liveVote") {
    const you = strengths.preVote * 100 + liveVoteVotes;
    const rival = competitor.preVote * 100;
    return headToHead(you, rival);
  }

  // Broadcast, on-air and committee scores follow the average fandom index.
  const avgYou = (strengths.digital + strengths.physical + strengths.sns) / 3;
  const avgRival =
    (competitor.digital + competitor.physical + competitor.sns) / 3;
  return headToHead(avgYou * 100, avgRival * 100);
}

function rawScores(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  votes: number,
): { scoreYou: number; rows: Projection["rows"] } {
  const { preVoteVotes, liveVoteVotes } = voteSplit(show, votes);

  let scoreYou = 0;
  const rows = (Object.entries(show.weights) as [CategoryKey, number][]).map(
    ([key, weight]) => {
      const you = categoryShare(
        key,
        strengths,
        competitor,
        preVoteVotes,
        liveVoteVotes,
      );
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

function requiredVotesForLevel(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  votes: number,
): number | null {
  if (rawScores(show, strengths, competitor, votes).scoreYou >= 50) {
    return votes;
  }

  if (rawScores(show, strengths, competitor, MAX_SIM_VOTES).scoreYou < 50) {
    return null;
  }

  let low = votes;
  let high = MAX_SIM_VOTES;
  for (let index = 0; index < 64; index += 1) {
    const mid = (low + high) / 2;
    if (rawScores(show, strengths, competitor, mid).scoreYou >= 50) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return Math.ceil(high);
}

export function statusFromConfidence(confidence: number): Status {
  if (confidence < LEVEL_LOW) return "behind";
  if (confidence <= LEVEL_HIGH) return "level";
  return "ahead";
}

export function project(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  votes: number,
  freeVotes = 0,
  votesPerUsd = show.paidVotesPerUsd,
): Projection {
  const { scoreYou: rawYou, rows } = rawScores(
    show,
    strengths,
    competitor,
    votes,
  );
  const confidence = Math.round(rawYou * 10) / 10;
  const scoreRival = Math.round((100 - rawYou) * 10) / 10;
  const gap = Math.round((rawYou - (100 - rawYou)) * 100) / 100;
  const requiredVotes = requiredVotesForLevel(
    show,
    strengths,
    competitor,
    votes,
  );
  const extraVotes =
    requiredVotes === null ? 0 : Math.max(0, requiredVotes - votes);
  // Extra votes are paid only after the show's unused free votes are used.
  const unusedFreeVotes = Math.max(0, freeVotes - votes);
  const paidExtraVotes = Math.max(0, extraVotes - unusedFreeVotes);
  const extraCostUsd =
    paidExtraVotes > 0 && votesPerUsd > 0
      ? paidExtraVotes / votesPerUsd
      : 0;

  return {
    show,
    votes,
    confidence,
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

export function buildRecommendations(
  state: AppState,
  usd: number,
): ShowRecommendation[] {
  return SHOWS.map((show) => {
    const free = freeVotesForShow(state.free, show);
    const rate = paidRateFor(state, show);
    const available = free + budgetToVotes(usd, rate);
    const votes = Math.min(available, MAX_ALLOCATION);
    return {
      show,
      projection: project(
        show,
        state.strengths,
        state.competitor,
        votes,
        free,
        rate,
      ),
      availableVotes: available,
      votes,
    };
  });
}

export function bestAndSkip(recommendations: ShowRecommendation[]): {
  best: ShowRecommendation;
  skips: ShowRecommendation[];
} {
  const sorted = [...recommendations].sort(
    (a, b) => b.projection.confidence - a.projection.confidence,
  );
  const best = sorted[0];
  // "Skips" are the structurally weakest matchups, not a vote forecast.
  const skips = sorted
    .filter(
      (item) =>
        item.show.id !== best.show.id &&
        item.projection.confidence < LEVEL_LOW,
    )
    .slice(-2)
    .reverse();

  return { best, skips };
}
