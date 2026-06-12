# Model Forge — Functional Requirements Document

## Document Control

| Field | Value |
|---|---|
| Document Name | Model Forge — Functional Requirements Document |
| Version | 1.0 |
| Status | Draft |
| Product Type | Private AI Model Evaluation Platform |
| Primary User | Abdar |
| Source Artifact | `BUSINESS_REQUIREMENTS.md` |
| Recommended File Name | `FUNCTIONAL_REQUIREMENTS.md` |

---

# 1. Purpose

This Functional Requirements Document defines the required user-facing behavior for Model Forge.

It translates the business requirements into page-level and feature-level functions.

This document should guide design, development, QA, and UAT.

It does not define the final database schema, API architecture, framework choice, or detailed technical implementation. Those belong in the technical requirements document.

---

# 2. Product Summary

Model Forge is a private AI model evaluation platform connected to OpenRouter.

It allows the user to:

1. Connect an OpenRouter API key.
2. Browse available AI models.
3. Filter and review models by cost, provider, modality, capability, and status.
4. Save and manage reusable prompts.
5. Run the same prompt against multiple models.
6. Evaluate model outputs blindly.
7. Score, rank, tie, reject, or approve results.
8. Reveal model identities after scoring.
9. Save historical test results.
10. View leaderboards.
11. Track costs and budget usage.

The platform is not a general AI chat app. It is a model testing and decision-support system.

---

# 3. MVP Functional Scope

The MVP shall include the following functional areas:

1. App Shell and Navigation
2. Dashboard
3. Settings and OpenRouter API Key Management
4. Model Library
5. Model Detail Page
6. Prompt Library
7. Prompt Detail Page
8. Battle Arena
9. Blind Evaluation Workflow
10. Battle Result Detail Page
11. Results History
12. Leaderboard
13. Cost Dashboard
14. Model Notes and Decision Statuses
15. Basic Preview Support
16. Error Handling and Empty States

---

# 4. Global Application Requirements

## FR-GLOBAL-001 — App Layout

The application shall provide a consistent layout across all pages.

Required layout elements:

- App name/logo area
- Primary navigation
- Main content area
- Page title
- Page description or helper text
- Optional action area
- Responsive layout for desktop and tablet

Acceptance criteria:

- User can navigate between all MVP pages.
- Current page is visually indicated.
- Layout remains consistent across all pages.
- Important actions are easy to find.

## FR-GLOBAL-002 — Primary Navigation

The application shall include navigation links for all major areas.

Required navigation items:

1. Dashboard
2. Models
3. Prompts
4. Battle Arena
5. Results
6. Leaderboard
7. Costs
8. Settings

Acceptance criteria:

- User can access each major section from the navigation.
- Navigation labels are clear.
- Navigation does not include future features that are not built yet unless marked clearly as coming later.

## FR-GLOBAL-003 — Loading States

The application shall show loading states during asynchronous actions.

Examples:

- Fetching models
- Validating API key
- Running battles
- Saving prompts
- Loading results
- Refreshing cost data

Acceptance criteria:

- User receives feedback when an action is in progress.
- Loading states do not block unrelated navigation unless necessary.
- Long-running model tests show progress or active status.

## FR-GLOBAL-004 — Empty States

The application shall show helpful empty states when there is no data.

Examples:

- No models loaded yet
- No prompts created yet
- No battles run yet
- No leaderboard data yet
- No cost records yet

Acceptance criteria:

- Empty states explain why the page is empty.
- Empty states provide a clear next action.
- Empty states do not look like errors.

## FR-GLOBAL-005 — Error States

The application shall show clear error states when something fails.

Examples:

- Invalid API key
- OpenRouter request failed
- Model response failed
- Save failed
- Pricing unavailable
- Network issue

Acceptance criteria:

- Error message explains what failed.
- User is given a retry option when appropriate.
- Failed model response does not destroy the entire battle.
- Errors do not expose sensitive API key information.

---

# 5. Dashboard Requirements

## FR-DASH-001 — Dashboard Overview

The Dashboard shall provide a high-level summary of model testing activity.

Required KPI cards:

- Total battles run
- Total models tested
- Total prompts saved
- Total estimated spend
- Best overall model
- Best value model
- Best coding model
- Fastest model

Acceptance criteria:

- User can quickly understand overall testing activity.
- KPI cards display fallback states if insufficient data exists.
- Dashboard updates after new battles are saved.

