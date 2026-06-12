# Model Forge — UX Flow Document

## Document Control

| Field | Value |
|---|---|
| Document Name | Model Forge — UX Flow Document |
| Version | 1.0 |
| Status | Draft |
| Product Type | Private AI Model Evaluation Platform |
| Primary User | Abdar |
| Source Artifacts | `model_forge_brainstorming.md`, `BUSINESS_REQUIREMENTS.md`, `FUNCTIONAL_REQUIREMENTS.md` |
| Recommended File Name | `UX_FLOW.md` |

---

# 1. Purpose

This document defines the user experience flow for Model Forge.

It explains how the user moves through the application, how each major page connects, what the primary user journeys are, and how the core model testing workflow should behave from start to finish.

This document is meant to guide:

- Product design
- UI design
- Wireframes
- Development
- QA testing
- UAT testing
- Future build prompts for Codex, Claude Code, or other AI coding tools

This is not a visual design document yet. It does not define final colors, spacing, typography, or component styling. It defines the experience, page relationships, and interaction logic.

---

# 2. Product UX Principle

Model Forge should feel like a serious testing command center, not a casual chatbot.

The UX should prioritize:

1. Clarity
2. Speed
3. Confidence
4. Low cognitive load
5. Cost awareness
6. Blind evaluation integrity
7. Repeatable testing
8. Evidence-based model selection
9. Easy comparison
10. Durable decision records

The user should always understand:

- Where they are
- What step they are on
- What is required next
- Whether model identities are hidden or revealed
- How much the test may cost
- What decision was made
- What was saved

---

# 3. Core UX Promise

The main experience should let the user move through this loop smoothly:

> Choose prompt → choose models → run blind battle → review outputs → score results → reveal identities → save result → update leaderboard and cost dashboard.

Everything in the UX should support this loop.

If a feature does not support this loop, model discovery, prompt reuse, historical review, or cost governance, it should not be prioritized in the MVP.

---

# 4. Primary Navigation Structure

The MVP navigation should include the following main sections:

1. Dashboard
2. Models
3. Prompts
4. Battle Arena
5. Results
6. Leaderboard
7. Costs
8. Settings

Recommended navigation behavior:

- The active page should be visually highlighted.
- Navigation should remain persistent across the app.
- Primary actions should be accessible from relevant pages.
- Battle Arena should be easy to reach because it is the core workflow.
- Settings should be accessible but not visually dominant.
- Future features should not appear in primary navigation unless clearly marked as disabled or coming later.

---

# 5. High-Level Information Architecture

## 5.1 MVP Pages

| Page | Purpose |
|---|---|
| Dashboard | Overview of activity, top models, recent battles, and cost status. |
| Models | Browse, filter, search, and manage available OpenRouter models. |
| Model Detail | View model metadata, pricing, notes, decision status, and test history. |
| Prompts | Browse, create, edit, archive, and organize reusable prompts. |
| Prompt Detail | Review prompt details, metadata, criteria, and usage history. |
| Battle Arena | Run prompt comparisons across selected models. |
| Blind Evaluation | Review anonymized model outputs and score them. |
| Battle Result Detail | Review revealed results after evaluation. |
| Results | Search and filter saved battle history. |
| Leaderboard | Rank models by performance, category, cost, speed, and value. |
| Costs | Track spend by model, provider, category, and budget usage. |
| Settings | Manage API key, budget settings, defaults, and app preferences. |

## 5.2 Supporting States

| State | Purpose |
|---|---|
| First-time setup | Guides user to add API key and load models. |
| Empty states | Help user understand what to do when there is no data. |
| Loading states | Show progress during API calls and battle execution. |
| Error states | Clearly explain failures and recovery steps. |
| Confirmation states | Prevent costly or destructive actions. |
| Reveal state | Shows model identities only after blind evaluation submission. |

---

# 6. Global UX Requirements

## 6.1 Page Header Pattern

Every primary page should have:

- Page title
- Short page description
- Primary action button when relevant
- Optional secondary action
- Optional filters/search area

Example:

**Models**  
Browse, filter, and evaluate OpenRouter models.  
Primary action: Refresh Models

## 6.2 Card and Table Pattern

The app should use a hybrid card/table approach.

Recommended pattern:

- Cards for dashboards, KPIs, and summaries.
- Tables for dense lists like models, prompts, results, and leaderboard.
- Detail pages for deeper review.
- Side panels or drawers for quick actions where useful.

## 6.3 Persistent Status Awareness

The user should always be aware of key system status:

- API key connected or missing
- Model list loaded or not loaded
- Budget status
- Battle running or not
- Blind mode active or revealed
- Unsaved changes

## 6.4 Cost Awareness

The UX should make cost visible at decision points.

Cost should appear:

- On model cards/rows
- During model selection
- Before running a battle
- After battle completion
- On result detail pages
- In dashboard snapshots
- In the Cost Dashboard

If cost is estimated, it must be labeled as estimated.

## 6.5 Blind Testing Integrity

The blind test UX must protect the test.

Model identities should not be visible during evaluation.

During blind mode:

- Do not show model names.
- Do not show provider names.
- Do not show model-specific pricing if it reveals identity.
- Do not preserve original selection order.
- Do not use model-specific colors or logos.
- Do not expose model ID in errors shown to the user.
- Use neutral labels like Response A, Response B, Response C.

After evaluation is submitted:

