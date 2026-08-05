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
 const { data: teacherSubscription } = await supabase
  .from("teachers")
  .select("plan, subscription_status, subscription_end")
  .eq("id", user.id)
  .maybeSingle();

const subscriptionEnd = teacherSubscription?.subscription_end
  ? new Date(teacherSubscription.subscription_end)
  : null;

const isPro =
  teacherSubscription?.plan?.toUpperCase() === "PRO" &&
  teacherSubscription?.subscription_status?.toLowerCase() === "active" &&
  subscriptionEnd !== null &&
  !Number.isNaN(subscriptionEnd.getTime()) &&
  subscriptionEnd.getTime() > Date.now();
  return (
   <DashboardShell
  teacherName={teacher?.name ?? ""}
  isPro={isPro}
  subscriptionEndsAt={teacherSubscription?.subscription_end ?? null}
>
  {children}
</DashboardShell>
  );
}
