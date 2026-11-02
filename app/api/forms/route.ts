import { NextResponse } from "next/server";
import { emailFormEnquiry } from "@/lib/forms-notify";
import { markFormEnquiryEmailed, saveFormEnquiry } from "@/lib/form-enquiries-store";
import { siteConfig } from "@/lib/config/site";

type Payload = Record<string, unknown>;

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function fieldsFromBody(body: Payload): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(body)) {
    if (typeof value === "string") out[key] = value.trim();
  }
  return out;
}

export async function POST(request: Request) {
  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        delivered: false,
        message: "The form could not be read.",
        errors: ["Invalid request body."],
      },
      { status: 400 },
    );
  }

  const type = asString(body.type);
  const fields = fieldsFromBody(body);
  const errors: string[] = [];

  if (type === "wholesale") {
    if (asString(body.businessName).length < 2) errors.push("Enter the business name.");
    if (asString(body.contactName).length < 2) errors.push("Enter the contact person's name.");
    if (!/^[6-9]\d{9}$/.test(asString(body.phone))) errors.push("Enter a valid 10-digit phone number.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(asString(body.email))) errors.push("Enter a valid email.");
    if (!asString(body.city) || !asString(body.state)) errors.push("Enter city and state.");
    if (!asString(body.businessType)) errors.push("Select a business type.");
    if (!asString(body.quantity)) errors.push("Share an estimated quantity.");
  } else if (type === "contact") {
    if (asString(body.name).length < 2) errors.push("Enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(asString(body.email))) errors.push("Enter a valid email.");
    if (asString(body.message).length < 8) errors.push("Enter a short message.");
  } else {
    errors.push("Unknown form type.");
  }

  if (errors.length) {
    return NextResponse.json(
      { ok: false, delivered: false, message: "Please correct the highlighted fields.", errors },
      { status: 400 },
    );
  }

  const stored =
    type === "wholesale" || type === "contact"
      ? await saveFormEnquiry(type, fields)
      : { saved: false as const };

  const webhook = process.env.FORM_WEBHOOK_URL?.trim();
  if (webhook) {
    try {
      const response = await fetch(webhook, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.FORM_WEBHOOK_SECRET
            ? { Authorization: `Bearer ${process.env.FORM_WEBHOOK_SECRET}` }
            : {}),
        },
        body: JSON.stringify({ ...fields, receivedAt: new Date().toISOString() }),
      });
      if (response.ok) {
        return NextResponse.json({
          ok: true,
          delivered: true,
          message: stored.saved
            ? "Thank you — we saved your enquiry and notified our team. We'll reply to the email you provided."
            : "Thank you — we received your enquiry and will reply soon.",
        });
      }
    } catch {
      /* fall through */
    }
  }

  let emailSent = false;
  if (type === "wholesale" || type === "contact") {
    const email = await emailFormEnquiry(type, fields);
    if (email.sent) {
      emailSent = true;
      if (stored.id) {
        await markFormEnquiryEmailed(stored.id, email.messageId);
      }
    } else if (email.reason === "provider_error") {
      console.error("Form email not sent:", email.detail);
    }
  }

  if (stored.saved) {
    return NextResponse.json({
      ok: true,
      delivered: true,
      message: emailSent
        ? "Thank you — we received your enquiry. Our team has been notified and we'll reply to the email you provided."
        : "Thank you — we received your enquiry. We'll reply to the email you provided within a few business days.",
    });
  }

  if (emailSent) {
    return NextResponse.json({
      ok: true,
      delivered: true,
      message: `Thank you — our team has been notified. We'll reply to the email you provided.`,
    });
  }

  return NextResponse.json({
    ok: true,
    delivered: false,
    message: `We couldn't save or email this enquiry automatically. Please write to ${siteConfig.contactEmail} or message us on WhatsApp.`,
  });
}
