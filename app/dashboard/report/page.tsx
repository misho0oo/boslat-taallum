"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Student } from "@/lib/types";
import { buildReportCardHtml, reportRowsForExcel } from "@/lib/reportHtml";

export default function ReportPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const reportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const classId = useSearchParams().get("classId");

  useEffect(() => {
    const supabase = createClient();
    let query = supabase.from("students").select("*");
    if (classId) query = query.eq("class_id", classId);
    query.then(({ data }) => {
      const list = (data as Student[]) ?? [];
      setStudents(list);
      const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name, "ar"));
      setSelectedId(sorted.length ? sorted[0].id : "");
      setLoading(false);
    });
  }, [classId]);

  const sorted = [...students].sort((a, b) => a.name.localeCompare(b.name, "ar"));
  const selected = students.find((s) => s.id === selectedId) ?? null;

  async function printReport() {
    window.print();
  }

  async function exportExcelSingle() {
    if (!selected) return;
    const XLSX = await import("xlsx");
    const ws = XLSX.utils.aoa_to_sheet(reportRowsForExcel(selected));
    ws["!cols"] = [{ wch: 22 }, { wch: 90 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "التقرير الفردي");
    XLSX.writeFile(wb, selected.name + "_تقرير_VARK.xlsx");
  }

  async function exportPdfSingle() {
    if (!selected || !reportRef.current) return;
    setBusy("جارٍ التجهيز...");
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "pt", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgW = pageWidth - 40;
      const imgH = (imgW * canvas.height) / canvas.width;
      let heightLeft = imgH;
      let position = 20;
      pdf.addImage(imgData, "PNG", 20, position, imgW, imgH);
      heightLeft -= pageHeight - 40;
      while (heightLeft > 0) {
        position = heightLeft - imgH + 20;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 20, position, imgW, imgH);
        heightLeft -= pageHeight - 40;
      }
      pdf.save(selected.name + "_تقرير_VARK.pdf");
    } catch (e) {
      console.error(e);
      alert("تعذّر إنشاء ملف PDF. جرّب زر الطباعة كبديل.");
    }
    setBusy("");
  }

  async function exportExcelBulk() {
    if (students.length === 0) {
      alert("لا توجد استجابات بعد لتصديرها.");
      return;
    }
    setBusy("جارٍ التجهيز...");
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();
      const summaryRows: (string | number)[][] = [
        ["الاسم", "الصف", "V", "A", "R", "K", "النمط السائد", "نسبة النمط", "حالة الاكتمال"],
      ];
      students.forEach((st) => {
        summaryRows.push([
          st.name,
          st.grade,
          st.v_score,
          st.a_score,
          st.r_score,
          st.k_score,
          st.dominant_styles.join(" + "),
          st.pct + "%",
          st.status,
        ]);
      });
      const summaryWs = XLSX.utils.aoa_to_sheet(summaryRows);
      summaryWs["!cols"] = [
        { wch: 20 },
        { wch: 16 },
        { wch: 6 },
        { wch: 6 },
        { wch: 6 },
        { wch: 6 },
        { wch: 18 },
        { wch: 12 },
        { wch: 12 },
      ];
      XLSX.utils.book_append_sheet(wb, summaryWs, "ملخص الفصل");

      const usedNames = new Set<string>();
      students.forEach((st) => {
        const ws = XLSX.utils.aoa_to_sheet(reportRowsForExcel(st));
        ws["!cols"] = [{ wch: 22 }, { wch: 90 }];
        const base = st.name.replace(/[\\/?*[\]:]/g, " ").slice(0, 28) || "طالب";
        let finalName = base;
        let i = 2;
        while (usedNames.has(finalName)) {
          finalName = base.slice(0, 25) + " " + i;
          i++;
        }
        usedNames.add(finalName);
        XLSX.utils.book_append_sheet(wb, ws, finalName);
      });
      XLSX.writeFile(wb, "تقارير_الفصل_كاملة_VARK.xlsx");
    } catch (e) {
      console.error(e);
      alert("تعذّر إنشاء ملف Excel.");
    }
    setBusy("");
  }

  async function exportPdfBulk() {
    if (students.length === 0) {
      alert("لا توجد استجابات بعد لتصديرها.");
      return;
    }
    if (!stageRef.current) return;
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF("p", "pt", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < students.length; i++) {
        const st = students[i];
        setBusy(`جارٍ التجهيز... (${i + 1}/${students.length})`);
        stageRef.current.innerHTML = buildReportCardHtml(st);
        await new Promise((r) => setTimeout(r, 30));
        const canvas = await html2canvas(stageRef.current, {
          scale: 1.6,
          backgroundColor: "#ffffff",
        });
        const imgData = canvas.toDataURL("image/png");
        const imgW = pageWidth - 40;
        const imgH = (imgW * canvas.height) / canvas.width;
        if (i > 0) pdf.addPage();
        let heightLeft = imgH;
        let position = 20;
        pdf.addImage(imgData, "PNG", 20, position, imgW, imgH);
        heightLeft -= pageHeight - 40;
        while (heightLeft > 0) {
          position = heightLeft - imgH + 20;
          pdf.addPage();
          pdf.addImage(imgData, "PNG", 20, position, imgW, imgH);
          heightLeft -= pageHeight - 40;
        }
      }
      pdf.save("تقارير_الفصل_كاملة_VARK.pdf");
    } catch (e) {
      console.error(e);
      alert("تعذّر إنشاء ملف PDF لكل التقارير.");
    }
    stageRef.current.innerHTML = "";
    setBusy("");
  }

  return (
    <>
      <div className="topbar tabs-hide-print">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">التقرير الفردي</h1>
            <div className="page-sub">
              اختر اسم المتعلم لعرض تحليل نمط تعلمه الكامل.
            </div>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="btn" onClick={printReport}>
            طباعة
          </button>
          <button className="btn" onClick={exportExcelSingle} disabled={!selected}>
            تنزيل Excel
          </button>
          <button
            className="btn btn-primary"
            onClick={exportPdfSingle}
            disabled={!selected || !!busy}
          >
            تنزيل PDF
          </button>
        </div>
      </div>

      <div className="card tabs-hide-print">
        <div className="select-row" style={{ justifyContent: "space-between", gap: 14 }}>
          <div className="field" style={{ maxWidth: 320 }}>
            <label className="field-label">اختر اسم المتعلم</label>
            <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              {sorted.length === 0 && <option value="">— لا توجد استجابات بعد —</option>}
              {sorted.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.grade}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">تصدير تقارير الفصل كاملة</label>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-sm" onClick={exportExcelBulk} disabled={!!busy}>
                تصدير الكل (Excel)
              </button>
              <button className="btn btn-sm" onClick={exportPdfBulk} disabled={!!busy}>
                تصدير الكل (PDF)
              </button>
            </div>
          </div>
        </div>
        {busy && <div className="hint-small">{busy}</div>}
      </div>

      {loading ? (
        <div className="card">
          <div className="empty-state">جارٍ التحميل...</div>
        </div>
      ) : selected ? (
        <div
          ref={reportRef}
          dangerouslySetInnerHTML={{ __html: buildReportCardHtml(selected) }}
        />
      ) : (
        <div className="card">
          <div className="empty-state">لا توجد استجابات بعد لعرضها.</div>
        </div>
      )}

      <div
        ref={stageRef}
        style={{ position: "fixed", left: -9999, top: 0, width: 760, background: "#fff" }}
      />
    </>
  );
}
