import type {
  AppState,
  CategoryKey,
  PaidRates,
  Platform,
  PlatformId,
  Show,
  ShowId,
  ShowSpend,
  StrengthKey,
} from "./types";

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  digital: "Digital",
  physical: "Physical",
  sns: "SNS",
  broadcast: "Broadcast",
  onAir: "On-air",
  viewerCommittee: "Viewer committee",
  preVote: "Pre-vote",
  liveVote: "Live vote",
  globalVote: "Global vote",
  kchartVote: "K-Chart vote",
};

export const VOTE_CATEGORIES: CategoryKey[] = [
  "preVote",
  "liveVote",
  "globalVote",
  "kchartVote",
];

export const PRE_VOTE_CATEGORIES: CategoryKey[] = [
  "preVote",
  "globalVote",
  "kchartVote",
];

export const MAX_BUDGET = 1_000;
export const MAX_ALLOCATION = 2_000_000;
export const MIN_PAID_RATE = 10;
export const MAX_PAID_RATE = 1_000;

export const PLATFORMS: Record<PlatformId, Platform> = {
  mubeat: {
    id: "mubeat",
    name: "Mubeat",
    currency: "Heart Beats",
    venue: "Music Core · Pre & Live",
    preVoteCost: 3,
    liveVoteCost: 30,
    farmingTip: "3/ad · ~80–100 ads/day (240–300 Beats)",
    saveable: true,
    creditStep: 3,
    maxCredits: 30_000,
  },
  mubeattickets: {
    id: "mubeattickets",
    name: "Mubeat Tickets",
    currency: "Tickets",
    unit: "ticket",
    venue: "SHOW K-POP · Pre-Vote",
    preVoteCost: 1,
    liveVoteCost: null,
    farmingTip: "5 ads = 1 ticket · up to 50 ads/day (10 tickets)",
    saveable: true,
    creditStep: 1,
    maxCredits: 10,
  },
  muniverse: {
    id: "muniverse",
    name: "Muniverse",
    currency: "Ad Lumys",
    venue: "Show! Music Core · Pre & Live",
    preVoteCost: 5,
    liveVoteCost: 50,
    farmingTip: "25 ads/day cap",
    saveable: true,
    creditStep: 5,
    maxCredits: 2_500,
  },
  linc: {
    id: "linc",
    name: "LiNC",
    currency: "Fan Points",
    venue: "Inkigayo · Pre-Vote",
    preVoteCost: 15,
    liveVoteCost: null,
    farmingTip: "6/ad · 30 ads/day (180 pts = 12 votes)",
    saveable: true,
    creditStep: 15,
    maxCredits: 18_000,
  },
  higher: {
    id: "higher",
    name: "Higher",
    currency: "Rubies",
    venue: "Inkigayo · Live Vote",
    preVoteCost: null,
    liveVoteCost: 50,
    farmingTip: "1/ad · 50 ads/day (50 Rubies = 1 live vote)",
    saveable: true,
    creditStep: 50,
    maxCredits: 5_000,
  },
  idolchamp: {
    id: "idolchamp",
    name: "Idol Champ",
    currency: "Ruby Chamsims",
    venue: "Show Champion · Pre-Vote",
    preVoteCost: 2,
    liveVoteCost: null,
    farmingTip: "Roulette avg 2–4/ad · 10 ads/day (~10–20 votes)",
    saveable: true,
    creditStep: 2,
    maxCredits: 4_000,
  },
  fancast: {
    id: "fancast",
    name: "Fancast",
    currency: "Blue Hearts",
    venue: "Music Bank · Pre-Vote",
    preVoteCost: 50,
    liveVoteCost: null,
    farmingTip: "Ad station · ~2–4 pre-votes/day",
    saveable: true,
    creditStep: 50,
    maxCredits: 20_000,
  },
  mnetplus: {
    id: "mnetplus",
    name: "Mnet Plus",
    currency: "Direct Ad Votes",
    venue: "M Countdown · Pre & Live",
    preVoteCost: null,
    liveVoteCost: null,
    farmingTip: "Direct ads only · credits cannot be saved",
    saveable: false,
    directDailyVotes: 6,
    directPreVotes: 5,
    directLiveVotes: 1,
    directNote:
      "Direct Ad Votes only: 5 ads/day during Pre-Voting (5 votes) + 1 ad during Live Show (1 vote)",
    creditStep: 1,
    maxCredits: 0,
  },
};

