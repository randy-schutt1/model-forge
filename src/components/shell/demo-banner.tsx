"use client";

import { AlertTriangle, X } from "lucide-react";
import { useStore } from "@/lib/store";

// Persistent banner shown whenever demo data is loaded, so illustrative numbers
// are never mistaken for real evaluations.
export function DemoBanner() {
  const { demoMode, hydrated, clearDemoData } = useStore();
  if (!hydrated || !demoMode) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-b border-status-warning/30 bg-status-warning/10 px-5 py-2 text-xs text-status-warning">
      <div className="flex items-center gap-2">
        <AlertTriangle size={14} />
        <span>Demo data — numbers are illustrative, not real evaluations.</span>
      </div>
      <button
        onClick={clearDemoData}
        className="flex items-center gap-1 rounded-lg border border-status-warning/40 px-2 py-1 font-medium hover:bg-status-warning/15"
      >
        <X size={12} /> Clear demo data
      </button>
    </div>
  );
}
