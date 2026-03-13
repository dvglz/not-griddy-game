import type { BoardType, PlacementState, SlotId } from "./types";

export function createEmptyPlacements(): PlacementState {
  return {
    1: null,
    2: null,
    3: null,
    4: null,
    5: null,
    6: null,
    7: null,
  };
}

export function findSlotForPlayer(placements: PlacementState, playerId: string): SlotId | null {
  for (const [slotText, placedPlayerId] of Object.entries(placements)) {
    if (placedPlayerId === playerId) {
      return Number(slotText) as SlotId;
    }
  }
  return null;
}

export function boardIsFilled(placements: PlacementState): boolean {
  return Object.values(placements).every((playerId) => Boolean(playerId));
}

export function getBoardTypeFromQuery(): { boardType: BoardType; debugEnabled: boolean } {
  const params = new URLSearchParams(window.location.search);
  const debugEnabled = params.get("debug") === "1";
  const boardParam = params.get("board");
  const boardType: BoardType = boardParam === "B" ? "B" : "A";
  return { boardType, debugEnabled };
}
