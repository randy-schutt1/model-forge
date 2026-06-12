export function Empty({
  title,
  description,
  action
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-bg-card/40 p-10 text-center">
      <div className="h-10 w-10 rounded-xl bg-brand-violet/10 border border-brand-violet/30" />
      <div>
        <div className="text-sm font-semibold text-text-primary">{title}</div>
        {description && <div className="mt-1 text-xs text-text-muted">{description}</div>}
      </div>
      {action}
    </div>
  );
}
