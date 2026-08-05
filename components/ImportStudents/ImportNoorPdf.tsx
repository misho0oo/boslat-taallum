"use client";

import { useState } from "react";
import {
  parseNoorPdf,
  NoorImportResult,
} from "@/lib/import/parseNoorPdf";

export default function ImportNoorPdf() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<NoorImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0] ?? null;

    setSelectedFile(file);
    setResult(null);
    setErrorMsg("");

    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setErrorMsg("يرجى اختيار ملف PDF فقط.");
      return;
    }

    try {
      setLoading(true);

      const parsedResult = await parseNoorPdf(file);

      setResult(parsedResult);
    } catch (error) {
      console.error("تعذر قراءة ملف نور:", error);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "تعذر قراءة ملف PDF. يرجى تجربة ملف آخر."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ marginTop: 20 }}>
      <div className="section-title">
        📄 استيراد بيانات الطلاب من نظام نور
      </div>

      <p
        style={{
          color: "#666",
          marginTop: 8,
          marginBottom: 16,
          lineHeight: 1.8,
        }}
      >
        ارفع ملف PDF الصادر من نظام نور، وسيتم استخراج بيانات الفصل والطلاب
        تلقائيًا.
      </p>

      <input
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileChange}
        disabled={loading}
      />

      {selectedFile && (
        <p style={{ marginTop: 12, fontWeight: 600 }}>
          الملف المختار: {selectedFile.name}
        </p>
      )}

      {loading && (
        <p style={{ marginTop: 12 }}>
          جارٍ قراءة ملف نور...
        </p>
      )}

      {errorMsg && (
        <div className="auth-error" style={{ marginTop: 12 }}>
          {errorMsg}
        </div>
      )}

      {result && (
        <div
          style={{
            marginTop: 16,
            padding: 16,
            border: "1px solid #d8e3e8",
            borderRadius: 12,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 8 }}>
            ✅ تمت قراءة الملف بنجاح
          </div>

          <div>عدد صفحات الملف: {result.pageCount}</div>

          <div>
            عدد الأحرف المستخرجة: {result.rawText.length}
          </div>

          <details style={{ marginTop: 12 }}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>
              عرض النص المستخرج للاختبار
            </summary>

            <pre
              dir="auto"
              style={{
                whiteSpace: "pre-wrap",
                marginTop: 12,
                maxHeight: 260,
                overflow: "auto",
                background: "#f7f9fa",
                padding: 12,
                borderRadius: 8,
                fontFamily: "inherit",
              }}
            >
              {result.rawText}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}