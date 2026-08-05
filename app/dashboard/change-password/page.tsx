"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ChangePasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleChangePassword() {
    if (!newPassword || !confirmPassword) {
      alert("يرجى تعبئة جميع الحقول");
      return;
    }

    if (newPassword.length < 6) {
      alert("يجب أن تتكون كلمة المرور من 6 أحرف على الأقل");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("كلمتا المرور غير متطابقتين");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setLoading(false);

    if (error) {
      alert("حدث خطأ أثناء تغيير كلمة المرور");
      return;
    }

    alert("تم تغيير كلمة المرور بنجاح");

    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <div style={{ maxWidth: 650, margin: "40px auto", padding: 24 }}>
      <div
        style={{
          background: "#ffffff",
          borderRadius: 18,
          padding: 28,
          boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
        }}
      >
        <h1 style={{ marginBottom: 8 }}>تغيير كلمة المرور</h1>

        <p style={{ marginBottom: 24, color: "#666" }}>
          أدخل كلمة المرور الجديدة ثم أكدها.
        </p>

        <div style={{ display: "grid", gap: 18 }}>
          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>كلمة المرور الجديدة</span>

            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="اكتب كلمة المرور الجديدة"
              className="input"
            />
          </label>

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ fontWeight: 700 }}>تأكيد كلمة المرور</span>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="أعد كتابة كلمة المرور الجديدة"
              className="input"
            />
          </label>

          <button
            type="button"
            className="btn"
            onClick={handleChangePassword}
            disabled={loading}
          >
            {loading ? "جارٍ الحفظ..." : "حفظ كلمة المرور الجديدة"}
          </button>
        </div>
      </div>
    </div>
  );
}