export const PLATFORM_ORDER: PlatformId[] = [
  "mubeat",
  "mubeattickets",
  "muniverse",
  "linc",
  "higher",
  "idolchamp",
  "fancast",
  "mnetplus",
];

export type ArtistProfile = {
  strengths: Record<StrengthKey, number>;
  rival: Record<StrengthKey, number>;
};

export type PresetGroup = {
  id: string;
  name: string;
  profile: ArtistProfile;
};

function starterProfile(
  digital: number,
  physical: number,
  sns: number,
  preVote: number,
  rivalDigital: number,
  rivalPhysical: number,
  rivalSns: number,
  rivalPreVote: number,
): ArtistProfile {
  return {
    strengths: { digital, physical, sns, preVote },
    rival: {
      digital: rivalDigital,
      physical: rivalPhysical,
      sns: rivalSns,
      preVote: rivalPreVote,
    },
  };
}

export const PRESET_GROUPS: PresetGroup[] = [
  {
    id: "ive",
    name: "IVE",
    profile: starterProfile(66.4, 58.2, 72.8, 62.4, 85.1, 34.4, 54.2, 71.2),
  },
  {
    id: "exo-kase",
    name: "EXO-KASE",
    profile: starterProfile(84.3, 76.1, 69.8, 81.6, 80.2, 82.4, 63.7, 79.3),
  },
  {
    id: "riize",
    name: "RIIZE",
    profile: starterProfile(79.2, 68.4, 81.6, 76.8, 83.1, 60.3, 74.2, 80.1),
  },
  {
    id: "plave",
    name: "PLAVE",
    profile: starterProfile(86.4, 44.2, 77.9, 83.2, 80.8, 58.1, 71.6, 78.4),
  },
  {
    id: "taeyeon",
    name: "TAEYEON",
    profile: starterProfile(90.2, 49.6, 76.3, 87.5, 81.9, 46.4, 66.1, 80.6),
  },
  {
    id: "nct-dream",
    name: "NCT DREAM",
    profile: starterProfile(75.4, 89.7, 72.1, 73.9, 84.2, 86.3, 70.4, 82.7),
  },
  {
    id: "txt",
    name: "TXT",
    profile: starterProfile(81.3, 78.2, 80.4, 79.4, 86.1, 71.8, 75.6, 83.6),
  },
  {
    id: "ateez",
    name: "ATEEZ",
    profile: starterProfile(72.8, 91.6, 75.9, 71.8, 80.7, 83.9, 71.8, 78.9),
  },
  {
    id: "enhypen",
    name: "ENHYPEN",
    profile: starterProfile(76.1, 85.8, 78.3, 74.3, 84.7, 80.2, 73.6, 82.1),
  },
  {
    id: "rescene",
    name: "RESCENE",
    profile: starterProfile(54.3, 40.2, 60.4, 51.7, 70.1, 35.7, 53.8, 68.4),
  },
  {
    id: "illit",
    name: "ILLIT",
    profile: starterProfile(71.6, 48.3, 75.8, 69.8, 77.2, 41.9, 65.7, 75.2),
  },
  {
    id: "tws",
    name: "TWS",
    profile: starterProfile(61.4, 53.8, 66.2, 59.6, 75.3, 47.6, 61.8, 72.8),
  },
  {
    id: "p1harmony",
    name: "P1Harmony",
    profile: starterProfile(68.2, 64.1, 72.4, 66.5, 78.1, 55.8, 67.9, 75.3),
  },
];

export const PRESET_GROUPS_BY_ID = Object.fromEntries(
  PRESET_GROUPS.map((group) => [group.id, group]),
) as Record<string, PresetGroup>;

export const EUR_PER_USD = 0.92;