- Reveal model identities.
- Show response-to-model mapping.
- Save the result.
- Allow post-battle model decisions.

---

# 7. First-Time User Setup Flow

## 7.1 Goal

Help the user get from a blank app to a ready-to-test state.

## 7.2 Entry Conditions

The user opens the app for the first time.

Possible app state:

- No API key saved
- No models loaded
- No prompts created
- No battle history
- No leaderboard data
- No cost data

## 7.3 First-Time Flow

1. User opens app.
2. Dashboard detects no API key.
3. Dashboard shows setup prompt.
4. User clicks “Connect OpenRouter”.
5. User is taken to Settings.
6. User enters OpenRouter API key.
7. User clicks “Validate Key”.
8. App validates key.
9. If successful, user sees success state.
10. User clicks “Load Models”.
11. App fetches available models.
12. User sees model load success.
13. App suggests creating first prompt or starting first battle.
14. User either:
    - Goes to Prompts to create a prompt.
    - Goes to Models to review models.
    - Goes to Battle Arena to start testing.

## 7.4 First-Time Setup Empty State Copy

Suggested message:

> Connect your OpenRouter API key to begin loading models and running blind model battles.

Primary action:

- Connect OpenRouter

Secondary action:

- Learn how this works

## 7.5 First-Time Flow Acceptance Criteria

- User is not confused by an empty dashboard.
- App clearly explains that API key is required.
- User can validate the key.
- User can load models after key validation.
- User can proceed to model browsing or prompt creation.

---

# 8. Returning User Flow

## 8.1 Goal

Help the user quickly resume testing, reviewing results, or checking model rankings.

## 8.2 Returning User Dashboard Flow

1. User opens app.
2. Dashboard loads with existing data.
3. User sees:
   - Total battles
   - Recent battles
   - Top models
   - Spend this month
   - Budget status
   - Recommended next action
4. User chooses one of the main actions:
   - Start new battle
   - Review recent result
   - Browse models
   - Open leaderboard
   - Review costs

## 8.3 Recommended Returning User Actions

The Dashboard may suggest:

- “Run a new blind battle”
- “Retest models marked Retest Later”
- “Review high-cost models”
- “Create a new prompt”
- “Challenge current coding champion”
- “Review models with low confidence scores”

For MVP, recommendations can be simple rule-based suggestions.

---

# 9. Dashboard UX Flow

## 9.1 Dashboard Purpose

The Dashboard gives a command-center overview of the model testing system.

It should answer:

- What have I tested?
- Which models are winning?
- How much have I spent?
- What should I do next?
- Are there any risks or budget warnings?

## 9.2 Dashboard Layout Flow

Recommended top-to-bottom layout:

1. Header
2. API/budget status banner if needed
3. KPI cards
4. Primary action area
5. Recent battles
6. Top models
7. Cost snapshot
8. Suggested next actions

## 9.3 Dashboard KPI Cards

Required cards:

- Total Battles Run
- Models Tested
- Prompts Saved
- Estimated Spend
- Best Overall Model
- Best Value Model
- Best Coding Model
- Fastest Model

## 9.4 Dashboard Primary Actions

Recommended actions:

- Start New Battle
- Browse Models
- Create Prompt
- View Leaderboard

## 9.5 Dashboard Empty States

If no API key:

- Show “Connect OpenRouter” setup card.

If API key exists but no models:

- Show “Load Models” card.

If models exist but no prompts:

- Show “Create First Prompt” card.

If prompts exist but no battles:

- Show “Run First Battle” card.

If no leaderboard data:

- Show “Leaderboard will appear after completed battles.”

## 9.6 Dashboard UX Rules

- Dashboard should not be overloaded.
- Dashboard should guide the user toward the next best action.
- Dashboard should show budget warnings prominently.
- Dashboard should not expose hidden blind-test data during active evaluations.

---

# 10. Settings UX Flow

## 10.1 Settings Purpose

Settings controls the app’s connection, budget rules, and default preferences.

## 10.2 Settings Page Sections

Recommended sections:

1. OpenRouter Connection
2. Budget Settings
3. Default Battle Preferences
4. Data and Privacy
5. Reset / Danger Zone

## 10.3 OpenRouter Connection Flow

1. User opens Settings.
2. User sees OpenRouter Connection card.
3. User enters API key.
4. User clicks Validate.
5. App shows loading state.
6. App shows success or failure.
7. User saves key.
8. User can load or refresh models.

## 10.4 API Key Display Rules

- API key field should be masked.
- Do not show full key after save.
- Show partial key only if useful, such as last four characters.
- Provide “Replace Key” action.
- Provide “Remove Key” action.

## 10.5 API Key Validation Error Flow

1. User enters invalid key.
2. User clicks Validate.
3. App returns error.
4. App displays clear message:
   - “OpenRouter rejected this key. Check that it is copied correctly.”
5. User can edit key and retry.

## 10.6 Budget Settings Flow

1. User opens Budget Settings section.
2. User enters monthly budget.
3. User sets warning threshold.
4. User chooses hard stop on/off.
5. User sets expensive model confirmation threshold.
6. User saves settings.
7. Budget settings apply to battle setup and cost dashboard.

## 10.7 Danger Zone Flow

Dangerous actions should require confirmation:

- Remove API key
- Delete all battle history
- Delete all prompts
- Reset app data

Confirmation should clearly state the consequence.

---

# 11. Model Library UX Flow

