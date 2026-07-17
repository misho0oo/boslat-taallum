import { STYLE_META, STYLE_ORDER } from "./data/styleMeta";
import { RECOMMENDATIONS } from "./data/recommendations";
import { tieRecFor } from "./data/tieRecs";
import { Student } from "./types";

export function escapeHtml(str: string): string {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

export function buildReportCardHtml(st: Student): string {
  const domNames = st.dominant_styles.map((s) => STYLE_META[s].name).join(" + ");
  const recText = tieRecFor(st.dominant_styles);
  const descText = st.dominant_styles.map((s) => RECOMMENDATIONS[s].desc).join(" ");
  const teacherText = st.dominant_styles.map((s) => RECOMMENDATIONS[s].teacher).join(" ");
  const learnerText = st.dominant_styles.map((s) => RECOMMENDATIONS[s].learner).join(" ");
  const activeStratText = st.dominant_styles
    .map((s) => RECOMMENDATIONS[s].activeStrategies)
    .join(" ");
  const toolsText = st.dominant_styles.map((s) => RECOMMENDATIONS[s].tools).join(" ");
  const alertText = st.dominant_styles.map((s) => RECOMMENDATIONS[s].alert).join(" ");
  const summary = `المتعلم ${escapeHtml(st.name)} في الصف ${escapeHtml(
    st.grade
  )}، يظهر لديه تفضيل لنمط التعلم ${domNames} بنسبة ${st.pct}%. وتشير النتيجة إلى تفضيل في طريقة استقبال ومعالجة المعلومات، ولا تمثل تصنيفًا ثابتًا لقدرات المتعلم؛ لذا يُوصى باستخدام النتائج بوصفها مؤشرًا داعمًا لتنويع استراتيجيات التدريس وتصميم خبرات تعليمية مرنة ومتنوعة تلبي احتياجات جميع المتعلمين.`;

  const scoreTiles = STYLE_ORDER.map(
    (s) => `<div class="score-tile" style="background:${STYLE_META[s].soft}">
        <div class="num" style="color:${STYLE_META[s].hex}">${st[
      (s.toLowerCase() + "_score") as "v_score" | "a_score" | "r_score" | "k_score"
    ]}</div>
        <div class="lbl">${STYLE_META[s].name}</div>
      </div>`
  ).join("");

  return `<div class="card">
      <div class="report-head"><div>
        <div class="report-name">${escapeHtml(st.name)}</div>
        <div class="report-grade">${escapeHtml(st.grade)} · استجابة ${st.answered_count} من 15 · ${st.status}</div>
      </div></div>
      <div class="score-grid">${scoreTiles}</div>
      <div class="dom-banner"><div>النمط السائد: <span class="dom-style">${domNames}</span></div><div class="dom-pct">${st.pct}%</div></div>
      <div class="style-block"><h4 style="color:var(--lbl-personal)">التوصية الشخصية</h4><p>${recText}</p></div>
      <div class="style-block"><h4 style="color:var(--lbl-desc)">الوصف العلمي للنمط</h4><p>${descText}</p></div>
      <div class="style-block"><h4 style="color:var(--lbl-teacher)">توصيات للمعلم</h4><p>${teacherText}</p></div>
      <div class="style-block"><h4 style="color:var(--lbl-learner)">استراتيجيات للمتعلم</h4><p>${learnerText}</p><p style="margin-top:6px;"><b>استراتيجيات تعلّم نشط مقترحة:</b> ${activeStratText}</p></div>
      <div class="style-block"><h4 style="color:var(--lbl-tools)">أدوات وأنشطة مقترحة</h4><p>${toolsText}</p></div>
      <div class="style-block"><h4 style="color:var(--lbl-alert)">تنبيه تربوي</h4><p>${alertText}</p></div>
      <div class="smart-box" style="margin-top:8px;"><h4>الخلاصة الفردية</h4><p style="margin:0;">${summary}</p></div>
    </div>`;
}

export function reportRowsForExcel(st: Student): (string | number)[][] {
  const domNames = st.dominant_styles.map((s) => STYLE_META[s].name).join(" + ");
  return [
    ["التقرير الفردي لنمط التعلم VARK"],
    [],
    ["اسم المتعلم", st.name],
    ["الصف الدراسي", st.grade],
    ["المرحلة", st.stage],
    [],
    ["بصري V", st.v_score],
    ["سمعي A", st.a_score],
    ["قرائي/كتابي R", st.r_score],
    ["حركي K", st.k_score],
    [],
    ["النمط السائد", domNames],
    ["نسبة النمط السائد", st.pct + "%"],
    ["حالة الاكتمال", st.status],
    [],
    ["التوصية الشخصية", tieRecFor(st.dominant_styles)],
    ["الوصف العلمي للنمط", st.dominant_styles.map((s) => RECOMMENDATIONS[s].desc).join(" ")],
    ["توصيات للمعلم", st.dominant_styles.map((s) => RECOMMENDATIONS[s].teacher).join(" ")],
    ["استراتيجيات للمتعلم", st.dominant_styles.map((s) => RECOMMENDATIONS[s].learner).join(" ")],
    [
      "استراتيجيات تعلّم نشط مقترحة",
      st.dominant_styles.map((s) => RECOMMENDATIONS[s].activeStrategies).join(" "),
    ],
    ["أدوات وأنشطة مقترحة", st.dominant_styles.map((s) => RECOMMENDATIONS[s].tools).join(" ")],
    ["تنبيه تربوي", st.dominant_styles.map((s) => RECOMMENDATIONS[s].alert).join(" ")],
    [
      "الخلاصة الفردية",
      `المتعلم ${st.name} في الصف ${st.grade}، يظهر لديه تفضيل لنمط التعلم ${domNames} بنسبة ${st.pct}%.`,
    ],
  ];
}
