export type Currency = "USD" | "EUR";

export type DataStatus = "sample" | "verified";

export type TabId = "simulator" | "wallet" | "share";

export type PlatformId =
  | "mubeat"
  | "mubeattickets"
  | "muniverse"
  | "linc"
  | "higher"
  | "idolchamp"
  | "fancast"
  | "mnetplus";

export type ShowId =
  | "mcountdown"
  | "musicbank"
  | "inkigayo"
  | "showchampion"
  | "theshow"
  | "musiccore"
  | "showkpop";

export type CategoryKey =
  | "digital"
  | "physical"
  | "sns"
  | "broadcast"
  | "onAir"
  | "viewerCommittee"
  | "preVote"
  | "liveVote"
  | "globalVote"
  | "kchartVote";

export type StrengthKey = "digital" | "physical" | "sns" | "preVote";

export type RivalRole = "cutoff" | "target";

export type RivalProfile = {
  name: string;
  key: string;
  strengths: Record<StrengthKey, number>;
};

export type RivalSet = Record<RivalRole, RivalProfile>;

export type SlotCounts = Record<ShowId, number>;

export type Show = {
  id: ShowId;
  name: string;
  short: string;
  network?: string;
  voteNote?: string;
  wallets: PlatformId[];
  paidVotesPerUsd: number;
  weights: Partial<Record<CategoryKey, number>>;
};

export type Platform = {
  id: PlatformId;
  name: string;
  currency: string;
  unit?: string;
  venue: string;
  preVoteCost: number | null;
  liveVoteCost: number | null;
  farmingTip: string;
  saveable: boolean;
  directDailyVotes?: number;
  directPreVotes?: number;
  directLiveVotes?: number;
  directNote?: string;
  creditStep: number;
  maxCredits: number;
};

export type FreeCredits = Record<PlatformId, number>;

export type PaidRates = Record<ShowId, number>;

export type ShowSpend = Record<ShowId, number>;

export type AppState = {
  groupName: string;
  groupKey: string;
  rivals: RivalSet;
  currency: Currency;
  budget: number;
  spend: ShowSpend;
  free: FreeCredits;
  showId: ShowId;
  strengths: Record<StrengthKey, number>;
  paidRates: PaidRates;
  slots: SlotCounts;
  dataStatus: DataStatus;
  dataUpdatedAt: string | null;
};

export type Status = "behind" | "close" | "ahead";

export type ScoreRow = {
  key: CategoryKey;
  label: string;
  weight: number;
  you: number;
  rival: number;
  youPoints: number;
  rivalPoints: number;
  isVote: boolean;
};

export type VoteBucket = {
  free: number;
  paid: number;
  total: number;
};

export type VotePlan = {
  total: number;
  free: number;
  paid: number;
  preVote: VoteBucket;
  liveVote: VoteBucket;
};

export type Projection = {
  show: Show;
  votes: number;
  votePlan: VotePlan;
  confidence: number;
  fandomConfidence: number;
  planDelta: number;
  scoreYou: number;
  scoreRival: number;
  gap: number;
  status: Status;
  rows: ScoreRow[];
  requiredVotes: number | null;
  extraVotes: number;
  extraCostUsd: number;
};

export type ShowRecommendation = {
  show: Show;
  projection: Projection;
  cutoff: Projection;
  eligible: boolean;
  availableVotes: number;
  votes: number;
};
