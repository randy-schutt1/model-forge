"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Sparkles, Plug, Wallet } from "lucide-react";
import { cn, formatCurrencyCompact } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { NAV } from "@/components/shell/nav-items";

export function MobileNav() {
  const pathname = usePathname();
  const { settings, battles } = useStore();
  const [open, setOpen] = useState(false);

  // Close the drawer on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const hasKey = Boolean(settings.openRouterKey || settings.openRouterKeyMasked);
  const start = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const monthSpend = battles
    .filter((b) => new Date(b.createdAt).getTime() >= start)
    .reduce((s, b) => s + b.totalCost, 0);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-text-secondary md:hidden"
        aria-label="Open menu"
      >
        <Menu size={16} />
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] md:hidden">
          <div className="absolute inset-0 bg-bg-base/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-[260px] flex-col border-r border-border-subtle bg-bg-surface">
            <div className="flex items-center justify-between px-5 py-5">
              <Link href="/" className="flex items-center gap-2">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-violet-cyan shadow-glow-violet">
                  <Sparkles size={16} className="text-white" />
                </div>
                <div className="text-sm font-semibold text-text-primary">Model Forge</div>
              </Link>
              <button onClick={() => setOpen(false)} className="btn-ghost p-1" aria-label="Close menu">
                <X size={16} />
              </button>
            </div>

            <nav className="flex-1 px-3">
              {NAV.map(({ href, label, icon: Icon }) => {
                const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "my-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                      active ? "bg-brand-violet/10 text-text-primary" : "text-text-secondary hover:bg-bg-hover/60"
                    )}
                  >
                    <Icon size={16} className={active ? "text-brand-glow" : ""} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="space-y-2 border-t border-border-subtle p-4 text-xs">
              <div className="flex items-center gap-2">
                <Plug size={12} className="text-brand-glow" />
                <span className="text-text-muted">OpenRouter:</span>
                <span className={hasKey ? "text-status-success" : "text-status-warning"}>
                  {hasKey ? "Connected" : "Mock mode"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Wallet size={12} className="text-brand-cyan" />
                <span className="text-text-muted">Budget:</span>
                <span className="text-text-primary">
                  {formatCurrencyCompact(monthSpend)} / {formatCurrencyCompact(settings.monthlyBudget)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
