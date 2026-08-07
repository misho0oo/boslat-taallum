"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Student } from "@/lib/types";
import SurveyLinkCard from "@/components/SurveyLinkCard";
import StudentsTable from "@/components/StudentsTable";

export default function ResultsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [surveyLink, setSurveyLink] = useState("");
   const classId = useSearchParams().get("classId");

  const loadResults = useCallback(async () => {
    const supabase = createClient();
    let query = supabase
      .from("students")
      .select("*")
      .order("created_at", { ascending: false });
    if (classId) query = query.eq("class_id", classId);
    const { data } = await query;
    setStudents((data as Student[]) ?? []);
    setLoading(false);
  }, [classId]);

  const refresh = useCallback(async () => {
    setLoading(true);
    await loadResults();
  }, [loadResults]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount pattern, RLS-scoped read
    loadResults();

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      setSurveyLink(`${window.location.origin}/survey/${data.user.id}`);
    });
  }, [loadResults]);

  async function resetData() {
    if (
      !confirm(
        "سيتم حذف جميع استجابات طلابك المحفوظة نهائيًا. هل أنت متأكد؟"
      )
    )
      return;
    const supabase = createClient();
    await supabase
      .from("students")
      .delete()
      .in("id", students.map((s) => s.id));
    await loadResults();
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">النتائج</h1>
            <div className="page-sub">
              جميع استجابات الاستبيان المُجمّعة تلقائيًا.
            </div>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="btn" onClick={refresh}>
            تحديث
          </button>
<button
  className="btn"
  onClick={() => window.print()}
>
  🖨️ طباعة النتائج
</button>
          <button className="btn btn-danger" onClick={resetData}>
            مسح كل البيانات
          </button>
        </div>
      </div>

    {classId && surveyLink && (
  <div className="no-print">
    <SurveyLinkCard link={surveyLink} />
  </div>
)}

      <div className="card" id="results-print">
        <div className="tbl-wrap">
          {loading ? (
            <div className="empty-state">جارٍ التحميل...</div>
          ) : (
            <StudentsTable students={students} />
          )}
        </div>
      </div>
    </>
  );
}
