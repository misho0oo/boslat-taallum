"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GRADES, STAGE_ORDER, Stage } from "@/lib/data/grades";
import SurveyLinkCard from "@/components/SurveyLinkCard";
type ClassCardMenuProps = {
  classId: string;
  teacherId: string;
  currentName: string;
  currentStage: string;
  currentGrade: string;
  currentSubject: string;
  onUpdated: () => void;
  onDeleted: (classId: string) => void;
};

function extractSection(className: string, grade: string) {
  const withoutGrade = className.replace(grade, "").trim();
  return withoutGrade.replace(/^[/\\\-–—\s]+/, "").trim();
}

export default function ClassCardMenu({
  classId,
  teacherId,
  currentName,
  currentStage,
  currentGrade,
  currentSubject,
  onUpdated,
  onDeleted,
}: ClassCardMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const [stage, setStage] = useState<Stage | "">(
    currentStage as Stage | ""
  );
  const [grade, setGrade] = useState(currentGrade);
  const [section, setSection] = useState(
    extractSection(currentName, currentGrade)
  );
  const [subject, setSubject] = useState(currentSubject);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");

  const gradesForStage = useMemo(
    () => GRADES.filter((item) => item.stage === stage),
    [stage]
  );

  const generatedName = useMemo(() => {
    if (!grade || !section.trim()) return "";
    return `${grade} / ${section.trim()}`;
  }, [grade, section]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!shareOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShareOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [shareOpen]);

  function openEditDialog() {
    setStage(currentStage as Stage);
    setGrade(currentGrade);
    setSection(extractSection(currentName, currentGrade));
    setSubject(currentSubject);
    setMessage("");
    setMenuOpen(false);
    setEditOpen(true);
  }

  const surveyLink = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/survey/${teacherId}/${classId}`;
  }, [teacherId, classId]);

  console.log({
  teacherId,
  classId,
  surveyLink,
});
  function openShareDialog() {
    setMessage("");
    setMenuOpen(false);
    setShareOpen(true);
  }

  function closeShareDialog() {
    setShareOpen(false);
  }

  async function handleUpdate() {
    if (
      !stage ||
      !grade ||
      !section.trim() ||
      !subject.trim() ||
      !generatedName
    ) {
      setMessage("أكملي جميع الحقول المطلوبة.");
      return;
    }

    setSaving(true);
    setMessage("");

    const supabase = createClient();

    const { error } = await supabase
      .from("classes")
      .update({
        name: generatedName,
        stage,
        grade,
        subject: subject.trim(),
      })
      .eq("id", classId);

    setSaving(false);

    if (error) {
      setMessage("تعذّر حفظ التعديلات. حاولي مجددًا.");
      return;
    }

    setEditOpen(false);
    onUpdated();
  }

  async function handleDelete() {
    setDeleting(true);
    setMessage("");

    const supabase = createClient();

    /*
      نحذف بيانات الطلاب أولًا لضمان نجاح حذف الفصل
      حتى في حال وجود علاقة تمنع حذف الفصل مباشرة.
    */
    const { error: studentsError } = await supabase
      .from("students")
      .delete()
      .eq("class_id", classId);

    if (studentsError) {
      setDeleting(false);
      setMessage("تعذّر حذف بيانات الفصل. حاولي مجددًا.");
      return;
    }

    const { error: classError } = await supabase
      .from("classes")
      .delete()
      .eq("id", classId);

    setDeleting(false);

    if (classError) {
      setMessage("تعذّر حذف الفصل. حاولي مجددًا.");
      return;
    }

    setDeleteOpen(false);
    onDeleted(classId);
  }

  return (
    <>
      <div
        ref={menuRef}
        style={{
          position: "absolute",
          top: 14,
          left: 14,
          zIndex: 5,
        }}
      >
        <button
          type="button"
          aria-label={`إدارة الفصل ${currentName}`}
          title="إدارة الفصل"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setMenuOpen((currentValue) => !currentValue);
          }}
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            border: "1px solid var(--line, #e5e7eb)",
            background: "var(--surface, #ffffff)",
            color: "var(--ink, #1f2937)",
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            fontSize: 18,
            boxShadow: "0 4px 14px rgba(0, 0, 0, 0.06)",
          }}
        >
          ⚙
        </button>

        {menuOpen && (
          <div
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
            style={{
              position: "absolute",
              top: 46,
              left: 0,
              width: 210,
              padding: 8,
              borderRadius: 12,
              border: "1px solid var(--line, #e5e7eb)",
              background: "var(--surface, #ffffff)",
              boxShadow: "0 16px 40px rgba(0, 0, 0, 0.14)",
              zIndex: 20,
            }}
          >
            <div
              style={{
                padding: "8px 10px",
                fontSize: 12,
                fontWeight: 700,
                color: "var(--ink-soft, #6b7280)",
              }}
            >
              إدارة الفصل
            </div>

            <button
              type="button"
              onClick={openEditDialog}
              style={menuItemStyle}
            >
              <span>✏️</span>
              <span>تعديل الفصل</span>
            </button>

            <button
              type="button"
              onClick={openShareDialog}
              style={menuItemStyle}
            >
              <span>🔗</span>
              <span>مشاركة الاستبانة</span>
            </button>

            <div
              style={{
                height: 1,
                margin: "6px 4px",
                background: "var(--line, #e5e7eb)",
              }}
            />

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setMessage("");
                setDeleteOpen(true);
              }}
              style={{
                ...menuItemStyle,
                color: "#b42318",
              }}
            >
              <span>🗑️</span>
              <span>حذف الفصل</span>
            </button>
          </div>
        )}
      </div>

      {message && !editOpen && !deleteOpen && !shareOpen && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 100,
            padding: "11px 18px",
            borderRadius: 12,
            background: "#172554",
            color: "#ffffff",
            fontSize: 13,
            boxShadow: "0 12px 30px rgba(0, 0, 0, 0.18)",
          }}
        >
          {message}
        </div>
      )}

      {shareOpen && (
        <div
          style={overlayStyle}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeShareDialog();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`share-survey-title-${classId}`}
            style={{ ...dialogStyle, maxWidth: 620 }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div>
                <h2
                  id={`share-survey-title-${classId}`}
                  style={{ margin: 0, fontSize: 19 }}
                >
                  الرابط ورمز QR
                </h2>
                <div
                  style={{
                    marginTop: 5,
                    fontSize: 12.5,
                    color: "var(--ink-soft, #6b7280)",
                  }}
                >
                  شاركي الاستبانة مع طلاب فصل {currentName}.
                </div>
              </div>

              <button
                type="button"
                aria-label="إغلاق نافذة المشاركة"
                onClick={closeShareDialog}
                style={closeButtonStyle}
              >
                ×
              </button>
            </div>

            {surveyLink ? (
              <SurveyLinkCard
                link={surveyLink}
                title="رابط الاستبانة"
                description="انسخي الرابط أو حمّلي رمز QR لمشاركته مع الطلاب."
                filenamePrefix={`survey-${currentName}`}
              />
            ) : (
              <div className="empty-state">جارٍ تجهيز رابط الاستبانة...</div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: 18,
              }}
            >
              <button
                type="button"
                className="btn"
                onClick={closeShareDialog}
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {editOpen && (
        <div style={overlayStyle}>
          <div style={dialogStyle}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 19,
                  }}
                >
                  تعديل الفصل
                </h2>

                <div
                  style={{
                    marginTop: 5,
                    fontSize: 12.5,
                    color: "var(--ink-soft, #6b7280)",
                  }}
                >
                  عدّلي بيانات الفصل ثم احفظي التغييرات.
                </div>
              </div>

              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setEditOpen(false)}
                style={closeButtonStyle}
              >
                ×
              </button>
            </div>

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
                  disabled={!stage}
                  onChange={(event) => setGrade(event.target.value)}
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

            {generatedName && (
              <div
                style={{
                  marginBottom: 16,
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: "var(--surface-soft, #f7f8fa)",
                  fontSize: 13,
                }}
              >
                <span style={{ color: "var(--ink-soft, #6b7280)" }}>
                  اسم الفصل:
                </span>{" "}
                <strong>{generatedName}</strong>
              </div>
            )}

            {message && (
              <div className="auth-error" style={{ marginBottom: 12 }}>
                {message}
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
              }}
            >
              <button
                type="button"
                className="btn"
                disabled={saving}
                onClick={() => setEditOpen(false)}
              >
                إلغاء
              </button>

              <button
                type="button"
                className="btn btn-primary"
                disabled={
                  saving ||
                  !stage ||
                  !grade ||
                  !section.trim() ||
                  !subject.trim()
                }
                onClick={handleUpdate}
              >
                {saving ? "جارٍ الحفظ..." : "حفظ التعديلات"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteOpen && (
        <div style={overlayStyle}>
          <div style={{ ...dialogStyle, maxWidth: 460 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                display: "grid",
                placeItems: "center",
                marginBottom: 14,
                background: "#fef3f2",
                fontSize: 24,
              }}
            >
              🗑️
            </div>

            <h2
              style={{
                margin: "0 0 8px",
                fontSize: 20,
              }}
            >
              حذف الفصل بالكامل؟
            </h2>

            <p
              style={{
                margin: "0 0 10px",
                lineHeight: 1.8,
                color: "var(--ink-soft, #6b7280)",
                fontSize: 14,
              }}
            >
              سيتم حذف فصل <strong>{currentName}</strong> وجميع الطلاب
              والاستجابات المرتبطة به.
            </p>

            <div
              style={{
                marginBottom: 18,
                padding: "10px 12px",
                borderRadius: 10,
                background: "#fef3f2",
                color: "#b42318",
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              لا يمكن التراجع عن الحذف بعد تنفيذه.
            </div>

            {message && (
              <div className="auth-error" style={{ marginBottom: 12 }}>
                {message}
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
              }}
            >
              <button
                type="button"
                className="btn"
                disabled={deleting}
                onClick={() => setDeleteOpen(false)}
              >
                إلغاء
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                style={{
                  minHeight: 42,
                  padding: "0 18px",
                  border: 0,
                  borderRadius: 10,
                  cursor: deleting ? "not-allowed" : "pointer",
                  background: deleting ? "#fca5a5" : "#b42318",
                  color: "#ffffff",
                  fontWeight: 700,
                }}
              >
                {deleting ? "جارٍ الحذف..." : "حذف نهائي"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const menuItemStyle: React.CSSProperties = {
  width: "100%",
  border: 0,
  borderRadius: 9,
  padding: "10px 11px",
  background: "transparent",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 9,
  textAlign: "right",
  fontSize: 13,
  color: "var(--ink, #1f2937)",
};

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 1000,
  padding: 20,
  display: "grid",
  placeItems: "center",
  background: "rgba(15, 23, 42, 0.48)",
  backdropFilter: "blur(3px)",
};

const dialogStyle: React.CSSProperties = {
  width: "min(620px, 100%)",
  maxHeight: "90vh",
  overflowY: "auto",
  padding: 22,
  borderRadius: 18,
  background: "var(--surface, #ffffff)",
  boxShadow: "0 24px 70px rgba(0, 0, 0, 0.22)",
};

const closeButtonStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 10,
  border: "1px solid var(--line, #e5e7eb)",
  background: "transparent",
  cursor: "pointer",
  fontSize: 23,
  lineHeight: 1,
};