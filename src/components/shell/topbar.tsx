"use client";

import { Bell, Search, Plug, Wallet, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore, useFormat } from "@/lib/store";
import { formatCurrencyCompact } from "@/lib/utils";
import { MobileNav } from "@/components/shell/mobile-nav";
import { useMemo, useState } from "react";

interface SearchHit {
  type: string;
  label: string;
  sub: string;
  href: string;
}

export function Topbar() {
  const router = useRouter();
  const { settings, battles, models, prompts, notifications, markNotificationsRead, clearNotifications } =
    useStore();
  const fmt = useFormat();
  const hasKey = Boolean(settings.openRouterKey || settings.openRouterKeyMasked);
  const displayName = settings.profile?.displayName?.trim() ?? "";

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  const monthSpend = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return battles
      .filter((b) => new Date(b.createdAt).getTime() >= startOfMonth)
      .reduce((s, b) => s + b.totalCost, 0);
  }, [battles]);

  const budgetPct = settings.monthlyBudget
    ? Math.min(100, Math.round((monthSpend / settings.monthlyBudget) * 100))
    : 0;

  const unread = notifications.filter((n) => !n.read).length;

  const results = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: SearchHit[] = [];
    for (const m of models) {
      if (m.name.toLowerCase().includes(q) || m.provider.toLowerCase().includes(q)) {
        out.push({ type: "Model", label: m.name, sub: m.provider, href: `/models/${m.id}` });
      }
    }
    for (const p of prompts) {
      if (p.title.toLowerCase().includes(q)) {
        out.push({ type: "Prompt", label: p.title, sub: p.category, href: `/prompts/${p.id}` });
      }
    }
    for (const b of battles) {
      if (b.promptTitle.toLowerCase().includes(q)) {
        out.push({ type: "Result", label: b.promptTitle, sub: b.promptCategory, href: `/results/${b.id}` });
      }
    }
    return out.slice(0, 8);
  }, [query, models, prompts, battles]);

  function go(href: string) {
    setQuery("");
    setSearchOpen(false);
    router.push(href);
  }

  function openBell() {
    setBellOpen((v) => {
      const next = !v;
      if (next && unread > 0) markNotificationsRead();
      return next;
    });
  }

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border-subtle bg-bg-base/85 px-5 py-3 backdrop-blur">
      <MobileNav />
      <div className="flex flex-1 items-center gap-2">
        <div className="relative w-full max-w-md">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            placeholder="Search models, prompts, results..."
            className="input pl-9 py-2"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) go(results[0].href);
              if (e.key === "Escape") setSearchOpen(false);
            }}
          />
          {searchOpen && query.trim() && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setSearchOpen(false)} />
              <div className="panel absolute left-0 right-0 z-50 mt-2 max-h-80 overflow-y-auto p-1.5">
                {results.length === 0 ? (
                  <div className="px-3 py-4 text-center text-xs text-text-muted">No matches.</div>
                ) : (
                  results.map((r, i) => (
                    <button
                      key={`${r.href}-${i}`}
                      onClick={() => go(r.href)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left hover:bg-bg-hover/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs text-text-primary">{r.label}</div>
                        <div className="truncate text-[10px] capitalize text-text-muted">{r.sub}</div>
                      </div>
                      <span className="chip text-[9px]">{r.type}</span>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <Link
        href="/settings"
        className="hidden sm:flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-3 py-1.5 text-xs"
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-violet/15 text-brand-glow">
          <Plug size={12} />
        </div>
        <div className="leading-tight">
          <div className="text-[10px] uppercase tracking-wider text-text-muted">OpenRouter</div>
          <div className={hasKey ? "text-status-success" : "text-status-warning"}>
            {hasKey ? "Connected" : "Mock mode"}
          </div>
        </div>
      </Link>

      <Link
        href="/costs"
        className="hidden sm:flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-3 py-1.5 text-xs"
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-cyan/15 text-brand-cyan">
          <Wallet size={12} />
        </div>
        <div className="leading-tight">
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Monthly Budget</div>
          <div className="text-text-primary">
            <span className="text-text-primary">{formatCurrencyCompact(monthSpend)}</span>
            <span className="text-text-muted"> / {formatCurrencyCompact(settings.monthlyBudget)}</span>
            <span className="ml-1.5 text-brand-cyan">{budgetPct}%</span>
          </div>
        </div>
      </Link>

      <div className="relative">
        <button
          onClick={openBell}
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary"
        >
          <Bell size={15} />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-status-danger px-1 text-[9px] font-semibold text-white">
              {unread}
            </span>
          )}
        </button>
        {bellOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setBellOpen(false)} />
            <div className="panel absolute right-0 z-50 mt-2 w-80 p-2">
              <div className="mb-1 flex items-center justify-between px-2 py-1">
                <span className="text-xs font-medium text-text-primary">Notifications</span>
                {notifications.length > 0 && (
                  <button onClick={clearNotifications} className="btn-ghost text-[11px]">
                    <Trash2 size={11} /> Clear
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-text-muted">No notifications yet.</div>
              ) : (
                <ul className="max-h-80 space-y-0.5 overflow-y-auto">
                  {notifications.map((n) => {
                    const body = (
                      <>
                        <div className="text-xs text-text-primary">{n.title}</div>
                        {n.body && <div className="text-[11px] text-text-muted">{n.body}</div>}
                        <div className="text-[10px] text-text-dim">{fmt.relative(n.createdAt)}</div>
                      </>
                    );
                    return (
                      <li key={n.id}>
                        {n.href ? (
                          <button
                            onClick={() => {
                              setBellOpen(false);
                              router.push(n.href!);
                            }}
                            className="block w-full rounded-lg px-3 py-2 text-left hover:bg-bg-hover/60"
                          >
                            {body}
                          </button>
                        ) : (
                          <div className="rounded-lg px-3 py-2">{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        )}
      </div>

      <Link
        href="/settings"
        className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-2 py-1.5"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-cyan text-xs font-semibold text-white">
          {displayName ? displayName.charAt(0).toUpperCase() : "?"}
        </div>
        <div className="hidden md:block leading-tight pr-1">
          <div className="text-xs font-medium text-text-primary">{displayName || "Set your name"}</div>
          <div className="text-[10px] text-text-muted">Local workspace</div>
        </div>
      </Link>
    </header>
  );
}
