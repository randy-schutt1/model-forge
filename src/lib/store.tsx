"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  defaultSettings,
  seedBattles,
  seedModels,
  seedPrompts
} from "./seed-data";
import type { Battle, Model, Prompt, Settings } from "./types";
import { uid } from "./utils";
import { STORAGE_KEY, loadPersistedState } from "./migrate";
import {
  EMPTY_MODEL_STATS,
  EMPTY_PROMPT_STATS,
  computeModelStatsMap,
  computePromptStatsMap,
  type ModelStats,
  type PromptStats
} from "./stats";

interface State {
  models: Model[];
  prompts: Prompt[];
  battles: Battle[];
  settings: Settings;
  demoMode: boolean;
  lastSyncedAt?: string;
}

interface StoreCtx extends State {
  hydrated: boolean;
  // Models
  updateModel: (id: string, patch: Partial<Model>) => void;
  addModel: (m: Model) => void;
  deleteModel: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setCatalog: (models: Model[], lastSyncedAt: string) => void;
  // Prompts
  addPrompt: (p: Omit<Prompt, "id" | "createdAt">) => Prompt;
  updatePrompt: (id: string, patch: Partial<Prompt>) => void;
  deletePrompt: (id: string) => void;
  duplicatePrompt: (id: string) => Prompt | null;
  // Battles
  saveBattle: (b: Battle) => void;
  updateBattle: (id: string, patch: Partial<Battle>) => void;
  deleteBattle: (id: string) => void;
  // Settings
  updateSettings: (patch: Partial<Settings>) => void;
  // Demo mode
  loadDemoData: () => void;
  clearDemoData: () => void;
  resetAll: () => void;
}

const Ctx = createContext<StoreCtx | null>(null);

// Empty by default — real users start with a blank slate (sync models from
// OpenRouter, or load demo data explicitly). No fabricated seed flash.
const initialState: State = {
  models: [],
  prompts: [],
  battles: [],
  settings: defaultSettings,
  demoMode: false
};

function demoState(): State {
  const addedAt = new Date().toISOString();
  return {
    models: seedModels.map((m) => ({ ...m, source: "seed" as const, addedAt })),
    prompts: seedPrompts,
    battles: seedBattles,
    settings: defaultSettings,
    demoMode: true
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const parsed = loadPersistedState();
    if (parsed) {
      setState((s) => ({
        ...s,
        ...parsed,
        models: parsed.models?.length ? parsed.models : s.models,
        prompts: parsed.prompts?.length ? parsed.prompts : s.prompts,
        battles: parsed.battles ?? s.battles,
        settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
        demoMode: parsed.demoMode ?? s.demoMode,
        lastSyncedAt: parsed.lastSyncedAt ?? s.lastSyncedAt
      }));
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // noop — quota handling added in hardening phase
    }
  }, [state, hydrated]);

  const updateModel = useCallback((id: string, patch: Partial<Model>) => {
    setState((s) => ({
      ...s,
      models: s.models.map((m) => (m.id === id ? { ...m, ...patch } : m))
    }));
  }, []);

  const addModel = useCallback((m: Model) => {
    setState((s) => ({ ...s, models: [m, ...s.models] }));
  }, []);

  const deleteModel = useCallback((id: string) => {
    setState((s) => ({ ...s, models: s.models.filter((m) => m.id !== id) }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      models: s.models.map((m) =>
        m.id === id ? { ...m, favorite: !m.favorite } : m
      )
    }));
  }, []);

  // Replace the catalog after an OpenRouter sync (merge is computed in the caller).
  const setCatalog = useCallback((models: Model[], lastSyncedAt: string) => {
    setState((s) => ({ ...s, models, lastSyncedAt }));
  }, []);

  const addPrompt = useCallback((p: Omit<Prompt, "id" | "createdAt">) => {
    const created: Prompt = {
      ...p,
      id: uid("p"),
      createdAt: new Date().toISOString()
    };
    setState((s) => ({ ...s, prompts: [created, ...s.prompts] }));
    return created;
  }, []);

  const updatePrompt = useCallback((id: string, patch: Partial<Prompt>) => {
    setState((s) => ({
      ...s,
      prompts: s.prompts.map((p) => (p.id === id ? { ...p, ...patch } : p))
    }));
  }, []);

  const deletePrompt = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      prompts: s.prompts.filter((p) => p.id !== id)
    }));
  }, []);

  const duplicatePrompt = useCallback((id: string): Prompt | null => {
    let cloned: Prompt | null = null;
    setState((s) => {
      const src = s.prompts.find((p) => p.id === id);
      if (!src) return s;
      cloned = {
        ...src,
        id: uid("p"),
        title: `${src.title} (copy)`,
        createdAt: new Date().toISOString()
      };
      return { ...s, prompts: [cloned, ...s.prompts] };
    });
    return cloned;
  }, []);

  // Pure upsert. No aggregate maintenance — stats are derived (see stats.ts),
  // so saving the same battle N times can never double-count.
  const saveBattle = useCallback((b: Battle) => {
    setState((s) => {
      const exists = s.battles.some((x) => x.id === b.id);
      const battles = exists
        ? s.battles.map((x) => (x.id === b.id ? b : x))
        : [b, ...s.battles];
      return { ...s, battles };
    });
  }, []);

  const updateBattle = useCallback((id: string, patch: Partial<Battle>) => {
    setState((s) => ({
      ...s,
      battles: s.battles.map((b) => (b.id === id ? { ...b, ...patch } : b))
    }));
  }, []);

  const deleteBattle = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      battles: s.battles.filter((b) => b.id !== id)
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState((s) => ({ ...demoState(), settings: s.settings }));
  }, []);

  const clearDemoData = useCallback(() => {
    setState((s) => ({
      ...initialState,
      settings: s.settings,
      demoMode: false
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState({ ...initialState });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // noop
    }
  }, []);

  const value = useMemo<StoreCtx>(
    () => ({
      ...state,
      hydrated,
      updateModel,
      addModel,
      deleteModel,
      toggleFavorite,
      setCatalog,
      addPrompt,
      updatePrompt,
      deletePrompt,
      duplicatePrompt,
      saveBattle,
      updateBattle,
      deleteBattle,
      updateSettings,
      loadDemoData,
      clearDemoData,
      resetAll
    }),
    [
      state,
      hydrated,
      updateModel,
      addModel,
      deleteModel,
      toggleFavorite,
      setCatalog,
      addPrompt,
      updatePrompt,
      deletePrompt,
      duplicatePrompt,
      saveBattle,
      updateBattle,
      deleteBattle,
      updateSettings,
      loadDemoData,
      clearDemoData,
      resetAll
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

// --- Derived-stats hooks (single source of truth for aggregates) ---

export function useModelStatsMap(): Map<string, ModelStats> {
  const { battles } = useStore();
  return useMemo(() => computeModelStatsMap(battles), [battles]);
}

export function useModelStats(modelId: string): ModelStats {
  const map = useModelStatsMap();
  return map.get(modelId) ?? EMPTY_MODEL_STATS;
}

export function usePromptStatsMap(): Map<string, PromptStats> {
  const { battles } = useStore();
  return useMemo(() => computePromptStatsMap(battles), [battles]);
}

export function usePromptStats(promptId: string): PromptStats {
  const map = usePromptStatsMap();
  return map.get(promptId) ?? EMPTY_PROMPT_STATS;
}
