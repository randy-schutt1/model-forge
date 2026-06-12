import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  greeting?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  decorate?: boolean;
  className?: string;
}

export function PageHeader({
  greeting,
  title,
  description,
  actions,
  decorate = true,
  className
}: Props) {
  return (
    <div className={cn("flex flex-col gap-1.5 md:flex-row md:items-end md:justify-between", className)}>
      <div>
        {greeting && (
          <div className="text-xs text-text-muted">{greeting}</div>
        )}
        <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight text-text-primary md:text-4xl">
          {title}
          {decorate && (
            <Sparkles size={18} className="text-brand-glow opacity-70" />
          )}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-text-muted">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
