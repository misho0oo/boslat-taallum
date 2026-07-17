"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, school_name: schoolName || null },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);

    if (error) {
      setError(
        error.message === "User already registered"
          ? "هذا البريد الإلكتروني مسجّل بالفعل."
          : "تعذّر إنشاء الحساب. تأكدي من صحة البيانات وحاولي مجددًا."
      );
      return;
    }

    if (data.session) {
      router.push("/dashboard/results");
      return;
    }

    setSuccess(true);
  }

  return (
    <div className="auth-shell">
      <div className="auth-box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-logo" src="/logo.jpg" alt="شعار متجر مُلهم" />
        <h1 className="auth-title">إنشاء حساب معلم/ـة</h1>
        <p className="auth-sub">سجّلي حسابك الخاص لبدء استخدام بوصلة التعلم</p>

        {success ? (
          <div className="auth-success">
            تم إنشاء الحساب بنجاح. تحققي من بريدك الإلكتروني لتأكيد الحساب قبل
            تسجيل الدخول.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}
            <div className="auth-field">
              <label htmlFor="name">الاسم</label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="school">اسم المدرسة/المرحلة (اختياري)</label>
              <input
                id="school"
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="email">البريد الإلكتروني</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="password">كلمة المرور</label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? "جارٍ الإنشاء..." : "إنشاء الحساب"}
            </button>
          </form>
        )}

        <div className="auth-links">
          لديك حساب بالفعل؟ <Link href="/login">تسجيل الدخول</Link>
        </div>
      </div>
    </div>
  );
}
