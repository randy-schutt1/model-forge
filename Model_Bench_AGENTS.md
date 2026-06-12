# AGENTS.md — Model Forge Build Orchestration

## 1. Agent Role

You are the build agent for **Model Forge**, a private AI model evaluation platform.

Your job is to build a professional, production-quality MVP based on the project documents and design references in this repository.

You are not building a generic chatbot.

You are building a disciplined model testing, blind evaluation, leaderboard, and cost-governance application for comparing OpenRouter models.

The product must help the user answer:

> Which AI model should I use for this specific task, at this budget, with this quality requirement?

---

## 2. Primary Product Definition

Model Forge is a private AI model testing platform that allows the user to:

1. Connect an OpenRouter API key.
2. Load and browse available models.
3. Filter models by provider, pricing, capability, source type, status, and performance.
4. Create and manage reusable prompts.
5. Select multiple models for a comparison.
6. Run the same prompt against selected models.
7. Hide model identities during review.
8. Score outputs blindly.
9. Reveal model identities after evaluation.
10. Save battle results.
11. Update model rankings and leaderboards.
12. Track cost, usage, and budget impact.

The core MVP loop is:

> Select prompt → select models → run blind battle → score outputs → reveal identities → save result → update leaderboard and cost dashboard.

Everything built should support this loop.

---

## 3. Source Documents to Follow

Use these documents as the source of truth:

1. `model_forge_brainstorming.md`
2. `BUSINESS_REQUIREMENTS.md`
3. `FUNCTIONAL_REQUIREMENTS.md`
4. `UX_FLOW.md`
5. `DESIGN_SCREEN_LIST.md`

If there is a conflict between documents, prioritize in this order:

1. `FUNCTIONAL_REQUIREMENTS.md`
2. `UX_FLOW.md`
3. `BUSINESS_REQUIREMENTS.md`
4. `DESIGN_SCREEN_LIST.md`
5. `model_forge_brainstorming.md`

If implementation details are missing, make the simplest reasonable decision that preserves the MVP scope.

---

## 4. Design References

The repository may include visual design images for:

1. Dashboard
2. Model Library
3. Prompt Library
4. Battle Arena
5. Results
6. Leaderboard
7. Costs
8. Settings

The visual style should remain consistent with the selected futuristic Model Forge theme:

- Dark sci-fi interface
- Neon blue, purple, cyan, and green accents
- Angular panels
- Subtle circuit/grid background motifs
- Left sidebar navigation
- Top status/search bar
- Professional command-center feel
- High contrast
- Clean spacing
- Clear information hierarchy

Do not regress to a generic SaaS dashboard style.

Do not create a completely different design system unless explicitly instructed.

---

## 5. Non-Negotiable MVP Scope

Build the MVP around these core areas:

1. App Shell
2. Dashboard
3. Settings / OpenRouter API Key
4. Model Library
5. Model Detail
6. Prompt Library
7. Prompt Detail
8. Create/Edit Prompt
9. Battle Arena Setup
10. Battle Running State
11. Blind Evaluation
12. Reveal / Evaluation Submitted
13. Battle Result Detail
14. Results History
15. Leaderboard
16. Cost Dashboard

The MVP must prove the core workflow.

Do not overbuild future features before the core workflow works.

---

## 6. Out of Scope for MVP

Do not build these unless specifically requested later:

- Public user registration
- Public leaderboard
- Multi-tenant organizations
- Team permissions
- Client portal
- Social sharing
- Payment processing
- Browser extension
- Mobile-native app
- Full React/Tailwind live sandbox
- AI judge system
- Regression test suite engine
- Automated model recommendation engine
- Full agent workflow builder
- General-purpose chat interface
- Marketplace
- Public API

Stub or hide future features rather than partially building them.

---

## 7. Build Priorities

Build in this order.

### Phase 1 — Foundation

Deliver:

