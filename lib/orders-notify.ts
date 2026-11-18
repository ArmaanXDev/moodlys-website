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

function isCodOrder(order: StoredOrder) {
  return order.payment_provider === "cod";
}

function orderAlertKind(order: StoredOrder): "paid" | "cod" | "pending_razorpay" | "enquiry" {
  if (order.status === "paid") return "paid";
  if (isCodOrder(order)) return "cod";
  if (order.status === "pending_payment") return "pending_razorpay";
  return "enquiry";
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
    payment:
      order.status === "paid"
        ? "paid"
        : isCodOrder(order)
          ? "cod"
          : order.status === "pending_payment"
            ? "pending"
            : "not taken",
  };
}

export type OrderCustomerEmailKind = "placed_cod" | "placed_razorpay" | "paid" | "shipped";

function customerOrderEmailContent(order: StoredOrder, kind: OrderCustomerEmailKind) {
  const ref = order.id.slice(0, 8).toUpperCase();
  const payable = payableLabel(order);
  const lines = order.items.map((item) => `  · ${item.name} × ${item.quantity}`).join("\n");
  const address = `${order.address}, ${order.city}, ${order.state} ${order.pin}`;

  if (kind === "placed_cod") {
    return {
      subject: `Your MOODLYS order is placed — ref ${ref}`,
      text: [
        `Hi ${order.customer_name.split(" ")[0] || order.customer_name},`,
        "",
        "Thank you — we've received your order.",
        "",
        `Reference: ${order.id}`,
        `Payment: Cash on Delivery (pay when your pack arrives)`,
        "",
        "Items:",
        lines,
        "",
        `Total: ${payable}`,
        `Delivery: ${order.delivery_label}`,
        "",
        `Ship to: ${address}`,
        "",
        "We'll confirm dispatch by email or WhatsApp when your Study Survivor pack is on its way.",
        "",
        `Questions? Reply to this email or write to ${siteConfig.contactEmail}.`,
        "",
        `— ${siteConfig.name}`,
        siteConfig.url,
      ].join("\n"),
    };
  }

  if (kind === "shipped") {
    const tracking = order.tracking_ref?.trim();
    return {
      subject: `Your MOODLYS order is on the way — ref ${ref}`,
      text: [
        `Hi ${order.customer_name.split(" ")[0] || order.customer_name},`,
        "",
        "Your Study Survivor pack has been dispatched.",
        "",
        `Reference: ${order.id}`,
        tracking ? `Tracking: ${tracking}` : "We'll share tracking when the courier provides it.",
        "",
        "Items:",
        lines,
        "",
        `Total: ${payable}`,
        `Delivery: ${order.delivery_label}`,
        "",
        `Ship to: ${order.address}, ${order.city}, ${order.state} ${order.pin}`,
        "",
        `Track anytime: ${siteConfig.url}/track-order`,
        "",
        `Questions? ${siteConfig.contactEmail}`,
        "",
        `— ${siteConfig.name}`,
        siteConfig.url,
      ].join("\n"),
    };
  }

  if (kind === "placed_razorpay") {
    return {
      subject: `We received your MOODLYS order — ref ${ref}`,
      text: [
        `Hi ${order.customer_name.split(" ")[0] || order.customer_name},`,
        "",
        "We've saved your order. Complete payment in the Razorpay window (or return to checkout if you closed it).",
        "",
        `Reference: ${order.id}`,
        "",
        "Items:",
        lines,
        "",
        `Total: ${payable}`,
        `Delivery: ${order.delivery_label}`,
        "",
        `Ship to: ${address}`,
        "",
        "Your order is marked paid only after Razorpay confirms payment. If you already paid, you can ignore this note — a confirmation will follow shortly.",
        "",
        `Need help? ${siteConfig.contactEmail}`,
        "",
        `— ${siteConfig.name}`,
        siteConfig.url,
      ].join("\n"),
    };
  }

  return {
    subject: `Payment confirmed — your MOODLYS order ref ${ref}`,
    text: [
      `Hi ${order.customer_name.split(" ")[0] || order.customer_name},`,
      "",
      "Your payment is confirmed and your order is in our queue.",
      "",
      `Reference: ${order.id}`,
      "",
      "Items:",
      lines,
      "",
      `Total paid: ${payable}`,
      `Delivery: ${order.delivery_label}`,
      "",
      `Ship to: ${address}`,
      "",
      "We'll email or WhatsApp you when your pack ships.",
      "",
      `Questions? ${siteConfig.contactEmail}`,
      "",
      `— ${siteConfig.name}`,
      siteConfig.url,
    ].join("\n"),
  };
}

