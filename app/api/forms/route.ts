import { NextResponse } from "next/server";

type Payload = Record<string, unknown>;

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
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

  const webhook = process.env.FORM_WEBHOOK_URL;
  if (!webhook) {
    return NextResponse.json({
      ok: true,
      delivered: false,
      message:
        "The form is valid, but no delivery backend is configured yet. Add FORM_WEBHOOK_URL to send enquiries. This message was not emailed or stored.",
    });
  }

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.FORM_WEBHOOK_SECRET
          ? { Authorization: `Bearer ${process.env.FORM_WEBHOOK_SECRET}` }
          : {}),
      },
      body: JSON.stringify({ ...body, receivedAt: new Date().toISOString() }),
    });
    if (!response.ok) {
      return NextResponse.json({
        ok: true,
        delivered: false,
        message: "The webhook did not accept the enquiry. Nothing has been marked as delivered.",
      });
    }
    return NextResponse.json({
      ok: true,
      delivered: true,
      message: "Enquiry delivered to the configured webhook.",
    });
  } catch {
    return NextResponse.json({
      ok: true,
      delivered: false,
      message: "The webhook could not be reached. The enquiry was not delivered.",
    });
  }
}
