"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Star,
  StarOff,
  RefreshCcw,
  GitBranch,
  X,
  Search,
  Filter,
  Sparkles,
  Layers,
  Loader2,
  Plus,
  Archive,
  Trash2
} from "lucide-react";
import { useStore, useModelStatsMap } from "@/lib/store";
import { EMPTY_MODEL_STATS, type ModelStats } from "@/lib/stats";
import { PageHeader } from "@/components/shell/page-header";
import { Donut } from "@/components/ui/donut";
import { IconBadge } from "@/components/ui/icon";
import { cn, formatCurrency, formatRelative, welcomeGreeting, uid } from "@/lib/utils";
import { fetchOpenRouterCatalog, mergeCatalog } from "@/lib/openrouter";
import { ModelEditor, type ModelDraft } from "@/components/models/model-editor";
import { useSort, SortHeader } from "@/components/ui/sortable";
import { ProviderLogo } from "@/components/ui/provider-logo";
import { Stars } from "@/components/ui/stars";
import type { DecisionStatus, Model } from "@/lib/types";

const PAGE_SIZE = 50;

const STATUS_COLORS: Record<DecisionStatus, string> = {
  unreviewed: "chip",
  approved: "chip-green",
  conditional: "chip-amber",
  rejected: "chip-rose",
  retest: "chip-cyan",
  specialized: "chip-violet",
  archived: "chip"
};

