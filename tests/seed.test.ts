import { describe, expect, it } from "vitest";
import { buildDailySeed, getETDateKey } from "../src/game/seed";

describe("seed helpers", () => {
  it("derives ET date key from UTC timestamp", () => {
    const date = new Date("2026-03-12T03:30:00Z");
    expect(getETDateKey(date)).toBe("2026-03-11");
  });

  it("is deterministic per date and board", () => {
    const a1 = buildDailySeed("2026-03-12", "A");
    const a2 = buildDailySeed("2026-03-12", "A");
    const b = buildDailySeed("2026-03-12", "B");

    expect(a1).toBe(a2);
    expect(a1).not.toBe(b);
  });
});
