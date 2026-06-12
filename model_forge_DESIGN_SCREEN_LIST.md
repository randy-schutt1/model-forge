# Model Forge — Design Screen List

## Document Control

| Field | Value |
|---|---|
| Document Name | Model Forge — Design Screen List |
| Version | 1.0 |
| Status | Draft |
| Product Type | Private AI Model Evaluation Platform |
| Primary User | Abdar |
| Source Artifacts | `BUSINESS_REQUIREMENTS.md`, `FUNCTIONAL_REQUIREMENTS.md`, `UX_FLOW.md` |
| Recommended File Name | `DESIGN_SCREEN_LIST.md` |

---

# 1. Purpose

This document defines the full design inventory for Model Forge.

It lists every screen, page, modal, state, and reusable component that should be designed before development begins.

The purpose is to prevent vague build instructions and make sure the visual design phase covers the full MVP experience.

This is not the visual design itself. It is the list of what must be designed.

---

# 2. Design Principle

Model Forge should feel like a serious AI model evaluation command center.

The design should communicate:

- Precision
- Discipline
- Trust
- Cost awareness
- Technical confidence
- Clear comparison
- Professional execution
- Evidence-based decision-making

It should not feel like:

- A generic chatbot
- A toy benchmark site
- A social leaderboard
- A cluttered analytics dashboard
- A flashy but unfocused AI wrapper

The design must support one central workflow:

> Select prompt → select models → run blind battle → evaluate outputs → reveal identities → save result → update leaderboard and cost dashboard.

---

# 3. MVP Design Scope

The MVP design package should include:

1. Global app shell
2. Dashboard
3. First-time setup state
4. Settings / API key page
5. Model Library
6. Model Detail
7. Prompt Library
8. Prompt Detail
9. Create/Edit Prompt
10. Battle Arena setup
11. Battle running state
12. Blind Evaluation screen
13. Reveal / Completed Battle screen
14. Battle Result Detail
15. Results History
16. Leaderboard
17. Cost Dashboard
18. Empty states
19. Error states
20. Confirmation modals
21. Reusable components

---

# 4. Primary Screens to Design

## 4.1 Screen 01 — App Shell / Global Layout

### Purpose

Defines the persistent application structure.

### Must Include

- App logo/name: Model Forge
- Left sidebar or top navigation
- Main content region
- Active navigation state
- User/status area
- API connection status indicator
- Budget status indicator
- Responsive layout consideration

### Navigation Items

- Dashboard
- Models
- Prompts
- Battle Arena
- Results
- Leaderboard
- Costs
- Settings

### Design Notes

This is the frame that all other pages sit inside. It should be clean and professional, with enough structure to feel like a real command center.

---

## 4.2 Screen 02 — Dashboard / Normal State

### Purpose

Shows the user the current state of model testing activity.

### Must Include

KPI cards:

- Total Battles Run
- Models Tested
- Prompts Saved
- Estimated Spend
- Best Overall Model
- Best Value Model
- Best Coding Model
- Fastest Model

Sections:

- Recent Battles
- Top Models
- Cost Snapshot
- Suggested Next Actions

Primary actions:

- Start New Battle
- Browse Models
- Create Prompt
- View Leaderboard

### Design Notes

The dashboard should not be overloaded. It should feel useful immediately and guide the user toward the next meaningful action.

---

## 4.3 Screen 03 — Dashboard / First-Time Setup State

### Purpose

Guides a new user with no API key, no models, and no test data.

### Must Include

- Welcome/setup message
- Explanation that OpenRouter connection is required
- Primary button: Connect OpenRouter
- Secondary button: Learn How This Works
- Setup progress checklist:
  - Connect API key
  - Load models
  - Create first prompt
  - Run first battle

### Design Notes

This state should prevent the app from feeling broken when empty.

---

## 4.4 Screen 04 — Dashboard / No Battles Yet State

### Purpose

Shows dashboard after setup but before any battles.

### Must Include

- Models loaded status
- Prompts status
- Empty leaderboard preview
- Primary action: Run First Battle
- Secondary action: Create Prompt
- Helpful explanation that results appear after completed battles

---

