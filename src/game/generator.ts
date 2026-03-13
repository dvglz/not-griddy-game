import { createRng, shuffleInPlace, type Rng } from "./rng";
import { buildDailySeed, getETDateKey } from "./seed";
import type { BoardType, Conference, GeneratedRun, Player, RoundOffer } from "./types";

interface RunAnchors {
  conference: Conference;
  draftClass: number;
  teams: string[];
}

function weightedPick(
  available: Player[],
  rng: Rng,
  scoreFor: (player: Player) => number,
  excludedIds: Set<string>,
): Player {
  const candidates = available.filter((player) => !excludedIds.has(player.id));
  if (candidates.length === 0) {
    throw new Error("No available candidates left for weighted pick");
  }

  const weighted = candidates.map((player) => {
    const score = Math.max(0.01, scoreFor(player));
    return { player, score };
  });

  const total = weighted.reduce((sum, item) => sum + item.score, 0);
  let roll = rng.next() * total;

  for (const item of weighted) {
    roll -= item.score;
    if (roll <= 0) {
      return item.player;
    }
  }

  return weighted[weighted.length - 1].player;
}

function chooseAnchors(players: Player[], rng: Rng): RunAnchors {
  const conference: Conference = rng.next() < 0.5 ? "East" : "West";
  const conferencePlayers = players.filter((player) => player.conference === conference);
  const draftClasses = [...new Set(players.map((player) => player.draftClass))].sort((a, b) => a - b);
  const draftClass = draftClasses[rng.int(draftClasses.length)];

  const teamCounts = new Map<string, number>();
  for (const player of conferencePlayers) {
    teamCounts.set(player.teamId, (teamCounts.get(player.teamId) ?? 0) + 1);
  }
  const teamRank = [...teamCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const teams: string[] = [];
  const seedStart = rng.int(Math.max(1, teamRank.length));
  for (let i = 0; i < teamRank.length && teams.length < 3; i += 1) {
    const index = (seedStart + i) % teamRank.length;
    teams.push(teamRank[index][0]);
  }

  return { conference, draftClass, teams };
}

function synergyScore(player: Player, anchors: RunAnchors): number {
  let score = 1;
  if (anchors.teams.includes(player.teamId)) score += 6;
  if (player.conference === anchors.conference) score += 3;
  if (player.draftClass === anchors.draftClass) score += 3;
  if (player.talentScore >= 14 && player.talentScore <= 23) score += 1;
  if (player.tier === "D") score -= 0.5;
  return score;
}

function talentScore(player: Player): number {
  return player.talentScore * player.talentScore + 1;
}

function flexScore(player: Player, anchors: RunAnchors): number {
  let score = 1;
  score += Math.max(0, 9 - Math.abs(20 - player.talentScore));
  if (player.conference === anchors.conference) score += 1.5;
  if (player.draftClass === anchors.draftClass) score += 1;
  if (!anchors.teams.includes(player.teamId)) score += 1.25;
  if (player.tier === "S") score -= 1;
  return score;
}

function enforcePackQuality(
  available: Player[],
  selected: Player[],
  excludedIds: Set<string>,
): Player[] {
  const maxTalent = Math.max(...selected.map((player) => player.talentScore));
  if (maxTalent > 14) {
    return selected;
  }

  const fallback = available
    .filter((player) => !excludedIds.has(player.id) && !selected.find((item) => item.id === player.id))
    .sort((a, b) => b.talentScore - a.talentScore)[0];

  if (!fallback) {
    return selected;
  }

  const weakestIndex = selected.reduce(
    (lowestIndex, player, index, arr) =>
      player.talentScore < arr[lowestIndex].talentScore ? index : lowestIndex,
    0,
  );

  const updated = [...selected];
  updated[weakestIndex] = fallback;
  return updated;
}

export function generateDailyRun(
  players: Player[],
  boardType: BoardType,
  now: Date = new Date(),
): GeneratedRun {
  const dateKeyET = getETDateKey(now);
  const seed = buildDailySeed(dateKeyET, boardType);
  const rng = createRng(seed);
  const anchors = chooseAnchors(players, rng);

  const availableIds = new Set(players.map((player) => player.id));
  const offers: RoundOffer[] = [];

  for (let round = 0; round < 7; round += 1) {
    const available = players.filter((player) => availableIds.has(player.id));
    const chosenIds = new Set<string>();

    const synergy = weightedPick(available, rng, (player) => synergyScore(player, anchors), chosenIds);
    chosenIds.add(synergy.id);

    const talent = weightedPick(available, rng, talentScore, chosenIds);
    chosenIds.add(talent.id);

    const flex = weightedPick(available, rng, (player) => flexScore(player, anchors), chosenIds);
    chosenIds.add(flex.id);

    let pack = enforcePackQuality(available, [synergy, talent, flex], chosenIds);

    const dedupe = new Set<string>();
    pack = pack.filter((player) => {
      if (dedupe.has(player.id)) {
        return false;
      }
      dedupe.add(player.id);
      return true;
    });

    while (pack.length < 3) {
      const filler = available.find((player) => !dedupe.has(player.id));
      if (!filler) {
        break;
      }
      dedupe.add(filler.id);
      pack.push(filler);
    }

    shuffleInPlace(pack, rng);

    offers.push({
      round: round + 1,
      options: pack,
    });

    for (const player of pack) {
      availableIds.delete(player.id);
    }
  }

  return {
    offers,
    context: {
      dateKeyET,
      boardType,
      rngSeed: seed,
    },
  };
}
