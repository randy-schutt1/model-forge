"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type SortDir = "asc" | "desc";

export interface SortState {
  key: string;
  dir: SortDir;
  toggle: (key: string) => void;
}

/**
 * Generic table sort. `accessors` maps a column key to a value getter; the hook
 * returns the sorted rows plus the active key/dir and a toggle handler.
 */
export function useSort<T>(
  rows: T[],
  accessors: Record<string, (row: T) => string | number>,
  initialKey: string,
  initialDir: SortDir = "desc"
): { sorted: T[]; key: string; dir: SortDir; toggle: (key: string) => void } {
  const [key, setKey] = useState(initialKey);
  const [dir, setDir] = useState<SortDir>(initialDir);

  const sorted = useMemo(() => {
    const acc = accessors[key];
    if (!acc) return rows;
    const out = [...rows].sort((a, b) => {
      const x = acc(a);
      const y = acc(b);
      if (typeof x === "string" && typeof y === "string") return x.localeCompare(y);
      return (x as number) - (y as number);
    });
    return dir === "desc" ? out.reverse() : out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, key, dir]);

  function toggle(k: string) {
    if (k === key) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setKey(k);
      setDir("desc");
    }
  }

  return { sorted, key, dir, toggle };
}

export function SortHeader({
  label,
  sortKey,
  sort,
  className,
  align = "left"
}: {
  label: string;
  sortKey: string;
  sort: SortState;
  className?: string;
  align?: "left" | "right";
}) {
  const active = sort.key === sortKey;
  return (
    <button
      onClick={() => sort.toggle(sortKey)}
      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
      className={cn(
        "flex items-center gap-1 text-[10px] uppercase tracking-wider transition hover:text-text-secondary",
        align === "right" && "justify-end",
        active ? "text-text-secondary" : "text-text-muted",
        className
      )}
    >
      <span>{label}</span>
      {active ? (
        sort.dir === "asc" ? <ChevronUp size={11} /> : <ChevronDown size={11} />
      ) : (
        <ChevronsUpDown size={11} className="opacity-50" />
      )}
    </button>
  );
}