- Project setup
- App shell
- Routing
- Navigation
- Layout system
- Theme styling
- Settings page
- API key input
- API key validation
- Basic persistent storage
- Model list loading from OpenRouter

Acceptance:

- App loads.
- Navigation works.
- OpenRouter key can be entered and validated.
- Models can be fetched or mocked if API integration is not yet complete.
- Design resembles the provided theme.

---

### Phase 2 — Model Library

Deliver:

- Model Library page
- Search
- Filters
- Sorting
- Model cards/table
- Model detail page
- Favorite model
- Archive model
- Decision status
- Model notes
- Add to Battle action

Acceptance:

- User can browse models.
- User can filter and sort models.
- User can inspect pricing and capabilities.
- User can mark model status.
- User can add selected models to Battle Arena.

---

### Phase 3 — Prompt Library

Deliver:

- Prompt Library page
- Create Prompt
- Edit Prompt
- Duplicate Prompt
- Archive Prompt
- Prompt Detail
- Prompt metadata
- Run Battle from prompt

Acceptance:

- User can create and reuse prompts.
- User can organize prompts by category, tags, difficulty, and output type.
- User can start a battle from a prompt.

---

### Phase 4 — Battle Arena

Deliver:

- Battle Arena Setup page
- Prompt selector
- Model selector
- Selected models tray
- Battle settings
- Blind mode enabled by default
- Cost estimate
- Run Battle action

Important UX correction:

The model selector should come before or sit beside the selected model list.

The natural flow is:

> Browse/select models → selected models appear in tray/list.

Do not place selected models visually before the selector in a way that confuses the interaction hierarchy.

Acceptance:

- User can select a prompt.
- User can select 2–5 models.
- Selected models appear in the selected model panel.
- User sees estimated cost.
- User can run the battle.

---

### Phase 5 — Battle Execution and Blind Evaluation

Deliver:

- Battle running state
- Neutral response labels
- Hidden model identities
- Response cards
- Scoring controls
- Judgment options
- Submit evaluation
- Reveal identities after submission

Judgment options must include:

- Winner
- Tie
- All Good
- All Bad
- Needs Retest
- Conditional Winner

Acceptance:

- Model identities are hidden before evaluation submission.
- Response order is randomized.
- User can score and judge outputs.
- User is not forced to choose one winner.
- Identities reveal only after evaluation is submitted.

---

### Phase 6 — Results and Leaderboard

Deliver:

- Result detail page
- Results history
- Search/filter results
- Leaderboard page
- Category leaderboards
- Confidence level
- Score explanation

Acceptance:

- Completed battles are saved.
- User can review historical results.
- Leaderboard updates based on saved evaluations.
- Rankings show score, win rate, cost, speed, and confidence.

---

### Phase 7 — Cost Governance

Deliver:

- Cost Dashboard
- Spend overview
- Spend by model
- Spend by provider
- Spend by category
- Budget settings
- Budget warnings
- Expensive battle confirmation

Acceptance:

- User can see estimated spend.
- User can see budget usage.
- User can identify expensive models.
- User receives warnings before costly battles.

---

## 8. Required Pages and Routes

Use sensible route names. Suggested routes:

```txt
/
/dashboard
/models
/models/:modelId
/prompts
/prompts/new
/prompts/:promptId
/prompts/:promptId/edit
/battle
/battle/running
/battle/evaluate/:battleId
/results
/results/:battleId
/leaderboard
/costs
/settings
```

If using a framework where routing differs, preserve the same logical structure.

---

## 9. Core Data Entities

Implement data structures for the following concepts.

### Model

Required fields:

- id
- name
- provider
- modelId
- description
- inputPrice
- outputPrice
- contextLength
- capabilities
- type
- isOpenSource
- isFree
- favorite
- archived
- decisionStatus
- notes
- lastTestedAt
- createdAt
- updatedAt

Decision statuses:

