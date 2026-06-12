import { cn } from "@/lib/utils";

export function IconBadge({
  children,
  className,
  tone = "violet"
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "violet" | "cyan" | "amber" | "green" | "rose";
}) {
  const tones: Record<string, string> = {
    violet: "bg-brand-violet/15 text-brand-glow border-brand-violet/30",
    cyan: "bg-brand-cyan/15 text-brand-cyan border-brand-cyan/30",
    amber: "bg-status-warning/15 text-status-warning border-status-warning/30",
    green: "bg-status-success/15 text-status-success border-status-success/30",
    rose: "bg-status-danger/15 text-status-danger border-status-danger/30"
  };
  return (
    <span
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-lg border",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
