import { describe, expect, it } from "vitest";
import { PLAYERS } from "../src/data/players";
import { generateDailyRun } from "../src/game/generator";

describe("generateDailyRun", () => {
  it("builds 7 rounds of 3 unique cards and avoids run duplicates", () => {
    const run = generateDailyRun(PLAYERS, "A", new Date("2026-03-12T18:00:00Z"));

    expect(run.offers).toHaveLength(7);

    const ids: string[] = [];
    for (const round of run.offers) {
      expect(round.options).toHaveLength(3);
      const roundIds = round.options.map((option) => option.id);
      expect(new Set(roundIds).size).toBe(3);
      ids.push(...roundIds);
      expect(Math.max(...round.options.map((option) => option.talentScore))).toBeGreaterThan(14);
    }

    expect(new Set(ids).size).toBe(21);
  });

  it("is deterministic for the same date and board", () => {
    const date = new Date("2026-03-12T18:00:00Z");
    const run1 = generateDailyRun(PLAYERS, "B", date);
    const run2 = generateDailyRun(PLAYERS, "B", date);

    const serialize = (run: ReturnType<typeof generateDailyRun>) =>
      run.offers.flatMap((round) => round.options.map((player) => player.id)).join(",");

    expect(serialize(run1)).toBe(serialize(run2));
  });
});
