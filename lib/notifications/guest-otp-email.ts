import { Resend } from "resend";
import { getResendFromAddress } from "@/lib/forms-notify";

function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "your checkout email";
  const shown = local.slice(0, 1);
  return `${shown}•••@${domain}`;
}

export async function sendGuestTrackingOtp(email: string, otp: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return { sent: false as const, masked: maskEmail(email) };

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: getResendFromAddress(),
    to: email,
    subject: "MOODLYS order tracking code",
    text: [
      "Use this code to view your MOODLYS order status.",
      "",
      `Code: ${otp}`,
      "",
      "It expires in 10 minutes. If you did not request this, you can ignore this email.",
    ].join("\n"),
  });
  if (error) {
    console.error("Guest OTP email failed:", error.message);
    return { sent: false as const, masked: maskEmail(email) };
  }
  return { sent: true as const, masked: maskEmail(email) };
}
