import { describe, it, expect } from "vitest";
import { computeElo, pairwiseOutcomes, ELO_BASE } from "./elo";
import type { Battle, BattleResponse } from "./types";

let rid = 0;
function resp(modelId: string): BattleResponse {
  return {
    id: `r_${++rid}`,
    battleId: "b",
    modelId,
    label: "R",
    content: "x",
    status: "ok",
    latencyMs: 1000,
    inputTokens: 10,
    outputTokens: 10,
    cost: 0.01,
    scores: { accuracy: 8, completeness: 8, instructionFollowing: 8, structure: 8, usefulness: 8, overall: 8 }
  };
}

function battle(responses: BattleResponse[], opts: Partial<Battle> = {}): Battle {
  return {
    id: "b",
    createdAt: "2026-06-01T00:00:00Z",
    promptTitle: "T",
    promptBody: "B",
    promptCategory: "coding",
    modelIds: responses.map((r) => r.modelId),
    responses,
    totalCost: 0,
    totalDurationMs: 0,
    blindMode: true,
    status: "saved",
    ...opts
  };
}

describe("pairwiseOutcomes", () => {
  it("winner beats each other participant", () => {
    const a = resp("A");
    const b = resp("B");
    const c = resp("C");
    const bt = battle([a, b, c], { judgment: "winner", winnerResponseId: a.id });
    const pairs = pairwiseOutcomes(bt);
    // A-B and A-C should both score 1 for A; B-C is a draw (both losers)
    const ab = pairs.find((p) => p.a === "A" && p.b === "B")!;
    const ac = pairs.find((p) => p.a === "A" && p.b === "C")!;
    expect(ab.scoreA).toBe(1);
    expect(ac.scoreA).toBe(1);
  });
});

describe("computeElo", () => {
  it("winner gains rating, loser drops", () => {
    const a = resp("A");
    const b = resp("B");
    const bt = battle([a, b], { judgment: "winner", winnerResponseId: a.id });
    const r = computeElo([bt]);
    expect(r.get("A")!).toBeGreaterThan(ELO_BASE);
    expect(r.get("B")!).toBeLessThan(ELO_BASE);
  });

  it("ignores unsaved battles", () => {
    const a = resp("A");
    const b = resp("B");
    const draft = battle([a, b], { judgment: "winner", winnerResponseId: a.id, status: "evaluating" });
    const r = computeElo([draft]);
    expect(r.size).toBe(0);
  });

  it("rewards beating a strong opponent more than a weak one", () => {
    // A repeatedly beats B (B sinks). Then C beats B, and A beats C.
    const mk = (winner: string, loser: string, id: string, day: string) => {
      const w = resp(winner);
      const l = resp(loser);
      return battle([w, l], { id, createdAt: day, judgment: "winner", winnerResponseId: w.id });
    };
    const battles = [
      mk("A", "B", "b1", "2026-01-01T00:00:00Z"),
      mk("A", "B", "b2", "2026-01-02T00:00:00Z"),
      mk("A", "B", "b3", "2026-01-03T00:00:00Z"),
      mk("A", "C", "b4", "2026-01-04T00:00:00Z")
    ];
    const r = computeElo(battles);
    expect(r.get("A")!).toBeGreaterThan(r.get("C")!);
    expect(r.get("C")!).toBeGreaterThan(r.get("B")!);
  });
});