## FR-DASH-002 — Recent Battles Section

The Dashboard shall show recent battles.

Required fields:

- Battle name or prompt title
- Date/time
- Number of models tested
- Winner or result status
- Estimated cost
- Link to result detail

Acceptance criteria:

- User can see the most recent battles.
- User can open a recent battle.
- Empty state appears if no battles exist.

## FR-DASH-003 — Top Models Section

The Dashboard shall show a short list of top-performing models.

Recommended fields:

- Rank
- Model name
- Provider
- Average score
- Win rate
- Best use case

Acceptance criteria:

- User can see top models without opening the full leaderboard.
- Top models are calculated from saved results.
- If no results exist, user is prompted to run a battle.

## FR-DASH-004 — Cost Snapshot

The Dashboard shall show a cost summary.

Required fields:

- Spend this month
- Monthly budget, if set
- Budget used percentage
- Most expensive model this month
- Best value model

Acceptance criteria:

- User can see whether spending is under control.
- Budget warning is visible if threshold is crossed.
- If no budget is set, user is prompted to set one.

---

# 6. Settings and API Key Requirements

## FR-SET-001 — API Key Input

The Settings page shall allow the user to add an OpenRouter API key.

Required fields:

- API key input
- Save button
- Validate/test connection button
- Key status indicator

Acceptance criteria:

- User can enter an API key.
- User can save the API key.
- API key is masked after entry.
- API key is not shown in full after saving.

## FR-SET-002 — API Key Validation

The application shall allow the user to validate the OpenRouter API key.

Acceptance criteria:

- User can test whether the API key works.
- Successful validation shows a success message.
- Failed validation shows a clear error.
- Validation does not expose the full key.

## FR-SET-003 — API Key Update

The Settings page shall allow the user to replace the saved API key.

Acceptance criteria:

- User can update the API key.
- Updated key can be validated.
- Existing key is replaced only after confirmation or successful save.

## FR-SET-004 — API Key Removal

The Settings page shall allow the user to remove the saved API key.

Acceptance criteria:

- User can remove the API key.
- User is warned that model testing will not work without a key.
- After removal, battle execution is disabled until a new key is added.

## FR-SET-005 — Budget Settings

The Settings page shall allow the user to configure budget rules.

Required fields:

- Monthly budget amount
- Warning threshold percentage
- Hard stop enabled/disabled
- Expensive model confirmation threshold

Acceptance criteria:

- User can set a monthly budget.
- User can set warning thresholds.
- User can choose whether to require confirmation before exceeding budget.
- Budget settings affect cost warnings and battle confirmations.

## FR-SET-006 — Default Preferences

The Settings page should allow the user to set default preferences.

Recommended preferences:

- Default battle mode
- Default scoring rubric
- Default model filter
- Default prompt category
- Default response display format

Acceptance criteria:

- User can update preferences.
- Preferences are applied to new battles or views where relevant.
- User can reset preferences to defaults.

---

# 7. Model Library Requirements

## FR-MODEL-001 — Model List Display

The Model Library shall display available models from OpenRouter.

Required fields per model card or row:

- Model name
- Provider
- Model ID
- Pricing summary
- Context length, if available
- Modality/capability tags
- Open-source or closed-source status, if known
- Free or paid status
- Favorite status
- Decision status

Acceptance criteria:

- User can view model list.
- Model data is readable and scannable.
- Missing metadata is handled gracefully.
- User can open a model detail page.

## FR-MODEL-002 — Refresh Model List

The Model Library shall allow the user to refresh model data from OpenRouter.

Acceptance criteria:

- User can manually refresh model list.
- App shows loading state during refresh.
- App shows success or error message after refresh.
- Existing user notes and decision statuses are preserved after refresh.

## FR-MODEL-003 — Model Search

The Model Library shall allow model search.

Searchable fields:

- Model name
- Provider
- Model ID
- Tags
- Notes, if feasible

Acceptance criteria:

- User can search by model name.
- Search results update clearly.
- User can clear search.

## FR-MODEL-004 — Model Filters

The Model Library shall support filtering.

Required MVP filters:

- Provider
- Free vs paid
- Open-source vs closed-source
- Capability/tag
- Favorite
- Archived
- Decision status
- Tested vs untested

Future filters:

- Context length range
- Input price range
- Output price range
- Modality
- Average score range
- Win rate range

Acceptance criteria:

- User can apply filters.
- User can combine filters.
- User can clear all filters.
- Active filters are visible.

