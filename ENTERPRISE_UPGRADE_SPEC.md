# Model Forge — Enterprise Upgrade SPEC

**Audience:** Implementation agent (Opus). Execute top-to-bottom by phase. Each item has file references and acceptance criteria.
**Date:** 2026-06-12
**Source review:** Full read of `src/` (all 10 routes, store, battle-runner, seed data, shell + UI components), `Design/*.png` mockups, `Model_forge_FUNCTIONAL_REQUIREMENTS.md`, `Model_Bench_UAT_TEST_PLAN.md`, and a production build run.

---

## 0. Current State Summary (for context — do not skip)

Model Forge is a Next.js **14.2.18** (App Router) client-only app. All state lives in a single React context (`src/lib/store.tsx`) persisted to `localStorage` under key `model-forge-state-v1`, seeded from `src/lib/seed-data.ts` (12 fabricated models, 8 prompts, 5 fabricated battles). Battles run client-side in `src/lib/battle-runner.ts` — real OpenRouter calls if a key is set in Settings, otherwise canned mock responses per category.

**What's genuinely good:** the visual design closely matches the `Design/` mockups (dark violet/cyan, panel system, chips, donuts); Prompt CRUD is complete; the blind-evaluation scoring flow exists end-to-end; filters exist on Models/Prompts/Results; TypeScript is clean (`npm run typecheck` passes).

**What's broken:** the production build fails; battle saves double-count model stats; the leaderboard "Best Value" sort formula is mathematically wrong; nearly every chart renders fabricated data; ~10 buttons are dead; many Settings fields are stored but have zero effect; no git repo; no Forge Portal wiring; no tests.

### Verification commands

```bash
npm run typecheck   # currently passes — keep it passing
npm run build       # currently FAILS — must pass after Phase 1
npm run dev         # port 3019
```

---

## 1. Goals & Non-Goals

**Goals**
1. Production build passes; data aggregation is correct (single source of truth, no double counting).
2. **No fabricated data anywhere.** Every number, chart, and sparkline derives from actual stored battles/models, or the element is removed. Seed data becomes an explicit, labeled, opt-in "Demo data" mode.
3. Model catalog is **synced live from OpenRouter** (`GET /api/v1/models`) rather than hardcoded.
4. Every visible button/control works or is removed. Full CRUD + sort + filter on Models, Prompts, Results.
5. Settings that exist take effect. Settings that can't take effect in MVP are removed.
6. Enterprise hardening: server-side API key handling, error surfacing (toasts), loading/empty states, export/import, accessibility, mobile nav, unit tests on the data layer.
7. Workspace compliance: git repo + remote, Forge Portal wiring (per `~/projects/CLAUDE.md` mandatory wiring contract).

