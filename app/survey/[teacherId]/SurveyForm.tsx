"use client";

import { useEffect, useState } from "react";
import { QUESTIONS } from "@/lib/data/questions";
import { GRADES } from "@/lib/data/grades";
import { StyleKey } from "@/lib/data/styleMeta";
import { computeScore, shuffled } from "@/lib/scoring";
import { createClient } from "@/lib/supabase/client";

export default function SurveyForm({
  teacherId,
  classId,
}: {
  teacherId: string;
  classId?: string;
}) {
 const [shuffledQuestions, setShuffledQuestions] = useState(QUESTIONS);

useEffect(() => {
  setShuffledQuestions(
    QUESTIONS.map((q) => ({
      ...q,
      opts: shuffled(q.opts),
    }))
  );
}, []);

  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [answers, setAnswers] = useState<Record<number, StyleKey>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const answeredCount = Object.keys(answers).length;
  const ready = answeredCount === 15 && name.trim().length > 0 && grade;

  function selectAnswer(qIndex: number, style: StyleKey) {
    setAnswers((prev) => ({ ...prev, [qIndex]: style }));
  }

  async function handleSubmit() {
    if (!ready) return;
    setSubmitting(true);
    setErrorMsg("");

    const result = computeScore(answers);
    const gradeInfo = GRADES.find((g) => g.name === grade);

    const supabase = createClient();
    const { data: subscription } = await supabase
  .from("subscriptions")
  .select("id")
  .eq("teacher_id", teacherId)
  .eq("status", "active")
  .gt("ends_at", new Date().toISOString())
  .maybeSingle();

const isPro = Boolean(subscription);
if (!isPro && classId) {
 const { count, error: countError } = await supabase
    .from("students")
    .select("*", { count: "exact", head: true })
    .eq("class_id", classId);
    if (countError) {
  console.error("Student count error:", countError);
  setSubmitting(false);
  setErrorMsg(
    "تعذر التحقق من عدد طلاب الفصل. افتحي Console لمعرفة سبب المشكلة."
  );
  return;
}

  if ((count ?? 0) >= 30) {
    setSubmitting(false);
    setErrorMsg(
      "وصل هذا الفصل إلى الحد الأقصى للخطة المجانية (30 طالبًا). للمتابعة يمكنك الترقية إلى بوصلة برو."
    );
    return;
  }
}
    const { error } = await supabase.from("students").insert({
      teacher_id: teacherId,
      class_id: classId ?? null,
      name: name.trim(),
      grade,
      stage: gradeInfo?.stage ?? "",
      v_score: result.V,
      a_score: result.A,
      r_score: result.R,
      k_score: result.K,
      dominant_styles: result.dominant,
      pct: result.pct,
      answered_count: answeredCount,
      status: answeredCount === 15 ? "مكتملة" : "غير مكتملة",
    });

    setSubmitting(false);

    if (error) {
      setErrorMsg("تعذّر إرسال الاستبيان. تأكد من صحة الرابط وحاول مجددًا.");
      return;
    }

    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setAnswers({});
    setName("");
    setGrade("");
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (submitted) {
    return (
      <div className="main" style={{ maxWidth: 760, margin: "0 auto" }}>
        <div className="card">
          <div className="success-box">
            <svg
              className="check"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#28744A"
              strokeWidth="1.6"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12.5l2.5 2.5 5-5.5" />
            </svg>
            <h3>تم حفظ استجابة {name} بنجاح</h3>
            <p>شكرًا لك! يمكن للمعلم/ـة الآن مراجعة نتيجتك.</p>
            <div
              style={{
                marginTop: 18,
                display: "flex",
                gap: 10,
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <button className="btn btn-primary" onClick={resetForm}>
                تعبئة استجابة أخرى
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main" style={{ maxWidth: 760, margin: "0 auto" }}>
      <div className="intro-banner">
        <svg
          className="compass-deco"
          viewBox="0 0 60 60"
          fill="none"
        >
          <circle cx="30" cy="30" r="27" stroke="#EDE7D8" strokeWidth="1" />
          <path
            d="M30 8 L34 28 L54 30 L34 32 L30 52 L26 32 L6 30 L26 28 Z"
            fill="#EDE7D8"
          />
        </svg>
        <h2>استبيان اكتشاف نمط التعلم</h2>
        <p>
          15 موقفًا تعليميًا يوميًا يساعدنا على فهم الطريقة التي يفضّلها
          المتعلم في استقبال المعلومات ومعالجتها — بصريًا، سمعيًا،
          قرائيًا/كتابيًا، أو حركيًا. أجب بما يعكس تفضيلك الفعلي وليس ما
          تعتقد أنه الإجابة الصحيحة.
        </p>
      </div>

      <div className="card">
        <div className="field-row">
          <div className="field">
            <label className="field-label">اسم الطالب/ـة</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: سارة أحمد"
            />
          </div>
          <div className="field">
            <label className="field-label">الصف الدراسي</label>
            <select value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option value=""></option>
              {GRADES.map((g) => (
                <option key={g.name} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="progress-wrap">
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${(answeredCount / 15) * 100}%` }}
            />
          </div>
          <div className="progress-label">{answeredCount} من 15 سؤالًا</div>
        </div>

        {shuffledQuestions.map((q, qi) => (
          <div className="q-block" key={qi}>
            <div className="q-stem">
              <span className="q-num">{qi + 1}</span>
              <span>{q.stem}</span>
            </div>
            <div className="opt-grid">
              {q.opts.map((opt, oi) => {
                const checked = answers[qi] === opt.s;
                return (
                  <label
                    key={oi}
                    className={`opt${checked ? " checked" : ""}`}
                  >
                    <input
                      type="radio"
                      name={`q${qi}`}
                      checked={checked}
                      onChange={() => selectAnswer(qi, opt.s)}
                    />
                    <span>{opt.t}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}

        <div className="submit-row">
          {errorMsg && <div className="auth-error">{errorMsg}</div>}
          <button
            className="btn btn-primary"
            disabled={!ready || submitting}
            onClick={handleSubmit}
          >
            {submitting ? "جارٍ الإرسال..." : "إرسال الاستبيان وحفظ النتيجة"}
          </button>
          <div className="hint-small">
            يجب الإجابة على الأسئلة الـ15 مع إدخال الاسم والصف لتفعيل الإرسال.
          </div>
        </div>
      </div>
    </div>
  );
}
