import { createHmac, timingSafeEqual } from "crypto";

export function metaWebhookVerifyToken() {
  return process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim() || "";
}

export function metaAppSecret() {
  return process.env.META_APP_SECRET?.trim() || process.env.WHATSAPP_APP_SECRET?.trim() || "";
}

/** Meta signs POST bodies with X-Hub-Signature-256: sha256=<hex> using the app secret. */
export function verifyMetaWebhookSignature(rawBody: string, signatureHeader: string | null) {
  const appSecret = metaAppSecret();
  if (!appSecret) return false;
  if (!signatureHeader?.startsWith("sha256=")) return false;
  const received = signatureHeader.slice("sha256=".length);
  const expected = createHmac("sha256", appSecret).update(rawBody, "utf8").digest("hex");
  if (received.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(received, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}

type WebhookChangeValue = {
  messaging_product?: string;
  metadata?: { display_phone_number?: string; phone_number_id?: string };
  statuses?: Array<{
    id?: string;
    status?: string;
    timestamp?: string;
    recipient_id?: string;
    errors?: Array<{ code?: number; title?: string; message?: string }>;
  }>;
  messages?: Array<{
    from?: string;
    id?: string;
    timestamp?: string;
    type?: string;
    text?: { body?: string };
  }>;
};

export type WhatsAppWebhookPayload = {
  object?: string;
  entry?: Array<{
    id?: string;
    changes?: Array<{ field?: string; value?: WebhookChangeValue }>;
  }>;
};

export type WhatsAppWebhookStatusEvent = {
  wamid: string;
  status: string;
  recipientId?: string;
  error?: { code?: number; message?: string };
};

/** Log delivery / inbound events; returns status rows for DB updates. */
export function logWhatsAppWebhookEvents(payload: WhatsAppWebhookPayload): WhatsAppWebhookStatusEvent[] {
  const statusEvents: WhatsAppWebhookStatusEvent[] = [];
  if (payload.object && payload.object !== "whatsapp_business_account") {
    console.log("[whatsapp webhook] ignored object:", payload.object);
    return statusEvents;
  }

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      if (!value) continue;

      const phoneNumberId = value.metadata?.phone_number_id;
      for (const status of value.statuses ?? []) {
        const err = status.errors?.[0];
        console.log(
          "[whatsapp webhook] status",
          JSON.stringify({
            phoneNumberId,
            wamid: status.id,
            status: status.status,
            to: status.recipient_id,
            error: err ? { code: err.code, message: err.message ?? err.title } : null,
          }),
        );
        if (status.id && status.status) {
          statusEvents.push({
            wamid: status.id,
            status: status.status,
            recipientId: status.recipient_id,
            error: err ? { code: err.code, message: err.message ?? err.title } : undefined,
          });
        }
      }

      for (const message of value.messages ?? []) {
        console.log(
          "[whatsapp webhook] inbound",
          JSON.stringify({
            phoneNumberId,
            from: message.from,
            wamid: message.id,
            type: message.type,
            text: message.text?.body?.slice(0, 240),
          }),
        );
      }
    }
  }
  return statusEvents;
}