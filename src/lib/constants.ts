import type { PromptCategory, PromptDifficulty, BattleJudgment } from "./types";

export const APP_VERSION = "0.1.0";

export const PROMPT_CATEGORIES: PromptCategory[] = [
  "coding",
  "writing",
  "reasoning",
  "design",
  "strategy",
  "translation",
  "data",
  "general"
];

export const PROMPT_DIFFICULTIES: PromptDifficulty[] = ["easy", "medium", "hard", "expert"];

export const JUDGMENTS: BattleJudgment[] = [
  "winner",
  "tie",
  "all_good",
  "all_bad",
  "needs_retest"
];
