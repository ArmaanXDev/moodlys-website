import { NextResponse } from "next/server";
import { persistWhatsappDeliveryStatus } from "@/lib/orders/persist-whatsapp";
import {
  logWhatsAppWebhookEvents,
  metaAppSecret,
  metaWebhookVerifyToken,
  verifyMetaWebhookSignature,
  type WhatsAppWebhookPayload,
} from "@/lib/whatsapp/webhook";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = metaWebhookVerifyToken();

  if (!expected) {
    console.error("[whatsapp webhook] WHATSAPP_WEBHOOK_VERIFY_TOKEN is not set.");
    return new NextResponse("Verify token not configured", { status: 503 });
  }

  if (mode === "subscribe" && token === expected && challenge) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");

  const appSecret = metaAppSecret();
  if (!appSecret) {
    console.error("[whatsapp webhook] META_APP_SECRET is not set; refusing unsigned POST.");
    return new NextResponse("App secret not configured", { status: 503 });
  }

  if (!verifyMetaWebhookSignature(rawBody, signature)) {
    console.error("[whatsapp webhook] invalid X-Hub-Signature-256");
    return new NextResponse("Invalid signature", { status: 403 });
  }

  let payload: WhatsAppWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as WhatsAppWebhookPayload;
  } catch {
    console.error("[whatsapp webhook] JSON parse failed");
    return new NextResponse("OK", { status: 200 });
  }

  try {
    const statuses = logWhatsAppWebhookEvents(payload);
    for (const event of statuses) {
      await persistWhatsappDeliveryStatus(event.wamid, event.status);
    }
  } catch (error) {
    console.error("[whatsapp webhook] handler error:", error);
  }

  return new NextResponse("OK", { status: 200 });
}