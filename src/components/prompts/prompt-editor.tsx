"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Prompt, PromptCategory, PromptDifficulty } from "@/lib/types";

type DraftPrompt = Omit<Prompt, "id" | "createdAt">;

const CATEGORIES: PromptCategory[] = [
  "coding", "writing", "reasoning", "design", "strategy", "translation", "data", "general"
];
const DIFFICULTIES: PromptDifficulty[] = ["easy", "medium", "hard", "expert"];
const OUTPUTS = ["text", "markdown", "code", "json", "html"] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (p: DraftPrompt) => void;
  initial?: Prompt | null;
}

export function PromptEditor({ open, onClose, onSave, initial }: Props) {
  const [draft, setDraft] = useState<DraftPrompt>({
    title: "",
    body: "",
    category: "coding",
    tags: [],
    difficulty: "medium",
    expectedOutput: "text",
    evaluationCriteria: "",
    useCase: "",
    archived: false
  });
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      if (initial) {
        const { id: _id, createdAt: _c, ...rest } = initial;
        setDraft({ ...rest });
      } else {
        setDraft({
          title: "",
          body: "",
          category: "coding",
          tags: [],
          difficulty: "medium",
          expectedOutput: "text",
          evaluationCriteria: "",
          useCase: "",
          archived: false
        });
      }
      setTagInput("");
    }
  }, [open, initial]);

  if (!open) return null;

  function addTag() {
    const t = tagInput.trim();
    if (!t) return;
    if (draft.tags.includes(t)) {
      setTagInput("");
      return;
    }
    setDraft({ ...draft, tags: [...draft.tags, t] });
    setTagInput("");
  }

  function submit() {
    if (!draft.title.trim() || !draft.body.trim()) return;
    onSave(draft);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg-base/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={initial ? "Edit prompt" : "New prompt"}
        className="panel max-h-[85vh] w-full max-w-2xl overflow-y-auto p-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border-subtle bg-bg-card/90 px-5 py-3 backdrop-blur">
          <h3 className="text-sm font-semibold text-text-primary">
            {initial ? "Edit prompt" : "New prompt"}
          </h3>
          <button onClick={onClose} className="btn-ghost p-1" aria-label="Close">
            <X size={14} />
          </button>
        </div>
        <div className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-text-muted">Title</label>
            <input
              autoFocus
              className="input"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="A concise prompt title"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-text-muted">Prompt body</label>
            <textarea
              className="input min-h-[160px] font-mono text-xs"
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              placeholder="What should the model do?"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Select
              label="Category"
              value={draft.category}
              options={CATEGORIES}
              onChange={(v) => setDraft({ ...draft, category: v as PromptCategory })}
            />
            <Select
              label="Difficulty"
              value={draft.difficulty}
              options={DIFFICULTIES}
              onChange={(v) => setDraft({ ...draft, difficulty: v as PromptDifficulty })}
            />
            <Select
              label="Expected output"
              value={draft.expectedOutput}
              options={OUTPUTS as unknown as string[]}
              onChange={(v) => setDraft({ ...draft, expectedOutput: v as DraftPrompt["expectedOutput"] })}
            />
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-text-muted">Use case</label>
              <input
                className="input"
                value={draft.useCase ?? ""}
                onChange={(e) => setDraft({ ...draft, useCase: e.target.value })}
                placeholder="Optional"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-text-muted">Tags</label>
            <div className="flex flex-wrap items-center gap-2">
              {draft.tags.map((t) => (
                <span key={t} className="chip-cyan">
                  {t}
                  <button
                    onClick={() => setDraft({ ...draft, tags: draft.tags.filter((x) => x !== t) })}
                    className="ml-1 text-text-muted hover:text-status-danger"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                className="input w-40 py-1 text-xs"
                placeholder="add tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTag()}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-text-muted">
              Evaluation criteria
            </label>
            <textarea
              className="input min-h-[60px] text-xs"
              value={draft.evaluationCriteria ?? ""}
              onChange={(e) => setDraft({ ...draft, evaluationCriteria: e.target.value })}
              placeholder="How will you judge a good response?"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-border-subtle px-5 py-3">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button
            onClick={submit}
            disabled={!draft.title.trim() || !draft.body.trim()}
            className="btn-primary"
          >
            {initial ? "Save changes" : "Create prompt"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] uppercase tracking-wider text-text-muted">{label}</label>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o} className="capitalize">{o}</option>
        ))}
      </select>
    </div>
  );
}