## 4.5 Screen 05 — Settings / API Key and Preferences

### Purpose

Lets the user manage OpenRouter connection and platform preferences.

### Must Include

Sections:

1. OpenRouter Connection
2. Budget Settings
3. Default Battle Preferences
4. Data and Privacy
5. Danger Zone

OpenRouter Connection fields:

- API key input
- Masked saved key display
- Validate Key button
- Save Key button
- Replace Key action
- Remove Key action
- Connection status indicator

Budget fields:

- Monthly budget
- Warning threshold
- Hard stop toggle
- Expensive model confirmation threshold

Default preferences:

- Default battle mode
- Default scoring rubric
- Default model filters
- Default prompt category
- Default response view

Danger Zone actions:

- Remove API key
- Delete battle history
- Reset app data

### Design Notes

Settings should feel safe and controlled. Destructive actions should be visually separated.

---

## 4.6 Screen 06 — Model Library / Table View

### Purpose

Allows user to browse, search, filter, and manage OpenRouter models.

### Must Include

Header:

- Page title
- Description
- Refresh Models button

Search/filter area:

- Search bar
- Provider filter
- Free/Paid filter
- Open-source/Closed-source filter
- Capability filter
- Favorite filter
- Archived filter
- Decision status filter
- Tested/Ungested filter
- Clear filters action

Model table columns:

- Model name
- Provider
- Model ID
- Pricing
- Context length
- Capability tags
- Free/Paid
- Open/Closed
- Decision status
- Tested status
- Favorite
- Actions

Actions:

- View Details
- Add to Battle
- Favorite
- Archive
- Update Status

### Design Notes

This screen must be scannable. Pricing and decision status should be visible without opening the detail page.

---

## 4.7 Screen 07 — Model Library / Card View

### Purpose

Alternative browsing view for models.

### Must Include

Each card:

- Model name
- Provider
- Pricing summary
- Capability tags
- Context length
- Open/closed label
- Free/paid label
- Decision status
- Favorite icon
- Add to Battle button
- View Details button

### Design Notes

Card view may be useful for visual browsing, while table view is better for dense comparison. If only one is designed for MVP, prioritize table view.

---

## 4.8 Screen 08 — Model Library / Empty State

### Purpose

Handles no loaded models or no filter results.

### Variants

1. No API key
2. API key exists, no models loaded
3. No models match filters

### Must Include

- Clear explanation
- Primary next action
- Secondary recovery action where relevant

Examples:

- Connect OpenRouter
- Load Models
- Clear Filters

---

## 4.9 Screen 09 — Model Detail

### Purpose

Shows complete profile for one model.

### Must Include

Header:

- Model name
- Provider
- Model ID
- Favorite
- Decision status
- Add to Battle button

Sections:

1. Overview
2. Pricing
3. Capabilities
4. Personal Notes
5. Performance Summary
6. Test History

Pricing:

- Input token cost
- Output token cost
- Free/Paid
- Average cost per battle
- Historical spend

Performance:

- Battles tested
- Average score
- Win rate
- Tie rate
- Average speed
- Best use case
- Confidence level

Test History:

- Date
- Prompt
- Category
- Result
- Score
- Cost
- Link to result

### Design Notes

This page should help answer: “Should I use this model or not?”

---

## 4.10 Screen 10 — Prompt Library

### Purpose

Allows the user to manage reusable prompts.

### Must Include

Header:

- Page title
- Description
- Create Prompt button

Search/filter area:

- Search bar
- Category filter
- Tags filter
- Difficulty filter
- Expected output type filter
- Archived filter

Prompt table/card fields:

- Prompt title
- Category
- Tags
- Difficulty
- Expected output type
- Last used
- Battle count
- Archived status
- Actions

Actions:

- View
- Edit
- Duplicate
- Run Battle
- Archive

### Design Notes

Prompt creation and reuse should feel lightweight. Do not make this overly complex.

---

## 4.11 Screen 11 — Prompt Library / Empty State

### Purpose

Guides user when no prompts exist.

### Must Include

- Explanation that prompts create consistent tests
- Primary action: Create First Prompt
- Secondary action: Start Battle With New Prompt

---

## 4.12 Screen 12 — Create Prompt