## FR-MODEL-005 — Model Sorting

The Model Library shall allow sorting.

Required sort options:

- Name
- Provider
- Lowest input cost
- Lowest output cost
- Highest context length
- Highest average score
- Highest win rate
- Most recently tested
- Most used

Acceptance criteria:

- User can sort the model list.
- Sort order is visibly indicated.
- Sorting works with filters applied.

## FR-MODEL-006 — Favorite Model

The user shall be able to mark a model as favorite.

Acceptance criteria:

- User can favorite a model from list or detail page.
- Favorited models can be filtered.
- User can remove favorite status.

## FR-MODEL-007 — Archive Model

The user shall be able to archive a model.

Acceptance criteria:

- User can archive a model.
- Archived models are hidden by default or visually separated.
- User can view archived models through a filter.
- User can unarchive a model.

## FR-MODEL-008 — Model Decision Status

The user shall be able to assign a decision status to a model.

Allowed statuses:

- Unreviewed
- Approved
- Conditional
- Rejected
- Retest Later
- Specialized
- Archived

Acceptance criteria:

- User can assign or update status.
- Status appears in model list and detail page.
- Status can be used as a filter.
- Status changes are saved.

---

# 8. Model Detail Requirements

## FR-MODELDETAIL-001 — Model Overview

The Model Detail page shall show complete known information about the selected model.

Required sections:

- Overview
- Pricing
- Capabilities
- Personal notes
- Decision status
- Test history
- Performance summary

Acceptance criteria:

- User can view core model data.
- Missing values show as unavailable rather than breaking the page.
- User can return to Model Library.

## FR-MODELDETAIL-002 — Pricing Section

The Model Detail page shall show pricing data where available.

Required fields:

- Input token cost
- Output token cost
- Free/paid status
- Estimated average cost per battle if enough data exists
- Historical spend on this model if available

Acceptance criteria:

- Pricing is visible before model use.
- Unavailable pricing is clearly marked.
- Historical spend updates after battles.

## FR-MODELDETAIL-003 — Capability Section

The Model Detail page shall show model capabilities and tags.

Recommended fields:

- Text
- Code
- Vision
- Reasoning
- Long-context
- Summarization
- Translation
- Structured output
- Tool/function calling, if known

Acceptance criteria:

- Capabilities are shown as tags or grouped fields.
- User can manually add custom tags if metadata is incomplete.
- Custom tags appear in filters.

## FR-MODELDETAIL-004 — Personal Notes

The Model Detail page shall allow user notes.

Acceptance criteria:

- User can add notes.
- User can edit notes.
- Notes are saved.
- Notes are visible on the model detail page.
- Notes may optionally appear in search.

## FR-MODELDETAIL-005 — Test History

The Model Detail page shall show past battles involving the selected model.

Required fields:

- Battle date
- Prompt title
- Category
- Result status
- Score
- Cost
- Link to battle result

Acceptance criteria:

- User can see prior performance.
- User can open a battle result.
- Empty state appears if model has not been tested.

---

# 9. Prompt Library Requirements

## FR-PROMPT-001 — Prompt List Display

The Prompt Library shall display saved prompts.

Required fields:

- Prompt title
- Category
- Tags
- Difficulty
- Expected output type
- Last used date
- Number of battles used in
- Archived status

Acceptance criteria:

- User can view saved prompts.
- User can open prompt detail page.
- Empty state appears if no prompts exist.

## FR-PROMPT-002 — Create Prompt

The user shall be able to create a new prompt.

Required fields:

- Prompt title
- Prompt body
- Category

Optional fields:

- Tags
- Difficulty
- Expected output type
- Evaluation criteria
- Use case/project
- Notes

Acceptance criteria:

- User can create a prompt with required fields.
- Prompt body cannot be empty.
- Created prompt appears in Prompt Library.
- User can immediately use the prompt in Battle Arena.

## FR-PROMPT-003 — Edit Prompt

The user shall be able to edit an existing prompt.

Acceptance criteria:

- User can edit title, body, category, tags, and metadata.
- Changes are saved.
- Previous battle results are not changed retroactively unless explicitly designed later.
- User can cancel without saving.

## FR-PROMPT-004 — Duplicate Prompt

The user should be able to duplicate an existing prompt.

Acceptance criteria:

- User can create a copy of a prompt.
- Copied prompt can be edited before saving.
- Copied prompt is clearly distinguishable from original.