## 11.1 Model Library Purpose

The Model Library helps the user discover, filter, compare, and manage available OpenRouter models.

## 11.2 Model Library Entry Points

User can arrive from:

- Dashboard
- Navigation
- Battle Arena model selector
- Leaderboard
- Model Detail
- Settings after loading models

## 11.3 Model Library Layout

Recommended layout:

1. Page header
2. Refresh Models button
3. Search bar
4. Filter panel
5. Sort dropdown
6. Model list/table
7. Optional quick view drawer
8. Empty/error states

## 11.4 Model List Row/Card

Each model row/card should show:

- Model name
- Provider
- Model ID
- Price summary
- Context length
- Capability tags
- Free/paid status
- Open-source/closed-source status
- Favorite icon
- Decision status
- Tested status
- Action menu

Recommended actions:

- View Details
- Favorite
- Archive
- Add to Battle
- Update Status
- Add Note

## 11.5 Model Search Flow

1. User enters search term.
2. Model list updates.
3. Matching terms may be highlighted.
4. User clears search.
5. Full list returns.

## 11.6 Model Filter Flow

1. User opens filter panel.
2. User selects one or more filters.
3. Active filters appear as chips.
4. User can remove individual filters.
5. User can clear all filters.

Required filters:

- Provider
- Free vs paid
- Open-source vs closed-source
- Capability
- Favorite
- Archived
- Decision status
- Tested vs untested

## 11.7 Model Refresh Flow

1. User clicks Refresh Models.
2. App shows loading state.
3. App fetches latest model list.
4. App updates model metadata.
5. User notes and statuses are preserved.
6. App shows success message.

## 11.8 Model Library Empty States

No API key:

- Prompt user to connect OpenRouter.

API key exists but no models loaded:

- Prompt user to refresh/load models.

No filter results:

- Show “No models match these filters.”
- Provide Clear Filters action.

## 11.9 Model Library UX Rules

- Do not force the user to open detail pages for basic pricing.
- Pricing should be scannable.
- Expensive models should be visually identifiable but not alarmist.
- Archived models should not clutter the default view.
- Decision status should be visible because the app is a governance tool.

---

# 12. Model Detail UX Flow

## 12.1 Model Detail Purpose

The Model Detail page gives a full profile of one model.

It should answer:

- What is this model?
- What does it cost?
- What is it good for?
- What have I learned from testing it?
- Should I use it, avoid it, or retest it?

## 12.2 Model Detail Layout

Recommended sections:

1. Header summary
2. Decision status and quick actions
3. Pricing
4. Capabilities
5. Personal notes
6. Performance summary
7. Test history
8. Related actions

## 12.3 Model Detail Header

Header should show:

- Model name
- Provider
- Model ID
- Favorite status
- Decision status
- Primary action: Add to Battle
- Secondary action: Edit Notes

## 12.4 Pricing Section Flow

User views:

- Input token cost
- Output token cost
- Free/paid status
- Historical spend
- Average cost per battle
- Cost-to-quality ratio if enough data exists

If pricing unavailable:

- Show “Pricing unavailable from provider metadata.”
- Do not leave blank.

## 12.5 Notes Flow

1. User clicks Edit Notes.
2. Notes field becomes editable.
3. User writes notes.
4. User saves.
5. Notes appear on model page.

## 12.6 Decision Status Flow

1. User opens status dropdown.
2. User selects status:
   - Unreviewed
   - Approved
   - Conditional
   - Rejected
   - Retest Later
   - Specialized
   - Archived
3. User optionally adds reason.
4. Status is saved.
5. Status appears in Model Library and Leaderboard.

## 12.7 Test History Flow

1. User scrolls to Test History.
2. User sees prior battles involving this model.
3. User opens battle result.
4. User can return to model detail.

## 12.8 Model Detail Empty States

No test history:

- Show “This model has not been tested yet.”
- Primary action: Start Battle with This Model

No notes:

- Show “No notes yet.”
- Action: Add Notes

---

# 13. Prompt Library UX Flow

## 13.1 Prompt Library Purpose

The Prompt Library stores reusable prompts so testing is consistent and repeatable.

It should help the user avoid random testing.

## 13.2 Prompt Library Layout

Recommended layout:

1. Page header
2. Create Prompt button
3. Search bar
4. Filter panel
5. Prompt list/table
6. Empty state

## 13.3 Prompt Row/Card

Each prompt should show:

- Prompt title
- Category
- Tags
- Difficulty
- Expected output type
- Last used date
- Number of battles
- Archived status
- Action menu

Actions:

- View
- Edit
- Duplicate
- Run Battle
- Archive
- Delete if allowed

## 13.4 Create Prompt Flow

1. User clicks Create Prompt.
2. App opens prompt form.
3. User enters title.
4. User enters prompt body.
5. User selects category.
6. User optionally adds:
   - Tags
   - Difficulty
   - Expected output type
   - Evaluation criteria
   - Use case/project
   - Notes
7. User saves.
8. Prompt appears in library.
9. User can run battle immediately.

## 13.5 Prompt Validation

Required fields:

- Title
- Prompt body
- Category

Validation rules:

- Prompt body cannot be empty.
- Title cannot be empty.
- Category must be selected or defaulted.

## 13.6 Prompt Search and Filter Flow

Searchable:

- Title
- Prompt body
- Tags
- Category
- Notes

Filters:

- Category
- Tags
- Difficulty
- Expected output type
- Archived status

## 13.7 Prompt Empty States

No prompts:

- Show “Create your first reusable prompt to begin consistent model testing.”
- Primary action: Create Prompt

No filter results:

- Show “No prompts match these filters.”
- Action: Clear Filters

## 13.8 Prompt Library UX Rules

- Prompt creation should be fast.
- Prompt metadata should be helpful but not burdensome.
- User should be able to run a battle from any prompt quickly.
- Ad-hoc prompts from Battle Arena should be savable back into the library.

---

# 14. Prompt Detail UX Flow

## 14.1 Prompt Detail Purpose

Prompt Detail lets the user review a saved prompt, understand how it has performed, and run it again.

## 14.2 Prompt Detail Layout

Recommended sections:

1. Header
2. Prompt body
3. Metadata
4. Evaluation criteria
5. Usage history
6. Battle results using this prompt
7. Actions

## 14.3 Prompt Detail Actions

Actions:

- Run Battle
- Edit Prompt
- Duplicate Prompt
- Archive Prompt
- Delete Prompt, if allowed

## 14.4 Run Prompt Flow

1. User clicks Run Battle.
2. Battle Arena opens.
3. Prompt is preselected.
4. User selects models.
5. User runs battle.

## 14.5 Usage History Flow

1. User views prior battles using prompt.
2. User sees winners and scores.
3. User opens any result detail.
4. User returns to prompt detail if needed.

---

# 15. Battle Arena UX Flow

## 15.1 Battle Arena Purpose

Battle Arena is the heart of the app.

It allows the user to configure and run a model comparison.

## 15.2 Battle Arena UX Goal

The user should be able to set up a serious test in under one minute if prompts and models already exist.

## 15.3 Battle Arena Layout

Recommended layout:

1. Header
2. Step indicator
3. Prompt selection area
4. Model selection area
5. Test settings area
6. Cost estimate area
7. Run Battle button

## 15.4 Battle Setup Step Indicator

Recommended steps:

1. Prompt
2. Models
3. Settings
4. Run
5. Evaluate
6. Reveal

The user should always know what step they are on.

## 15.5 Prompt Selection Flow

User has two options:

### Option A — Use Saved Prompt

1. User chooses Select Saved Prompt.
2. Prompt selector opens.
3. User searches or filters prompts.
4. User selects prompt.
5. Prompt preview appears.

### Option B — Write New Prompt

1. User chooses New Prompt.
2. User writes prompt body.
3. User optionally adds title/category.
4. User can choose:
   - Save to library now
   - Save after battle
   - Do not save to library

Even if not saved to library, the prompt must be saved with battle result.

## 15.6 Model Selection Flow

1. User opens model selector.
2. User searches or filters models.
3. User selects at least two models.
4. Selected models appear in selected model tray.
5. User can remove models.
6. User sees pricing summary.
7. App warns if expensive models are selected.

Recommended model selector fields:

- Model name
- Provider
- Price
- Context length
- Capability tags
- Decision status
- Favorite status

## 15.7 Model Selection Rules

- Minimum two models required.
- Recommended maximum for MVP: five models per battle.
- Archived models hidden by default.
- Rejected models can appear only if filter allows.
- Models over budget threshold trigger warning.
- If model pricing unavailable, show warning.

## 15.8 Test Settings Flow

User configures:

- Battle mode
- Scoring rubric
- Prompt category/use case
- Optional notes
- Blind mode on/off

MVP recommendation:

- Blind mode should be on by default.
- Single Prompt Battle should be the default mode.
- Rubric scoring should be simple by default.

## 15.9 Cost Estimate Flow

Before running battle, app displays:

- Number of selected models
- Prompt length estimate
- Model pricing summary
- Estimated total cost
- Budget warning, if applicable

If exact cost cannot be estimated:

- Show approximate or unavailable message.
- Do not block battle unless budget rule requires it.

## 15.10 Run Battle Flow

1. User clicks Run Battle.
2. App validates:
   - API key exists
   - Prompt exists
   - At least two models selected
   - Budget constraints satisfied
3. App shows confirmation if cost threshold is exceeded.
4. App sends prompt to selected models.
5. App displays Battle Running screen.
6. Each response completes, fails, or times out.
7. When enough responses complete, user proceeds to Blind Evaluation.

## 15.11 Battle Running Screen

During battle execution, show:

- Neutral progress indicator
- Number of responses completed
- Number of responses pending
- Failed responses count
- Cancel option if feasible

Do not show model names in blind mode.

Example:

- Response A: Running
- Response B: Completed
- Response C: Running
- Response D: Failed

But ensure these labels do not reveal final model identity before evaluation.

## 15.12 Battle Failure Rules

If one model fails:

- Mark that response as failed.
- Continue remaining model calls.
- Allow evaluation of successful responses if at least two responses completed.
- If fewer than two responses complete, mark battle as incomplete and allow retry.

## 15.13 Battle Arena Empty/Error States

No API key:

- “Connect OpenRouter before running battles.”

No models:

- “Load models before starting a battle.”

No prompts:

- “Create a prompt or write a new one here.”

Only one model selected:

- “Select at least two models for a battle.”

Budget exceeded:

- “This battle may exceed your budget settings. Confirm to continue.”

---

# 16. Blind Evaluation UX Flow

## 16.1 Blind Evaluation Purpose