### Purpose

Allows user to create a reusable prompt.

### Must Include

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

Actions:

- Save Prompt
- Save and Run Battle
- Cancel

### Validation States

- Missing title
- Missing prompt body
- Missing category

### Design Notes

The form should be clear but not heavy. Prompt body should have enough space.

---

## 4.13 Screen 13 — Edit Prompt

### Purpose

Allows user to edit an existing prompt.

### Must Include

Same fields as Create Prompt.

Additional UX:

- Save Changes
- Cancel
- Duplicate Prompt
- Archive Prompt

### Design Notes

Editing should not alter past battle records retroactively.

---

## 4.14 Screen 14 — Prompt Detail

### Purpose

Shows full prompt record and testing history.

### Must Include

Header:

- Prompt title
- Category
- Tags
- Run Battle button
- Edit button

Sections:

1. Prompt body
2. Metadata
3. Evaluation criteria
4. Usage history
5. Battle results using this prompt

Usage history fields:

- Date
- Models tested
- Winner/result
- Score
- Cost
- Link to result

### Design Notes

This page should make it easy to reuse a strong prompt.

---

## 4.15 Screen 15 — Battle Arena / Setup

### Purpose

Allows user to configure a model battle.

### Must Include

Step indicator:

1. Prompt
2. Models
3. Settings
4. Run
5. Evaluate
6. Reveal

Prompt selection:

- Select saved prompt
- Write new prompt
- Prompt preview
- Save ad-hoc prompt option

Model selection:

- Search models
- Filter models
- Selected models tray
- Pricing summary
- Minimum two models
- Recommended maximum five models

Settings:

- Battle mode
- Scoring rubric
- Use case/category
- Notes
- Blind mode toggle, default on

Cost estimate:

- Number of models
- Estimated prompt length
- Estimated total cost
- Budget warning if applicable

Primary action:

- Run Battle

### Design Notes

This is one of the most important screens. It should be clear, step-based, and not overwhelming.

---

## 4.16 Screen 16 — Model Selector Modal / Drawer

### Purpose

Allows model selection inside Battle Arena.

### Must Include

- Search
- Filters
- Model list
- Pricing
- Capability tags
- Decision status
- Add/remove selection
- Selected count
- Confirm selection button

### Design Notes

This should feel faster than going back to the full Model Library.

---

## 4.17 Screen 17 — Prompt Selector Modal / Drawer

### Purpose

Allows prompt selection inside Battle Arena.

### Must Include

- Search
- Category filter
- Prompt list
- Prompt preview
- Select prompt button
- Create new prompt shortcut

### Design Notes

The user should not have to leave Battle Arena to select a prompt.

---

## 4.18 Screen 18 — Battle Arena / Cost Warning Confirmation

### Purpose

Warns before an expensive battle runs.

### Must Include

- Estimated battle cost
- Monthly budget used
- Budget remaining
- Models selected count
- Continue button
- Cancel button

### Design Notes

This supports amanah and budget discipline. It should not shame the user, but it should make spending intentional.

---

## 4.19 Screen 19 — Battle Running State

### Purpose

Shows progress while selected models generate responses.

### Must Include

- Battle running title
- Neutral progress indicator
- Completed count
- Pending count
- Failed count
- Generic response statuses:
  - Response A pending
  - Response B running
  - Response C completed
  - Response D failed
- Cancel option if feasible
- Message explaining model identities are hidden

### Design Notes

In blind mode, do not reveal model identities, provider names, logos, pricing clues, or selected order.

---

## 4.20 Screen 20 — Blind Evaluation

### Purpose

Allows user to judge outputs without seeing model identities.

### Must Include

Header:

- Blind Mode Active indicator
- Prompt title/category
- Expandable prompt body

Response comparison:

- Response A/B/C/D/E cards
- Raw text view
- Markdown preview
- Code block view
- HTML preview if applicable
- JSON validation if applicable
- Notes per response

Scoring:

- Accuracy
- Completeness
- Instruction Following
- Structure
- Practical Usefulness
- Cost Efficiency
- Speed

Judgment options:

- Winner
- Tie
- All Good
- All Bad
- Needs Retest
- Conditional Winner