export const SHOWS: Show[] = [
  {
    id: "mcountdown",
    name: "M Countdown",
    short: "M Countdown",
    wallets: ["mnetplus"],
    paidVotesPerUsd: 180,
    weights: {
      digital: 50,
      physical: 15,
      sns: 10,
      globalVote: 15,
      broadcast: 10,
    },
  },
  {
    id: "musicbank",
    name: "Music Bank",
    short: "Music Bank",
    wallets: ["fancast"],
    paidVotesPerUsd: 400,
    weights: {
      digital: 60,
      physical: 5,
      broadcast: 20,
      kchartVote: 10,
      sns: 5,
    },
  },
  {
    id: "inkigayo",
    name: "Inkigayo",
    short: "Inkigayo",
    wallets: ["linc", "higher"],
    paidVotesPerUsd: 300,
    weights: {
      digital: 55,
      physical: 10,
      sns: 20,
      onAir: 5,
      preVote: 5,
      liveVote: 5,
    },
  },
  {
    id: "showchampion",
    name: "Show Champion",
    short: "Show Champion",
    wallets: ["idolchamp"],
    paidVotesPerUsd: 320,
    weights: {
      digital: 35,
      physical: 15,
      preVote: 20,
      broadcast: 20,
      sns: 10,
    },
  },
  {
    id: "theshow",
    name: "The Show",
    short: "The Show",
    wallets: [],
    paidVotesPerUsd: 250,
    weights: {
      digital: 40,
      physical: 10,
      sns: 20,
      broadcast: 15,
      preVote: 5,
      liveVote: 10,
    },
  },
  {
    id: "musiccore",
    name: "Music Core",
    short: "Music Core",
    wallets: ["mubeat", "muniverse"],
    paidVotesPerUsd: 400,
    weights: {
      digital: 50,
      physical: 10,
      sns: 10,
      broadcast: 10,
      viewerCommittee: 10,
      preVote: 5,
      liveVote: 5,
    },
  },
  {
    id: "showkpop",
    name: "SHOW K-POP",
    short: "SHOW K-POP",
    network: "Arirang TV • Mon",
    voteNote:
      "Pre-vote uses Mubeat tickets: 5 ads = 1 ticket, up to 50 ads a day (10 tickets). Pre-Vote and Live Vote together are 30% of the score.",
    wallets: ["mubeattickets"],
    paidVotesPerUsd: 300,
    weights: {
      digital: 45,
      preVote: 15,
      liveVote: 15,
      physical: 10,
      sns: 10,
      broadcast: 5,
    },
  },
];

export const SHOWS_BY_ID = Object.fromEntries(
  SHOWS.map((show) => [show.id, show]),
) as Record<ShowId, Show>;

export const SHOW_SLOTS: Record<ShowId, number> = {
  mcountdown: 2,
  musicbank: 2,
  showkpop: 2,
  theshow: 3,
  musiccore: 3,
  inkigayo: 3,
  showchampion: 5,
};

export const DEFAULT_STATE: AppState = {
  groupName: "IVE",
  groupKey: "ive",
  rivals: {
    cutoff: {
      name: "Cutoff rival",
      key: "custom",
      strengths: { ...PRESET_GROUPS_BY_ID.rescene.profile.strengths },
    },
    target: {
      name: "Main rival",
      key: "custom",
      strengths: { ...PRESET_GROUPS_BY_ID.ive.profile.rival },
    },
  },
  currency: "USD",
  budget: 60,
  spend: Object.fromEntries(SHOWS.map((show) => [show.id, 0])) as ShowSpend,
  free: {
    mubeat: 18_000,
    mubeattickets: 10,
    muniverse: 2_000,
    linc: 6_000,
    higher: 300,
    idolchamp: 600,
    fancast: 15_000,
    mnetplus: 0,
  },
  showId: "mcountdown",
  strengths: { ...PRESET_GROUPS_BY_ID.ive.profile.strengths },
  paidRates: Object.fromEntries(
    SHOWS.map((show) => [show.id, show.paidVotesPerUsd]),
  ) as PaidRates,
  slots: { ...SHOW_SLOTS },
  dataStatus: "sample",
  dataUpdatedAt: null,
};
