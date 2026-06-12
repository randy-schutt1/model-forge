# Model Forge

Private AI model evaluation bench. Compare OpenRouter models with reusable prompts, run **blind battles**, score outputs against custom rubrics, and govern your AI stack by quality, speed, and cost.

> Folder is `apps/Model Bench`; the app and repo are **Model Forge** (`model-forge`). Port **3019**.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3019
# or
./start.sh         # used by the Forge Portal launcher
```

Verification:

```bash
npm run typecheck
npm run build
npm run test       # vitest
```

## How it works

- **Local-first.** All state lives in `localStorage` (`model-forge-state-v2`), versioned and migrated (`src/lib/migrate.ts`). Export/Import JSON from **Settings → Privacy & Data**.
- **Empty by default.** A fresh install shows onboarding. Either **Connect OpenRouter** and sync the live catalog, or **Load demo data** (clearly labeled, one-click clear).
- **Live model catalog.** **Models → Refresh Models** pulls the real OpenRouter catalog (`src/lib/openrouter.ts`), mapping per-token pricing to per-MTok and preserving your favorites/notes/tags/status on re-sync.
- **Blind battles.** Pick a prompt + 2 models, run, and score each response across the rubric's dimensions. Model identities stay hidden until you submit your judgment.

### Derived stats — the single source of truth

Model and prompt aggregates (battles, win/tie/loss, avg score, Elo, spend, best category, score/latency history) are **never stored**. They are derived on demand from the saved-battle log in [`src/lib/stats.ts`](src/lib/stats.ts) and [`src/lib/elo.ts`](src/lib/elo.ts). This is what makes re-saving a battle idempotent — it can never double-count — and makes every chart real rather than fabricated.

### Real costs

When an OpenRouter key is configured, the runner requests usage accounting and stores the **API-reported cost** (`costSource: "api"`); otherwise it falls back to the local pricing table and marks the value `est.` in the UI.

### API key security

Requests go through a same-origin proxy at [`src/app/api/openrouter/route.ts`](src/app/api/openrouter/route.ts):

- Set `OPENROUTER_API_KEY` in `.env.local` → the key stays server-side (recommended; the Settings panel shows "Server key active").
- Otherwise the browser-stored key is forwarded through the proxy (zero-config fallback).

## Project layout

| Path | Purpose |
|---|---|
| `src/app/` | Routes: Dashboard, Models, Prompts, Arena, Results, Leaderboard, Costs, Settings, `api/openrouter` |
| `src/lib/stats.ts` / `elo.ts` | Derived aggregates + Elo (pure, unit-tested) |
| `src/lib/store.tsx` | localStorage-backed store + derived-stats / format hooks |
| `src/lib/migrate.ts` | Versioned persistence + v1→v2 migration |
| `src/lib/openrouter.ts` | Catalog fetch / map / merge |
| `src/lib/battle-runner.ts` | Runs battles (timeout, retry, usage cost) |
| `src/lib/rubric.ts` / `constants.ts` | Rubric weighting + shared constants/rubrics |
| `src/components/shell/` | Sidebar, Topbar, mobile nav, command palette, effects |
| `src/components/ui/` | Primitives, sortable headers, toasts |

## Tests

`vitest` covers the data layer: `stats`, `elo`, `migrate`, `openrouter`, and `battle-runner` (timeout/failed/cost preference/label shuffle). Run with `npm run test`.

## Keyboard shortcuts

`⌘K` command palette · `b` Arena · `m` Models · `l` Leaderboard · `n` New prompt.

## Productionizing (next)

- Move to Supabase tables (`models`, `prompts`, `battles`, `responses`, `settings`) behind the existing store interface.
- Streaming token-by-token rendering.
- Auto-judge mode (a secondary LLM pre-scores responses); repeat-runs with variance; champion-mode brackets; `{{variable}}` prompt templating — all deferred from this upgrade.