The Blind Evaluation screen allows the user to judge outputs without model identity bias.

## 16.2 Entry Conditions

The user enters Blind Evaluation after:

- Battle has run
- Responses are available
- Model order has been randomized
- Model identities are hidden

## 16.3 Blind Evaluation Layout

Recommended layout:

1. Header with blind mode indicator
2. Prompt summary
3. Evaluation instructions
4. Response comparison area
5. Scoring/ranking controls
6. Notes fields
7. Submit Evaluation button

## 16.4 Blind Mode Indicator

Show a clear label:

> Blind Mode Active — model identities are hidden until evaluation is submitted.

This reinforces trust.

## 16.5 Prompt Summary

The prompt should be visible or collapsible.

Recommended:

- Show prompt title
- Show category
- Provide expandable prompt body

## 16.6 Response Display Options

For MVP, support:

- Stacked response cards
- Side-by-side comparison for desktop if practical
- Raw text
- Markdown preview
- Code block view
- HTML preview if applicable
- JSON validation if applicable

## 16.7 Response Card Contents

Each response card should show:

- Generic label: Response A, Response B, etc.
- Response status: Completed, Failed, Timed Out
- Response content
- Preview toggles
- Score controls
- Notes field

Do not show:

- Model name
- Provider
- Model ID
- Model logo
- Model-specific pricing
- Any identity clues

## 16.8 Scoring Flow

User can score each response using rubric.

Recommended MVP rubric:

- Accuracy
- Completeness
- Instruction Following
- Structure
- Practical Usefulness
- Cost Efficiency
- Speed

Scores may use 1–5 scale.

## 16.9 Judgment Flow

User must choose one final judgment:

- Winner
- Tie
- All Good
- All Bad
- Needs Retest
- Conditional Winner

The UX should not force a winner.

## 16.10 Winner Flow

1. User selects one response as winner.
2. User optionally adds reason.
3. User submits evaluation.
4. App reveals identities.
5. App saves result.

## 16.11 Tie Flow

1. User selects Tie.
2. User chooses two or more tied responses.
3. User optionally explains tie.
4. User submits.
5. App reveals identities.
6. App saves tie result.

## 16.12 All Good Flow

1. User selects All Good.
2. User optionally notes that all models were acceptable.
3. User submits.
4. App reveals identities.
5. App saves result.

## 16.13 All Bad Flow

1. User selects All Bad.
2. User optionally explains failure.
3. User submits.
4. App reveals identities.
5. App saves result.
6. Leaderboard should avoid rewarding all-bad results.

## 16.14 Needs Retest Flow

1. User selects Needs Retest.
2. User enters reason if possible.
3. User submits.
4. App reveals identities.
5. Battle is saved as inconclusive.
6. Leaderboard impact should be limited or excluded.

## 16.15 Conditional Winner Flow

1. User selects Conditional Winner.
2. User selects winning response.
3. User enters condition.
   - Example: “Best for speed, not best for depth.”
4. User submits.
5. App reveals identities.
6. App saves result with conditional label.

## 16.16 Submit Evaluation Rules

Before submission:

- User must choose final judgment.
- If rubric scoring is enabled, required score fields should be completed or intentionally skipped.
- App should warn if notes are empty but should not require notes.
- App should confirm that model identities will be revealed after submission.

## 16.17 Reveal Flow

1. User submits evaluation.
2. App locks evaluation.
3. App reveals model identities.
4. Response A becomes:
   - Response A — Model Name / Provider
5. Winner/tie/all-good/all-bad result remains visible.
6. App displays cost and timing.
7. User can continue to Result Detail or update model decisions.

## 16.18 Blind Evaluation UX Rules

- Never reveal identity early.
- Do not use provider-specific colors.
- Do not show selected model order.
- Do not reveal model-specific errors if they expose identity.
- Evaluation should be saved immediately after submission.
- User should not lose evaluation because of navigation or refresh.

---

# 17. Battle Result Detail UX Flow

## 17.1 Result Detail Purpose

The Result Detail page preserves the full record of a completed battle.

It should answer:

- What was tested?
- Which models participated?
- Which response won?
- Why did it win?
- How much did it cost?
- How long did it take?
- What decision should be made now?

## 17.2 Result Detail Layout

Recommended layout:

1. Result summary header
2. Prompt section
3. Final judgment section
4. Revealed response comparison
5. Score breakdown
6. Cost and timing section
7. Post-battle model decisions
8. Related actions

## 17.3 Result Summary Header

Show:

- Battle date/time
- Prompt title
- Category/use case
- Result status
- Winner/tie/all-good/all-bad/needs-retest
- Number of models tested
- Total cost
- Total duration

## 17.4 Revealed Response Cards

Each card should show:

- Response label
- Model name
- Provider
- Decision result
- Score
- Cost
- Speed
- Response content
- Notes

## 17.5 Post-Battle Decision Flow

After reveal, user can update model statuses.

Example actions:

- Approve winner
- Mark model as conditional
- Mark model as rejected
- Mark model as retest later
- Add note to model
- Add model to shortlist later

## 17.6 Result Detail Actions

Actions:

- Run same prompt again
- Start new battle with same models
- Start new battle with winning model
- Open prompt detail
- Open model detail
- View leaderboard
- View cost dashboard

## 17.7 Result Detail UX Rules

- Result should be read-only for historical integrity unless editing notes/status.
- Original prompt and responses should not be changed.
- Model decision notes can be updated.
- Cost and timing should remain tied to original battle.

