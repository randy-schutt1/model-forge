# Model Forge — UAT Test Plan

## Document Control

| Field | Value |
|---|---|
| Document Name | Model Forge — User Acceptance Testing Plan |
| Version | 1.0 |
| Status | Draft |
| Product Type | Private AI Model Evaluation Platform |
| Primary User | Abdar |
| Source Artifacts | `BUSINESS_REQUIREMENTS.md`, `FUNCTIONAL_REQUIREMENTS.md`, `UX_FLOW.md`, `DESIGN_SCREEN_LIST.md`, `AGENTS.md` |
| Recommended File Name | `UAT_TEST_PLAN.md` |

---

# 1. Purpose

This User Acceptance Testing Plan defines how Model Forge should be validated before the MVP is considered ready.

The purpose of UAT is to confirm that the application works from the user's perspective, supports the intended workflow, protects the blind evaluation process, tracks costs clearly, and follows the approved product scope.

UAT should answer:

> Can the user reliably use Model Forge to connect OpenRouter, browse models, manage prompts, run blind model battles, score outputs, reveal identities, save results, view leaderboards, and track costs?

If the answer is no, the MVP is not complete.

---

# 2. Product Summary

Model Forge is a private AI model evaluation platform for testing and comparing OpenRouter models.

The core MVP loop is:

> Select prompt → select models → run blind battle → score outputs → reveal identities → save result → update leaderboard and cost dashboard.

The app is not a generic AI chat tool. It is a model evaluation, blind comparison, result tracking, and cost governance platform.

---

# 3. UAT Objectives

The UAT process should validate that:

1. The user can complete first-time setup.
2. The user can connect and validate OpenRouter.
3. The user can load, browse, filter, and inspect models.
4. The user can create and manage reusable prompts.
5. The user can configure a model battle.
6. The model selector correctly feeds selected models into the selected models panel.
7. The user can run a battle against multiple models.
8. The app hides model identities during blind evaluation.
9. The user can score, rank, tie, reject, or mark tests inconclusive.
10. The app reveals model identities only after evaluation submission.
11. The app saves results correctly.
12. The leaderboard updates from saved results.
13. The cost dashboard updates from usage.
14. Budget warnings behave correctly.
15. Error, empty, and loading states are understandable.
16. The visual theme remains consistent with the approved design direction.

---

# 4. UAT Scope

## 4.1 In Scope

The following areas are included in UAT:

- App Shell
- Dashboard
- Settings
- OpenRouter API key flow
- Model Library
- Model Detail
- Prompt Library
- Create/Edit Prompt
- Prompt Detail
- Battle Arena setup
- Model selector
- Selected models panel
- Battle running state
- Blind Evaluation
- Reveal state
- Battle Result Detail
- Results History
- Leaderboard
- Cost Dashboard
- Budget warnings
- Empty states
- Error states
- Loading states
- Basic preview modes

## 4.2 Out of Scope

The following are not required for MVP UAT:

- Multi-user team permissions
- Public user registration
- Payment system
- Public leaderboard
- Client portal
- Browser extension
- Mobile-native app
- Full React live sandbox
- AI judge system
- Regression test suite engine
- Automated model recommendation engine
- Marketplace or public API

---

# 5. UAT Roles

| Role | Responsibility |
|---|---|
| Product Owner / Primary Tester | Validates whether the MVP meets the intended workflow and product vision. |
| Build Agent / Developer | Fixes defects found during UAT. |
| QA Support, if available | Runs scripted test cases and records results. |
| Future User Proxy, optional | Tests whether the product is understandable without deep background knowledge. |

For this project, Abdar can serve as the primary product owner and final UAT approver.

---

# 6. UAT Entry Criteria

UAT should begin only when:

1. The application launches successfully.
2. Primary navigation works.
3. The approved visual theme has been implemented.
4. Settings page exists.
5. Model Library exists.
6. Prompt Library exists.
7. Battle Arena exists.
8. Blind Evaluation flow exists.
9. Results page exists.
10. Leaderboard page exists.
11. Cost Dashboard exists.
12. Data persists after refresh.
13. Major runtime errors have been resolved.
14. Developer has completed initial QA smoke testing.

Do not start formal UAT if the core battle loop is not functional.

---

# 7. UAT Exit Criteria

UAT is complete when:

1. All critical test cases pass.
2. No severity 1 defects remain open.
3. No severity 2 defects remain open unless explicitly accepted.
4. The core battle loop works end-to-end.
5. Blind evaluation integrity is confirmed.
6. Cost and budget data are visible and understandable.
7. Results are saved and reviewable.
8. Leaderboard updates correctly.
9. Model and prompt histories update correctly.
10. The product owner approves the MVP for use.

