import { STYLE_ORDER, StyleKey } from "./data/styleMeta";

export interface ScoreResult {
  V: number;
  A: number;
  R: number;
  K: number;
  dominant: StyleKey[];
  pct: number;
}

export function computeScore(answers: Record<number, StyleKey>): ScoreResult {
  const counts: Record<StyleKey, number> = { V: 0, A: 0, R: 0, K: 0 };
  Object.values(answers).forEach((s) => {
    counts[s]++;
  });
  const maxCount = Math.max(counts.V, counts.A, counts.R, counts.K);
  const dominant = STYLE_ORDER.filter((s) => counts[s] === maxCount);
  const pct = Math.round((maxCount / 15) * 100);
  return { ...counts, dominant, pct };
}

export function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
