export default function PricingPage() {
  const commonCardStyle = {
    background: "#ffffff",
    borderRadius: 24,
    padding: 30,
    display: "flex",
    flexDirection: "column" as const,
    minHeight: 470,
    boxShadow: "0 12px 35px rgba(15, 76, 86, 0.08)",
  };

  const featureStyle = {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 14,
    lineHeight: 1.7,
  };

  return (
    <main
      dir="rtl"
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg, #f5fbfb 0%, #ffffff 55%, #f8fafc 100%)",
        padding: "55px 20px 80px",
        fontFamily: "inherit",
        color: "#12343b",
      }}
    >
      <section
        style={{
          maxWidth: 1180,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            textAlign: "center",
            maxWidth: 720,
            margin: "0 auto 48px",
          }}
        >
          <span
            style={{
              display: "inline-block",
              background: "#dff5f3",
              color: "#087f7c",
              padding: "8px 16px",
              borderRadius: 999,
              fontWeight: 700,
              marginBottom: 18,
            }}
          >
            بوصلة التعلم
          </span>

          <h1
            style={{
              fontSize: "clamp(34px, 5vw, 50px)",
              margin: 0,
              fontWeight: 800,
              lineHeight: 1.3,
            }}
          >
            اختر الخطة المناسبة لك
          </h1>

          <p
            style={{
              color: "#60777c",
              fontSize: 18,
              lineHeight: 1.9,
              marginTop: 16,
            }}
          >
            ابدأ مجانًا بفصل واحد، وانتقل إلى بوصلة برو عندما تحتاج إلى
            إدارة عدد أكبر من الفصول والمتعلمين.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          {/* الخطة المجانية */}
          <article
            style={{
              ...commonCardStyle,
              border: "1px solid #dce7e9",
            }}
          >
            <div>
              <span
                style={{
                  color: "#657b80",
                  fontWeight: 700,
                  fontSize: 15,
                }}
              >
                للبدء والتجربة
              </span>

              <h2
                style={{
                  fontSize: 28,
                  margin: "10px 0",
                }}
              >
                الخطة المجانية
              </h2>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 8,
                  marginBottom: 28,
                }}
              >
                <strong style={{ fontSize: 42 }}>0</strong>
                <span style={{ color: "#60777c" }}>ريال</span>
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>إدارة فصل واحد</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>إضافة حتى 30 متعلمًا</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>تحليل أنماط التعلم تلقائيًا</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>عرض النتائج والتوصيات الأساسية</span>
              </div>
            </div>

            <a
              href="/dashboard/classes"
              style={{
                display: "block",
                textAlign: "center",
                textDecoration: "none",
                padding: "14px 18px",
                borderRadius: 14,
                border: "1px solid #0f6f73",
                color: "#0f6f73",
                fontWeight: 800,
                marginTop: 20,
              }}
            >
              ابدأ مجانًا
            </a>
          </article>

          {/* الخطة الاحترافية */}
          <article
            style={{
              ...commonCardStyle,
              border: "3px solid #0f8b87",
              position: "relative",
              transform: "translateY(-10px)",
              boxShadow: "0 20px 45px rgba(15, 139, 135, 0.16)",
            }}
          >
            <span
              style={{
                position: "absolute",
                top: -16,
                right: "50%",
                transform: "translateX(50%)",
                background: "#0f8b87",
                color: "#ffffff",
                padding: "8px 22px",
                borderRadius: 999,
                fontSize: 14,
                fontWeight: 800,
                whiteSpace: "nowrap",
              }}
            >
              الأكثر مناسبة للمعلمين
            </span>

            <div>
              <span
                style={{
                  color: "#0f8b87",
                  fontWeight: 800,
                  fontSize: 15,
                }}
              >
                اشتراك سنوي
              </span>

              <h2
                style={{
                  fontSize: 28,
                  margin: "10px 0",
                }}
              >
                بوصلة برو
              </h2>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 8,
                  marginBottom: 5,
                }}
              >
                <strong style={{ fontSize: 42 }}>39</strong>
                <span style={{ color: "#60777c" }}>ريالًا فقط</span>
              </div>

              <p
                style={{
                  color: "#70858a",
                  fontSize: 14,
                  marginBottom: 24,
                }}
              >
               اشتراك لمدة سنة كاملة يمنحك الوصول الكامل إلى جميع مزايا بوصلة برو والتحديثات المستقبلية.
              </p>
            </div>

            <div style={{ flex: 1 }}>
              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>إدارة فصول متعددة</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>إضافة عدد أكبر من المتعلمين</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>التقارير الفردية والتصدير</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>التحليلات والمقارنات المتقدمة</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>جميع التحديثات خلال مدة الاشتراك</span>
              </div>
            </div>

            <a
  href="https://salla.sa/Molhm120/كود-تفعيل-منصة-بوصلة-التعلم/p11974168"
  target="_blank"
  rel="noopener noreferrer"
  style={{
    display: "block",
    textAlign: "center",
    textDecoration: "none",
    padding: "15px 18px",
    borderRadius: 14,
    background: "#0f6f73",
    color: "#ffffff",
    fontWeight: 800,
    marginTop: 20,
    boxShadow: "0 10px 22px rgba(15,111,115,0.2)",
  }}
>
  شراء كود التفعيل
</a>

<p
  style={{
    marginTop: 10,
    fontSize: 12,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 1.6,
  }}
>
  📩 يتم إرسال كود التفعيل بعد تأكيد الطلب عبر متجر سلة.
</p>
              
    
           
          </article>

          {/* خطة المدارس */}
          <article
            style={{
              ...commonCardStyle,
              border: "1px solid #dce7e9",
            }}
          >
            <div>
              <span
                style={{
                  color: "#657b80",
                  fontWeight: 700,
                  fontSize: 15,
                }}
              >
                للمدارس والجهات
              </span>

              <h2
                style={{
                  fontSize: 28,
                  margin: "10px 0",
                }}
              >
                الخطة المؤسسية
              </h2>

              <div
                style={{
                  marginBottom: 28,
                  minHeight: 58,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <strong style={{ fontSize: 30 }}>تواصل معنا</strong>
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>اشتراكات متعددة للمعلمين</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>باقات مرنة بحسب عدد المستخدمين</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>متابعة ودعم فني</span>
              </div>

              <div style={featureStyle}>
                <span style={{ color: "#0d9488" }}>✓</span>
                <span>إمكانية تقديم عرض سعر خاص</span>
              </div>
            </div>

            <a
  href="https://wa.me/966533783052?text=السلام عليكم، أرغب في الحصول على عرض سعر للخطة المؤسسية لمنصة بوصلة التعلم."
  target="_blank"
  rel="noopener noreferrer"
  style={{
    display: "block",
    textAlign: "center",
    textDecoration: "none",
    padding: "14px 18px",
    borderRadius: 14,
    border: "1px solid #0f6f73",
    color: "#0f6f73",
    fontWeight: 800,
    marginTop: 20,
  }}
>
  طلب عرض سعر عبر واتساب
</a>
          </article>
        </div>

        <div
          style={{
            marginTop: 40,
            padding: "20px 24px",
            borderRadius: 18,
            background: "#edf8f7",
            textAlign: "center",
            color: "#3f6065",
            lineHeight: 1.8,
          }}
        >
          لديك كود تفعيل من متجر سلة؟ انتقل إلى صفحة التفعيل وأدخل الكود
          لبدء اشتراكك.
        </div>
      </section>
    </main>
  );
}