import type { BoardDefinition, PlacementState, Player, ScoreBreakdown, SlotId } from "./types";

export type LinkType = "strong" | "medium";

export interface LinkDetail {
  slotA: SlotId;
  slotB: SlotId;
  type: LinkType;
}

export interface PotentialLinks {
  strong: number;
  medium: number;
}

export interface ScoredBoard extends ScoreBreakdown {
  links: LinkDetail[];
}

const STRONG_POINTS = 8;
const MEDIUM_POINTS = 4;

function classifyLink(playerA: Player, playerB: Player): LinkType | null {
  if (playerA.teamId === playerB.teamId) {
    return "strong";
  }
  if (playerA.draftClass === playerB.draftClass || playerA.conference === playerB.conference) {
    return "medium";
  }
  return null;
}

export function evaluateBoard(
  board: BoardDefinition,
  placements: PlacementState,
  playerById: Map<string, Player>,
): ScoredBoard {
  let talentTotal = 0;

  for (const playerId of Object.values(placements)) {
    if (!playerId) {
      continue;
    }
    const player = playerById.get(playerId);
    if (player) {
      talentTotal += player.talentScore;
    }
  }

  let strongLinks = 0;
  let mediumLinks = 0;
  const links: LinkDetail[] = [];

  for (const [slotA, slotB] of board.edges) {
    const playerAId = placements[slotA];
    const playerBId = placements[slotB];

    if (!playerAId || !playerBId) {
      continue;
    }

    const playerA = playerById.get(playerAId);
    const playerB = playerById.get(playerBId);

    if (!playerA || !playerB) {
      continue;
    }

    const type = classifyLink(playerA, playerB);
    if (!type) {
      continue;
    }

    if (type === "strong") {
      strongLinks += 1;
    } else {
      mediumLinks += 1;
    }

    links.push({ slotA, slotB, type });
  }

  const chemistryTotal = strongLinks * STRONG_POINTS + mediumLinks * MEDIUM_POINTS;
  const bonusTotal = 0;
  const finalTotal = talentTotal + chemistryTotal + bonusTotal;

  return {
    talentTotal,
    strongLinks,
    mediumLinks,
    chemistryTotal,
    bonusTotal,
    finalTotal,
    links,
  };
}

export function getPotentialLinksForSlot(
  board: BoardDefinition,
  slotId: SlotId,
  candidate: Player,
  placements: PlacementState,
  playerById: Map<string, Player>,
): PotentialLinks {
  let strong = 0;
  let medium = 0;

  for (const neighbor of board.adjacency[slotId]) {
    const neighborId = placements[neighbor];
    if (!neighborId) {
      continue;
    }
    const neighborPlayer = playerById.get(neighborId);
    if (!neighborPlayer) {
      continue;
    }

    const linkType = classifyLink(candidate, neighborPlayer);
    if (linkType === "strong") {
      strong += 1;
    }
    if (linkType === "medium") {
      medium += 1;
    }
  }

  return { strong, medium };
}
