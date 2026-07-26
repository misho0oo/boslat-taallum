import { STYLE_META } from "@/lib/data/styleMeta";
import { Student } from "@/lib/types";

export default function StudentsTable({ students }: { students: Student[] }) {
  if (students.length === 0) {
    return (
      <div className="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M4 5h16M4 10h16M4 15h10M4 20h10" />
        </svg>
        <div>
          لا توجد استجابات بعد. شارك رابط الطلاب ليصلك ردودهم هنا.
        </div>
      </div>
    );
  }

  return (
    <table>
      <thead>
        <tr>
          <th>الاسم</th>
          <th>الصف</th>
          <th>V</th>
          <th>A</th>
          <th>R</th>
          <th>K</th>
          <th>النمط السائد</th>
          <th>نسبة النمط</th>
          <th>عدد الإجابات</th>
          <th>حالة الاكتمال</th>
        </tr>
      </thead>
      <tbody>
        {students.map((st) => (
          <tr key={st.id}>
            <td>{st.name}</td>
            <td>{st.grade}</td>
            <td>{st.v_score}</td>
            <td>{st.a_score}</td>
            <td>{st.r_score}</td>
            <td>{st.k_score}</td>
            <td>
              {st.dominant_styles.map((s) => (
                <span key={s} className={`badge ${STYLE_META[s].badge}`}>
                  {STYLE_META[s].name}
                </span>
              ))}
            </td>
            <td>{st.pct}%</td>
            <td>{st.answered_count} / 15</td>
            <td className={st.status === "مكتملة" ? "status-ok" : "status-pending"}>
              {st.status}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
