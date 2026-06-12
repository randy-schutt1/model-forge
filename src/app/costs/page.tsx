"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Layers
} from "lucide-react";
import { useStore } from "@/lib/store";
import { EMPTY_MODEL_STATS, computeModelStatsMap } from "@/lib/stats";
import { PageHeader } from "@/components/shell/page-header";
import { IconBadge } from "@/components/ui/icon";
import { ProgressRing } from "@/components/ui/ring";
import { Donut } from "@/components/ui/donut";
import { AreaSpark } from "@/components/ui/bar-chart";
import { ScatterPlot } from "@/components/ui/scatter";
import { ProviderLogo } from "@/components/ui/provider-logo";
import { cn, formatCurrency, formatCurrencyCompact } from "@/lib/utils";

export default function CostsPage() {
  const { battles, models, settings } = useStore();
  const [range, setRange] = useState<"7" | "30" | "90" | "all">("30");

  // The report range scopes every aggregate on this page (incl. per-model stats).
  const scoped = useMemo(() => {
    if (range === "all") return battles;
    const days = parseInt(range, 10);
    const start = Date.now() - days * 86400_000;
    return battles.filter((b) => new Date(b.createdAt).getTime() >= start);
  }, [battles, range]);

  const statsMap = useMemo(() => computeModelStatsMap(scoped), [scoped]);
  const st = (id: string) => statsMap.get(id) ?? EMPTY_MODEL_STATS;

  const totalSpend = scoped.reduce((s, b) => s + b.totalCost, 0);
  const totalBattles = scoped.length;
  const totalResponses = scoped.reduce((s, b) => s + b.responses.length, 0);
  const totalTokens = scoped.reduce(
    (s, b) => s + b.responses.reduce((s2, r) => s2 + r.inputTokens + r.outputTokens, 0),
    0
  );

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const monthSpend = battles
    .filter((b) => new Date(b.createdAt).getTime() >= startOfMonth)
    .reduce((s, b) => s + b.totalCost, 0);

  const budgetPct = settings.monthlyBudget
    ? Math.min(100, Math.round((monthSpend / settings.monthlyBudget) * 100))
    : 0;
  const projectedMonth = (monthSpend / Math.max(1, now.getDate())) * 30;

  const spendOverTime = useMemo(() => {
    const buckets = new Array(30).fill(0);
    const day0 = Date.now() - 29 * 86400_000;
    for (const b of scoped) {
      const t = new Date(b.createdAt).getTime();
      const idx = Math.floor((t - day0) / 86400_000);
      if (idx >= 0 && idx < 30) buckets[idx] += b.totalCost;
    }
    return buckets;
  }, [scoped]);

  const byProvider = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of models) {
      const spend = st(m.id).totalSpend;
      if (spend > 0) {
        map.set(m.provider, (map.get(m.provider) ?? 0) + spend);
      }
    }
    const palette = ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24", "#34d399", "#f87171", "#60a5fa"];
    return Array.from(map.entries()).map(([label, value], i) => ({
      label,
      value,
      color: palette[i % palette.length]
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [models, statsMap]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of scoped) {
      map.set(b.promptCategory, (map.get(b.promptCategory) ?? 0) + b.totalCost);
    }
    const palette = ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24", "#34d399", "#f87171", "#60a5fa", "#fb923c"];
    return Array.from(map.entries()).map(([label, value], i) => ({
      label,
      value,
      color: palette[i % palette.length]
    }));
  }, [scoped]);

  const topModels = useMemo(
    () =>
      [...models]
        .map((m) => ({ ...m, spend: st(m.id).totalSpend, battles: st(m.id).battlesCount }))
        .filter((m) => m.spend > 0)
        .sort((a, b) => b.spend - a.spend)
        .slice(0, 6),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [models, statsMap]
  );

  const expensiveBattles = useMemo(
    () => [...scoped].sort((a, b) => b.totalCost - a.totalCost).slice(0, 4),
    [scoped]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        greeting="Costs"
        title="Costs & Usage"
        description="Track spending, analyze usage, and optimize your testing budget."
        actions={
          <>
            <label className="flex items-center gap-2 text-xs text-text-secondary">
              <span className="text-text-muted">Date range</span>
              <select
                className="input w-auto py-1.5"
                value={range}
                onChange={(e) => setRange(e.target.value as typeof range)}
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="all">All time</option>
              </select>
            </label>
            <Link href="/settings" className="btn-primary">
              <Wallet size={14} /> Adjust Budget
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-9 space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <StatCard label="Total spend" value={formatCurrency(totalSpend)} accent />
            <StatCard label="This month" value={formatCurrency(monthSpend)} sub={`Projected ${formatCurrency(projectedMonth)}`} />
            <StatCard label="Total tests" value={String(totalBattles)} />
            <StatCard label="Total tokens" value={`${(totalTokens / 1_000_000).toFixed(2)}M`} />
            <StatCard label="Avg cost / test" value={formatCurrency(totalSpend / Math.max(1, totalBattles))} />
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconBadge tone="violet"><TrendingUp size={14} /></IconBadge>
                <span className="text-sm font-medium text-text-primary">Spend over time</span>
              </div>
              <span className="text-[11px] text-text-muted">30-day window</span>
            </div>
            <AreaSpark data={spendOverTime} className="w-full h-[180px]" color="#7c6cff" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="panel p-5">
              <div className="mb-3 flex items-center gap-2">
                <IconBadge tone="cyan"><Layers size={14} /></IconBadge>
                <span className="text-sm font-medium text-text-primary">By provider</span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <Donut
                  size={140}
                  thickness={20}
                  data={byProvider}
                  centerLabel={
                    <>
                      <div className="text-[10px] text-text-muted">Total</div>
                      <div className="text-base font-semibold text-text-primary">{formatCurrencyCompact(totalSpend)}</div>
                    </>
                  }
                />
                <ul className="w-full space-y-1 text-[11px]">
                  {byProvider.map((p) => (
                    <li key={p.label} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
                        <span>{p.label}</span>
                      </span>
                      <span className="text-text-muted">{formatCurrency(p.value)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="panel p-5">
              <div className="mb-3 flex items-center gap-2">
                <IconBadge tone="amber"><Sparkles size={14} /></IconBadge>
                <span className="text-sm font-medium text-text-primary">By category</span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <Donut
                  size={140}
                  thickness={20}
                  data={byCategory}
                  centerLabel={
                    <>
                      <div className="text-[10px] text-text-muted">Tests</div>
                      <div className="text-base font-semibold text-text-primary">{totalBattles}</div>
                    </>
                  }
                />
                <ul className="w-full space-y-1 text-[11px]">
                  {byCategory.map((p) => (
                    <li key={p.label} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
                        <span className="capitalize">{p.label}</span>
                      </span>
                      <span className="text-text-muted">{formatCurrency(p.value)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="panel p-5">
              <div className="mb-3 flex items-center gap-2">
                <IconBadge tone="green"><Wallet size={14} /></IconBadge>
                <span className="text-sm font-medium text-text-primary">Cost vs quality</span>
                <span className="ml-auto text-[10px] text-text-muted">cost ↔ score</span>
              </div>
              <ScatterPlot
                width={360}
                height={200}
                xLabel="Avg cost per battle ($)"
                yLabel="Avg score"
                points={[...models]
                  .map((m) => ({ m, s: st(m.id) }))
                  .filter(({ s }) => s.totalSpend > 0 && s.battlesCount > 0)
                  .map(({ m, s }, i) => ({
                    x: s.avgCostPerBattle,
                    y: s.avgScore,
                    label: m.name.split(" ")[0],
                    size: Math.max(4, Math.min(12, s.battlesCount / 4)),
                    color: ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24", "#34d399", "#f87171", "#60a5fa"][i % 7]
                  }))}
                className="w-full"
              />
              <div className="mt-2 text-[10px] text-text-muted">
                Bubble size ∝ battles. Top-left is best value.
              </div>
            </div>
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconBadge tone="violet"><Layers size={14} /></IconBadge>
                <span className="text-sm font-medium text-text-primary">Top spend by model</span>
              </div>
              <Link href="/leaderboard" className="text-[11px] text-brand-glow hover:underline">View leaderboard ↗</Link>
            </div>
            <div className="grid grid-cols-[40px_1.4fr_0.8fr_0.6fr_0.6fr_0.6fr] items-center gap-3 border-b border-border-subtle pb-2 text-[10px] uppercase tracking-wider text-text-muted">
              <span>#</span>
              <span>Model</span>
              <span>Provider</span>
              <span>Battles</span>
              <span>Avg/test</span>
              <span>Total</span>
            </div>
            <div className="divide-y divide-border-subtle/60">
              {topModels.map((m, i) => (
                <div key={m.id} className="grid grid-cols-[40px_1.4fr_0.8fr_0.6fr_0.6fr_0.6fr] items-center gap-3 py-2 text-sm">
                  <span className="text-xs text-text-muted">{i + 1}</span>
                  <Link href={`/models/${m.id}`} className="truncate text-text-primary hover:underline">
                    {m.name}
                  </Link>
                  <span className="text-xs text-text-secondary">{m.provider}</span>
                  <span className="text-xs text-text-secondary">{m.battles}</span>
                  <span className="text-xs text-text-secondary">
                    {formatCurrency(m.spend / Math.max(1, m.battles))}
                  </span>
                  <span className="text-xs font-semibold text-text-primary">{formatCurrency(m.spend)}</span>
                </div>
              ))}
              {topModels.length === 0 && (
                <div className="py-8 text-center text-xs text-text-muted">No spend recorded yet.</div>
              )}
            </div>
          </div>
        </section>

        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <div className={cn(
            "panel p-5",
            budgetPct > settings.warningThresholdPct && "border-status-warning/50"
          )}>
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone={budgetPct > settings.warningThresholdPct ? "amber" : "violet"}>
                <Wallet size={14} />
              </IconBadge>
              <span className="text-sm font-medium text-text-primary">Budget tracker</span>
            </div>
            <div className="flex items-center gap-4">
              <ProgressRing
                value={budgetPct}
                size={88}
                stroke={9}
                color={budgetPct > settings.warningThresholdPct ? "#fbbf24" : "#a78bfa"}
                label={
                  <div className="text-center">
                    <div className="text-base font-semibold text-text-primary">{budgetPct}%</div>
                    <div className="text-[9px] text-text-muted">USED</div>
                  </div>
                }
              />
              <div className="flex-1 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-muted">Spent</span>
                  <span className="text-text-primary">{formatCurrency(monthSpend)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Remaining</span>
                  <span className="text-status-success">{formatCurrency(Math.max(0, settings.monthlyBudget - monthSpend))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Projected</span>
                  <span className={cn(projectedMonth > settings.monthlyBudget ? "text-status-danger" : "text-text-primary")}>{formatCurrency(projectedMonth)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Threshold</span>
                  <span className="text-text-primary">{settings.warningThresholdPct}%</span>
                </div>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-text-muted">
              {budgetPct > settings.warningThresholdPct
                ? "You're past your warning threshold."
                : "You're well within budget for this month."}
            </p>
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="cyan"><Sparkles size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Top spent by model</span>
            </div>
            <div className="space-y-2">
              {topModels.slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center gap-2 text-xs">
                  <ProviderLogo provider={m.provider} size={22} />
                  <span className="flex-1 truncate text-text-primary">{m.name}</span>
                  <span className="text-text-muted">{formatCurrency(m.spend)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="amber"><AlertTriangle size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Expensive battles</span>
            </div>
            <div className="space-y-2">
              {expensiveBattles.map((b) => (
                <Link
                  key={b.id}
                  href={`/results/${b.id}`}
                  className="block rounded-md px-2 py-1.5 text-xs hover:bg-bg-hover/40"
                >
                  <div className="truncate text-text-primary">{b.promptTitle}</div>
                  <div className="text-[10px] text-text-muted">
                    {b.modelIds.length} models • {formatCurrency(b.totalCost)}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="panel p-5 text-xs text-text-muted">
        <strong className="text-text-primary">Tip:</strong> Reduce costs by using smaller models for ad-hoc tests
        and reserving frontier models for final validation runs.
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  accent = false
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className={cn("panel p-4", accent && "border-brand-violet/40")}>
      <div className="text-[10px] uppercase tracking-wider text-text-muted">{label}</div>
      <div className={cn("mt-1 text-2xl font-semibold", accent ? "text-gradient" : "text-text-primary")}>
        {value}
      </div>
      {sub && <div className="text-[11px] text-text-muted">{sub}</div>}
    </div>
  );
}
