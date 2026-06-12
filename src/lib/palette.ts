// Shared chart palette. Keep all chart/series colors here so they stay
// consistent and on-token across the app (no ad-hoc hex scattered in pages).
export const CHART_PALETTE = [
  "#7c6cff",
  "#22d3ee",
  "#a78bfa",
  "#fbbf24",
  "#34d399",
  "#f87171",
  "#60a5fa",
  "#f472b6",
  "#fb923c"
];

export function paletteColor(i: number): string {
  return CHART_PALETTE[i % CHART_PALETTE.length];
}
