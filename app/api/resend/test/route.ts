import { NextResponse } from "next/server";
import { resendFromBlocksExternalRecipients, sendResendText } from "@/lib/resend-mail";
import { getResendFromAddress } from "@/lib/forms-notify";

function authorized(request: Request) {
  const secret = process.env.ORDER_FULFILLMENT_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization");
  if (header === `Bearer ${secret}`) return true;
  return request.headers.get("x-moodlys-fulfillment-secret") === secret;
}

export async function GET() {
  return NextResponse.json({
    ok: Boolean(process.env.RESEND_API_KEY?.trim()),
    from: getResendFromAddress(),
    sandboxSender: resendFromBlocksExternalRecipients(),
    hint: resendFromBlocksExternalRecipients()
      ? "Verify moodlys.com in Resend; set ORDER_ALERT_FROM=MOODLYS <hello@moodlys.com> on Vercel."
      : "Sender looks production-ready.",
  });
}

/** POST { "to": "customer@example.com" } — test customer deliverability */
export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  let to = "";
  try {
    const body = (await request.json()) as { to?: string };
    to = typeof body.to === "string" ? body.to.trim().toLowerCase() : "";
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }
  if (!to || !to.includes("@")) {
    return NextResponse.json({ ok: false, message: "Provide { \"to\": \"email\" }." }, { status: 400 });
  }

  const sent = await sendResendText({
    to,
    subject: "MOODLYS test — customer email path",
    text: "If you received this, Resend can deliver order confirmations to customers.",
    logLabel: "resend diagnostic",
  });

  return NextResponse.json({
    ok: sent.ok,
    from: getResendFromAddress(),
    sandboxSender: resendFromBlocksExternalRecipients(),
    messageId: sent.ok ? sent.messageId : undefined,
    reason: sent.ok ? undefined : sent.reason,
    detail: sent.ok ? undefined : sent.detail,
  });
}