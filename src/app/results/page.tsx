"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Swords, X, Trash2, Clock } from "lucide-react";
import { useStore, useFormat } from "@/lib/store";
import { PageHeader } from "@/components/shell/page-header";
import { Empty } from "@/components/ui/empty";
import { useSort, SortHeader } from "@/components/ui/sortable";
import { formatCurrency } from "@/lib/utils";
import { PROMPT_CATEGORIES } from "@/lib/constants";

const GRID = "grid grid-cols-[1.4fr_0.8fr_0.7fr_0.7fr_0.7fr_0.6fr_0.7fr_40px] items-center gap-3";

export default function ResultsPage() {
  const { battles, models, settings, deleteBattle } = useStore();
  const fmt = useFormat();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [result, setResult] = useState("all");
  const [modelId, setModelId] = useState("all");
  const [status, setStatus] = useState("all");
  const [range, setRange] = useState<"7" | "30" | "90" | "all">("all");

  const filtered = useMemo(() => {
    const start = range === "all" ? 0 : Date.now() - parseInt(range, 10) * 86400_000;
    return battles.filter((b) => {
      if (new Date(b.createdAt).getTime() < start) return false;
      if (query) {
        const q = query.toLowerCase();
        const inText =
          b.promptTitle.toLowerCase().includes(q) ||
          b.promptBody.toLowerCase().includes(q) ||
          (b.notes ?? "").toLowerCase().includes(q);
        if (!inText) return false;
      }
      if (category !== "all" && b.promptCategory !== category) return false;
      if (result !== "all" && b.judgment !== result) return false;
      if (modelId !== "all" && !b.modelIds.includes(modelId)) return false;
      if (status === "saved" && b.status !== "saved") return false;
      if (status === "pending" && b.status === "saved") return false;
      return true;
    });
  }, [battles, query, category, result, modelId, status, range]);

  const sort = useSort(
    filtered,
    {
      date: (b) => new Date(b.createdAt).getTime(),
      cost: (b) => b.totalCost,
      models: (b) => b.modelIds.length,
      prompt: (b) => b.promptTitle.toLowerCase()
    },
    "date",
    "desc"
  );

  const pendingCount = battles.filter((b) => b.status !== "saved").length;

  function clear() {
    setQuery("");
    setCategory("all");
    setResult("all");
    setModelId("all");
    setStatus("all");
    setRange("all");
  }

  function onDelete(id: string) {
    if (settings.confirmBeforeDeleting && !window.confirm("Delete this battle? This cannot be undone.")) return;
    deleteBattle(id);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        greeting="History"
        title="Results"
        description="Every battle, with judgment, scores, and cost."
        actions={
          <Link href="/arena" className="btn-primary">
            <Swords size={14} /> New Battle
          </Link>
        }
      />

      {pendingCount > 0 && (
        <button
          onClick={() => setStatus(status === "pending" ? "all" : "pending")}
          className={`flex w-full items-center gap-2 rounded-xl border px-4 py-2.5 text-xs transition ${
            status === "pending"
              ? "border-status-warning/50 bg-status-warning/10 text-status-warning"
              : "border-border-subtle bg-bg-card text-text-secondary hover:border-border-strong"
          }`}
        >
          <Clock size={14} />
          {pendingCount} battle{pendingCount === 1 ? "" : "s"} pending evaluation — finish scoring to count them.
        </button>
      )}

      <div className="panel p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input className="input pl-9" placeholder="Search results..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {PROMPT_CATEGORIES.map((c) => (
              <option key={c} value={c} className="capitalize">{c}</option>
            ))}
          </select>
          <select className="input w-auto" value={modelId} onChange={(e) => setModelId(e.target.value)}>
            <option value="all">Any model</option>
            {models.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <select className="input w-auto" value={result} onChange={(e) => setResult(e.target.value)}>
            <option value="all">Any judgment</option>
            <option value="winner">Winner</option>
            <option value="tie">Tie</option>
            <option value="all_good">All good</option>
            <option value="all_bad">All bad</option>
            <option value="needs_retest">Needs retest</option>
          </select>
          <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Any status</option>
            <option value="saved">Saved</option>
            <option value="pending">Pending eval</option>
          </select>
          <select className="input w-auto" value={range} onChange={(e) => setRange(e.target.value as typeof range)}>
            <option value="all">All time</option>
            <option value="7">Last 7d</option>
            <option value="30">Last 30d</option>
            <option value="90">Last 90d</option>
          </select>
          <button onClick={clear} className="btn-ghost">
            <X size={12} /> Clear
          </button>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className={`${GRID} border-b border-border-subtle px-4 py-2.5`}>
          <SortHeader label="Prompt" sortKey="prompt" sort={sort} />
          <span className="text-[10px] uppercase tracking-wider text-text-muted">Category</span>
          <SortHeader label="Models" sortKey="models" sort={sort} />
          <span className="text-[10px] uppercase tracking-wider text-text-muted">Winner</span>
          <span className="text-[10px] uppercase tracking-wider text-text-muted">Judgment</span>
          <SortHeader label="Cost" sortKey="cost" sort={sort} />
          <SortHeader label="When" sortKey="date" sort={sort} />
          <span />
        </div>
        <div className="divide-y divide-border-subtle/60">
          {sort.sorted.map((b) => {
            const winnerModel = b.winnerResponseId
              ? models.find((m) => m.id === b.responses.find((r) => r.id === b.winnerResponseId)?.modelId)
              : null;
            return (
              <div key={b.id} className={`${GRID} px-4 py-3 text-sm transition hover:bg-bg-hover/40`}>
                <Link href={`/results/${b.id}`} className="min-w-0">
                  <div className="truncate text-text-primary">{b.promptTitle}</div>
                  <div className="truncate text-[11px] text-text-muted">{b.promptBody.slice(0, 80)}…</div>
                </Link>
                <div>
                  <span className="chip-violet text-[10px] capitalize">{b.promptCategory}</span>
                </div>
                <Link href={`/results/${b.id}`} className="text-xs text-text-secondary">{b.modelIds.length} models</Link>
                <Link href={`/results/${b.id}`} className="text-xs text-text-primary truncate">
                  {winnerModel?.name ?? <span className="text-text-muted">—</span>}
                </Link>
                <Link href={`/results/${b.id}`}>
                  <span className={`text-[10px] capitalize ${b.status !== "saved" ? "chip-amber" : "chip"}`}>
                    {b.status !== "saved" ? "pending" : b.judgment?.replace("_", " ") ?? "—"}
                  </span>
                </Link>
                <Link href={`/results/${b.id}`} className="text-xs font-semibold text-text-primary">{formatCurrency(b.totalCost)}</Link>
                <Link href={`/results/${b.id}`} className="text-xs text-text-muted">{fmt.relative(b.createdAt)}</Link>
                <button
                  onClick={() => onDelete(b.id)}
                  className="flex justify-end text-text-muted hover:text-status-danger"
                  aria-label="Delete battle"
                  title="Delete battle"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
          {sort.sorted.length === 0 && (
            <Empty title="No results match" description="Try clearing filters or running a new battle." />
          )}
        </div>
      </div>
    </div>
  );
}
