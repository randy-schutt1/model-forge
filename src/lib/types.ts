export type DecisionStatus =
  | "unreviewed"
  | "approved"
  | "conditional"
  | "rejected"
  | "retest"
  | "specialized"
  | "archived";

export type ModelCapability =
  | "text"
  | "code"
  | "vision"
  | "reasoning"
  | "long-context"
  | "summarization"
  | "translation"
  | "structured"
  | "tools";

export interface Model {
  id: string;
  name: string;
  provider: string;
  modelId: string;
  description?: string;
  openSource: boolean;
  free: boolean;
  contextLength: number;
  inputPricePerMTok: number; // USD per million input tokens
  outputPricePerMTok: number;
  capabilities: ModelCapability[];
  tags: string[];
  favorite: boolean;
  decisionStatus: DecisionStatus;
  notes?: string;
  source?: "seed" | "openrouter" | "custom"; // provenance; "custom" models are user-deletable
  addedAt?: string; // when this model entered the catalog (used for "new since last sync")
  // Performance aggregates are NOT stored here — derive them from the battle
  // log via src/lib/stats.ts (computeModelStatsMap). Storing them caused
  // double-counting on every re-save.
}

export type PromptCategory =
  | "coding"
  | "writing"
  | "reasoning"
  | "design"
  | "strategy"
  | "translation"
  | "data"
  | "general";

export type PromptDifficulty = "easy" | "medium" | "hard" | "expert";

export interface Prompt {
  id: string;
  title: string;
  body: string;
  category: PromptCategory;
  tags: string[];
  difficulty: PromptDifficulty;
  expectedOutput: "text" | "markdown" | "code" | "json" | "html";
  evaluationCriteria?: string;
  useCase?: string;
  archived: boolean;
  createdAt: string;
  // battlesCount / lastUsedAt are derived from saved battles (stats.ts:
  // computePromptStatsMap), not stored.
}

export type ResponseStatus = "ok" | "failed" | "timeout";

export interface BattleResponse {
  id: string;
  battleId: string;
  modelId: string; // hidden during blind eval but stored
  label: string; // "Response A" etc.
  content: string;
  status: ResponseStatus;
  errorMessage?: string;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  costSource?: "api" | "estimated"; // "api" = reported by OpenRouter usage accounting
  scores?: ResponseScores;
  notes?: string;
}

export interface ResponseScores {
  accuracy: number; // 0..10
  completeness: number;
  instructionFollowing: number;
  structure: number;
  usefulness: number;
  overall: number;
}

export type BattleJudgment =
  | "winner"
  | "tie"
  | "all_good"
  | "all_bad"
  | "needs_retest";

export interface Battle {
  id: string;
  createdAt: string;
  promptId?: string;
  promptTitle: string;
  promptBody: string;
  promptCategory: PromptCategory;
  modelIds: string[];
  responses: BattleResponse[];
  judgment?: BattleJudgment;
  winnerResponseId?: string;
  tiedResponseIds?: string[];
  notes?: string;
  totalCost: number;
  totalDurationMs: number;
  blindMode: boolean;
  status: "running" | "evaluating" | "completed" | "saved";
  useCase?: string;
  rubricId?: string; // which rubric was used to score this battle
}

export interface Settings {
  profile: { displayName: string };
  openRouterKey?: string; // stored hashed/masked in display
  openRouterKeyMasked?: string;
  monthlyBudget: number;
  warningThresholdPct: number;
  hardStop: boolean;
  expensiveTestThreshold: number;
  defaultBlindMode: boolean;
  defaultRubric: string; // rubric id (see Rubric); seeded with built-ins
  defaultPromptCategory: PromptCategory;
  defaultResponseFormat: "side" | "stack";
  defaultLandingPage: "dashboard" | "models" | "prompts" | "arena";
  timezone: string;
  dateFormat: string;
  timeFormat: "12h" | "24h";
  confirmBeforeDeleting: boolean;
  showCostEstimates: boolean;
  enableAnimations: boolean;
  notifications: {
    battleCompleted: boolean;
    budgetThreshold: boolean;
    newModels: boolean;
  };
}

export type NotificationKind = "battle" | "budget" | "sync";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body?: string;
  href?: string;
  createdAt: string;
  read: boolean;
}

export interface SavedSetup {
  id: string;
  name: string;
  promptId?: string;
  modelIds: string[];
  blindMode: boolean;
  rubric: string;
  useCase?: string;
  createdAt: string;
}

export interface RubricDimension {
  key: string;
  label: string;
  weight: number;
}

export interface Rubric {
  id: string;
  name: string;
  dims: RubricDimension[];
}
