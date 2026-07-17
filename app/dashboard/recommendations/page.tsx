import { STYLE_META, STYLE_ORDER } from "@/lib/data/styleMeta";
import { RECOMMENDATIONS } from "@/lib/data/recommendations";

export default function RecommendationsPage() {
  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">معلومات أساسية</h1>
            <div className="page-sub">
              وصف علمي واستراتيجيات وأدوات وتنبيهات تربوية لكل نمط من أنماط
              VARK.
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        {STYLE_ORDER.map((s) => {
          const r = RECOMMENDATIONS[s];
          const m = STYLE_META[s];
          return (
            <div className="style-card" style={{ borderTopColor: m.hex }} key={s}>
              <div className="style-head">
                <span className="style-swatch" style={{ background: m.hex }} />
                <span className="style-name" style={{ color: m.hex }}>
                  {m.name}
                </span>
              </div>
              <div className="style-block">
                <h4 style={{ color: "var(--lbl-desc)" }}>الوصف العلمي للنمط</h4>
                <p>{r.desc}</p>
              </div>
              <div className="style-block">
                <h4 style={{ color: "var(--lbl-teacher)" }}>توصيات للمعلم</h4>
                <p>{r.teacher}</p>
              </div>
              <div className="style-block">
                <h4 style={{ color: "var(--lbl-learner)" }}>استراتيجيات للمتعلم</h4>
                <p>{r.learner}</p>
                <p style={{ marginTop: 6 }}>
                  <b>استراتيجيات تعلّم نشط مقترحة:</b> {r.activeStrategies}
                </p>
              </div>
              <div className="style-block">
                <h4 style={{ color: "var(--lbl-tools)" }}>أدوات وأنشطة مقترحة</h4>
                <p>{r.tools}</p>
              </div>
              <div className="style-block">
                <h4 style={{ color: "var(--lbl-alert)" }}>تنبيه تربوي</h4>
                <p>{r.alert}</p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