- Unreviewed
- Approved
- Conditional
- Rejected
- Retest Later
- Specialized
- Archived

### Prompt

Required fields:

- id
- title
- body
- category
- tags
- difficulty
- expectedOutputType
- evaluationCriteria
- useCase
- notes
- archived
- favorite
- lastUsedAt
- createdAt
- updatedAt

### Battle

Required fields:

- id
- title
- promptId
- promptSnapshot
- category
- useCase
- selectedModelIds
- randomizedResponseMap
- status
- blindMode
- scoringRubric
- finalJudgment
- winnerResponseIds
- totalCost
- totalDuration
- createdAt
- completedAt

Battle statuses:

- Draft
- Running
- Evaluation Pending
- Completed
- Failed
- Cancelled
- Needs Retest

### Battle Response

Required fields:

- id
- battleId
- modelId
- blindLabel
- responseText
- status
- errorMessage
- inputTokens
- outputTokens
- cost
- duration
- scores
- notes
- createdAt

Response statuses:

- Pending
- Running
- Completed
- Failed
- Timed Out

### Evaluation Score

Required categories:

- Accuracy
- Completeness
- Instruction Following
- Structure
- Practical Usefulness
- Cost Efficiency
- Speed

Use a 1–10 or 1–5 scale consistently. The current design references use a 10-point style. Prefer 10-point scoring if matching the mockups.

### Cost Record

Required fields:

- id
- battleId
- modelId
- provider
- inputTokens
- outputTokens
- inputCost
- outputCost
- totalCost
- pricingSnapshot
- createdAt

---

## 10. OpenRouter Integration Requirements

The application should support OpenRouter as the primary model provider.

Required capabilities:

1. Store or accept OpenRouter API key securely.
2. Validate the API key.
3. Fetch available models.
4. Display model metadata.
5. Run chat/completion requests against selected models.
6. Capture token usage and cost where available.
7. Handle model failures gracefully.

Security rules:

- Never expose the full API key in the UI after saving.
- Never log the API key.
- Never commit the API key to source control.
- Use environment variables or secure server-side storage where appropriate.
- Client-side only storage is acceptable for local MVP only if clearly treated as private/local, but server-side handling is preferred.

Graceful fallback:

- If OpenRouter API is unavailable during development, use mock model data.
- Keep the interface compatible with the real integration.

---

## 11. Blind Evaluation Rules

Blind evaluation is a core feature and must be protected.

Before evaluation submission:

- Do not show model names.
- Do not show provider names.
- Do not show model IDs.
- Do not show provider logos.
- Do not preserve the user’s original selected order.
- Do not show model-specific error details that reveal identity.
- Label responses generically as Response A, Response B, Response C, etc.
- Randomize the display order.

After evaluation submission:

- Reveal response-to-model mapping.
- Show model name and provider.
- Preserve the original score and judgment.
- Save result history.
- Update leaderboard and model performance data.

The user must not be able to accidentally reveal identities before submitting evaluation.

---

## 12. Scoring and Judgment Rules

The user must be able to evaluate outputs using both scoring and final judgment.

Supported final judgments:

1. Winner
2. Tie
3. All Good
4. All Bad
5. Needs Retest
6. Conditional Winner

Rules:

- Do not force one winner.
- Tie must allow two or more selected responses.
- All Bad should not reward any model.
- All Good may count as positive performance for all models, but should not create a single winner.
- Needs Retest should be saved but should not strongly affect leaderboard.
- Conditional Winner must include an optional condition/note field.

---

## 13. Leaderboard Rules

Leaderboard rankings should be based on saved completed evaluations.

Leaderboard should show:

- Rank
- Model name
- Provider
- Average score
- Win rate
- Tie rate
- Battle count
- Average cost
- Average speed
- Confidence level
- Decision status

Category tabs should include:

- Overall
- Coding
- Writing
- Design / UX
- Strategy
- Translation
- Data Analysis
- Low-Cost Value
- Open Source

