"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Swords,
  Pencil,
  Copy,
  Archive,
  Trash2,
  Search,
  ScrollText,
  Layers,
  X
} from "lucide-react";
import { useStore, usePromptStatsMap } from "@/lib/store";
import { EMPTY_PROMPT_STATS } from "@/lib/stats";
import { PageHeader } from "@/components/shell/page-header";
import { IconBadge } from "@/components/ui/icon";
import { Donut } from "@/components/ui/donut";
import { PromptEditor } from "@/components/prompts/prompt-editor";
import { cn, formatRelative, welcomeGreeting } from "@/lib/utils";
import type { Prompt, PromptCategory, PromptDifficulty } from "@/lib/types";

const DIFFICULTY_COLORS: Record<PromptDifficulty, string> = {
  easy: "chip-green",
  medium: "chip-cyan",
  hard: "chip-amber",
  expert: "chip-rose"
};

export default function PromptsPage() {
  const { prompts, addPrompt, updatePrompt, deletePrompt, duplicatePrompt, settings } = useStore();
  const promptStats = usePromptStatsMap();
  const ps = (id: string) => promptStats.get(id) ?? EMPTY_PROMPT_STATS;
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Prompt | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggleSelect(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  function bulkArchive() {
    selected.forEach((id) => updatePrompt(id, { archived: true }));
    setSelected(new Set());
  }

  function bulkDelete() {
    if (settings.confirmBeforeDeleting && !window.confirm(`Delete ${selected.size} prompt(s)?`)) return;
    selected.forEach((id) => deletePrompt(id));
    setSelected(new Set());
  }

  const filtered = useMemo(() => {
    return prompts.filter((p) => {
      if (!showArchived && p.archived) return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !p.title.toLowerCase().includes(q) &&
          !p.body.toLowerCase().includes(q) &&
          !p.tags.join(" ").toLowerCase().includes(q)
        ) return false;
      }
      if (category !== "all" && p.category !== category) return false;
      if (difficulty !== "all" && p.difficulty !== difficulty) return false;
      return true;
    });
  }, [prompts, query, category, difficulty, showArchived]);

  const categoryDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of prompts) {
      if (!p.archived) map.set(p.category, (map.get(p.category) ?? 0) + 1);
    }
    const palette = ["#7c6cff", "#22d3ee", "#a78bfa", "#fbbf24", "#34d399", "#f87171", "#60a5fa", "#fb923c"];
    return Array.from(map.entries()).map(([label, value], i) => ({ label, value, color: palette[i % palette.length] }));
  }, [prompts]);

  const recent = useMemo(() => {
    return [...prompts]
      .filter((p) => !p.archived)
      .sort(
        (a, b) =>
          new Date(ps(b.id).lastUsedAt ?? b.createdAt).getTime() -
          new Date(ps(a.id).lastUsedAt ?? a.createdAt).getTime()
      )
      .slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prompts, promptStats]);

  function openNew() {
    setEditing(null);
    setEditorOpen(true);
  }

  // Open the editor when arriving via the "n" keyboard shortcut.
  useEffect(() => {
    try {
      if (sessionStorage.getItem("mf_new_prompt")) {
        sessionStorage.removeItem("mf_new_prompt");
        openNew();
      }
    } catch {
      /* ignore */
    }
  }, []);

  function openEdit(p: Prompt) {
    setEditing(p);
    setEditorOpen(true);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        greeting={welcomeGreeting(settings.profile.displayName)}
        title="Prompt Library"
        description="Create, organize, and reuse evaluation prompts across use cases."
        actions={
          <>
            <button onClick={openNew} className="btn-primary">
              <Plus size={14} /> Unique Prompt
            </button>
            <Link href="/arena" className="btn-secondary">
              <Swords size={14} /> Run Battle
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-9 space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <SmallStat label="Total prompts" value={prompts.length} />
            <SmallStat label="Categories" value={categoryDist.length} />
            <SmallStat label="Difficulty mix" value={new Set(prompts.map((p) => p.difficulty)).size} />
            <SmallStat label="Avg battles" value={(prompts.reduce((s, p) => s + ps(p.id).battlesCount, 0) / Math.max(1, prompts.length)).toFixed(1)} accent />
            <SmallStat label="Archived" value={prompts.filter((p) => p.archived).length} />
          </div>

          <div className="panel p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input className="input pl-9" placeholder="Search prompts..." value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">All categories</option>
                {(["coding", "writing", "reasoning", "design", "strategy", "translation", "data", "general"] as PromptCategory[]).map((c) => (
                  <option key={c} value={c} className="capitalize">{c}</option>
                ))}
              </select>
              <select className="input w-auto" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="all">Any difficulty</option>
                {(["easy", "medium", "hard", "expert"] as PromptDifficulty[]).map((d) => (
                  <option key={d} value={d} className="capitalize">{d}</option>
                ))}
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
              <button
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setDifficulty("all");
                  setShowArchived(false);
                }}
                className="btn-ghost"
              >
                <X size={12} /> Clear
              </button>
            </div>
          </div>

          {selected.size > 0 && (
            <div className="flex items-center justify-between rounded-xl border border-brand-violet/40 bg-brand-violet/10 px-4 py-2.5 text-xs">
              <span className="text-text-primary">{selected.size} selected</span>
              <div className="flex items-center gap-2">
                <button onClick={bulkArchive} className="btn-ghost text-xs">
                  <Archive size={12} /> Archive
                </button>
                <button onClick={bulkDelete} className="btn-ghost text-xs text-status-danger">
                  <Trash2 size={12} /> Delete
                </button>
                <button onClick={() => setSelected(new Set())} className="btn-ghost text-xs">
                  <X size={12} /> Clear
                </button>
              </div>
            </div>
          )}

          <div className="panel overflow-hidden">
            <div className="grid grid-cols-[28px_1.5fr_0.8fr_0.6fr_0.7fr_0.7fr_0.6fr_140px] items-center gap-3 border-b border-border-subtle px-4 py-2.5 text-[10px] uppercase tracking-wider text-text-muted">
              <span />
              <span>Title</span>
              <span>Category</span>
              <span>Difficulty</span>
              <span>Output</span>
              <span>Battles</span>
              <span>Last used</span>
              <span></span>
            </div>
            <div className="divide-y divide-border-subtle/60">
              {filtered.map((p) => (
                <div key={p.id} className="grid grid-cols-[28px_1.5fr_0.8fr_0.6fr_0.7fr_0.7fr_0.6fr_140px] items-center gap-3 px-4 py-3 text-sm transition hover:bg-bg-hover/40">
                  <input
                    type="checkbox"
                    checked={selected.has(p.id)}
                    onChange={() => toggleSelect(p.id)}
                    className="h-4 w-4 accent-brand-violet"
                    aria-label={`Select ${p.title}`}
                  />
                  <Link href={`/prompts/${p.id}`} className="min-w-0">
                    <div className="truncate font-medium text-text-primary">{p.title}</div>
                    <div className="truncate text-[11px] text-text-muted">{p.body.slice(0, 80)}…</div>
                    {p.tags.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {p.tags.slice(0, 3).map((t) => (
                          <span key={t} className="chip text-[10px]">{t}</span>
                        ))}
                      </div>
                    )}
                  </Link>
                  <div>
                    <span className="chip-violet text-[10px] capitalize">{p.category}</span>
                  </div>
                  <div>
                    <span className={cn(DIFFICULTY_COLORS[p.difficulty], "text-[10px] capitalize")}>
                      {p.difficulty}
                    </span>
                  </div>
                  <div>
                    <span className="chip text-[10px] capitalize">{p.expectedOutput}</span>
                  </div>
                  <div className="text-xs text-text-secondary">{ps(p.id).battlesCount}</div>
                  <div className="text-xs text-text-muted">
                    {ps(p.id).lastUsedAt ? formatRelative(ps(p.id).lastUsedAt!) : "—"}
                  </div>
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/arena?prompt=${p.id}`} className="btn-ghost p-1.5" title="Run battle">
                      <Swords size={13} />
                    </Link>
                    <button onClick={() => openEdit(p)} className="btn-ghost p-1.5" title="Edit">
                      <Pencil size={13} />
                    </button>
                    <button onClick={() => duplicatePrompt(p.id)} className="btn-ghost p-1.5" title="Duplicate">
                      <Copy size={13} />
                    </button>
                    <button
                      onClick={() => updatePrompt(p.id, { archived: !p.archived })}
                      className="btn-ghost p-1.5"
                      title={p.archived ? "Unarchive" : "Archive"}
                    >
                      <Archive size={13} />
                    </button>
                    <button
                      onClick={() => {
                        if (!settings.confirmBeforeDeleting || confirm("Delete this prompt?")) {
                          deletePrompt(p.id);
                        }
                      }}
                      className="btn-ghost p-1.5 hover:text-status-danger"
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="px-4 py-12 text-center text-sm text-text-muted">No prompts match.</div>
              )}
            </div>
          </div>
        </section>

        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="violet"><ScrollText size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Library snapshot</span>
            </div>
            <ul className="space-y-2 text-xs">
              <RowStat label="Total" value={prompts.length} />
              <RowStat label="Active" value={prompts.filter((p) => !p.archived).length} accent />
              <RowStat label="Coding" value={prompts.filter((p) => p.category === "coding").length} />
              <RowStat label="Writing" value={prompts.filter((p) => p.category === "writing").length} />
              <RowStat label="Reasoning" value={prompts.filter((p) => p.category === "reasoning").length} />
              <RowStat label="Translation" value={prompts.filter((p) => p.category === "translation").length} />
            </ul>
          </div>

          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="cyan"><Layers size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Category breakdown</span>
            </div>
            <div className="flex flex-col items-center gap-3">
              <Donut
                size={140}
                thickness={20}
                data={categoryDist}
                centerLabel={
                  <>
                    <div className="text-[10px] text-text-muted">Active</div>
                    <div className="text-xl font-semibold text-text-primary">{prompts.filter((p) => !p.archived).length}</div>
                  </>
                }
              />
              <div className="w-full space-y-1">
                {categoryDist.map((c) => (
                  <div key={c.label} className="flex items-center gap-2 text-[11px]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.color }} />
                    <span className="flex-1 capitalize text-text-secondary">{c.label}</span>
                    <span className="text-text-muted">{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="panel p-5">
            <div className="mb-3 text-sm font-medium text-text-primary">Recently used</div>
            <div className="space-y-2">
              {recent.map((p) => (
                <Link
                  key={p.id}
                  href={`/prompts/${p.id}`}
                  className="block rounded-md px-2 py-1.5 text-xs text-text-secondary hover:bg-bg-hover/50"
                >
                  <div className="truncate text-text-primary">{p.title}</div>
                  <div className="text-[10px] text-text-muted">
                    {ps(p.id).lastUsedAt ? formatRelative(ps(p.id).lastUsedAt!) : "—"}
                  </div>
                </Link>
              ))}
              {recent.length === 0 && (
                <div className="text-xs text-text-muted">Nothing yet.</div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <PromptEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={(draft) => {
          if (editing) {
            updatePrompt(editing.id, draft);
          } else {
            addPrompt(draft);
          }
        }}
        initial={editing}
      />
    </div>
  );
}

function SmallStat({ label, value, accent = false }: { label: string; value: number | string; accent?: boolean }) {
  return (
    <div className={cn("panel p-3", accent && "border-brand-violet/40")}>
      <div className="text-[10px] uppercase tracking-wider text-text-muted">{label}</div>
      <div className={cn("mt-1 text-xl font-semibold", accent ? "text-gradient" : "text-text-primary")}>
        {value}
      </div>
    </div>
  );
}

function RowStat({ label, value, accent = false }: { label: string; value: number; accent?: boolean }) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-text-muted">{label}</span>
      <span className={cn("font-semibold", accent ? "text-status-success" : "text-text-primary")}>{value}</span>
    </li>
  );
}
