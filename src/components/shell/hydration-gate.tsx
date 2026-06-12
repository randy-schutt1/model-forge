"use client";

import { useStore } from "@/lib/store";

// Gate content on hydration so real users never flash empty/seed state while
// localStorage is being read.
export function HydrationGate({ children }: { children: React.ReactNode }) {
  const { hydrated } = useStore();
  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="h-20 animate-pulse rounded-2xl bg-bg-elevated/50" />
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 h-64 animate-pulse rounded-2xl bg-bg-elevated/40 lg:col-span-8" />
          <div className="col-span-12 h-64 animate-pulse rounded-2xl bg-bg-elevated/40 lg:col-span-4" />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