Primary action:

- Submit Evaluation

### Design Notes

This is the core UX moment. It must feel fair, serious, and protected from bias.

---

## 4.21 Screen 21 — Blind Evaluation / Side-by-Side Desktop Layout

### Purpose

Supports easier comparison on large screens.

### Must Include

- 2–5 response columns or comparison grid
- Sticky prompt summary
- Sticky scoring/judgment panel if practical
- Horizontal scroll if needed

### Design Notes

This may be challenging but valuable. If too complex, stack cards for MVP and add side-by-side later.

---

## 4.22 Screen 22 — Blind Evaluation / Stacked Layout

### Purpose

Supports smaller screens or simpler MVP comparison.

### Must Include

- Response cards stacked vertically
- Score controls inside each card
- Final judgment section at bottom
- Sticky submit button if practical

### Design Notes

This is likely the best MVP layout because it is simpler and responsive.

---

## 4.23 Screen 23 — Reveal / Evaluation Submitted State

### Purpose

Shows model identities after scoring is submitted.

### Must Include

- Confirmation that evaluation was saved
- Revealed mapping:
  - Response A → Model name / Provider
  - Response B → Model name / Provider
- Winner/tie/all-good/all-bad status
- Score summary
- Cost summary
- Timing summary
- Actions:
  - View Full Result
  - Update Model Decisions
  - Run Another Battle
  - View Leaderboard

### Design Notes

This should feel like the payoff moment. The user made a blind decision, now the system reveals the truth.

---

## 4.24 Screen 24 — Battle Result Detail

### Purpose

Shows full historical record of a completed battle.

### Must Include

Summary:

- Battle date/time
- Prompt title/body
- Category/use case
- Result status
- Winner/tie/all-good/all-bad/needs-retest
- Total cost
- Total duration

Revealed responses:

- Response label
- Model name
- Provider
- Score
- Cost
- Speed
- Notes
- Response content

Post-battle decisions:

- Approve model
- Conditional
- Reject
- Retest later
- Specialized
- Add note

Actions:

- Run same prompt again
- Run same models again
- Open prompt detail
- Open model detail
- View leaderboard
- View costs

### Design Notes

This page should preserve historical integrity. Original prompt and responses should not be casually editable.

---

## 4.25 Screen 25 — Results History

### Purpose

Allows user to search and review all saved battles.

### Must Include

Header:

- Page title
- Description
- Start New Battle button

Search/filter:

- Search
- Date range
- Prompt category
- Model
- Provider
- Result status
- Use case/project
- Cost range

Results table:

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

### Design Notes

This page is the memory bank of the platform.

---

## 4.26 Screen 26 — Results History / Empty State

### Purpose

Handles no completed battles.

### Must Include

- Explanation
- Primary action: Start First Battle
- Secondary action: Create Prompt

---

## 4.27 Screen 27 — Leaderboard / Overall

### Purpose

Ranks models based on saved evaluations.

### Must Include

Header:

- Page title
- Description
- Scoring explanation link/button

Category tabs:

- Overall
- Coding
- Writing
- Design/UX
- Strategy
- Translation
- Low-Cost / Value
- Open-Source

Filters:

- Provider
- Open/closed
- Free/paid
- Decision status
- Minimum battles
- Date range

Leaderboard table:

- Rank
- Model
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

### Design Notes

Confidence level is important. A model with one win should not look more trustworthy than a model with ten consistent wins.

---

## 4.28 Screen 28 — Leaderboard / Category View

### Purpose

Shows rankings for a selected category like Coding or Low-Cost.

### Must Include

Same base layout as Overall Leaderboard, but filtered by selected category.

### Design Notes

Make it clear that category rankings can differ from overall ranking.

---

## 4.29 Screen 29 — Leaderboard / Empty State

### Purpose

Handles no ranking data.

### Must Include

- Explanation that leaderboard requires completed battles
- Primary action: Run Battle
- Optional action: Create Prompt

---

## 4.30 Screen 30 — Leaderboard Score Explanation Modal

### Purpose

Explains how rankings are calculated.

### Must Include

