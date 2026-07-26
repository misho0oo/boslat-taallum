"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SchoolClass, Student } from "@/lib/types";
import SurveyLinkCard from "@/components/SurveyLinkCard";
import StudentsTable from "@/components/StudentsTable";

export default function ClassDetailPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = use(params);
  const [schoolClass, setSchoolClass] = useState<SchoolClass | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [surveyLink, setSurveyLink] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      const [{ data: userData }, { data: classData }, { data: studentsData }] =
        await Promise.all([
          supabase.auth.getUser(),
          supabase.from("classes").select("*").eq("id", classId).single(),
          supabase
            .from("students")
            .select("*")
            .eq("class_id", classId)
            .order("created_at", { ascending: false }),
        ]);

      if (cancelled) return;

      if (!classData || !userData.user) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setSchoolClass(classData as SchoolClass);
      setStudents((studentsData as Student[]) ?? []);
      setSurveyLink(`${window.location.origin}/survey/${userData.user.id}/${classId}`);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [classId]);

  if (loading) {
    return (
      <div className="card">
        <div className="empty-state">جارٍ التحميل...</div>
      </div>
    );
  }

  if (notFound || !schoolClass) {
    return (
      <div className="card">
        <div className="empty-state">
          لم يتم العثور على هذا الفصل. <Link href="/dashboard/classes">العودة إلى الفصول</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div>
            <h1 className="page-title">{schoolClass.name}</h1>
            <div className="page-sub">
              {schoolClass.stage} · {schoolClass.grade} · {schoolClass.subject}
            </div>
          </div>
        </div>
        <div className="topbar-actions">
          <Link className="btn" href="/dashboard/classes">
            كل الفصول
          </Link>
        </div>
      </div>

      <div className="stat-card" style={{ marginBottom: 16, maxWidth: 220 }}>
        <div className="stat-num">{students.length}</div>
        <div className="stat-label">عدد الطلاب المستجيبين</div>
      </div>

      <SurveyLinkCard
        link={surveyLink}
        title={`رابط الطلاب ورمز QR — ${schoolClass.name}`}
        description="اطبع هذا الرمز أو اعرضه على الشاشة ليمسحه طلاب هذا الفصل تحديدًا وتُربط استجاباتهم به تلقائيًا."
        filenamePrefix={`رمز_${schoolClass.name}`}
      />

      <div className="card">
        <div className="section-title">نتائج الفصل</div>
        <div className="tbl-wrap">
          <StudentsTable students={students} />
        </div>
      </div>
    </>
  );
}
