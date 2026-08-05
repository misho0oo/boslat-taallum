import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type ActivationResult = {
  success?: boolean;
  message?: string;
  endsAt?: string;
};

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "يجب تسجيل الدخول أولًا.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const activationCode = String(body.code || "")
      .trim()
      .toUpperCase();

    if (!activationCode) {
      return NextResponse.json(
        {
          success: false,
          message: "يرجى إدخال كود التفعيل.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc("activate_license", {
      p_code: activationCode,
    });

    if (error) {
      console.error("Activate license RPC error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "تعذر تفعيل الاشتراك. حاولي مرة أخرى.",
        },
        { status: 500 }
      );
    }

    const result = data as ActivationResult | null;

    if (!result?.success) {
      return NextResponse.json(
        {
          success: false,
          message: result?.message || "تعذر تفعيل الاشتراك.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message || "تم تفعيل اشتراك بوصلة برو بنجاح.",
      endsAt: result.endsAt || null,
    });
  } catch (error) {
    console.error("Activate license error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "حدث خطأ غير متوقع أثناء تفعيل الاشتراك.",
      },
      { status: 500 }
    );
  }
}