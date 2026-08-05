"use client";

import { FormEvent, useState } from "react";

export default function LicensePage() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");
  const [loading, setLoading] = useState(false);

 async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const cleanCode = code.trim().toUpperCase();

  if (!cleanCode) {
    setMessageType("error");
    setMessage("يرجى إدخال كود التفعيل.");
    return;
  }

  setLoading(true);
  setMessage("");
  setMessageType("");

  try {
    const response = await fetch("/api/activate-license", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code: cleanCode,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      setMessageType("error");
      setMessage(result.message || "تعذر تفعيل الاشتراك.");
      return;
    }

    setMessageType("success");
    setMessage(result.message || "تم تفعيل اشتراك بوصلة برو بنجاح.");
    setCode("");
  } catch (error) {
    console.error("Activation request error:", error);
    setMessageType("error");
    setMessage("تعذر الاتصال بالخادم. حاولي مرة أخرى.");
  } finally {
    setLoading(false);
  }
}

  return (
    <main
      dir="rtl"
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "40px 20px",
        background:
          "linear-gradient(180deg, #f1fbfa 0%, #ffffff 65%, #f8fafc 100%)",
        color: "#12343b",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: 560,
          background: "#ffffff",
          border: "1px solid #dcebea",
          borderRadius: 28,
          padding: "38px 32px",
          boxShadow: "0 20px 50px rgba(15, 111, 115, 0.12)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <span
            style={{
              display: "inline-block",
              padding: "8px 16px",
              marginBottom: 16,
              borderRadius: 999,
              background: "#dff5f3",
              color: "#087f7c",
              fontWeight: 800,
            }}
          >
            بوصلة برو
          </span>

          <h1 style={{ margin: 0, fontSize: 34 }}>تفعيل الاشتراك</h1>

          <p
            style={{
              margin: "14px 0 0",
              color: "#60777c",
              lineHeight: 1.9,
            }}
          >
        قم بإدخال كود التفعيل الذي وصلك بعد شراء الاشتراك من متجر سلة.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="activation-code"
            style={{
              display: "block",
              marginBottom: 9,
              fontWeight: 800,
            }}
          >
            كود التفعيل
          </label>

          <input
            id="activation-code"
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="مثال: BTL-XXXX-XXXX-XXXX"
            autoComplete="off"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "15px 16px",
              border: "1px solid #b9d2d1",
              borderRadius: 14,
              fontSize: 17,
              textAlign: "center",
              letterSpacing: 1,
              outline: "none",
              background: "#fbfefe",
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              marginTop: 18,
              padding: "15px 18px",
              border: 0,
              borderRadius: 14,
              background: loading ? "#7ca9aa" : "#0f6f73",
              color: "#ffffff",
              fontSize: 17,
              fontWeight: 800,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "جارٍ التحقق..." : "تفعيل بوصلة برو"}
          </button>
        </form>

        {message && (
          <div
            role="status"
            style={{
              marginTop: 18,
              padding: "13px 15px",
              borderRadius: 12,
              textAlign: "center",
              lineHeight: 1.7,
              background:
                messageType === "success" ? "#e8f8f1" : "#fff1f1",
              color: messageType === "success" ? "#176a4c" : "#a53b3b",
              border:
                messageType === "success"
                  ? "1px solid #b8e5d3"
                  : "1px solid #f0c4c4",
            }}
          >
            {message}
          </div>
        )}

        <div
          style={{
            marginTop: 26,
            paddingTop: 22,
            borderTop: "1px solid #e6eeee",
            textAlign: "center",
            color: "#60777c",
            fontSize: 14,
            lineHeight: 1.8,
          }}
        >
          ليس لديك كود التفعيل ؟ قم بشراء الاشتراك السنوي من صفحة خطط الاشتراك.
          <br />
          الكود صالح للاستخدام مرة واحدة فقط.
        </div>
      </section>
      <div style={{ width: "100%", maxWidth: 900, marginTop: 24 }}>
  <div className="topbar">
    <div className="topbar-left">
      <div>
        <h1 className="page-title">التراخيص وحقوق الاستخدام</h1>
        <div className="page-sub">
          دليل الاستخدام، وشروط الترخيص، وحقوق المنتج.
        </div>
        <div
  style={{
    marginBottom: 24,
    padding: "24px",
    borderRadius: 18,
    background: "linear-gradient(135deg,#0f766e,#14b8a6)",
    color: "#fff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 20,
    boxShadow: "0 12px 30px rgba(15,118,110,.18)",
  }}