- Average score explanation
- Win rate explanation
- Cost efficiency explanation
- Speed explanation
- Confidence level explanation
- Low-data warning explanation

### Design Notes

This prevents false certainty and helps the user trust the rankings.

---

## 4.31 Screen 31 — Cost Dashboard

### Purpose

Tracks spend, budget, and cost-to-quality.

### Must Include

Budget summary cards:

- Total spend
- Spend this month
- Monthly budget
- Budget used percentage
- Average cost per battle
- Best value model
- Most expensive model

Sections:

- Spend over time
- Spend by model
- Spend by provider
- Spend by category/use case
- Cost-to-quality table
- Budget warnings

### Design Notes

This screen should be very practical. The user should immediately see if spending is controlled.

---

## 4.32 Screen 32 — Cost Dashboard / No Budget State

### Purpose

Encourages user to set a budget.

### Must Include

- Message explaining value of monthly budget
- Primary action: Set Budget
- Secondary action: Continue Without Budget

---

## 4.33 Screen 33 — Cost Dashboard / No Cost Data State

### Purpose

Handles no battles or cost records.

### Must Include

- Explanation that costs appear after battles
- Primary action: Start Battle

---

# 5. Modal and Drawer Designs

## 5.1 Modal 01 — Confirm Remove API Key

### Must Include

- Warning title
- Explanation
- Cancel button
- Remove Key button

## 5.2 Modal 02 — Confirm Expensive Battle

### Must Include

- Estimated cost
- Budget remaining
- Models selected
- Continue button
- Cancel button

## 5.3 Modal 03 — Confirm Delete Prompt

### Must Include

- Prompt title
- Explanation that past results remain
- Delete button
- Cancel button

## 5.4 Modal 04 — Confirm Archive Model

### Must Include

- Model name
- Explanation that model can be restored
- Archive button
- Cancel button

## 5.5 Modal 05 — Confirm Reset App Data

### Must Include

- Serious warning
- List of data affected
- Confirmation field if desired
- Reset button
- Cancel button

## 5.6 Modal 06 — Scoring Explanation

### Must Include

- Rubric categories
- Score scale
- How overall score is calculated
- Note that human judgment remains primary

## 5.7 Modal 07 — Leaderboard Calculation Explanation

### Must Include

- Average score
- Win rate
- Tie rate
- Cost efficiency
- Speed
- Confidence level

## 5.8 Drawer 01 — Quick Model Selector

### Used In

- Battle Arena

## 5.9 Drawer 02 — Quick Prompt Selector

### Used In

- Battle Arena

## 5.10 Drawer 03 — Quick Model Notes / Decision Update

### Used In

- Model Detail
- Battle Result Detail

---

# 6. Reusable Components to Design

## 6.1 Navigation Components

- Sidebar navigation
- Top navigation, if used
- Active nav item
- Collapsed nav state
- Mobile nav drawer

## 6.2 Status Components

- API connected badge
- API disconnected badge
- Budget healthy badge
- Budget warning badge
- Budget exceeded badge
- Blind mode badge
- Revealed mode badge

## 6.3 KPI Components

- KPI card
- KPI card with trend
- KPI card empty state
- KPI card warning state

## 6.4 Table Components

- Data table
- Sortable column
- Filterable table
- Empty table state
- Row actions menu
- Pagination

## 6.5 Filter Components

- Search input
- Filter chips
- Filter drawer
- Clear filters button
- Multi-select filter
- Date range filter
- Cost range filter

## 6.6 Model Components

- Model row
- Model card
- Model status badge
- Model capability tags
- Model pricing badge
- Model favorite icon
- Model decision dropdown
- Add to Battle button

## 6.7 Prompt Components

- Prompt row
- Prompt card
- Prompt category badge
- Prompt tag pills
- Prompt difficulty badge
- Prompt body preview
- Prompt action menu

## 6.8 Battle Components

- Step indicator
- Selected model tray
- Prompt preview card
- Cost estimate card
- Battle settings card
- Run Battle button
- Battle progress tracker
- Generic response status card

## 6.9 Evaluation Components

- Response card
- Response preview tabs
- Rubric scoring control
- Winner selector
- Tie selector
- All Good option
- All Bad option
- Needs Retest option
- Conditional Winner option
- Notes field
- Submit Evaluation button