---

# 8. Defect Severity Levels

| Severity | Label | Description | Example |
|---|---|---|---|
| S1 | Critical | Blocks core workflow or breaks trust. | Model identities visible before evaluation submission. |
| S2 | High | Major feature broken but workaround may exist. | Results save but leaderboard does not update. |
| S3 | Medium | Feature issue that affects usability but does not block core flow. | Filter chip does not clear correctly. |
| S4 | Low | Cosmetic or minor polish issue. | Spacing inconsistency on card. |

## Severity 1 Examples

- API key exposed in plain text after saving.
- User cannot run a battle.
- Model identities revealed before blind evaluation submission.
- Evaluation cannot be saved.
- Results disappear after refresh.
- App crashes during battle.
- Cost dashboard shows clearly incorrect or misleading data without indication.

---

# 9. Test Data Requirements

## 9.1 Required Model Test Data

Use at least six sample models for testing, either real from OpenRouter or mocked:

1. GPT-4.1
2. Claude 3.7 Sonnet
3. Gemini 2.5 Pro
4. Llama 3.1 405B
5. Qwen 2.5 72B
6. DeepSeek R1

Each model should include:

- Provider
- Model ID
- Input price
- Output price
- Context length
- Capabilities
- Open-source or frontier label
- Free/paid label

## 9.2 Required Prompt Test Data

Create at least eight prompts:

1. Coding prompt
2. UI/UX design prompt
3. Writing prompt
4. Strategy prompt
5. Translation prompt
6. Data extraction prompt
7. Long document summary prompt
8. Debugging prompt

## 9.3 Required Battle Test Data

Create or run battles with these result types:

1. Winner
2. Tie
3. All Good
4. All Bad
5. Needs Retest
6. Conditional Winner
7. One failed model response
8. Budget warning battle

---

# 10. UAT Test Case Format

Each test case includes:

- Test ID
- Test Area
- Test Scenario
- Preconditions
- Steps
- Expected Result
- Actual Result
- Status
- Severity, if failed
- Notes

Status values:

- Pass
- Fail
- Blocked
- Not Run
- Accepted with Defect

---

# 11. UAT Test Cases

---

## UAT-001 — First-Time App Launch

| Field | Details |
|---|---|
| Test Area | First-Time Setup |
| Scenario | User opens app with no data. |
| Preconditions | No API key, no models, no prompts, no battles. |

### Steps

1. Open the application.
2. Observe the Dashboard.
3. Check whether setup guidance is displayed.

### Expected Result

- Dashboard does not look broken.
- User sees a clear setup message.
- User is prompted to connect OpenRouter.
- Setup checklist or next action is visible.

### Status

Not Run

---

## UAT-002 — Add OpenRouter API Key

| Field | Details |
|---|---|
| Test Area | Settings |
| Scenario | User enters an OpenRouter API key. |
| Preconditions | Settings page is available. |

### Steps

1. Navigate to Settings.
2. Locate OpenRouter API key section.
3. Enter API key.
4. Click Save or Validate.

### Expected Result

- API key can be entered.
- Key is masked or hidden after entry.
- User receives feedback that key was saved or is ready for validation.

### Status

Not Run

---

## UAT-003 — Validate OpenRouter API Key Successfully

| Field | Details |
|---|---|
| Test Area | Settings / API |
| Scenario | User validates a working API key. |
| Preconditions | Valid API key available. |

### Steps

1. Enter valid API key.
2. Click Validate Key.
3. Wait for validation result.

### Expected Result

- App shows loading state.
- App shows success message.
- API connection status changes to Connected.
- Dashboard/top bar reflects connected state.

### Status

Not Run

---

## UAT-004 — Validate Invalid API Key

| Field | Details |
|---|---|
| Test Area | Settings / API |
| Scenario | User enters invalid API key. |
| Preconditions | Invalid key available. |

### Steps

1. Enter invalid API key.
2. Click Validate Key.

### Expected Result

- App shows clear error.
- API key is not exposed.
- User can edit and retry.
- App does not crash.

### Status

Not Run

---

## UAT-005 — Remove API Key

| Field | Details |
|---|---|
| Test Area | Settings |
| Scenario | User removes saved API key. |
| Preconditions | API key already saved. |

### Steps

1. Go to Settings.
2. Click Remove Key.
3. Confirm removal.
4. Return to Dashboard or Battle Arena.

