"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Model, ModelCapability } from "@/lib/types";

export interface ModelDraft {
  name: string;
  provider: string;
  modelId: string;
  description: string;
  inputPricePerMTok: number;
  outputPricePerMTok: number;
  contextLength: number;
  capabilities: ModelCapability[];
  openSource: boolean;
  free: boolean;
}

const CAPS: ModelCapability[] = [
  "text", "code", "vision", "reasoning", "long-context", "summarization", "translation", "structured", "tools"
];

const EMPTY: ModelDraft = {
  name: "",
  provider: "",
  modelId: "",
  description: "",
  inputPricePerMTok: 0,
  outputPricePerMTok: 0,
  contextLength: 8000,
  capabilities: ["text"],
  openSource: false,
  free: false
};

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (draft: ModelDraft) => void;
  initial?: Model | null;
  /** Custom models can edit identity (modelId); synced models edit pricing/desc only. */
  lockIdentity?: boolean;
}

export function ModelEditor({ open, onClose, onSave, initial, lockIdentity }: Props) {
  const [draft, setDraft] = useState<ModelDraft>(EMPTY);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setDraft({
        name: initial.name,
        provider: initial.provider,
        modelId: initial.modelId,
        description: initial.description ?? "",
        inputPricePerMTok: initial.inputPricePerMTok,
        outputPricePerMTok: initial.outputPricePerMTok,
        contextLength: initial.contextLength,
        capabilities: initial.capabilities,
        openSource: initial.openSource,
        free: initial.free
      });
    } else {
      setDraft(EMPTY);
    }
  }, [open, initial]);

  if (!open) return null;

  function toggleCap(c: ModelCapability) {
    setDraft((d) => ({
      ...d,
      capabilities: d.capabilities.includes(c)
        ? d.capabilities.filter((x) => x !== c)
        : [...d.capabilities, c]
    }));
  }

  function submit() {
    if (!draft.name.trim() || !draft.modelId.trim() || !draft.provider.trim()) return;
    const free = draft.free || (draft.inputPricePerMTok === 0 && draft.outputPricePerMTok === 0);
    onSave({ ...draft, free });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-base/80 p-4 backdrop-blur-sm">
      <div className="panel max-h-[85vh] w-full max-w-2xl overflow-y-auto p-0">
        <div className="sticky top-0 flex items-center justify-between border-b border-border-subtle bg-bg-card/90 px-5 py-3 backdrop-blur">
          <h3 className="text-sm font-semibold text-text-primary">{initial ? "Edit model" : "Add custom model"}</h3>
          <button onClick={onClose} className="btn-ghost p-1" aria-label="Close">
            <X size={14} />
          </button>
        </div>
        <div className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Field label="Name">
              <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="My Model" />
            </Field>
            <Field label="Provider">
              <input className="input" value={draft.provider} onChange={(e) => setDraft({ ...draft, provider: e.target.value })} placeholder="OpenAI" />
            </Field>
          </div>
          <Field label="Model ID (provider/slug)">
            <input
              className={cn("input font-mono text-xs", lockIdentity && "opacity-60")}
              value={draft.modelId}
              onChange={(e) => setDraft({ ...draft, modelId: e.target.value })}
              placeholder="openai/gpt-4.1"
              disabled={lockIdentity}
            />
          </Field>
          <Field label="Description">
            <textarea className="input min-h-[60px] text-xs" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Field label="Input $/M tokens">
              <input type="number" step="0.01" className="input" value={draft.inputPricePerMTok} onChange={(e) => setDraft({ ...draft, inputPricePerMTok: parseFloat(e.target.value) || 0 })} />
            </Field>
            <Field label="Output $/M tokens">
              <input type="number" step="0.01" className="input" value={draft.outputPricePerMTok} onChange={(e) => setDraft({ ...draft, outputPricePerMTok: parseFloat(e.target.value) || 0 })} />
            </Field>
            <Field label="Context length">
              <input type="number" className="input" value={draft.contextLength} onChange={(e) => setDraft({ ...draft, contextLength: parseInt(e.target.value) || 0 })} />
            </Field>
          </div>
          <div>
            <div className="mb-1.5 text-[11px] uppercase tracking-wider text-text-muted">Capabilities</div>
            <div className="flex flex-wrap gap-2">
              {CAPS.map((c) => (
                <button
                  key={c}
                  onClick={() => toggleCap(c)}
                  className={cn(
                    "rounded-md border px-2 py-1 text-xs capitalize transition",
                    draft.capabilities.includes(c)
                      ? "border-brand-violet/40 bg-brand-violet/10 text-brand-glow"
                      : "border-border text-text-muted hover:text-text-secondary"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-xs text-text-secondary">
              <input type="checkbox" className="accent-brand-violet" checked={draft.openSource} onChange={(e) => setDraft({ ...draft, openSource: e.target.checked })} />
              Open-source
            </label>
            <label className="flex items-center gap-2 text-xs text-text-secondary">
              <input type="checkbox" className="accent-brand-violet" checked={draft.free} onChange={(e) => setDraft({ ...draft, free: e.target.checked })} />
              Free
            </label>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-border-subtle px-5 py-3">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={submit} disabled={!draft.name.trim() || !draft.modelId.trim() || !draft.provider.trim()} className="btn-primary">
            {initial ? "Save changes" : "Add model"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] uppercase tracking-wider text-text-muted">{label}</label>
      {children}
    </div>
  );
}
