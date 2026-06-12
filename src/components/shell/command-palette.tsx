"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Swords, ScrollText, Layers, Trophy, Wallet, Settings, CornerDownLeft } from "lucide-react";
import { useStore } from "@/lib/store";

interface Item {
  id: string;
  label: string;
  sub?: string;
  icon: React.ReactNode;
  run: () => void;
  keywords: string;
}

export function CommandPalette() {
  const router = useRouter();
  const { models, prompts, battles } = useStore();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const go = (href: string) => () => {
      setOpen(false);
      router.push(href);
    };
    const actions: Item[] = [
      { id: "a-arena", label: "Run a battle", icon: <Swords size={14} />, run: go("/arena"), keywords: "arena battle run new" },
      {
        id: "a-newprompt",
        label: "New prompt",
        icon: <ScrollText size={14} />,
        run: () => {
          try {
            sessionStorage.setItem("mf_new_prompt", "1");
          } catch {
            /* ignore */
          }
          setOpen(false);
          router.push("/prompts");
        },
        keywords: "new prompt create"
      },
      { id: "a-models", label: "Models", icon: <Layers size={14} />, run: go("/models"), keywords: "models catalog" },
      { id: "a-leaderboard", label: "Leaderboard", icon: <Trophy size={14} />, run: go("/leaderboard"), keywords: "leaderboard rank" },
      { id: "a-costs", label: "Costs", icon: <Wallet size={14} />, run: go("/costs"), keywords: "costs spend budget" },
      { id: "a-results", label: "Results", icon: <ScrollText size={14} />, run: go("/results"), keywords: "results history" },
      { id: "a-settings", label: "Settings", icon: <Settings size={14} />, run: go("/settings"), keywords: "settings config api key" }
    ];
    const entities: Item[] = [
      ...models.slice(0, 50).map((m) => ({
        id: `m-${m.id}`,
        label: m.name,
        sub: `Model · ${m.provider}`,
        icon: <Layers size={14} />,
        run: go(`/models/${m.id}`),
        keywords: `${m.name} ${m.provider} model`.toLowerCase()
      })),
      ...prompts.map((p) => ({
        id: `p-${p.id}`,
        label: p.title,
        sub: `Prompt · ${p.category}`,
        icon: <ScrollText size={14} />,
        run: go(`/prompts/${p.id}`),
        keywords: `${p.title} ${p.category} prompt`.toLowerCase()
      })),
      ...battles.slice(0, 50).map((b) => ({
        id: `b-${b.id}`,
        label: b.promptTitle,
        sub: `Result · ${b.promptCategory}`,
        icon: <Swords size={14} />,
        run: go(`/results/${b.id}`),
        keywords: `${b.promptTitle} ${b.promptCategory} result battle`.toLowerCase()
      }))
    ];
    return [...actions, ...entities];
  }, [models, prompts, battles, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 8);
    return items.filter((i) => i.label.toLowerCase().includes(q) || i.keywords.includes(q)).slice(0, 12);
  }, [items, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-bg-base/70 p-4 pt-[12vh] backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className="panel w-full max-w-xl overflow-hidden p-0" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-border-subtle px-4 py-3">
          <Search size={15} className="text-text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(filtered.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter") {
                filtered[active]?.run();
              }
            }}
            placeholder="Search or jump to…"
            className="flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
          />
          <kbd className="rounded border border-border bg-bg-base px-1.5 py-0.5 text-[10px] text-text-muted">ESC</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 && <li className="px-3 py-4 text-center text-xs text-text-muted">No matches.</li>}
          {filtered.map((i, idx) => (
            <li key={i.id}>
              <button
                onMouseEnter={() => setActive(idx)}
                onClick={i.run}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${
                  idx === active ? "bg-bg-hover/70" : "hover:bg-bg-hover/40"
                }`}
              >
                <span className="text-text-muted">{i.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-text-primary">{i.label}</span>
                  {i.sub && <span className="block truncate text-[11px] capitalize text-text-muted">{i.sub}</span>}
                </span>
                {idx === active && <CornerDownLeft size={12} className="text-text-muted" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
