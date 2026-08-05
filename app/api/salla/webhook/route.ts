import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

type SallaWebhookBody = {
  event?: string;
  merchant?: number | string;
  created_at?: string;
  data?: Record<string, unknown>;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function asText(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (typeof value === "number") {
    return String(value);
  }

  return null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Salla webhook is ready",
  });
}

export async function POST(req: NextRequest) {
  const receivedAt = new Date().toISOString();

  try {
    const rawBody = await req.text();

    if (!rawBody.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Empty webhook body",
        },
        { status: 400 }
      );
    }

    let body: SallaWebhookBody;

    try {
      body = JSON.parse(rawBody) as SallaWebhookBody;
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON body",
        },
        { status: 400 }
      );
    }

    console.log("===== SALLA WEBHOOK RECEIVED =====");
    console.log("Received at:", receivedAt);
    console.log("Event:", body.event);
    console.log("Merchant:", body.merchant);

    const eventName = asText(body.event);
    const merchantId = asNumber(body.merchant);
    const data = asRecord(body.data);

    if (!eventName || !merchantId) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing event or merchant",
        },
        { status: 400 }
      );
    }

    /*
      حاليًا نعالج أحداث الطلبات فقط.
      أي حدث آخر مثل app.installed نؤكد استلامه دون حفظه في salla_orders.
    */
    if (!eventName.startsWith("order.")) {
      return NextResponse.json({
        success: true,
        message: "Webhook acknowledged",
        event: eventName,
      });
    }

    const orderId =
      asNumber(data.id) ??
      asNumber(data.order_id) ??
      asNumber(data.reference_id);

    if (!orderId) {
      console.warn("Order event received without an order ID.");

      return NextResponse.json(
        {
          success: false,
          message: "Missing Salla order ID",
        },
        { status: 400 }
      );
    }

    const customer = asRecord(data.customer);
    const total = asRecord(data.total);
    const payment = asRecord(data.payment);
    const status = asRecord(data.status);

    const firstName =
      asText(customer.first_name) ??
      asText(customer.name) ??
      "";

    const lastName = asText(customer.last_name) ?? "";

    const customerName =
      `${firstName} ${lastName}`.trim() || null;

    const customerEmail =
      asText(customer.email) ??
      asText(data.customer_email);

    const customerPhone =
      asText(customer.mobile) ??
      asText(customer.phone) ??
      asText(data.customer_phone);

    const paymentStatus =
      asText(payment.status) ??
      asText(data.payment_status);

    const orderStatus =
      asText(status.name) ??
      asText(status.slug) ??
      asText(data.status);

    const totalAmount =
      asNumber(total.amount) ??
      asNumber(total.value) ??
      asNumber(data.total);

    const currency =
      asText(total.currency) ??
      asText(data.currency);

    const { error } = await supabase
      .from("salla_orders")
      .upsert(
        {
          salla_order_id: orderId,
          merchant_id: merchantId,
          event_name: eventName,
          payment_status: paymentStatus,
          order_status: orderStatus,
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          total_amount: totalAmount,
          currency,
          raw_payload: body,
          updated_at: receivedAt,
        },
        {
          onConflict: "salla_order_id",
        }
      );

    if (error) {
      console.error("Supabase salla_orders error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Failed to save Salla order",
        },
        { status: 500 }
      );
    }

    console.log("Salla order saved:", orderId);

    // إنشاء كود تفعيل تلقائي وربطه بطلب سلة
const planId = process.env.SALLA_PLAN_ID;

if (!planId) {
  console.error("Missing SALLA_PLAN_ID environment variable");
} else {
  const orderReference = String(orderId);

  // التحقق أولًا من عدم وجود كود سابق لنفس الطلب
  const { data: existingCode, error: existingCodeError } = await supabase
    .from("activation_codes")
    .select("id, code")
    .eq("order_reference", orderReference)
    .maybeSingle();

  if (existingCodeError) {
    console.error("Activation code lookup error:", existingCodeError);
  } else if (existingCode) {
    console.log("Activation code already exists:", existingCode.code);
  } else {
    const randomPart = crypto.randomUUID()
      .replaceAll("-", "")
      .slice(0, 8)
      .toUpperCase();

   const activationCode = "BOSLA-2026-" + randomPart;

    const { data: newCode, error: codeError } = await supabase
      .from("activation_codes")
      .insert({
        code: activationCode,
        plan_id: planId,
        duration_months: 12,
        source: "salla",
        order_reference: orderReference,
        is_used: false,
      })
      .select("id, code")
      .single();

    if (codeError) {
      console.error("Activation code creation error:", codeError);
    } else {
      console.log("Activation code created:", newCode.code);

      const { error: orderUpdateError } = await supabase
        .from("salla_orders")
        .update({
          activation_code_id: newCode.id,
        })
        .eq("salla_order_id", orderId);

      if (orderUpdateError) {
        console.error(
          "Failed to link activation code to order:",
          orderUpdateError
        );
      } else {
        console.log("Activation code linked to order:", orderId);
      }
    }
  }
}
    return NextResponse.json({
      success: true,
      message: "Order webhook saved",
      event: eventName,
      orderId,
    });
  } catch (error) {
    console.error("Salla webhook unexpected error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unexpected webhook error",
      },
      { status: 500 }
    );
  }
}