## FR-PROMPT-005 — Archive Prompt

The user shall be able to archive a prompt.

Acceptance criteria:

- User can archive a prompt.
- Archived prompts are hidden by default or clearly marked.
- User can view archived prompts.
- User can restore archived prompts.

## FR-PROMPT-006 — Prompt Search and Filters

The Prompt Library shall support search and filtering.

Required filters:

- Category
- Tags
- Difficulty
- Expected output type
- Archived status

Acceptance criteria:

- User can search prompts.
- User can filter prompts.
- User can clear search and filters.

---

# 10. Prompt Detail Requirements

## FR-PROMPTDETAIL-001 — Prompt Detail View

The Prompt Detail page shall show full prompt information.

Required sections:

- Prompt body
- Metadata
- Evaluation criteria
- Usage history
- Battle results using this prompt
- Action buttons

Acceptance criteria:

- User can review full prompt.
- User can edit prompt.
- User can run prompt in Battle Arena.
- User can see past battles using the prompt.

## FR-PROMPTDETAIL-002 — Run Prompt Action

The Prompt Detail page shall allow the user to start a battle using the prompt.

Acceptance criteria:

- User can click a run/test action.
- Battle Arena opens with the prompt preselected.
- User can then choose models and run battle.

---

# 11. Battle Arena Requirements

## FR-BATTLE-001 — Battle Setup

The Battle Arena shall allow the user to configure a model comparison.

Required setup elements:

- Prompt selector
- New prompt input option
- Model selector
- Battle mode selector
- Scoring rubric selector
- Optional project/use-case selector

Acceptance criteria:

- User can select a saved prompt.
- User can write a new prompt.
- User can select at least two models.
- User can see selected models before running.
- User cannot run battle without required fields.

## FR-BATTLE-002 — Model Selector

The Battle Arena shall include a model selection interface.

Functional requirements:

- Search models
- Filter models
- Select models
- Remove selected models
- Show pricing before selection
- Show key capability tags

Acceptance criteria:

- User can select two or more models.
- User can compare selected models before running.
- User can avoid expensive models based on visible pricing.
- User receives warning if selected model is expensive or over budget threshold.

## FR-BATTLE-003 — Battle Modes

The MVP shall support Single Prompt Battle.

Future modes may include:

- Head-to-head Duel
- Test Suite Battle
- Champion Mode
- Budget Mode

Acceptance criteria for MVP:

- Single Prompt Battle is available and functional.
- Future modes are not shown as active unless implemented.
- If shown, future modes are clearly marked as coming later.

## FR-BATTLE-004 — Run Battle

The application shall run the selected prompt against selected models.

Acceptance criteria:

- User can start battle.
- Each selected model receives the same prompt.
- App shows progress/loading state.
- Responses are captured separately.
- Model failures are captured without stopping all results.
- Token usage and cost are captured where available or estimated where possible.

## FR-BATTLE-005 — Battle Execution Status

The Battle Arena shall show execution status for each model without revealing model identity during blind mode.

Possible statuses:

- Waiting
- Running
- Completed
- Failed
- Timed out

Acceptance criteria:

- User can see that work is progressing.
- In blind mode, status should not reveal model identity.
- Failed responses are included as failed entries in evaluation.

## FR-BATTLE-006 — Save Ad-Hoc Prompt

If the user writes a new prompt in Battle Arena, the user shall be able to save it to the Prompt Library.

Acceptance criteria:

- User can save ad-hoc prompt before or after battle.
- User can add title and category.
- Saved prompt appears in Prompt Library.
- If not saved, prompt still remains attached to battle result.

---

# 12. Blind Evaluation Requirements

## FR-BLIND-001 — Randomized Response Labels

The application shall randomize response order and label outputs generically.

Example labels:

- Response A
- Response B
- Response C
- Response D
- Response E

Acceptance criteria:

- Output labels do not reveal model names.
- Model display order is randomized.
- Randomized mapping is saved internally.
- User cannot view model identity before submitting evaluation.

## FR-BLIND-002 — Blind Review Screen

The application shall show all model outputs for review.

Required elements:

- Prompt shown at top or collapsible
- Response cards
- Generic labels
- Response body
- Preview options
- Scoring inputs
- Notes field
- Submit evaluation button

Acceptance criteria:

- User can read each response clearly.
- User can compare responses side by side or stacked.
- User can add notes per response.
- User can score or rank outputs.

