import { STYLE_ORDER, StyleKey } from "./data/styleMeta";
import { Student } from "./types";

export function computeOverallCounts(
  students: Student[]
): Record<StyleKey, number> {
  const counts: Record<StyleKey, number> = { V: 0, A: 0, R: 0, K: 0 };
  students.forEach((st) => st.dominant_styles.forEach((s) => counts[s]++));
  return counts;
}

export function diversityLevel(counts: Record<StyleKey, number>): {
  label: string;
  className: string;
} {
  const max = Math.max(counts.V, counts.A, counts.R, counts.K);
  const min = Math.min(counts.V, counts.A, counts.R, counts.K);
  if (max === 0) return { label: "لا توجد بيانات", className: "div-mid" };
  const ratio = (max - min) / max;
  if (ratio <= 0.4) return { label: "مرتفع 🟢", className: "div-high" };
  if (ratio <= 0.7) return { label: "متوسط 🟡", className: "div-mid" };
  return { label: "منخفض 🔴", className: "div-low" };
}

export function dominantStyles(counts: Record<StyleKey, number>): StyleKey[] {
  const max = Math.max(counts.V, counts.A, counts.R, counts.K);
  if (max === 0) return [];
  return STYLE_ORDER.filter((s) => counts[s] === max);
}