---

# 18. Results History UX Flow

## 18.1 Results Page Purpose

The Results page allows the user to search and review historical battles.

## 18.2 Results Page Layout

Recommended layout:

1. Header
2. Search bar
3. Filters
4. Results table
5. Empty state
6. Pagination or infinite scroll if needed

## 18.3 Results Table Fields

Show:

- Date
- Prompt title
- Category
- Models tested
- Winner/result
- Cost
- Duration
- Status
- Actions

Actions:

- View Result
- Re-run
- Duplicate Setup

## 18.4 Results Filter Flow

Filters:

- Date range
- Prompt category
- Model
- Provider
- Result status
- Use case/project
- Cost range
- Battle mode

## 18.5 Results Search Flow

Search:

- Prompt title
- Prompt body
- Model name
- Notes
- Tags

## 18.6 Results Empty States

No results:

- “No battles have been completed yet.”
- Primary action: Start First Battle

No search results:

- “No results match your search.”
- Action: Clear Search

## 18.7 Results UX Rules

- Results should support learning over time.
- User should be able to quickly find past tests.
- Re-running an old setup should be easy.
- Inconclusive tests should be marked clearly.

---

# 19. Leaderboard UX Flow

## 19.1 Leaderboard Purpose

The Leaderboard helps the user identify which models are performing best.

It should answer:

- Which model is best overall?
- Which model is best for coding?
- Which model is best value?
- Which open-source model is strongest?
- Which model is fast but weak?
- Which expensive model is not worth it?

## 19.2 Leaderboard Layout

Recommended layout:

1. Header
2. Category tabs
3. Filter bar
4. Scoring explanation
5. Leaderboard table
6. Low-data warning
7. Empty state

## 19.3 Leaderboard Categories

Required MVP categories:

- Overall
- Coding
- Writing
- Design/UX
- Strategy
- Translation
- Low-Cost / Value
- Open-Source

## 19.4 Leaderboard Table Fields

Show:

- Rank
- Model name
- Provider
- Decision status
- Average score
- Win rate
- Tie rate
- Battles tested
- Average cost
- Average speed
- Best use case
- Confidence level

## 19.5 Confidence Level

Because a model with one good test should not look as trustworthy as a model with many strong tests, show confidence.

Example confidence labels:

- Low data
- Emerging signal
- Reliable
- Strong evidence

Possible rule:

- 1–2 battles: Low data
- 3–5 battles: Emerging signal
- 6–10 battles: Reliable
- 10+ battles: Strong evidence

## 19.6 Leaderboard Score Explanation

The user should be able to understand rankings.

Show simple explanation:

> Rankings are based on saved human evaluations, average score, win rate, cost efficiency, and speed. Models with limited test data are marked as low confidence.

## 19.7 Leaderboard Filters

Filters:

- Provider
- Open-source vs closed-source
- Free vs paid
- Decision status
- Minimum battles
- Date range
- Prompt category

## 19.8 Leaderboard Empty States

No battles:

- “Leaderboard will appear after completed battles.”
- Primary action: Start Battle

No category data:

- “No completed battles exist for this category yet.”
- Action: Run category battle

## 19.9 Leaderboard UX Rules

- Do not overstate certainty.
- Show low-data warnings.
- Make cost-to-quality visible.
- Allow models to be best in different categories.
- Do not make overall ranking the only decision signal.

---

# 20. Cost Dashboard UX Flow

## 20.1 Cost Dashboard Purpose

The Cost Dashboard gives the user spending visibility and budget discipline.

It should answer:

- How much have I spent?
- Which models cost the most?
- Which models provide best value?
- Which providers are consuming spend?
- Which task categories are expensive?
- Am I near my budget limit?

## 20.2 Cost Dashboard Layout

Recommended layout:

1. Header
2. Budget summary cards
3. Spend over time
4. Spend by model
5. Spend by provider
6. Spend by category/use case
7. Cost-to-quality table
8. Budget warnings

## 20.3 Budget Summary Cards

Show:

- Total spend
- Spend this month
- Monthly budget
- Budget used %
- Average cost per battle
- Best value model
- Most expensive model

## 20.4 Spend by Model Flow

User can view:

- Model name
- Provider
- Total spend
- Number of battles
- Average cost
- Average score
- Cost-to-quality ratio

User can sort by:

- Highest spend
- Lowest spend
- Best value
- Worst value
- Highest average score

## 20.5 Spend by Provider Flow

Show:

- Provider name
- Total spend
- Percent of total spend
- Number of models used
- Number of battles

## 20.6 Spend by Category Flow

Show spend by:

- Coding
- Writing
- Design/UX
- Strategy
- Translation
- Other categories

## 20.7 Budget Warning Flow

If user crosses warning threshold:

- Show banner on Dashboard and Costs page.
- Display exact threshold crossed.
- Suggest reviewing expensive models.

If hard stop is enabled:

- Battle Arena requires confirmation or blocks battle depending on user setting.

## 20.8 Cost Dashboard Empty States

No battles:

- “Cost data will appear after battles are completed.”
- Primary action: Start Battle

No budget:

- “Set a monthly budget to track usage discipline.”
- Action: Set Budget

## 20.9 Cost Dashboard UX Rules