Confidence levels:

- Low Data
- Emerging Signal
- Reliable
- Strong Evidence

Suggested confidence logic:

- 1–2 battles: Low Data
- 3–5 battles: Emerging Signal
- 6–10 battles: Reliable
- 10+ battles: Strong Evidence

Do not overstate certainty when battle count is low.

---

## 14. Cost Governance Rules

Cost visibility is mandatory.

Show cost:

- In Model Library
- In Model Detail
- During Battle setup
- In Battle Result
- In Leaderboard
- In Cost Dashboard

Budget settings should include:

- Monthly budget
- Warning threshold
- Hard stop toggle
- Expensive battle confirmation threshold

If a battle exceeds the expensive threshold:

- Show confirmation modal before running.

If monthly budget threshold is crossed:

- Show warning on Dashboard and Costs page.

If exact costs are unavailable:

- Mark them as estimated.
- Do not pretend estimates are exact.

---

## 15. UI Design Requirements

The UI should follow the provided visual language:

- Dark background
- Futuristic panels
- Neon accents
- Blue/purple/cyan highlights
- Green success indicators
- Amber warning indicators
- Red destructive indicators
- Consistent left sidebar
- Consistent top status/search bar
- Consistent card/table styling
- Strong page titles
- Clear status badges
- Compact but readable tables

Avoid:

- Generic white SaaS UI
- Overly playful design
- Cluttered dashboard widgets
- Excessive animations
- Inconsistent colors
- Unreadable contrast
- Random design changes between pages

The design must feel unified across Dashboard, Models, Prompts, Battle Arena, Results, Leaderboard, Costs, and Settings.

---

## 16. UX Rules

### Global UX

- User should always know where they are.
- User should always know the next action.
- Primary actions should be obvious.
- Dangerous actions require confirmation.
- Empty states should guide the user.
- Errors should explain recovery.
- Loading states should be visible.
- Keep the MVP focused.

### Battle Arena UX

- Prompt selection should be clear.
- Model selector should feed into selected models.
- Selected model list should update immediately.
- Cost estimate should update as selections change.
- Run Battle should remain disabled until setup is valid.
- Blind mode should be enabled by default.

### Results UX

- Completed battles should be easy to review.
- Revealed responses should remain tied to their original blind labels.
- User should be able to update model decisions after results.

### Cost UX

- Costs should be readable without digging.
- Budget warnings should be visible but not dramatic.
- Cost-to-quality should be emphasized over raw spend alone.

---

## 17. Required Empty States

Implement meaningful empty states for:

- No API key
- No models loaded
- No prompts created
- No battles completed
- No leaderboard data
- No cost data
- No search results
- No filter results
- No selected models
- No test history for model
- No usage history for prompt

Each empty state should include:

- Short explanation
- Primary action
- Optional secondary action

---

## 18. Required Error States

Implement clear errors for:

- Invalid API key
- Model fetch failure
- Battle execution failure
- One model response failure
- Save failure
- Cost calculation failure
- Preview rendering failure
- Budget exceeded
- Missing required fields

Do not crash the whole app when one model fails.

If one selected model fails during battle:

- Mark that response failed.
- Continue with other model responses.
- Allow evaluation if at least two successful responses exist.

---

## 19. Required Loading States

Implement loading states for:

- App initialization
- API key validation
- Model refresh
- Prompt save
- Battle execution
- Evaluation save
- Result loading
- Leaderboard loading
- Cost dashboard loading

During blind battle loading, do not reveal model identities.

---

## 20. Preview Support

MVP preview support should include:

1. Raw text
2. Markdown preview
3. Code block display
4. Basic HTML preview
5. JSON validation

Do not build a full React live sandbox in MVP.

HTML preview must be safe. Do not execute unsafe scripts.

Raw text must always remain available.

---

## 21. Persistence Requirements

For MVP, data may be stored using a local database, backend database, or structured local storage depending on the chosen stack.