>
  <div style={{ flex: 1, minWidth: 260 }}>
    <div
      style={{
        fontSize: 28,
        fontWeight: 800,
        marginBottom: 10,
      }}
    >
      👋 مرحبًا بك في بوصلة التعلم
    </div>

    <div
      style={{
        lineHeight: 2,
        fontSize: 15,
        opacity: .96,
      }}
    >
      نشكرك على اقتناء الأداة.

      <br />

      ستجد في هذه الصفحة دليل البدء السريع، وشروط الترخيص، وأهم المعلومات
      التي تساعدك على الاستفادة من جميع مزايا بوصلة التعلم.
    </div>
  </div>

  <div
    style={{
      minWidth: 210,
      background: "rgba(255,255,255,.12)",
      border: "1px solid rgba(255,255,255,.22)",
      borderRadius: 14,
      padding: 18,
      backdropFilter: "blur(6px)",
    }}
  >
    <div
      style={{
        fontSize: 12,
        opacity: .8,
        marginBottom: 4,
      }}
    >
      الإصدار
    </div>

    <div
      style={{
        fontSize: 24,
        fontWeight: 800,
        marginBottom: 18,
      }}
    >
      v1.0
    </div>

    <div
      style={{
        fontSize: 12,
        opacity: .8,
        marginBottom: 4,
      }}
    >
      آخر تحديث
    </div>

    <div
      style={{
        fontWeight: 700,
      }}
    >
      أغسطس 2026
    </div>
  </div>
</div>
        <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: 12,
    marginTop: 22,
    marginBottom: 26,
  }}
>
  {[
    {
      icon: "🔒",
      title: "ترخيص فردي",
      text: "مخصص لمستخدم واحد وفق سياسة الترخيص.",
    },
    {
      icon: "⚡",
      title: "تفعيل سريع",
      text: "ابدأ استخدام الأداة خلال أقل من دقيقة.",
    },
    {
      icon: "🔄",
      title: "تحديثات",
      text: "الاستفادة من تحديثات الإصدار الحالي.",
    },
    {
      icon: "💬",
      title: "دعم فني",
      text: "مساعدة عند الحاجة والإجابة عن الاستفسارات.",
    },
  ].map((item) => (
    <div
      key={item.title}
      style={{
        background: "#ffffff",
        border: "1px solid #d9edf2",
        borderRadius: 14,
        padding: "18px 16px",
        textAlign: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,.04)",
      }}
    >
      <div
        style={{
          fontSize: 30,
          marginBottom: 10,
        }}
      >
        {item.icon}
      </div>

      <div
        style={{
          fontWeight: 700,
          color: "var(--ink)",
          marginBottom: 6,
          fontSize: 15,
        }}
      >
        {item.title}
      </div>

      <div
        style={{
          fontSize: 12,
          color: "var(--ink-soft)",
          lineHeight: 1.8,
        }}
      >
        {item.text}
      </div>
    </div>
  ))}
</div>
      </div>
    </div>
  </div>

  <div className="card" style={{ marginBottom: 16 }}>
    <div className="section-title">عن الأداة</div>
    <p
      style={{
        fontSize: 13,
        color: "var(--ink-soft)",
        lineHeight: 1.9,
      }}
    >
     بوصلة التعلم منصة تعليمية تفاعلية تساعد المعلمين والمعلمات على تحليل تفضيلات التعلم لدى المتعلمين وفق نموذج VARK (البصري، السمعي، القرائي/الكتابي، والحركي)، من خلال استبانة إلكترونية وتحليل فوري للنتائج.

توفر المنصة لوحة قيادة تفاعلية، وتقارير فردية، وتحليلات للفصول، وتوصيات تعليمية ذكية، واستراتيجيات تدريس مناسبة لكل نمط تعلم، بالإضافة إلى أدوات للمقارنة بين الطلاب، ومكتبة للممارسات التدريسية، ودليل للتقنيات التعليمية الحديثة، وصفحة توثق الأساس العلمي والمراجع الأكاديمية التي بُنيت عليها الأداة.
    </p>
  </div>

 <div className="card" style={{ marginBottom: 16 }}>
  <div className="section-title">البدء السريع (5 دقائق)</div>

  <div
    style={{
      marginBottom: 16,
      padding: "12px 14px",
      borderRadius: 12,
      background: "#eef9fb",
      border: "1px solid #c9edf1",
      color: "#165f68",
      fontSize: 13,
      lineHeight: 1.9,
    }}
  >
    🚀 لا يستغرق بدء استخدام بوصلة التعلم أكثر من 5 دقائق. باتباع الخطوات
    التالية ستظهر استجابات الطلاب وتحليلاتهم تلقائيًا فور إكمال الاستبانة.
  </div>

  <ol
    style={{
      fontSize: 13,
      color: "var(--ink-soft)",
      lineHeight: 2.1,
      paddingInlineStart: 22,
      margin: 0,
    }}
  >
    <li>
      تسجيل الدخول إلى الأداة، أو إنشاء حساب جديد عند الاستخدام لأول مرة.
    </li>

    <li>
      الانتقال إلى صفحة «الفصول»، ثم اختيار «إضافة فصل» وإدخال بياناته.
    </li>

    <li>
      مشاركة رابط الاستبانة أو رمز QR الموجود في بطاقة الفصل مع الطلاب.
    </li>

    <li>
      بعد إرسال الاستجابات، تُحلل النتائج تلقائيًا وتظهر في صفحة «النتائج».
    </li>

    <li>
      الانتقال إلى «لوحة القيادة» للاطلاع على المؤشرات والرسوم البيانية
      وتوزيع أنماط التعلم.
    </li>
  </ol>

  <div className="section-title" style={{ marginTop: 24 }}>
    استكشاف إمكانيات الأداة
  </div>

  <ol
    style={{
      fontSize: 13,
      color: "var(--ink-soft)",
      lineHeight: 2.1,
      paddingInlineStart: 22,
      marginBottom: 0,
    }}
  >
    <li>مراجعة «معلومات أساسية» للتعرّف على خصائص أنماط التعلم.</li>
    <li>استخدام «التوصية الذكية» للحصول على قراءة وخطة تدريس مقترحة.</li>
    <li>استكشاف «خبرات تدريسية» والاستراتيجيات القابلة للتطبيق.</li>
    <li>الاطلاع على «التقنية الحديثة» وأمثلة دمج الذكاء الاصطناعي.</li>
    <li>إصدار التقارير الفردية ومقارنة نتائج المتعلمين.</li>
    <li>مراجعة «الأساس العلمي» والمراجع الأكاديمية المعتمدة.</li>
  </ol>
