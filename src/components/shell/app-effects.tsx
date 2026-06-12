"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/ui/toast";

const LANDING_ROUTES: Record<string, string> = {
  models: "/models",
  prompts: "/prompts",
  arena: "/arena"
};

// Applies global settings effects: reduced-motion, default landing page, and
// the budget-threshold notification.
export function AppEffects() {
  const { settings, hydrated, battles, notify } = useStore();
  const toast = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const redirected = useRef(false);
  const overBudgetRef = useRef(false);

  useEffect(() => {
    const handler = () => toast.push("Storage full — export and prune old battles to free space.", "error");
    window.addEventListener("mf:storage-full", handler);
    return () => window.removeEventListener("mf:storage-full", handler);
  }, [toast]);

  const budgetPct = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const monthSpend = battles
      .filter((b) => new Date(b.createdAt).getTime() >= start)
      .reduce((s, b) => s + b.totalCost, 0);
    return settings.monthlyBudget ? Math.round((monthSpend / settings.monthlyBudget) * 100) : 0;
  }, [battles, settings.monthlyBudget]);

  useEffect(() => {
    if (!hydrated) return;
    const over = budgetPct >= settings.warningThresholdPct;
    if (over && !overBudgetRef.current) {
      overBudgetRef.current = true;
      if (settings.notifications.budgetThreshold) {
        notify({
          kind: "budget",
          title: "Budget threshold reached",
          body: `${budgetPct}% of your monthly budget is used.`,
          href: "/costs"
        });
      }
    } else if (!over) {
      overBudgetRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [budgetPct, hydrated, settings.warningThresholdPct, settings.notifications.budgetThreshold]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.enableAnimations) root.removeAttribute("data-reduce-motion");
    else root.setAttribute("data-reduce-motion", "true");
  }, [settings.enableAnimations]);

  // Global keyboard shortcuts (mirrors the Settings → Shortcuts panel).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      const typing =
        !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      // Cmd/Ctrl+K is handled by the command palette.
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key.toLowerCase()) {
        case "b":
          router.push("/arena");
          break;
        case "m":
          router.push("/models");
          break;
        case "l":
          router.push("/leaderboard");
          break;
        case "n":
          try {
            sessionStorage.setItem("mf_new_prompt", "1");
          } catch {
            /* ignore */
          }
          router.push("/prompts");
          break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  // One-time redirect to the configured landing page on first load.
  useEffect(() => {
    if (!hydrated || redirected.current) return;
    redirected.current = true;
    if (pathname === "/" && settings.defaultLandingPage !== "dashboard") {
      const target = LANDING_ROUTES[settings.defaultLandingPage];
      if (target) router.replace(target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  return null;
}