- Cost should not be hidden behind charts.
- Value matters more than raw spend.
- Expensive is not always bad, but expensive without performance is a problem.
- Show estimates honestly.
- Make budget warnings clear but not dramatic.

---

# 21. Basic Preview UX Flow

## 21.1 Preview Purpose

Preview tools help the user evaluate model outputs more accurately.

## 21.2 Supported MVP Preview Types

- Raw text
- Markdown preview
- Code block view
- Basic HTML preview
- JSON validation

## 21.3 Preview Toggle Flow

Each response card can have tabs or toggles:

- Raw
- Markdown
- Code
- HTML
- JSON

Only relevant toggles should appear based on detected content or expected output type.

## 21.4 Markdown Preview Flow

1. User clicks Markdown.
2. App renders markdown.
3. User can return to Raw.

## 21.5 Code Block Flow

1. App detects code blocks.
2. User sees code block section.
3. User can copy code.
4. Language label appears if available.

## 21.6 HTML Preview Flow

1. User clicks HTML Preview.
2. App renders simple HTML in safe preview frame.
3. User can return to Raw.
4. Unsafe scripts should not execute.

## 21.7 JSON Validation Flow

1. User clicks Validate JSON.
2. App checks if output is valid JSON.
3. If valid, app formats JSON.
4. If invalid, app shows validation error.

## 21.8 Preview UX Rules

- Preview should support evaluation, not become the main app.
- Full React sandbox is not MVP.
- Unsafe HTML/script execution must be avoided.
- Raw output should always be available.

---

# 22. Error State UX Flows

## 22.1 Invalid API Key

Trigger:

- API key validation fails.

User sees:

- Clear error message.
- Retry option.
- Edit key option.

Suggested message:

> OpenRouter rejected this key. Check the key and try again.

## 22.2 Model Fetch Failure

Trigger:

- App cannot load model list.

User sees:

- Error banner.
- Retry button.
- Link to Settings if API key may be issue.

Suggested message:

> Models could not be loaded. Check your API key or try refreshing again.

## 22.3 Battle Model Failure

Trigger:

- One selected model fails during battle.

User sees during blind mode:

- Response C failed.
- Retry failed response if feasible.
- Continue if enough responses succeeded.

Do not reveal model name during blind evaluation.

## 22.4 Full Battle Failure

Trigger:

- No model returns usable response.

User sees:

- Battle failed.
- Retry battle.
- Return to setup.
- Review API key/settings.

## 22.5 Save Failure

Trigger:

- Prompt, notes, or result cannot be saved.

User sees:

- Clear error.
- Retry save.
- Avoid losing user-entered data.

## 22.6 Budget Block

Trigger:

- Battle exceeds hard budget settings.

User sees:

- Budget warning.
- Current spend.
- Estimated battle cost.
- Required confirmation or blocked action.

## 22.7 Empty Search Results

Trigger:

- Search/filter returns no results.

User sees:

- “No results match your filters.”
- Clear filters action.

---

# 23. Loading State UX Flows

## 23.1 API Key Validation Loading

Show:

- “Validating OpenRouter connection...”

## 23.2 Model Refresh Loading

Show:

- “Loading models from OpenRouter...”

## 23.3 Battle Running Loading

Show:

- “Running blind battle...”
- Completed count
- Pending count
- Failed count
- Neutral response labels

## 23.4 Saving Evaluation Loading

Show:

- “Saving evaluation and updating leaderboard...”

## 23.5 Cost Calculation Loading

Show:

- “Calculating cost records...”

## 23.6 Loading UX Rules

- Avoid silent waits.
- Show meaningful progress when possible.
- Do not reveal model identity in blind mode.
- Let user know what is happening.

---

# 24. Confirmation UX Flows

## 24.1 Expensive Battle Confirmation

Trigger:

- Estimated battle cost exceeds user threshold.

Confirmation should show:

- Estimated cost
- Budget remaining
- Selected model count
- Continue / Cancel buttons

## 24.2 Remove API Key Confirmation

Trigger:

- User removes API key.

Message:

> Removing your API key will prevent new model battles until another key is added.

## 24.3 Delete Prompt Confirmation

Trigger:

- User deletes prompt.

Message:

> This will delete the prompt from your library. Past battle results will remain unchanged.

## 24.4 Archive Model Confirmation

Trigger:

- User archives a model.

Message:

> Archived models will be hidden from default views but can be restored later.

## 24.5 Reset App Data Confirmation

Trigger:

- User resets app.

Message:

> This action may permanently remove prompts, battles, notes, and settings. Continue only if you are sure.

---

# 25. Mobile and Responsive UX Notes

The MVP should be optimized for desktop first because comparison workflows are easier on larger screens.

However, the app should remain usable on tablet and mobile.

## 25.1 Desktop

Best for:

- Battle comparison
- Side-by-side outputs
- Leaderboards
- Cost dashboard
- Model filtering

## 25.2 Tablet

Should support:

- Stacked comparison
- Collapsible filters
- Scrollable tables
- Simplified dashboard

## 25.3 Mobile

Should support:

- Reviewing dashboards
- Checking costs
- Viewing results
- Editing prompts
- Basic model browsing

Mobile should not be the primary optimized experience for deep side-by-side evaluation.

## 25.4 Responsive Rules

- Tables should become cards or horizontally scrollable.
- Filters should collapse into drawers.
- Response cards should stack vertically.
- Sticky action buttons may be used in Battle Arena.
- Long prompts and responses should be collapsible.

