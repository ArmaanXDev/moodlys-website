import { Resend } from "resend";
import { siteConfig } from "@/lib/config/site";

function formatEnquiryBody(type: string, fields: Record<string, string>) {
  const lines = [`Type: ${type}`, ""];
  for (const [key, value] of Object.entries(fields)) {
    if (key === "type" || !value.trim()) continue;
    lines.push(`${key}: ${value.trim()}`);
  }
  return lines.join("\n");
}

/** Resend-approved sender until your domain is verified in Resend. */
export function getResendFromAddress() {
  return process.env.ORDER_ALERT_FROM?.trim() || "MOODLYS <onboarding@resend.dev>";
}

export type EmailFormResult =
  | { sent: true; messageId: string }
  | { sent: false; reason: "not_configured" | "provider_error"; detail?: string };

export async function emailFormEnquiry(
  type: "wholesale" | "contact",
  fields: Record<string, string>,
): Promise<EmailFormResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ORDER_ALERT_EMAIL?.trim() || siteConfig.contactEmail;
  if (!apiKey || !to) {
    return { sent: false, reason: "not_configured" };
  }

  const subject =
    type === "wholesale"
      ? `MOODLYS wholesale enquiry — ${fields.businessName || fields.contactName || "New"}`
      : `MOODLYS contact — ${fields.name || "New message"}`;

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: getResendFromAddress(),
    to: [to],
    replyTo: fields.email?.trim() || undefined,
    subject,
    text: formatEnquiryBody(type, fields),
  });

  if (error || !data?.id) {
    console.error("Resend form enquiry failed:", error?.message ?? "no message id");
    return {
      sent: false,
      reason: "provider_error",
      detail: error?.message,
    };
  }

  return { sent: true, messageId: data.id };
}
