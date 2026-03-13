export type Conference = "East" | "West";
export type Tier = "S" | "A" | "B" | "C" | "D";
export type RoleTag = "Guard" | "Wing" | "Big";
export type BoardType = "A" | "B";
export type SlotId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Player {
  id: string;
  name: string;
  teamId: string;
  conference: Conference;
  draftClass: number;
  talentScore: number;
  tier: Tier;
  roleTags: RoleTag[];
}

export interface SlotLayout {
  id: SlotId;
  x: number;
  y: number;
}

export interface BoardDefinition {
  type: BoardType;
  slots: SlotLayout[];
  adjacency: Record<SlotId, SlotId[]>;
  edges: Array<[SlotId, SlotId]>;
}

export interface RoundOffer {
  round: number;
  options: Player[];
}

export type PlacementState = Record<SlotId, string | null>;

export interface ScoreBreakdown {
  talentTotal: number;
  strongLinks: number;
  mediumLinks: number;
  chemistryTotal: number;
  bonusTotal: number;
  finalTotal: number;
}

export interface RunSeedContext {
  dateKeyET: string;
  boardType: BoardType;
  rngSeed: number;
}

export interface GeneratedRun {
  offers: RoundOffer[];
  context: RunSeedContext;
}
