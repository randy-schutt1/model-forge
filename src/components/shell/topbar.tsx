"use client";

import { Bell, Search, Plug, Wallet } from "lucide-react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { formatCurrencyCompact } from "@/lib/utils";
import { useMemo } from "react";

export function Topbar() {
  const { settings, battles } = useStore();
  const hasKey = Boolean(settings.openRouterKey || settings.openRouterKeyMasked);
  const displayName = settings.profile?.displayName?.trim() ?? "";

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

  return (
    <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-border-subtle bg-bg-base/85 px-5 py-3 backdrop-blur">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative w-full max-w-md">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            placeholder="Search models, prompts, results..."
            className="input pl-9 py-2"
          />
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

      <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary">
        <Bell size={15} />
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-status-danger" />
      </button>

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