/** Customer-facing order confirmation (same Resend key as team alerts). */
export async function emailOrderConfirmationToCustomer(
  order: StoredOrder,
  kind: OrderCustomerEmailKind,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = order.email.trim().toLowerCase();
  if (!apiKey || !to) return false;

  const from = getResendFromAddress();
  const resend = new Resend(apiKey);
  const { subject, text } = customerOrderEmailContent(order, kind);
  const { data, error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: siteConfig.contactEmail,
    subject,
    text,
  });
  if (error || !data?.id) {
    console.error("Resend customer order email failed:", error?.message ?? "no message id");
    return false;
  }
  return true;
}

export async function emailOrderAlert(order: StoredOrder): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ORDER_ALERT_EMAIL?.trim() || siteConfig.contactEmail;
  if (!apiKey || !to) return false;

  const from = getResendFromAddress();
  const resend = new Resend(apiKey);
  const payable = payableLabel(order);
  const kind = orderAlertKind(order);
  const subjectTag =
    kind === "paid"
      ? "PAID order"
      : kind === "cod"
        ? "COD order"
        : kind === "pending_razorpay"
          ? "awaiting Razorpay"
          : "enquiry";
  const intro =
    kind === "paid"
      ? "Razorpay payment verified. Fulfil this order."
      : kind === "cod"
        ? "Cash on Delivery order placed. Collect payment on delivery and fulfil this order."
        : kind === "pending_razorpay"
          ? "Checkout saved — customer has not paid yet (Razorpay pending)."
          : "New MOODLYS checkout enquiry. This is not a paid order.";
  const { data, error } = await resend.emails.send({
    from,
    to,
    subject: `MOODLYS ${subjectTag} ${order.id.slice(0, 8)} — ${order.customer_name} — ${payable}`,
    text: [
      intro,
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
  const kind = orderAlertKind(order);
  const headline =
    kind === "paid"
      ? "MOODLYS PAID order"
      : kind === "cod"
        ? "MOODLYS COD order"
        : kind === "pending_razorpay"
          ? "MOODLYS order (Razorpay pending)"
          : "MOODLYS enquiry (not a paid order)";
  return [
    headline,
    `ID: ${order.id.slice(0, 8)}`,
    `${order.customer_name} · ${order.mobile}`,
    itemsSummary(order),
    `Payable: ${payableLabel(order)}`,
    `${order.city}, ${order.state} ${order.pin}`,
  ].join("\n");
}

export type OrderCustomerWhatsAppKind = OrderCustomerEmailKind;

/** Meta rejects some language codes for built-in templates (e.g. hello_world needs en_US). */
function whatsappTemplateLanguage(templateName: string, langEnv?: string) {
  const configured = langEnv?.trim() || process.env.WHATSAPP_TEMPLATE_LANG?.trim();
  if (templateName === "hello_world") return "en_US";
  return configured || "en_US";
}

function whatsappApiCredentials() {
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!token || !phoneNumberId) return null;
  return { token, phoneNumberId };
}

/** Safe subset for diagnostic routes (no token values). */
export function whatsappApiCredentialsCheck() {
  const creds = whatsappApiCredentials();
  if (!creds) return null;
  return { phoneNumberId: creds.phoneNumberId, tokenSet: true as const };
}

function normalizeIndianWhatsAppNumber(mobile: string) {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91") && /^91[6-9]/.test(digits)) return digits;
  return null;
}

export type WhatsAppSendResult = {
  ok: boolean;
  messageId: string | null;
  status?: number;
  error?: string;
};

async function sendWhatsAppCloudMessage(
  to: string,
  inner: Record<string, unknown>,
  logLabel: string,
): Promise<WhatsAppSendResult> {
  const creds = whatsappApiCredentials();
  if (!creds) {
    console.error(`WhatsApp ${logLabel} skipped: missing access token or phone number ID.`);
    return { ok: false, messageId: null, error: "missing_credentials" };
  }

  const recipient = to.replace(/\D/g, "");
  if (!recipient) {
    console.error(`WhatsApp ${logLabel} skipped: empty recipient.`);
    return { ok: false, messageId: null, error: "empty_recipient" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  const response = await fetch(`https://graph.facebook.com/v21.0/${creds.phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: recipient,
      ...inner,
    }),
    signal: controller.signal,
  }).finally(() => clearTimeout(timeout));
  const detail = await response.text();
  if (!response.ok) {
    console.error(`WhatsApp ${logLabel} failed (${response.status}):`, detail);
    return { ok: false, messageId: null, status: response.status, error: detail.slice(0, 500) };
  }
  try {
    const json = JSON.parse(detail) as { messages?: Array<{ id?: string }> };
    return { ok: true, messageId: json.messages?.[0]?.id ?? null };
  } catch {
    return { ok: true, messageId: null };
  }
}

/** Meta template body vars: single line, no tabs; trim length. */
function sanitizeTemplateParam(text: string) {
  return text.replace(/\s+/g, " ").trim().slice(0, 200);
}

function parseTemplateParamCount(envValue: string | undefined, templateName: string) {
  const fromEnv = envValue?.trim();
  if (fromEnv === "3" || fromEnv === "4") return Number(fromEnv);
  if (/^jaspers_market/i.test(templateName)) return 3;
  return 4;
}

function whatsappBodyTemplate(templateName: string, language: string, parameters: string[]) {
  const payload: Record<string, unknown> = {
    type: "template" as const,
    template: {
      name: templateName,
      language: { code: language },
    },
  };
  if (parameters.length > 0) {
    payload.template = {
      ...(payload.template as object),
      components: [
        {
          type: "body",
          parameters: parameters.map((text) => ({
            type: "text",
            text: sanitizeTemplateParam(text),
          })),
        },
      ],
    };
  }
  return payload;
}

function helloWorldTemplatePayload() {
  return whatsappBodyTemplate("hello_world", "en_US", []);
}

function whatsappOwnerTemplatePayload(order: StoredOrder): Record<string, unknown> | null {
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
  if (!templateName || templateName === "hello_world") return null;
  const language = whatsappTemplateLanguage(templateName);
  const count = parseTemplateParamCount(process.env.WHATSAPP_TEMPLATE_PARAM_COUNT, templateName);
  if (count === 3) {
    return whatsappBodyTemplate(templateName, language, [
      order.customer_name,
      order.id.slice(0, 8).toUpperCase(),
      `${payableLabel(order)} · ${itemsSummary(order)}`,
    ]);
  }
  return whatsappBodyTemplate(templateName, language, [
    order.customer_name,
    itemsSummary(order),
    payableLabel(order),
    order.pin,
  ]);
}

/** Meta template {{2}} — status line (keep under 200 chars; ref included). */
function customerWhatsAppStatusMessage(order: StoredOrder, kind: OrderCustomerWhatsAppKind) {
  const ref = order.id.slice(0, 8).toUpperCase();
  const payable = payableLabel(order);
  if (kind === "shipped") {
    const tracking = order.tracking_ref?.trim();
    const trackingBit = tracking ? ` Tracking: ${tracking}.` : "";
    return `🚚 Your MOODLYS pack is on the way.${trackingBit} Ref ${ref}.`;
  }
  if (kind === "paid") {
    return `✅ Payment confirmed — thank you. Your MOODLYS order is in our queue. Ref ${ref}.`;
  }
  if (kind === "placed_cod") {
    return `📦 Order confirmed · Cash on Delivery. Pay ${payable} to the courier on arrival. Ref ${ref}.`;
  }
  return `🛒 Your cart is saved — complete checkout at moodlys.com/checkout (${payable}). Ref ${ref}.`;
}

function customerWhatsAppTemplateName(kind: OrderCustomerWhatsAppKind) {
  if (kind === "shipped") {
    return (
      process.env.WHATSAPP_SHIPPED_TEMPLATE_NAME?.trim() ||
      process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME?.trim() ||
      ""
    );
  }
  return (
    process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME?.trim() ||
    process.env.WHATSAPP_TEMPLATE_NAME?.trim() ||
    ""
  );
}

function customerWhatsAppTemplatePayload(
  order: StoredOrder,
  kind: OrderCustomerWhatsAppKind,
): Record<string, unknown> | null {
  const templateName = customerWhatsAppTemplateName(kind);
  if (!templateName || templateName === "hello_world") {
    return null;
  }
  const language = whatsappTemplateLanguage(
    templateName,
    kind === "shipped"
      ? process.env.WHATSAPP_SHIPPED_TEMPLATE_LANG || process.env.WHATSAPP_CUSTOMER_TEMPLATE_LANG
      : process.env.WHATSAPP_CUSTOMER_TEMPLATE_LANG,
  );
  const firstName = order.customer_name.split(" ")[0] || order.customer_name;
  const payable = payableLabel(order);
  const items = itemsSummary(order);
  const statusLine = customerWhatsAppStatusMessage(order, kind);
  const count = parseTemplateParamCount(
    process.env.WHATSAPP_CUSTOMER_TEMPLATE_PARAM_COUNT,
    templateName,
  );

  if (count === 3) {
    return whatsappBodyTemplate(templateName, language, [
      firstName,
      order.id.slice(0, 8).toUpperCase(),
      `${payable} · ${items}`,
    ]);
  }

  return whatsappBodyTemplate(templateName, language, [
    firstName,
    statusLine,
    items,
    `${payable} · ${order.city}, ${order.state}`,
  ]);
}

function customerWhatsAppText(order: StoredOrder, kind: OrderCustomerWhatsAppKind) {
  const firstName = order.customer_name.split(" ")[0] || order.customer_name;
  const payable = payableLabel(order);
  const statusLine = customerWhatsAppStatusMessage(order, kind);
  const lines = [
    `Hi ${firstName},`,
    "",
    statusLine,
    "",
    `Items: ${itemsSummary(order)}`,
    `Total: ${payable}`,
    `Delivery: ${order.delivery_label}`,
    "",
    "We'll message you when your pack ships.",
    "",
    `Questions? WhatsApp or email ${siteConfig.contactEmail}.`,
    siteConfig.url,
  ];
  return lines.join("\n");
}

/**
 * Customer order confirmation on WhatsApp (checkout mobile).
 * Only {{1}}–{{4}} are sent from here; greeting, labels, and footer are fixed in the Meta-approved template (see .env.example).
 */
export async function whatsappOrderConfirmationToCustomer(
  order: StoredOrder,
  kind: OrderCustomerWhatsAppKind,
): Promise<{ ok: boolean; messageId: string | null }> {
  const to = normalizeIndianWhatsAppNumber(order.mobile);
  if (!to) {
    console.error("WhatsApp customer confirmation skipped: invalid Indian mobile on order.");
    return { ok: false, messageId: null };
  }

  const templatePayload = customerWhatsAppTemplatePayload(order, kind);
  if (templatePayload) {
    const primary = await sendWhatsAppCloudMessage(to, templatePayload, "customer confirmation");
    if (primary.ok) return primary;
    console.warn("Customer WhatsApp template failed, trying hello_world.", primary.error);
    const hello = await sendWhatsAppCloudMessage(to, helloWorldTemplatePayload(), "customer hello_world");
    if (hello.ok) return hello;
  } else {
    console.warn(
      "WhatsApp customer template not configured (set WHATSAPP_CUSTOMER_TEMPLATE_NAME). Trying hello_world.",
    );
    const hello = await sendWhatsAppCloudMessage(to, helloWorldTemplatePayload(), "customer hello_world");
    if (hello.ok) return hello;
  }

  return sendWhatsAppCloudMessage(
    to,
    {
      type: "text",
      text: { preview_url: false, body: customerWhatsAppText(order, kind) },
    },
    "customer confirmation",
  );
}

export async function notifyOrderShipped(order: StoredOrder, trackingRef?: string) {
  const withTracking = trackingRef?.trim()
    ? { ...order, tracking_ref: trackingRef.trim() }
    : order;
  await emailOrderConfirmationToCustomer(withTracking, "shipped");
  return whatsappOrderConfirmationToCustomer(withTracking, "shipped");
}

export async function whatsappOrderAlert(order: StoredOrder): Promise<boolean> {
  const to = (process.env.WHATSAPP_ALERT_TO || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(
    /\D/g,
    "",
  );
  if (!to) {
    console.error("WhatsApp order alert skipped: missing WHATSAPP_ALERT_TO.");
    return false;
  }

  const customPayload = whatsappOwnerTemplatePayload(order);
  if (customPayload) {
    const custom = await sendWhatsAppCloudMessage(to, customPayload, "owner alert");
    if (custom.ok) return true;
    console.warn("Owner WhatsApp custom template failed, trying hello_world.");
  }

  const hello = await sendWhatsAppCloudMessage(to, helloWorldTemplatePayload(), "owner hello_world");
  if (hello.ok) return true;

  const fallback = await sendWhatsAppCloudMessage(
    to,
    {
      type: "text",
      text: { preview_url: false, body: orderAlertText(order) },
    },
    "owner alert text",
  );
  return fallback.ok;
}

/** Sends a template ping (diagnostics). Does not use real order data. */
export async function whatsappDiagnosticPing(
  toDigits: string,
  templateName?: string,
): Promise<WhatsAppSendResult> {
  const name = templateName?.trim() || "hello_world";
  if (name === "hello_world") {
    return sendWhatsAppCloudMessage(toDigits, helloWorldTemplatePayload(), "diagnostic");
  }
  const language = whatsappTemplateLanguage(name, process.env.WHATSAPP_CUSTOMER_TEMPLATE_LANG);
  const count = parseTemplateParamCount(process.env.WHATSAPP_CUSTOMER_TEMPLATE_PARAM_COUNT, name);
  const sample =
    count === 3
      ? ["Armaan", "TEST1234", "₹716 · Study Survivor x 4"]
      : ["Armaan", "COD test ping from MOODLYS.", "Study Survivor x 4", "₹716 · Rohtak, Haryana"];
  return sendWhatsAppCloudMessage(toDigits, whatsappBodyTemplate(name, language, sample), "diagnostic");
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
