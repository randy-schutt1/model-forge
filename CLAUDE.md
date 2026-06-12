# Model Forge — Project Notes

Private AI model evaluation platform. Compare models, run blind battles, score outputs, track cost.

## Stack
- Next.js 14.2.18 App Router (`src/app/`) — pinned; Next 15/16 upgrade deferred (see ENTERPRISE_UPGRADE_SPEC.md §8)
- React + TypeScript
- Tailwind (config in `tailwind.config.ts`, tokens in `src/app/globals.css`)
- lucide-react icons
- localStorage for persistence (`src/lib/store.tsx`)
- Optional: OpenRouter for real model calls; falls back to mock in `src/lib/battle-runner.ts`
- Optional: Supabase env vars in `.env.example` — schema not yet defined, persistence is browser-only by default.

## Running
- `./start.sh` (Forge Portal launcher invokes this; port `3019`)
- `npm run dev` for local
- `npm run typecheck` / `npm run build`

## Notable directories
- `src/app/` — all routes (Dashboard, Models, Prompts, Arena, Results, Leaderboard, Costs, Settings) + `api/openrouter` proxy route
- `src/components/shell/` — Sidebar, Topbar, PageHeader, MobileNav, CommandPalette, AppEffects, DemoBanner, HydrationGate
- `src/components/ui/` — primitives (Sparkline, Donut, Ring, Stars, Empty, IconBadge), `sortable` (useSort + SortHeader), `toast`
- `src/components/models/` — Model editor modal; `src/components/prompts/` — Prompt editor modal
- `src/lib/` — `types`, `store`, `migrate` (v1→v2), `stats` (derived model aggregates), `elo`, `rubric`, `openrouter` (catalog sync), `battle-runner`, `palette`, `constants`, `seed-data`, `utils`

## Tests
- `npm run test` (vitest). Data-layer coverage: `stats`, `elo`, `migrate`, `openrouter`, `battle-runner`.

## Key decisions
- Single-user MVP — no auth.
- **Empty by default**; demo data is explicit/opt-in (`demoMode` + banner). No fabricated numbers anywhere — every chart derives from real saved battles.
- Mock OpenRouter responses are deterministic by category; useful for offline demo.
- All judgment + scoring persisted; **model/prompt aggregates are derived (not stored)** from saved battles via `src/lib/stats.ts` — single source of truth, no double-counting.
- Blind reveal is gated on `Submit & Reveal` in `/results/[id]`; the reveal toggle is locked until submit.
- Model catalog is **synced live from OpenRouter** (`Refresh Models`), not hardcoded.
- API calls route through `/api/openrouter` (server key preferred, client key forwarded as fallback).

## Adding real OpenRouter
1. Open Settings → API & Providers.
2. Paste an `sk-or-v1-…` key. Click Test connection.
3. Run a battle from `/arena` — calls go through `src/lib/battle-runner.ts`.

## Deferred (MVP+ — recommended in the spec, not yet built)
- Auto-judge mode (secondary LLM pre-scores responses).
- Repeat runs (N per model) exposing variance.
- Champion mode (bracket of sequential duels).
- Prompt variables (`{{var}}` templating).
- Supabase tables (`models`, `prompts`, `battles`, `responses`, `settings`) behind the existing store interface; streaming responses.
- In-app confirm dialog replacing the remaining `window.confirm` calls.
