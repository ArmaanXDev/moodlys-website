import { Resend } from "resend";
import { getResendFromAddress } from "@/lib/forms-notify";

export type ResendSendResult =
  | { ok: true; messageId: string }
  | { ok: false; reason: "not_configured" | "sandbox_from" | "provider_error"; detail?: string };

/** Resend sandbox sender only reliably delivers to your Resend account email — not shoppers. */
export function resendFromBlocksExternalRecipients() {
  const from = getResendFromAddress().toLowerCase();
  return from.includes("@resend.dev") || from.includes("onboarding@resend");
}

export async function sendResendText(input: {
  to: string | string[];
  subject: string;
  text: string;
  replyTo?: string;
  /** Log context when Resend rejects the send */
  logLabel: string;
}): Promise<ResendSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error(`[Resend] ${input.logLabel} skipped: RESEND_API_KEY not set.`);
    return { ok: false, reason: "not_configured" };
  }

  const recipients = (Array.isArray(input.to) ? input.to : [input.to])
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!recipients.length) {
    return { ok: false, reason: "not_configured", detail: "empty recipient" };
  }

  if (resendFromBlocksExternalRecipients()) {
    console.error(
      `[Resend] ${input.logLabel}: ORDER_ALERT_FROM uses Resend sandbox (onboarding@resend.dev). ` +
        "Verify moodlys.com in Resend and set ORDER_ALERT_FROM=MOODLYS <hello@moodlys.com> on Vercel.",
    );
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: getResendFromAddress(),
    to: recipients,
    replyTo: input.replyTo,
    subject: input.subject,
    text: input.text,
  });

  if (error || !data?.id) {
    const detail = error?.message ?? "no message id";
    console.error(`[Resend] ${input.logLabel} failed:`, detail, { to: recipients });
    if (resendFromBlocksExternalRecipients()) {
      return {
        ok: false,
        reason: "sandbox_from",
        detail:
          "Sender is Resend sandbox. Verify moodlys.com and use hello@moodlys.com as ORDER_ALERT_FROM so customers receive mail.",
      };
    }
    return { ok: false, reason: "provider_error", detail };
  }

  return { ok: true, messageId: data.id };
}