export default function ModelsPage() {
  const { models, toggleFavorite, updateModel, addModel, deleteModel, settings, setCatalog, lastSyncedAt, notify } =
    useStore();
  const statsMap = useModelStatsMap();
  const [editorOpen, setEditorOpen] = useState(false);

  function addCustomModel(d: ModelDraft) {
    addModel({
      id: uid("m"),
      name: d.name.trim(),
      provider: d.provider.trim(),
      modelId: d.modelId.trim(),
      description: d.description.trim() || undefined,
      openSource: d.openSource,
      free: d.free,
      contextLength: d.contextLength,
      inputPricePerMTok: d.inputPricePerMTok,
      outputPricePerMTok: d.outputPricePerMTok,
      capabilities: d.capabilities,
      tags: [],
      favorite: false,
      decisionStatus: "unreviewed",
      source: "custom",
      addedAt: new Date().toISOString()
    });
  }

  function archiveModel(m: Model) {
    updateModel(m.id, { decisionStatus: m.decisionStatus === "archived" ? "unreviewed" : "archived" });
  }

  function removeModel(m: Model) {
    if (settings.confirmBeforeDeleting && !window.confirm(`Delete custom model "${m.name}"?`)) return;
    deleteModel(m.id);
  }
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState<string>("all");
  const [openSource, setOpenSource] = useState<string>("all");
  const [pricing, setPricing] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [showArchived, setShowArchived] = useState(false);
  const [hideUnreviewed, setHideUnreviewed] = useState(false);
  const [newOnly, setNewOnly] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  async function refreshModels() {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const catalog = await fetchOpenRouterCatalog({ apiKey: settings.openRouterKey });
      const syncedAt = new Date().toISOString();
      const { models: merged, added, updated } = mergeCatalog(models, catalog, syncedAt);
      setCatalog(merged, syncedAt);
      setSyncMsg(`Synced ${catalog.length} models — ${added} new, ${updated} updated.`);
      if (added > 0 && settings.notifications.newModels) {
        notify({
          kind: "sync",
          title: `${added} new model${added === 1 ? "" : "s"} from OpenRouter`,
          body: "Review them in the model library.",
          href: "/models"
        });
      }
    } catch (err) {
      setSyncMsg(err instanceof Error ? `Sync failed: ${err.message}` : "Sync failed.");
    } finally {
      setSyncing(false);
    }
  }

  const providers = useMemo(
    () => Array.from(new Set(models.map((m) => m.provider))).sort(),
    [models]
  );

  const filtered = useMemo(() => {
    return models.filter((m) => {
      if (!showArchived && m.decisionStatus === "archived") return false;
      if (hideUnreviewed && m.decisionStatus === "unreviewed") return false;
      if (newOnly && !(m.addedAt && lastSyncedAt && m.addedAt === lastSyncedAt)) return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !m.name.toLowerCase().includes(q) &&
          !m.provider.toLowerCase().includes(q) &&
          !m.modelId.toLowerCase().includes(q) &&
          !m.tags.join(" ").toLowerCase().includes(q)
        ) return false;
      }
      if (provider !== "all" && m.provider !== provider) return false;
      if (openSource === "open" && !m.openSource) return false;
      if (openSource === "closed" && m.openSource) return false;
      if (pricing === "free" && !m.free) return false;
      if (pricing === "paid" && m.free) return false;
      if (status !== "all" && m.decisionStatus !== status) return false;
      return true;
    });
  }, [models, query, provider, openSource, pricing, status, showArchived, hideUnreviewed, newOnly, lastSyncedAt]);

  const newSinceSyncCount = useMemo(
    () => (lastSyncedAt ? models.filter((m) => m.addedAt === lastSyncedAt).length : 0),
    [models, lastSyncedAt]
  );

  const sort = useSort(
    filtered,
    {
      name: (m) => m.name.toLowerCase(),
      context: (m) => m.contextLength,
      inPrice: (m) => m.inputPricePerMTok,
      outPrice: (m) => m.outputPricePerMTok,
      score: (m) => statsMap.get(m.id)?.avgScore ?? 0,
      status: (m) => m.decisionStatus
    },
    "score",
    "desc"
  );

  const pageCount = Math.max(1, Math.ceil(sort.sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = sort.sorted.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  useEffect(() => {
    setPage(0);
  }, [query, provider, openSource, pricing, status, showArchived, hideUnreviewed, newOnly]);

  const stats = useMemo(() => {
    const reviewed = filtered.filter((m) => m.decisionStatus !== "unreviewed").length;
    const approved = filtered.filter((m) => m.decisionStatus === "approved").length;
    const totalContext = filtered.reduce((s, m) => Math.max(s, m.contextLength), 0);
    const avgIn = filtered.reduce((s, m) => s + m.inputPricePerMTok, 0) / Math.max(1, filtered.length);
    const avgOut = filtered.reduce((s, m) => s + m.outputPricePerMTok, 0) / Math.max(1, filtered.length);
    return { reviewed, approved, totalContext, avgIn, avgOut };
  }, [filtered]);

  const categoryDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of models) {
      for (const c of m.capabilities) {
        map.set(c, (map.get(c) ?? 0) + 1);
      }
    }
    const palette = ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24", "#34d399", "#f87171", "#60a5fa", "#f472b6", "#fb923c"];
    return Array.from(map.entries()).map(([label, value], i) => ({
      label,
      value,
      color: palette[i % palette.length]
    }));
  }, [models]);

  function toggleSelect(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  function clearFilters() {
    setQuery("");
    setProvider("all");
    setOpenSource("all");
    setPricing("all");
    setStatus("all");
    setShowArchived(false);
    setHideUnreviewed(false);
    setNewOnly(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        greeting={welcomeGreeting(settings.profile.displayName)}
        title="Model Library"
        description="Browse, filter, and govern available models across providers."
        actions={
          <>
            <button onClick={() => setEditorOpen(true)} className="btn-secondary">
              <Plus size={14} /> Add custom
            </button>
            <button onClick={refreshModels} disabled={syncing} className="btn-secondary">
              {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCcw size={14} />}
              {syncing ? "Syncing…" : "Refresh Models"}
            </button>
            {selected.size >= 2 ? (
              <Link href={`/arena?models=${Array.from(selected).join(",")}`} className="btn-primary">
                <GitBranch size={14} /> Compare Selected
              </Link>
            ) : (
              <button
                className="btn-primary pointer-events-none opacity-50"
                aria-disabled="true"
                title="Select 2+ models to compare"
              >
                <GitBranch size={14} /> Compare Selected
              </button>
            )}
          </>
        }
      />

      {(lastSyncedAt || syncMsg) && (
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
          {lastSyncedAt && (
            <span>
              Synced {formatRelative(lastSyncedAt)} · {models.length} models
            </span>
          )}
          {syncMsg && <span className="text-text-secondary">· {syncMsg}</span>}
        </div>
      )}

      <div className="grid grid-cols-12 gap-6">
        {/* Filters + summary cards */}
        <section className="col-span-12 lg:col-span-9 space-y-4">
          <div className="panel p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[180px]">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                />
                <input
                  className="input pl-9"
                  placeholder="Filter models..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <select className="input w-auto" value={provider} onChange={(e) => setProvider(e.target.value)}>
                <option value="all">All Providers</option>
                {providers.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <select className="input w-auto" value={openSource} onChange={(e) => setOpenSource(e.target.value)}>
                <option value="all">Open + Closed</option>
                <option value="open">Open-source</option>
                <option value="closed">Closed-source</option>
              </select>
              <select className="input w-auto" value={pricing} onChange={(e) => setPricing(e.target.value)}>
                <option value="all">Free + Paid</option>
                <option value="free">Free only</option>
                <option value="paid">Paid only</option>
              </select>
              <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">Any Status</option>
                <option value="approved">Approved</option>
                <option value="conditional">Conditional</option>
                <option value="rejected">Rejected</option>
                <option value="retest">Retest</option>
                <option value="specialized">Specialized</option>
                <option value="unreviewed">Unreviewed</option>
              </select>
              <label className="flex items-center gap-2 text-xs text-text-secondary">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(e) => setShowArchived(e.target.checked)}
                  className="accent-brand-violet"
                />
                Show archived
              </label>
              <label className="flex items-center gap-2 text-xs text-text-secondary">
                <input
                  type="checkbox"
                  checked={hideUnreviewed}
                  onChange={(e) => setHideUnreviewed(e.target.checked)}
                  className="accent-brand-violet"
                />
                Hide unreviewed
              </label>
              {newSinceSyncCount > 0 && (
                <button
                  onClick={() => setNewOnly((v) => !v)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs transition",
                    newOnly
                      ? "bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/40"
                      : "border border-border text-text-secondary hover:border-border-strong"
                  )}
                >
                  New since sync · {newSinceSyncCount}
                </button>
              )}
              <button onClick={clearFilters} className="btn-ghost">
                <X size={12} /> Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <SummaryStat label="Total Models" value={models.length.toString()} sub="catalog" />
            <SummaryStat label="Filtered Results" value={filtered.length.toString()} sub={`${stats.approved} approved`} accent />
            <SummaryStat label="Max Context" value={`${(stats.totalContext / 1000).toFixed(0)}K`} sub="tokens" />
            <SummaryStat
              label="Avg In / Out Price"
              value={`${formatCurrency(stats.avgIn)} / ${formatCurrency(stats.avgOut)}`}
              sub="per M tokens"
            />
          </div>

          {/* Table */}
          <div className="panel overflow-hidden">
            <div className="grid grid-cols-[28px_2fr_0.7fr_0.7fr_0.9fr_1.4fr_0.8fr_0.7fr_84px] items-center gap-3 border-b border-border-subtle px-4 py-2.5 text-[10px] uppercase tracking-wider text-text-muted">
              <span></span>
              <SortHeader label="Model" sortKey="name" sort={sort} />
              <span>Type</span>
              <SortHeader label="Context" sortKey="context" sort={sort} />
              <SortHeader label="In price" sortKey="inPrice" sort={sort} />
              <span>Capabilities</span>
              <SortHeader label="Score" sortKey="score" sort={sort} />
              <SortHeader label="Status" sortKey="status" sort={sort} />
              <span></span>
            </div>
            <div className="divide-y divide-border-subtle/60">
              {pageRows.map((m) => (
                <ModelRow
                  key={m.id}
                  m={m}
                  stats={statsMap.get(m.id) ?? EMPTY_MODEL_STATS}
                  selected={selected.has(m.id)}
                  onSelect={() => toggleSelect(m.id)}
                  onFavorite={() => toggleFavorite(m.id)}
                  onArchive={() => archiveModel(m)}
                  onDelete={m.source === "custom" ? () => removeModel(m) : undefined}
                />
              ))}
              {filtered.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-text-muted">
                  {models.length === 0
                    ? "No models yet. Click Refresh Models to sync the live OpenRouter catalog."
                    : "No models match those filters."}
                </div>
              )}
            </div>
            {filtered.length > PAGE_SIZE && (
              <div className="flex items-center justify-between border-t border-border-subtle px-4 py-2 text-[11px] text-text-muted">
                <span>
                  {safePage * PAGE_SIZE + 1}–{Math.min(filtered.length, (safePage + 1) * PAGE_SIZE)} of {filtered.length}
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
            )}
          </div>
        </section>

        {/* Right rail */}
        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="violet"><GitBranch size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Selected for battle</span>
            </div>
            {selected.size === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-bg-base/40 p-6 text-center text-xs text-text-muted">
                No models selected.
                <br />Pick 2+ to compare.
              </div>
            ) : (
              <div className="space-y-2">
                {Array.from(selected).map((id) => {
                  const m = models.find((x) => x.id === id);
                  if (!m) return null;
                  return (
                    <div key={id} className="flex items-center justify-between rounded-lg bg-bg-elevated/60 px-3 py-2 text-xs">
                      <span className="truncate text-text-primary">{m.name}</span>
                      <button onClick={() => toggleSelect(id)} className="text-text-muted hover:text-status-danger">
                        <X size={12} />
                      </button>
                    </div>
                  );
                })}
                <Link
                  href={`/arena?models=${Array.from(selected).join(",")}`}
                  className="btn-primary w-full mt-2"
                >
                  Open in Battle Arena
                </Link>
              </div>
            )}
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="cyan"><Filter size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Library overview</span>
            </div>
            <ul className="space-y-2 text-xs">
              <Row label="Providers" value={providers.length} />
              <Row label="Open-source" value={models.filter((m) => m.openSource).length} />
              <Row label="Free models" value={models.filter((m) => m.free).length} />
              <Row label="Favorites" value={models.filter((m) => m.favorite).length} />
              <Row label="Reviewed" value={stats.reviewed} />
              <Row label="Approved" value={stats.approved} accent />
            </ul>
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="amber"><Layers size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Modality breakdown</span>
            </div>
            <div className="flex items-center gap-4">
              <Donut
                size={120}
                thickness={18}
                data={categoryDist}
                centerLabel={
                  <>
                    <div className="text-[10px] text-text-muted">Models</div>
                    <div className="text-lg font-semibold text-text-primary">{models.length}</div>
                  </>
                }
              />
              <div className="flex-1 space-y-1.5">
                {categoryDist.slice(0, 5).map((c) => (
                  <div key={c.label} className="flex items-center gap-2 text-[11px]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.color }} />
                    <span className="flex-1 capitalize text-text-secondary">{c.label}</span>
                    <span className="text-text-muted">{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      <ModelEditor open={editorOpen} onClose={() => setEditorOpen(false)} onSave={addCustomModel} />
    </div>
  );
}

function SummaryStat({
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

function Row({ label, value, accent = false }: { label: string; value: number | string; accent?: boolean }) {
  return (
    <li className="flex items-center justify-between rounded-md px-1 py-0.5">
      <span className="text-text-muted">{label}</span>
      <span className={cn("font-semibold", accent ? "text-status-success" : "text-text-primary")}>
        {value}
      </span>
    </li>
  );
}

function ModelRow({
  m,
  stats,
  selected,
  onSelect,
  onFavorite,
  onArchive,
  onDelete
}: {
  m: Model;
  stats: ModelStats;
  selected: boolean;
  onSelect: () => void;
  onFavorite: () => void;
  onArchive: () => void;
  onDelete?: () => void;
}) {
  const capChip: Record<string, string> = {
    text: "chip",
    code: "chip-violet",
    vision: "chip-cyan",
    reasoning: "chip-amber",
    "long-context": "chip-green",
    summarization: "chip",
    translation: "chip-rose",
    structured: "chip-cyan",
    tools: "chip-violet"
  };
  return (
    <div className="grid grid-cols-[28px_2fr_0.7fr_0.7fr_0.9fr_1.4fr_0.8fr_0.7fr_84px] items-center gap-3 px-4 py-3 text-sm transition hover:bg-bg-hover/40">
      <input
        type="checkbox"
        checked={selected}
        onChange={onSelect}
        className="h-4 w-4 accent-brand-violet"
      />
      <Link href={`/models/${m.id}`} className="flex min-w-0 items-center gap-2.5">
        <ProviderLogo provider={m.provider} size={32} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium text-text-primary">{m.name}</span>
            {m.favorite && (
              <Star size={12} className="fill-status-warning text-status-warning" />
            )}
          </div>
          <div className="truncate text-[11px] text-text-muted">{m.provider} · {m.modelId.split("/").pop()}</div>
        </div>
      </Link>
      <div>
        {m.openSource ? (
          <span className="chip-green text-[10px]">Open</span>
        ) : (
          <span className="chip text-[10px]">Closed</span>
        )}
      </div>
      <div className="text-xs text-text-secondary">
        {(m.contextLength / 1000).toFixed(0)}K
      </div>
      <div className="text-xs text-text-secondary whitespace-nowrap">
        {m.free ? (
          <span className="chip-cyan text-[10px]">Free</span>
        ) : (
          <span>
            {formatCurrency(m.inputPricePerMTok)} <span className="text-text-muted">/</span>{" "}
            {formatCurrency(m.outputPricePerMTok)}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-1">
        {m.capabilities.slice(0, 4).map((c) => (
          <span key={c} className={cn(capChip[c] ?? "chip", "text-[10px] capitalize")}>{c}</span>
        ))}
        {m.capabilities.length > 4 && (
          <span className="chip text-[10px]">+{m.capabilities.length - 4}</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Stars value={stats.avgScore} size={10} />
        <span className="text-xs font-semibold text-text-primary">
          {stats.avgScore > 0 ? stats.avgScore.toFixed(1) : "—"}
        </span>
      </div>
      <div>
        <span className={cn(STATUS_COLORS[m.decisionStatus], "text-[10px] capitalize")}>
          {m.decisionStatus}
        </span>
      </div>
      <div className="flex items-center justify-end gap-0.5">
        <button
          onClick={onFavorite}
          className="rounded-md p-1 text-text-muted transition hover:bg-bg-hover hover:text-status-warning"
          aria-label="Toggle favorite"
        >
          {m.favorite ? <Star size={14} className="fill-status-warning text-status-warning" /> : <StarOff size={14} />}
        </button>
        <button
          onClick={onArchive}
          className="rounded-md p-1 text-text-muted transition hover:bg-bg-hover hover:text-text-primary"
          aria-label={m.decisionStatus === "archived" ? "Unarchive model" : "Archive model"}
          title={m.decisionStatus === "archived" ? "Unarchive" : "Archive"}
        >
          <Archive size={13} />
        </button>
        {onDelete && (
          <button
            onClick={onDelete}
            className="rounded-md p-1 text-text-muted transition hover:bg-bg-hover hover:text-status-danger"
            aria-label="Delete custom model"
            title="Delete custom model"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
