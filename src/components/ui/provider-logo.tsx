import { cn } from "@/lib/utils";

const PROVIDER_THEME: Record<string, { glyph: string; bg: string; fg: string }> = {
  OpenAI:        { glyph: "◎", bg: "from-emerald-500/30 to-emerald-700/30",    fg: "text-emerald-300" },
  Anthropic:     { glyph: "✦", bg: "from-orange-500/30 to-orange-700/30",      fg: "text-orange-300" },
  Google:        { glyph: "◇", bg: "from-sky-500/30 to-sky-700/30",            fg: "text-sky-300" },
  Meta:          { glyph: "◐", bg: "from-blue-500/30 to-blue-700/30",          fg: "text-blue-300" },
  Alibaba:       { glyph: "◈", bg: "from-rose-500/30 to-rose-700/30",          fg: "text-rose-300" },
  DeepSeek:      { glyph: "▲", bg: "from-violet-500/30 to-violet-700/30",      fg: "text-violet-300" },
  Mistral:       { glyph: "▥", bg: "from-amber-500/30 to-amber-700/30",        fg: "text-amber-300" },
  Microsoft:     { glyph: "▣", bg: "from-cyan-500/30 to-cyan-700/30",          fg: "text-cyan-300" },
  NousResearch:  { glyph: "◊", bg: "from-fuchsia-500/30 to-fuchsia-700/30",    fg: "text-fuchsia-300" },
  Cohere:        { glyph: "◬", bg: "from-pink-500/30 to-pink-700/30",          fg: "text-pink-300" },
  xAI:           { glyph: "✕", bg: "from-zinc-500/30 to-zinc-700/30",          fg: "text-zinc-300" },
};

export function ProviderLogo({
  provider,
  size = 28,
  className
}: {
  provider: string;
  size?: number;
  className?: string;
}) {
  const theme = PROVIDER_THEME[provider] ?? {
    glyph: provider.slice(0, 1).toUpperCase(),
    bg: "from-brand-violet/30 to-brand-cyan/30",
    fg: "text-text-primary"
  };
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-gradient-to-br",
        theme.bg,
        theme.fg,
        className
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.55) }}
      aria-label={provider}
    >
      {theme.glyph}
    </span>
  );
}
