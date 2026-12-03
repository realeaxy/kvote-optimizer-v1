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
export const BLOCKED_THRESHOLD = 25;

export function toUsd(amount: number, currency: Currency): number {
  return currency === "USD" ? amount : amount / EUR_PER_USD;
}

export function fromUsd(usd: number, currency: Currency): number {
  return currency === "USD" ? usd : usd * EUR_PER_USD;
}

export function budgetToVotes(usd: number, show: Show): number {
  return Math.max(0, Math.floor(usd * show.paidVotesPerUsd));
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
): number {
  return freeVotesForShow(free, show) + budgetToVotes(usd, show);
}

const VOTE_DROP_BOOST = 20;

function baselineLiveVoteShare(
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
): number {
  // Pre-vote is the direct fan-vote signal. A neutral prior avoids
  // 0/100 live shares when both pre-vote scores are very low; 0/0 is
  // exactly 50/50 instead of inheriting a Digital/SNS edge.
  const prior = 20;
  const you = strengths.preVote + prior;
  const rival = competitor.preVote + prior;
  return (you / (you + rival)) * 100;
}

function categoryValue(
  key: CategoryKey,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  avgYou: number,
  avgRival: number,
  voteShare: number,
  side: "you" | "rival",
): number {
  if (key === "digital" || key === "physical" || key === "sns") {
    return side === "you" ? strengths[key] : competitor[key];
  }
  if (PRE_VOTE_CATEGORIES.includes(key)) {
    // The known pre-vote index is the base; the planned vote drop adds
    // up to +20 index points when the end-of-pre-vote window closes.
    const voteBoost = (VOTE_DROP_BOOST * voteShare) / 100;
    return side === "you"
      ? Math.min(100, strengths.preVote + voteBoost)
      : competitor.preVote;
  }
  if (key === "liveVote") {
    // A zero drop must not hand the rival 100% of the live vote. Start
    // from the fandom/pre-vote baseline, then add a bounded drop boost.
    const liveShare = Math.min(
      100,
      baselineLiveVoteShare(strengths, competitor) +
        (VOTE_DROP_BOOST * voteShare) / 100,
    );
    return side === "you" ? liveShare : 100 - liveShare;
  }
  if (VOTE_CATEGORIES.includes(key)) {
    return side === "you" ? voteShare : 100 - voteShare;
  }
  return side === "you" ? avgYou : avgRival;
}

function rawScores(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  votes: number,
): { scoreYou: number; scoreRival: number; voteShare: number } {
  const avgYou = (strengths.digital + strengths.physical + strengths.sns) / 3;
  const avgRival =
    (competitor.digital + competitor.physical + competitor.sns) / 3;
  const voteShare = votes <= 0 ? 0 : (votes / (votes + show.votePool)) * 100;

  let scoreYou = 0;
  let scoreRival = 0;

  for (const [key, weight] of Object.entries(show.weights) as [
    CategoryKey,
    number,
  ][]) {
    scoreYou +=
      (categoryValue(
        key,
        strengths,
        competitor,
        avgYou,
        avgRival,
        voteShare,
        "you",
      ) *
        weight) /
      100;
    scoreRival +=
      (categoryValue(
        key,
        strengths,
        competitor,
        avgYou,
        avgRival,
        voteShare,
        "rival",
      ) *
        weight) /
      100;
  }

  return { scoreYou, scoreRival, voteShare };
}

function probabilityFromGap(gap: number): number {
  const raw = 100 / (1 + Math.exp(-gap / 5));
  return Math.round(Math.min(98, Math.max(2, raw)) * 10) / 10;
}

export function statusFromProbability(probability: number): Status {
  if (probability < BLOCKED_THRESHOLD) return "blocked";
  if (probability <= 55) return "push";
  return "invest";
}

function requiredVotesForLead(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  votes: number,
): number | null {
  const current = rawScores(show, strengths, competitor, votes);
  if (current.scoreYou >= current.scoreRival) return votes;

  const atMax = rawScores(show, strengths, competitor, MAX_SIM_VOTES);
  if (atMax.scoreYou < atMax.scoreRival) return null;

  let low = votes;
  let high = MAX_SIM_VOTES;
  for (let i = 0; i < 64; i += 1) {
    const mid = (low + high) / 2;
    const test = rawScores(show, strengths, competitor, mid);
    if (test.scoreYou >= test.scoreRival) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return Math.ceil(high);
}

export function project(
  show: Show,
  strengths: Record<StrengthKey, number>,
  competitor: Record<StrengthKey, number>,
  votes: number,
  freeVotes = 0,
): Projection {
  const { scoreYou, scoreRival, voteShare } = rawScores(
    show,
    strengths,
    competitor,
    votes,
  );
  const gap = Math.round((scoreYou - scoreRival) * 100) / 100;
  const winProbability = probabilityFromGap(gap);
  const requiredVotes = requiredVotesForLead(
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
    paidExtraVotes > 0 ? paidExtraVotes / show.paidVotesPerUsd : 0;

  const rows = (Object.entries(show.weights) as [CategoryKey, number][]).map(
    ([key, weight]) => {
      const avgYou =
        (strengths.digital + strengths.physical + strengths.sns) / 3;
      const avgRival =
        (competitor.digital + competitor.physical + competitor.sns) / 3;
      const you = categoryValue(
        key,
        strengths,
        competitor,
        avgYou,
        avgRival,
        voteShare,
        "you",
      );
      const rival = categoryValue(
        key,
        strengths,
        competitor,
        avgYou,
        avgRival,
        voteShare,
        "rival",
      );
      return {
        key,
        label: CATEGORY_LABELS[key],
        weight,
        you,
        rival,
        youPoints: (you * weight) / 100,
        rivalPoints: (rival * weight) / 100,
        isVote: VOTE_CATEGORIES.includes(key),
      };
    },
  );

  return {
    show,
    votes,
    voteShare,
    scoreYou: Math.round(scoreYou * 100) / 100,
    scoreRival: Math.round(scoreRival * 100) / 100,
    gap,
    winProbability,
    status: statusFromProbability(winProbability),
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
    const available = availableVotes(state.free, usd, show);
    const votes = Math.min(state.allocation, available);
    return {
      show,
      projection: project(show, state.strengths, state.competitor, votes, free),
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
    (a, b) => b.projection.winProbability - a.projection.winProbability,
  );
  const best = sorted[0];
  // Skips are the lowest-probability shows below the blocked threshold.
  // If every show is still viable, there is nothing to skip.
  const skips = sorted
    .filter(
      (item) =>
        item.show.id !== best.show.id &&
        item.projection.winProbability < BLOCKED_THRESHOLD,
    )
    .slice(-2)
    .reverse();

  return { best, skips };
}
