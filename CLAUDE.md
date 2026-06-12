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
- `src/app/` — all routes (Dashboard, Models, Prompts, Arena, Results, Leaderboard, Costs, Settings)
- `src/components/shell/` — Sidebar, Topbar, PageHeader
- `src/components/ui/` — primitives (Sparkline, Donut, Ring, Stars, Empty, IconBadge)
- `src/lib/` — types, store, battle runner, seed data, utils
- `src/components/prompts/` — Prompt editor modal

## Key decisions
- Single-user MVP — no auth.
- Mock OpenRouter responses are deterministic by category; useful for offline demo.
- All judgment + scoring persisted; **model aggregates are derived (not stored)** from saved battles via `src/lib/stats.ts` — single source of truth, no double-counting.
- Blind reveal is gated on `Submit & Reveal` in `/results/[id]`.

## Adding real OpenRouter
1. Open Settings → API & Providers.
2. Paste an `sk-or-v1-…` key. Click Test connection.
3. Run a battle from `/arena` — calls go through `src/lib/battle-runner.ts`.

## TODO when productionizing
- Move `openRouterKey` from localStorage to a secure server-side store.
- Wire Supabase tables (`models`, `prompts`, `battles`, `responses`, `settings`) and replace store with a thin Supabase client.
- Add streaming model responses.
- Auto-judge mode (secondary LLM).
