"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SchoolClass } from "@/lib/types";
import { GRADES, STAGE_ORDER, Stage } from "@/lib/data/grades";

export default function ClassesPage() {
  const router = useRouter();
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [name, setName] = useState("");
  const [stage, setStage] = useState<Stage | "">("");
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");

  const gradesForStage = useMemo(
    () => GRADES.filter((g) => g.stage === stage),
    [stage]
  );

  const load = useCallback(async () => {
    const supabase = createClient();
    const [{ data: classesData }, { data: studentsData }] = await Promise.all([
      supabase.from("classes").select("*").order("created_at", { ascending: false }),
      supabase.from("students").select("class_id"),
    ]);
    setClasses((classesData as SchoolClass[]) ?? []);
    const map: Record<string, number> = {};
    (studentsData ?? []).forEach((s: { class_id: string | null }) => {
      if (!s.class_id) return;
      map[s.class_id] = (map[s.class_id] ?? 0) + 1;
    });
    setCounts(map);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount pattern, RLS-scoped read
    load();
  }, [load]);

  function resetForm() {
    setName("");
    setStage("");
    setGrade("");
    setSubject("");
    setErrorMsg("");
  }

  async function handleCreate() {
    if (!name.trim() || !stage || !grade || !subject.trim()) return;
    setSaving(true);
    setErrorMsg("");

    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("classes")
      .insert({
        teacher_id: userData.user.id,
        name: name.trim(),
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

    router.push(`/dashboard/classes/${data.id}`);
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">الفصول</h1>
            <div className="page-sub">
              أنشئ فصولاً لتقسيم طلابك، ولكل فصل رابط استبيان ونتائج خاصة به.
            </div>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              setShowForm((v) => !v);
              if (showForm) resetForm();
            }}
          >
            {showForm ? "إلغاء" : "+ إضافة فصل جديد"}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="section-title">فصل جديد</div>
          <div className="field-row">
            <div className="field">
              <label className="field-label">اسم الفصل</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: 3/أ رياضيات"
              />
            </div>
            <div className="field">
              <label className="field-label">المادة</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="مثال: رياضيات"
              />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label className="field-label">المرحلة الدراسية</label>
              <select
                value={stage}
                onChange={(e) => {
                  setStage(e.target.value as Stage);
                  setGrade("");
                }}
              >
                <option value=""></option>
                {STAGE_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label">الصف</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                disabled={!stage}
              >
                <option value=""></option>
                {gradesForStage.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {errorMsg && <div className="auth-error">{errorMsg}</div>}
          <button
            className="btn btn-primary"
            disabled={!name.trim() || !stage || !grade || !subject.trim() || saving}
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M4 5h16M4 10h16M4 15h10M4 20h10" />
            </svg>
            <div>لا توجد فصول بعد. أنشئ أول فصل لبدء تقسيم طلابك.</div>
          </div>
        </div>
      ) : (
        <div className="grid grid-4">
          {classes.map((c) => (
            <Link
              key={c.id}
              href={`/dashboard/classes/${c.id}`}
              className="card"
              style={{ display: "block", textDecoration: "none", color: "inherit" }}
            >
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
                {c.name}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginBottom: 10 }}>
                {c.stage} · {c.grade} · {c.subject}
              </div>
              <div className="stat-num" style={{ fontSize: 22 }}>
                {counts[c.id] ?? 0}
              </div>
              <div className="stat-label">طالب/ة</div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
