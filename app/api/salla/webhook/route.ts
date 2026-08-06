import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const webhookSecret = process.env.SALLA_WEBHOOK_SECRET;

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

type UnknownRecord = Record<string, unknown>;

type SallaWebhookBody = {
  event?: unknown;
  merchant?: unknown;
  created_at?: unknown;
  data?: unknown;
};

function asRecord(value: unknown): UnknownRecord {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? (value as UnknownRecord)
    : {};
}

function asText(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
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

function extractMerchantId(value: unknown): number | null {
  const directValue = asNumber(value);

  if (directValue !== null) {
    return directValue;
  }

  const merchant = asRecord(value);

  return (
    asNumber(merchant.id) ??
    asNumber(merchant.merchant_id) ??
    asNumber(merchant.store_id)
  );
}

function verifySallaSignature(
  rawBody: string,
  receivedSignature: string | null
): boolean {
  if (!webhookSecret || !receivedSignature) {
    return false;
  }

  const expectedSignature = createHmac("sha256", webhookSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedBuffer = Buffer.from(expectedSignature, "utf8");
  const receivedBuffer = Buffer.from(
    receivedSignature.trim().toLowerCase(),
    "utf8"
  );

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, receivedBuffer);
}

function isPaidOrder(
  eventName: string,
  paymentStatus: string | null,
  orderStatus: string | null
): boolean {
  const payment = paymentStatus?.trim().toLowerCase() ?? "";
  const order = orderStatus?.trim().toLowerCase() ?? "";

  const paidPaymentStatuses = [
    "paid",
    "completed",
    "success",
    "successful",
    "تم الدفع",
    "مدفوع",
    "مكتمل",
  ];

  const completedOrderStatuses = [
    "completed",
    "delivered",
    "تم التنفيذ",
    "مكتمل",
  ];

  return (
    paidPaymentStatuses.includes(payment) ||
    completedOrderStatuses.includes(order) ||
    (eventName === "order.payment.updated" &&
      paidPaymentStatuses.includes(payment))
  );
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

    /*
      التحقق من أن الطلب صادر فعلًا من سلة.
      يجب أن تكون قيمة SALLA_WEBHOOK_SECRET في Vercel
      مطابقة لمفتاح التنبيهات السري في بوابة شركاء سلة.
    */
    const receivedSignature = req.headers.get("x-salla-signature");

    if (!verifySallaSignature(rawBody, receivedSignature)) {
      console.error("Invalid Salla webhook signature");

      return NextResponse.json(
        {
          success: false,
          message: "Invalid webhook signature",
        },
        { status: 401 }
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

    const eventName = asText(body.event);
    const merchantId = extractMerchantId(body.merchant);
    const data = asRecord(body.data);

    console.log("===== SALLA WEBHOOK RECEIVED =====");
    console.log("Received at:", receivedAt);
    console.log("Event:", eventName);
    console.log("Merchant:", merchantId);

    if (!eventName || merchantId === null) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing event or merchant",
        },
        { status: 400 }
      );
    }

    /*
      نؤكد استلام الأحداث غير المتعلقة بالطلبات،
      مثل أحداث تثبيت التطبيق، دون حفظها في salla_orders.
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

    if (orderId === null) {
      console.error("Order event received without an order ID");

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
      asText(status.slug) ??
      asText(status.name) ??
      asText(data.status);
      console.log("SALLA EVENT:", eventName);
console.log("SALLA PAYMENT STATUS:", paymentStatus);
console.log("SALLA ORDER STATUS:", orderStatus);
console.log("SALLA RAW STATUS:", data.status);

    const totalAmount =
      asNumber(total.amount) ??
      asNumber(total.value) ??
      asNumber(data.total);

    const currency =
      asText(total.currency) ??
      asText(data.currency);

    /*
      حفظ بيانات الطلب أو تحديثها.
      لا ننشئ صفًا مكررًا إذا وصل أكثر من حدث للطلب نفسه.
    */
    const { error: orderSaveError } = await supabase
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

    if (orderSaveError) {
      console.error("Supabase salla_orders error:", orderSaveError);

      return NextResponse.json(
        {
          success: false,
          message: "Failed to save Salla order",
        },
        { status: 500 }
      );
    }

    /*
      لا ننشئ كود التفعيل عند إنشاء الطلب فقط.
      ننشئه بعد التأكد من أن الطلب أصبح مدفوعًا أو مكتملًا.
    */
    const orderIsPaid = isPaidOrder(
      eventName,
      paymentStatus,
      orderStatus
    );

    if (!orderIsPaid) {
      console.log(
        "Order saved, but activation code was not created because payment is not confirmed:",
        orderId
      );

      return NextResponse.json({
        success: true,
        message: "Order saved and awaiting payment confirmation",
        event: eventName,
        orderId,
      });
    }

    const orderNumber = String(orderId);

    /*
      منع إنشاء أكثر من كود لنفس الطلب،
      لأن سلة قد ترسل أكثر من Webhook للطلب نفسه.
    */
    const {
      data: existingCode,
      error: existingCodeError,
    } = await supabase
      .from("compass_activation_codes")
      .select("id, code, status")
      .eq("order_number", orderNumber)
      .maybeSingle();

    if (existingCodeError) {
      console.error(
        "Activation code lookup error:",
        existingCodeError
      );

      return NextResponse.json(
        {
          success: false,
          message: "Failed to check activation code",
        },
        { status: 500 }
      );
    }

    if (existingCode) {
      await supabase
        .from("salla_orders")
        .update({
          processed: true,
          updated_at: receivedAt,
        })
        .eq("salla_order_id", orderId);

      console.log(
        "Activation code already exists:",
        existingCode.code
      );

      return NextResponse.json({
        success: true,
        message: "Activation code already exists",
        event: eventName,
        orderId,
      });
    }

    const randomPart = crypto
      .randomUUID()
      .replaceAll("-", "")
      .slice(0, 8)
      .toUpperCase();

    const activationCode = `BOSLA-2026-${randomPart}`;

    /*
      إنشاء الكود داخل الجدول الذي تستخدمه
      دالة activate_compass_code نفسها.
    */
    const {
      data: newCode,
      error: codeCreateError,
    } = await supabase
      .from("compass_activation_codes")
      .insert({
        code: activationCode,
        status: "غير مستخدم",
        order_number: orderNumber,
        customer_email: customerEmail,
        notes: `تم إنشاؤه تلقائيًا من طلب سلة رقم ${orderNumber}`,
        created_at: receivedAt,
      })
      .select("id, code")
      .single();

    if (codeCreateError) {
      console.error(
        "Activation code creation error:",
        codeCreateError
      );

      return NextResponse.json(
        {
          success: false,
          message: "Failed to create activation code",
        },
        { status: 500 }
      );
    }

    const { error: processedUpdateError } = await supabase
      .from("salla_orders")
      .update({
        processed: true,
        updated_at: receivedAt,
      })
      .eq("salla_order_id", orderId);

    if (processedUpdateError) {
      console.error(
        "Failed to mark Salla order as processed:",
        processedUpdateError
      );
    }

    console.log("Activation code created:", newCode.code);
    console.log("Salla order processed:", orderId);

    return NextResponse.json({
      success: true,
      message: "Order saved and activation code created",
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