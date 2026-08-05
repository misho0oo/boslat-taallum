"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Student } from "@/lib/types";
import { STYLE_META, STYLE_ORDER } from "@/lib/data/styleMeta";
import { GRADES, STAGE_ORDER } from "@/lib/data/grades";
import { STAGE_STYLE_TIPS } from "@/lib/data/stageTips";
import { computeOverallCounts, diversityLevel, dominantStyles } from "@/lib/classAnalytics";
import CompassChart from "@/components/CompassChart";
import ChartCanvas from "@/components/ChartCanvas";

export default function OverviewPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const classId = useSearchParams().get("classId");

  const load = useCallback(async () => {
    const supabase = createClient();
    let query = supabase.from("students").select("*");
    if (classId) query = query.eq("class_id", classId);
    const { data } = await query;
    setStudents((data as Student[]) ?? []);
    setLoading(false);
  }, [classId]);

  const refresh = useCallback(async () => {
    setLoading(true);
    await load();
  }, [load]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount pattern, RLS-scoped read
    load();
  }, [load]);

  const total = students.length;
  const completed = students.filter((s) => s.status === "مكتملة").length;
  const overall = computeOverallCounts(students);
  const domOverall = dominantStyles(overall);
  const diversity = diversityLevel(overall);

  const gradeCounts = GRADES.map(
    (g) => students.filter((s) => s.grade === g.name).length
  );
  const stageCounts = STAGE_ORDER.map(
    (st) => students.filter((s) => s.stage === st).length
  );

  return (
    <>
      <div className="topbar">
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      width: "100%",
    }}
  >
    <div className="topbar-left">
      <div>
        <h1 className="page-title">
          لوحة القيادة التحليلية
        </h1>

        <div className="page-sub">
          نظرة شاملة عن توزيع أنماط التعلم في الصف حسب نموذج VARK
        </div>
      </div>
    </div>

    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <button className="btn" onClick={refresh}>
        تحديث
      </button>

      <button
        className="btn"
        onClick={() => window.print()}
      >
        🖨️ طباعة التقرير
      </button>
    </div>
  </div>
</div>

      {loading ? (
        <div className="card">
          <div className="empty-state">جارٍ التحميل...</div>
        </div>
      ) : (
       <div id="report-print">
          <div className="grid grid-4" style={{ marginBottom: 16 }}>
            <div className="stat-card">
              <div className="stat-num">{total}</div>
              <div className="stat-label">عدد الطلاب المستجيبين</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">
                {total ? Math.round((completed / total) * 100) : 0}%
              </div>
              <div className="stat-label">نسبة الاكتمال</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">
                {total && domOverall.length
                  ? domOverall.map((s) => STYLE_META[s].name).join(" / ")
                  : "—"}
              </div>
              <div className="stat-label">النمط الأكثر انتشارًا</div>
            </div>
            <div className="stat-card">
              <div className={`diversity-pill ${diversity.className}`}>
                {diversity.label}
              </div>
              <div className="stat-label" style={{ marginTop: 8 }}>
                مؤشر تنوع أنماط التعلم
              </div>
            </div>
          </div>

          <div className="grid grid-2" style={{ marginBottom: 16 }}>
            <div className="card compass-card">
              <CompassChart counts={overall} total={total} />
              <div className="compass-legend">
                {STYLE_ORDER.map((s) => {
                  const pct = total ? Math.round((overall[s] / total) * 100) : 0;
                  return (
                    <div className="legend-row" key={s}>
                      <span className="legend-name">
                        <span
                          className="legend-dot"
                          style={{ background: STYLE_META[s].hex }}
                        />
                        {STYLE_META[s].name}
                      </span>
                      <span
                        className="legend-pct"
                        style={{ color: STYLE_META[s].hex }}
                      >
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="card">
              <div className="section-title">توزيع أنماط التعلم الأربعة</div>
              <div className="section-sub">
                عدد الطلاب الذين يمثّل كل نمط تفضيلهم السائد
              </div>
              <ChartCanvas
                height={170}
                config={{
                  type: "bar",
                  data: {
                    labels: STYLE_ORDER.map((s) => STYLE_META[s].name),
                    datasets: [
                      {
                        data: STYLE_ORDER.map((s) => overall[s]),
                        backgroundColor: STYLE_ORDER.map((s) => STYLE_META[s].hex),
                        borderRadius: 6,
                        maxBarThickness: 56,
                      },
                    ],
                  },
                  options: {
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                  },
                }}
              />
            </div>
          </div>

          <div className="grid grid-2" style={{ marginBottom: 16 }}>
            <div className="card">
              <div className="section-title">توزيع الصفوف الدراسية</div>
              <div className="section-sub">عدد المتعلمين في كل صف</div>
              <ChartCanvas
                height={170}
                config={{
                  type: "bar",
                  data: {
                    labels: GRADES.map((g) => g.name),
                    datasets: [
                      {
                        data: gradeCounts,
                        backgroundColor: "#137489",
                        borderRadius: 5,
                        maxBarThickness: 24,
                      },
                    ],
                  },
                  options: {
                    indexAxis: "y",
                    plugins: { legend: { display: false } },
                    scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
                  },
                }}
              />
            </div>
            <div className="card">
              <div className="section-title">توزيع المراحل التعليمية</div>
              <div className="section-sub">ابتدائي / متوسط / ثانوي</div>
              <ChartCanvas
                height={170}
                config={{
                  type: "doughnut",
                  data: {
                    labels: STAGE_ORDER,
                    datasets: [
                      {
                        data: stageCounts,
                        backgroundColor: ["#BE8A26", "#0E7A8C", "#71416B"],
                      },
                    ],
                  },
                  options: {
                    plugins: {
                      legend: {
                        position: "bottom",
                        labels: { boxWidth: 12, font: { family: "IBM Plex Sans Arabic" } },
                      },
                    },
                  },
                }}
              />
            </div>
          </div>

          <div className="card">
            <div className="section-title">
              تحليل أنماط التعلم حسب المرحلة التعليمية
            </div>
            <div className="section-sub">
              النمط الأكثر انتشارًا في كل مرحلة والتوصية المقترحة لها
            </div>
            {STAGE_ORDER.map((stage) => {
              const stStudents = students.filter((s) => s.stage === stage);
              const c = computeOverallCounts(stStudents);
              const domS = dominantStyles(c);
              const totalStage = stStudents.length;
              const sum = c.V + c.A + c.R + c.K || 1;
              return (
                <div className="stage-row" key={stage}>
                  <div className="stage-name">{stage}</div>
                  <div className="stage-bars">
                    {totalStage > 0 &&
                      STYLE_ORDER.map((s) => (
                        <div
                          key={s}
                          title={`${STYLE_META[s].name}: ${c[s]}`}
                          style={{
                            width: `${(c[s] / sum) * 100}%`,
                            background: STYLE_META[s].hex,
                          }}
                        />
                      ))}
                  </div>
                  <div className="stage-dom">
                    {totalStage
                      ? `${domS.map((s) => STYLE_META[s].name).join(" / ")} · ${totalStage} طالب/ة`
                      : "لا توجد بيانات"}
                  </div>
                  <div className="stage-rec">
                    {totalStage
                      ? domS
                          .map((s) => STAGE_STYLE_TIPS[stage][s])
                          .join(" • ")
                      : "لا توجد بيانات كافية حتى الآن لهذه المرحلة."}
                  </div>
                </div>
              );
            })}
          </div>
       </div>
      )}
    </>
  );
}
