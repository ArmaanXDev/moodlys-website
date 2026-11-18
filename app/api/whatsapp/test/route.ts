import { NextResponse } from "next/server";
import { whatsappDiagnosticPing, whatsappApiCredentialsCheck } from "@/lib/orders-notify";

function authorized(request: Request) {
  const secret = process.env.ORDER_FULFILLMENT_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization");
  if (header === `Bearer ${secret}`) return true;
  return request.headers.get("x-moodlys-fulfillment-secret") === secret;
}

function alertToDigits() {
  return (process.env.WHATSAPP_ALERT_TO || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
}

/** GET — config hints (no send). POST — send hello_world or customer template to WHATSAPP_ALERT_TO. */
export async function GET() {
  const creds = whatsappApiCredentialsCheck();
  return NextResponse.json({
    ok: Boolean(creds),
    phoneNumberIdSet: Boolean(creds?.phoneNumberId),
    tokenSet: Boolean(creds?.tokenSet),
    alertTo: alertToDigits() ? `${alertToDigits().slice(0, 4)}…` : null,
    customerTemplate: process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME?.trim() || null,
    customerTemplateParamCount:
      process.env.WHATSAPP_CUSTOMER_TEMPLATE_PARAM_COUNT?.trim() ||
      (process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME?.match(/^jaspers_market/i) ? "3 (auto)" : "4 (default)"),
    ownerTemplate: process.env.WHATSAPP_TEMPLATE_NAME?.trim() || "hello_world fallback",
    fulfillmentSecretSet: Boolean(process.env.ORDER_FULFILLMENT_SECRET?.trim()),
  });
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  let templateName: string | undefined;
  try {
    const body = (await request.json()) as { templateName?: string };
    templateName = typeof body.templateName === "string" ? body.templateName : undefined;
  } catch {
    templateName = undefined;
  }

  const to = alertToDigits();
  if (!to) {
    return NextResponse.json({ ok: false, message: "WHATSAPP_ALERT_TO is not set." }, { status: 503 });
  }

  const name =
    templateName ||
    process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME?.trim() ||
    "hello_world";

  const result = await whatsappDiagnosticPing(to, name);
  return NextResponse.json({
    ok: result.ok,
    template: name,
    to,
    messageId: result.messageId,
    status: result.status,
    error: result.error,
  });
}