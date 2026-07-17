export type StyleKey = "V" | "A" | "R" | "K";

export const STYLE_ORDER: StyleKey[] = ["V", "A", "R", "K"];

export const STYLE_META: Record<
  StyleKey,
  { key: StyleKey; name: string; hex: string; soft: string; badge: string }
> = {
  V: { key: "V", name: "بصري", hex: "#BE8A26", soft: "var(--v-soft)", badge: "badge-v" },
  A: { key: "A", name: "سمعي", hex: "#0E7A8C", soft: "var(--a-soft)", badge: "badge-a" },
  R: { key: "R", name: "قرائي/كتابي", hex: "#71416B", soft: "var(--r-soft)", badge: "badge-r" },
  K: { key: "K", name: "حركي", hex: "#B04A1E", soft: "var(--k-soft)", badge: "badge-k" },
};
