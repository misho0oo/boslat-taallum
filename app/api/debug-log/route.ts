import { NextRequest, NextResponse } from "next/server";

// مسار مؤقت للتشخيص فقط — يطبع أي شيء يُرسل إليه في Terminal السيرفر.
// احذفي هذا الملف بعد الانتهاء من تشخيص خطأ التسجيل.
export async function POST(request: NextRequest) {
  const body = await request.json();
  console.log("=== DEBUG LOG FROM CLIENT ===");
  console.log(JSON.stringify(body, null, 2));
  console.log("==============================");
  return NextResponse.json({ ok: true });
}
