"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  ScrollText,
  Swords,
  ListChecks,
  Trophy,
  Wallet,
  Settings,
  Sparkles
} from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Sparkline } from "@/components/ui/sparkline";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/models", label: "Models", icon: Layers },
  { href: "/prompts", label: "Prompts", icon: ScrollText },
  { href: "/arena", label: "Battle Arena", icon: Swords },
  { href: "/results", label: "Results", icon: ListChecks },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/costs", label: "Costs", icon: Wallet },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar() {
  const pathname = usePathname();
  const { battles } = useStore();

  // Real battles-per-day over the last 12 days + trend (last 6d vs prior 6d).
  const activity = useMemo(() => {
    const dayMs = 86400_000;
    const startDay = new Date().setHours(0, 0, 0, 0) - 11 * dayMs;
    const buckets = new Array(12).fill(0);
    for (const b of battles) {
      const idx = Math.floor((new Date(b.createdAt).getTime() - startDay) / dayMs);
      if (idx >= 0 && idx < 12) buckets[idx] += 1;
    }
    const prior = buckets.slice(0, 6).reduce((s, v) => s + v, 0);
    const latest = buckets.slice(6).reduce((s, v) => s + v, 0);
    const trendPct = prior > 0 ? Math.round(((latest - prior) / prior) * 100) : latest > 0 ? 100 : 0;
    return { buckets, trendPct, hasData: buckets.some((v) => v > 0) };
  }, [battles]);

  return (
    <aside className="hidden md:flex w-[220px] flex-col bg-bg-surface/80 border-r border-border-subtle">
      <Link href="/" className="flex items-center gap-2 px-5 py-5">
        <div className="relative grid h-8 w-8 place-items-center rounded-lg bg-violet-cyan shadow-glow-violet">
          <Sparkles size={16} className="text-white" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-text-primary">Model Forge</div>
          <div className="text-[10px] uppercase tracking-widest text-text-muted">private bench</div>
        </div>
      </Link>

      <nav className="mt-2 flex-1 px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group relative my-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                active
                  ? "bg-brand-violet/10 text-text-primary"
                  : "text-text-secondary hover:bg-bg-hover/60 hover:text-text-primary"
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-violet shadow-glow-violet" />
              )}
              <Icon size={16} className={active ? "text-brand-glow" : ""} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {activity.hasData && (
        <div className="m-3 rounded-xl border border-border-subtle bg-bg-base/60 p-3">
          <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-wider text-text-muted">
            <span>Activity</span>
            <span className={activity.trendPct >= 0 ? "text-status-success" : "text-status-danger"}>
              {activity.trendPct >= 0 ? "+" : ""}{activity.trendPct}%
            </span>
          </div>
          <Sparkline
            data={activity.buckets}
            width={180}
            height={36}
            color="#7c6cff"
            fill="#7c6cff"
          />
        </div>
      )}
    </aside>
  );
}