**Non-Goals (MVP+1, do not build now)**
- Multi-user / auth / team workspaces (Settings explicitly says single-user MVP).
- Supabase as the primary store (keep local-first; see §8.2 for the export/import bridge instead). Wire Supabase only if Phase 6 time allows.
- Streaming token-by-token rendering (stub the architecture, don't build the UI).

---

## 2. PHASE 1 — Critical Bugs (P0, do these first)

### 2.1 Build failure: `useSearchParams` without Suspense — `src/app/arena/page.tsx`

`npm run build` fails: `useSearchParams() should be wrapped in a suspense boundary at page "/arena"`. The page calls `useSearchParams()` at line 36-40.

**Fix:** Split the page: default export renders `<Suspense fallback={<ArenaSkeleton/>}><ArenaContent/></Suspense>`; move the existing body into `ArenaContent`. Same audit for `src/app/results/[id]/page.tsx` (also uses `useSearchParams`; it survives today only because dynamic routes aren't statically prerendered — wrap it anyway for safety).

**Accept:** `npm run build` exits 0 with `/arena` listed in build output.

### 2.2 Stat double-counting in `saveBattle` — `src/lib/store.tsx:152-211`

`saveBattle` unconditionally increments model aggregates (`battlesCount`, `wins/ties/losses`, `avgScore`, `avgLatencyMs`, `totalSpend`, `lastTestedAt`) and prompt `battlesCount`/`lastUsedAt` **every time it is called**. The actual flow calls it at least twice per battle:

1. `arena/page.tsx:144` — `saveBattle(battle)` right after `runBattle` (status `"evaluating"`, all scores 0) → aggregates polluted with zero scores.
2. `results/[id]/page.tsx:120-130` `submit()` — `saveBattle(next)` (status `"saved"`) → everything counted **again**.
3. Clicking the "Save" button after reveal (`results/[id]/page.tsx:167`) calls `submit()` again → counted a **third** time, and so on per click.

**Fix (required design):** Stop maintaining incremental aggregates entirely. Aggregates must be **derived, not stored**:
- Remove `battlesCount, wins, ties, losses, avgScore, avgLatencyMs, totalSpend, lastTestedAt, bestCategory` from the persisted `Model` type (or keep them but mark deprecated and stop writing them).
- Add a memoized selector, e.g. `useModelStats(modelId)` / `computeModelStats(models, battles)` in `src/lib/stats.ts`, that derives all of the above **only from battles with `status === "saved"`**. `bestCategory` = category with highest mean overall score (min 2 battles). Win = battle judgment `winner` with this model's response as winner; `all_good` counts as win for all participants; `tie` counts tied responses; loss = participated, judged, not winner/tie.
- `saveBattle` becomes a pure upsert of the battle record. `addBattle`/`updateBattle` semantics: store the battle; nothing else.
- Update every consumer (Dashboard, Models, Model detail, Leaderboard, Costs, Topbar) to use derived stats. This single change fixes the leaderboard, costs, win rates, and dashboard simultaneously and makes stats correct retroactively.
- Migration: bump LS key to `model-forge-state-v2` with a migration function that drops the stored aggregate fields (see §8.1).

**Accept:** Run a battle, score it, submit, click Save twice more → model battle count increases by exactly 1; avg score equals the scores entered; unit test covers this (§9).

### 2.3 Leaderboard "Best Value" sort is wrong — `src/app/leaderboard/page.tsx:52-55`

```ts
.sort((a, b) => b.avgScore / a.totalSpend - a.avgScore / b.totalSpend);
```
Mixes `a` and `b` across numerator/denominator. **Fix:** value metric = `avgScore / avgCostPerBattle` (derived stats), sort `valueB - valueA`. Display the value metric in the row when this tab is active.

### 2.4 Blind-mode integrity leak — `src/app/results/[id]/page.tsx:413-419`

The "Battle configuration" panel has a `Revealed/Blind` toggle that flips `revealed` freely, exposing model identities **before** judgment is submitted. This violates FR ("app reveals model identities only after evaluation submission") and the core product premise.

**Fix:** While `working.status === "evaluating"` and `working.blindMode`, the toggle must not allow revealing (render it as a static "Blind" badge). After save, allow toggling freely. Also: `winnerResp` fallback at line 141-143 defaults to the top-scored response before any judgment — show "—" until a judgment exists instead.

### 2.5 Category leaderboard tabs display the wrong score — `src/app/leaderboard/page.tsx:62-79, 248+`

Category tabs compute `_catScore`/`_catBattles` but `Row` renders overall `m.avgScore`, overall stars, overall battle count. Users see identical numbers on every tab.

**Fix:** Pass the per-category score/battle-count into `Row` and display those when a category tab is active; hide models with 0 category battles (currently they rank with score 0 mixed in).

### 2.6 Settings "Save Changes" is fake — `src/app/settings/page.tsx:99-101`

Header button only sets `savedAt` (shows "Settings saved" forever after one click). Settings actually auto-persist on change. **Fix:** Remove the button; replace with a transient "All changes saved automatically" indicator (or a real toast on each change). Remove the `savedAt` panel hack.

---

## 3. PHASE 2 — True Data, No Fabrication (P0/P1)

The user's hard requirement: *"ensure that it's not mock data but true data."* Inventory of every fabricated element and what replaces it:

### 3.1 Fabricated sparklines/charts (remove or derive)

| Location | Today | Required |
|---|---|---|
| `src/lib/utils.ts:69-84` `seededSeries` | Deterministic fake series used everywhere | **Delete the function** after all callers are fixed |
| Dashboard top-performance rows (`page.tsx:212-217`) | `seededSeries` | Sparkline of that model's last 10 saved-battle overall scores (derived); hide sparkline if < 2 points |
| Dashboard recent-evals sparkline (`page.tsx:284-289`) | `seededSeries` | Per-response overall scores of that battle (one point per model), or remove the column |
| Dashboard "30-day trend" bars (`page.tsx:331-348`) | `Math.sin` bars + hardcoded **"+14%"** | Real daily spend buckets from battles (like Costs page `spendOverTime`); compute trend % = (last 15d vs prior 15d); hide if no data |
| Dashboard top-5 sparkline (`page.tsx:413-418`) | `seededSeries` | Model score history (same selector as above) |
| Models table row sparkline (`models/page.tsx:446-451`) | `seededSeries` | Score history or remove |
| Model detail hero chart (`models/[id]/page.tsx:109-117`) | `seededSeries(30)` | Score-over-time line from this model's saved battles; Empty state if none |
| Leaderboard speed sparkline (`leaderboard/page.tsx:288-293`) | `seededSeries` | Latency history (per-battle `latencyMs`) or plain latency text |
| Sidebar "Activity +12%" (`sidebar.tsx:71-83`) | Hardcoded array + fake +12% | Battles-per-day last 12 days from store, real trend %; hide panel when empty |
| Dashboard "Win margin" bar (`page.tsx:275-283`) | Winner overall × 10 (mislabeled) | True margin: winner overall − runner-up overall, scaled; label it |

### 3.2 Hardcoded identity strings

- `PageHeader greeting`: "Welcome back, Abdar" (dashboard, models, prompts) vs "Welcome back, Alex" (arena) — inconsistent and fake.
- Topbar avatar "Alex Lawson / Owner" (`topbar.tsx:81-87`).
- Settings account panel `abdar.larsson@modelforge.io`, "Member since May 2026", "Last activity: Just now" (`settings/page.tsx:413-433`).

**Fix:** Add `profile: { displayName: string }` to Settings (default `"there"` → greeting "Welcome back"); editable in Settings → General. Topbar shows initial + displayName. Replace the fake account panel with real values: storage used (computed from LS payload size), data counts (models/prompts/battles), app version from `package.json`. Delete "Member since/Last activity" or derive from earliest battle date.

### 3.3 Seed data → explicit Demo Mode

- On first load with no persisted state, show an **onboarding empty state** (Dashboard hero adapts: "Connect OpenRouter → Sync models → Run your first battle", with a secondary button **"Load demo data"**).
- Demo data loads the current seeds but sets a global `demoMode: true` flag; show a persistent amber banner "Demo data — numbers are illustrative" with a one-click "Clear demo data".
- Seed battles' placeholder contents (`"...Claude critique..."`) stay demo-only.
- Store hydration: use the existing-but-unused `hydrated` flag to gate page rendering (skeletons until hydrated) so real users never flash seed data. (`store.tsx:58, 78` — currently exposed but no consumer.)

### 3.4 Live model catalog from OpenRouter

The model library must be real. OpenRouter's `GET https://openrouter.ai/api/v1/models` is public (no key required) and returns id, name, description, context_length, pricing (per-token), modalities.

- Implement **"Refresh Models"** (`models/page.tsx:122-124`, currently dead) → fetch catalog, upsert into store: new models added as `decisionStatus: "unreviewed"`, existing models update pricing/context/description but **preserve user fields** (favorite, status, notes, tags, capabilities overrides).
- Map pricing: OpenRouter prices are per-token strings → multiply by 1e6 into `inputPricePerMTok`/`outputPricePerMTok`. `free` = both prices 0. Derive capabilities from `architecture.modality` + heuristics; leave user-editable.
- Store `lastSyncedAt`; show "Synced 2h ago · 342 models" near the button. Show a "New since last sync" chip filter.
- Because the catalog is large (300+), add pagination or virtualization to the models table (50/page is fine) and a "hide unreviewed" quick filter.
- This call goes through the server proxy (§8.3) when a key exists, direct otherwise.

### 3.5 Real usage costs

`battle-runner.ts:114-116` computes cost from the local pricing table. OpenRouter returns actual `usage` (and supports `usage: { include: true }` for cost in credits). **Fix:** request usage accounting and prefer the API-reported cost/tokens; fall back to computed. Store both (`cost`, `costSource: "api" | "estimated"`); show an "est." marker in UI when estimated (incl. all mock-mode costs).

---

## 4. PHASE 3 — Dead Controls: wire or remove (P1)

Every control below currently does nothing. Decision is specified — no judgment calls needed:

| Control | Location | Action |
|---|---|---|
| "Refresh Models" | `models/page.tsx:122` | **Wire** → §3.4 catalog sync |
| "Load Saved Setup" | `arena/page.tsx:168-170` | **Wire** → Saved Setups feature (§6.3). If cut for time: remove button |
| "Report Range" | `costs/page.tsx:105` | **Wire** → date-range picker (7/30/90d/custom) that scopes the whole Costs page; rename "Date range" |
| "Export data" | `settings/page.tsx:364-366` | **Wire** → JSON export (§8.2) |
| Topbar search input | `topbar.tsx:28-37` | **Wire** → ⌘K command palette (§6.5). Until then it must at least navigate: fuzzy match over models/prompts/battles in a dropdown |
| Notification bell + red dot | `topbar.tsx:72-75` | **Wire** → real notification list (battle saved, budget threshold crossed, sync found N new models) persisted in store; remove hardcoded dot, show count badge only when unread > 0 |
| Leaderboard pagination `‹ 1 ›` | `leaderboard/page.tsx:159-166` | **Wire** real pagination (15/page) or remove the footer if list fits |
| Settings notification toggles | `settings/page.tsx:328-333` | They mutate local component state only (`Toggle` internal). **Wire** to new `settings.notifications.{battleCompleted,budgetThreshold,newModels,weeklyDigest}`; weekly digest: remove (no email infra) |
| Keyboard shortcuts panel | `settings/page.tsx:436-444` | **Wire** the listed keys (§6.5) — ⌘K palette, `n` new prompt, `b` arena, `m` models, `l` leaderboard — or delete the panel |
| "Compare Selected" with <2 | `models/page.tsx:125-134` | Currently still navigates at 60% opacity. Make it a real disabled state (`pointer-events-none`, `aria-disabled`) |
| Models page header `ListChecks` unused import etc. | several files | Clean all unused imports (`Plus` in arena, `ListChecks` in results, etc.); add `npm run lint` to verify |

---

## 5. PHASE 4 — Settings must take effect (P1)

Stored in `Settings` but currently inert. For each: implement or delete (specified):

| Setting | Action |
|---|---|
| `theme` ("dark/light/system") | **Implement.** `globals.css` currently has dark tokens on `:root` + `html.dark` hardcoded in `layout.tsx:19`. Define light-theme token overrides, toggle class on `<html>` via a small client effect, respect `system` via `prefers-color-scheme`. If light design tokens are out of scope, remove the setting and ship dark-only — do not show a control that does nothing |
| `defaultLandingPage` | **Implement** via client redirect on `/` when set ≠ dashboard |
| `language` | **Remove** (no i18n infra; a fake dropdown is worse than none) |
| `timezone`, `dateFormat`, `timeFormat` | **Implement** in `utils.ts` formatters (`formatDate`/`formatRelative` accept settings; thread via a small `useFormat()` hook) — or remove. Prefer implement: it's ~30 lines |
| `defaultBattleMode` ("single/duel/champion") | **Remove** until champion mode exists (§6.4); replace with `defaultBlindMode: boolean` which arena actually reads |
| `defaultRubric` | Arena reads it into local state but rubric is never applied — scoring always uses the same 5 dims. **Implement** rubric definitions (§6.2) or remove the selects in both Settings and Arena |
| `defaultResponseFormat` ("side/stack") | **Implement**: results detail gets a side-by-side vs stacked layout toggle defaulting from this |
| `autoSave` | **Remove** (everything always saves; a no-op toggle is misleading) |
| `hardStop` | **Implement**: when monthly spend ≥ budget and hardStop on, Run Battle is blocked with an explanatory message |
| `expensiveTestThreshold` | Partially works (warning bar). Add a **confirm dialog** before running when estimate exceeds it |
| `showCostEstimates` | **Implement**: hides cost-estimate panels in arena |
| `confirmBeforeDeleting` | Works for prompts. Extend to battle deletion (new, §6.1) and key removal |
| `enableAnimations` | **Implement** trivially: `html[data-reduce-motion]` + CSS, also respect `prefers-reduced-motion` — or remove |

---

## 6. PHASE 5 — CRUD / Sort / Filter completeness + features (P1/P2)

### 6.1 CRUD gaps

- **Models:** Add `Add custom model` (modal: name, provider, modelId, pricing, context, capabilities) — needed for models not on OpenRouter or private endpoints. Add `Edit` for pricing/name/description (detail page currently only edits tags/caps/notes/status). Add `Archive` quick action in the table row (status already supports it). **Delete** allowed only for custom (user-created) models; synced models archive instead.
- **Battles/Results:** Add `Delete battle` (results table row + detail page, honoring `confirmBeforeDeleting`). Derived stats auto-correct (§2.2 makes this free). Add `Duplicate as new run` = jump to arena with same prompt + models prefilled (re-run already exists via `/arena?prompt=`, but must also carry `&models=`; fix `Re-run Battle` link at `results/[id]/page.tsx:158` which currently drops models and produces `prompt=undefined` for ad-hoc battles — guard it).
- **Prompts:** complete ✓ (create/edit/duplicate/archive/delete). Add only: bulk select → archive/delete.

### 6.2 Sorting (all tables)

Implement a reusable `useSort` + clickable header component (asc/desc arrows, aria-sort):
- **Models table:** name, provider, context, input price, output price, avg score, battles, status. Default: avg score desc.
- **Results table:** date (default desc), cost, models count, prompt title.
- **Costs top-spend table:** total, battles, avg/test.
- **Leaderboard:** rank locked per tab, but allow win-rate / battles / cost columns to re-sort.

### 6.3 Filters to add

- **Results:** filter by model (multiselect), by status (`evaluating` = unsaved drafts — currently invisible if user navigates away mid-eval; add a "Pending evaluation" chip filter and a dashboard nudge for battles stuck in `evaluating`), date range.
- **Models:** capability multiselect, favorites-only toggle, "new since sync".
- **Saved setups (Arena):** persist `{name, promptId, modelIds, blindMode, rubric, useCase}` list in store; "Load Saved Setup" opens a popover of setups; "Save current setup" button next to it.

### 6.4 Feature additions (recommended, build in this order)

1. **Elo / Bradley-Terry rating** computed from saved pairwise outcomes; show on leaderboard next to avg score. Win rate alone is misleading across uneven matchups. Keep math in `src/lib/elo.ts`, pure + unit tested.
2. **Auto-judge mode** (CLAUDE.md TODO): optional second pass where a judge model (user-selected, e.g. a frontier model) scores each response against the prompt's `evaluationCriteria` using the rubric, producing pre-filled scores the human can adjust before submitting. Clearly labeled "AI pre-scored". Runs through the same battle-runner path.
3. **Custom rubrics:** rubric definitions `{id, name, dims: {key, label, weight}[]}` in store; seed with the 4 existing names. Arena's selection is stored on the battle; results scoring UI renders that battle's rubric dims; overall = weighted mean. (Resolves §5 `defaultRubric`.)
4. **Repeat runs:** "Runs per model: 1–5" in arena settings; responses grouped per model with score = mean; exposes variance (an evaluation-platform table-stake).
5. **Champion mode** (bracket of sequential duels) — only after 1–4; the Settings enum references it but nothing implements it.
6. **Prompt variables:** `{{variable}}` placeholders in prompt body; arena prompts for values before run; stored on the battle.

### 6.5 Command palette + shortcuts

⌘K opens a palette (search models/prompts/results + actions "New prompt", "Run battle", nav). Implement the Settings shortcut list (§4). No new dependency needed, or use `cmdk` if preferred — document the choice.

---

## 7. PHASE 6 — Enterprise hardening (P1)

### 7.1 Error handling & feedback

- Add a toast system (single small component + store slice; no heavy dependency). Surface: battle run failures (currently `console.error` only — `arena/page.tsx:146-149`), per-model response failures (status `failed` exists but nothing notifies), key test results, sync results, export/import results.
- Battle-runner: add **per-model timeout** (60s default, AbortController) → status `"timeout"` (the type exists at `types.ts:77` but is never set); one retry on 429/5xx with backoff; partial battles still proceed to evaluation with failed cards clearly marked and excluded from winner-pick.
- A battle where **all** responses fail must not navigate to scoring; show error state with retry.

### 7.2 Data layer

- **Versioned persistence:** `model-forge-state-v2` + `migrate(v1→v2)` (drop stored aggregates, add new settings fields with defaults). Never lose user data on upgrade.
- **Export/Import:** Settings → Privacy: "Export JSON" (full state, versioned envelope `{version, exportedAt, state}`) and "Import JSON" (validate version, confirm overwrite). This is the credible backup story while staying local-first.
- Handle localStorage quota errors: catch, toast "Storage full — export and prune old battles", don't silently drop writes (currently swallowed at `store.tsx:84-88`).
- Trim battle response content? **No** — keep full content; it's the evidence. But cap stored content at 200KB/response with truncation marker.

### 7.3 API key security (per CLAUDE.md TODO)

Current: key in plaintext localStorage, sent from the browser. Acceptable for local single-user, but improve within the local-first constraint:
- Add `src/app/api/openrouter/route.ts` (POST proxy for chat completions + GET for models). The server reads `OPENROUTER_API_KEY` from `.env.local` when present; otherwise it accepts the request and uses the key forwarded from the client store (explicit fallback for zero-config users).
- Settings → API panel: detect server-side key (proxy returns a flag) and show "Server key active (recommended)" vs the existing browser-stored flow with a visible caveat.
- Battle-runner calls the proxy, never OpenRouter directly, when running in the app (keeps referer headers, centralizes timeout/retry, and removes the key from client requests when env-configured).

### 7.4 Accessibility & UX correctness

- Prompt editor modal (`prompt-editor.tsx`): focus trap, `Escape` to close, backdrop click to close, `role="dialog" aria-modal`, scrollable body (`max-h-[85vh] overflow-y-auto`) — long forms currently overflow small screens.
- All icon-only buttons get `aria-label` (row actions in prompts table, favorite toggles, bell).
- Score sliders: `aria-label` per dimension; selects get associated labels (several use bare `<select>`).
- `confirm()` calls (prompts delete, settings reset/key removal) → replace with an in-app confirm dialog component (consistent styling, works in all embeds).
- **Mobile:** sidebar is `hidden md:flex` with no alternative — app is unusable on phones. Add a hamburger + slide-over sidebar; topbar collapses budget/connection pills into the menu.
- Clamp dashboard `budgetPct` (`page.tsx:68-70`) to 100 for the ring like the other pages; show ">100%" textually when over.
- `formatRelative` (`utils.ts:28-39`): guard future dates (returns "just now" for anything ≤0 — fine — but document it) and use the settings-aware formatter (§5).

### 7.5 Performance

- `updateModel` on every notes keystroke re-serializes the whole state to LS (`store.tsx`, notes textarea in `models/[id]/page.tsx:183-188`). Debounce LS writes (300ms) in the persist effect.
- Models table with a synced 300+ catalog needs pagination (§3.4).

### 7.6 Code organization

- Extract repeated local components (`StatCard`/`SummaryStat`/`SmallStat`, `Row`/`RowMini`/`Mini`, `Toggle`, donut-legend) into `src/components/ui/` — there are ≥3 near-identical copies each across pages. Single `Stat`, `KeyValueRow`, `Toggle`, `ChartLegend`.
- Centralize the chart palette (`["#7c6cff", "#22d3ee", ...]` is copy-pasted in 7 files) into `src/lib/palette.ts`.
- Centralize category/difficulty/judgment option lists (currently re-typed inline in 5 files) into `src/lib/constants.ts`.

---

## 8. PHASE 7 — Workspace compliance & docs (P1, cheap)

Per `~/projects/CLAUDE.md` mandatory wiring contract — currently **all three are unmet**:

1. `git init`, initial commit, remote `github.com/abdarrazzaq981/<name>`. Ensure `.gitignore` covers `.env.local`, `node_modules/`, `.next/`, `tsconfig.tsbuildinfo`, `.DS_Store`.
2. Verify/add Forge Portal wiring: entry in `forge/portfolio/forge-portal/launcher.js` `PROJECTS` (port 3019) and card in `src/data/forges.js`. (Check first — may exist.)
3. `./start.sh` works ✓ (exists; verify after changes).

Also fix documentation drift:
- Project `CLAUDE.md` claims "Next.js 16 App Router" — actual is **14.2.18**. Either upgrade (recommended: Next 15 LTS minimum; Next 16 + React 19 if smooth) or correct the doc. If upgrading, do it as the **first commit of Phase 1** so everything else is tested against the final framework. Note `next.config.mjs` and the Suspense fix interact with this.
- Naming: folder "Model Bench" (space, violates kebab-case) vs app "Model Forge" vs docs "Model_Bench/model_forge". Renaming the folder is allowed (no daemon ties) but must keep Forge Portal `folder:` in sync. Recommended: rename folder to `model-forge`, repo `model-forge`. If the user hasn't confirmed, leave the folder, flag it in the PR description.

---

## 9. Testing (required, not optional)

Add `vitest` + `@testing-library/react` (lightweight, no e2e infra required):

- **`src/lib/stats.test.ts`** — derived aggregates: single battle counted once across repeated saves; wins/ties/losses for each judgment type; all_good/all_bad; avg score ignores unsaved battles; value metric; Elo if built.
- **`src/lib/battle-runner.test.ts`** — mock fetch: cost computation, usage-field preference, timeout → `"timeout"` status, error → `"failed"`, blind label shuffle covers all models exactly once.
- **`src/lib/migrate.test.ts`** — v1 payload → v2 preserves user content, drops aggregates.
- **Store tests** — prompt CRUD, battle delete cascades nothing unexpected, settings merge with defaults.
- Add `"test": "vitest run"` script; CI-ready. `npm run build && npm run typecheck && npm run test` must all pass at the end of every phase.

Manual UAT: execute `Model_Bench_UAT_TEST_PLAN.md` sections 1–14 after Phase 5; the plan already matches this spec's scope.

---

## 10. Design congruence checklist (verify with preview screenshots)

The implementation already tracks `Design/*.png` closely. Remaining deltas to honor while making the changes above:

- Keep the dark violet/cyan token system (`globals.css`) — all new components must use existing tokens/chips/panels, no new ad-hoc colors (use `palette.ts`).
- Design shows greeting "Welcome back, Alex" → becomes the configurable display name (§3.2); keep the greeting line.
- Design's dashboard "Cost & Usage" panel shows real month spend ($1,240.50 / 24%) — after §3.3, with demo data loaded this should display non-zero (note: seed battles are dated 2026-05; "this month" (June) shows $0 — when generating demo data, **date battles relative to `Date.now()`** so demo dashboards look like the mockups).
- Results detail mockup shows per-dimension bars + verdict chips — exists; keep when adding stacked/side-by-side toggle.
- Leaderboard mockup includes the pagination footer — keep it, but functional (§4).
- New UI (modals, toasts, command palette, mobile nav) must visually match the panel/chip language; reference `Design/8. Settings.png` for form patterns.

---

## 11. Execution order & commit plan

Work on a branch (`feat/enterprise-upgrade`), commit per phase, PR to main with passing build:

| Phase | Scope | Gate |
|---|---|---|
| 0 | Git init + remote + (optional) Next upgrade + doc fix | build passes |
| 1 | §2 critical bugs (Suspense, derived stats, value sort, blind leak, category tabs, fake save) | build + new stats tests pass |
| 2 | §3 true data (kill seededSeries, demo mode, identity, OpenRouter sync, real costs) | no fabricated numbers remain; grep `seededSeries` = 0 hits |
| 3 | §4 dead controls + §5 settings effects | every visible control acts |
| 4 | §6 CRUD/sort/filter + saved setups + Elo + auto-judge + rubrics | UAT plan sections pass |
| 5 | §7 hardening (toasts, timeouts, export/import, a11y, mobile, refactor) | axe pass on key pages; mobile nav works |
| 6 | Forge Portal wiring check, README, final UAT sweep | completion gate in `apps/CLAUDE.md` satisfied |

**Definition of done:** `npm run build && npm run typecheck && npm run test` green; UAT plan executed; zero dead buttons; zero `seededSeries`/hardcoded trend strings; battle stats provably single-counted; portal card launches the app.
