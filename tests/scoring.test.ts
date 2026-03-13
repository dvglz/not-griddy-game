import { describe, expect, it } from "vitest";
import { getBoardDefinition } from "../src/game/boards";
import { evaluateBoard, getPotentialLinksForSlot } from "../src/game/scoring";
import type { PlacementState, Player } from "../src/game/types";

const players: Player[] = [
  {
    id: "p1",
    name: "Alpha One",
    teamId: "AAA",
    conference: "East",
    draftClass: 2018,
    talentScore: 20,
    tier: "B",
    roleTags: ["Guard"],
  },
  {
    id: "p2",
    name: "Alpha Two",
    teamId: "AAA",
    conference: "West",
    draftClass: 2021,
    talentScore: 21,
    tier: "A",
    roleTags: ["Wing"],
  },
  {
    id: "p3",
    name: "Gamma Three",
    teamId: "BBB",
    conference: "East",
    draftClass: 2018,
    talentScore: 19,
    tier: "B",
    roleTags: ["Big"],
  },
  {
    id: "p4",
    name: "Alpha Four",
    teamId: "AAA",
    conference: "East",
    draftClass: 2020,
    talentScore: 18,
    tier: "B",
    roleTags: ["Guard"],
  },
];

const playerById = new Map(players.map((player) => [player.id, player]));

describe("evaluateBoard", () => {
  it("scores talent and adjacency links correctly", () => {
    const board = getBoardDefinition("A");
    const placements: PlacementState = {
      1: "p1",
      2: "p2",
      3: "p3",
      4: null,
      5: null,
      6: null,
      7: null,
    };

    const score = evaluateBoard(board, placements, playerById);

    expect(score.talentTotal).toBe(60);
    expect(score.strongLinks).toBe(1);
    expect(score.mediumLinks).toBe(1);
    expect(score.chemistryTotal).toBe(12);
    expect(score.finalTotal).toBe(72);
  });

  it("computes potential strong/medium links for an empty slot", () => {
    const board = getBoardDefinition("A");
    const placements: PlacementState = {
      1: "p1",
      2: null,
      3: "p3",
      4: null,
      5: null,
      6: null,
      7: null,
    };

    const potential = getPotentialLinksForSlot(board, 4, players[3], placements, playerById);

    expect(potential.strong).toBe(1);
    expect(potential.medium).toBe(1);
  });
});
