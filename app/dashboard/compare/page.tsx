"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Student } from "@/lib/types";
import { STYLE_META, STYLE_ORDER, StyleKey } from "@/lib/data/styleMeta";

const COMPARE_PALETTE = ["#0E5A6E", "#BE8A26", "#0E7A8C", "#71416B", "#B04A1E"];

export default function ComparePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState<boolean | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [wholeClassMode, setWholeClassMode] = useState(false);
  const [busy, setBusy] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<import("chart.js").Chart | null>(null);
  const exportAreaRef = useRef<HTMLDivElement>(null);
  const classId = useSearchParams().get("classId");

 useEffect(() => {
  const supabase = createClient();

  async function loadPage() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setIsPro(false);
      setLoading(false);
      return;
    }

    const { data: teacherProfile, error: teacherError } = await supabase
  .from("teachers")
  .select("plan, subscription_status, subscription_end")
  .eq("id", user.id)
  .maybeSingle();

if (teacherError) {
  console.error("Teacher subscription check error:", teacherError);
}

const subscriptionEnd = teacherProfile?.subscription_end
  ? new Date(teacherProfile.subscription_end)
  : null;

const hasPro =
  teacherProfile?.plan?.toUpperCase() === "PRO" &&
  teacherProfile?.subscription_status?.toLowerCase() === "active" &&
  subscriptionEnd !== null &&
  !Number.isNaN(subscriptionEnd.getTime()) &&
  subscriptionEnd.getTime() > Date.now();
    setIsPro(hasPro);

    if (!hasPro) {
      setLoading(false);
      return;
    }

    let query = supabase.from("students").select("*");

    if (classId) {
      query = query.eq("class_id", classId);
    }

    const { data } = await query;

    setStudents((data as Student[]) ?? []);
    setLoading(false);
  }

  loadPage();
}, [classId]);

  const filtered = useMemo(() => {
    let list = [...students].sort((a, b) => a.name.localeCompare(b.name, "ar"));
    if (search.trim()) list = list.filter((s) => s.name.includes(search.trim()));
    if (stageFilter) list = list.filter((s) => s.stage === stageFilter);
    return list;
  }, [students, search, stageFilter]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) {
        alert("يمكن مقارنة 5 طلاب كحد أقصى.");
        return prev;
      }
      return [...prev, id];
    });
  }

  function selectFirstFive() {
    setSelectedIds(filtered.slice(0, 5).map((s) => s.id));
  }

  const chosen = wholeClassMode ? students : students.filter((s) => selectedIds.includes(s.id));

  function spread(st: Student) {
    const vals = [st.v_score, st.a_score, st.r_score, st.k_score];
    return Math.max(...vals) - Math.min(...vals);
  }

  useEffect(() => {
    if (!canvasRef.current) return;
    const showChart = wholeClassMode ? chosen.length > 0 : chosen.length >= 2;
    if (!showChart) {
      chartInstance.current?.destroy();
      chartInstance.current = null;
      return;
    }

    let cancelled = false;
    import("chart.js/auto").then(({ Chart }) => {
      if (cancelled || !canvasRef.current) return;
      chartInstance.current?.destroy();

      if (wholeClassMode) {
        const avg: Record<StyleKey, number> = { V: 0, A: 0, R: 0, K: 0 };
        chosen.forEach((st) => {
          avg.V += st.v_score;
          avg.A += st.a_score;
          avg.R += st.r_score;
          avg.K += st.k_score;
        });
        STYLE_ORDER.forEach((s) => (avg[s] = avg[s] / chosen.length));
        chartInstance.current = new Chart(canvasRef.current, {
          type: "bar",
          data: {
            labels: STYLE_ORDER.map((s) => STYLE_META[s].name),
            datasets: [
              {
                label: "متوسط درجات الفصل",
                data: STYLE_ORDER.map((s) => Math.round(avg[s] * 10) / 10),
                backgroundColor: STYLE_ORDER.map((s) => STYLE_META[s].hex),
                borderRadius: 6,
              },
            ],
          },
          options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 15 } } },
        });
      } else {
        chartInstance.current = new Chart(canvasRef.current, {
          type: "radar",
          data: {
            labels: STYLE_ORDER.map((s) => STYLE_META[s].name),
            datasets: chosen.map((st, i) => ({
              label: st.name,
              data: STYLE_ORDER.map((s) =>
                Math.round((st[(s.toLowerCase() + "_score") as "v_score"] / 15) * 100)
              ),
              borderColor: COMPARE_PALETTE[i % COMPARE_PALETTE.length],
              backgroundColor: COMPARE_PALETTE[i % COMPARE_PALETTE.length] + "26",
              pointBackgroundColor: COMPARE_PALETTE[i % COMPARE_PALETTE.length],
              borderWidth: 2,
            })),
          },
          options: {
            plugins: {
              legend: { position: "bottom", labels: { font: { family: "IBM Plex Sans Arabic" } } },
            },
            scales: {
              r: {
                min: 0,
                max: 100,
                ticks: { stepSize: 25, backdropColor: "transparent", font: { size: 9 } },
                pointLabels: { font: { family: "IBM Plex Sans Arabic", size: 12 } },
              },
            },
          },
        });
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wholeClassMode, JSON.stringify(chosen.map((c) => c.id))]);

 async function exportPdf() {
  if (!exportAreaRef.current) return;

  setBusy("جارٍ التجهيز...");

  try {
    const html2canvas = (await import("html2canvas")).default;
    const { jsPDF } = await import("jspdf");

    const element = exportAreaRef.current;

    const canvas = await html2canvas(exportAreaRef.current, {
  scale: 2,
  backgroundColor: "#ffffff",
  useCORS: true,
  scrollX: 0,
  scrollY: 0,
  windowWidth: exportAreaRef.current.scrollWidth,
  windowHeight: exportAreaRef.current.scrollHeight,
});

    const pdf = new jsPDF("p", "pt", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const margin = 28;
    const printableWidth = pageWidth - margin * 2;
    const printableHeight = pageHeight - margin * 2;

    const scale = printableWidth / canvas.width;
    const pageCanvasHeight = printableHeight / scale;

    let renderedHeight = 0;
    let pageIndex = 0;

    while (renderedHeight < canvas.height) {
      const sliceHeight = Math.min(
        pageCanvasHeight,
        canvas.height - renderedHeight
      );

      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;

      const ctx = pageCanvas.getContext("2d");

      if (!ctx) {
        throw new Error("تعذر إنشاء صفحة PDF");
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

      ctx.drawImage(
        canvas,
        0,
        renderedHeight,
        canvas.width,
        sliceHeight,
        0,
        0,
        canvas.width,
        sliceHeight
      );

      const pageImgData = pageCanvas.toDataURL("image/png");

      const renderedPageHeight = sliceHeight * scale;

      if (pageIndex > 0) {
        pdf.addPage();
      }

      pdf.addImage(
        pageImgData,
        "PNG",
        margin,
        margin,
        printableWidth,
        renderedPageHeight
      );

      renderedHeight += sliceHeight;
      pageIndex += 1;
    }

    pdf.save(
      (wholeClassMode ? "مقارنة_الفصل" : "مقارنة_الطلاب") + ".pdf"
    );
  } catch (e) {
    console.error(e);
    alert("تعذّر إنشاء ملف PDF.");
  }

  setBusy("");
}

 async function exportPng() {
  if (!exportAreaRef.current) return;

  setBusy("جارٍ التجهيز...");

  try {
    const html2canvas = (await import("html2canvas")).default;

    const canvas = await html2canvas(exportAreaRef.current, {
  scale: 2,
  backgroundColor: "#ffffff",
  useCORS: true,
  scrollX: 0,
  scrollY: 0,
  windowWidth: exportAreaRef.current.scrollWidth,
  windowHeight: exportAreaRef.current.scrollHeight,
});

    // إنشاء لوحة أكبر لإضافة هوامش
    const padding = 40;

    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = canvas.width + padding * 2;
    finalCanvas.height = canvas.height + padding * 2;

    const ctx = finalCanvas.getContext("2d");

    if (!ctx) throw new Error();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

    ctx.drawImage(canvas, padding, padding);

    const link = document.createElement("a");
    link.download =
      (wholeClassMode ? "مقارنة_الفصل" : "مقارنة_الطلاب") + ".png";

    link.href = finalCanvas.toDataURL("image/png");
    link.click();

  } catch (e) {
    console.error(e);
    alert("تعذّر إنشاء الصورة.");
  }

  setBusy("");
}

  const freq: Record<StyleKey, number> = { V: 0, A: 0, R: 0, K: 0 };
  chosen.forEach((st) => st.dominant_styles.forEach((s) => freq[s]++));
  const maxFreq = Math.max(freq.V, freq.A, freq.R, freq.K);
  const commonStyles = STYLE_ORDER.filter((s) => freq[s] === maxFreq && maxFreq > 0);
  const mostFocused = [...chosen].sort((a, b) => spread(b) - spread(a))[0];
  const mostBalanced = [...chosen].sort((a, b) => spread(a) - spread(b))[0];

  const showResult = wholeClassMode ? chosen.length > 0 : chosen.length >= 2;
if (isPro === null || loading) {
  return (
    <div
      className="card"
      style={{
        padding: 28,
        textAlign: "center",
      }}
    >
      جارٍ التحقق من صلاحية الاشتراك...
    </div>
  );
}

if (!isPro) {
  return (
    <div
      className="card"
      style={{
        maxWidth: 680,
        margin: "40px auto",
        padding: "42px 28px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 48, marginBottom: 14 }}>🔒</div>

      <h1
        style={{
          margin: "0 0 12px",
          fontSize: 28,
          color: "var(--ink)",
        }}
      >
        مقارنة الطلاب متاحة في بوصلة برو
      </h1>

      <p
        style={{
          margin: "0 auto 24px",
          maxWidth: 520,
          color: "var(--ink-soft)",
          fontSize: 14,
          lineHeight: 2,
        }}
      >
        تتيح لك هذه الميزة مقارنة نتائج ما يصل إلى خمسة طلاب، وعرض الفروق
        والتشابهات بينهم من خلال الرسم البياني والقراءة التحليلية.
      </p>

      <a
        href="/pricing"
        style={{
          display: "inline-block",
          padding: "13px 24px",
          borderRadius: 12,
          background: "#0f766e",
          color: "#ffffff",
          fontWeight: 800,
          textDecoration: "none",
        }}
      >
        الاطلاع على خطط بوصلة برو
      </a>
    </div>
  );
}
  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">مقارنة الطلاب</h1>
            <div className="page-sub">
              اختر طالبين أو أكثر (حتى 5) لمقارنة أنماط تعلمهم جنبًا إلى جنب، أو قارن الفصل كاملًا دفعة واحدة.
            </div>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            className="btn btn-primary"
            onClick={() => setWholeClassMode((v) => !v)}
          >
            {wholeClassMode ? "الرجوع للتحديد اليدوي" : "مقارنة كل طلاب الفصل"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card">
          <div className="empty-state">جارٍ التحميل...</div>
        </div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: "280px 1fr" }}>
          <div className="card" style={wholeClassMode ? { opacity: 0.45, pointerEvents: "none" } : undefined}>
            <div className="section-title">اختر المتعلمين</div>
            <div className="section-sub">{selectedIds.length} من أصل 5 محددين</div>
            <input
              type="text"
              placeholder="بحث بالاسم..."
              style={{ marginBottom: 8 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              style={{ marginBottom: 8 }}
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
            >
              <option value="">كل المراحل</option>
              <option value="ابتدائي">ابتدائي</option>
              <option value="متوسط">متوسط</option>
              <option value="ثانوي">ثانوي</option>
            </select>
            <button className="btn btn-sm" style={{ width: "100%", marginBottom: 10 }} onClick={selectFirstFive}>
              تحديد أول 5 من القائمة الحالية
            </button>
            <div className="compare-list">
              {students.length === 0 ? (
                <div className="compare-empty">لا توجد استجابات بعد.</div>
              ) : filtered.length === 0 ? (
                <div className="compare-empty">لا نتائج مطابقة للبحث/الفلتر.</div>
              ) : (
                filtered.map((st) => (
                  <label className="compare-item" key={st.id}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(st.id)}
                      onChange={() => toggleSelect(st.id)}
                    />
                    <span>
                      {st.name} — {st.grade}
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="card">
              {!showResult ? (
                <div className="compare-empty">
                  {wholeClassMode
                    ? "لا توجد استجابات بعد لمقارنة الفصل."
                    : "اختر طالبين على الأقل من القائمة لعرض المقارنة."}
                </div>
              ) : (
                <div ref={exportAreaRef} id="compare-print">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div className="section-title">
                        {wholeClassMode ? "مقارنة جميع طلاب الفصل" : "مقارنة بروفايلات الأنماط"}
                      </div>
                      <div className="section-sub">
                        {wholeClassMode
                          ? `مقارنة شاملة لكل الطلاب المستجيبين (${chosen.length} طالب/ة) — متوسط الفصل في كل نمط، وجدول تفصيلي كامل.`
                          : "شكل تفضيلات كل متعلم على المحاور الأربعة (بالنسبة المئوية من 15 سؤالًا)"}
                      </div>
                    </div>
                    <div className="topbar-actions tabs-hide-print">
                      <button className="btn btn-sm" onClick={() => window.print()}>
                        طباعة
                      </button>
                      <button className="btn btn-sm" onClick={exportPdf} disabled={!!busy}>
                        تنزيل PDF
                      </button>
                      <button className="btn btn-sm" onClick={exportPng} disabled={!!busy}>
                        تنزيل كصورة
                      </button>
                    </div>
                  </div>

                  <canvas ref={canvasRef} height={wholeClassMode ? 160 : 230} />

                  <div className="smart-box" style={{ marginTop: 16 }}>
                    <h4>🔎 قراءة تلقائية للمقارنة</h4>
                    <p style={{ margin: "0 0 8px" }}>
                      {maxFreq >= 2
                        ? `يشترك ${maxFreq} من أصل ${chosen.length} طلاب مُختارين في تفضيل النمط ${commonStyles
                            .map((s) => STYLE_META[s].name)
                            .join(" و ")}، ما قد يبرر تصميم نشاط رئيس مشترك لهذه المجموعة الفرعية.`
                        : "لا يوجد نمط سائد مشترك واضح بين أغلب الطلاب المختارين — تفضيلاتهم متفرقة بين الأنماط الأربعة."}
                    </p>
                    {mostFocused && mostBalanced && (
                      <p style={{ margin: 0 }}>
                        <b>{mostFocused.name}</b> يُظهر أوضح تفضيل فردي (فرق {spread(mostFocused)} نقاط بين
                        أعلى وأقل نمط)، بينما يُظهر <b>{mostBalanced.name}</b> أكثر البروفايلات توازنًا بين
                        الأنماط الأربعة (فرق {spread(mostBalanced)} فقط) — ما يعني إمكانية استجابته لأكثر من
                        أسلوب تدريس.
                      </p>
                    )}
                  </div>

                  <div className="tbl-wrap" style={{ marginTop: 18 }}>
                    <table className="cmp-table">
                      <thead>
                        <tr>
                          <th>الاسم</th>
                          <th>الصف</th>
                          <th>V</th>
                          <th>A</th>
                          <th>R</th>
                          <th>K</th>
                          <th>النمط السائد</th>
                          <th>النسبة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {chosen.map((st) => (
                          <tr key={st.id}>
                            <td>{st.name}</td>
                            <td>{st.grade}</td>
                            <td>{st.v_score}</td>
                            <td>{st.a_score}</td>
                            <td>{st.r_score}</td>
                            <td>{st.k_score}</td>
                            <td>
                              {st.dominant_styles.map((s) => (
                                <span key={s} className={`badge ${STYLE_META[s].badge}`}>
                                  {STYLE_META[s].name}
                                </span>
                              ))}
                            </td>
                            <td>{st.pct}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
