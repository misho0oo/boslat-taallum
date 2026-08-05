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
 const [exportMenuOpen, setExportMenuOpen] = useState(false);
 const [bulkExportMenuOpen, setBulkExportMenuOpen] = useState(false);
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
   console.log(reportRef.current);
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
const exportMenuItemStyle = {
  width: "100%",
  border: "none",
  background: "transparent",
  padding: "10px 12px",
  borderRadius: 8,
  textAlign: "right" as const,
  cursor: "pointer",
  fontSize: 14,
  fontFamily: "inherit",
};
  return (
    <><div
  className="field"
  style={{
    minWidth: 280,
    maxWidth: 340,
    background: "#ffffff",
    border: "1px solid #d9d9d9",
    borderRadius: 14,
    padding: "10px 14px",
  }}
>
  <label
    className="field-label"
    style={{
      display: "block",
      marginBottom: 6,
      fontWeight: 600,
    }}
  >
    اختر اسم الطالبة
  </label>

  <select
    value={selectedId}
    onChange={(e) => setSelectedId(e.target.value)}
    style={{
      width: "100%",
      height: 44,
      background: "#ffffff",
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      padding: "0 12px",
      fontSize: 15,
      fontFamily: "inherit",
      color: "#111827",
      cursor: "pointer",
      outline: "none",
    }}
  >
    {sorted.length === 0 ? (
      <option value="">لا توجد طالبات في الفصل المحدد</option>
    ) : (
      sorted.map((student) => (
        <option key={student.id} value={student.id}>
          {student.name} — {student.grade}
        </option>
      ))
    )}
  </select>
</div>
      <div className="topbar-actions" style={{ position: "relative", display: "flex", gap: 12 }}>

  {/* تصدير التقرير الفردي */}
  <div style={{ position: "relative" }}>
    <button
      type="button"
      className="btn"
      onClick={() => setExportMenuOpen((prev) => !prev)}
    >
      تصدير التقرير الفردي ▼
    </button>

    {exportMenuOpen && (
      <div
        style={{
          position: "absolute",
          top: "calc(100% + 8px)",
          left: 0,
          minWidth: 220,
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          padding: 8,
          boxShadow: "0 12px 30px rgba(0,0,0,.12)",
          display: "grid",
          gap: 4,
          zIndex: 100,
        }}
      >
        <button
          type="button"
          style={exportMenuItemStyle}
          onClick={() => {
            printReport();
            setExportMenuOpen(false);
          }}
        >
          طباعة التقرير
        </button>

        <button
          type="button"
          style={exportMenuItemStyle}
          disabled={!selected || !!busy}
          onClick={() => {
            exportPdfSingle();
            setExportMenuOpen(false);
          }}
        >
          تنزيل PDF
        </button>
      </div>
    )}
  </div>

  {/* تصدير الكل */}
 <div style={{ position: "relative" }}>
  <button
    type="button"
    className="btn"
    onClick={() => {
      setBulkExportMenuOpen((prev) => !prev);
      setExportMenuOpen(false);
    }}
  >
    تصدير الكل {bulkExportMenuOpen ? "▲" : "▼"}
  </button>

  {bulkExportMenuOpen && (
    <div
      style={{
        position: "absolute",
        top: "calc(100% + 8px)",
        right: 0,
        minWidth: 210,
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: 8,
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.12)",
        zIndex: 100,
        display: "grid",
        gap: 4,
      }}
    >
      <button
        type="button"
        style={exportMenuItemStyle}
        onClick={() => {
          exportExcelBulk();
          setBulkExportMenuOpen(false);
        }}
      >
        تصدير الكل Excel
      </button>

      <button
        type="button"
        style={exportMenuItemStyle}
        onClick={() => {
          exportPdfBulk();
          setBulkExportMenuOpen(false);
        }}
      >
        تصدير الكل PDF
      </button>
    </div>
  )}
</div>

</div>

{busy && <div className="hint-small">{busy}</div>}
       

      {loading ? (
        <div className="card">
          <div className="empty-state">جارٍ التحميل...</div>
        </div>
      ) : selected ? (
        <div
          ref={reportRef}
          id="report-print"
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
