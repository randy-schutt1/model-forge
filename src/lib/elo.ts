// Elo ratings derived from saved pairwise battle outcomes.
//
// Win rate alone is misleading across uneven matchups (beating only weak models
// inflates it). Elo accounts for opponent strength. Pure + deterministic so it
// can be unit-tested and recomputed from the battle log.

import type { Battle } from "./types";
import { battleOutcomeForModel } from "./stats";

export const ELO_BASE = 1500;
const K = 24;

interface Pair {
  a: string;
  b: string;
  scoreA: number; // 1 = a wins, 0.5 = draw, 0 = a loses
}

/** Pairwise results among participants of a single saved battle. */
export function pairwiseOutcomes(b: Battle): Pair[] {
  const participants = Array.from(new Set(b.responses.map((r) => r.modelId)));
  const pairs: Pair[] = [];
  const outcome = (id: string) => battleOutcomeForModel(b, id);

  for (let i = 0; i < participants.length; i++) {
    for (let j = i + 1; j < participants.length; j++) {
      const a = participants[i];
      const c = participants[j];
      const oa = outcome(a);
      const oc = outcome(c);
      // Only emit a pair when at least one side has a decisive outcome.
      if (oa === "none" && oc === "none") continue;
      let scoreA: number;
      if (oa === "win" && oc !== "win") scoreA = 1;
      else if (oc === "win" && oa !== "win") scoreA = 0;
      else scoreA = 0.5; // both win (all_good), both tie, or both loss
      pairs.push({ a, b: c, scoreA });
    }
  }
  return pairs;
}

/** Compute Elo ratings for every model that has appeared in a saved battle. */
export function computeElo(battles: Battle[]): Map<string, number> {
  const ratings = new Map<string, number>();
  const get = (id: string) => ratings.get(id) ?? ELO_BASE;

  const saved = battles
    .filter((b) => b.status === "saved")
    .slice()
    .sort((x, y) => new Date(x.createdAt).getTime() - new Date(y.createdAt).getTime());

  for (const b of saved) {
    // Ensure every participant has a rating entry even if no decisive pair.
    for (const r of b.responses) if (!ratings.has(r.modelId)) ratings.set(r.modelId, ELO_BASE);

    for (const { a, b: c, scoreA } of pairwiseOutcomes(b)) {
      const ra = get(a);
      const rc = get(c);
      const ea = 1 / (1 + 10 ** ((rc - ra) / 400));
      ratings.set(a, ra + K * (scoreA - ea));
      ratings.set(c, rc + K * (1 - scoreA - (1 - ea)));
    }
  }
  return ratings;
}
