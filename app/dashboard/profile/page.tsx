"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type PlanType = "FREE" | "PRO";

type TeacherProfile = {
  plan: string | null;
  subscription_status: string | null;
  subscription_end: string | null;
};

type Subscription = {
  starts_at: string | null;
  ends_at: string | null;
  status: string | null;
};

const saudiCities = [
  "الرياض",
  "جدة",
  "مكة المكرمة",
  "المدينة المنورة",
  "الدمام",
  "الخبر",
  "الظهران",
  "الطائف",
  "أبها",
  "خميس مشيط",
  "بريدة",
  "تبوك",
  "حائل",
  "الأحساء",
  "القطيف",
  "ينبع",
  "نجران",
  "جازان",
  "الباحة",
  "عرعر",
  "سكاكا",
  "القريات",
];

function formatArabicDate(dateValue: string | null) {
  if (!dateValue) return "لا يوجد";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "غير محدد";
  }

  return date.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function translateSubscriptionStatus(status: string, endsAt: string | null) {
  if (endsAt) {
    const endDate = new Date(endsAt);

    if (!Number.isNaN(endDate.getTime()) && endDate.getTime() < Date.now()) {
      return "منتهي";
    }
  }

  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "active") return "نشط";
  if (normalizedStatus === "expired") return "منتهي";
  if (normalizedStatus === "cancelled") return "ملغي";
  if (normalizedStatus === "canceled") return "ملغي";
  if (normalizedStatus === "pending") return "قيد الانتظار";
  if (normalizedStatus === "free") return "مجاني";

  return status || "مجاني";
}

function calculateRemainingDays(endsAt: string | null) {
  if (!endsAt) return null;

  const endDate = new Date(endsAt);

  if (Number.isNaN(endDate.getTime())) {
    return null;
  }

  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  return Math.max(
    0,
    Math.ceil((endDate.getTime() - Date.now()) / millisecondsPerDay)
  );
}

function calculateSubscriptionDuration(
  startsAt: string | null,
  endsAt: string | null
) {
  if (!startsAt || !endsAt) return "غير محددة";

  const startDate = new Date(startsAt);
  const endDate = new Date(endsAt);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime())
  ) {
    return "غير محددة";
  }

  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const totalDays = Math.round(
    (endDate.getTime() - startDate.getTime()) / millisecondsPerDay
  );

  if (totalDays >= 360 && totalDays <= 370) {
    return "سنة واحدة";
  }

  if (totalDays >= 720 && totalDays <= 740) {
    return "سنتان";
  }

  if (totalDays >= 28) {
    const months = Math.max(1, Math.round(totalDays / 30));

    if (months === 1) return "شهر واحد";
    if (months === 2) return "شهران";
    if (months >= 3 && months <= 10) return `${months} أشهر`;

    return `${months} شهرًا`;
  }

  if (totalDays === 1) return "يوم واحد";
  if (totalDays === 2) return "يومان";

  return `${Math.max(totalDays, 0)} أيام`;
}

export default function ProfilePage() {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [country, setCountry] = useState("السعودية");
  const [city, setCity] = useState("");
  const [customCity, setCustomCity] = useState("");
  const [educationStage, setEducationStage] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);

  const [plan, setPlan] = useState<PlanType>("FREE");
  const [subscriptionStatus, setSubscriptionStatus] = useState("مجاني");
  const [subscriptionStarts, setSubscriptionStarts] = useState<string | null>(
    null
  );
  const [subscriptionEnds, setSubscriptionEnds] = useState<string | null>(
    null
  );

  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) return;

      setEmail(user.email ?? "");

      const metadata = user.user_metadata ?? {};

      setFullName(
        metadata.full_name ??
          metadata.name ??
          metadata.teacher_name ??
          ""
      );

      setSchoolName(metadata.school_name ?? "");
      setCountry(metadata.country ?? "السعودية");

      if ((metadata.country ?? "السعودية") === "السعودية") {
        if (metadata.city && saudiCities.includes(metadata.city)) {
          setCity(metadata.city);
          setCustomCity("");
        } else if (metadata.city) {
          setCity("أخرى");
          setCustomCity(metadata.city);
        } else {
          setCity("");
          setCustomCity("");
        }
      } else {
        setCity("");
        setCustomCity(metadata.city ?? "");
      }

      setEducationStage(metadata.education_stage ?? "");

      setSubjects(
        Array.isArray(metadata.subjects)
          ? metadata.subjects
          : metadata.subject
          ? [metadata.subject]
          : []
      );

      const { data: teacherProfile, error: teacherError } = await supabase
        .from("teachers")
        .select("plan, subscription_status, subscription_end")
        .eq("id", user.id)
        .maybeSingle<TeacherProfile>();

      if (teacherError) {
        console.error("Teacher profile error:", teacherError);
      }

      const { data: latestSubscription, error: subscriptionError } =
        await supabase
          .from("subscriptions")
          .select("starts_at, ends_at, status")
          .eq("teacher_id", user.id)
          .order("starts_at", { ascending: false })
          .limit(1)
          .maybeSingle<Subscription>();

      if (subscriptionError) {
        console.error("Subscription error:", subscriptionError);
      }

     const currentStatus =
  latestSubscription?.status ??
  teacherProfile?.subscription_status ??
  "مجاني";

