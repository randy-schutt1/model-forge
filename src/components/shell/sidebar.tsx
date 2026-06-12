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
import { cn } from "@/lib/utils";
import { Sparkline } from "@/components/ui/sparkline";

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

      <div className="m-3 rounded-xl border border-border-subtle bg-bg-base/60 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-wider text-text-muted">
          <span>Activity</span>
          <span className="text-status-success">+12%</span>
        </div>
        <Sparkline
          data={[3, 5, 4, 7, 6, 9, 8, 12, 10, 14, 13, 16]}
          width={180}
          height={36}
          color="#7c6cff"
          fill="#7c6cff"
        />
      </div>
    </aside>
  );
}
