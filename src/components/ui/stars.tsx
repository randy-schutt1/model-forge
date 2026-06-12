import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, max = 5, size = 12 }: { value: number; max?: number; size?: number }) {
  const filled = Math.round((value / 10) * max);
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={cn(
            i < filled ? "fill-status-warning text-status-warning" : "text-bg-hover"
          )}
        />
      ))}
    </span>
  );
}
