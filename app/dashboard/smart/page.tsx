"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Student } from "@/lib/types";
import { STYLE_META } from "@/lib/data/styleMeta";
import { STAGE_ORDER } from "@/lib/data/grades";
import { STAGE_STYLE_TIPS } from "@/lib/data/stageTips";
import { RECOMMENDATIONS } from "@/lib/data/recommendations";
import { computeOverallCounts, dominantStyles } from "@/lib/classAnalytics";

export default function SmartInsightPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const classId = useSearchParams().get("classId");

  useEffect(() => {
    const supabase = createClient();
    let query = supabase.from("students").select("*");
    if (classId) query = query.eq("class_id", classId);
    query.then(({ data }) => {
      setStudents((data as Student[]) ?? []);
      setLoading(false);
    });
  }, [classId]);

  const total = students.length;
  const overall = computeOverallCounts(students);
  const max = Math.max(overall.V, overall.A, overall.R, overall.K);
  const min = Math.min(overall.V, overall.A, overall.R, overall.K);
  const domOverall = dominantStyles(overall);

  let generalText =
    "لا توجد بيانات كافية حاليًا لإصدار توصية عامة للصف. ستظهر التوصية تلقائيًا بعد استقبال استجابات المتعلمين.";
  let readingText = "لا توجد بيانات كافية للتحليل.";

  if (total > 0 && max > 0) {
    generalText =
      domOverall.map((s) => RECOMMENDATIONS[s].teacher).join(" | ") +
      " (استنادًا إلى مبدأ الوعي الذاتي بالتفضيلات التعليمية، Fleming & Mills, 1992).";

    const ratio = (max - min) / max;
    const msg =
      ratio <= 0.4
        ? "تتوزع أنماط التعلم بصورة متوازنة نسبيًا، ما يستدعي دمج استراتيجيات متعددة الأنماط في كل حصة بدل الاقتصار على أسلوب واحد (Coffield et al., 2004)."
        : ratio <= 0.7
        ? "توجد درجة متوسطة من التنوع بين أنماط التعلم، مع تفاوت نسبي في انتشار بعض الأنماط، ما يفتح مجالًا لتصميم أنشطة رئيسة حول النمط الأكثر حضورًا مع مسارات بديلة لبقية الأنماط."
        : "يتركز الصف في عدد محدود من أنماط التعلم، وهذا مؤشر عملي مفيد لتحديد الأسلوب الأساسي للعرض، مع الحرص على عدم إغفال الأنماط الأقل تمثيلًا حتى لا يُستبعد جزء من الطلاب.";

    readingText = `النمط الأكثر انتشارًا في الصف هو "${domOverall
      .map((s) => STYLE_META[s].name)
      .join(" و ")}" من إجمالي ${total} مستجيب/ة. ${msg}`;
  }

  const stagesPresent = STAGE_ORDER.filter((st) =>
    students.some((s) => s.stage === st)
  );

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">التوصية الذكية</h1>
            <div className="page-sub">
              قراءة تلقائية لنتائج الفصل، وخطة تدريس مقترحة تتكيّف مع كل مرحلة
              تعليمية.
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card">
          <div className="empty-state">جارٍ التحميل...</div>
        </div>
      ) : (
        <>
          <div className="grid grid-2" style={{ marginBottom: 16 }}>
            <div className="card">
              <div className="smart-box">
                <h4>💡 التوصية الذكية العامة للصف</h4>
                <p>{generalText}</p>
              </div>
            </div>
            <div className="card">
              <div className="smart-box">
                <h4>🧭 قراءة ذكية لنتائج الفصل</h4>
                <p>{readingText}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="smart-box">
              <h4>📋 خطة تدريس مقترحة ذكية حسب المرحلة التعليمية</h4>
              {total === 0 || max === 0 ? (
                <p>
                  ستُبنى خطة التدريس تلقائيًا وفق الأنماط السائدة في كل مرحلة
                  تعليمية بعد استقبال استجابات كافية.
                </p>
              ) : stagesPresent.length === 0 ? (
                <p>
                  لا توجد بيانات صفوف كافية لبناء خطة مرتبطة بمرحلة تعليمية
                  محددة بعد.
                </p>
              ) : (
                <>
                  {stagesPresent.map((stage) => {
                    const stStudents = students.filter((s) => s.stage === stage);
                    const c = computeOverallCounts(stStudents);
                    const top2 = ([...Object.entries(c)] as [
                      "V" | "A" | "R" | "K",
                      number
                    ][])
                      .filter(([, count]) => count > 0)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 2);
                    if (top2.length === 0) return null;
                    return (
                      <div
                        key={stage}
                        style={{
                          marginBottom: 14,
                          paddingBottom: 14,
                          borderBottom: "1px solid var(--line)",
                        }}
                      >
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13.5,
                            marginBottom: 6,
                            color: "var(--navy)",
                          }}
                        >
                          مرحلة {stage} — {stStudents.length} طالب/ة
                        </div>
                        {top2.map(([s]) => (
                          <div key={s} style={{ marginBottom: 6 }}>
                            •{" "}
                            <b style={{ color: STYLE_META[s].hex }}>
                              {STYLE_META[s].name}
                            </b>
                            : {STAGE_STYLE_TIPS[stage][s]}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                  <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                    تُبنى هذه الخطط تلقائيًا حسب النمطين الأكثر حضورًا في كل
                    مرحلة، مع تمييز الأسلوب المناسب لعمر المتعلمين ونضجهم
                    المعرفي.
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
