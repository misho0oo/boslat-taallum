"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ClassFilterBar() {
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([]);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const classId = searchParams.get("classId") ?? "";

  const loadClasses = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("classes")
      .select("id, name")
      .order("created_at", { ascending: false });
    setClasses(data ?? []);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetch on tab change so newly created classes appear
    loadClasses();
  }, [loadClasses, pathname]);

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("classId", value);
    else params.delete("classId");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div
      className="card"
      style={{
        marginBottom: 16,
        padding: "12px 18px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <label className="field-label" style={{ margin: 0 }}>
        تصفية حسب الفصل
      </label>
      <select
        style={{ maxWidth: 260 }}
        value={classId}
        onChange={(e) => handleChange(e.target.value)}
      >
        <option value="">كل الفصول</option>
        {classes.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  );
}
