"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Pencil, Swords, Copy, Archive } from "lucide-react";
import { useStore, usePromptStats } from "@/lib/store";
import { PageHeader } from "@/components/shell/page-header";
import { Empty } from "@/components/ui/empty";
import { PromptEditor } from "@/components/prompts/prompt-editor";
import { formatDate, formatRelative } from "@/lib/utils";

export default function PromptDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { prompts, battles, updatePrompt, duplicatePrompt } = useStore();
  const p = prompts.find((x) => x.id === id);
  const ps = usePromptStats(id);
  const [editing, setEditing] = useState(false);

  const promptBattles = useMemo(
    () => battles.filter((b) => b.promptId === id),
    [battles, id]
  );

  if (!p) {
    return (
      <div className="space-y-4">
        <button onClick={() => router.back()} className="btn-ghost">
          <ArrowLeft size={14} /> Back
        </button>
        <Empty title="Prompt not found" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/prompts" className="btn-ghost w-fit">
        <ArrowLeft size={14} /> Back to Prompts
      </Link>

      <PageHeader
        greeting={p.category}
        title={p.title}
        description={p.useCase ? `Use case: ${p.useCase}` : undefined}
        actions={
          <>
            <button onClick={() => setEditing(true)} className="btn-secondary">
              <Pencil size={14} /> Edit
            </button>
            <button
              onClick={() => {
                const cloned = duplicatePrompt(p.id);
                if (cloned) router.push(`/prompts/${cloned.id}`);
              }}
              className="btn-secondary"
            >
              <Copy size={14} /> Duplicate
            </button>
            <Link href={`/arena?prompt=${p.id}`} className="btn-primary">
              <Swords size={14} /> Run Battle
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-8 space-y-4">
          <div className="panel p-5">
            <h3 className="mb-3 text-sm font-medium text-text-primary">Prompt body</h3>
            <pre className="whitespace-pre-wrap rounded-xl border border-border-subtle bg-bg-base/60 p-4 font-mono text-xs leading-relaxed text-text-secondary">
              {p.body}
            </pre>
          </div>

          {p.evaluationCriteria && (
            <div className="panel p-5">
              <h3 className="mb-3 text-sm font-medium text-text-primary">Evaluation criteria</h3>
              <p className="text-sm text-text-secondary">{p.evaluationCriteria}</p>
            </div>
          )}

          <div className="panel p-5">
            <h3 className="mb-3 text-sm font-medium text-text-primary">Battle history</h3>
            {promptBattles.length === 0 ? (
              <Empty
                title="No battles yet"
                description="Run this prompt against models in the Battle Arena."
                action={<Link href={`/arena?prompt=${p.id}`} className="btn-primary"><Swords size={14} /> Open Arena</Link>}
              />
            ) : (
              <div className="divide-y divide-border-subtle/70">
                {promptBattles.map((b) => (
                  <Link
                    key={b.id}
                    href={`/results/${b.id}`}
                    className="flex items-center justify-between gap-3 py-2.5 px-1 hover:bg-bg-hover/40 rounded-md"
                  >
                    <div>
                      <div className="text-sm text-text-primary">{formatDate(b.createdAt)}</div>
                      <div className="text-[11px] text-text-muted">
                        {b.modelIds.length} models • {b.judgment ?? "—"}
                      </div>
                    </div>
                    <div className="text-xs text-text-muted">
                      ${b.totalCost.toFixed(2)}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <aside className="col-span-12 lg:col-span-4 space-y-4">
          <div className="panel p-5">
            <h3 className="mb-3 text-sm font-medium text-text-primary">Metadata</h3>
            <ul className="space-y-2 text-xs">
              <Row label="Category" value={p.category} />
              <Row label="Difficulty" value={p.difficulty} />
              <Row label="Expected output" value={p.expectedOutput} />
              <Row label="Created" value={formatDate(p.createdAt)} />
              <Row label="Last used" value={ps.lastUsedAt ? formatRelative(ps.lastUsedAt) : "—"} />
              <Row label="Battles" value={String(ps.battlesCount)} />
              <Row label="Archived" value={p.archived ? "Yes" : "No"} />
            </ul>
            <div className="mt-3 flex flex-wrap gap-1">
              {p.tags.map((t) => (
                <span key={t} className="chip text-[10px]">{t}</span>
              ))}
            </div>
            <button
              onClick={() => updatePrompt(p.id, { archived: !p.archived })}
              className="btn-secondary mt-4 w-full"
            >
              <Archive size={14} /> {p.archived ? "Unarchive" : "Archive"} prompt
            </button>
          </div>
        </aside>
      </div>

      <PromptEditor
        open={editing}
        onClose={() => setEditing(false)}
        onSave={(draft) => updatePrompt(p.id, draft)}
        initial={p}
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-text-muted">{label}</span>
      <span className="font-medium capitalize text-text-primary">{value}</span>
    </li>
  );
}