---

# 26. MVP UX Guardrails

The UX should avoid these MVP traps:

1. Do not make the app feel like a generic chatbot.
2. Do not hide cost.
3. Do not force a winner.
4. Do not reveal model identity early.
5. Do not overload dashboard with fake productivity charts.
6. Do not build public/social features.
7. Do not require too much metadata to create prompts.
8. Do not make model selection slower than necessary.
9. Do not overbuild preview sandbox.
10. Do not confuse business governance with model testing execution.

The app should stay disciplined and focused.

---

# 27. Recommended MVP User Journey Map

## Journey: First Successful Battle

| Step | User Action | System Response | UX Priority |
|---|---|---|---|
| 1 | Opens app | Shows setup prompt | Clarity |
| 2 | Adds API key | Validates key | Trust |
| 3 | Loads models | Displays model catalog | Confidence |
| 4 | Creates prompt | Saves prompt | Reusability |
| 5 | Selects models | Shows selected models and cost | Cost awareness |
| 6 | Runs battle | Shows neutral progress | Transparency |
| 7 | Reviews outputs | Shows anonymized responses | Blind integrity |
| 8 | Scores outputs | Captures judgment | Decision quality |
| 9 | Submits evaluation | Reveals identities | Reward / clarity |
| 10 | Saves result | Updates history and leaderboard | Learning |
| 11 | Reviews cost | Updates cost dashboard | Budget discipline |

---

# 28. Recommended Page-to-Page Flow Map

```text
Dashboard
 ├── Settings
 │    ├── Add / Validate API Key
 │    └── Budget Settings
 │
 ├── Models
 │    ├── Model Detail
 │    │    └── Add to Battle
 │    └── Battle Arena
 │
 ├── Prompts
 │    ├── Prompt Detail
 │    │    └── Run Battle
 │    └── Create Prompt
 │
 ├── Battle Arena
 │    ├── Prompt Selection
 │    ├── Model Selection
 │    ├── Run Battle
 │    ├── Blind Evaluation
 │    └── Battle Result Detail
 │
 ├── Results
 │    └── Battle Result Detail
 │         ├── Model Detail
 │         ├── Prompt Detail
 │         └── Run Similar Battle
 │
 ├── Leaderboard
 │    └── Model Detail
 │
 └── Costs
      ├── Model Detail
      └── Settings / Budget
```

---

# 29. Recommended Core Flow Diagram

```text
Start Battle
   ↓
Select or Write Prompt
   ↓
Select 2–5 Models
   ↓
Review Cost Estimate
   ↓
Run Battle
   ↓
Responses Generated
   ↓
Randomize and Hide Model Identities
   ↓
Blind Evaluation
   ↓
Score / Rank / Tie / All Good / All Bad / Needs Retest
   ↓
Submit Evaluation
   ↓
Reveal Model Identities
   ↓
Save Result
   ↓
Update:
   - Results History
   - Leaderboard
   - Model Detail
   - Cost Dashboard
   ↓
Post-Battle Decision:
   - Approve
   - Conditional
   - Reject
   - Retest Later
   - Specialized
```

---

# 30. Recommended UX Priority for Build

Build the UX in this order:

## Priority 1 — Setup and Model Access

- Settings
- API key validation
- Model loading
- Model Library

## Priority 2 — Prompt and Battle Core

- Prompt Library
- Battle Arena
- Model selector
- Prompt selector

## Priority 3 — Blind Evaluation

- Anonymized responses
- Scoring
- Judgment options
- Reveal flow

## Priority 4 — Saved Learning

- Results history
- Battle result detail
- Model test history
- Leaderboard

## Priority 5 — Cost Governance

- Cost dashboard
- Budget settings
- Cost warnings
- Cost-to-quality indicators

## Priority 6 — Polish

- Empty states
- Error states
- Preview toggles
- Responsive behavior
- Microcopy
- UX refinement

---

# 31. UAT-Relevant UX Scenarios

The UX should later be tested through UAT scenarios such as:

1. First-time user connects OpenRouter and loads models.
2. User creates first prompt.
3. User runs first blind battle.
4. User selects a winner.
5. User marks a tie.
6. User marks all responses bad.
7. User handles one failed model response.
8. User reviews result detail.
9. User updates model decision status.
10. User checks leaderboard.
11. User checks cost dashboard.
12. User sets budget threshold.
13. User receives expensive battle warning.
14. User searches past results.
15. User filters models by open-source and low cost.
16. User archives a model.
17. User restores an archived prompt.
18. User validates JSON output.
19. User previews markdown output.
20. User repeats a previous battle setup.

---

# 32. UX Success Criteria

The UX is successful if:

1. The user can complete a first battle without confusion.
2. The user understands when model identities are hidden.
3. The user can evaluate without brand bias.
4. The user can save and review historical results.
5. The user can identify best models by use case.
6. The user can see cost clearly.
7. The user can avoid expensive mistakes.
8. The user can reuse prompts easily.
9. The user can filter models quickly.
10. The app feels professional, serious, and focused.

---

# 33. Final UX Judgment

The most important UX moment is the blind battle loop.

If that loop feels clean, trustworthy, and fast, the app will be valuable.

The MVP should not chase every advanced feature.

The user experience must prove this one serious workflow:

> I can test models fairly, choose winners without bias, understand cost, and build a trusted model decision history.

That is the heart of Model Forge.
