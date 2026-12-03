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
  rivalDigital: number,
  rivalPhysical: number,
  rivalSns: number,
): ArtistProfile {
  return {
    strengths: { digital, physical, sns },
    rival: { digital: rivalDigital, physical: rivalPhysical, sns: rivalSns },
  };
}

export const PRESET_GROUPS: PresetGroup[] = [
  {
    id: "ive",
    name: "IVE",
    profile: starterProfile(66, 58, 72, 85, 34, 54),
  },
  {
    id: "exo-kase",
    name: "EXO-KASE",
    profile: starterProfile(84, 76, 70, 80, 82, 64),
  },
  {
    id: "riize",
    name: "RIIZE",
    profile: starterProfile(79, 68, 82, 83, 60, 74),
  },
  {
    id: "plave",
    name: "PLAVE",
    profile: starterProfile(86, 44, 78, 81, 58, 72),
  },
  {
    id: "taeyeon",
    name: "TAEYEON",
    profile: starterProfile(90, 50, 76, 82, 46, 66),
  },
  {
    id: "nct-dream",
    name: "NCT DREAM",
    profile: starterProfile(75, 90, 72, 84, 86, 70),
  },
  {
    id: "txt",
    name: "TXT",
    profile: starterProfile(81, 78, 80, 86, 72, 76),
  },
  {
    id: "ateez",
    name: "ATEEZ",
    profile: starterProfile(73, 92, 76, 81, 84, 72),
  },
  {
    id: "enhypen",
    name: "ENHYPEN",
    profile: starterProfile(76, 86, 78, 85, 80, 74),
  },
  {
    id: "rescene",
    name: "RESCENE",
    profile: starterProfile(54, 40, 60, 70, 36, 54),
  },
  {
    id: "illit",
    name: "ILLIT",
    profile: starterProfile(72, 48, 76, 77, 42, 66),
  },
  {
    id: "tws",
    name: "TWS",
    profile: starterProfile(61, 54, 66, 75, 48, 62),
  },
  {
    id: "p1harmony",
    name: "P1Harmony",
    profile: starterProfile(68, 64, 72, 78, 56, 68),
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
  strengths: {
    digital: 66,
    physical: 58,
    sns: 72,
  },
  competitor: {
    digital: 85,
    physical: 34,
    sns: 54,
  },
};