</div>

<div className="card" style={{ marginBottom: 16 }}>
    <div className="section-title">تنبيه مهم حول تفسير النتائج</div>
    <p
      style={{
        fontSize: 13,
        color: "var(--ink-soft)",
        lineHeight: 1.9,
      }}
    >
     تعرض بوصلة التعلم مؤشرات تساعد على فهم تفضيلات التعلم لدى المتعلمين، وهي أداة داعمة لاتخاذ القرار التربوي وليست أداة للتشخيص أو إصدار الأحكام.

قد تختلف تفضيلات التعلم باختلاف المهمة التعليمية، والمحتوى، والخبرة السابقة، لذلك يُنصح باستخدام النتائج بوصفها مؤشرًا يساعد على تنويع استراتيجيات التدريس، وتصميم خبرات تعليمية مرنة تراعي الفروق الفردية، مع الاستناد إلى الملاحظة الصفية وأدوات التقويم الأخرى عند اتخاذ القرارات التعليمية.  المتعلمين.
    </p>
  </div>

  <div className="card" style={{ marginBottom: 16 }}>
    <div className="section-title">الترخيص وحقوق الاستخدام</div>
    <p
      style={{
        fontSize: 13,
        color: "var(--ink-soft)",
        lineHeight: 1.9,
      }}
    >
     هذا المنتج الرقمي مرخص للمشتري الواحد، ويُسمح باستخدامه للأغراض التعليمية داخل صفه أو مدرسته أو جهته التعليمية فقط.

يشمل الترخيص استخدام الأداة والاستفادة من جميع مزاياها، ولا يشمل إعادة بيعها أو مشاركتها أو نسخها أو نشرها أو توزيعها أو إتاحتها للغير بأي وسيلة كانت، سواء بصورتها الأصلية أو بعد تعديلها، دون موافقة كتابية مسبقة من متجر مُلهم.

تعتمد الأداة على نموذج VARK بوصفه إطارًا علميًا لتصنيف تفضيلات التعلم، ولا يدّعي هذا المنتج ملكية نموذج VARK أو علامته التجارية أو مواده الأصلية.
    </p>
  </div>
<div className="card" style={{ marginBottom: 16 }}>
  <div className="section-title">الدعم والتحديثات</div>

  <div
    style={{
      background: "#eef9fb",
      border: "1px solid #c9edf1",
      borderRadius: 12,
      padding: "14px 16px",
      color: "var(--ink-soft)",
      lineHeight: 2,
      fontSize: 13,
    }}
  >
    <div style={{ marginBottom: 10 }}>
      نحرص في متجر <strong>مُلهم</strong> على تطوير الأداة باستمرار وتحسين تجربة
      المستخدم، لذلك يستفيد المشتري من المزايا التالية:
    </div>

    <ul
      style={{
        margin: 0,
        paddingInlineStart: 22,
        lineHeight: 2.1,
      }}
    >
      <li>الحصول على تحديثات الإصدار الحالي عند توفرها.</li>

      <li>دعم فني للإجابة عن الاستفسارات المتعلقة باستخدام الأداة.</li>

      <li>استقبال المقترحات والملاحظات لتطوير وتحسين المنتج.</li>

      <li>توثيق جميع التحديثات والإضافات الجديدة في صفحة المنتج.</li>
    </ul>
  </div>
</div>
  <div className="card" style={{ textAlign: "center" }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src="/logo.jpg"
      alt="شعار متجر مُلهم"
      style={{
        width: 52,
        height: 52,
        borderRadius: "50%",
        marginBottom: 10,
      }}
    />
    <p style={{ fontSize: 12, color: "var(--ink-soft)", margin: 0 }}>
      © 2026 جميع الحقوق محفوظة لمتجر مُلهم
    </p>
  </div>
</div>
    </main>
  );
}