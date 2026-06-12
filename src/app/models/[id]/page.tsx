"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Star,
  Swords,
  Plus,
  Pencil
} from "lucide-react";
import { useStore, useModelStats } from "@/lib/store";
import { ModelEditor, type ModelDraft } from "@/components/models/model-editor";
import { PageHeader } from "@/components/shell/page-header";
import { IconBadge } from "@/components/ui/icon";
import { Sparkline } from "@/components/ui/sparkline";
import { Stars } from "@/components/ui/stars";
import { Empty } from "@/components/ui/empty";
import { cn, formatCurrency, formatDate, formatRelative } from "@/lib/utils";
import type { DecisionStatus, ModelCapability } from "@/lib/types";

const STATUS_OPTIONS: DecisionStatus[] = [
  "unreviewed",
  "approved",
  "conditional",
  "rejected",
  "retest",
  "specialized",
  "archived"
];

const CAP_OPTIONS: ModelCapability[] = [
  "text", "code", "vision", "reasoning", "long-context", "summarization", "translation", "structured", "tools"
];

export default function ModelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { models, battles, updateModel, toggleFavorite } = useStore();
  const m = models.find((x) => x.id === id);
  const s = useModelStats(id);
  const [tagInput, setTagInput] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);

  function saveEdits(d: ModelDraft) {
    if (!m) return;
    updateModel(m.id, {
      name: d.name.trim(),
      provider: d.provider.trim(),
      modelId: m.source === "custom" ? d.modelId.trim() : m.modelId,
      description: d.description.trim() || undefined,
      inputPricePerMTok: d.inputPricePerMTok,
      outputPricePerMTok: d.outputPricePerMTok,
      contextLength: d.contextLength,
      capabilities: d.capabilities,
      openSource: d.openSource,
      free: d.free
    });
  }

  const modelBattles = useMemo(
    () => battles.filter((b) => b.modelIds.includes(id)),
    [battles, id]
  );

  if (!m) {
    return (
      <div className="space-y-4">
        <button onClick={() => router.back()} className="btn-ghost">
          <ArrowLeft size={14} /> Back
        </button>
        <Empty title="Model not found" />
      </div>
    );
  }

  function addTag() {
    if (!tagInput.trim() || !m) return;
    updateModel(m.id, { tags: [...m.tags, tagInput.trim()] });
    setTagInput("");
  }

  function toggleCap(c: ModelCapability) {
    if (!m) return;
    const has = m.capabilities.includes(c);
    updateModel(m.id, {
      capabilities: has ? m.capabilities.filter((x) => x !== c) : [...m.capabilities, c]
    });
  }

  return (
    <div className="space-y-6">
      <Link href="/models" className="btn-ghost w-fit">
        <ArrowLeft size={14} /> Back to Models
      </Link>

      <PageHeader
        greeting={m.provider}
        title={m.name}
        description={m.description}
        actions={
          <>
            <button onClick={() => setEditorOpen(true)} className="btn-secondary">
              <Pencil size={14} /> Edit
            </button>
            <button onClick={() => toggleFavorite(m.id)} className="btn-secondary">
              <Star
                size={14}
                className={m.favorite ? "fill-status-warning text-status-warning" : ""}
              />
              {m.favorite ? "Favorited" : "Favorite"}
            </button>
            <Link href={`/arena?models=${m.id}`} className="btn-primary">
              <Swords size={14} /> Test in Battle Arena
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-8 space-y-4">
          <div className="panel p-5">
            <h3 className="mb-3 text-sm font-medium text-text-primary">Overview</h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat label="Avg score" value={s.avgScore ? s.avgScore.toFixed(2) : "—"} />
              <Stat label="Battles" value={s.battlesCount.toString()} />
              <Stat label="Win rate" value={`${Math.round(s.winRate * 100)}%`} />
              <Stat label="Avg latency" value={s.avgLatencyMs ? `${(s.avgLatencyMs / 1000).toFixed(1)}s` : "—"} />
            </div>
            <div className="mt-4">
              {s.scoreHistory.length >= 2 ? (
                <Sparkline
                  data={s.scoreHistory}
                  width={600}
                  height={60}
                  color="#7c6cff"
                  fill="#7c6cff"
                  className="w-full"
                />
              ) : (
                <div className="rounded-lg border border-dashed border-border-subtle bg-bg-base/40 px-3 py-4 text-center text-[11px] text-text-muted">
                  Not enough scored battles to chart a trend yet.
                </div>
              )}
            </div>
          </div>

          <div className="panel p-5">
            <h3 className="mb-3 text-sm font-medium text-text-primary">Pricing</h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Input / M tokens" value={m.free ? "Free" : formatCurrency(m.inputPricePerMTok)} />
              <Stat label="Output / M tokens" value={m.free ? "Free" : formatCurrency(m.outputPricePerMTok)} />
              <Stat label="Context length" value={`${(m.contextLength / 1000).toFixed(0)}K`} />
              <Stat label="Total spend" value={formatCurrency(s.totalSpend)} />
            </div>
          </div>

          <div className="panel p-5">
            <h3 className="mb-3 text-sm font-medium text-text-primary">Capabilities</h3>
            <div className="flex flex-wrap gap-2">
              {CAP_OPTIONS.map((c) => {
                const has = m.capabilities.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggleCap(c)}
                    className={cn(
                      "rounded-md border px-2 py-1 text-xs capitalize transition",
                      has
                        ? "border-brand-violet/40 bg-brand-violet/10 text-brand-glow"
                        : "border-border text-text-muted hover:text-text-secondary"
                    )}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
            <div className="mt-4">
              <div className="mb-2 text-[11px] uppercase tracking-wider text-text-muted">Custom tags</div>
              <div className="flex flex-wrap items-center gap-2">
                {m.tags.map((t) => (
                  <span key={t} className="chip-cyan">
                    {t}
                    <button
                      onClick={() => updateModel(m.id, { tags: m.tags.filter((x) => x !== t) })}
                      className="ml-1 text-text-muted hover:text-status-danger"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <div className="flex items-center gap-1">
                  <input
                    className="input w-32 py-1 text-xs"
                    placeholder="add tag..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTag()}
                  />
                  <button onClick={addTag} className="btn-ghost p-1.5">
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="panel p-5">
            <h3 className="mb-3 text-sm font-medium text-text-primary">Personal notes</h3>
            <textarea
              className="input min-h-[120px]"
              placeholder="Notes on when to use, gotchas, calibration..."
              value={m.notes ?? ""}
              onChange={(e) => updateModel(m.id, { notes: e.target.value })}
            />
          </div>

          <div className="panel p-5">
            <h3 className="mb-3 text-sm font-medium text-text-primary">Test history</h3>
            {modelBattles.length === 0 ? (
              <Empty title="No tests yet" description="Run this model in the Battle Arena to start building history." />
            ) : (
              <div className="divide-y divide-border-subtle/70">
                {modelBattles.map((b) => {
                  const resp = b.responses.find((r) => r.modelId === m.id);
                  return (
                    <Link
                      key={b.id}
                      href={`/results/${b.id}`}
                      className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 py-2.5 px-1 transition hover:bg-bg-hover/40 rounded-md"
                    >
                      <div>
                        <div className="text-sm text-text-primary">{b.promptTitle}</div>
                        <div className="text-[11px] text-text-muted">
                          {formatDate(b.createdAt)} • {b.promptCategory}
                        </div>
                      </div>
                      <div className="text-xs text-text-secondary">{resp?.status ?? "—"}</div>
                      <div className="text-xs font-semibold text-text-primary">
                        {resp?.scores?.overall.toFixed(2) ?? "—"}
                      </div>
                      <div className="text-xs text-text-muted">{formatCurrency(resp?.cost ?? 0)}</div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <aside className="col-span-12 lg:col-span-4 space-y-4">
          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="violet"><Star size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Decision</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => updateModel(m.id, { decisionStatus: s })}
                  className={cn(
                    "rounded-lg border px-2 py-2 text-xs capitalize transition",
                    m.decisionStatus === s
                      ? "border-brand-violet/40 bg-brand-violet/10 text-brand-glow"
                      : "border-border text-text-secondary hover:text-text-primary"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="panel p-5">
            <div className="mb-3 text-sm font-medium text-text-primary">Performance breakdown</div>
            <div className="space-y-2">
              <Bar label="Wins" value={s.wins} max={s.battlesCount} color="#34d399" />
              <Bar label="Ties" value={s.ties} max={s.battlesCount} color="#22d3ee" />
              <Bar label="Losses" value={s.losses} max={s.battlesCount} color="#f87171" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="Best category" value={s.bestCategory ?? "—"} />
              <Stat label="Last tested" value={s.lastTestedAt ? formatRelative(s.lastTestedAt) : "—"} />
            </div>
          </div>

          <div className="panel p-5">
            <div className="mb-3 text-sm font-medium text-text-primary">Rating</div>
            <div className="flex items-center gap-3">
              <Stars value={s.avgScore} size={16} />
              <span className="text-2xl font-semibold text-text-primary">
                {s.avgScore ? s.avgScore.toFixed(2) : "—"}
              </span>
              <span className="text-xs text-text-muted">/ 10</span>
            </div>
          </div>
        </aside>
      </div>

      <ModelEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={saveEdits}
        initial={m}
        lockIdentity={m.source !== "custom"}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border-subtle bg-bg-base/40 p-3">
      <div className="text-[10px] uppercase tracking-wider text-text-muted">{label}</div>
      <div className="mt-1 text-base font-semibold text-text-primary">{value}</div>
    </div>
  );
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max ? (value / max) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-[11px] text-text-muted">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-bg-hover">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
