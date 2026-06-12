import { describe, it, expect } from "vitest";
import { migrateState } from "./migrate";

describe("migrateState (v1 -> v2)", () => {
  const v1Payload = {
    models: [
      {
        id: "m_gpt41",
        name: "GPT-4.1",
        provider: "OpenAI",
        modelId: "openai/gpt-4.1",
        openSource: false,
        free: false,
        contextLength: 1_000_000,
        inputPricePerMTok: 2.5,
        outputPricePerMTok: 10,
        capabilities: ["text", "code"],
        tags: ["frontier"],
        favorite: true,
        decisionStatus: "approved",
        notes: "user note",
        // stale aggregate fields that must be dropped:
        battlesCount: 42,
        wins: 26,
        ties: 7,
        losses: 9,
        avgScore: 8.7,
        avgLatencyMs: 2400,
        totalSpend: 312.4,
        lastTestedAt: "2026-05-20T14:32:00Z",
        bestCategory: "coding"
      }
    ],
    prompts: [
      {
        id: "p1",
        title: "T",
        body: "B",
        category: "coding",
        tags: [],
        difficulty: "medium",
        expectedOutput: "code",
        archived: false,
        createdAt: "2026-05-01T00:00:00Z",
        // stale derived fields:
        battlesCount: 6,
        lastUsedAt: "2026-05-22T00:00:00Z"
      }
    ],
    battles: [{ id: "b1", status: "saved" }],
    settings: { monthlyBudget: 1234 }
  };

  it("drops stored model aggregates but preserves user content", () => {
    const out = migrateState(v1Payload);
    const m = out.models![0] as unknown as Record<string, unknown>;
    expect(m.favorite).toBe(true);
    expect(m.notes).toBe("user note");
    expect(m.tags).toEqual(["frontier"]);
    // aggregates gone
    expect(m.battlesCount).toBeUndefined();
    expect(m.avgScore).toBeUndefined();
    expect(m.totalSpend).toBeUndefined();
    expect(m.bestCategory).toBeUndefined();
    expect(m.lastTestedAt).toBeUndefined();
  });

  it("drops stored prompt aggregates", () => {
    const out = migrateState(v1Payload);
    const p = out.prompts![0] as unknown as Record<string, unknown>;
    expect(p.title).toBe("T");
    expect(p.battlesCount).toBeUndefined();
    expect(p.lastUsedAt).toBeUndefined();
  });

  it("merges settings over defaults (so new fields like profile exist)", () => {
    const out = migrateState(v1Payload);
    expect(out.settings?.monthlyBudget).toBe(1234);
    expect(out.settings?.profile).toEqual({ displayName: "" });
  });

  it("keeps battles untouched", () => {
    const out = migrateState(v1Payload);
    expect(out.battles).toHaveLength(1);
  });

  it("handles garbage input safely", () => {
    expect(migrateState(null)).toEqual({});
    expect(migrateState("nope")).toEqual({});
  });
});