## FR-BLIND-003 — Winner Selection

The user shall be able to select a winning response.

Acceptance criteria:

- User can mark one response as winner.
- Winner cannot be revealed until evaluation is submitted.
- Winner is saved after submission.

## FR-BLIND-004 — Tie Selection

The user shall be able to mark a tie.

Acceptance criteria:

- User can select two or more tied responses.
- Tie result is saved.
- Leaderboard calculations account for ties.

## FR-BLIND-005 — All Good / All Bad

The user shall be able to mark all responses as good or all responses as bad.

Acceptance criteria:

- User can mark all good.
- User can mark all bad.
- Result is saved.
- Leaderboard handles all-good/all-bad outcomes appropriately.

## FR-BLIND-006 — Needs Retest

The user shall be able to mark a battle as inconclusive or needing retest.

Acceptance criteria:

- User can mark result as Needs Retest.
- Battle is saved with inconclusive status.
- Result does not distort leaderboard unless scoring rules explicitly include it.

## FR-BLIND-007 — Rubric Scoring

The application shall allow rubric-based scoring.

MVP scoring categories:

- Accuracy
- Completeness
- Instruction following
- Structure
- Practical usefulness
- Cost efficiency
- Speed

Acceptance criteria:

- User can score each response.
- Scoring scale is clear.
- Scores are saved.
- Overall score can be calculated.

## FR-BLIND-008 — Reveal Model Identities

After evaluation submission, the application shall reveal model identities.

Acceptance criteria:

- User submits evaluation.
- Model names are revealed.
- The response-to-model mapping is shown.
- Winner/tie/all-good/all-bad status remains visible.
- Result is saved to history.

---

# 13. Battle Result Detail Requirements

## FR-RESULTDETAIL-001 — Result Summary

The Battle Result Detail page shall summarize the completed battle.

Required fields:

- Battle date/time
- Prompt title/body
- Prompt category
- Models tested
- Result status
- Winner or tie
- Total estimated cost
- Total duration
- Scoring summary

Acceptance criteria:

- User can understand what happened in the battle.
- User can see which model produced each response after reveal.
- User can review scores and notes.

## FR-RESULTDETAIL-002 — Response Review

The Result Detail page shall show each response with revealed model identity.

Required elements:

- Model name
- Provider
- Response content
- Score
- Notes
- Cost
- Speed
- Status

Acceptance criteria:

- User can compare final revealed responses.
- User can see why a response won or lost.
- Failed model outputs are clearly shown.

## FR-RESULTDETAIL-003 — Post-Battle Model Decisions

The Result Detail page shall allow the user to update model decision statuses based on the result.

Examples:

- Approve winner for coding
- Mark loser as rejected
- Mark model as retest later
- Add notes to model profile

Acceptance criteria:

- User can update model notes/status from result page.
- Updates appear on Model Detail and Model Library.
- User can skip decision updates.

---

# 14. Results History Requirements

## FR-RESULTS-001 — Results List

The Results page shall list saved battles.

Required fields:

- Date
- Prompt title
- Category
- Number of models tested
- Winner/result
- Estimated cost
- Duration
- Link to detail page

Acceptance criteria:

- User can view saved battles.
- User can open a battle result.
- Empty state appears if no results exist.

## FR-RESULTS-002 — Results Filters

The Results page shall support filters.

Required filters:

- Date range
- Prompt category
- Model
- Provider
- Result status
- Use case/project
- Cost range

Acceptance criteria:

- User can filter results.
- User can clear filters.
- Filtered results update correctly.

## FR-RESULTS-003 — Results Search

The Results page shall support search.

Searchable fields:

- Prompt title
- Prompt body
- Model name
- Notes
- Tags

Acceptance criteria:

- User can search past battles.
- Search results show relevant battles.
- User can clear search.

---

# 15. Leaderboard Requirements

## FR-LEADER-001 — Overall Leaderboard

The Leaderboard page shall rank models based on saved evaluations.

Required fields:

- Rank
- Model name
- Provider
- Average score
- Win rate
- Tie rate
- Number of battles
- Average cost
- Average speed
- Best use case
- Decision status

Acceptance criteria:

- User can view ranked models.
- Rankings update after saved battles.
- Models with insufficient data are marked accordingly.

## FR-LEADER-002 — Category Leaderboards

The Leaderboard shall support category-specific rankings.

Required categories for MVP:

- Overall
- Coding
- Writing
- Design/UX
- Strategy
- Translation
- Low-cost/value
- Open-source

