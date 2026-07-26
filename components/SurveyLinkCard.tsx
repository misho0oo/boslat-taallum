"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function SurveyLinkCard({
  link,
  title = "رابط الطلاب ورمز QR",
  description = "اطبع هذا الرمز أو اعرضه على الشاشة ليمسحه الطلاب بكاميرا الجوال وينتقلوا مباشرة إلى الاستبيان.",
  filenamePrefix = "رمز_استبيان_VARK",
}: {
  link: string;
  title?: string;
  description?: string;
  filenamePrefix?: string;
}) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copyLabel, setCopyLabel] = useState("نسخ رابط الطلاب");

  useEffect(() => {
    if (!link) return;
    QRCode.toDataURL(link, { width: 168, margin: 1, color: { dark: "#0E5A6E", light: "#ffffff" } }).then(
      setQrDataUrl
    );
  }, [link]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopyLabel("تم النسخ ✓");
      setTimeout(() => setCopyLabel("نسخ رابط الطلاب"), 1800);
    } catch {
      alert(link);
    }
  }

  function downloadQr() {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.download = `${filenamePrefix}.png`;
    a.href = qrDataUrl;
    a.click();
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

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="section-title">{title}</div>
      <div className="section-sub">{description}</div>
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
          <button className="btn btn-sm" onClick={copyLink}>
            {copyLabel}
          </button>
          <button className="btn btn-sm" onClick={downloadQr}>
            تنزيل الرمز كصورة
          </button>
          <button className="btn btn-sm" onClick={printQr}>
            طباعة الرمز
          </button>
        </div>
      </div>
    </div>
  );
}
