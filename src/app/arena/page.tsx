"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  Swords,
  Plus,
  X,
  Sparkles,
  Search,
  Save,
  Eye,
  EyeOff,
  Calculator,
  AlertTriangle,
  Loader2,
  ScrollText,
  Bot,
  Settings as SettingsIcon,
  Check,
  Star
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader } from "@/components/shell/page-header";
import { IconBadge } from "@/components/ui/icon";
import { Donut } from "@/components/ui/donut";
import { ProviderLogo } from "@/components/ui/provider-logo";
import { cn, formatCurrency, welcomeGreeting } from "@/lib/utils";
import { runBattle } from "@/lib/battle-runner";
import type { Prompt, PromptCategory, SavedSetup } from "@/lib/types";

type Step = "prompt" | "models" | "settings";

function ArenaSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-16 animate-pulse rounded-2xl bg-bg-elevated/60" />
      <div className="h-12 animate-pulse rounded-2xl bg-bg-elevated/40" />
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 space-y-4 lg:col-span-9">
          <div className="h-64 animate-pulse rounded-2xl bg-bg-elevated/40" />
          <div className="h-64 animate-pulse rounded-2xl bg-bg-elevated/40" />
        </div>
        <div className="col-span-12 space-y-4 lg:col-span-3">
          <div className="h-40 animate-pulse rounded-2xl bg-bg-elevated/40" />
          <div className="h-40 animate-pulse rounded-2xl bg-bg-elevated/40" />
        </div>
      </div>
    </div>
  );
}

export default function ArenaPage() {
  return (
    <Suspense fallback={<ArenaSkeleton />}>
      <ArenaContent />
    </Suspense>
  );
}

function ArenaContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const { prompts, models, settings, battles, savedSetups, rubrics, saveBattle, addPrompt, addSavedSetup, deleteSavedSetup } =
    useStore();
  const toast = useToast();

  const preselectedModels = (sp.get("models") ?? "").split(",").filter(Boolean);
  const preselectedPrompt = sp.get("prompt") ?? "";
  const [setupsOpen, setSetupsOpen] = useState(false);

  const monthSpend = useMemo(() => {
    const start = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    return battles
      .filter((b) => new Date(b.createdAt).getTime() >= start)
      .reduce((s, b) => s + b.totalCost, 0);
  }, [battles]);
  const budgetBlocked = settings.hardStop && monthSpend >= settings.monthlyBudget;

  const [step, setStep] = useState<Step>("prompt");
  const [promptMode, setPromptMode] = useState<"library" | "adhoc">("library");
  const [selectedPromptId, setSelectedPromptId] = useState<string>(preselectedPrompt);
  const [adhocBody, setAdhocBody] = useState("");
  const [adhocTitle, setAdhocTitle] = useState("");
  const [adhocCategory, setAdhocCategory] = useState<PromptCategory>("coding");

  const [selectedModels, setSelectedModels] = useState<Set<string>>(
    () => new Set(preselectedModels)
  );
  const [modelQuery, setModelQuery] = useState("");

  const [blindMode, setBlindMode] = useState(settings.defaultBlindMode);
  const [useCase, setUseCase] = useState("");
  const [rubric, setRubric] = useState<string>(settings.defaultRubric);
  const [running, setRunning] = useState(false);
  const [hasServerKey, setHasServerKey] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/openrouter")
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled) setHasServerKey(Boolean(j?.serverKey));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (preselectedPrompt) setStep("models");
  }, [preselectedPrompt]);

  const selectedPrompt = prompts.find((p) => p.id === selectedPromptId);

  const filteredModels = useMemo(() => {
    const q = modelQuery.toLowerCase();
    return models.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.provider.toLowerCase().includes(q)
    );
  }, [models, modelQuery]);

  const selectedModelList = useMemo(
    () => models.filter((m) => selectedModels.has(m.id)),
    [models, selectedModels]
  );

  const estimate = useMemo(() => {
    const inT = 1000;
    const outT = 800;
    const cost = selectedModelList.reduce(
      (s, m) =>
        s + (inT / 1_000_000) * m.inputPricePerMTok + (outT / 1_000_000) * m.outputPricePerMTok,
      0
    );
    return {
      cost,
      avgPerModel: cost / Math.max(1, selectedModelList.length),
      inputTokens: selectedModelList.length * inT,
      outputTokens: selectedModelList.length * outT
    };
  }, [selectedModelList]);

  const promptReady =
    (selectedPrompt && promptMode === "library") ||
    (promptMode === "adhoc" && adhocTitle.trim() && adhocBody.trim());
  const modelsReady = selectedModels.size >= 2;
  const canRun = promptReady && modelsReady;

  function toggleModel(id: string) {
    setSelectedModels((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  async function startBattle() {
    if (!canRun || budgetBlocked) return;
    // Confirm when the estimate exceeds the expensive-test threshold.
    if (estimate.cost > settings.expensiveTestThreshold) {
      const ok = window.confirm(
        `This battle is estimated at ${formatCurrency(estimate.cost)}, above your expensive-test threshold of ${formatCurrency(
          settings.expensiveTestThreshold
        )}. Run anyway?`
      );
      if (!ok) return;
    }
    setRunning(true);

    let promptToUse: Pick<Prompt, "id" | "title" | "body" | "category">;
    if (selectedPrompt && promptMode === "library") {
      promptToUse = {
        id: selectedPrompt.id,
        title: selectedPrompt.title,
        body: selectedPrompt.body,
        category: selectedPrompt.category
      };
    } else {
      const newP = addPrompt({
        title: adhocTitle,
        body: adhocBody,
        category: adhocCategory,
        tags: ["adhoc"],
        difficulty: "medium",
        expectedOutput: "text",
        archived: false
      });
      promptToUse = { id: newP.id, title: newP.title, body: newP.body, category: newP.category };
    }

    try {
      const battle = await runBattle({
        prompt: promptToUse,
        models: selectedModelList,
        useCase,
        blindMode,
        rubricId: rubric,
        apiKey: settings.openRouterKey,
        serverMode: hasServerKey
      });
      const okCount = battle.responses.filter((r) => r.status === "ok").length;
      const failed = battle.responses.length - okCount;
      if (okCount === 0) {
        // Don't send a fully-failed battle to scoring; let the user retry.
        toast.push("All models failed to respond. Check your API key or try again.", "error");
        setRunning(false);
        return;
      }
      if (failed > 0) {
        toast.push(`${failed} model${failed === 1 ? "" : "s"} failed — scoring the rest.`, "info");
      }
      saveBattle(battle);
      router.push(`/results/${battle.id}?evaluate=1`);
    } catch (err) {
      toast.push(err instanceof Error ? err.message : "Battle failed to run.", "error");
      setRunning(false);
    }
  }

  const overBudget = estimate.cost > settings.expensiveTestThreshold;

  const STEPS: { id: Step; label: string; done: boolean }[] = [
    { id: "prompt", label: "Prompt", done: !!promptReady },
    { id: "models", label: "Models", done: modelsReady },
    { id: "settings", label: "Settings", done: true }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        greeting={welcomeGreeting(settings.profile.displayName)}
        title="Battle Arena"
        description="Pick a prompt, select 2+ models, and run a blind evaluation."
        actions={
          <>
            <div className="relative">
              <button onClick={() => setSetupsOpen((v) => !v)} className="btn-secondary">
                <Save size={14} /> Load Saved Setup
              </button>
              {setupsOpen && (
                <SavedSetupsPopover
                  setups={savedSetups}
                  onClose={() => setSetupsOpen(false)}
                  onLoad={(s) => {
                    setPromptMode("library");
                    setSelectedPromptId(s.promptId ?? "");
                    setSelectedModels(new Set(s.modelIds));
                    setBlindMode(s.blindMode);
                    setRubric(s.rubric);
                    setUseCase(s.useCase ?? "");
                    setSetupsOpen(false);
                  }}
                  onSaveCurrent={() => {
                    const name = window.prompt("Name this setup:");
                    if (!name?.trim()) return;
                    addSavedSetup({
                      name: name.trim(),
                      promptId: promptMode === "library" ? selectedPromptId : undefined,
                      modelIds: Array.from(selectedModels),
                      blindMode,
                      rubric,
                      useCase
                    });
                  }}
                  onDelete={deleteSavedSetup}
                />
              )}
            </div>
            <button
              onClick={startBattle}
              disabled={!canRun || running || budgetBlocked}
              className="btn-primary"
            >
              {running ? <Loader2 size={14} className="animate-spin" /> : <Swords size={14} />}
              Run Battle
            </button>
          </>
        }
      />

      {/* Step pill tabs */}
      <div className="panel flex items-center gap-2 p-2">
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setStep(s.id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition",
              step === s.id
                ? "bg-brand-violet/15 text-text-primary border border-brand-violet/40 shadow-glow-violet"
                : "border border-transparent text-text-secondary hover:bg-bg-hover/60"
            )}
          >
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-semibold",
                s.done
                  ? "bg-status-success/15 text-status-success"
                  : step === s.id
                  ? "bg-brand-violet/20 text-brand-glow"
                  : "bg-bg-elevated text-text-muted"
              )}
            >
              {s.done ? <Check size={12} /> : i + 1}
            </span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-9 space-y-4">
          {/* ROW 1 — Prompt Selection + Selected Models */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className={cn("panel p-5", step === "prompt" && "border-brand-violet/40")}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconBadge tone="violet"><ScrollText size={14} /></IconBadge>
                  <span className="text-sm font-medium text-text-primary">Prompt Selection</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPromptMode("library")}
                    className={cn(
                      "rounded-md px-2 py-1 text-[11px]",
                      promptMode === "library"
                        ? "bg-brand-violet/15 text-brand-glow"
                        : "text-text-muted hover:text-text-secondary"
                    )}
                  >
                    Saved Prompt
                  </button>
                  <button
                    onClick={() => setPromptMode("adhoc")}
                    className={cn(
                      "rounded-md px-2 py-1 text-[11px]",
                      promptMode === "adhoc"
                        ? "bg-brand-violet/15 text-brand-glow"
                        : "text-text-muted hover:text-text-secondary"
                    )}
                  >
                    Ad-hoc
                  </button>
                </div>
              </div>
              {promptMode === "library" ? (
                <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
                  {prompts
                    .filter((p) => !p.archived)
                    .map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPromptId(p.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition",
                          selectedPromptId === p.id
                            ? "border-brand-violet/50 bg-brand-violet/10"
                            : "border-border bg-bg-base/40 hover:border-border-strong"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm text-text-primary">{p.title}</div>
                          <div className="truncate text-[11px] text-text-muted">
                            {p.body.slice(0, 80)}…
                          </div>
                        </div>
                        <span className="chip-violet text-[10px] capitalize">{p.category}</span>
                      </button>
                    ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    placeholder="Prompt title"
                    value={adhocTitle}
                    onChange={(e) => setAdhocTitle(e.target.value)}
                    className="input"
                  />
                  <textarea
                    placeholder="Type a prompt..."
                    value={adhocBody}
                    onChange={(e) => setAdhocBody(e.target.value)}
                    className="input min-h-[120px] font-mono text-xs"
                  />
                  <select
                    className="input w-auto"
                    value={adhocCategory}
                    onChange={(e) => setAdhocCategory(e.target.value as PromptCategory)}
                  >
                    {["coding", "writing", "reasoning", "design", "strategy", "translation", "data", "general"].map((c) => (
                      <option key={c} value={c} className="capitalize">{c}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className={cn("panel p-5", step === "models" && "border-brand-violet/40")}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconBadge tone="cyan"><Bot size={14} /></IconBadge>
                  <span className="text-sm font-medium text-text-primary">Selected Models</span>
                </div>
                <span className="chip-cyan text-[10px]">{selectedModelList.length} selected</span>
              </div>
              {selectedModelList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-bg-base/40 p-8 text-center text-xs text-text-muted">
                  Pick 2+ models from the selector below.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedModelList.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-xl border border-brand-violet/40 bg-brand-violet/5 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ProviderLogo provider={m.provider} size={32} />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-text-primary">{m.name}</div>
                          <div className="text-[10px] text-text-muted">{m.provider}</div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-[10px] text-text-muted">
                          {m.free ? "Free" : `${formatCurrency(m.inputPricePerMTok)}/M`}
                        </span>
                        <button
                          onClick={() => toggleModel(m.id)}
                          className="text-text-muted hover:text-status-danger"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ROW 2 — Model Selector + Battle Settings */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr_1fr]">
            <div className="panel p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconBadge tone="violet"><Bot size={14} /></IconBadge>
                  <span className="text-sm font-medium text-text-primary">Model Selector</span>
                </div>
                <div className="relative w-56">
                  <Search size={12} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    className="input pl-8 py-1.5 text-xs"
                    placeholder="Search models..."
                    value={modelQuery}
                    onChange={(e) => setModelQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid max-h-[320px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredModels.map((m) => {
                  const on = selectedModels.has(m.id);
                  return (
                    <button
                      key={m.id}
                      onClick={() => toggleModel(m.id)}
                      className={cn(
                        "flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition",
                        on
                          ? "border-brand-violet/50 bg-brand-violet/10"
                          : "border-border bg-bg-base/40 hover:border-border-strong"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ProviderLogo provider={m.provider} size={28} />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-text-primary">{m.name}</div>
                          <div className="truncate text-[10px] text-text-muted">
                            {m.provider} · {(m.contextLength / 1000).toFixed(0)}K
                          </div>
                        </div>
                      </div>
                      <div className="ml-2 flex items-center gap-1">
                        {m.favorite && (
                          <Star size={10} className="fill-status-warning text-status-warning" />
                        )}
                        {on && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-md bg-brand-violet text-white">
                            <Check size={10} />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={cn("panel p-5", step === "settings" && "border-brand-violet/40")}>
              <div className="mb-3 flex items-center gap-2">
                <IconBadge tone="amber"><SettingsIcon size={14} /></IconBadge>
                <span className="text-sm font-medium text-text-primary">Battle Settings</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-border bg-bg-base/40 px-3 py-2.5">
                  <div className="flex items-center gap-2 text-xs">
                    {blindMode ? <Eye size={12} /> : <EyeOff size={12} />}
                    <span className="text-text-secondary">Blind evaluation</span>
                  </div>
                  <button
                    onClick={() => setBlindMode(!blindMode)}
                    className={cn(
                      "relative h-5 w-9 rounded-full transition",
                      blindMode ? "bg-brand-violet/70" : "bg-bg-hover"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 h-4 w-4 rounded-full bg-white transition",
                        blindMode ? "left-[18px]" : "left-0.5"
                      )}
                    />
                  </button>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-wider text-text-muted">
                    Scoring rubric
                  </label>
                  <select className="input" value={rubric} onChange={(e) => setRubric(e.target.value)}>
                    {rubrics.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-wider text-text-muted">
                    Use case / project
                  </label>
                  <input
                    className="input"
                    placeholder="e.g. App builder"
                    value={useCase}
                    onChange={(e) => setUseCase(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ROW 3 — Cost Estimate + Ready to Battle */}
          <div className={cn("grid grid-cols-1 gap-4", settings.showCostEstimates && "lg:grid-cols-[1.4fr_1fr]")}>
            {settings.showCostEstimates && (
            <div className="panel p-5">
              <div className="mb-3 flex items-center gap-2">
                <IconBadge tone="amber"><Calculator size={14} /></IconBadge>
                <span className="text-sm font-medium text-text-primary">Cost Estimate</span>
                <span className="ml-auto text-[10px] text-text-muted">≈ 1K in / 800 out per model</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Big label="Total" value={formatCurrency(estimate.cost)} tone="primary" />
                <Big label="Per model" value={formatCurrency(estimate.avgPerModel)} />
                <Big label="vs monthly" value={`${((estimate.cost / settings.monthlyBudget) * 100).toFixed(2)}%`} />
              </div>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-bg-hover">
                <div
                  className={cn(
                    "h-full rounded-full",
                    overBudget ? "bg-status-warning" : "bg-violet-cyan"
                  )}
                  style={{ width: `${Math.min(100, (estimate.cost / settings.expensiveTestThreshold) * 100)}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-text-muted">
                <span>Within budget</span>
                <span>Threshold {formatCurrency(settings.expensiveTestThreshold)}</span>
              </div>
            </div>
            )}

            <div className="panel relative overflow-hidden p-5">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-violet/30 blur-3xl" />
              <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-brand-cyan/20 blur-3xl" />
              <div className="relative flex h-full flex-col">
                <div className="text-sm font-medium text-text-primary">Ready to Battle</div>
                <div className="mt-1 text-[11px] text-text-muted">
                  {budgetBlocked
                    ? "Monthly budget reached — hard stop is on."
                    : canRun
                    ? "All checks passed."
                    : "Pick a prompt and 2+ models."}
                </div>
                <button
                  onClick={startBattle}
                  disabled={!canRun || running || budgetBlocked}
                  className="btn-primary mt-auto w-full justify-center text-base px-6 py-4 mt-4"
                >
                  {running ? <Loader2 size={16} className="animate-spin" /> : <Swords size={16} />}
                  Run Battle
                </button>
                {budgetBlocked && (
                  <div className="mt-2 flex items-start gap-1.5 text-[10px] text-status-danger">
                    <AlertTriangle size={11} className="mt-0.5 shrink-0" />
                    Spending hit {formatCurrency(settings.monthlyBudget)}. Disable hard stop or raise the budget in Settings.
                  </div>
                )}
                {!budgetBlocked && overBudget && (
                  <div className="mt-2 flex items-start gap-1.5 text-[10px] text-status-warning">
                    <AlertTriangle size={11} className="mt-0.5 shrink-0" />
                    Above expensive-test threshold.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Right rail */}
        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="violet"><Sparkles size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Battle Summary</span>
            </div>
            <ul className="space-y-2 text-xs">
              <RowMini
                label="Prompt"
                value={
                  selectedPrompt?.title ??
                  adhocTitle ??
                  "—"
                }
              />
              <RowMini
                label="Prompt category"
                value={selectedPrompt?.category ?? adhocCategory}
                accent
              />
              <RowMini
                label="Blind mode"
                value={blindMode ? "On" : "Off"}
                accent={blindMode}
              />
              <RowMini
                label="Models"
                value={String(selectedModels.size)}
                accent={modelsReady}
              />
              {settings.showCostEstimates && (
                <RowMini label="Estimated cost" value={formatCurrency(estimate.cost)} />
              )}
            </ul>
          </div>

          {settings.showCostEstimates && (
          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="cyan"><Calculator size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Cost split</span>
            </div>
            <div className="flex items-center gap-3">
              <Donut
                size={108}
                thickness={16}
                data={selectedModelList.map((m, i) => ({
                  label: m.name,
                  value:
                    (1000 / 1_000_000) * m.inputPricePerMTok +
                    (800 / 1_000_000) * m.outputPricePerMTok,
                  color: ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24", "#34d399", "#f87171"][i % 6]
                }))}
                centerLabel={
                  <>
                    <div className="text-[10px] text-text-muted">Total</div>
                    <div className="text-sm font-semibold text-text-primary">
                      {formatCurrency(estimate.cost)}
                    </div>
                  </>
                }
              />
              <div className="flex-1 space-y-1 text-[11px]">
                {selectedModelList.slice(0, 4).map((m, i) => (
                  <div key={m.id} className="flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24"][i % 4] }}
                    />
                    <span className="flex-1 truncate text-text-secondary">{m.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          )}

          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="amber"><Sparkles size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Recent Battles</span>
            </div>
            <RecentList />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Big({
  label,
  value,
  tone = "default"
}: {
  label: string;
  value: string;
  tone?: "default" | "primary";
}) {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-base/40 p-3">
      <div className="text-[10px] uppercase tracking-wider text-text-muted">{label}</div>
      <div
        className={cn(
          "mt-1 text-2xl font-semibold",
          tone === "primary" ? "text-gradient" : "text-text-primary"
        )}
      >
        {value}
      </div>
    </div>
  );
}

function RowMini({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <li className="flex items-center justify-between gap-2">
      <span className="text-text-muted">{label}</span>
      <span
        className={cn(
          "truncate max-w-[60%] text-right capitalize",
          accent ? "text-status-success" : "text-text-primary"
        )}
      >
        {value}
      </span>
    </li>
  );
}

function SavedSetupsPopover({
  setups,
  onClose,
  onLoad,
  onSaveCurrent,
  onDelete
}: {
  setups: SavedSetup[];
  onClose: () => void;
  onLoad: (s: SavedSetup) => void;
  onSaveCurrent: () => void;
  onDelete: (id: string) => void;
}) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="panel absolute right-0 z-50 mt-2 w-72 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-text-primary">Saved setups</span>
          <button onClick={onSaveCurrent} className="btn-ghost text-[11px]">
            <Save size={11} /> Save current
          </button>
        </div>
        {setups.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-bg-base/40 p-4 text-center text-[11px] text-text-muted">
            No saved setups yet. Configure a battle, then “Save current”.
          </div>
        ) : (
          <ul className="max-h-64 space-y-1 overflow-y-auto">
            {setups.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-bg-hover/50"
              >
                <button onClick={() => onLoad(s)} className="min-w-0 flex-1 text-left">
                  <div className="truncate text-xs text-text-primary">{s.name}</div>
                  <div className="text-[10px] text-text-muted">
                    {s.modelIds.length} models{s.promptId ? "" : " · ad-hoc"}
                  </div>
                </button>
                <button
                  onClick={() => onDelete(s.id)}
                  className="text-text-muted hover:text-status-danger"
                  aria-label={`Delete setup ${s.name}`}
                >
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function RecentList() {
  const { battles, models } = useStore();
  if (battles.length === 0) return <div className="text-xs text-text-muted">No battles yet.</div>;
  return (
    <div className="space-y-1.5">
      {battles.slice(0, 4).map((b) => {
        const matchup = b.modelIds
          .slice(0, 2)
          .map((id) => models.find((x) => x.id === id)?.name ?? "—")
          .join(" vs ");
        return (
          <Link
            key={b.id}
            href={`/results/${b.id}`}
            className="block rounded-md px-2 py-1.5 text-xs hover:bg-bg-hover/40"
          >
            <div className="truncate text-text-primary">{b.promptTitle}</div>
            <div className="text-[10px] text-text-muted truncate">
              {matchup} · {formatCurrency(b.totalCost)}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