Acceptance criteria:

- User can switch leaderboard category.
- Ranking changes based on category.
- Empty state appears if no data exists for category.

## FR-LEADER-003 — Leaderboard Filters

The Leaderboard shall support filters.

Required filters:

- Provider
- Open-source vs closed-source
- Free vs paid
- Minimum number of battles
- Decision status
- Date range

Acceptance criteria:

- User can filter leaderboard.
- User can clear filters.
- Filters do not break rankings.

## FR-LEADER-004 — Leaderboard Score Explanation

The Leaderboard shall explain how rankings are calculated.

Acceptance criteria:

- User can view scoring explanation.
- Explanation includes score, win rate, cost, and speed factors.
- If score is preliminary due to low data, the platform indicates that.

---

# 16. Cost Dashboard Requirements

## FR-COST-001 — Cost Overview

The Cost Dashboard shall show cost usage.

Required fields:

- Total estimated spend
- Spend this month
- Monthly budget
- Budget used percentage
- Average cost per battle
- Most expensive model
- Best value model

Acceptance criteria:

- User can see overall cost.
- User can see monthly cost.
- User can see budget status.
- Empty state appears if no battles exist.

## FR-COST-002 — Cost by Model

The Cost Dashboard shall show spend by model.

Required fields:

- Model name
- Provider
- Total spend
- Number of battles
- Average cost per battle
- Average score
- Cost-to-quality ratio

Acceptance criteria:

- User can identify expensive models.
- User can compare cost against performance.
- User can sort by spend or value.

## FR-COST-003 — Cost by Provider

The Cost Dashboard shall show spend by provider.

Acceptance criteria:

- User can see provider-level spending.
- Provider cost totals are calculated from battle records.
- User can identify concentration of spending.

## FR-COST-004 — Cost by Category or Use Case

The Cost Dashboard shall show spend by prompt category or use case.

Acceptance criteria:

- User can see which work types are expensive.
- User can identify whether coding, writing, design, or other tests consume the most spend.

## FR-COST-005 — Budget Warnings

The application shall warn the user when budget thresholds are crossed.

Acceptance criteria:

- User sees warning at configured threshold.
- Warning appears before expensive battle if applicable.
- If hard stop is enabled, user must confirm before proceeding.

---

# 17. Basic Preview Requirements

## FR-PREVIEW-001 — Raw Text View

The platform shall always allow raw response viewing.

Acceptance criteria:

- User can view full raw response.
- Raw response preserves formatting where possible.

## FR-PREVIEW-002 — Markdown Preview

The platform shall support markdown preview.

Acceptance criteria:

- User can toggle markdown preview.
- Markdown headings, lists, tables, and code blocks render clearly.

## FR-PREVIEW-003 — Code Block View

The platform shall detect and display code blocks clearly.

Acceptance criteria:

- Code blocks are visually distinct.
- User can copy code blocks.
- Language label is shown where available.

## FR-PREVIEW-004 — Basic HTML Preview

The platform should support simple HTML preview.

Acceptance criteria:

- User can preview HTML output in a safe preview area.
- HTML preview does not compromise app security.
- User can return to raw view.

## FR-PREVIEW-005 — JSON Validation

The platform should support JSON validation for expected JSON outputs.

Acceptance criteria:

- User can validate whether output is valid JSON.
- Invalid JSON shows helpful error.
- Valid JSON can be formatted for readability.

---

# 18. Data Capture Requirements

## FR-DATA-001 — Battle Record

Each completed battle shall save a battle record.

Required data:

- Battle ID
- Date/time
- Prompt used
- Prompt category
- Models selected
- Randomized response mapping
- Responses
- Scores
- Judgment
- Notes
- Cost data
- Timing data
- Result status

Acceptance criteria:

- Battle record is saved after evaluation.
- Battle can be opened later.
- Battle includes enough data to explain result.

## FR-DATA-002 — Model Performance Record

Each battle shall update model performance records.

Recommended data:

- Number of battles
- Wins
- Ties
- Losses
- All-good count
- All-bad count
- Average score
- Average cost
- Average speed
- Best category
- Last tested date

Acceptance criteria:

- Leaderboard can be calculated.
- Model Detail page shows performance history.
- Performance updates after saved battle.

## FR-DATA-003 — Cost Record

Each model response shall capture cost information where possible.

Recommended data:

