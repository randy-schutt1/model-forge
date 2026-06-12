import type { PromptCategory, PromptDifficulty, BattleJudgment, Rubric } from "./types";

export const APP_VERSION = "0.1.0";

// The five scoring dimensions map 1:1 to ResponseScores keys.
export const BUILTIN_RUBRICS: Rubric[] = [
  {
    id: "standard",
    name: "Standard (5 dims)",
    dims: [
      { key: "accuracy", label: "Accuracy", weight: 1 },
      { key: "completeness", label: "Completeness", weight: 1 },
      { key: "instructionFollowing", label: "Instruction", weight: 1 },
      { key: "structure", label: "Structure", weight: 1 },
      { key: "usefulness", label: "Usefulness", weight: 1 }
    ]
  },
  {
    id: "code",
    name: "Code-focused",
    dims: [
      { key: "accuracy", label: "Correctness", weight: 2 },
      { key: "completeness", label: "Completeness", weight: 1 },
      { key: "instructionFollowing", label: "Instruction", weight: 1 },
      { key: "structure", label: "Readability", weight: 1.5 },
      { key: "usefulness", label: "Usefulness", weight: 1 }
    ]
  },
  {
    id: "writing",
    name: "Writing-focused",
    dims: [
      { key: "accuracy", label: "Accuracy", weight: 1 },
      { key: "completeness", label: "Completeness", weight: 1 },
      { key: "instructionFollowing", label: "Instruction", weight: 1 },
      { key: "structure", label: "Structure & flow", weight: 2 },
      { key: "usefulness", label: "Voice & usefulness", weight: 1.5 }
    ]
  },
  {
    id: "minimal",
    name: "Minimal",
    dims: [
      { key: "accuracy", label: "Accuracy", weight: 1 },
      { key: "usefulness", label: "Usefulness", weight: 1 }
    ]
  }
];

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
