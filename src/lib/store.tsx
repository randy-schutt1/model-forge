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
import type {
  AppNotification,
  Battle,
  Model,
  Prompt,
  Rubric,
  SavedSetup,
  Settings
} from "./types";
import { uid, formatDateS, formatTimeS, formatRelativeS } from "./utils";
import { BUILTIN_RUBRICS } from "./constants";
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
  notifications: AppNotification[];
  savedSetups: SavedSetup[];
  rubrics: Rubric[];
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
  // Notifications
  notify: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  markNotificationsRead: () => void;
  clearNotifications: () => void;
  // Saved setups
  addSavedSetup: (s: Omit<SavedSetup, "id" | "createdAt">) => void;
  deleteSavedSetup: (id: string) => void;
  // Rubrics
  addRubric: (r: Omit<Rubric, "id">) => Rubric;
  updateRubric: (id: string, patch: Partial<Rubric>) => void;
  deleteRubric: (id: string) => void;
  // Demo mode
  loadDemoData: () => void;
  clearDemoData: () => void;
  importState: (parsed: Partial<State>) => void;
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
  notifications: [],
  savedSetups: [],
  rubrics: BUILTIN_RUBRICS,
  demoMode: false
};

function demoState(): State {
  const addedAt = new Date().toISOString();
  return {
    ...initialState,
    models: seedModels.map((m) => ({ ...m, source: "seed" as const, addedAt })),
    prompts: seedPrompts,
    battles: seedBattles,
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
        settings: {
          ...defaultSettings,
          ...(parsed.settings ?? {}),
          notifications: { ...defaultSettings.notifications, ...(parsed.settings?.notifications ?? {}) },
          profile: { ...defaultSettings.profile, ...(parsed.settings?.profile ?? {}) }
        },
        notifications: parsed.notifications ?? s.notifications,
        savedSetups: parsed.savedSetups ?? s.savedSetups,
        rubrics: parsed.rubrics?.length ? parsed.rubrics : s.rubrics,
        demoMode: parsed.demoMode ?? s.demoMode,
        lastSyncedAt: parsed.lastSyncedAt ?? s.lastSyncedAt
      }));
    }
    setHydrated(true);
  }, []);

  // Debounced persistence (300ms) so rapid edits (e.g. typing notes) don't
  // re-serialize the whole state on every keystroke. Surfaces quota errors via
  // a window event instead of silently dropping writes.
  useEffect(() => {
    if (!hydrated) return;
    const handle = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        const isQuota =
          err instanceof DOMException &&
          (err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED");
        if (isQuota && typeof window !== "undefined") {
          window.dispatchEvent(new Event("mf:storage-full"));
        }
      }
    }, 300);
    return () => clearTimeout(handle);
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

  const notify = useCallback((n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
    const item: AppNotification = {
      ...n,
      id: uid("n"),
      createdAt: new Date().toISOString(),
      read: false
    };
    setState((s) => ({ ...s, notifications: [item, ...s.notifications].slice(0, 50) }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.read ? n : { ...n, read: true }))
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setState((s) => ({ ...s, notifications: [] }));
  }, []);

  const addSavedSetup = useCallback((setup: Omit<SavedSetup, "id" | "createdAt">) => {
    const item: SavedSetup = { ...setup, id: uid("setup"), createdAt: new Date().toISOString() };
    setState((s) => ({ ...s, savedSetups: [item, ...s.savedSetups] }));
  }, []);

  const deleteSavedSetup = useCallback((id: string) => {
    setState((s) => ({ ...s, savedSetups: s.savedSetups.filter((x) => x.id !== id) }));
  }, []);

  const addRubric = useCallback((r: Omit<Rubric, "id">) => {
    const item: Rubric = { ...r, id: uid("rb") };
    setState((s) => ({ ...s, rubrics: [...s.rubrics, item] }));
    return item;
  }, []);

  const updateRubric = useCallback((id: string, patch: Partial<Rubric>) => {
    setState((s) => ({
      ...s,
      rubrics: s.rubrics.map((r) => (r.id === id ? { ...r, ...patch } : r))
    }));
  }, []);

  const deleteRubric = useCallback((id: string) => {
    setState((s) => ({ ...s, rubrics: s.rubrics.filter((r) => r.id !== id) }));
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

  const importState = useCallback((parsed: Partial<State>) => {
    setState((s) => ({
      ...s,
      ...parsed,
      settings: {
        ...defaultSettings,
        ...(parsed.settings ?? s.settings),
        notifications: { ...defaultSettings.notifications, ...(parsed.settings?.notifications ?? {}) },
        profile: { ...defaultSettings.profile, ...(parsed.settings?.profile ?? {}) }
      },
      rubrics: parsed.rubrics?.length ? parsed.rubrics : s.rubrics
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
      notify,
      markNotificationsRead,
      clearNotifications,
      addSavedSetup,
      deleteSavedSetup,
      addRubric,
      updateRubric,
      deleteRubric,
      loadDemoData,
      clearDemoData,
      importState,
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
      notify,
      markNotificationsRead,
      clearNotifications,
      addSavedSetup,
      deleteSavedSetup,
      addRubric,
      updateRubric,
      deleteRubric,
      loadDemoData,
      clearDemoData,
      importState,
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

// Settings-aware date/time formatters bound to the user's preferences.
export function useFormat() {
  const { settings } = useStore();
  return useMemo(
    () => ({
      date: (d: string | Date) => formatDateS(d, settings),
      time: (d: string | Date) => formatTimeS(d, settings),
      relative: (d: string | Date) => formatRelativeS(d, settings),
      dateTime: (d: string | Date) => `${formatDateS(d, settings)} · ${formatTimeS(d, settings)}`
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.dateFormat, settings.timeFormat, settings.timezone]
  );
}
