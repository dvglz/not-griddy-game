# Scope N1 Plan: NBA Daily Squad Puzzle (Core Loop)

## Summary

Build a greenfield, mobile-first web prototype in `TypeScript + React + Vite` that ships the complete core puzzle loop only:

1. 7 rounds, 3 cards per round, pick 1.
2. Place/swap drafted players on a 7-slot network board.
3. Score from talent + adjacency chemistry.
4. Show end-of-run score breakdown.

N1 explicitly excludes leaderboard, sharing, progression, and adaptive/smart drafting layers.

## Locked Product Decisions

- Scope boundary: `Core Loop Only`.
- Board topology: support `A` and `B`, with hidden debug toggle (not player-facing).
- Medium links: `draft class + conference`.
- Strong links: `current teammates only`.
- Set bonuses: `none` in N1.
- Talent display: show tier badge only (no exact power number on card).
- Player pool size: ~84 curated players.
- Daily behavior: deterministic date-seeded puzzle.
- Daily reset timezone: `US Eastern`.
- Input model: support both tap-to-place and drag-and-drop.
- Testing bar: Playwright smoke + scoring unit tests.
- Data source: curated static JSON in repo.

## Public Interfaces / Types / Contracts

- `Player`
- Fields: `id`, `name`, `teamId`, `conference`, `draftClass`, `talentScore`, `tier`, `roleTags[]`.
- `BoardType = "A" | "B"`.
- `AdjacencyMap` for board A and B.
- `RunSeedContext`
- Fields: `dateKeyET`, `boardType`, `rngSeed`.
- `RoundOffer`
- Fields: `round`, `options: Player[3]`.
- `PlacementState`
- Fields: `slotId -> playerId | null`.
- `ScoreBreakdown`
- Fields: `talentTotal`, `strongLinks`, `mediumLinks`, `chemistryTotal`, `bonusTotal` (always `0` in N1), `finalTotal`.

Runtime hooks (for deterministic automation):

- `window.render_game_to_text(): string`
- `window.advanceTime(ms): void`

## Game Rules to Implement

- 7 rounds, each round has 3 unique cards.
- No duplicate player offered within the same run.
- Picked card is locked into roster; placement is always rearrangeable.
- Chemistry link counts only when both players are on adjacent slots.
- Strong link rule: same `teamId` => `+8`.
- Medium link rule: same `draftClass` OR same `conference` => `+4`.
- Score formula: `Final = Talent + Chemistry` (`Bonuses = 0` in N1).
- Pack quality guardrail: prevent 3 dead low-value packs via minimum per-pack quality constraint.

## Draft Generation (N1 Simplicity)

- Deterministic RNG seeded by US Eastern date key.
- Pre-generate all 7 packs at run start.
- Composition heuristic per pack:
- One synergy-leaning option (matches current picked profile when possible).
- One talent-leaning option.
- One flexible option.
- Exclude already offered/picked players to maintain run uniqueness.
- No adaptive lane system in N1.

## UX / Flow

- Screen states: `Start -> Draft -> Results`.
- Draft UI:
- Current board.
- 3-card offer row.
- Selected-card preview highlights (`green` strong, `yellow` medium).
- Placement by tap or drag.
- Results UI:
- Total score.
- Talent total.
- Strong link count.
- Medium link count.
- Chemistry subtotal.
- Board used (A/B).

## Implementation Work Plan

1. Bootstrap app and routing/state shell in React + TS.
2. Add static data layer (`players.json`) with ~84 curated players + validation.
3. Implement board models (A/B) and adjacency utilities.
4. Build deterministic seed + RNG utilities (US Eastern date key).
5. Implement offer generator with uniqueness and pack quality constraints.
6. Implement draft state machine and pick flow.
7. Implement board placement engine (tap + drag + swap).
8. Implement scoring engine + breakdown output.
9. Build start/draft/results UI with mobile-first layout.
10. Add hidden debug board toggle (query param or debug control).
11. Expose `render_game_to_text` and `advanceTime`.
12. Add tests and Playwright smoke scenarios.

## Test Cases and Scenarios

- Unit tests:
- Score calculation for known board fixtures (A and B).
- Adjacency-only link counting correctness.
- Strong vs medium precedence handling.
- Deterministic daily seed reproducibility (same ET date => same run).
- No duplicate players in run.
- Pack guardrail compliance.
- Playwright smoke:
- Start run, complete 7 picks, place all players, reach results.
- Tap placement flow works end-to-end.
- Drag placement flow works end-to-end.
- Board swap/rearrangement updates score preview/final score.
- Board A/B debug toggle both playable.
- Acceptance criteria:
- Full run is completable on mobile viewport without blocking UI issues.
- Final breakdown is internally consistent with computed score.
- No console errors in smoke flow.

## Assumptions and Defaults

- Daily is keyed to US Eastern date, not device local date.
- N1 is single-device local state only (no backend persistence).
- Former teammate chemistry is deferred beyond N1.
- Set bonuses are intentionally disabled for N1 balancing clarity.
- Tier badge mapping is internal and stable for this milestone.
