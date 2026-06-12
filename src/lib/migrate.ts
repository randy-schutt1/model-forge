// Versioned localStorage persistence + migration.
//
// v1 stored incremental model/prompt aggregates that double-counted on every
// save. v2 derives all aggregates (see stats.ts), so the migration simply
// drops the stale aggregate fields while preserving every user-authored field.

import { defaultSettings } from "./seed-data";
import type { AppNotification, Battle, Model, Prompt, Rubric, SavedSetup, Settings } from "./types";

export const STORAGE_KEY = "model-forge-state-v2";
export const LEGACY_KEYS = ["model-forge-state-v1"];
export const STATE_VERSION = 2;

export interface PersistedState {
  models: Model[];
  prompts: Prompt[];
  battles: Battle[];
  settings: Settings;
  notifications: AppNotification[];
  savedSetups: SavedSetup[];
  rubrics: Rubric[];
  demoMode: boolean;
  lastSyncedAt?: string;
}

const MODEL_AGGREGATE_FIELDS = [
  "battlesCount",
  "wins",
  "ties",
  "losses",
  "avgScore",
  "avgLatencyMs",
  "totalSpend",
  "lastTestedAt",
  "bestCategory"
];

function stripModel(m: Record<string, unknown>): Model {
  const clone = { ...m };
  for (const f of MODEL_AGGREGATE_FIELDS) delete clone[f];
  return clone as unknown as Model;
}

function stripPrompt(p: Record<string, unknown>): Prompt {
  const clone = { ...p };
  delete clone.battlesCount;
  delete clone.lastUsedAt;
  return clone as unknown as Prompt;
}

/**
 * Transform any persisted payload (v1 or v2) into a partial v2 state.
 * Returns only the keys present in the input; callers merge over defaults/seeds.
 */
export function migrateState(parsed: unknown): Partial<PersistedState> {
  if (!parsed || typeof parsed !== "object") return {};
  const p = parsed as Record<string, unknown>;
  const out: Partial<PersistedState> = {};

  if (Array.isArray(p.models)) {
    out.models = (p.models as Record<string, unknown>[]).map(stripModel);
  }
  if (Array.isArray(p.prompts)) {
    out.prompts = (p.prompts as Record<string, unknown>[]).map(stripPrompt);
  }
  if (Array.isArray(p.battles)) {
    out.battles = p.battles as Battle[];
  }
  const ps = (p.settings as Partial<Settings>) ?? {};
  out.settings = {
    ...defaultSettings,
    ...ps,
    notifications: { ...defaultSettings.notifications, ...(ps.notifications ?? {}) },
    profile: { ...defaultSettings.profile, ...(ps.profile ?? {}) }
  };
  if (Array.isArray(p.notifications)) out.notifications = p.notifications as AppNotification[];
  if (Array.isArray(p.savedSetups)) out.savedSetups = p.savedSetups as SavedSetup[];
  if (Array.isArray(p.rubrics)) out.rubrics = p.rubrics as Rubric[];
  if (typeof p.demoMode === "boolean") out.demoMode = p.demoMode;
  if (typeof p.lastSyncedAt === "string") out.lastSyncedAt = p.lastSyncedAt;

  return out;
}

/** Read + migrate persisted state from localStorage, preferring v2, falling back to legacy keys. */
export function loadPersistedState(): Partial<PersistedState> | null {
  if (typeof localStorage === "undefined") return null;
  const current = localStorage.getItem(STORAGE_KEY);
  if (current) {
    try {
      return migrateState(JSON.parse(current));
    } catch {
      return null;
    }
  }
  for (const key of LEGACY_KEYS) {
    const legacy = localStorage.getItem(key);
    if (legacy) {
      try {
        return migrateState(JSON.parse(legacy));
      } catch {
        return null;
      }
    }
  }
  return null;
}