## 6.10 Result Components

- Result summary card
- Revealed response card
- Score breakdown table
- Cost breakdown card
- Post-battle decision panel

## 6.11 Cost Components

- Budget progress bar
- Spend by model table
- Spend by provider table
- Cost-to-quality metric
- Cost warning banner
- Budget setting card

## 6.12 Form Components

- Text input
- Password/API key input
- Textarea
- Select dropdown
- Multi-select
- Toggle
- Radio group
- Checkbox group
- Number input
- Save/cancel action row
- Validation message

## 6.13 Feedback Components

- Toast notification
- Success banner
- Error banner
- Warning banner
- Loading skeleton
- Spinner
- Confirmation modal
- Empty state card

---

# 7. Required Design States

Each major screen should consider these states:

## 7.1 Loading States

- Dashboard loading
- Model list loading
- Prompt list loading
- Battle running
- Evaluation saving
- Cost dashboard loading

## 7.2 Empty States

- No API key
- No models loaded
- No prompts
- No battles
- No leaderboard data
- No cost data
- No search results
- No filter results

## 7.3 Error States

- Invalid API key
- Model fetch failed
- Battle failed
- One model failed
- Save failed
- Cost calculation failed
- Preview failed

## 7.4 Success States

- API key validated
- Models loaded
- Prompt saved
- Battle completed
- Evaluation submitted
- Result saved
- Model status updated
- Budget saved

## 7.5 Confirmation States

- Expensive battle
- Remove API key
- Delete prompt
- Archive model
- Reset app data

---

# 8. Design Priority Order

Design should happen in this order:

## Priority 1 — Core Shell and Setup

1. App Shell
2. Dashboard first-time setup
3. Settings / API key
4. Model Library

## Priority 2 — Core Testing Loop

5. Prompt Library
6. Create Prompt
7. Battle Arena setup
8. Model selector
9. Prompt selector
10. Battle running state

## Priority 3 — Blind Evaluation and Reveal

11. Blind Evaluation
12. Reveal state
13. Battle Result Detail

## Priority 4 — Memory and Governance

14. Results History
15. Leaderboard
16. Model Detail
17. Prompt Detail
18. Cost Dashboard

## Priority 5 — Supporting States and Components

19. Empty states
20. Error states
21. Confirmation modals
22. Reusable components
23. Responsive views

---

# 9. Recommended Visual Theme Direction

This is not final visual design, but the design should likely use:

## Theme Feel

- Dark professional interface or clean light interface with strong contrast
- Command-center feel
- Serious benchmark tool energy
- Minimal visual noise
- Strong information hierarchy

## Possible Color Direction

Recommended direction:

- Deep charcoal / near black base
- Electric blue or cyan accents for intelligence/testing
- Green for approved/success/value
- Amber for warnings/cost caution
- Red only for destructive actions or serious risk
- Neutral grays for model cards and tables

## Typography Feel

- Clean sans-serif
- Strong headings
- Compact but readable tables
- Clear monospace styling for code/model IDs

## Visual Motifs

- Arena / forge / testing lab concept
- Model comparison cards
- Neutral blind labels
- Cost governance indicators
- Confidence and evidence badges

---

# 10. Screens Not Needed for MVP

Do not design these yet unless the project expands:

- Public marketing homepage
- Pricing page
- Login/register for multi-user SaaS
- Team management
- Organization settings
- Client portal
- Public leaderboard
- Social sharing page
- Full AI chat interface
- Agent builder
- Workflow automation builder
- Mobile-native app screens
- Browser extension UI
- Full React sandbox editor
- Payment checkout

These may distract from the core MVP.

---

# 11. Final Design Judgment

The design phase should focus on the testing loop first.

The most important screens are:

1. Battle Arena setup
2. Blind Evaluation
3. Reveal / Result Detail
4. Model Library
5. Cost Dashboard
6. Leaderboard

If those screens are strong, the product will feel real.

The visual design must make the user feel:

> I can test models fairly, control cost, compare outputs clearly, and make disciplined model decisions.

That is the design standard for Model Forge.
