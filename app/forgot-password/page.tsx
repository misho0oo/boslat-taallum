"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError("تعذّر إرسال رابط إعادة التعيين. حاولي مجددًا.");
      return;
    }

    setSuccess(true);
  }

  return (
    <div className="auth-shell">
      <div className="auth-box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-logo" src="/logo.jpg" alt="شعار متجر مُلهم" />
        <h1 className="auth-title">استعادة كلمة المرور</h1>
        <p className="auth-sub">
          أدخلي بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور
        </p>

        {success ? (
          <div className="auth-success">
            تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}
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
            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? "جارٍ الإرسال..." : "إرسال رابط الاستعادة"}
            </button>
          </form>
        )}

        <div className="auth-links">
          <Link href="/login">الرجوع لتسجيل الدخول</Link>
        </div>
      </div>
    </div>
  );
}
