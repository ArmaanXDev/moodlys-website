/** Meta Conversions API — server-side Purchase. Skips when token/pixel missing. */

import { resolveMetaPixelId } from "@/lib/analytics/meta-pixel";

export async function sendMetaCapiPurchase(input: {
  eventId?: string;
  orderId: string;
  valuePaise: number;
  email?: string;
  phone?: string;
  contentIds?: string[];
}) {
  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  const pixelId = process.env.META_CAPI_PIXEL_ID?.trim() || resolveMetaPixelId();
  if (!token || !pixelId) return { ok: false as const, reason: "not_configured" };

  const value = Math.round(input.valuePaise) / 100;
  const userData: Record<string, string> = {};
  if (input.email) userData.em = await sha256Hex(input.email.trim().toLowerCase());
  if (input.phone) {
    const digits = input.phone.replace(/\D/g, "");
    if (digits) userData.ph = await sha256Hex(digits);
  }

  const body = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId || input.orderId,
        action_source: "website",
        user_data: userData,
        custom_data: {
          currency: "INR",
          value,
          content_ids: input.contentIds,
          content_type: "product",
          order_id: input.orderId,
        },
      },
    ],
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    if (!res.ok) {
      const detail = await res.text();
      console.error("[Meta CAPI] Purchase failed:", res.status, detail.slice(0, 400));
      return { ok: false as const, reason: "provider_error" };
    }
    return { ok: true as const };
  } catch (error) {
    console.error("[Meta CAPI] Purchase error:", error);
    return { ok: false as const, reason: "network" };
  }
}

async function sha256Hex(value: string) {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}