- Input tokens
- Output tokens
- Input cost
- Output cost
- Total cost
- Pricing used
- Provider/model
- Battle ID

Acceptance criteria:

- Cost Dashboard can summarize spend.
- Missing cost data is clearly marked or estimated.
- Cost data can be associated with battle and model.

---

# 19. Permissions and Access Requirements

## FR-ACCESS-001 — Single-User MVP

The MVP shall be built for a single private user.

Acceptance criteria:

- No public user registration is required for MVP unless needed by chosen stack.
- No team roles are required.
- No external sharing is required.

## FR-ACCESS-002 — Private Data

The app shall treat prompts, results, API keys, and notes as private.

Acceptance criteria:

- Private data is not publicly exposed.
- API keys are not displayed in plain text.
- User can delete sensitive data if needed.

---

# 20. Important Business Rules at Functional Level

## Rule 1 — No API Key, No Battle

If no valid OpenRouter API key exists, the user cannot run a battle.

## Rule 2 — Minimum Two Models

A battle requires at least two selected models.

## Rule 3 — Blind Reveal Lock

Model identities must remain hidden until evaluation is submitted.

## Rule 4 — No Forced Winner

User must be able to choose tie, all good, all bad, or needs retest.

## Rule 5 — Failed Models Do Not Cancel Entire Battle

If one model fails, other successful responses remain available for evaluation.

## Rule 6 — Prompt Must Be Saved With Result

Even if an ad-hoc prompt is not saved to the Prompt Library, it must be saved inside the battle result.

## Rule 7 — Costs Should Be Treated as Estimates When Needed

If exact cost is unavailable, estimated cost may be shown but must be labeled as estimated.

## Rule 8 — Archived Items Should Not Be Deleted by Default

Archived models and prompts should remain recoverable unless the user explicitly deletes them.

---

# 21. MVP User Flow

## Main End-to-End Flow

1. User opens app.
2. User goes to Settings.
3. User enters OpenRouter API key.
4. User validates API key.
5. User goes to Models.
6. User refreshes model list.
7. User filters models.
8. User goes to Prompts.
9. User creates or selects a prompt.
10. User goes to Battle Arena.
11. User selects prompt.
12. User selects two to five models.
13. User reviews cost warning if needed.
14. User starts battle.
15. App runs prompt against models.
16. App shows anonymized responses.
17. User reviews outputs.
18. User scores or ranks outputs.
19. User submits evaluation.
20. App reveals model identities.
21. App saves result.
22. App updates leaderboard.
23. App updates cost dashboard.
24. User reviews result history.

---

# 22. MVP Completion Criteria

The functional MVP is complete when the following can be done without manual workaround:

1. API key can be added and validated.
2. Model list can be loaded.
3. Models can be searched, filtered, and opened.
4. Prompts can be created, edited, and reused.
5. Battle Arena can run one prompt against multiple models.
6. Blind response display works.
7. User can score and judge outputs.
8. Model identities reveal only after submission.
9. Results are saved and reviewable.
10. Leaderboard updates from results.
11. Cost dashboard updates from usage.
12. Model notes and decision statuses can be saved.

---

# 23. Out-of-Scope Functional Items for MVP

The following are intentionally excluded from MVP:

- Multi-user role management
- Public accounts
- Client portals
- Social sharing
- Public leaderboard
- Full React/Tailwind live sandbox
- Full file upload testing
- Automated browser testing of generated apps
- Advanced AI judge
- Regression test suite execution
- Model recommendation engine
- Exportable PDF reports
- Payment system
- Mobile-native app
- Browser extension
- Team collaboration
- Workspace-level permissions

---

# 24. Next Recommended Artifact

After this Functional Requirements Document, the next recommended project artifact is:

`UX_FLOW.md`

The UX Flow document should define:

- Page-to-page navigation
- User journey maps
- Core interaction flows
- Battle Arena flow
- Blind testing flow
- Empty/error/loading states
- First-time user setup flow

After UX Flow, the project can move into:

1. Design page list
2. Wireframe/image design prompts
3. Technical requirements
4. Data model
5. UAT test plan
6. `agent.md` build orchestration file

---

# 25. Final Functional Judgment

The functional scope is strong and buildable.

The key is to protect the MVP from unnecessary expansion.

The first working version should prove one core loop:

> Select prompt → select models → run blind battle → score results → reveal identities → save result → update leaderboard and cost dashboard.

If that loop works well, the app will be genuinely useful.
