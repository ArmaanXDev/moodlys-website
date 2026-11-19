import { NextResponse } from "next/server";
import { createRazorpayGatewayOrder } from "@/lib/razorpay/create-gateway-order";

/** Standard Checkout: create a Razorpay order (amount in paise). */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  const amount =
    typeof body.amount === "number" ? body.amount : Number(typeof body.amount === "string" ? body.amount : NaN);
  const currency = typeof body.currency === "string" ? body.currency : undefined;
  const receipt = typeof body.receipt === "string" ? body.receipt : undefined;

  const result = await createRazorpayGatewayOrder({ amount, currency, receipt });

  if (!result.ok) {
    return NextResponse.json({ ok: false, message: result.message }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    order_id: result.order_id,
    amount: result.amount,
    currency: result.currency,
    key_id: result.key_id,
  });
}