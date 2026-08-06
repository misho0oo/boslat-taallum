"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV_ITEMS, FILTERABLE_PATHS } from "@/lib/nav";
import { createClient } from "@/lib/supabase/client";
import ClassFilterBar from "@/components/ClassFilterBar";

export default function DashboardShell({
  teacherName,
  isPro = false,
  subscriptionEndsAt = null,
  children,
}: {
  teacherName: string;
  isPro?: boolean;
  subscriptionEndsAt?: string | null;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="app">
      <div
        className={`drawer-overlay${open ? " open" : ""}`}
        onClick={() => setOpen(false)}
      />
      <div className={`sidebar${open ? " open" : ""}`}>
        <div className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-mark" src="/logo.jpg" alt="شعار متجر مُلهم" />
          <div>
            <div className="brand-text">بوصلة التعلم</div>
           <div
  style={{
    position: "relative",
    display: "inline-block",
  }}
>
  <button
    type="button"
    onClick={() => setProfileMenuOpen((prev) => !prev)}
    style={{
      background: "transparent",
      border: "none",
      color: "inherit",
      cursor: "pointer",
      padding: 0,
      marginTop: "18px",
      display: "flex",
      alignItems: "center",
      gap: 6,
      font: "inherit",
    }}
  >
    <span
  style={{
    fontSize: "13px",
    fontWeight: 500,
    color: "#e6eaf1",
  }}
>
  {teacherName}
</span>
{isPro && (
  <span
    title={
      subscriptionEndsAt
        ? `الاشتراك ساري حتى ${new Date(
            subscriptionEndsAt
          ).toLocaleDateString("ar-SA")}`
        : "اشتراك بوصلة برو مفعل"
    }
    style={{
    marginInlineStart: "32px",
      padding: "3px 8px",
      borderRadius: 999,
      background: "#dff5ec",
      color: "#087f7c",
      fontSize: 10,
      fontWeight: 800,
      whiteSpace: "nowrap",
    }}
  >
    بوصلة برو
  </span>
)}
    <span style={{ fontSize: 11 }}>▼</span>
  </button>

  {profileMenuOpen && (
    <div
      style={{
        position: "absolute",
        top: "calc(100% + 8px)",
        right: 0,
        minWidth: 165,
        background: "#ffffff",
        border: "1px solid rgba(0, 0, 0, 0.08)",
        borderRadius: 12,
        boxShadow: "0 12px 28px rgba(0, 0, 0, 0.18)",
        overflow: "hidden",
        zIndex: 1000,
      }}
    >
      <Link
        href="/dashboard/profile"
        onClick={() => {
          setProfileMenuOpen(false);
          setOpen(false);
        }}
        style={{
          display: "block",
          padding: "12px 14px",
          color: "#1f2937",
          textDecoration: "none",
          fontSize: 14,
          fontWeight: 700,
          whiteSpace: "nowrap",
        }}
      >
        👤 الملف الشخصي
      </Link>
    </div>
  )}
</div>
          </div>
        </div>
        <div className="nav">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item${pathname === item.href ? " active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <span className="nav-num">{item.num}</span>
              <span className="label">{item.label}</span>
            </Link>
          ))}
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          تسجيل الخروج
        </button>
        <div className="sidebar-foot">© مُلهم 2026</div>
      </div>

      <div className="main">
        <button
          className="hamburger"
          style={{ marginBottom: 14 }}
          aria-label="القائمة"
          onClick={() => setOpen(true)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        {FILTERABLE_PATHS.includes(pathname) && (
          <Suspense fallback={null}>
            <ClassFilterBar />
          </Suspense>
        )}
        {children}
      </div>
    </div>
  );
}
