"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const LB_PAGE_SIZE = 15;
import {
  Trophy,
  Crown,
  Sparkles,
  Layers
} from "lucide-react";
import { useStore, useModelStatsMap } from "@/lib/store";
import { EMPTY_MODEL_STATS, type ModelStats } from "@/lib/stats";
import { computeElo, ELO_BASE } from "@/lib/elo";
import { PageHeader } from "@/components/shell/page-header";
import { IconBadge } from "@/components/ui/icon";
import { Sparkline } from "@/components/ui/sparkline";
import { Donut } from "@/components/ui/donut";
import { Stars } from "@/components/ui/stars";
import { ProviderLogo } from "@/components/ui/provider-logo";
import { cn, formatCurrency } from "@/lib/utils";
import type { Battle, Model, PromptCategory } from "@/lib/types";

type Tab = "overall" | PromptCategory | "value" | "open";

const CATEGORY_TABS: PromptCategory[] = [
  "coding", "writing", "reasoning", "design", "strategy", "translation", "data"
];

interface RankEntry {
  m: Model;
  s: ModelStats;
  elo: number;
  catScore?: number; // populated on a category tab
  catBattles?: number;
}

// Mean overall score for one model within a single category (saved battles only).
function categoryScore(battles: Battle[], modelId: string, cat: PromptCategory) {
  const my = battles.filter(
    (b) => b.status === "saved" && b.promptCategory === cat && b.responses.some((r) => r.modelId === modelId)
  );
  const scores = my
    .flatMap((b) => b.responses.filter((r) => r.modelId === modelId))
    .map((r) => r.scores?.overall ?? 0)
    .filter((s) => s > 0);
  return {
    catBattles: my.length,
    catScore: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0
  };
}

const TABS: { id: Tab; label: string }[] = [
  { id: "overall", label: "Overall" },
  { id: "coding", label: "Coding" },
  { id: "writing", label: "Writing" },
  { id: "reasoning", label: "Reasoning" },
  { id: "design", label: "Design" },
  { id: "strategy", label: "Strategy" },
  { id: "translation", label: "Translation" },
  { id: "data", label: "Data" },
  { id: "value", label: "Best Value" },
  { id: "open", label: "Open Source" }
];

