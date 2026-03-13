import type { BoardDefinition, BoardType, SlotId } from "./types";

const A_ADJACENCY: Record<SlotId, SlotId[]> = {
  1: [2, 3, 4],
  2: [1, 3, 5],
  3: [1, 2, 4, 5, 6],
  4: [1, 3, 6],
  5: [2, 3, 6],
  6: [3, 4, 5, 7],
  7: [6],
};

const B_ADJACENCY: Record<SlotId, SlotId[]> = {
  1: [2, 4],
  2: [1, 3, 4],
  3: [2, 4],
  4: [1, 2, 3, 5, 6, 7],
  5: [4, 6],
  6: [4, 5, 7],
  7: [4, 6],
};

const A_SLOTS = [
  { id: 1, x: 160, y: 44 },
  { id: 2, x: 78, y: 118 },
  { id: 3, x: 160, y: 128 },
  { id: 4, x: 242, y: 118 },
  { id: 5, x: 120, y: 212 },
  { id: 6, x: 200, y: 212 },
  { id: 7, x: 200, y: 300 },
] as const;

const B_SLOTS = [
  { id: 1, x: 82, y: 68 },
  { id: 2, x: 160, y: 68 },
  { id: 3, x: 238, y: 68 },
  { id: 4, x: 160, y: 154 },
  { id: 5, x: 82, y: 240 },
  { id: 6, x: 160, y: 240 },
  { id: 7, x: 238, y: 240 },
] as const;

function toEdges(adjacency: Record<SlotId, SlotId[]>): Array<[SlotId, SlotId]> {
  const edges: Array<[SlotId, SlotId]> = [];
  for (const [slotText, neighbors] of Object.entries(adjacency)) {
    const slot = Number(slotText) as SlotId;
    for (const neighbor of neighbors) {
      if (slot < neighbor) {
        edges.push([slot, neighbor]);
      }
    }
  }
  return edges;
}

const BOARD_A: BoardDefinition = {
  type: "A",
  slots: [...A_SLOTS],
  adjacency: A_ADJACENCY,
  edges: toEdges(A_ADJACENCY),
};

const BOARD_B: BoardDefinition = {
  type: "B",
  slots: [...B_SLOTS],
  adjacency: B_ADJACENCY,
  edges: toEdges(B_ADJACENCY),
};

export function getBoardDefinition(boardType: BoardType): BoardDefinition {
  return boardType === "A" ? BOARD_A : BOARD_B;
}
