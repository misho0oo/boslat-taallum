"use client";

import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/client";
import { STYLE_META } from "@/lib/data/styleMeta";
import { Student } from "@/lib/types";

export default function ResultsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [surveyLink, setSurveyLink] = useState("");
  const [copyLabel, setCopyLabel] = useState("نسخ رابط الطلاب");

  const loadResults = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("students")
      .select("*")
      .order("created_at", { ascending: false });
    setStudents((data as Student[]) ?? []);
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    await loadResults();
  }, [loadResults]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount pattern, RLS-scoped read
    loadResults();

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      const link = `${window.location.origin}/survey/${data.user.id}`;
      setSurveyLink(link);
      QRCode.toDataURL(link, { width: 168, margin: 1, color: { dark: "#0E5A6E", light: "#ffffff" } }).then(
        setQrDataUrl
      );
    });
  }, [loadResults]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(surveyLink);
      setCopyLabel("تم النسخ ✓");
      setTimeout(() => setCopyLabel("نسخ رابط الطلاب"), 1800);
    } catch {
      alert(surveyLink);
    }
  }

  function downloadQr() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.download = "رمز_استبيان_VARK.png";
    link.href = qrDataUrl;
    link.click();
  }

  function printQr() {
    if (!qrDataUrl) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>رمز استبيان VARK</title></head>
      <body style="text-align:center;font-family:sans-serif;padding:40px;">
        <h2>امسح الرمز لبدء استبيان أنماط التعلم</h2>
        <img src="${qrDataUrl}" style="width:280px;height:280px;">
      </body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  }

  async function resetData() {
    if (
      !confirm(
        "سيتم حذف جميع استجابات طلابك المحفوظة نهائيًا. هل أنت متأكد؟"
      )
    )
      return;
    const supabase = createClient();
    await supabase
      .from("students")
      .delete()
      .in("id", students.map((s) => s.id));
    await loadResults();
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">النتائج</h1>
            <div className="page-sub">
              جميع استجابات الاستبيان المُجمّعة تلقائيًا.
            </div>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="btn" onClick={copyLink}>
            {copyLabel}
          </button>
          <button className="btn" onClick={refresh}>
            تحديث
          </button>
          <button className="btn btn-danger" onClick={resetData}>
            مسح كل البيانات
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title">رمز QR لرابط الطلاب</div>
        <div className="section-sub">
          اطبع هذا الرمز أو اعرضه على الشاشة ليمسحه الطلاب بكاميرا الجوال
          وينتقلوا مباشرة إلى الاستبيان.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
          <div
            style={{
              padding: 12,
              background: "#fff",
              border: "1px solid var(--line)",
              borderRadius: 12,
            }}
          >
            {qrDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="رمز رابط الاستبيان" width={168} height={168} />
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button className="btn btn-sm" onClick={downloadQr}>
              تنزيل الرمز كصورة
            </button>
            <button className="btn btn-sm" onClick={printQr}>
              طباعة الرمز
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="tbl-wrap">
          {loading ? (
            <div className="empty-state">جارٍ التحميل...</div>
          ) : students.length === 0 ? (
            <div className="empty-state">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              >
                <path d="M4 5h16M4 10h16M4 15h10M4 20h10" />
              </svg>
              <div>
                لا توجد استجابات بعد. شارك رابط الطلاب (زر &quot;نسخ رابط
                الطلاب&quot; أعلاه) ليصلك ردودهم هنا.
              </div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>الصف</th>
                  <th>V</th>
                  <th>A</th>
                  <th>R</th>
                  <th>K</th>
                  <th>النمط السائد</th>
                  <th>نسبة النمط</th>
                  <th>عدد الإجابات</th>
                  <th>حالة الاكتمال</th>
                </tr>
              </thead>
              <tbody>
                {students.map((st) => (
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
                    <td>{st.answered_count} / 15</td>
                    <td className={st.status === "مكتملة" ? "status-ok" : "status-pending"}>
                      {st.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
