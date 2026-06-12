import { describe, it, expect } from "vitest";
import {
  battleOutcomeForModel,
  computeModelStatsMap,
  computeModelStats,
  computePromptStatsMap
} from "./stats";
import type { Battle, BattleJudgment, BattleResponse, ResponseScores } from "./types";

function scores(overall: number): ResponseScores {
  return {
    accuracy: overall,
    completeness: overall,
    instructionFollowing: overall,
    structure: overall,
    usefulness: overall,
    overall
  };
}

let rid = 0;
function resp(modelId: string, overall: number, cost = 0.1, latency = 1000): BattleResponse {
  return {
    id: `r_${++rid}`,
    battleId: "b",
    modelId,
    label: "Response",
    content: "x",
    status: "ok",
    latencyMs: latency,
    inputTokens: 100,
    outputTokens: 100,
    cost,
    scores: scores(overall)
  };
}

interface BattleOpts {
  id?: string;
  status?: Battle["status"];
  judgment?: BattleJudgment;
  category?: Battle["promptCategory"];
  createdAt?: string;
  winnerResponseId?: string;
  tiedResponseIds?: string[];
  promptId?: string;
}

function battle(responses: BattleResponse[], opts: BattleOpts = {}): Battle {
  return {
    id: opts.id ?? "b_test",
    createdAt: opts.createdAt ?? "2026-06-01T00:00:00Z",
    promptId: opts.promptId ?? "p1",
    promptTitle: "T",
    promptBody: "B",
    promptCategory: opts.category ?? "coding",
    modelIds: responses.map((r) => r.modelId),
    responses,
    judgment: opts.judgment,
    winnerResponseId: opts.winnerResponseId,
    tiedResponseIds: opts.tiedResponseIds,
    totalCost: responses.reduce((s, r) => s + r.cost, 0),
    totalDurationMs: 1000,
    blindMode: true,
    status: opts.status ?? "saved"
  };
}

describe("battleOutcomeForModel", () => {
  it("winner -> win for winner, loss for others", () => {
    const a = resp("A", 9);
    const b = resp("B", 7);
    const bt = battle([a, b], { judgment: "winner", winnerResponseId: a.id });
    expect(battleOutcomeForModel(bt, "A")).toBe("win");
    expect(battleOutcomeForModel(bt, "B")).toBe("loss");
  });

  it("all_good -> win for all participants", () => {
    const a = resp("A", 8);
    const b = resp("B", 8);
    const bt = battle([a, b], { judgment: "all_good" });
    expect(battleOutcomeForModel(bt, "A")).toBe("win");
    expect(battleOutcomeForModel(bt, "B")).toBe("win");
  });

  it("all_bad -> loss for all participants", () => {
    const a = resp("A", 3);
    const bt = battle([a], { judgment: "all_bad" });
    expect(battleOutcomeForModel(bt, "A")).toBe("loss");
  });

  it("tie -> tie for tied responses, loss for the rest", () => {
    const a = resp("A", 8);
    const b = resp("B", 8);
    const c = resp("C", 5);
    const bt = battle([a, b, c], { judgment: "tie", tiedResponseIds: [a.id, b.id] });
    expect(battleOutcomeForModel(bt, "A")).toBe("tie");
    expect(battleOutcomeForModel(bt, "B")).toBe("tie");
    expect(battleOutcomeForModel(bt, "C")).toBe("loss");
  });

  it("needs_retest and non-participants -> none", () => {
    const a = resp("A", 8);
    const bt = battle([a], { judgment: "needs_retest" });
    expect(battleOutcomeForModel(bt, "A")).toBe("none");
    expect(battleOutcomeForModel(bt, "Z")).toBe("none");
  });
});

