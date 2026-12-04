import { describe, expect, it } from "vitest";
import { DEFAULT_STATE, PLATFORMS, SHOWS_BY_ID } from "@/lib/data";
import {
  bestPick,
  buildRecommendations,
  buildVotePlan,
  fromUsd,
  platformFreeVotesForShow,
  project,
  statusFromConfidence,
  toUsd,
} from "@/lib/engine";
import type { StrengthKey, VotePlan } from "@/lib/types";

const equal: Record<StrengthKey, number> = {
  digital: 60,
  physical: 60,
  sns: 60,
  preVote: 60,
};

const emptyPlan: VotePlan = {
  total: 0,
  free: 0,
  paid: 0,
  preVote: { free: 0, paid: 0, total: 0 },
  liveVote: { free: 0, paid: 0, total: 0 },
};

describe("matchup score", () => {
  it("is 50 when both sides are identical", () => {
    const projection = project(
      SHOWS_BY_ID.mcountdown,
      equal,
      equal,
      emptyPlan,
    );
    expect(projection.confidence).toBe(50);
    expect(projection.gap).toBe(0);
    expect(projection.status).toBe("close");
  });

  it("stays between 0 and 100", () => {
    const projection = project(
      SHOWS_BY_ID.showkpop,
      { digital: 0, physical: 0, sns: 0, preVote: 0 },
      { digital: 100, physical: 100, sns: 100, preVote: 100 },
      emptyPlan,
    );
    expect(projection.confidence).toBeGreaterThanOrEqual(0);
    expect(projection.confidence).toBeLessThanOrEqual(100);
  });

  it("marks a structurally unreachable rival as null", () => {
    const projection = project(
      SHOWS_BY_ID.showkpop,
      { digital: 0, physical: 0, sns: 0, preVote: 0 },
      { digital: 100, physical: 100, sns: 100, preVote: 100 },
      emptyPlan,
    );
    expect(projection.requiredVotes).toBeNull();
    expect(projection.extraVotes).toBe(0);
  });

  it("needs votes to pass the cutoff when behind", () => {
    const projection = project(
      SHOWS_BY_ID.mcountdown,
      { digital: 44, physical: 44, sns: 44, preVote: 44 },
      { digital: 56, physical: 56, sns: 56, preVote: 56 },
      emptyPlan,
    );
    expect(projection.status).toBe("behind");
    expect(projection.requiredVotes).not.toBeNull();
    expect(projection.extraVotes).toBeGreaterThan(0);
    expect(projection.extraCostUsd).toBeGreaterThan(0);
  });

  it("does not ask for votes when already ahead", () => {
    const plan = buildVotePlan(
      { ...DEFAULT_STATE.free, mnetplus: 0 },
      20,
      SHOWS_BY_ID.mcountdown,
      180,
    );
    const projection = project(
      SHOWS_BY_ID.mcountdown,
      { digital: 80, physical: 80, sns: 80, preVote: 80 },
      { digital: 40, physical: 40, sns: 40, preVote: 40 },
      plan,
    );
    expect(projection.status).toBe("ahead");
    expect(projection.extraVotes).toBe(0);
    expect(projection.requiredVotes).toBe(projection.votes);
  });
});

describe("status bands", () => {
  it("uses 45–55 as the tie band", () => {
    expect(statusFromConfidence(44.9)).toBe("behind");
    expect(statusFromConfidence(45)).toBe("close");
    expect(statusFromConfidence(50)).toBe("close");
    expect(statusFromConfidence(55)).toBe("close");
    expect(statusFromConfidence(55.1)).toBe("ahead");
  });
});

describe("vote plan", () => {
  it("splits a dual-purpose Mubeat wallet by vote weight", () => {
    const split = platformFreeVotesForShow(
      "mubeat",
      SHOWS_BY_ID.musiccore,
      6_000,
    );
    // Music Core is 5% pre-vote and 5% live, so credits split 50/50:
    // 3,000 / 3 = 1,000 pre-votes and 3,000 / 30 = 100 live votes.
    expect(split).toEqual({ preVote: 1_000, liveVote: 100 });
  });

  it("uses Mubeat tickets as one pre-vote each", () => {
    const split = platformFreeVotesForShow(
      "mubeattickets",
      SHOWS_BY_ID.showkpop,
      10,
    );
    expect(split).toEqual({ preVote: 10, liveVote: 0 });
  });

  it("caps the SHOW K-POP ticket wallet at the daily maximum", () => {
    expect(PLATFORMS.mubeattickets.maxCredits).toBe(10);
    expect(PLATFORMS.mubeattickets.preVoteCost).toBe(1);
    expect(PLATFORMS.mubeattickets.farmingTip).toContain("5 ads = 1 ticket");
  });

  it("splits Mnet Plus direct ads when the show has pre and live vote", () => {
    const split = platformFreeVotesForShow(
      "mnetplus",
      SHOWS_BY_ID.showkpop,
      0,
    );
    expect(split).toEqual({
      preVote: PLATFORMS.mnetplus.directPreVotes,
      liveVote: PLATFORMS.mnetplus.directLiveVotes,
    });
  });

  it("uses the daily allowance when the show has no live category", () => {
    const split = platformFreeVotesForShow(
      "mnetplus",
      SHOWS_BY_ID.mcountdown,
      0,
    );
    expect(split).toEqual({ preVote: 6, liveVote: 0 });
  });

  it("keeps free and paid votes separate", () => {
    const plan = buildVotePlan(
      { ...DEFAULT_STATE.free, mnetplus: 0 },
      10,
      SHOWS_BY_ID.mcountdown,
      180,
    );
    expect(plan.free).toBe(6);
    expect(plan.paid).toBe(1_800);
    expect(plan.total).toBe(1_806);
    expect(plan.total).toBe(plan.preVote.total + plan.liveVote.total);
  });
});

describe("currency", () => {
  it("round-trips USD and EUR", () => {
    expect(fromUsd(100, "USD")).toBe(100);
    expect(toUsd(92, "EUR")).toBeCloseTo(100, 6);
    expect(fromUsd(toUsd(50, "EUR"), "EUR")).toBeCloseTo(50, 6);
  });
});

describe("recommendations", () => {
  it("returns one row per show and picks the highest score", () => {
    const recommendations = buildRecommendations(DEFAULT_STATE);
    expect(recommendations).toHaveLength(7);
    const best = bestPick(recommendations);
    const highest = Math.max(
      ...recommendations.map((item) => item.projection.confidence),
    );
    expect(best.projection.confidence).toBe(highest);
  });
});
