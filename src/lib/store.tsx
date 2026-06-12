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

const LS_KEY = "model-forge-state-v1";

interface State {
  models: Model[];
  prompts: Prompt[];
  battles: Battle[];
  settings: Settings;
}

interface StoreCtx extends State {
  hydrated: boolean;
  // Models
  updateModel: (id: string, patch: Partial<Model>) => void;
  toggleFavorite: (id: string) => void;
  // Prompts
  addPrompt: (p: Omit<Prompt, "id" | "createdAt" | "battlesCount">) => Prompt;
  updatePrompt: (id: string, patch: Partial<Prompt>) => void;
  deletePrompt: (id: string) => void;
  duplicatePrompt: (id: string) => Prompt | null;
  // Battles
  saveBattle: (b: Battle) => void;
  updateBattle: (id: string, patch: Partial<Battle>) => void;
  // Settings
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
}

const Ctx = createContext<StoreCtx | null>(null);

const initialState: State = {
  models: seedModels,
  prompts: seedPrompts,
  battles: seedBattles,
  settings: defaultSettings
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<State>;
        setState((s) => ({
          ...s,
          ...parsed,
          // Always re-seed if cleared
          models: parsed.models?.length ? parsed.models : s.models,
          prompts: parsed.prompts?.length ? parsed.prompts : s.prompts,
          battles: parsed.battles?.length ? parsed.battles : s.battles,
          settings: { ...defaultSettings, ...(parsed.settings ?? {}) }
        }));
      }
    } catch {
      // noop
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch {
      // noop
    }
  }, [state, hydrated]);

  const updateModel = useCallback((id: string, patch: Partial<Model>) => {
    setState((s) => ({
      ...s,
      models: s.models.map((m) => (m.id === id ? { ...m, ...patch } : m))
    }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      models: s.models.map((m) =>
        m.id === id ? { ...m, favorite: !m.favorite } : m
      )
    }));
  }, []);

  const addPrompt = useCallback(
    (p: Omit<Prompt, "id" | "createdAt" | "battlesCount">) => {
      const created: Prompt = {
        ...p,
        id: uid("p"),
        createdAt: new Date().toISOString(),
        battlesCount: 0
      };
      setState((s) => ({ ...s, prompts: [created, ...s.prompts] }));
      return created;
    },
    []
  );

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
        createdAt: new Date().toISOString(),
        battlesCount: 0,
        lastUsedAt: undefined
      };
      return { ...s, prompts: [cloned, ...s.prompts] };
    });
    return cloned;
  }, []);

  const saveBattle = useCallback((b: Battle) => {
    setState((s) => {
      // Update aggregated model performance
      const winnerModelId =
        b.winnerResponseId
          ? b.responses.find((r) => r.id === b.winnerResponseId)?.modelId
          : undefined;
      const tieIds = new Set(b.tiedResponseIds ?? []);
      const tiedModelIds = new Set(
        b.responses.filter((r) => tieIds.has(r.id)).map((r) => r.modelId)
      );

      const models = s.models.map((m) => {
        if (!b.modelIds.includes(m.id)) return m;
        const resp = b.responses.find((r) => r.modelId === m.id);
        if (!resp) return m;
        const isWinner = winnerModelId === m.id;
        const isTie = tiedModelIds.has(m.id);
        const isLoss = !isWinner && !isTie && b.judgment !== "all_good" && b.judgment !== "all_bad";
        const battlesCount = m.battlesCount + 1;
        const wins = m.wins + (isWinner || b.judgment === "all_good" ? 1 : 0);
        const ties = m.ties + (isTie ? 1 : 0);
        const losses = m.losses + (isLoss ? 1 : 0);
        const newScore =
          (m.avgScore * m.battlesCount + (resp.scores?.overall ?? 0)) /
          battlesCount;
        const newLatency =
          (m.avgLatencyMs * m.battlesCount + resp.latencyMs) / battlesCount;
        return {
          ...m,
          battlesCount,
          wins,
          ties,
          losses,
          avgScore: newScore,
          avgLatencyMs: newLatency,
          totalSpend: m.totalSpend + resp.cost,
          lastTestedAt: b.createdAt
        };
      });

      // Prompt updates
      const prompts = s.prompts.map((p) =>
        p.id === b.promptId
          ? {
              ...p,
              battlesCount: p.battlesCount + 1,
              lastUsedAt: b.createdAt
            }
          : p
      );

      const existing = s.battles.find((x) => x.id === b.id);
      const battles = existing
        ? s.battles.map((x) => (x.id === b.id ? b : x))
        : [b, ...s.battles];

      return { ...s, models, prompts, battles };
    });
  }, []);

  const updateBattle = useCallback((id: string, patch: Partial<Battle>) => {
    setState((s) => ({
      ...s,
      battles: s.battles.map((b) => (b.id === id ? { ...b, ...patch } : b))
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const resetAll = useCallback(() => {
    setState(initialState);
    try {
      localStorage.removeItem(LS_KEY);
    } catch {
      // noop
    }
  }, []);

  const value = useMemo<StoreCtx>(
    () => ({
      ...state,
      hydrated,
      updateModel,
      toggleFavorite,
      addPrompt,
      updatePrompt,
      deletePrompt,
      duplicatePrompt,
      saveBattle,
      updateBattle,
      updateSettings,
      resetAll
    }),
    [
      state,
      hydrated,
      updateModel,
      toggleFavorite,
      addPrompt,
      updatePrompt,
      deletePrompt,
      duplicatePrompt,
      saveBattle,
      updateBattle,
      updateSettings,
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