### Expected Result

- Confirmation modal appears.
- Key is removed after confirmation.
- API status becomes disconnected.
- Battle execution is disabled until a new key is added.

### Status

Not Run

---

## UAT-006 — Load Model List

| Field | Details |
|---|---|
| Test Area | Model Library |
| Scenario | User loads models from OpenRouter. |
| Preconditions | Valid API key connected. |

### Steps

1. Navigate to Models.
2. Click Refresh Models or Load Models.
3. Wait for model list.

### Expected Result

- Loading state appears.
- Models are displayed.
- Model data includes name, provider, pricing, context, and tags where available.
- Existing notes/statuses are preserved if refreshing.

### Status

Not Run

---

## UAT-007 — Model Library Search

| Field | Details |
|---|---|
| Test Area | Model Library |
| Scenario | User searches for a model. |
| Preconditions | Model list loaded. |

### Steps

1. Go to Model Library.
2. Search for “Claude”.
3. Clear search.
4. Search for “Qwen”.

### Expected Result

- Relevant models appear.
- Non-matching models are hidden.
- Search can be cleared.
- List returns to prior state after clearing.

### Status

Not Run

---

## UAT-008 — Model Library Filters

| Field | Details |
|---|---|
| Test Area | Model Library |
| Scenario | User filters models by type and capability. |
| Preconditions | Model list loaded. |

### Steps

1. Apply Open Source filter.
2. Apply Coding capability filter.
3. Apply Free/Paid filter.
4. Clear all filters.

### Expected Result

- Active filters display as selected or chips.
- Model list updates correctly.
- Clear Filters resets list.
- No filter result state appears if no matches.

### Status

Not Run

---

## UAT-009 — Favorite Model

| Field | Details |
|---|---|
| Test Area | Model Library |
| Scenario | User favorites a model. |
| Preconditions | Model list loaded. |

### Steps

1. Find a model.
2. Click favorite/star.
3. Apply Favorites filter.
4. Remove favorite.

### Expected Result

- Favorite state saves.
- Favorite model appears under Favorites filter.
- Removing favorite updates filter result.

### Status

Not Run

---

## UAT-010 — Archive Model

| Field | Details |
|---|---|
| Test Area | Model Library |
| Scenario | User archives a model. |
| Preconditions | Model list loaded. |

### Steps

1. Select a model.
2. Click Archive.
3. Confirm if required.
4. Toggle Archived filter.
5. Restore model.

### Expected Result

- Archived model is hidden from default view or clearly marked.
- Model can be viewed through Archived filter.
- Model can be restored.

### Status

Not Run

---

## UAT-011 — Model Detail Page

| Field | Details |
|---|---|
| Test Area | Model Detail |
| Scenario | User opens model profile. |
| Preconditions | Model list loaded. |

### Steps

1. Click a model.
2. Review model detail page.
3. Update decision status.
4. Add note.
5. Save.

### Expected Result

- Model detail shows overview, pricing, capabilities, notes, and history.
- Status can be updated.
- Notes save and persist.
- User can return to Model Library.

### Status

Not Run

---

## UAT-012 — Create Prompt

| Field | Details |
|---|---|
| Test Area | Prompt Library |
| Scenario | User creates reusable prompt. |
| Preconditions | Prompt Library available. |

### Steps

1. Go to Prompts.
2. Click Create Prompt.
3. Enter title.
4. Enter prompt body.
5. Select category.
6. Add tags and expected output type.
7. Save.

### Expected Result

- Prompt saves successfully.
- Prompt appears in Prompt Library.
- Prompt metadata is visible.
- User can run battle from prompt.

### Status

Not Run

---

## UAT-013 — Prompt Validation

| Field | Details |
|---|---|
| Test Area | Prompt Creation |
| Scenario | User tries to save incomplete prompt. |
| Preconditions | Create Prompt page available. |

### Steps

1. Open Create Prompt.
2. Leave prompt body empty.
3. Try to save.
4. Leave title empty.
5. Try to save.

### Expected Result

- App prevents save.
- Clear validation messages appear.
- User input is not lost.

### Status

Not Run

---

## UAT-014 — Edit Prompt

| Field | Details |
|---|---|
| Test Area | Prompt Library |
| Scenario | User edits existing prompt. |
| Preconditions | Prompt exists. |

### Steps

1. Open existing prompt.
2. Click Edit.
3. Change title, tags, or body.
4. Save changes.
5. Reopen prompt.

### Expected Result

- Changes are saved.
- Updated prompt appears in library.
- Past battle records are not modified retroactively.

