import { Resend } from "resend";
import { getResendFromAddress } from "@/lib/forms-notify";
import { formatInrFromPaise } from "@/lib/money";
import type { StoredOrder } from "@/lib/orders";
import { siteConfig } from "@/lib/config/site";

function itemsSummary(order: StoredOrder) {
  return order.items.map((item) => `${item.name} x ${item.quantity}`).join("; ");
}

function payableLabel(order: StoredOrder) {
  if (order.total_paise == null) {
    return `${formatInrFromPaise(order.subtotal_paise)} + delivery`;
  }
  return formatInrFromPaise(order.total_paise);
}

export function orderSheetPayload(order: StoredOrder) {
  return {
    id: order.id,
    createdAt: order.created_at,
    status: order.status,
    name: order.customer_name,
    mobile: order.mobile,
    email: order.email,
    address: order.address,
    city: order.city,
    state: order.state,
    pin: order.pin,
    items: itemsSummary(order),
    subtotal: formatInrFromPaise(order.subtotal_paise),
    savings: formatInrFromPaise(order.savings_paise),
    delivery:
      order.delivery_paise == null
        ? "PIN needed"
        : order.free_delivery_applied
          ? "Free"
          : formatInrFromPaise(order.delivery_paise),
    payable: payableLabel(order),
    deliveryNote: order.delivery_label,
    payment: order.status === "paid" ? "paid" : "not taken",
  };
}

export async function emailOrderAlert(order: StoredOrder): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ORDER_ALERT_EMAIL?.trim() || siteConfig.contactEmail;
  if (!apiKey || !to) return false;

  const from = getResendFromAddress();
  const resend = new Resend(apiKey);
  const payable = payableLabel(order);
  const paid = order.status === "paid";
  const { data, error } = await resend.emails.send({
    from,
    to,
    subject: `MOODLYS ${paid ? "PAID order" : "enquiry"} ${order.id.slice(0, 8)} — ${order.customer_name} — ${payable}`,
    text: [
      paid
        ? "Razorpay payment verified. Fulfil this order."
        : "New MOODLYS checkout enquiry. This is not a paid order.",
      "",
      `ID: ${order.id}`,
      `Status: ${order.status}`,
      `Name: ${order.customer_name}`,
      `Mobile: ${order.mobile}`,
      `Email: ${order.email}`,
      `Address: ${order.address}, ${order.city}, ${order.state} ${order.pin}`,
      `Items: ${itemsSummary(order)}`,
      `Subtotal: ${formatInrFromPaise(order.subtotal_paise)}`,
      `Delivery: ${order.delivery_label}`,
      `Payable: ${payable}`,
      "",
      "Export this row from Supabase (CSV / Excel) or the Google Sheet webhook if configured.",
    ].join("\n"),
  });
  if (error || !data?.id) {
    console.error("Resend order alert failed:", error?.message ?? "no message id");
    return false;
  }
  return true;
}

function orderAlertText(order: StoredOrder) {
  return [
    order.status === "paid" ? "MOODLYS PAID order" : "MOODLYS enquiry (not a paid order)",
    `ID: ${order.id.slice(0, 8)}`,
    `${order.customer_name} · ${order.mobile}`,
    itemsSummary(order),
    `Payable: ${payableLabel(order)}`,
    `${order.city}, ${order.state} ${order.pin}`,
  ].join("\n");
}

/** Meta rejects some language codes for built-in templates (e.g. hello_world needs en_US). */
function whatsappTemplateLanguage(templateName: string) {
  const configured = process.env.WHATSAPP_TEMPLATE_LANG?.trim();
  if (templateName === "hello_world") return "en_US";
  return configured || "en_US";
}

function whatsappTemplatePayload(order: StoredOrder): Record<string, unknown> {
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim() || "hello_world";
  const language = whatsappTemplateLanguage(templateName);
  const base: Record<string, unknown> = {
    type: "template",
    template: {
      name: templateName,
      language: { code: language },
    },
  };

  if (templateName !== "hello_world") {
    base.template = {
      ...(base.template as object),
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: order.customer_name.slice(0, 200) },
            { type: "text", text: itemsSummary(order).slice(0, 200) },
            { type: "text", text: payableLabel(order).slice(0, 200) },
            { type: "text", text: order.pin.slice(0, 200) },
          ],
        },
      ],
    };
  }

  return base;
}

export async function whatsappOrderAlert(order: StoredOrder): Promise<boolean> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const to = (process.env.WHATSAPP_ALERT_TO || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(
    /\D/g,
    "",
  );
  if (!token || !phoneNumberId || !to) {
    console.error("WhatsApp order alert skipped: missing token, phone number ID, or alert recipient.");
    return false;
  }

  const send = async (payload: Record<string, unknown>) => {
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const detail = await response.text();
    if (!response.ok) {
      console.error(`WhatsApp order alert failed (${response.status}):`, detail);
      return false;
    }
    return true;
  };

  const baseMessage = {
    messaging_product: "whatsapp",
    to,
  };

  // Business-initiated alerts must use an approved template (free text only works in the 24h reply window).
  const templatePayload = {
    ...baseMessage,
    ...whatsappTemplatePayload(order),
  };
  if (await send(templatePayload)) return true;

  const textPayload = {
    ...baseMessage,
    type: "text",
    text: { preview_url: false, body: orderAlertText(order) },
  };
  return send(textPayload);
}

export async function appendOrderSheet(order: StoredOrder): Promise<boolean> {
  const webhook = process.env.ORDER_SHEET_WEBHOOK_URL?.trim();
  if (!webhook) return false;
  const response = await fetch(webhook, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.ORDER_SHEET_WEBHOOK_SECRET
        ? { Authorization: `Bearer ${process.env.ORDER_SHEET_WEBHOOK_SECRET}` }
        : {}),
    },
    body: JSON.stringify(orderSheetPayload(order)),
  });
  return response.ok;
}