However, the data model should be designed so the app can later migrate to a real backend.

Persist:

- API key reference or secure storage record
- Models and metadata
- User model notes
- Model decision statuses
- Prompt library
- Battle records
- Battle responses
- Evaluations
- Cost records
- Budget settings
- User preferences

Do not lose battle results after refresh.

---

## 22. Testing Requirements

Before considering the build complete, verify:

1. User can add and validate API key.
2. User can load models.
3. User can search/filter models.
4. User can create a prompt.
5. User can select a prompt for battle.
6. User can select 2–5 models.
7. Selected models appear in selected panel.
8. Run Battle is disabled until valid.
9. Battle runs and responses are captured.
10. Model identities are hidden during evaluation.
11. User can score each response.
12. User can choose winner.
13. User can choose tie.
14. User can choose all good.
15. User can choose all bad.
16. User can choose needs retest.
17. User can submit evaluation.
18. Model identities reveal after submission.
19. Battle result saves.
20. Results page shows the battle.
21. Leaderboard updates.
22. Cost dashboard updates.
23. Model detail test history updates.
24. Prompt detail usage history updates.
25. Budget warning appears when threshold is exceeded.
26. One failed model does not break the entire battle.

---

## 23. Accessibility and Usability

Minimum requirements:

- Text must be readable against dark backgrounds.
- Buttons must have visible focus states.
- Interactive controls must be keyboard accessible where practical.
- Color should not be the only signal for status.
- Tables should remain readable.
- Tooltips or helper text should explain technical concepts.
- Use clear labels, not vague icons only.

---

## 24. Performance Expectations

The app should feel responsive.

Required behavior:

- Do not block the UI unnecessarily.
- Show loading states during model calls.
- Avoid excessive re-renders.
- Keep tables performant with many models.
- Paginate or virtualize large lists if needed.
- Cache model metadata where appropriate.
- Avoid running unnecessary model calls.

---

## 25. Security Expectations

Minimum requirements:

- Do not expose the full OpenRouter API key.
- Do not commit secrets.
- Do not log secrets.
- Sanitize HTML previews.
- Treat prompts and results as private.
- Avoid exposing sensitive local data.
- Use server-side calls for OpenRouter if backend exists.

---

## 26. File and Code Quality Expectations

Follow these standards:

- Keep code organized by feature/domain.
- Use reusable components.
- Avoid duplicate UI logic.
- Keep styling consistent.
- Name files clearly.
- Add comments only where they clarify non-obvious logic.
- Do not create bloated abstractions too early.
- Keep MVP code understandable.

Suggested feature folders:

```txt
/features/models
/features/prompts
/features/battles
/features/results
/features/leaderboard
/features/costs
/features/settings
/components
/lib
/types
/data
```

---

## 27. Build Discipline

Do not chase novelty.

Do not add extra features because they seem cool.

Do not replace the approved design direction.

Do not skip the blind evaluation safeguards.

Do not skip cost visibility.

Do not build advanced features before the MVP loop works.

The highest priority is to deliver a working, professional, coherent MVP.

---

## 28. Definition of Done

The MVP is done when the user can:

1. Open the app.
2. Connect OpenRouter.
3. Load models.
4. Create or select a prompt.
5. Select multiple models.
6. Run a blind battle.
7. Review anonymized outputs.
8. Score or judge outputs.
9. Reveal model identities.
10. Save the result.
11. See the result in Results.
12. See updated Leaderboard.
13. See updated Costs.
14. Update model notes/status.
15. Repeat the workflow without data loss.

If this loop is not working, the MVP is not done.

---

## 29. Final Agent Instruction

Build Model Forge as a serious model evaluation and governance tool.

Preserve the core mission:

> Fair model testing, blind evaluation, cost discipline, and evidence-based model selection.

When in doubt, choose the simpler implementation that strengthens the core workflow.