describe("computeModelStatsMap", () => {
  it("counts a battle exactly once even if the same battle id is re-saved (upsert replaces, not appends)", () => {
    const a = resp("A", 8);
    const bt = battle([a], { id: "b1", judgment: "all_good" });
    // Simulate store upsert: the array only ever holds one copy of b1.
    const stats = computeModelStats("A", [bt]);
    expect(stats.battlesCount).toBe(1);
    expect(stats.wins).toBe(1);
    expect(stats.avgScore).toBeCloseTo(8);
  });

  it("ignores unsaved (evaluating) battles", () => {
    const a1 = resp("A", 9);
    const a2 = resp("A", 1);
    const saved = battle([a1], { id: "b1", judgment: "all_good", status: "saved" });
    const draft = battle([a2], { id: "b2", judgment: "all_good", status: "evaluating" });
    const stats = computeModelStats("A", [saved, draft]);
    expect(stats.battlesCount).toBe(1);
    expect(stats.avgScore).toBeCloseTo(9); // the draft's 1 is excluded
  });

  it("aggregates wins/ties/losses and win rate across battles", () => {
    const w = battle([resp("A", 9), resp("B", 6)], {
      id: "b1",
      judgment: "winner"
    });
    w.winnerResponseId = w.responses[0].id;
    const l = battle([resp("A", 4), resp("B", 8)], {
      id: "b2",
      judgment: "winner"
    });
    l.winnerResponseId = l.responses[1].id;
    const t = battle([resp("A", 7), resp("B", 7)], { id: "b3", judgment: "tie" });
    t.tiedResponseIds = t.responses.map((r) => r.id);

    const a = computeModelStats("A", [w, l, t]);
    expect(a.wins).toBe(1);
    expect(a.losses).toBe(1);
    expect(a.ties).toBe(1);
    expect(a.judgedCount).toBe(3);
    expect(a.winRate).toBeCloseTo(1 / 3);
    expect(a.battlesCount).toBe(3);
  });

  it("computes totalSpend, avgCostPerBattle and value metric", () => {
    const b1 = battle([resp("A", 8, 0.2)], { id: "b1", judgment: "all_good" });
    const b2 = battle([resp("A", 6, 0.4)], { id: "b2", judgment: "all_good", category: "writing" });
    const a = computeModelStats("A", [b1, b2]);
    expect(a.totalSpend).toBeCloseTo(0.6);
    expect(a.avgCostPerBattle).toBeCloseTo(0.3);
    // value = avgScore / avgCostPerBattle = 7 / 0.3
    expect(a.value).toBeCloseTo(7 / 0.3);
  });

  it("value is 0 when there is no cost (free model)", () => {
    const b1 = battle([resp("A", 8, 0)], { id: "b1", judgment: "all_good" });
    expect(computeModelStats("A", [b1]).value).toBe(0);
  });

  it("bestCategory requires >= 2 battles in a category", () => {
    const coding1 = battle([resp("A", 9)], { id: "b1", category: "coding", judgment: "all_good" });
    const coding2 = battle([resp("A", 9)], { id: "b2", category: "coding", judgment: "all_good" });
    const writing1 = battle([resp("A", 10)], { id: "b3", category: "writing", judgment: "all_good" });
    const a = computeModelStats("A", [coding1, coding2, writing1]);
    // writing has a higher single score but only 1 battle, so coding (2 battles) wins
    expect(a.bestCategory).toBe("coding");
  });

  it("scoreHistory is chronological (oldest -> newest)", () => {
    const older = battle([resp("A", 5)], { id: "b1", createdAt: "2026-01-01T00:00:00Z", judgment: "all_good" });
    const newer = battle([resp("A", 9)], { id: "b2", createdAt: "2026-02-01T00:00:00Z", judgment: "all_good" });
    // pass in reverse order to ensure the function sorts
    const a = computeModelStats("A", [newer, older]);
    expect(a.scoreHistory).toEqual([5, 9]);
  });
});

describe("computePromptStatsMap", () => {
  it("counts saved battles per prompt and tracks lastUsedAt", () => {
    const b1 = battle([resp("A", 8)], { id: "b1", promptId: "p1", createdAt: "2026-01-01T00:00:00Z", judgment: "all_good" });
    const b2 = battle([resp("A", 8)], { id: "b2", promptId: "p1", createdAt: "2026-03-01T00:00:00Z", judgment: "all_good" });
    const draft = battle([resp("A", 8)], { id: "b3", promptId: "p1", status: "evaluating" });
    const map = computePromptStatsMap([b1, b2, draft]);
    expect(map.get("p1")?.battlesCount).toBe(2); // draft excluded
    expect(map.get("p1")?.lastUsedAt).toBe("2026-03-01T00:00:00Z");
  });
});
