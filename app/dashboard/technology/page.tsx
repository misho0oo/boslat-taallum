import { TECH_TOOLS } from "@/lib/data/techTools";

export default function TechnologyPage() {
  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">التقنية الحديثة في التدريس</h1>
            <div className="page-sub">
              أمثلة عملية لدمج أدوات التقنية والذكاء الاصطناعي داخل الحصة.
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title">لماذا ندمج التقنية في التدريس؟</div>
        <p style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.9, margin: 0 }}>
          دمج التقنية لا يعني استبدال المعلم، بل تحويل أدوار التقليدية (الشرح،
          التقييم، التلخيص) إلى تجارب تفاعلية تجذب انتباه المتعلمين وتراعي
          تنوع أنماطهم في آن واحد — فالألعاب التفاعلية تخدم النمطين البصري
          والحركي، والمساعدات الصوتية تخدم النمط السمعي، وأدوات الكتابة
          الذكية تخدم النمط القرائي/الكتابي. القاعدة العملية البسيطة: اختر
          الأداة بعد تحديد الهدف التعليمي، لا العكس — التقنية وسيلة داعمة
          وليست غاية في حد ذاتها.
        </p>
      </div>

      <div className="grid grid-2">
        {TECH_TOOLS.map((t) => (
          <div className="style-card" style={{ borderTopColor: "var(--navy-3)" }} key={t.name}>
            <div className="style-head">
              <span className="style-name" style={{ color: "var(--navy)", fontSize: 18 }}>
                {t.name}
              </span>
            </div>
            <div style={{ marginBottom: 10 }}>
              <span className="badge badge-multi">{t.tag}</span>
            </div>
            <div className="style-block">
              <h4 style={{ color: "var(--lbl-desc)" }}>شرح مبسّط</h4>
              <p>{t.desc}</p>
            </div>
            <div className="style-block">
              <h4 style={{ color: "var(--lbl-tools)" }}>مثال تطبيقي</h4>
              <p>{t.example}</p>
            </div>
            {t.activation && (
              <div className="style-block">
                <h4 style={{ color: "var(--lbl-teacher)" }}>طريقة التفعيل خطوة بخطوة</h4>
                <ol style={{ margin: "6px 0 0", paddingInlineStart: 18, fontSize: 13, lineHeight: 1.95 }}>
                  {t.activation.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
