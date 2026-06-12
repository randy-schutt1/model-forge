import { describe, it, expect, vi, afterEach } from "vitest";
import { runBattle } from "./battle-runner";
import type { Model } from "./types";

function model(id: string, over: Partial<Model> = {}): Model {
  return {
    id,
    name: id,
    provider: "Test",
    modelId: `test/${id}`,
    openSource: false,
    free: false,
    contextLength: 8000,
    inputPricePerMTok: 2,
    outputPricePerMTok: 4,
    capabilities: ["text"],
    tags: [],
    favorite: false,
    decisionStatus: "unreviewed",
    ...over
  };
}

const prompt = { id: "p1", title: "T", body: "hello world", category: "coding" as const };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("runBattle — mock mode", () => {
  it("produces a response per model with estimated cost", async () => {
    const battle = await runBattle({ prompt, models: [model("a"), model("b")] });
    expect(battle.responses).toHaveLength(2);
    expect(battle.responses.every((r) => r.status === "ok")).toBe(true);
    expect(battle.responses.every((r) => r.costSource === "estimated")).toBe(true);
    expect(battle.status).toBe("evaluating");
  });

  it("assigns each model a unique blind label covering all models exactly once", async () => {
    const models = [model("a"), model("b"), model("c")];
    const battle = await runBattle({ prompt, models });
    const labels = battle.responses.map((r) => r.label);
    expect(new Set(labels).size).toBe(3);
    expect(battle.responses.map((r) => r.modelId).sort()).toEqual(["a", "b", "c"]);
  });
});

describe("runBattle — real mode (proxy)", () => {
  it("prefers the API-reported cost over the local estimate", async () => {
    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: "hi there" } }],
        usage: { prompt_tokens: 100, completion_tokens: 50, cost: 0.4242 }
      })
    })) as unknown as typeof fetch;

    const battle = await runBattle({ prompt, models: [model("a")], apiKey: "sk-test" });
    expect(battle.responses[0].costSource).toBe("api");
    expect(battle.responses[0].cost).toBeCloseTo(0.4242);
  });

  it("falls back to estimated cost when usage.cost is absent", async () => {
    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: "x" } }], usage: { prompt_tokens: 1_000_000, completion_tokens: 0 } })
    })) as unknown as typeof fetch;

    const battle = await runBattle({ prompt, models: [model("a")], apiKey: "sk-test" });
    expect(battle.responses[0].costSource).toBe("estimated");
    // 1M input tokens * $2/M = $2
    expect(battle.responses[0].cost).toBeCloseTo(2);
  });

  it("marks an aborted request as timeout", async () => {
    global.fetch = vi.fn(async () => {
      const e = new Error("aborted");
      e.name = "AbortError";
      throw e;
    }) as unknown as typeof fetch;

    const battle = await runBattle({ prompt, models: [model("a")], apiKey: "sk-test" });
    expect(battle.responses[0].status).toBe("timeout");
  });

  it("marks a persistent network error as failed", async () => {
    global.fetch = vi.fn(async () => {
      throw new Error("network down");
    }) as unknown as typeof fetch;

    const battle = await runBattle({ prompt, models: [model("a")], apiKey: "sk-test" });
    expect(battle.responses[0].status).toBe("failed");
  });
});
