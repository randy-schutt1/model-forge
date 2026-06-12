"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowUpRight,
  Crown,
  Flame,
  Swords,
  Zap,
  TrendingUp,
  ScrollText,
  Layers,
  Wallet,
  Sparkles,
  Trophy,
  TrendingDown
} from "lucide-react";
import { useStore, useModelStatsMap, useFormat } from "@/lib/store";
import { EMPTY_MODEL_STATS } from "@/lib/stats";
import { CHART_PALETTE } from "@/lib/palette";
import { PageHeader } from "@/components/shell/page-header";
import { Sparkline } from "@/components/ui/sparkline";
import { Donut } from "@/components/ui/donut";
import { ProgressRing } from "@/components/ui/ring";
import { IconBadge } from "@/components/ui/icon";
import { ProviderLogo } from "@/components/ui/provider-logo";
import {
  cn,
  formatCurrency,
  formatCurrencyCompact,
  formatNumber,
  welcomeGreeting
} from "@/lib/utils";

export default function DashboardPage() {
  const { models, prompts, battles, settings, loadDemoData } = useStore();
  const statsMap = useModelStatsMap();
  const fmt = useFormat();
  const st = (id: string) => statsMap.get(id) ?? EMPTY_MODEL_STATS;

  const stats = useMemo(() => {
    const totalBattles = battles.filter((b) => b.status === "saved").length;
    const totalModels = models.length;
    const totalPrompts = prompts.length;
    const totalSpend = battles.reduce((s, b) => s + b.totalCost, 0);

    const best = [...models]
      .filter((m) => st(m.id).battlesCount >= 3)
      .sort((a, b) => st(b.id).avgScore - st(a.id).avgScore)[0];
    const bestValue = [...models]
      .filter((m) => st(m.id).battlesCount >= 3 && st(m.id).totalSpend > 0)
      .sort((a, b) => st(b.id).value - st(a.id).value)[0];
    const bestCoding = [...models]
      .filter((m) => m.capabilities.includes("code") && st(m.id).battlesCount > 0)
      .sort((a, b) => st(b.id).avgScore - st(a.id).avgScore)[0];
    const fastest = [...models]
      .filter((m) => st(m.id).battlesCount >= 3)
      .sort((a, b) => st(a.id).avgLatencyMs - st(b.id).avgLatencyMs)[0];

    return { totalBattles, totalModels, totalPrompts, totalSpend, best, bestValue, bestCoding, fastest };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [models, prompts, battles, statsMap]);

  const monthSpend = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return battles
      .filter((b) => new Date(b.createdAt).getTime() >= start)
      .reduce((s, b) => s + b.totalCost, 0);
  }, [battles]);

  const budgetPct = settings.monthlyBudget
    ? Math.round((monthSpend / settings.monthlyBudget) * 100)
    : 0;

  // Real 30-day spend buckets + trend (last 15 days vs the prior 15).
  const spend30 = useMemo(() => {
    const dayMs = 86400_000;
    const now = Date.now();
    const startDay = new Date(now).setHours(0, 0, 0, 0) - 29 * dayMs;
    const buckets = new Array(30).fill(0);
    for (const b of battles) {
      const idx = Math.floor((new Date(b.createdAt).getTime() - startDay) / dayMs);
      if (idx >= 0 && idx < 30) buckets[idx] += b.totalCost;
    }
    const prior = buckets.slice(0, 15).reduce((s, v) => s + v, 0);
    const latest = buckets.slice(15).reduce((s, v) => s + v, 0);
    const trendPct = prior > 0 ? Math.round(((latest - prior) / prior) * 100) : latest > 0 ? 100 : 0;
    return { buckets, trendPct, hasData: buckets.some((v) => v > 0), max: Math.max(...buckets, 1e-6) };
  }, [battles]);

  const isEmpty = models.length === 0 && prompts.length === 0 && battles.length === 0;
  const pendingCount = battles.filter((b) => b.status !== "saved").length;

  const recent = battles.slice(0, 5);

  const top5 = useMemo(
    () =>
      [...models]
        .filter((m) => st(m.id).battlesCount > 0)
        .sort((a, b) => st(b.id).avgScore - st(a.id).avgScore)
        .slice(0, 5),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [models, statsMap]
  );

  const spendByModel = useMemo(() => {
    const arr = [...models]
      .filter((m) => st(m.id).totalSpend > 0)
      .sort((a, b) => st(b.id).totalSpend - st(a.id).totalSpend)
      .slice(0, 5);
    const palette = CHART_PALETTE;
    return arr.map((m, i) => ({
      ...m,
      spend: st(m.id).totalSpend,
      battles: st(m.id).battlesCount,
      color: palette[i % palette.length]
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [models, statsMap]);

  if (isEmpty) {
    return <Onboarding onLoadDemo={loadDemoData} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        greeting={welcomeGreeting(settings.profile.displayName)}
        title="Model Forge"
        description="Compare models. Find the best. Run blind tests, score outputs, and govern your AI stack."
        actions={
          <>
            <Link href="/arena" className="btn-primary">
              <Swords size={14} />
              Launch Battle Arena
            </Link>
            <Link href="/models" className="btn-secondary">
              <Layers size={14} />
              Quick Compare
            </Link>
          </>
        }
      />

      {pendingCount > 0 && (
        <Link
          href="/results"
          className="flex items-center gap-2 rounded-xl border border-status-warning/40 bg-status-warning/10 px-4 py-2.5 text-xs text-status-warning hover:bg-status-warning/15"
        >
          <Flame size={14} />
          {pendingCount} battle{pendingCount === 1 ? "" : "s"} awaiting evaluation — finish scoring so they count toward stats.
        </Link>
      )}

      <div className="grid grid-cols-12 gap-6">
        {/* HERO */}
        <section className="panel relative col-span-12 overflow-hidden p-6 lg:col-span-8">
          <div className="absolute inset-0 -z-0 grid-bg opacity-30" />
          <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-brand-violet/20 blur-3xl" />
          <div className="absolute -bottom-16 right-32 h-56 w-56 rounded-full bg-brand-cyan/15 blur-3xl" />
          <div className="relative flex flex-col gap-5">
            <span className="chip-violet w-fit">
              <Flame size={11} /> Battle Arena
            </span>
            <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <h2 className="text-5xl font-semibold leading-[1.05] text-text-primary md:text-6xl">
                  Compare models.
                  <br />
                  Find the <span className="text-gradient">best.</span>
                </h2>
                <p className="mt-3 max-w-md text-sm text-text-muted">
                  Run blind evaluations across {stats.totalModels} models. Stay on budget. Make
                  evidence-based selections, not hype-based ones.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href="/arena" className="btn-primary">
                    Launch Battle Arena
                  </Link>
                  <Link href="/prompts" className="btn-secondary">
                    <ScrollText size={14} /> Browse Prompts
                  </Link>
                </div>
              </div>
              <div className="relative hidden md:flex h-56 w-56 items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-violet-cyan opacity-20 blur-3xl" />
                {/* outer dashed ring */}
                <div className="absolute inset-2 rounded-full border border-dashed border-brand-violet/30" />
                <div className="absolute inset-6 rounded-full border border-brand-violet/20" />
                {/* core VS */}
                <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-brand-violet/60 bg-bg-base/80 text-3xl font-semibold text-gradient shadow-glow-violet">
                  VS
                </div>
                {/* orbiting model chips */}
                <span className="absolute -top-1 left-12 chip-violet text-[10px] shadow-glow-violet">GPT-4.1</span>
                <span className="absolute top-12 -right-3 chip-cyan text-[10px]">Claude 3.7</span>
                <span className="absolute -bottom-1 right-10 chip-amber text-[10px]">Gemini 2.5</span>
                <span className="absolute bottom-12 -left-3 chip-green text-[10px]">Llama 3.1</span>
                <span className="absolute top-1/2 -translate-y-1/2 -left-1 chip text-[9px]">Qwen 2.5</span>
                <span className="absolute top-1/2 -translate-y-1/2 -right-1 chip text-[9px]">DeepSeek</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-4 text-xs text-text-muted">
              <span>
                <span className="text-text-secondary">Prompts ready:</span>{" "}
                <strong className="text-text-primary">{stats.totalPrompts}</strong>
              </span>
              <span>•</span>
              <span>
                <span className="text-text-secondary">Battles run:</span>{" "}
                <strong className="text-text-primary">{stats.totalBattles}</strong>
              </span>
              <span>•</span>
              <span>
                <span className="text-text-secondary">Avg per battle:</span>{" "}
                <strong className="text-text-primary">
                  {formatCurrency(stats.totalSpend / Math.max(1, stats.totalBattles))}
                </strong>
              </span>
            </div>
          </div>
        </section>

        {/* TOP RIGHT: Best model panel */}
        <section className="panel col-span-12 p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IconBadge tone="violet"><Crown size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Top performance</span>
            </div>
            <Link href="/leaderboard" className="text-[11px] text-brand-glow hover:underline">
              View full leaderboard ↗
            </Link>
          </div>

          {[
            { label: "Top Overall", model: stats.best, accent: "#7c6cff" },
            { label: "Top Coding", model: stats.bestCoding, accent: "#22d3ee" },
            { label: "Best Value", model: stats.bestValue, accent: "#fbbf24" },
            { label: "Fastest", model: stats.fastest, accent: "#34d399" }
          ].map(({ label, model, accent }) =>
            model ? (
              <div
                key={label}
                className="flex items-center justify-between gap-3 border-t border-border-subtle/70 py-2.5 first:border-0"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <ProviderLogo provider={model.provider} size={28} />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-text-muted">{label}</div>
                    <div className="truncate text-sm font-medium text-text-primary">{model.name}</div>
                    <div className="text-[11px] text-text-muted">{model.provider}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {st(model.id).scoreHistory.length >= 2 ? (
                    <Sparkline
                      data={st(model.id).scoreHistory.slice(-10)}
                      width={64}
                      height={22}
                      color={accent}
                    />
                  ) : (
                    <div style={{ width: 64 }} />
                  )}
                  <div className="text-right">
                    <div className="text-sm font-semibold text-text-primary">
                      {st(model.id).avgScore.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-text-muted">/ 10</div>
                  </div>
                </div>
              </div>
            ) : null
          )}
        </section>

        {/* RECENT EVALUATIONS */}
        <section className="panel col-span-12 p-5 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IconBadge tone="cyan"><Sparkles size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Recent evaluations</span>
            </div>
            <Link href="/results" className="text-[11px] text-brand-glow hover:underline">
              View all results ↗
            </Link>
          </div>
          <div className="divide-y divide-border-subtle/70">
            {recent.map((b) => {
              const winnerResp = b.winnerResponseId
                ? b.responses.find((r) => r.id === b.winnerResponseId)
                : null;
              const winnerModel = winnerResp ? models.find((m) => m.id === winnerResp.modelId) : null;
              const matchup = b.modelIds
                .slice(0, 2)
                .map((id) => models.find((x) => x.id === id)?.name ?? "—")
                .join(" vs ");
              const scored = b.responses
                .map((r) => r.scores?.overall ?? 0)
                .filter((s) => s > 0)
                .sort((x, y) => y - x);
              // True win margin: winner overall minus runner-up overall.
              const margin = scored.length >= 2 ? scored[0] - scored[1] : 0;
              return (
                <Link
                  key={b.id}
                  href={`/results/${b.id}`}
                  className="grid grid-cols-[1.4fr_1fr_auto_70px_auto] items-center gap-3 py-3 px-1 rounded-md transition hover:bg-bg-hover/40"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-text-primary">{matchup}</div>
                    <div className="flex items-center gap-2 text-[11px] text-text-muted">
                      <span className="capitalize">{b.promptCategory}</span>
                      <span>•</span>
                      <span>{fmt.relative(b.createdAt)}</span>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-2">
                    {winnerModel ? (
                      <>
                        <ProviderLogo provider={winnerModel.provider} size={20} />
                        <span className="text-xs text-status-success">{winnerModel.name}</span>
                      </>
                    ) : (
                      <span className="text-xs text-text-muted">{b.judgment ?? "pending"}</span>
                    )}
                  </div>
                  <div className="hidden md:flex w-24 flex-col">
                    <div className="text-[10px] text-text-muted" title="Winner overall − runner-up overall">Win margin</div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-hover">
                      <div
                        className="h-full rounded-full bg-violet-cyan"
                        style={{ width: `${Math.min(100, margin * 20)}%` }}
                      />
                    </div>
                  </div>
                  {scored.length >= 2 ? (
                    <Sparkline
                      data={b.responses.map((r) => r.scores?.overall ?? 0)}
                      width={70}
                      height={22}
                      color="#22d3ee"
                    />
                  ) : (
                    <div style={{ width: 70 }} />
                  )}
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-semibold text-text-primary">
                      {formatCurrency(b.totalCost)}
                    </div>
                    <ArrowUpRight size={14} className="text-text-muted" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* COST SNAPSHOT */}
        <section className="panel col-span-12 p-5 lg:col-span-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IconBadge tone="cyan"><Wallet size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Total Spend</span>
            </div>
            <span className="chip-cyan text-[10px]">This Month</span>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-3xl font-semibold text-text-primary">
                {formatCurrency(monthSpend)}
              </div>
              <div className="text-[11px] text-text-muted">
                of {formatCurrency(settings.monthlyBudget)} budget
              </div>
            </div>
            <ProgressRing
              value={Math.min(100, budgetPct)}
              size={72}
              color={budgetPct > settings.warningThresholdPct ? "#f87171" : "#a78bfa"}
              label={
                <div className="text-center">
                  <div className="text-sm font-semibold text-text-primary">
                    {budgetPct > 100 ? ">100" : budgetPct}%
                  </div>
                </div>
              }
            />
          </div>
          {spend30.hasData ? (
            <>
              <div className="mt-4 flex items-end gap-1">
                {spend30.buckets.map((v, i) => (
                  <span
                    key={i}
                    className={cn(
                      "flex-1 rounded-sm",
                      v === spend30.max ? "bg-brand-cyan/80" : "bg-brand-violet/40"
                    )}
                    style={{ height: `${6 + (v / spend30.max) * 26}px` }}
                  />
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-text-muted">
                <span>30-day trend</span>
                <span
                  className={cn(
                    "flex items-center gap-1",
                    spend30.trendPct >= 0 ? "text-status-success" : "text-status-danger"
                  )}
                >
                  {spend30.trendPct >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {spend30.trendPct >= 0 ? "+" : ""}{spend30.trendPct}%
                </span>
              </div>
            </>
          ) : (
            <div className="mt-4 text-[11px] text-text-muted">No spend in the last 30 days.</div>
          )}
        </section>

        {/* TOP SPEND */}
        <section className="panel col-span-12 p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IconBadge tone="amber"><Zap size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Top spend by model</span>
            </div>
            <Link href="/costs" className="text-[11px] text-brand-glow hover:underline">
              View all costs ↗
            </Link>
          </div>
          <div className="grid grid-cols-[160px_1fr] items-center gap-6">
            <Donut
              size={140}
              thickness={20}
              data={spendByModel.map((m) => ({ label: m.name, value: m.spend, color: m.color }))}
              centerLabel={
                <>
                  <div className="text-[10px] text-text-muted">Total</div>
                  <div className="text-lg font-semibold text-text-primary">
                    {formatCurrencyCompact(spendByModel.reduce((s, m) => s + m.spend, 0))}
                  </div>
                </>
              }
            />
            <div className="space-y-2">
              {spendByModel.map((m) => (
                <div key={m.id} className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
                  <div className="min-w-0 flex-1 truncate text-sm text-text-primary">{m.name}</div>
                  <div className="text-[11px] text-text-muted">{m.battles} battles</div>
                  <div className="w-20 text-right text-sm font-medium text-text-primary">
                    {formatCurrency(m.spend)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TOP MODELS quick list */}
        <section className="panel col-span-12 p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IconBadge tone="green"><Trophy size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Top models — overall</span>
            </div>
            <Link href="/leaderboard" className="text-[11px] text-brand-glow hover:underline">View full ↗</Link>
          </div>
          <div className="divide-y divide-border-subtle/70">
            {top5.map((m, i) => (
              <Link
                href={`/models/${m.id}`}
                key={m.id}
                className="flex items-center gap-3 py-2 transition hover:bg-bg-hover/40 rounded-md px-1"
              >
                <span className="w-5 text-center text-xs text-text-muted">{i + 1}</span>
                <ProviderLogo provider={m.provider} size={24} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-text-primary">{m.name}</div>
                  <div className="text-[11px] text-text-muted">{m.provider} • {formatNumber(st(m.id).battlesCount)} battles</div>
                </div>
                {st(m.id).scoreHistory.length >= 2 ? (
                  <Sparkline
                    data={st(m.id).scoreHistory.slice(-10)}
                    width={70}
                    height={22}
                    color="#7c6cff"
                  />
                ) : (
                  <div style={{ width: 70 }} />
                )}
                <div className="w-14 text-right">
                  <div className="text-sm font-semibold text-text-primary">{st(m.id).avgScore.toFixed(2)}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Onboarding({ onLoadDemo }: { onLoadDemo: () => void }) {
  const steps = [
    { icon: <Wallet size={16} />, title: "Connect OpenRouter", desc: "Add your API key in Settings to run real model calls.", href: "/settings" },
    { icon: <Layers size={16} />, title: "Sync the model catalog", desc: "Pull 300+ live models from OpenRouter on the Models page.", href: "/models" },
    { icon: <Swords size={16} />, title: "Run your first battle", desc: "Pick a prompt, choose 2+ models, and score blind.", href: "/arena" }
  ];
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-10">
      <div className="panel relative overflow-hidden p-8 text-center">
        <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-brand-violet/20 blur-3xl" />
        <div className="absolute -bottom-16 left-20 h-56 w-56 rounded-full bg-brand-cyan/15 blur-3xl" />
        <div className="relative">
          <span className="chip-violet mx-auto w-fit"><Sparkles size={11} /> Welcome to Model Forge</span>
          <h2 className="mt-4 text-3xl font-semibold text-text-primary">
            Your private model <span className="text-gradient">evaluation bench</span>
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            No data yet. Connect OpenRouter and run real evaluations, or load demo data to explore the app first.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/settings" className="btn-primary">
              <Wallet size={14} /> Connect OpenRouter
            </Link>
            <button onClick={onLoadDemo} className="btn-secondary">
              <Sparkles size={14} /> Load demo data
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <Link key={s.title} href={s.href} className="panel p-5 transition hover:border-brand-violet/40">
            <div className="mb-2 flex items-center gap-2">
              <IconBadge tone="violet">{s.icon}</IconBadge>
              <span className="text-[10px] uppercase tracking-wider text-text-muted">Step {i + 1}</span>
            </div>
            <div className="text-sm font-medium text-text-primary">{s.title}</div>
            <div className="mt-1 text-[11px] text-text-muted">{s.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
