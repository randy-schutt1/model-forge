// OpenRouter model-catalog sync. The public GET /api/v1/models endpoint needs
// no key. We map per-token pricing into per-MTok and merge into the local
// catalog, preserving every user-authored field on existing models.

import type { Model, ModelCapability } from "./types";

export interface OpenRouterModel {
  id: string;
  name?: string;
  description?: string;
  context_length?: number;
  pricing?: { prompt?: string; completion?: string };
  architecture?: {
    modality?: string;
    input_modalities?: string[];
    output_modalities?: string[];
  };
}

/** Catalog-owned fields (everything except user state like favorite/notes/tags). */
export interface CatalogModel {
  modelId: string;
  name: string;
  provider: string;
  description?: string;
  contextLength: number;
  inputPricePerMTok: number;
  outputPricePerMTok: number;
  free: boolean;
  openSource: boolean;
  capabilities: ModelCapability[];
}

const PROVIDER_NAMES: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  "meta-llama": "Meta",
  "x-ai": "xAI",
  mistralai: "Mistral",
  qwen: "Alibaba",
  deepseek: "DeepSeek",
  cohere: "Cohere",
  microsoft: "Microsoft",
  nousresearch: "NousResearch",
  perplexity: "Perplexity",
  "01-ai": "01.AI"
};

// Providers whose weights are open. Heuristic; user can override per-model later.
const OPEN_SLUGS = new Set([
  "meta-llama",
  "mistralai",
  "qwen",
  "deepseek",
  "nousresearch",
  "microsoft",
  "01-ai",
  "gryphe",
  "google" // gemma family; refined by name below
]);

function providerFromId(id: string): string {
  const slug = id.split("/")[0] ?? id;
  return PROVIDER_NAMES[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1);
}

function isOpen(id: string): boolean {
  const slug = id.split("/")[0] ?? id;
  if (slug === "google") return id.toLowerCase().includes("gemma");
  return OPEN_SLUGS.has(slug);
}

function capabilitiesFrom(or: OpenRouterModel): ModelCapability[] {
  const caps = new Set<ModelCapability>(["text"]);
  const modality = (or.architecture?.modality ?? "").toLowerCase();
  const inputs = (or.architecture?.input_modalities ?? []).map((m) => m.toLowerCase());
  if (modality.includes("image") || inputs.includes("image")) caps.add("vision");

  const hay = `${or.id} ${or.name ?? ""}`.toLowerCase();
  if (/(code|coder|gpt|claude|gemini|llama|deepseek|qwen|mistral|command)/.test(hay)) caps.add("code");
  if (/(reason|-r1|o1|o3|think|thinking)/.test(hay)) caps.add("reasoning");
  if ((or.context_length ?? 0) >= 200_000) caps.add("long-context");
  if (/(translat|multiling|qwen|aya)/.test(hay)) caps.add("translation");
  return Array.from(caps);
}

export function mapOpenRouterModel(or: OpenRouterModel): CatalogModel {
  const prompt = parseFloat(or.pricing?.prompt ?? "0") || 0;
  const completion = parseFloat(or.pricing?.completion ?? "0") || 0;
  const inputPricePerMTok = prompt * 1_000_000;
  const outputPricePerMTok = completion * 1_000_000;
  return {
    modelId: or.id,
    name: or.name ?? or.id,
    provider: providerFromId(or.id),
    description: or.description ? or.description.slice(0, 280) : undefined,
    contextLength: or.context_length ?? 0,
    inputPricePerMTok,
    outputPricePerMTok,
    free: inputPricePerMTok === 0 && outputPricePerMTok === 0,
    openSource: isOpen(or.id),
    capabilities: capabilitiesFrom(or)
  };
}

const CATALOG_URL = "https://openrouter.ai/api/v1/models";
const PROXY_URL = "/api/openrouter";

export async function fetchOpenRouterCatalog(opts: { apiKey?: string; signal?: AbortSignal } = {}): Promise<CatalogModel[]> {
  // Prefer the same-origin proxy (handles server key + avoids CORS); fall back
  // to a direct call (the catalog endpoint is public) if the proxy is absent.
  let json: { data?: OpenRouterModel[] } | null = null;
  try {
    const res = await fetch(PROXY_URL, { signal: opts.signal });
    if (res.ok) json = await res.json();
  } catch {
    json = null;
  }
  if (!json || !Array.isArray(json.data)) {
    const res = await fetch(CATALOG_URL, {
      headers: opts.apiKey ? { Authorization: `Bearer ${opts.apiKey}` } : {},
      signal: opts.signal
    });
    if (!res.ok) throw new Error(`OpenRouter catalog request failed (${res.status})`);
    json = await res.json();
  }
  const list: OpenRouterModel[] = Array.isArray(json?.data) ? json.data : [];
  return list
    .filter((m) => typeof m.id === "string")
    .map(mapOpenRouterModel)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export interface MergeResult {
  models: Model[];
  added: number;
  updated: number;
}

function slugId(modelId: string): string {
  return "m_" + modelId.replace(/[^a-z0-9]+/gi, "_").toLowerCase();
}

/**
 * Merge a freshly fetched catalog into the existing model list.
 * - existing models: update catalog-owned fields, preserve favorite/status/notes/tags/capabilities/addedAt
 * - new models: added as decisionStatus "unreviewed", source "openrouter", addedAt = syncedAt
 * - existing models absent from the catalog (custom or delisted) are kept as-is
 */
export function mergeCatalog(existing: Model[], catalog: CatalogModel[], syncedAt: string): MergeResult {
  const byModelId = new Map(existing.map((m) => [m.modelId, m]));
  const seen = new Set<string>();
  const result: Model[] = [];
  let added = 0;
  let updated = 0;

  for (const c of catalog) {
    seen.add(c.modelId);
    const prev = byModelId.get(c.modelId);
    if (prev) {
      updated += 1;
      result.push({
        ...prev,
        name: c.name,
        provider: c.provider,
        description: c.description ?? prev.description,
        contextLength: c.contextLength,
        inputPricePerMTok: c.inputPricePerMTok,
        outputPricePerMTok: c.outputPricePerMTok,
        free: c.free,
        openSource: c.openSource,
        source: prev.source === "custom" ? "custom" : "openrouter"
        // favorite, decisionStatus, notes, tags, capabilities, addedAt preserved
      });
    } else {
      added += 1;
      result.push({
        id: slugId(c.modelId),
        name: c.name,
        provider: c.provider,
        modelId: c.modelId,
        description: c.description,
        openSource: c.openSource,
        free: c.free,
        contextLength: c.contextLength,
        inputPricePerMTok: c.inputPricePerMTok,
        outputPricePerMTok: c.outputPricePerMTok,
        capabilities: c.capabilities,
        tags: [],
        favorite: false,
        decisionStatus: "unreviewed",
        source: "openrouter",
        addedAt: syncedAt
      });
    }
  }

  for (const m of existing) {
    if (!seen.has(m.modelId)) result.push(m);
  }

  return { models: result, added, updated };
}
