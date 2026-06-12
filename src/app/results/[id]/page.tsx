"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  Trophy,
  Crown,
  Equal,
  X,
  RefreshCcw,
  Save,
  EyeOff,
  Eye,
  Swords,
  Trash2,
  Copy
} from "lucide-react";
import { useStore, useFormat } from "@/lib/store";
import { PageHeader } from "@/components/shell/page-header";
import { Empty } from "@/components/ui/empty";
import { Stars } from "@/components/ui/stars";
import { IconBadge } from "@/components/ui/icon";
import { Donut } from "@/components/ui/donut";
import { ProviderLogo } from "@/components/ui/provider-logo";
import { cn, formatCurrency } from "@/lib/utils";
import { resolveRubric, weightedOverall } from "@/lib/rubric";
import type {
  Battle,
  BattleJudgment,
  BattleResponse,
  ResponseScores
} from "@/lib/types";

export default function ResultDetailPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-bg-elevated/40" />}>
      <ResultDetailContent />
    </Suspense>
  );
}

function ResultDetailContent() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const router = useRouter();
  const { battles, models, settings, rubrics, saveBattle, updateModel, deleteBattle, notify } = useStore();
  const fmt = useFormat();
  const battle = battles.find((b) => b.id === id);
  const rubric = resolveRubric(rubrics, battle?.rubricId);
  const scoreDims = rubric.dims;

  // Carries both prompt + models so re-runs reproduce the matchup; guards the
  // ad-hoc case where promptId is undefined (avoids "prompt=undefined").
  const rerunHref = (() => {
    const params = new URLSearchParams();
    if (battle?.promptId) params.set("prompt", battle.promptId);
    if (battle?.modelIds.length) params.set("models", battle.modelIds.join(","));
    return `/arena?${params.toString()}`;
  })();

  function removeBattle() {
    if (!battle) return;
    if (settings.confirmBeforeDeleting && !window.confirm("Delete this battle? This cannot be undone.")) return;
    deleteBattle(battle.id);
    router.push("/results");
  }

  // Local working copy for evaluation
  const [working, setWorking] = useState<Battle | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (battle) {
      setWorking(battle);
      setRevealed(battle.status === "saved" || !battle.blindMode);
      setNotes(battle.notes ?? "");
    }
  }, [battle]);

  if (!battle || !working) {
    return (
      <div className="space-y-4">
        <button onClick={() => router.back()} className="btn-ghost"><ArrowLeft size={14} /> Back</button>
        <Empty title="Result not found" />
      </div>
    );
  }

  const isEvaluating = working.status === "evaluating" || sp.get("evaluate") === "1";

  function patchResponse(rid: string, patch: Partial<BattleResponse>) {
    setWorking((w) =>
      w
        ? { ...w, responses: w.responses.map((r) => (r.id === rid ? { ...r, ...patch } : r)) }
        : w
    );
  }

  function setScore(rid: string, key: keyof ResponseScores, value: number) {
    setWorking((w) => {
      if (!w) return w;
      return {
        ...w,
        responses: w.responses.map((r) => {
          if (r.id !== rid) return r;
          const base: ResponseScores = r.scores ?? {
            accuracy: 0,
            completeness: 0,
            instructionFollowing: 0,
            structure: 0,
            usefulness: 0,
            overall: 0
          };
          const next = { ...base, [key]: value };
          next.overall = weightedOverall(next, rubric);
          return { ...r, scores: next };
        })
      };
    });
  }

  function setJudgment(j: BattleJudgment, payload?: { winnerId?: string; tieIds?: string[] }) {
    setWorking((w) =>
      w
        ? {
            ...w,
            judgment: j,
            winnerResponseId: payload?.winnerId,
            tiedResponseIds: payload?.tieIds
          }
        : w
    );
  }

  function submit() {
    if (!working) return;
    const wasUnsaved = working.status !== "saved";
    const next: Battle = {
      ...working,
      notes,
      status: "saved"
    };
    saveBattle(next);
    if (wasUnsaved && settings.notifications.battleCompleted) {
      notify({
        kind: "battle",
        title: "Battle scored",
        body: next.promptTitle,
        href: `/results/${next.id}`
      });
    }
    setRevealed(true);
    router.replace(`/results/${working.id}`);
  }

  function modelFor(r: BattleResponse) {
    return models.find((m) => m.id === r.modelId);
  }

  // sort responses by overall score for display
  const responsesSorted = [...working.responses].sort(
    (a, b) => (b.scores?.overall ?? 0) - (a.scores?.overall ?? 0)
  );

  // No fallback to top-scored — a winner only exists once a judgment is made.
  const winnerResp = working.winnerResponseId
    ? working.responses.find((r) => r.id === working.winnerResponseId)
    : undefined;
  const winnerModel = winnerResp ? modelFor(winnerResp) : null;

  return (
    <div className="space-y-6">
      <Link href="/results" className="btn-ghost w-fit">
        <ArrowLeft size={14} /> Back to Results
      </Link>

      <PageHeader
        greeting="Result"
        title={working.promptTitle}
        description={`Saved ${fmt.date(working.createdAt)} • ${working.modelIds.length} models`}
        actions={
          <>
            <button onClick={removeBattle} className="btn-ghost text-status-danger">
              <Trash2 size={14} /> Delete
            </button>
            <Link href={rerunHref} className="btn-secondary" title="Duplicate this matchup in the Arena">
              <Copy size={14} /> Duplicate
            </Link>
            <Link href={rerunHref} className="btn-secondary">
              <RefreshCcw size={14} /> Re-run Battle
            </Link>
            {isEvaluating && !revealed && (
              <button onClick={submit} disabled={!working.judgment} className="btn-primary">
                <Save size={14} /> Submit & Reveal
              </button>
            )}
            {revealed && (
              <button className="btn-primary" onClick={submit}>
                <Save size={14} /> Save
              </button>
            )}
          </>
        }
      />

      {/* Summary header */}
      <div className="grid grid-cols-12 gap-4">
        <div className="panel col-span-12 md:col-span-3 p-5">
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Winner model</div>
          <div className="mt-1 text-lg font-semibold text-text-primary">
            {revealed ? winnerModel?.name ?? "—" : "Hidden until reveal"}
          </div>
          <div className="text-[11px] text-text-muted">
            {revealed ? winnerModel?.provider ?? "" : ""}
          </div>
        </div>
        <div className="panel col-span-6 md:col-span-3 p-5">
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Score (winner)</div>
          <div className="mt-1 text-2xl font-semibold text-text-primary">
            {winnerResp ? (
              <>{(winnerResp.scores?.overall ?? 0).toFixed(2)} <span className="text-base text-text-muted">/ 10</span></>
            ) : (
              <span className="text-text-muted">—</span>
            )}
          </div>
          <Stars value={winnerResp?.scores?.overall ?? 0} />
        </div>
        <div className="panel col-span-6 md:col-span-3 p-5">
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Result</div>
          <div className="mt-1 flex items-center gap-2 text-lg font-semibold capitalize text-text-primary">
            <Trophy size={16} className="text-status-warning" />
            {working.judgment?.replace("_", " ") ?? "Pending"}
          </div>
        </div>
        <div className="panel col-span-12 md:col-span-3 p-5">
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Estimated cost</div>
          <div className="mt-1 text-2xl font-semibold text-text-primary">
            {formatCurrency(working.totalCost)}
          </div>
          <div className="text-[11px] text-text-muted">{(working.totalDurationMs / 1000).toFixed(1)}s total</div>
        </div>
      </div>

      {/* Judgment row */}
      {!revealed && (
        <div className="panel p-5">
          <div className="mb-3 flex items-center gap-2">
            <IconBadge tone="violet"><Crown size={14} /></IconBadge>
            <span className="text-sm font-medium text-text-primary">Final judgment</span>
            <span className="ml-auto text-[11px] text-text-muted">Required before reveal</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <JudgmentChip
              active={working.judgment === "winner"}
              icon={<Crown size={12} />}
              label="Pick winner"
              onClick={() => {
                const top = responsesSorted[0];
                setJudgment("winner", { winnerId: top.id });
              }}
            />
            <JudgmentChip
              active={working.judgment === "tie"}
              icon={<Equal size={12} />}
              label="Tie"
              onClick={() => setJudgment("tie", { tieIds: working.responses.map((r) => r.id) })}
            />
            <JudgmentChip
              active={working.judgment === "all_good"}
              label="All good"
              onClick={() => setJudgment("all_good")}
            />
            <JudgmentChip
              active={working.judgment === "all_bad"}
              label="All bad"
              onClick={() => setJudgment("all_bad")}
            />
            <JudgmentChip
              active={working.judgment === "needs_retest"}
              icon={<RefreshCcw size={12} />}
              label="Needs retest"
              onClick={() => setJudgment("needs_retest")}
            />
          </div>
          <p className="mt-3 text-[11px] text-text-muted">
            You can also click <em>Pick winner</em> on any response card below to override.
          </p>
        </div>
      )}

      {/* Responses */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {working.responses.map((r) => {
          const m = modelFor(r);
          const isWinner = working.winnerResponseId === r.id;
          return (
            <article
              key={r.id}
              className={cn(
                "panel p-4",
                isWinner && "border-status-warning/60 shadow-glow-cyan"
              )}
            >
              <header className="mb-2 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {revealed && m && <ProviderLogo provider={m.provider} size={32} />}
                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-wider text-text-muted">{r.label}</div>
                    <div className="truncate text-sm font-semibold text-text-primary">
                      {revealed ? m?.name ?? "Unknown" : "Hidden"}
                    </div>
                    <div className="text-[11px] text-text-muted">
                      {revealed ? m?.provider : "until reveal"}
                    </div>
                  </div>
                </div>
                {isWinner && (
                  <span className="chip-amber whitespace-nowrap"><Crown size={10} /> Winner</span>
                )}
              </header>

              <div className="mb-2 flex flex-wrap gap-2 text-[11px] text-text-muted">
                <span>{(r.latencyMs / 1000).toFixed(1)}s</span>
                <span>•</span>
                <span>{r.outputTokens} out</span>
                <span>•</span>
                <span title={r.costSource === "api" ? "Reported by OpenRouter" : "Estimated from local pricing"}>
                  {formatCurrency(r.cost)}
                  {r.costSource !== "api" && <span className="text-text-muted"> est.</span>}
                </span>
              </div>

              <div className="mb-2 text-sm font-semibold text-text-primary">
                {(r.scores?.overall ?? 0).toFixed(2)} <span className="text-xs text-text-muted">/ 10</span>
              </div>
              <Stars value={r.scores?.overall ?? 0} />

              <details className="mt-3 group">
                <summary className="cursor-pointer text-[11px] uppercase tracking-wider text-text-muted hover:text-text-secondary">
                  Response preview
                </summary>
                <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-md border border-border-subtle bg-bg-base/60 p-2 font-mono text-[11px] text-text-secondary">
                  {r.status === "ok" ? r.content : `[failed] ${r.errorMessage ?? "no content"}`}
                </pre>
              </details>

              {!revealed && (
                <div className="mt-3 space-y-1.5">
                  {scoreDims.map((d) => {
                    const k = d.key as keyof ResponseScores;
                    return (
                    <div key={d.key} className="flex items-center gap-2">
                      <label className="w-20 text-[10px] text-text-muted">{d.label}</label>
                      <input
                        type="range"
                        min={0}
                        max={10}
                        step={0.5}
                        value={r.scores?.[k] ?? 0}
                        onChange={(e) => setScore(r.id, k, parseFloat(e.target.value))}
                        className="h-1 flex-1 accent-brand-violet"
                        aria-label={`${d.label} score`}
                      />
                      <span className="w-6 text-right text-[11px] text-text-secondary">
                        {(r.scores?.[k] ?? 0).toFixed(1)}
                      </span>
                    </div>
                    );
                  })}
                  <textarea
                    className="input mt-1 min-h-[44px] text-[11px]"
                    placeholder="Notes for this response..."
                    value={r.notes ?? ""}
                    onChange={(e) => patchResponse(r.id, { notes: e.target.value })}
                  />
                  <button
                    onClick={() => setJudgment("winner", { winnerId: r.id })}
                    className={cn(
                      "btn-secondary w-full text-xs",
                      isWinner && "border-status-warning/60 text-status-warning"
                    )}
                  >
                    <Crown size={12} /> {isWinner ? "Winner" : "Pick this winner"}
                  </button>
                </div>
              )}

              {revealed && r.scores && (
                <div className="mt-3 space-y-1.5">
                  {scoreDims.map((d) => {
                    const k = d.key as keyof ResponseScores;
                    return (
                    <div key={d.key} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-text-muted">{d.label}</span>
                        <span className="text-text-secondary">{(r.scores?.[k] ?? 0).toFixed(1)}</span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-bg-hover">
                        <div
                          className="h-full rounded-full bg-violet-cyan"
                          style={{ width: `${Math.min(100, (r.scores?.[k] ?? 0) * 10)}%` }}
                        />
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}

              {revealed && m && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button
                    onClick={() => updateModel(m.id, { decisionStatus: "approved" })}
                    className="chip-green hover:brightness-110"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => updateModel(m.id, { decisionStatus: "conditional" })}
                    className="chip-amber hover:brightness-110"
                  >
                    Conditional
                  </button>
                  <button
                    onClick={() => updateModel(m.id, { decisionStatus: "rejected" })}
                    className="chip-rose hover:brightness-110"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => updateModel(m.id, { decisionStatus: "retest" })}
                    className="chip-cyan hover:brightness-110"
                  >
                    Retest later
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="panel col-span-12 md:col-span-5 p-5">
          <div className="mb-2 flex items-center gap-2">
            <IconBadge tone="violet"><Swords size={14} /></IconBadge>
            <span className="text-sm font-medium text-text-primary">Judge notes</span>
          </div>
          <textarea
            className="input min-h-[160px]"
            placeholder="Why did the winner win? Were there surprises?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <div className="panel col-span-12 md:col-span-4 p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-text-primary">Battle configuration</span>
            {working.status === "saved" || !working.blindMode ? (
              <button
                onClick={() => setRevealed((v) => !v)}
                className="btn-ghost text-xs"
              >
                {revealed ? <><Eye size={12} /> Revealed</> : <><EyeOff size={12} /> Blind</>}
              </button>
            ) : (
              <span className="chip text-[10px]" title="Identities reveal after you submit your judgment">
                <EyeOff size={12} /> Blind
              </span>
            )}
          </div>
          <ul className="space-y-2 text-xs">
            <RowMini label="Prompt category" value={working.promptCategory} />
            <RowMini label="Rubric" value={rubric.name} />
            <RowMini label="Blind mode" value={working.blindMode ? "On" : "Off"} />
            <RowMini label="Total cost" value={formatCurrency(working.totalCost)} />
            <RowMini label="Total duration" value={`${(working.totalDurationMs / 1000).toFixed(1)}s`} />
            <RowMini label="Use case" value={working.useCase ?? "—"} />
            <RowMini label="Status" value={working.status} />
          </ul>
        </div>
        <div className="panel col-span-12 md:col-span-3 p-5">
          <div className="mb-3 text-sm font-medium text-text-primary">Cost breakdown</div>
          <div className="flex flex-col items-center gap-3">
            <Donut
              size={120}
              thickness={18}
              data={working.responses.map((r, i) => ({
                label: modelFor(r)?.name ?? r.label,
                value: r.cost,
                color: ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24", "#34d399", "#f87171"][i % 6]
              }))}
              centerLabel={
                <>
                  <div className="text-[10px] text-text-muted">Total</div>
                  <div className="text-sm font-semibold text-text-primary">
                    {formatCurrency(working.totalCost)}
                  </div>
                </>
              }
            />
            <ul className="w-full space-y-1 text-[11px]">
              {working.responses.map((r, i) => {
                const m = modelFor(r);
                return (
                  <li key={r.id} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24", "#34d399", "#f87171"][i % 6] }}
                      />
                      <span className="truncate">{revealed ? m?.name ?? r.label : r.label}</span>
                    </span>
                    <span className="text-text-muted">{formatCurrency(r.cost)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function RowMini({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between gap-2">
      <span className="text-text-muted">{label}</span>
      <span className="capitalize text-text-primary">{value}</span>
    </li>
  );
}

function JudgmentChip({
  active,
  label,
  icon,
  onClick
}: {
  active: boolean;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs",
        active
          ? "border-brand-violet/60 bg-brand-violet/15 text-text-primary"
          : "border-border text-text-secondary hover:border-border-strong"
      )}
    >
      {icon}
      {label}
    </button>
  );
}