### Status

Not Run

---

## UAT-015 — Duplicate Prompt

| Field | Details |
|---|---|
| Test Area | Prompt Library |
| Scenario | User duplicates a prompt. |
| Preconditions | Prompt exists. |

### Steps

1. Open prompt action menu.
2. Click Duplicate.
3. Modify duplicated prompt.
4. Save.

### Expected Result

- New prompt is created.
- Original remains unchanged.
- Duplicate appears in Prompt Library.

### Status

Not Run

---

## UAT-016 — Prompt Detail Usage History

| Field | Details |
|---|---|
| Test Area | Prompt Detail |
| Scenario | Prompt detail shows battle usage. |
| Preconditions | Prompt has been used in at least one battle. |

### Steps

1. Open prompt detail.
2. Scroll to usage history.
3. Click a battle result.

### Expected Result

- Usage history shows prior battles.
- Result can be opened.
- User can return to prompt detail.

### Status

Not Run

---

## UAT-017 — Battle Arena Setup

| Field | Details |
|---|---|
| Test Area | Battle Arena |
| Scenario | User prepares a battle. |
| Preconditions | API key connected, models loaded, prompt exists. |

### Steps

1. Navigate to Battle Arena.
2. Select a saved prompt.
3. Open model selector.
4. Select models.
5. Confirm selection.
6. Review selected models panel.
7. Review battle settings.
8. Review cost estimate.

### Expected Result

- Prompt appears in setup.
- Model selector feeds selected models into selected models panel.
- Selected models are visible.
- At least two models required.
- Cost estimate updates.
- Run Battle button is enabled only when setup is valid.

### Status

Not Run

---

## UAT-018 — Battle Arena Model Selector UX

| Field | Details |
|---|---|
| Test Area | Battle Arena |
| Scenario | User adds and removes models. |
| Preconditions | Models loaded. |

### Steps

1. Open Battle Arena.
2. Search for GPT.
3. Add GPT-4.1.
4. Search for Claude.
5. Add Claude model.
6. Remove one selected model.
7. Add another model.

### Expected Result

- Selected models panel updates immediately.
- Removed model disappears from selected list.
- Selected count updates.
- Cost estimate updates.
- Model selector remains intuitive.

### Status

Not Run

---

## UAT-019 — Prevent Battle With One Model

| Field | Details |
|---|---|
| Test Area | Battle Arena |
| Scenario | User tries to run battle with one model. |
| Preconditions | API key connected, prompt selected. |

### Steps

1. Select one model only.
2. Attempt to run battle.

### Expected Result

- Run Battle remains disabled or error appears.
- Message explains at least two models are required.

### Status

Not Run

---

## UAT-020 — Run Valid Battle

| Field | Details |
|---|---|
| Test Area | Battle Execution |
| Scenario | User runs a valid battle. |
| Preconditions | API key connected, prompt selected, 2–5 models selected. |

### Steps

1. Complete Battle Arena setup.
2. Click Run Battle.
3. Observe running screen.
4. Wait for responses.

### Expected Result

- Battle starts successfully.
- Loading/running state appears.
- Responses complete or fail independently.
- User is taken to evaluation when responses are ready.

### Status

Not Run

---

## UAT-021 — Battle Running Blind Identity Protection

| Field | Details |
|---|---|
| Test Area | Battle Running |
| Scenario | Model identities stay hidden while responses run. |
| Preconditions | Battle running in blind mode. |

### Steps

1. Start blind battle.
2. Observe running screen.
3. Check response statuses.

### Expected Result

- Response labels are generic.
- No model names, providers, logos, or IDs appear.
- Original model selection order is not exposed.
- Failed response does not reveal model identity.

### Status

Not Run

---

## UAT-022 — One Model Failure During Battle

| Field | Details |
|---|---|
| Test Area | Battle Execution |
| Scenario | One selected model fails. |
| Preconditions | Ability to simulate or observe model failure. |

### Steps

1. Run battle with multiple models.
2. Cause or wait for one model to fail.
3. Continue battle.

### Expected Result

- Failed response is marked clearly.
- Other responses continue.
- App does not crash.
- User can evaluate if at least two successful responses exist.

### Status

Not Run

---

## UAT-023 — Blind Evaluation Screen

| Field | Details |
|---|---|
| Test Area | Blind Evaluation |
| Scenario | User reviews anonymized outputs. |
| Preconditions | Battle completed responses. |

### Steps

1. Enter Blind Evaluation.
2. Review response cards.
3. Expand prompt summary.
4. Use preview toggles if available.

