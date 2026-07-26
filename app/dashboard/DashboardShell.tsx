"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV_ITEMS, FILTERABLE_PATHS } from "@/lib/nav";
import { createClient } from "@/lib/supabase/client";
import ClassFilterBar from "@/components/ClassFilterBar";

export default function DashboardShell({
  teacherName,
  children,
}: {
  teacherName: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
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
            <div className="brand-sub">{teacherName}</div>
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
