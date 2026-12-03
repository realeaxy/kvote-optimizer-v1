import type {
  AppState,
  CategoryKey,
  Platform,
  PlatformId,
  Show,
  ShowId,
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

export const PLATFORMS: Record<PlatformId, Platform> = {
  beats: {
    id: "beats",
    name: "Beats",
    app: "Mnet Plus",
    votesPerUsd: 180,
  },
  chamsim: {
    id: "chamsim",
    name: "Chamsim",
    app: "Idol Champ",
    votesPerUsd: 320,
  },
  starplanet: {
    id: "starplanet",
    name: "Star Planet",
    app: "The Show",
    votesPerUsd: 240,
  },
  mubeat: {
    id: "mubeat",
    name: "Mubeat",
    app: "Music Core",
    votesPerUsd: 400,
  },
};

export const PLATFORM_ORDER: PlatformId[] = [
  "beats",
  "chamsim",
  "starplanet",
  "mubeat",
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
    platform: "beats",
    votePool: 24_000,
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
    platform: "mubeat",
    votePool: 22_000,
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
    platform: "chamsim",
    votePool: 28_000,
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
    platform: "chamsim",
    votePool: 16_000,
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
    platform: "starplanet",
    votePool: 12_000,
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
    platform: "mubeat",
    votePool: 24_000,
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
];

export const SHOWS_BY_ID = Object.fromEntries(
  SHOWS.map((show) => [show.id, show]),
) as Record<ShowId, Show>;

export const DEFAULT_STATE: AppState = {
  groupName: "IVE",
  groupKey: "ive",
  currency: "USD",
  budget: 60,
  free: {
    beats: 4_200,
    chamsim: 8_500,
    starplanet: 2_600,
    mubeat: 6_100,
  },
  showId: "mcountdown",
  allocation: 30_000,
  strengths: { ...PRESET_GROUPS_BY_ID.ive.profile.strengths },
  competitor: { ...PRESET_GROUPS_BY_ID.ive.profile.rival },
};