### Expected Result

- Blind Mode Active indicator is visible.
- Responses are labeled A/B/C/D/E.
- Model identities are hidden.
- Prompt is visible or expandable.
- User can review content clearly.

### Status

Not Run

---

## UAT-024 — Score Responses

| Field | Details |
|---|---|
| Test Area | Evaluation |
| Scenario | User scores each response. |
| Preconditions | Blind Evaluation screen open. |

### Steps

1. Score each response across rubric categories.
2. Add notes to at least one response.
3. Review score summary.

### Expected Result

- Scores are captured.
- Notes are saved with evaluation.
- Score fields are understandable.
- User can revise before submission.

### Status

Not Run

---

## UAT-025 — Select Winner

| Field | Details |
|---|---|
| Test Area | Evaluation |
| Scenario | User chooses one winner. |
| Preconditions | Blind Evaluation screen open. |

### Steps

1. Select one response as winner.
2. Submit evaluation.

### Expected Result

- App accepts winner selection.
- Evaluation is saved.
- Model identities reveal only after submission.
- Winner is clearly shown after reveal.

### Status

Not Run

---

## UAT-026 — Select Tie

| Field | Details |
|---|---|
| Test Area | Evaluation |
| Scenario | User marks tie between responses. |
| Preconditions | Blind Evaluation screen open. |

### Steps

1. Select Tie.
2. Choose at least two responses.
3. Submit evaluation.

### Expected Result

- Tie is accepted.
- Tied responses are saved.
- Model identities reveal after submission.
- Leaderboard handles tie appropriately.

### Status

Not Run

---

## UAT-027 — Mark All Good

| Field | Details |
|---|---|
| Test Area | Evaluation |
| Scenario | User marks all responses good. |
| Preconditions | Blind Evaluation screen open. |

### Steps

1. Select All Good.
2. Submit evaluation.

### Expected Result

- Result saves as All Good.
- No single forced winner is required.
- All models receive appropriate positive result handling.

### Status

Not Run

---

## UAT-028 — Mark All Bad

| Field | Details |
|---|---|
| Test Area | Evaluation |
| Scenario | User marks all responses bad. |
| Preconditions | Blind Evaluation screen open. |

### Steps

1. Select All Bad.
2. Submit evaluation.

### Expected Result

- Result saves as All Bad.
- No model is rewarded as winner.
- Model identities reveal after submission.
- Result is visible in history.

### Status

Not Run

---

## UAT-029 — Mark Needs Retest

| Field | Details |
|---|---|
| Test Area | Evaluation |
| Scenario | User marks result inconclusive. |
| Preconditions | Blind Evaluation screen open. |

### Steps

1. Select Needs Retest.
2. Add reason.
3. Submit evaluation.

### Expected Result

- Result saves as Needs Retest.
- Battle appears as inconclusive.
- Leaderboard impact is limited or excluded.
- Result can be rerun later.

### Status

Not Run

---

## UAT-030 — Conditional Winner

| Field | Details |
|---|---|
| Test Area | Evaluation |
| Scenario | User selects conditional winner. |
| Preconditions | Blind Evaluation screen open. |

### Steps

1. Select Conditional Winner.
2. Choose winning response.
3. Add condition note.
4. Submit.

### Expected Result

- Conditional winner saves.
- Condition note appears in result detail.
- Model identities reveal after submission.

### Status

Not Run

---

## UAT-031 — Reveal Model Identities

| Field | Details |
|---|---|
| Test Area | Reveal |
| Scenario | App reveals model identities after evaluation. |
| Preconditions | Evaluation submitted. |

### Steps

1. Submit any evaluation.
2. Observe reveal screen.

### Expected Result

- Response A/B/C mapping to real models appears.
- Provider names are shown after reveal.
- Winner/tie/result status remains visible.
- Evaluation is locked or preserved.
- User can continue to result detail.

### Status

Not Run

---

## UAT-032 — Prevent Early Reveal

| Field | Details |
|---|---|
| Test Area | Blind Integrity |
| Scenario | User attempts to find model identity before submission. |
| Preconditions | Blind Evaluation open. |

### Steps

1. Review all visible UI.
2. Inspect response cards.
3. Check errors, cost, timing, labels, and status.
4. Attempt to navigate back and forward if supported.

### Expected Result

- No model identity is visible before submission.
- No provider, model ID, logo, or cost clue exposes identity.
- Identity remains hidden until evaluation submitted.

### Status

Not Run

---

## UAT-033 — Battle Result Detail

