"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, ListChecks, Swords, X } from "lucide-react";
import { useStore, useFormat } from "@/lib/store";
import { PageHeader } from "@/components/shell/page-header";
import { Empty } from "@/components/ui/empty";
import { formatCurrency } from "@/lib/utils";

export default function ResultsPage() {
  const { battles, models } = useStore();
  const fmt = useFormat();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [result, setResult] = useState("all");

  const filtered = useMemo(() => {
    return battles.filter((b) => {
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
      return true;
    });
  }, [battles, query, category, result]);

  return (
    <div className="space-y-6">
      <PageHeader
        greeting="History"
        title="Results"
        description="Every saved battle, with judgment, scores, and cost."
        actions={
          <Link href="/arena" className="btn-primary">
            <Swords size={14} /> New Battle
          </Link>
        }
      />

      <div className="panel p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input className="input pl-9" placeholder="Search results..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {["coding", "writing", "reasoning", "design", "strategy", "translation", "data", "general"].map((c) => (
              <option key={c} value={c} className="capitalize">{c}</option>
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
          <button
            onClick={() => {
              setQuery("");
              setCategory("all");
              setResult("all");
            }}
            className="btn-ghost"
          >
            <X size={12} /> Clear
          </button>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="grid grid-cols-[1.4fr_0.8fr_0.8fr_0.7fr_0.7fr_0.6fr_0.6fr] items-center gap-3 border-b border-border-subtle px-4 py-2.5 text-[10px] uppercase tracking-wider text-text-muted">
          <span>Prompt</span>
          <span>Category</span>
          <span>Models</span>
          <span>Winner</span>
          <span>Judgment</span>
          <span>Cost</span>
          <span>When</span>
        </div>
        <div className="divide-y divide-border-subtle/60">
          {filtered.map((b) => {
            const winnerModel = b.winnerResponseId
              ? models.find((m) => m.id === b.responses.find((r) => r.id === b.winnerResponseId)?.modelId)
              : null;
            return (
              <Link
                key={b.id}
                href={`/results/${b.id}`}
                className="grid grid-cols-[1.4fr_0.8fr_0.8fr_0.7fr_0.7fr_0.6fr_0.6fr] items-center gap-3 px-4 py-3 text-sm transition hover:bg-bg-hover/40"
              >
                <div className="min-w-0">
                  <div className="truncate text-text-primary">{b.promptTitle}</div>
                  <div className="truncate text-[11px] text-text-muted">{b.promptBody.slice(0, 80)}…</div>
                </div>
                <div>
                  <span className="chip-violet text-[10px] capitalize">{b.promptCategory}</span>
                </div>
                <div className="text-xs text-text-secondary">{b.modelIds.length} models</div>
                <div className="text-xs text-text-primary truncate">
                  {winnerModel?.name ?? <span className="text-text-muted">—</span>}
                </div>
                <div>
                  <span className="chip text-[10px] capitalize">
                    {b.judgment?.replace("_", " ") ?? "pending"}
                  </span>
                </div>
                <div className="text-xs font-semibold text-text-primary">{formatCurrency(b.totalCost)}</div>
                <div className="text-xs text-text-muted">{fmt.relative(b.createdAt)}</div>
              </Link>
            );
          })}
          {filtered.length === 0 && (
            <Empty title="No results match" description="Try clearing filters or running a new battle." />
          )}
        </div>
      </div>
    </div>
  );
}
