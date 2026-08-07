"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SchoolClass } from "@/lib/types";
import { GRADES, STAGE_ORDER, Stage } from "@/lib/data/grades";
import ClassCardMenu from "@/components/classes/ClassCardMenu";

export default function ClassesPage() {
  const router = useRouter();

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [teacherId, setTeacherId] = useState("");

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [stage, setStage] = useState<Stage | "">("");
  const [grade, setGrade] = useState("");
  const [section, setSection] = useState("");
  const [subject, setSubject] = useState("");

  const gradesForStage = useMemo(
    () => GRADES.filter((item) => item.stage === stage),
    [stage]
  );

  const generatedClassName = useMemo(() => {
    if (!grade || !section.trim()) return "";

    return `${grade} / ${section.trim()}`;
  }, [grade, section]);

  const load = useCallback(async () => {
    const supabase = createClient();

    const [
      { data: userData },
      { data: classesData },
      { data: studentsData },
    ] = await Promise.all([
      supabase.auth.getUser(),

      supabase
        .from("classes")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase.from("students").select("class_id"),
    ]);

    if (userData.user) {
      setTeacherId(userData.user.id);
    }

    setClasses((classesData as SchoolClass[]) ?? []);

    const countMap: Record<string, number> = {};

    (studentsData ?? []).forEach(
      (student: { class_id: string | null }) => {
        if (!student.class_id) return;

        countMap[student.class_id] =
          (countMap[student.class_id] ?? 0) + 1;
      }
    );

    setCounts(countMap);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  function resetForm() {
    setStage("");
    setGrade("");
    setSection("");
    setSubject("");
    setErrorMsg("");
  }

  async function handleCreate() {
    if (
      !stage ||
      !grade ||
      !section.trim() ||
      !subject.trim() ||
      !generatedClassName
    ) {
      return;
    }

    setSaving(true);
    setErrorMsg("");

    const supabase = createClient();

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setSaving(false);
      setErrorMsg("تعذّر التحقق من حسابك. سجّل الدخول مجددًا.");
      return;
    }
const { data: activeSubscription } = await supabase
  .from("subscriptions")
  .select("id")
  .eq("teacher_id", userData.user.id)
  .eq("status", "active")
  .gt("ends_at", new Date().toISOString())
  .limit(1)
  .maybeSingle();

const isPro = Boolean(activeSubscription);

if (!isPro) {
  const { count, error: countError } = await supabase
  .from("class_creation_history")
  .select("*", { count: "exact", head: true })
  .eq("teacher_id", userData.user.id);
  if (countError) {
    setSaving(false);
    setErrorMsg("تعذر التحقق من عدد الفصول. يرجى المحاولة مرة أخرى.");
    return;
  }

  if ((count ?? 0) >= 1) {
    setSaving(false);
    setErrorMsg(
      "الخطة المجانية تسمح بإنشاء فصل واحد فقط. اشترك في بوصلة برو لإضافة فصول أخرى."
    );
    return;
  }
}
    const { data, error } = await supabase
      .from("classes")
      .insert({
        teacher_id: userData.user.id,
        name: generatedClassName,
        stage,
        grade,
        subject: subject.trim(),
      })
      .select()
      .single();

    setSaving(false);

    if (error || !data) {
      setErrorMsg("تعذّر إنشاء الفصل. حاول مجددًا.");
      return;
    }
const { error: historyError } = await supabase
  .from("class_creation_history")
  .insert({
    teacher_id: userData.user.id,
    class_id: data.id,
  });

if (historyError) {
  console.error("Failed to save class creation history:", historyError);
}
    router.push(`/dashboard/classes/${data.id}`);
  }

  function handleDeleted(classId: string) {
    setClasses((currentClasses) =>
      currentClasses.filter(
        (schoolClass) => schoolClass.id !== classId
      )
    );

    setCounts((currentCounts) => {
      const updatedCounts = { ...currentCounts };
      delete updatedCounts[classId];
      return updatedCounts;
    });
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">الفصول</h1>

            <div className="page-sub">
              أنشئ فصولك وشارك رابط الاستبانة مع الطلاب، وستظهر النتائج
              تلقائيًا داخل كل فصل.
            </div>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              setShowForm((currentValue) => !currentValue);

              if (showForm) {
                resetForm();
              }
            }}
          >
            {showForm ? "إلغاء" : "+ إضافة فصل جديد"}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="section-title">إضافة فصل جديد</div>

          <div className="field-row">
            <div className="field">
              <label className="field-label">المرحلة الدراسية</label>

              <select
                value={stage}
                onChange={(event) => {
                  setStage(event.target.value as Stage);
                  setGrade("");
                }}
              >
                <option value="">اختر المرحلة</option>

                {STAGE_ORDER.map((stageName) => (
                  <option key={stageName} value={stageName}>
                    {stageName}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label">الصف</label>

              <select
                value={grade}
                onChange={(event) => setGrade(event.target.value)}
                disabled={!stage}
              >
                <option value="">
                  {stage ? "اختر الصف" : "اختر المرحلة أولًا"}
                </option>

                {gradesForStage.map((gradeItem) => (
                  <option key={gradeItem.name} value={gradeItem.name}>
                    {gradeItem.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label className="field-label">الشعبة</label>

              <input
                type="text"
                value={section}
                onChange={(event) => setSection(event.target.value)}
                placeholder="مثال: أ"
                maxLength={20}
              />
            </div>

            <div className="field">
              <label className="field-label">المادة</label>

              <input
                type="text"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="مثال: العلوم"
                maxLength={80}
              />
            </div>
          </div>

          {generatedClassName && (
            <div
              style={{
                marginBottom: 16,
                padding: "12px 14px",
                borderRadius: 10,
                background: "var(--surface-soft, #f7f8fa)",
                fontSize: 13,
              }}
            >
              <span style={{ color: "var(--ink-soft)" }}>
                اسم الفصل:
              </span>{" "}
              <strong>{generatedClassName}</strong>
            </div>
          )}

          {errorMsg && <div className="auth-error">{errorMsg}</div>}

          <button
            className="btn btn-primary"
            disabled={
              !stage ||
              !grade ||
              !section.trim() ||
              !subject.trim() ||
              saving
            }
            onClick={handleCreate}
          >
            {saving ? "جارٍ الحفظ..." : "حفظ الفصل"}
          </button>
        </div>
      )}

      {loading ? (
        <div className="card">
          <div className="empty-state">جارٍ التحميل...</div>
        </div>
      ) : classes.length === 0 ? (
        <div className="card">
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
              لا توجد فصول بعد. أنشئ أول فصل وشارك رابطه مع طلابك.
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-4">
          {classes.map((schoolClass) => (
            <div
              key={schoolClass.id}
              className="card"
              style={{
                position: "relative",
                borderRight: "5px solid #27b8c8",
boxSizing: "border-box",
                padding: 0,
                overflow: "visible",
                height: 235,
display: "flex",
flexDirection: "column",
              }}
            >
              <ClassCardMenu
                classId={schoolClass.id}
                teacherId={teacherId}
                currentName={schoolClass.name}
                currentStage={schoolClass.stage}
                currentGrade={schoolClass.grade}
                currentSubject={schoolClass.subject}
                onUpdated={load}
                onDeleted={handleDeleted}
              />

              <div
                style={{
                  display: "block",
                 minHeight: 215,
          
                  padding: "22px 20px",
                  paddingLeft: 62,
                  textDecoration: "none",
                  color: "inherit",
                  borderRadius: "inherit",
                }}
              >
                <div
                  style={{
                    fontWeight: 750,
                    fontSize: 16,
                    marginBottom: 7,
                  }}
                >
                  {schoolClass.name}
                </div>

                <div
                  style={{
                    fontSize: 12.5,
                    color: "var(--ink-soft)",
                    marginBottom: 17,
                  }}
                >
                  {schoolClass.stage} · {schoolClass.subject}
                </div>

                <div
  style={{
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    gap: 16,
    width: "100%",
    marginTop: "auto",
  }}
>
  <div
    style={{
      display: "flex",
      alignItems: "baseline",
      gap: 6,
    }}
  >
    <div
      className="stat-num"
      style={{
        fontSize: 23,
      }}
    >
      {counts[schoolClass.id] ?? 0}
    </div>

    <div className="stat-label">
      {counts[schoolClass.id] === 1
        ? "مشارك"
        : "مشاركين"}
    </div>
  </div>

<div
  style={{
    width: "100%",
    display: "flex",
  }}
>
 <Link
  href={`/dashboard/classes/${schoolClass.id}`}
  onClick={(event) => event.stopPropagation()}
  style={{
    width: "100%",
    minHeight: 50,
    background: "#10b4c6",
    color: "#fff",
    borderRadius: 14,
 borderRight: "1px solid #f2d072",
boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 15,
    boxShadow: "0 6px 16px rgba(39,184,200,.25)",
    position: "relative",
    overflow: "hidden",
    transition: "all .25s ease",
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.transform = "translateY(-2px)";
    e.currentTarget.style.boxShadow =
      "0 10px 22px rgba(39,184,200,.30)";
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.transform = "translateY(0)";
    e.currentTarget.style.boxShadow =
      "0 6px 16px rgba(39,184,200,.25)";
  }}
>
   
  <>
 
  <span
    style={{
      position: "absolute",
      right: 0,
      top: 0,
      width: 6,
      height: "100%",
      background: "#F4B400",
      borderTopRightRadius: 14,
      borderBottomRightRadius: 14,
    }}
  />

  <span
    style={{
      position: "relative",
      zIndex: 1,
    }}
  >
    ← دخول إلى الفصل
  </span>
</>
</Link>
</div>
</div>
              </div>

            </div>
          ))}
        </div>
      )}
    </>
  );
}