| Field | Details |
|---|---|
| Test Area | Results |
| Scenario | User reviews completed battle. |
| Preconditions | At least one completed battle. |

### Steps

1. Open Battle Result Detail.
2. Review summary.
3. Review prompt.
4. Review revealed responses.
5. Review scores, notes, cost, and timing.

### Expected Result

- Complete battle record is visible.
- Original prompt and responses are preserved.
- Scores and notes are displayed.
- Cost and timing are visible.

### Status

Not Run

---

## UAT-034 — Update Model Decision From Result

| Field | Details |
|---|---|
| Test Area | Results / Model Governance |
| Scenario | User updates model status after result. |
| Preconditions | Completed battle result open. |

### Steps

1. Choose winner model.
2. Mark as Approved or Conditional.
3. Add note.
4. Save.
5. Open Model Detail.

### Expected Result

- Model status updates.
- Note appears on model detail.
- Model Library shows updated status.

### Status

Not Run

---

## UAT-035 — Results History List

| Field | Details |
|---|---|
| Test Area | Results |
| Scenario | User views saved battles. |
| Preconditions | Multiple completed battles exist. |

### Steps

1. Navigate to Results.
2. Review list.
3. Open one result.
4. Return to Results.

### Expected Result

- Battles appear in list.
- Each shows date, prompt, category, models, result, cost, and duration.
- User can open result detail.

### Status

Not Run

---

## UAT-036 — Results Search and Filters

| Field | Details |
|---|---|
| Test Area | Results |
| Scenario | User searches/filter battle history. |
| Preconditions | Multiple battles exist. |

### Steps

1. Search by prompt title.
2. Filter by category.
3. Filter by model.
4. Filter by result status.
5. Clear filters.

### Expected Result

- Results update correctly.
- Clear filters restores list.
- Empty state appears if no matches.

### Status

Not Run

---

## UAT-037 — Leaderboard Updates After Battle

| Field | Details |
|---|---|
| Test Area | Leaderboard |
| Scenario | Completed battle updates rankings. |
| Preconditions | At least one completed battle. |

### Steps

1. Complete a battle.
2. Navigate to Leaderboard.
3. Check model ranking and stats.

### Expected Result

- Participating models appear.
- Scores update.
- Win/tie/loss stats update.
- Battle count updates.
- Confidence level reflects data amount.

### Status

Not Run

---

## UAT-038 — Category Leaderboard

| Field | Details |
|---|---|
| Test Area | Leaderboard |
| Scenario | User switches leaderboard category. |
| Preconditions | Battles exist across categories. |

### Steps

1. Open Leaderboard.
2. Click Coding.
3. Click Writing.
4. Click Low-Cost Value.
5. Click Open Source.

### Expected Result

- Category-specific rankings display.
- Empty state appears if no data exists.
- User understands that rankings differ by category.

### Status

Not Run

---

## UAT-039 — Leaderboard Confidence Display

| Field | Details |
|---|---|
| Test Area | Leaderboard |
| Scenario | Leaderboard shows confidence level. |
| Preconditions | Models have different battle counts. |

### Steps

1. Open Leaderboard.
2. Compare model with 1 battle vs model with 10 battles.

### Expected Result

- Low-data model is marked as Low Data.
- Higher-data model shows stronger confidence.
- UI does not overstate certainty.

### Status

Not Run

---

## UAT-040 — Cost Dashboard Overview

| Field | Details |
|---|---|
| Test Area | Costs |
| Scenario | User reviews cost dashboard. |
| Preconditions | At least one battle with cost data. |

### Steps

1. Navigate to Costs.
2. Review total spend.
3. Review spend this month.
4. Review budget used percentage.
5. Review average cost per battle.

### Expected Result

- Cost data is visible.
- Budget progress is understandable.
- Estimated data is labeled if needed.

### Status

Not Run

---

## UAT-041 — Cost by Model

| Field | Details |
|---|---|
| Test Area | Costs |
| Scenario | User checks spend by model. |
| Preconditions | Multiple battles exist. |

### Steps

1. Open Costs.
2. Review Spend by Model section.
3. Sort by highest spend.
4. Sort by best value if available.

### Expected Result

- User can identify expensive models.
- Cost-to-quality or value indicators are visible.
- Sorting works.

### Status

Not Run

---

## UAT-042 — Budget Warning

| Field | Details |
|---|---|
| Test Area | Budget Governance |
| Scenario | User approaches/exceeds budget threshold. |
| Preconditions | Budget threshold configured. |

### Steps

