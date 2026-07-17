import { ACADEMIC_REFERENCES } from "@/lib/data/references";

export default function BasisPage() {
  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">الأساس العلمي</h1>
            <div className="page-sub">
              الإطار النظري الذي تستند إليه الأداة، والمراجع الأكاديمية
              الموثّقة.
            </div>
          </div>
        </div>
      </div>
      <div className="card">
        <p style={{ fontSize: 12.8, color: "var(--ink-soft)", lineHeight: 1.9, margin: "0 0 14px" }}>
          يعتمد نموذج VARK أداةً عمليةً لتحفيز وعي المتعلم بتفضيلاته وتنويع
          أساليب عرض المحتوى (Fleming &amp; Mills, 1992). وتشير مراجعات نقدية
          إلى ضرورة عدم الاقتصار على نمط واحد أو التعامل معه كتصنيف حتمي
          لقدرات المتعلم (Pashler et al., 2008؛ Coffield et al., 2004). لذلك
          تُستخدم النتائج هنا كمؤشر استرشادي ضمن استراتيجيات تدريس متنوعة، مع
          تمييز الأنسب لكل مرحلة عمرية استنادًا إلى الفروق النمائية بين
          المتعلمين (Piaget, 1952؛ Vygotsky, 1978؛ Zimmerman, 2002).
        </p>
        <div className="section-title" style={{ fontSize: 13 }}>
          المراجع
        </div>
        <ol style={{ margin: "6px 0 0", paddingInlineStart: 20, fontSize: 12, color: "var(--ink-soft)", lineHeight: 2.1 }}>
          {ACADEMIC_REFERENCES.map((ref, i) => (
            <li key={i}>{ref}</li>
          ))}
        </ol>
      </div>
    </>
  );
}
