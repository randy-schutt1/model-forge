// Derived model & prompt aggregates — the single source of truth.
//
// Aggregates are NEVER stored on the Model/Prompt records. They are computed
// on demand from the battle log so that re-saving the same battle any number
// of times can never double-count. Only battles with status "saved" count.

import type { Battle, PromptCategory } from "./types";

export interface ModelStats {
  battlesCount: number; // saved battles this model participated in
  wins: number;
  ties: number;
  losses: number;
  judgedCount: number; // wins + ties + losses (decisive outcomes)
  winRate: number; // 0..1 over judged battles
  avgScore: number; // 0..10, mean overall across scored responses
  avgLatencyMs: number;
  totalSpend: number;
  avgCostPerBattle: number;
  value: number; // avgScore / avgCostPerBattle (0 when free or no cost)
  lastTestedAt?: string;
  bestCategory?: string;
  scoreHistory: number[]; // overall scores, oldest -> newest
  latencyHistory: number[]; // latency ms, oldest -> newest
}

export const EMPTY_MODEL_STATS: ModelStats = {
  battlesCount: 0,
  wins: 0,
  ties: 0,
  losses: 0,
  judgedCount: 0,
  winRate: 0,
  avgScore: 0,
  avgLatencyMs: 0,
  totalSpend: 0,
  avgCostPerBattle: 0,
  value: 0,
  scoreHistory: [],
  latencyHistory: []
};

export type ModelOutcome = "win" | "tie" | "loss" | "none";

const isSaved = (b: Battle) => b.status === "saved";
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Decisive outcome of one battle for one model. "none" = did not participate or inconclusive. */
export function battleOutcomeForModel(b: Battle, modelId: string): ModelOutcome {
  const resp = b.responses.find((r) => r.modelId === modelId);
  if (!resp) return "none";
  switch (b.judgment) {
    case "all_good":
      return "win";
    case "winner": {
      const winnerModelId = b.winnerResponseId
        ? b.responses.find((r) => r.id === b.winnerResponseId)?.modelId
        : undefined;
      return winnerModelId === modelId ? "win" : "loss";
    }
    case "tie": {
      const tied = new Set(b.tiedResponseIds ?? []);
      return tied.has(resp.id) ? "tie" : "loss";
    }
    case "all_bad":
      return "loss";
    case "needs_retest":
    default:
      return "none";
  }
}

/** Build a stats map for every model that appears in any saved battle, in one pass. */
export function computeModelStatsMap(battles: Battle[]): Map<string, ModelStats> {
  const sorted = battles
    .filter(isSaved)
    .slice()
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  interface Acc {
    battlesCount: number;
    wins: number;
    ties: number;
    losses: number;
    scoreSum: number;
    scoreN: number;
    latencySum: number;
    latencyN: number;
    totalSpend: number;
    lastTestedAt?: string;
    scoreHistory: number[];
    latencyHistory: number[];
    catScores: Map<PromptCategory, number[]>;
  }

  const accs = new Map<string, Acc>();
  const get = (id: string): Acc => {
    let a = accs.get(id);
    if (!a) {
      a = {
        battlesCount: 0,
        wins: 0,
        ties: 0,
        losses: 0,
        scoreSum: 0,
        scoreN: 0,
        latencySum: 0,
        latencyN: 0,
        totalSpend: 0,
        scoreHistory: [],
        latencyHistory: [],
        catScores: new Map()
      };
      accs.set(id, a);
    }
    return a;
  };

  for (const b of sorted) {
    // A model "participated" if it has a response in this battle.
    const seen = new Set<string>();
    for (const r of b.responses) {
      if (seen.has(r.modelId)) continue;
      seen.add(r.modelId);
      const a = get(r.modelId);
      a.battlesCount += 1;
      a.totalSpend += r.cost;
      a.lastTestedAt = b.createdAt; // ascending order -> last wins

      const outcome = battleOutcomeForModel(b, r.modelId);
      if (outcome === "win") a.wins += 1;
      else if (outcome === "tie") a.ties += 1;
      else if (outcome === "loss") a.losses += 1;

      if (r.status === "ok" && r.scores) {
        const o = r.scores.overall;
        a.scoreSum += o;
        a.scoreN += 1;
        a.scoreHistory.push(round2(o));
        const arr = a.catScores.get(b.promptCategory) ?? [];
        arr.push(o);
        a.catScores.set(b.promptCategory, arr);
      }
      if (r.status === "ok") {
        a.latencySum += r.latencyMs;
        a.latencyN += 1;
        a.latencyHistory.push(r.latencyMs);
      }
    }
  }

  const out = new Map<string, ModelStats>();
  for (const [id, a] of accs) {
    const judgedCount = a.wins + a.ties + a.losses;
    const avgScore = a.scoreN ? a.scoreSum / a.scoreN : 0;
    const avgLatencyMs = a.latencyN ? a.latencySum / a.latencyN : 0;
    const avgCostPerBattle = a.battlesCount ? a.totalSpend / a.battlesCount : 0;

    let bestCategory: string | undefined;
    let bestMean = -1;
    for (const [cat, arr] of a.catScores) {
      if (arr.length < 2) continue; // need >= 2 battles to claim a "best" category
      const mean = arr.reduce((s, n) => s + n, 0) / arr.length;
      if (mean > bestMean) {
        bestMean = mean;
        bestCategory = cat;
      }
    }

    out.set(id, {
      battlesCount: a.battlesCount,
      wins: a.wins,
      ties: a.ties,
      losses: a.losses,
      judgedCount,
      winRate: judgedCount ? a.wins / judgedCount : 0,
      avgScore,
      avgLatencyMs,
      totalSpend: a.totalSpend,
      avgCostPerBattle,
      value: avgCostPerBattle > 0 ? avgScore / avgCostPerBattle : 0,
      lastTestedAt: a.lastTestedAt,
      bestCategory,
      scoreHistory: a.scoreHistory,
      latencyHistory: a.latencyHistory
    });
  }
  return out;
}

/** Single-model convenience wrapper. */
export function computeModelStats(modelId: string, battles: Battle[]): ModelStats {
  return computeModelStatsMap(battles).get(modelId) ?? { ...EMPTY_MODEL_STATS };
}

export interface PromptStats {
  battlesCount: number;
  lastUsedAt?: string;
}

export const EMPTY_PROMPT_STATS: PromptStats = { battlesCount: 0 };

/** Per-prompt usage derived from saved battles. */
export function computePromptStatsMap(battles: Battle[]): Map<string, PromptStats> {
  const map = new Map<string, PromptStats>();
  for (const b of battles) {
    if (!isSaved(b) || !b.promptId) continue;
    const cur = map.get(b.promptId) ?? { battlesCount: 0, lastUsedAt: undefined };
    cur.battlesCount += 1;
    if (!cur.lastUsedAt || new Date(b.createdAt).getTime() > new Date(cur.lastUsedAt).getTime()) {
      cur.lastUsedAt = b.createdAt;
    }
    map.set(b.promptId, cur);
  }
  return map;
}