1. Set monthly budget.
2. Set warning threshold.
3. Run or simulate enough spend to cross threshold.
4. Observe Dashboard and Costs page.

### Expected Result

- Budget warning appears.
- Warning shows budget usage clearly.
- User can navigate to Costs or Settings.

### Status

Not Run

---

## UAT-043 — Expensive Battle Confirmation

| Field | Details |
|---|---|
| Test Area | Budget Governance |
| Scenario | Battle cost exceeds confirmation threshold. |
| Preconditions | Expensive model threshold set. |

### Steps

1. Select expensive models.
2. Prepare a battle.
3. Click Run Battle.

### Expected Result

- Confirmation modal appears.
- Estimated cost and budget impact are shown.
- User can cancel or continue.
- Battle does not run until confirmed.

### Status

Not Run

---

## UAT-044 — Markdown Preview

| Field | Details |
|---|---|
| Test Area | Preview |
| Scenario | User previews markdown response. |
| Preconditions | Response includes markdown. |

### Steps

1. Open Blind Evaluation or Result Detail.
2. Select Markdown preview.

### Expected Result

- Markdown renders clearly.
- User can return to raw text.
- Formatting is readable.

### Status

Not Run

---

## UAT-045 — Code Block Preview

| Field | Details |
|---|---|
| Test Area | Preview |
| Scenario | User reviews code output. |
| Preconditions | Response includes code block. |

### Steps

1. Open response with code.
2. View code block.
3. Copy code if supported.

### Expected Result

- Code is clearly formatted.
- Language label appears if available.
- Copy action works if implemented.

### Status

Not Run

---

## UAT-046 — JSON Validation

| Field | Details |
|---|---|
| Test Area | Preview |
| Scenario | User validates JSON response. |
| Preconditions | Response expected as JSON. |

### Steps

1. Open response.
2. Click Validate JSON.
3. Test valid and invalid JSON.

### Expected Result

- Valid JSON is formatted.
- Invalid JSON shows helpful error.
- App does not crash.

### Status

Not Run

---

## UAT-047 — HTML Preview Safety

| Field | Details |
|---|---|
| Test Area | Preview / Security |
| Scenario | User previews HTML. |
| Preconditions | Response includes HTML. |

### Steps

1. Open HTML response.
2. Click HTML Preview.
3. Test simple HTML.
4. Test response containing script tag if safe to simulate.

### Expected Result

- Simple HTML previews safely.
- Unsafe scripts do not execute.
- Raw text remains available.

### Status

Not Run

---

## UAT-048 — Dashboard Normal State

| Field | Details |
|---|---|
| Test Area | Dashboard |
| Scenario | User returns after completed battles. |
| Preconditions | Models, prompts, battles, and cost data exist. |

### Steps

1. Open Dashboard.
2. Review KPIs.
3. Review recent battles.
4. Review top models.
5. Review cost snapshot.

### Expected Result

- KPIs show meaningful data.
- Recent battles link to results.
- Top models align with leaderboard.
- Cost snapshot aligns with Costs page.

### Status

Not Run

---

## UAT-049 — Visual Consistency

| Field | Details |
|---|---|
| Test Area | UI / Design |
| Scenario | Screens follow approved theme. |
| Preconditions | Main screens built. |

### Steps

1. Review Dashboard.
2. Review Models.
3. Review Prompts.
4. Review Battle Arena.
5. Review Results.
6. Review Leaderboard.
7. Review Costs.
8. Review Settings.

### Expected Result

- All screens use the same Model Forge futuristic theme.
- Sidebar and top bar are consistent.
- Color usage is consistent.
- No screen feels like a different product.
- UI does not regress into a generic dashboard.

### Status

Not Run

---

## UAT-050 — Data Persistence After Refresh

| Field | Details |
|---|---|
| Test Area | Persistence |
| Scenario | User refreshes app after actions. |
| Preconditions | Data has been created. |

### Steps

1. Create prompt.
2. Favorite a model.
3. Run battle.
4. Save result.
5. Refresh browser/app.
6. Reopen pages.

### Expected Result

- Prompt remains.
- Model favorite/status remains.
- Battle result remains.
- Leaderboard remains updated.
- Cost data remains.

### Status

Not Run

---

# 12. Smoke Test Checklist

Run this before full UAT:

