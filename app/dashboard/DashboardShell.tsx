"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV_ITEMS, FILTERABLE_PATHS } from "@/lib/nav";
import { createClient } from "@/lib/supabase/client";
import ClassFilterBar from "@/components/ClassFilterBar";

type DashboardShellProps = {
  teacherName: string;
  isPro?: boolean;
  subscriptionEndsAt?: string | null;
  children: React.ReactNode;
};

export default function DashboardShell({
  teacherName,
  isPro = false,
  subscriptionEndsAt = null,
  children,
}: DashboardShellProps) {
  const [open, setOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();

    setProfileMenuOpen(false);
    setOpen(false);

    router.push("/login");
    router.refresh();
  }

  function closeMenus() {
    setProfileMenuOpen(false);
    setOpen(false);
  }

  return (
    <div className="app">
      <div
        className={`drawer-overlay${open ? " open" : ""}`}
        onClick={closeMenus}
      />

      <aside className={`sidebar${open ? " open" : ""}`}>
        {/* الجزء العلوي الثابت */}
        <div
          className="brand"
          style={{
            flexShrink: 0,
            alignItems: "flex-start",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="brand-mark"
            src="/logo.jpg"
            alt="ملهم"
          />

          <div
            style={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <div className="brand-text">بوصلة التعلم</div>

            <div
              style={{
                position: "relative",
                marginTop: 12,
              }}
            >
              <button
                type="button"
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                onClick={() =>
                  setProfileMenuOpen((previousValue) => !previousValue)
                }
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  color: "inherit",
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  font: "inherit",
                  textAlign: "right",
                }}
              >
                <span
                  style={{
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontSize: 13,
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
                      padding: "3px 8px",
                      borderRadius: 999,
                      background: "#dff5ec",
                      color: "#087f7c",
                      fontSize: 10,
                      fontWeight: 800,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    بوصلة برو
                  </span>
                )}

                <span
                  aria-hidden="true"
                  style={{
                    marginInlineStart: "auto",
                    fontSize: 11,
                    lineHeight: 1,
                    transform: profileMenuOpen
                      ? "rotate(180deg)"
                      : "rotate(0deg)",
                    transition: "transform 0.2s ease",
                    flexShrink: 0,
                  }}
                >
                  ▼
                </span>
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  style={{
                    position: "absolute",
                    top: "calc(100% + 8px)",
                    right: 0,
                    minWidth: 175,
                    background: "#ffffff",
                    border: "1px solid rgba(0, 0, 0, 0.08)",
                    borderRadius: 12,
                    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.18)",
                    overflow: "hidden",
                    zIndex: 10000,
                  }}
                >
                  <Link
                    href="/dashboard/profile"
                    role="menuitem"
                    onClick={closeMenus}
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

        {/* هذا الجزء وحده قابل للتمرير */}
        <nav
          className="nav"
          style={{
            flex: "1 1 auto",
            minHeight: 0,
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item${
                pathname === item.href ? " active" : ""
              }`}
              onClick={closeMenus}
            >
              <span className="nav-num">{item.num}</span>
              <span className="label">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* الجزء السفلي الثابت */}
        <div
          style={{
            flexShrink: 0,
            paddingTop: 8,
            borderTop: "1px solid rgba(237, 231, 216, 0.15)",
          }}
        >
          <button
            type="button"
            className="nav-item logout-btn"
            onClick={handleLogout}
          >
            <span className="nav-num">
              {String(NAV_ITEMS.length + 1).padStart(2, "0")}
            </span>

            <span className="label">تسجيل الخروج</span>
          </button>

          <div className="sidebar-foot">© مُلهم 2026</div>
        </div>
      </aside>

      <main className="main">
        <button
          type="button"
          className="hamburger"
          style={{ marginBottom: 14 }}
          aria-label="فتح القائمة"
          onClick={() => setOpen(true)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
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
      </main>
    </div>
  );
}