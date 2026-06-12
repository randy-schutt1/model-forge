import type { ResponseScores, Rubric } from "./types";
import { BUILTIN_RUBRICS } from "./constants";

export const STANDARD_RUBRIC: Rubric = BUILTIN_RUBRICS[0];

/** Resolve a rubric by id from a list, falling back to the standard 5-dim rubric. */
export function resolveRubric(rubrics: Rubric[], id?: string): Rubric {
  return rubrics.find((r) => r.id === id) ?? rubrics.find((r) => r.id === "standard") ?? STANDARD_RUBRIC;
}

/** Weighted overall (0..10) across a rubric's dimensions. */
export function weightedOverall(scores: Partial<ResponseScores>, rubric: Rubric): number {
  let sum = 0;
  let wsum = 0;
  for (const d of rubric.dims) {
    const v = (scores as Record<string, number | undefined>)[d.key] ?? 0;
    sum += v * d.weight;
    wsum += d.weight;
  }
  return wsum ? sum / wsum : 0;
}
