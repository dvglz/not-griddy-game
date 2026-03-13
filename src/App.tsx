import { useEffect, useMemo, useState, type DragEvent } from "react";
import { PLAYERS, PLAYER_BY_ID } from "./data/players";
import { getBoardDefinition } from "./game/boards";
import { generateDailyRun } from "./game/generator";
import { evaluateBoard, getPotentialLinksForSlot } from "./game/scoring";
import { boardIsFilled, createEmptyPlacements, findSlotForPlayer, getBoardTypeFromQuery } from "./game/state";
import type { BoardType, Player, SlotId } from "./game/types";

type GameMode = "start" | "draft" | "results";

interface DragPayload {
  playerId: string;
  pending: boolean;
}

function getTierLabel(player: Player): string {
  return `Tier ${player.tier}`;
}

function shortName(player: Player): string {
  const parts = player.name.split(" ");
  if (parts.length < 2) {
    return player.name;
  }
  return `${parts[0][0]}. ${parts.slice(1).join(" ")}`;
}

function App() {
  const query = useMemo(() => getBoardTypeFromQuery(), []);

  const [mode, setMode] = useState<GameMode>("start");
  const [boardType, setBoardType] = useState<BoardType>(query.boardType);
  const [roundIndex, setRoundIndex] = useState(0);
  const [offers, setOffers] = useState<ReturnType<typeof generateDailyRun>["offers"]>([]);
  const [seedDateKey, setSeedDateKey] = useState("");
  const [seedValue, setSeedValue] = useState(0);

  const [pickedPlayerIds, setPickedPlayerIds] = useState<string[]>([]);
  const [placements, setPlacements] = useState(createEmptyPlacements());

  const [pendingPlacementId, setPendingPlacementId] = useState<string | null>(null);
  const [selectedPlacedPlayerId, setSelectedPlacedPlayerId] = useState<string | null>(null);
  const [highlightedOfferId, setHighlightedOfferId] = useState<string | null>(null);
  const [keyboardOfferIndex, setKeyboardOfferIndex] = useState(0);
  const [keyboardSlotFocus, setKeyboardSlotFocus] = useState<SlotId | null>(null);

  const [virtualTimeMs, setVirtualTimeMs] = useState(0);

  const board = useMemo(() => getBoardDefinition(boardType), [boardType]);
  const score = useMemo(() => evaluateBoard(board, placements, PLAYER_BY_ID), [board, placements]);

  const currentOffer = offers[roundIndex] ?? null;

  const highlightedCandidate = useMemo(() => {
    const candidateId = pendingPlacementId ?? highlightedOfferId;
    return candidateId ? PLAYER_BY_ID.get(candidateId) ?? null : null;
  }, [highlightedOfferId, pendingPlacementId]);

  const potentialBySlot = useMemo(() => {
    const map = new Map<SlotId, { strong: number; medium: number }>();
    if (!highlightedCandidate) {
      return map;
    }

    for (const slot of board.slots) {
      if (placements[slot.id]) {
        continue;
      }
      map.set(
        slot.id,
        getPotentialLinksForSlot(board, slot.id, highlightedCandidate, placements, PLAYER_BY_ID),
      );
    }

    return map;
  }, [board, highlightedCandidate, placements]);

  const potentialSummary = useMemo(() => {
    let bestStrong = 0;
    let bestMedium = 0;

    for (const value of potentialBySlot.values()) {
      if (value.strong > bestStrong) {
        bestStrong = value.strong;
      }
      if (value.medium > bestMedium) {
        bestMedium = value.medium;
      }
    }

    return { bestStrong, bestMedium };
  }, [potentialBySlot]);

  const startRun = () => {
    const run = generateDailyRun(PLAYERS, boardType);
    setOffers(run.offers);
    setSeedDateKey(run.context.dateKeyET);
    setSeedValue(run.context.rngSeed);
    setRoundIndex(0);
    setPickedPlayerIds([]);
    setPlacements(createEmptyPlacements());
    setPendingPlacementId(null);
    setSelectedPlacedPlayerId(null);
    setHighlightedOfferId(null);
    setKeyboardOfferIndex(0);
    setKeyboardSlotFocus(null);
    setMode("draft");
  };

  const restartToMenu = () => {
    setMode("start");
    setRoundIndex(0);
    setOffers([]);
    setPickedPlayerIds([]);
    setPlacements(createEmptyPlacements());
    setPendingPlacementId(null);
    setSelectedPlacedPlayerId(null);
    setHighlightedOfferId(null);
    setKeyboardOfferIndex(0);
    setKeyboardSlotFocus(null);
  };

  const pickOffer = (playerId: string) => {
    if (!currentOffer || pendingPlacementId) {
      return;
    }
    if (!currentOffer.options.some((player) => player.id === playerId)) {
      return;
    }

    setPickedPlayerIds((prev) => [...prev, playerId]);
    setPendingPlacementId(playerId);
    setHighlightedOfferId(playerId);
    setSelectedPlacedPlayerId(null);
    setKeyboardSlotFocus(null);
  };

  const movePlacedPlayer = (playerId: string, targetSlot: SlotId) => {
    setPlacements((prev) => {
      const sourceSlot = findSlotForPlayer(prev, playerId);
      if (!sourceSlot || sourceSlot === targetSlot) {
        return prev;
      }

      const next = { ...prev };
      const targetPlayer = next[targetSlot];
      next[targetSlot] = playerId;
      next[sourceSlot] = targetPlayer;
      return next;
    });
  };

  const placePendingPlayer = (slotId: SlotId) => {
    if (!pendingPlacementId) {
      return;
    }

    setPlacements((prev) => {
      if (prev[slotId]) {
        return prev;
      }
      return {
        ...prev,
        [slotId]: pendingPlacementId,
      };
    });

    setPendingPlacementId(null);
    setHighlightedOfferId(null);
    setKeyboardSlotFocus(null);

    if (roundIndex === 6) {
      setMode("results");
      setSelectedPlacedPlayerId(null);
      return;
    }

    setKeyboardOfferIndex(0);
    setRoundIndex((prev) => prev + 1);
  };

  const handleSlotTap = (slotId: SlotId) => {
    const occupant = placements[slotId];

    if (pendingPlacementId) {
      if (!occupant) {
        placePendingPlayer(slotId);
      }
      return;
    }

    if (selectedPlacedPlayerId) {
      movePlacedPlayer(selectedPlacedPlayerId, slotId);
      setSelectedPlacedPlayerId(null);
      return;
    }

    if (occupant) {
      setSelectedPlacedPlayerId(occupant);
    }
  };

  const handleRosterTap = (playerId: string) => {
    if (pendingPlacementId && playerId === pendingPlacementId) {
      return;
    }

    setSelectedPlacedPlayerId((prev) => (prev === playerId ? null : playerId));
  };

  const onDragStart = (event: DragEvent, payload: DragPayload) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("application/json", JSON.stringify(payload));
  };

  const onDropSlot = (event: DragEvent, slotId: SlotId) => {
    event.preventDefault();
    const text = event.dataTransfer.getData("application/json");
    if (!text) {
      return;
    }

    let payload: DragPayload;
    try {
      payload = JSON.parse(text) as DragPayload;
    } catch {
      return;
    }

    if (payload.pending) {
      if (pendingPlacementId === payload.playerId && !placements[slotId]) {
        placePendingPlayer(slotId);
      }
      return;
    }

    movePlacedPlayer(payload.playerId, slotId);
    setSelectedPlacedPlayerId(null);
  };

  const renderPlayerChip = (playerId: string) => {
    const player = PLAYER_BY_ID.get(playerId);
    if (!player) {
      return null;
    }

    const slot = findSlotForPlayer(placements, playerId);
    const isPending = pendingPlacementId === playerId;
    const isSelected = selectedPlacedPlayerId === playerId;

    return (
      <button
        key={player.id}
        className={`roster-chip ${isPending ? "pending" : ""} ${isSelected ? "selected" : ""}`}
        onClick={() => handleRosterTap(player.id)}
        draggable={isPending || Boolean(slot)}
        onDragStart={(event) => onDragStart(event, { playerId: player.id, pending: isPending })}
      >
        <span>{shortName(player)}</span>
        <span className="chip-meta">{slot ? `#${slot}` : "unplaced"}</span>
      </button>
    );
  };

  useEffect(() => {
    if (mode !== "draft" || !currentOffer || pendingPlacementId) {
      return;
    }
    setKeyboardOfferIndex(0);
    setHighlightedOfferId(currentOffer.options[0]?.id ?? null);
  }, [currentOffer, mode, pendingPlacementId, roundIndex]);

  useEffect(() => {
    if (!pendingPlacementId) {
      setKeyboardSlotFocus(null);
      return;
    }

    const firstEmpty = board.slots.find((slot) => !placements[slot.id]);
    setKeyboardSlotFocus(firstEmpty?.id ?? null);
  }, [board.slots, pendingPlacementId, placements]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "f") {
        if (document.fullscreenElement) {
          void document.exitFullscreen();
        } else {
          void document.documentElement.requestFullscreen();
        }
      }

      if (event.key.toLowerCase() === "b" && query.debugEnabled && mode === "start") {
        setBoardType((prev) => (prev === "A" ? "B" : "A"));
      }

      if (mode !== "draft") {
        return;
      }

      const key = event.key.toLowerCase();

      if (pendingPlacementId) {
        const emptySlotIds = board.slots
          .map((slot) => slot.id)
          .filter((slotId) => !placements[slotId]);

        if (emptySlotIds.length === 0) {
          return;
        }

        if (["arrowleft", "arrowright", "arrowup", "arrowdown", "enter", " "].includes(key)) {
          event.preventDefault();
        }

        if (key === "arrowleft" || key === "arrowup") {
          const currentIndex = Math.max(0, emptySlotIds.indexOf(keyboardSlotFocus ?? emptySlotIds[0]));
          const nextIndex = (currentIndex - 1 + emptySlotIds.length) % emptySlotIds.length;
          setKeyboardSlotFocus(emptySlotIds[nextIndex]);
          return;
        }

        if (key === "arrowright" || key === "arrowdown") {
          const currentIndex = Math.max(0, emptySlotIds.indexOf(keyboardSlotFocus ?? emptySlotIds[0]));
          const nextIndex = (currentIndex + 1) % emptySlotIds.length;
          setKeyboardSlotFocus(emptySlotIds[nextIndex]);
          return;
        }

        if (key === "enter" || key === " ") {
          placePendingPlayer(keyboardSlotFocus ?? emptySlotIds[0]);
          return;
        }
      }

      if (!currentOffer) {
        return;
      }

      if (["arrowleft", "arrowright", "arrowup", "arrowdown", "enter", " "].includes(key)) {
        event.preventDefault();
      }

      if (key === "arrowleft" || key === "arrowup") {
        const next = (keyboardOfferIndex - 1 + currentOffer.options.length) % currentOffer.options.length;
        setKeyboardOfferIndex(next);
        setHighlightedOfferId(currentOffer.options[next].id);
        return;
      }

      if (key === "arrowright" || key === "arrowdown") {
        const next = (keyboardOfferIndex + 1) % currentOffer.options.length;
        setKeyboardOfferIndex(next);
        setHighlightedOfferId(currentOffer.options[next].id);
        return;
      }

      if (key === "enter" || key === " ") {
        const candidate = currentOffer.options[keyboardOfferIndex] ?? currentOffer.options[0];
        pickOffer(candidate.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    board.slots,
    currentOffer,
    keyboardOfferIndex,
    keyboardSlotFocus,
    mode,
    pendingPlacementId,
    placements,
    query.debugEnabled,
  ]);

  useEffect(() => {
    window.advanceTime = (ms: number) => {
      setVirtualTimeMs((prev) => prev + Math.max(0, Math.floor(ms)));
    };
  }, []);

  useEffect(() => {
    window.render_game_to_text = () => {
      const payload = {
        mode,
        boardType,
        round: mode === "draft" ? roundIndex + 1 : null,
        dateKeyET: seedDateKey,
        seed: seedValue,
        coordinateSystem: "board origin at top-left; +x right, +y down",
        slots: board.slots,
        placements,
        pendingPlacementId,
        pickedPlayerIds,
        currentOffer: currentOffer?.options.map((player) => ({
          id: player.id,
          name: player.name,
          teamId: player.teamId,
          tier: player.tier,
        })),
        score,
        virtualTimeMs,
        boardFilled: boardIsFilled(placements),
      };

      return JSON.stringify(payload);
    };
  }, [
    board.slots,
    boardType,
    currentOffer,
    mode,
    pendingPlacementId,
    pickedPlayerIds,
    placements,
    roundIndex,
    score,
    seedDateKey,
    seedValue,
    virtualTimeMs,
  ]);

  return (
    <main className="app-shell">
      <section className="game-card">
        <header className="top-bar">
          <h1>NBA Daily Squad Puzzle</h1>
          <div className="top-bar-right">
            <span className="board-pill">Board {boardType}</span>
            {query.debugEnabled && mode === "start" ? (
              <button className="debug-btn" onClick={() => setBoardType((prev) => (prev === "A" ? "B" : "A"))}>
                Toggle Board
              </button>
            ) : null}
          </div>
        </header>

        {mode === "start" ? (
          <section className="panel start-panel">
            <p>Draft 7 players across 7 rounds. Place them on adjacent slots to maximize chemistry.</p>
            <ul>
              <li>Strong links: same current team (+8)</li>
              <li>Medium links: same draft class or conference (+4)</li>
              <li>No set bonuses in N1</li>
            </ul>
            <button id="start-btn" className="primary-btn" onClick={startRun}>
              Start Daily Puzzle
            </button>
            <p className="helper-text">Press <kbd>f</kbd> for fullscreen. Debug board toggle is hidden unless `?debug=1`.</p>
          </section>
        ) : null}

        {mode !== "start" ? (
          <section className="panel draft-layout">
            <div className="board-and-score">
              <div className="status-row">
                <span>{mode === "draft" ? `Round ${roundIndex + 1} / 7` : "Final Board"}</span>
                <span>{mode === "draft" ? `Drafted: ${pickedPlayerIds.length}/7` : "Run Complete"}</span>
              </div>

              {highlightedCandidate ? (
                <p className="helper-text">
                  {highlightedCandidate.name}: best potential <strong>{potentialSummary.bestStrong}</strong> strong / <strong>{potentialSummary.bestMedium}</strong> medium
                </p>
              ) : null}

              <div className="board-wrapper">
                <svg width="320" height="340" className="board-links" aria-hidden="true">
                  {board.edges.map(([slotA, slotB]) => {
                    const a = board.slots.find((slot) => slot.id === slotA)!;
                    const b = board.slots.find((slot) => slot.id === slotB)!;
                    const link = score.links.find(
                      (item) =>
                        (item.slotA === slotA && item.slotB === slotB) ||
                        (item.slotA === slotB && item.slotB === slotA),
                    );
                    const className = link ? `edge ${link.type}` : "edge";

                    return (
                      <line
                        key={`${slotA}-${slotB}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        className={className}
                      />
                    );
                  })}
                </svg>

                {board.slots.map((slot) => {
                  const playerId = placements[slot.id];
                  const player = playerId ? PLAYER_BY_ID.get(playerId) : null;
                  const potential = potentialBySlot.get(slot.id);
                  const potentialClass =
                    potential && potential.strong > 0
                      ? "potential-strong"
                      : potential && potential.medium > 0
                        ? "potential-medium"
                        : "";

                  return (
                    <button
                      key={slot.id}
                      className={`slot-node ${player ? "occupied" : ""} ${potentialClass} ${
                        selectedPlacedPlayerId && selectedPlacedPlayerId === playerId ? "selected" : ""
                      } ${
                        pendingPlacementId && keyboardSlotFocus === slot.id ? "keyboard-focus" : ""
                      }`}
                      style={{ left: `${slot.x}px`, top: `${slot.y}px` }}
                      onClick={() => handleSlotTap(slot.id)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => onDropSlot(event, slot.id)}
                      aria-label={`Slot ${slot.id}`}
                    >
                      <span className="slot-number">{slot.id}</span>
                      {player ? <span className="slot-player">{shortName(player)}</span> : <span className="slot-empty">Empty</span>}
                    </button>
                  );
                })}
              </div>

              <div className="score-grid">
                <div>
                  <span>Talent</span>
                  <strong>{score.talentTotal}</strong>
                </div>
                <div>
                  <span>Strong Links</span>
                  <strong>{score.strongLinks}</strong>
                </div>
                <div>
                  <span>Medium Links</span>
                  <strong>{score.mediumLinks}</strong>
                </div>
                <div>
                  <span>Total</span>
                  <strong>{score.finalTotal}</strong>
                </div>
              </div>
            </div>

            <div className="draft-side">
              {mode === "draft" && currentOffer ? (
                <>
                  <h2>Round Offer</h2>
                  <div className="offer-list">
                    {currentOffer.options.map((player, index) => {
                      const isPicked = pendingPlacementId === player.id;
                      const isLockedOut = Boolean(pendingPlacementId && !isPicked);

                      return (
                        <button
                          key={player.id}
                          className={`offer-card ${highlightedOfferId === player.id ? "highlighted" : ""} ${
                            isPicked ? "picked" : ""
                          } ${isLockedOut ? "locked" : ""} ${
                            !pendingPlacementId && keyboardOfferIndex === index ? "keyboard-focus" : ""
                          }`}
                          onMouseEnter={() => setHighlightedOfferId(player.id)}
                          onMouseLeave={() => {
                            if (!pendingPlacementId) {
                              setHighlightedOfferId(null);
                            }
                          }}
                          onClick={() => pickOffer(player.id)}
                          disabled={isLockedOut}
                        >
                          <div className="offer-head">
                            <strong>{player.name}</strong>
                            <span className={`tier tier-${player.tier.toLowerCase()}`}>{getTierLabel(player)}</span>
                          </div>
                          <div className="offer-meta">
                            <span>{player.teamId}</span>
                            <span>{player.conference}</span>
                            <span>Class {player.draftClass}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : null}

              <h2>Roster</h2>
              <div className="roster-list">
                {pickedPlayerIds.length > 0 ? pickedPlayerIds.map(renderPlayerChip) : <p className="helper-text">No picks yet.</p>}
              </div>

              {pendingPlacementId ? <p className="helper-text">Place the selected player on an empty slot to continue.</p> : null}

              {mode === "results" ? (
                <div className="results-panel">
                  <h2>Final Score</h2>
                  <p className="final-total">{score.finalTotal}</p>
                  <ul>
                    <li>Talent: {score.talentTotal}</li>
                    <li>Strong links: {score.strongLinks} x 8 = {score.strongLinks * 8}</li>
                    <li>Medium links: {score.mediumLinks} x 4 = {score.mediumLinks * 4}</li>
                    <li>Set bonuses: {score.bonusTotal}</li>
                  </ul>
                </div>
              ) : null}

              <div className="action-row">
                {mode === "results" ? (
                  <button className="primary-btn" onClick={startRun}>
                    Play Again
                  </button>
                ) : null}
                <button className="ghost-btn" onClick={restartToMenu}>
                  Back To Start
                </button>
              </div>
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}

export default App;