export default function LeaderboardPage() {
  const { models, battles } = useStore();
  const statsMap = useModelStatsMap();
  const eloMap = useMemo(() => computeElo(battles), [battles]);
  const st = (id: string) => statsMap.get(id) ?? EMPTY_MODEL_STATS;
  const [tab, setTab] = useState<Tab>("overall");
  const [provider, setProvider] = useState("all");
  const [minBattles, setMinBattles] = useState(0);
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [tab, provider, minBattles]);

  const providers = useMemo(
    () => Array.from(new Set(models.map((m) => m.provider))).sort(),
    [models]
  );

  const ranked = useMemo<RankEntry[]>(() => {
    let list: RankEntry[] = models.map((m) => ({ m, s: st(m.id), elo: eloMap.get(m.id) ?? ELO_BASE }));
    if (provider !== "all") list = list.filter((e) => e.m.provider === provider);
    if (tab === "open") list = list.filter((e) => e.m.openSource);

    if (tab === "value") {
      list = list
        .filter((e) => e.s.battlesCount > 0 && e.s.value > 0)
        .sort((a, b) => b.s.value - a.s.value);
    } else if (CATEGORY_TABS.includes(tab as PromptCategory)) {
      const cat = tab as PromptCategory;
      list = list
        .map((e) => ({ ...e, ...categoryScore(battles, e.m.id, cat) }))
        .filter((e) => (e.catBattles ?? 0) > 0) // hide models with no battles in this category
        .sort((a, b) => (b.catScore ?? 0) - (a.catScore ?? 0));
      return list; // minBattles applies to overall counts; skip for category view
    } else {
      list = list.sort((a, b) => b.s.avgScore - a.s.avgScore);
    }
    return list.filter((e) => e.s.battlesCount >= minBattles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [models, battles, tab, provider, minBattles, statsMap, eloMap]);

  const totalBattles = battles.filter((b) => b.status === "saved").length;
  const lastUpdate = battles[0]?.createdAt;

  const pageCount = Math.max(1, Math.ceil(ranked.length / LB_PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = ranked.slice(safePage * LB_PAGE_SIZE, safePage * LB_PAGE_SIZE + LB_PAGE_SIZE);

  return (
    <div className="space-y-6">
      <PageHeader
        greeting="Rankings"
        title="Leaderboard"
        description="Models ranked by your saved evaluations across categories."
        actions={
          <Link href="/arena" className="btn-primary">
            <Trophy size={14} /> New Battle
          </Link>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-9 space-y-4">
          <div className="panel p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs transition",
                    tab === t.id
                      ? "bg-brand-violet/15 text-brand-glow border border-brand-violet/40"
                      : "text-text-secondary border border-transparent hover:bg-bg-hover/60"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="panel p-3 flex flex-wrap items-center gap-3">
            <select className="input w-auto" value={provider} onChange={(e) => setProvider(e.target.value)}>
              <option value="all">All providers</option>
              {providers.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs text-text-secondary">
              Min. battles
              <input
                type="number"
                min={0}
                className="input w-20"
                value={minBattles}
                onChange={(e) => setMinBattles(parseInt(e.target.value) || 0)}
              />
            </label>
          </div>

          <div className="panel overflow-hidden">
            <div className="grid grid-cols-[40px_1.4fr_0.7fr_0.7fr_0.7fr_0.7fr_0.7fr_0.7fr_0.6fr] items-center gap-3 border-b border-border-subtle px-4 py-2.5 text-[10px] uppercase tracking-wider text-text-muted">
              <span>#</span>
              <span>Model</span>
              <span>Avg Score</span>
              <span>Win Rate</span>
              <span>Battles</span>
              <span>Avg Cost</span>
              <span>Speed</span>
              <span>Best</span>
              <span>Status</span>
            </div>
            <div className="divide-y divide-border-subtle/60">
              {pageRows.map((e, i) => (
                <Row key={e.m.id} i={safePage * LB_PAGE_SIZE + i} e={e} tab={tab} />
              ))}
              {ranked.length === 0 && (
                <div className="px-4 py-10 text-center text-sm text-text-muted">
                  No models meet the criteria. Lower the battle threshold.
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-border-subtle px-4 py-2 text-[11px] text-text-muted">
              <span>
                {ranked.length === 0
                  ? "No models"
                  : `${safePage * LB_PAGE_SIZE + 1}–${Math.min(ranked.length, (safePage + 1) * LB_PAGE_SIZE)} of ${ranked.length} models`}
              </span>
              <span className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={safePage === 0}
                  className="rounded px-2 py-0.5 hover:bg-bg-hover disabled:opacity-40"
                >
                  ‹
                </button>
                <span className="rounded bg-bg-elevated px-2 py-0.5 text-text-primary">
                  {safePage + 1} / {pageCount}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                  disabled={safePage >= pageCount - 1}
                  className="rounded px-2 py-0.5 hover:bg-bg-hover disabled:opacity-40"
                >
                  ›
                </button>
              </span>
            </div>
          </div>
        </section>

        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="violet"><Sparkles size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Leaderboard overview</span>
            </div>
            <ul className="space-y-2 text-xs">
              <Mini label="Models ranked" value={String(models.length)} />
              <Mini label="Battles tracked" value={String(totalBattles)} />
              <Mini label="Categories" value="8" />
              <Mini label="Last update" value={lastUpdate ? new Date(lastUpdate).toLocaleDateString() : "—"} />
            </ul>
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="cyan"><Trophy size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Top performance by category</span>
            </div>
            <ul className="space-y-1.5 text-xs">
              {(["coding", "writing", "reasoning", "design", "translation"] as PromptCategory[]).map((c) => {
                const top = [...models]
                  .map((m) => ({ m, ...categoryScore(battles, m.id, c) }))
                  .filter((e) => e.catBattles > 0)
                  .sort((a, b) => b.catScore - a.catScore)[0]?.m;
                return (
                  <li key={c} className="flex items-center justify-between rounded-md px-1 py-0.5">
                    <span className="capitalize text-text-muted">{c}</span>
                    <span className="text-text-primary truncate">{top?.name ?? "—"}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="amber"><Layers size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Open vs closed</span>
            </div>
            <div className="flex items-center gap-4">
              <Donut
                size={120}
                thickness={18}
                data={[
                  { label: "Closed", value: models.filter((m) => !m.openSource).length, color: "#7c6cff" },
                  { label: "Open", value: models.filter((m) => m.openSource).length, color: "#22d3ee" }
                ]}
                centerLabel={
                  <>
                    <div className="text-[10px] text-text-muted">Models</div>
                    <div className="text-lg font-semibold text-text-primary">{models.length}</div>
                  </>
                }
              />
              <ul className="space-y-1 text-[11px]">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-violet" />
                  Closed {models.filter((m) => !m.openSource).length}
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan" />
                  Open {models.filter((m) => m.openSource).length}
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ i, e, tab }: { i: number; e: RankEntry; tab: Tab }) {
  const { m, s } = e;
  const isCat = e.catScore !== undefined;
  const isValue = tab === "value";
  const score = isCat ? (e.catScore ?? 0) : s.avgScore;
  const battleCount = isCat ? (e.catBattles ?? 0) : s.battlesCount;
  const winRate = Math.round(s.winRate * 100);
  return (
    <Link
      href={`/models/${m.id}`}
      className="grid grid-cols-[40px_1.4fr_0.7fr_0.7fr_0.7fr_0.7fr_0.7fr_0.7fr_0.6fr] items-center gap-3 px-4 py-3 text-sm transition hover:bg-bg-hover/40"
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-lg text-xs font-semibold",
            i === 0
              ? "bg-status-warning/20 text-status-warning"
              : i < 3
              ? "bg-brand-violet/15 text-brand-glow"
              : "bg-bg-elevated text-text-secondary"
          )}
        >
          {i === 0 ? <Crown size={12} /> : i + 1}
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-2.5">
        <ProviderLogo provider={m.provider} size={28} />
        <div className="min-w-0">
          <div className="truncate font-medium text-text-primary">{m.name}</div>
          <div className="truncate text-[11px] text-text-muted">{m.provider}</div>
        </div>
      </div>
      <div>
        <div className="flex items-center gap-2">
          <Stars value={score} size={11} />
          <span className="text-xs text-text-primary">{score.toFixed(2)}</span>
        </div>
        {e.s.battlesCount > 0 && (
          <div className="text-[10px] text-text-muted" title="Elo rating from pairwise outcomes">
            Elo {Math.round(e.elo)}
          </div>
        )}
      </div>
      <div className="text-xs text-text-secondary">{winRate}%</div>
      <div className="text-xs text-text-secondary">{battleCount}</div>
      <div className="text-xs text-text-secondary">
        {s.avgCostPerBattle > 0 ? formatCurrency(s.avgCostPerBattle) : "—"}
      </div>
      <div className="flex items-center gap-1">
        {s.latencyHistory.length >= 2 && (
          <Sparkline
            data={s.latencyHistory.slice(-10)}
            width={50}
            height={18}
            color="#22d3ee"
          />
        )}
        <span className="text-[11px] text-text-secondary">
          {s.avgLatencyMs ? `${(s.avgLatencyMs / 1000).toFixed(1)}s` : "—"}
        </span>
      </div>
      <div className="text-xs text-text-secondary">
        {isValue ? (
          <span className="text-brand-glow">{s.value.toFixed(1)}<span className="text-text-muted">/$</span></span>
        ) : (
          <span className="capitalize">{s.bestCategory ?? "—"}</span>
        )}
      </div>
      <div>
        <span
          className={cn(
            "text-[10px] capitalize",
            m.decisionStatus === "approved"
              ? "chip-green"
              : m.decisionStatus === "rejected"
              ? "chip-rose"
              : m.decisionStatus === "conditional"
              ? "chip-amber"
              : "chip"
          )}
        >
          {m.decisionStatus}
        </span>
      </div>
    </Link>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-text-muted">{label}</span>
      <span className="font-semibold text-text-primary">{value}</span>
    </li>
  );
}
