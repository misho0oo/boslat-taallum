import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardShell from "./DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }
const { data: teacher } = await supabase
  .from("teachers")
  .select("name")
  .eq("id", user.id)
  .single();
  const { data: subscription } = await supabase
  .from("subscriptions")
  .select("status, ends_at")
  .eq("teacher_id", user.id)
  .eq("status", "active")
  .gt("ends_at", new Date().toISOString())
  .order("ends_at", { ascending: false })
  .limit(1)
  .maybeSingle();

const isPro = Boolean(subscription);
  return (
   <DashboardShell
  teacherName={teacher?.name ?? ""}
  isPro={isPro}
  subscriptionEndsAt={subscription?.ends_at ?? null}
>
  {children}
</DashboardShell>
  );
}