const currentEnd =
  latestSubscription?.ends_at ??
  teacherProfile?.subscription_end ??
  null;

const subscriptionEndDate = currentEnd ? new Date(currentEnd) : null;

const hasActiveProSubscription =
  teacherProfile?.plan?.toUpperCase() === "PRO" &&
  currentStatus.toLowerCase() === "active" &&
  subscriptionEndDate !== null &&
  !Number.isNaN(subscriptionEndDate.getTime()) &&
  subscriptionEndDate.getTime() > Date.now();

const accountPlan: PlanType = hasActiveProSubscription ? "PRO" : "FREE";

let currentStart = latestSubscription?.starts_at ?? null;

if (!currentStart && accountPlan === "PRO" && currentEnd) {
  const calculatedStart = new Date(currentEnd);

  if (!Number.isNaN(calculatedStart.getTime())) {
    calculatedStart.setFullYear(calculatedStart.getFullYear() - 1);
    currentStart = calculatedStart.toISOString();
  }
}

setPlan(accountPlan);
setSubscriptionStatus(currentStatus);
setSubscriptionStarts(currentStart);
setSubscriptionEnds(currentEnd);
    }

    loadUser();
  }, []);

  async function handleSave() {
    const supabase = createClient();

    const cityToSave =
      country === "السعودية"
        ? city === "أخرى"
          ? customCity.trim()
          : city
        : customCity.trim();

    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: fullName.trim(),
        school_name: schoolName.trim(),
        country,
        city: cityToSave,
        education_stage: educationStage,
        subjects,
      },
    });

    if (error) {
      console.error("Update profile error:", error);
      alert("حدث خطأ أثناء حفظ البيانات");
      return;
    }

    alert("تم حفظ التعديلات بنجاح");
  }

  const remainingDays = calculateRemainingDays(subscriptionEnds);

  const displayedStatus = translateSubscriptionStatus(
    subscriptionStatus,
    subscriptionEnds
  );

  const subscriptionDuration = calculateSubscriptionDuration(
    subscriptionStarts,
    subscriptionEnds
  );

  return (
    <div>
      <div className="topbar">
        <div>
          <h1 className="page-title">الملف الشخصي</h1>

          <div className="page-sub">
            إدارة بيانات الحساب والمعلومات الشخصية.
          </div>
        </div>
      </div>

      <div
        className="card"
        style={{
          maxWidth: 760,
          marginBottom: 20,
        }}
      >
        <div className="section-title">الاشتراك</div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 18,
          }}
        >
          <div>
            <strong>نوع الحساب</strong>

            <div style={{ marginTop: 6 }}>
              {plan === "PRO" ? "⭐️ بوصلة برو" : "الخطة المجانية"}
            </div>
          </div>

          <div>
            <strong>الحالة</strong>

            <div style={{ marginTop: 6 }}>
              {displayedStatus === "نشط" ? "🟢 نشط" : displayedStatus}
            </div>
          </div>

          <div>
            <strong>بدأ الاشتراك</strong>

            <div style={{ marginTop: 6 }}>
              {formatArabicDate(subscriptionStarts)}
            </div>
          </div>

          <div>
            <strong>ينتهي الاشتراك</strong>

            <div style={{ marginTop: 6 }}>
              {formatArabicDate(subscriptionEnds)}
            </div>
          </div>

          <div>
            <strong>مدة الاشتراك</strong>

            <div style={{ marginTop: 6 }}>{subscriptionDuration}</div>
          </div>

          <div>
            <strong>الوقت المتبقي</strong>

            <div style={{ marginTop: 6 }}>
              {remainingDays === null
                ? "غير محدد"
                : remainingDays === 0
                ? "انتهى الاشتراك"
                : remainingDays === 1
                ? "متبقي يوم واحد"
                : remainingDays === 2
                ? "متبقي يومان"
                : `متبقي ${remainingDays.toLocaleString("ar-SA")} يومًا`}
            </div>
          </div>
        </div>

        {remainingDays !== null &&
          remainingDays > 0 &&
          remainingDays <= 30 && (
            <div
              style={{
                marginTop: 18,
                padding: 12,
                borderRadius: 10,
                background: "rgba(245, 158, 11, 0.12)",
                lineHeight: 1.8,
              }}
            >
              يقترب موعد انتهاء اشتراكك. يمكنك إدخال كود جديد لتجديد
              الاشتراك.
            </div>
          )}

        <div
          style={{
            display: "flex",
            gap: 10,
            marginTop: 20,
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="btn"
            onClick={() => {
              window.location.assign("/dashboard/license");
            }}
          >
            🔑 تفعيل كود جديد
          </button>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 760 }}>
        <div className="section-title">بيانات المعلم</div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 16,
          }}
        >
          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>الاسم الكامل</span>

            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="اكتب الاسم الكامل"
              className="input"
            />
          </label>

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>البريد الإلكتروني</span>

            <input
              type="email"
              value={email}
              placeholder="البريد الإلكتروني المسجل"
              className="input"
              readOnly
            />
          </label>

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>اسم المدرسة</span>

            <input
              type="text"
              value={schoolName}
              onChange={(event) => setSchoolName(event.target.value)}
              placeholder="اكتب اسم المدرسة"
              className="input"
            />
          </label>

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>الدولة</span>

            <select
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                setCity("");
                setCustomCity("");
              }}
              className="input"
            >
              <option value="السعودية">🇸🇦 السعودية</option>
              <option value="دولة أخرى">🌍 دولة أخرى</option>
            </select>
          </label>

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>المدينة</span>

            {country === "السعودية" ? (
              <>
                <select
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className="input"
                >
                  <option value="">اختر المدينة</option>

                  {saudiCities.map((saudiCity) => (
                    <option key={saudiCity} value={saudiCity}>
                      {saudiCity}
                    </option>
                  ))}

                  <option value="أخرى">أخرى</option>
                </select>

                {city === "أخرى" && (
                  <input
                    type="text"
                    value={customCity}
                    onChange={(event) =>
                      setCustomCity(event.target.value)
                    }
                    placeholder="اكتب اسم المدينة"
                    className="input"
                  />
                )}
              </>
            ) : (
              <input
                type="text"
                value={customCity}
                onChange={(event) => setCustomCity(event.target.value)}
                placeholder="اكتب اسم المدينة"
                className="input"
              />
            )}
          </label>

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>المرحلة الدراسية</span>

            <select
              value={educationStage}
              onChange={(event) =>
                setEducationStage(event.target.value)
              }
              className="input"
            >
              <option value="">اختر المرحلة الدراسية</option>
              <option value="الابتدائية">الابتدائية</option>
              <option value="المتوسطة">المتوسطة</option>
              <option value="الثانوية">الثانوية</option>
            </select>
          </label>

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>المواد</span>

            <input
              type="text"
              value={subjects.join("، ")}
              onChange={(event) =>
                setSubjects(
                  event.target.value
                    .split(/[،,]/)
                    .map((item) => item.trim())
                    .filter(Boolean)
                )
              }
              placeholder="مثال: العلوم، الرياضيات"
              className="input"
            />

            <small style={{ color: "var(--text-secondary)" }}>
              إذا كنت تدرّس أكثر من مادة، افصل بينها بفاصلة.
            </small>
          </label>
        </div>

        <div
          style={{
            display: "flex",
            gap: 10,
            marginTop: 22,
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="btn"
            onClick={handleSave}
          >
            حفظ التعديلات
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => {
              window.location.assign("/dashboard/change-password");
            }}
          >
            تغيير كلمة المرور
          </button>
        </div>
      </div>
    </div>
  );
}