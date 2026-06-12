import { describe, it, expect } from "vitest";
import { mapOpenRouterModel, mergeCatalog, type CatalogModel } from "./openrouter";
import type { Model } from "./types";

describe("mapOpenRouterModel", () => {
  it("converts per-token pricing to per-MTok", () => {
    const m = mapOpenRouterModel({
      id: "openai/gpt-4.1",
      name: "GPT-4.1",
      context_length: 1_000_000,
      pricing: { prompt: "0.0000025", completion: "0.00001" }
    });
    expect(m.inputPricePerMTok).toBeCloseTo(2.5);
    expect(m.outputPricePerMTok).toBeCloseTo(10);
    expect(m.free).toBe(false);
    expect(m.provider).toBe("OpenAI");
    expect(m.capabilities).toContain("long-context");
  });

  it("marks zero-price models as free", () => {
    const m = mapOpenRouterModel({
      id: "microsoft/phi-3.5-mini-instruct",
      pricing: { prompt: "0", completion: "0" }
    });
    expect(m.free).toBe(true);
    expect(m.openSource).toBe(true); // microsoft slug is open-weights
  });

  it("detects vision from modality", () => {
    const m = mapOpenRouterModel({
      id: "google/gemini-2.5-pro",
      architecture: { modality: "text+image->text", input_modalities: ["text", "image"] }
    });
    expect(m.capabilities).toContain("vision");
  });
});

describe("mergeCatalog", () => {
  const existing: Model[] = [
    {
      id: "m_gpt41",
      name: "GPT-4.1 (old name)",
      provider: "OpenAI",
      modelId: "openai/gpt-4.1",
      openSource: false,
      free: false,
      contextLength: 128_000,
      inputPricePerMTok: 9,
      outputPricePerMTok: 9,
      capabilities: ["text", "code"],
      tags: ["favorite-tag"],
      favorite: true,
      decisionStatus: "approved",
      notes: "keep me",
      source: "seed"
    }
  ];

  const catalog: CatalogModel[] = [
    {
      modelId: "openai/gpt-4.1",
      name: "GPT-4.1",
      provider: "OpenAI",
      description: "flagship",
      contextLength: 1_000_000,
      inputPricePerMTok: 2.5,
      outputPricePerMTok: 10,
      free: false,
      openSource: false,
      capabilities: ["text", "code", "reasoning"]
    },
    {
      modelId: "anthropic/claude-3.7-sonnet",
      name: "Claude 3.7 Sonnet",
      provider: "Anthropic",
      contextLength: 200_000,
      inputPricePerMTok: 3,
      outputPricePerMTok: 15,
      free: false,
      openSource: false,
      capabilities: ["text", "code"]
    }
  ];

  it("updates catalog fields but preserves user fields on existing models", () => {
    const { models, added, updated } = mergeCatalog(existing, catalog, "2026-06-12T00:00:00Z");
    expect(added).toBe(1);
    expect(updated).toBe(1);
    const gpt = models.find((m) => m.modelId === "openai/gpt-4.1")!;
    // catalog-owned fields updated
    expect(gpt.name).toBe("GPT-4.1");
    expect(gpt.inputPricePerMTok).toBe(2.5);
    expect(gpt.contextLength).toBe(1_000_000);
    // user fields preserved
    expect(gpt.favorite).toBe(true);
    expect(gpt.decisionStatus).toBe("approved");
    expect(gpt.notes).toBe("keep me");
    expect(gpt.tags).toEqual(["favorite-tag"]);
    expect(gpt.capabilities).toEqual(["text", "code"]); // not overwritten
  });

  it("adds new models as unreviewed with addedAt stamp", () => {
    const { models } = mergeCatalog(existing, catalog, "2026-06-12T00:00:00Z");
    const claude = models.find((m) => m.modelId === "anthropic/claude-3.7-sonnet")!;
    expect(claude.decisionStatus).toBe("unreviewed");
    expect(claude.source).toBe("openrouter");
    expect(claude.addedAt).toBe("2026-06-12T00:00:00Z");
  });

  it("keeps existing models that are absent from the catalog (e.g. custom)", () => {
    const custom: Model = { ...existing[0], id: "m_custom", modelId: "private/endpoint", source: "custom" };
    const { models } = mergeCatalog([custom], catalog, "2026-06-12T00:00:00Z");
    expect(models.find((m) => m.modelId === "private/endpoint")).toBeTruthy();
  });
});
