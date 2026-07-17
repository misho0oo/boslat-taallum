import { TEACHING_EXPERIENCES } from "@/lib/data/experiences";
import { STYLE_META } from "@/lib/data/styleMeta";

export default function ExperiencesPage() {
  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">خبرات تدريسية</h1>
            <div className="page-sub">
              استراتيجيات تدريس وتعلّم نشط جاهزة للتنفيذ، بخطوات واضحة داخل
              الحصة.
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-2">
        {TEACHING_EXPERIENCES.map((ex) => (
          <div className="style-card" style={{ borderTopColor: "var(--navy-3)" }} key={ex.name}>
            <div className="style-head">
              <span className="style-name" style={{ color: "var(--navy)", fontSize: 18 }}>
                {ex.name}
              </span>
            </div>
            <div style={{ marginBottom: 12 }}>
              {ex.styles.map((s) => (
                <span
                  key={s}
                  className={`badge ${STYLE_META[s].badge}`}
                  style={{ marginInlineEnd: 5 }}
                >
                  {STYLE_META[s].name}
                </span>
              ))}
            </div>
            <div className="style-block">
              <h4 style={{ color: "var(--lbl-teacher)" }}>خطوات التنفيذ داخل الحصة</h4>
              <ol style={{ margin: "6px 0 0", paddingInlineStart: 18, fontSize: 13, lineHeight: 1.95 }}>
                {ex.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              {ex.source && (
                <p style={{ marginTop: 8, fontSize: 11, color: "var(--ink-soft)", fontStyle: "italic" }}>
                  المصدر: {ex.source}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
