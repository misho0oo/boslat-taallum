import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type ActivationResult = {
  success?: boolean;
  message?: string;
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

    let body: {
      code?: unknown;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "بيانات الطلب غير صحيحة.",
        },
        { status: 400 }
      );
    }

    const activationCode =
      typeof body.code === "string"
        ? body.code.trim().toUpperCase()
        : "";

    if (!activationCode) {
      return NextResponse.json(
        {
          success: false,
          message: "يرجى إدخال كود التفعيل.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc(
      "activate_compass_code",
      {
        entered_code: activationCode,
      }
    );

    if (error) {
      console.error("Activate compass code RPC error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "تعذر التحقق من كود التفعيل. حاولي مرة أخرى.",
        },
        { status: 500 }
      );
    }

    const result = data as ActivationResult | null;

    if (!result?.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.message ||
            "كود التفعيل غير صحيح أو مستخدم مسبقًا.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        result.message ||
        "تم تفعيل اشتراك بوصلة التعلم بنجاح.",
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