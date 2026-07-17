export type Stage = "ابتدائي" | "متوسط" | "ثانوي";

export const GRADES: { name: string; stage: Stage }[] = [
  { name: "الأول الابتدائي", stage: "ابتدائي" },
  { name: "الثاني الابتدائي", stage: "ابتدائي" },
  { name: "الثالث الابتدائي", stage: "ابتدائي" },
  { name: "الرابع الابتدائي", stage: "ابتدائي" },
  { name: "الخامس الابتدائي", stage: "ابتدائي" },
  { name: "السادس الابتدائي", stage: "ابتدائي" },
  { name: "الأول المتوسط", stage: "متوسط" },
  { name: "الثاني المتوسط", stage: "متوسط" },
  { name: "الثالث المتوسط", stage: "متوسط" },
  { name: "الأول الثانوي", stage: "ثانوي" },
  { name: "الثاني الثانوي", stage: "ثانوي" },
  { name: "الثالث الثانوي", stage: "ثانوي" },
];

export const STAGE_ORDER: Stage[] = ["ابتدائي", "متوسط", "ثانوي"];