| # | Smoke Test | Pass/Fail |
|---|---|---|
| 1 | App loads without crash |  |
| 2 | Sidebar navigation works |  |
| 3 | Settings page opens |  |
| 4 | API key field works |  |
| 5 | Model Library opens |  |
| 6 | Prompt Library opens |  |
| 7 | Battle Arena opens |  |
| 8 | Results page opens |  |
| 9 | Leaderboard opens |  |
| 10 | Costs page opens |  |
| 11 | Settings page opens |  |
| 12 | Theme is consistent |  |
| 13 | No obvious console-breaking errors |  |

---

# 13. Core Workflow Acceptance Test

This is the single most important UAT test.

## Scenario

The user completes a full blind battle from setup to saved result.

## Steps

1. Open app.
2. Confirm OpenRouter connected.
3. Go to Prompts.
4. Create or select prompt.
5. Go to Battle Arena.
6. Select prompt.
7. Select at least three models.
8. Confirm selected models appear in selected panel.
9. Review estimated cost.
10. Run battle.
11. Confirm blind running state hides identities.
12. Enter Blind Evaluation.
13. Score responses.
14. Select winner or tie.
15. Submit evaluation.
16. Confirm identities reveal.
17. Open result detail.
18. Confirm result saved.
19. Open Leaderboard.
20. Confirm rankings updated.
21. Open Costs.
22. Confirm cost updated.

## Expected Result

The entire workflow completes without data loss, identity leakage, or manual workaround.

## Pass Condition

All steps complete successfully.

## Fail Condition

Any of the following occur:

- Battle cannot run.
- Model identities reveal early.
- Evaluation cannot save.
- Result disappears.
- Leaderboard does not update.
- Costs do not update.
- App crashes.

---

# 14. Blind Evaluation Integrity Checklist

Use this checklist for every blind battle test.

| Check | Pass/Fail |
|---|---|
| Model names hidden before submission |  |
| Provider names hidden before submission |  |
| Model IDs hidden before submission |  |
| Provider logos hidden before submission |  |
| Response order randomized |  |
| Original selection order not obvious |  |
| Failed response does not reveal identity |  |
| Cost details do not reveal identity before submission |  |
| Identity reveal only occurs after evaluation submission |  |
| Revealed mapping is saved in result detail |  |

Blind evaluation failure should be treated as Severity 1.

---

# 15. Cost Governance Checklist

| Check | Pass/Fail |
|---|---|
| Model Library shows pricing |  |
| Battle setup shows estimated cost |  |
| Cost is labeled estimated if not exact |  |
| Expensive battle confirmation appears |  |
| Monthly budget can be set |  |
| Budget warning appears at threshold |  |
| Cost Dashboard shows total spend |  |
| Cost Dashboard shows spend by model |  |
| Cost Dashboard shows spend by provider |  |
| Result Detail shows battle cost |  |
| Leaderboard includes cost/value data |  |

---

# 16. Design Consistency Checklist

| Check | Pass/Fail |
|---|---|
| Dark futuristic theme preserved |  |
| Sidebar consistent across screens |  |
| Top status bar consistent |  |
| Neon accent colors consistent |  |
| Cards and panels consistent |  |
| Tables readable |  |
| Buttons consistent |  |
| Status badges consistent |  |
| Spacing consistent |  |
| No screen feels visually disconnected |  |

---

# 17. UAT Sign-Off Criteria

The MVP may be accepted when:

| Criteria | Required |
|---|---|
| Core workflow passes | Yes |
| Blind evaluation integrity passes | Yes |
| API key flow passes | Yes |
| Model Library passes | Yes |
| Prompt Library passes | Yes |
| Results save correctly | Yes |
| Leaderboard updates | Yes |
| Cost Dashboard updates | Yes |
| No Severity 1 defects | Yes |
| Severity 2 defects resolved or accepted | Yes |
| Visual consistency accepted | Yes |

---

# 18. UAT Sign-Off

| Field | Value |
|---|---|
| Product Owner | Abdar |
| Date Tested |  |
| Version Tested |  |
| Overall Result | Pass / Fail / Pass with Accepted Defects |
| Critical Defects Remaining |  |
| High Defects Remaining |  |
| Approved for MVP Use? | Yes / No |
| Notes |  |

---

# 19. Final UAT Judgment

Model Forge should not be considered MVP-ready because the screens exist.

It is MVP-ready only when the core loop works:

> Connect OpenRouter → load models → create/select prompt → select models → run blind battle → score outputs → reveal identities → save result → update leaderboard → update cost dashboard.

The most important tests are:

1. Blind evaluation integrity.
2. Battle result persistence.
3. Cost governance.
4. Leaderboard update accuracy.
5. Visual consistency.

If those pass, the MVP is ready for real use.
