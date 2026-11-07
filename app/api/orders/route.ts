import { after, NextResponse } from "next/server";
import crypto from "crypto";
import { calculateTotals, clampQuantity, type CartItem } from "@/lib/cart";
import { products } from "@/lib/config/product";
import { isRazorpayServerReady, paymentConfig } from "@/lib/config/payments";
import { normalizePinCode } from "@/lib/config/shipping";
import { indiaStates } from "@/lib/india-states";
import { createAdminClient, isOrdersDatabaseConfigured } from "@/lib/supabase/admin";
import { createClient as createAuthClient } from "@/lib/supabase/server";
import { appendOrderSheet, emailOrderAlert, whatsappOrderAlert } from "@/lib/orders-notify";
import { getRazorpay, razorpayPublicKey } from "@/lib/razorpay";
import {
  clientIpFromRequest,
  consumeIdempotency,
  consumeRateLimit,
} from "@/lib/security/order-rate-limit";
import type {
  CheckoutEnquiryInput,
  OrderLine,
  OrderSubmitResult,
  RazorpayCheckoutPayload,
  StoredOrder,
} from "@/lib/orders";

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function parseItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const row = entry as Record<string, unknown>;
      const productId = asString(row.productId);
      const quantity = clampQuantity(Number(row.quantity));
      if (!productId || !products.some((product) => product.id === productId)) return null;
      return { productId, quantity };
    })
    .filter((item): item is CartItem => Boolean(item));
}

function validate(input: CheckoutEnquiryInput) {
  const errors: string[] = [];
  if (input.name.length < 2) errors.push("Enter your name.");
  if (!/^[6-9]\d{9}$/.test(input.mobile)) errors.push("Enter a valid 10-digit Indian mobile number.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.push("Enter a valid email.");
  if (input.address.length < 8) errors.push("Enter house number and street.");
  if (!input.city) errors.push("Enter your city.");
  if (!indiaStates.includes(input.state as (typeof indiaStates)[number])) {
    errors.push("Select your state.");
  }
  if (!/^[1-9][0-9]{5}$/.test(input.pin)) errors.push("Enter a valid PIN code.");
  if (input.items.length === 0) errors.push("Your cart is empty.");
  return errors;
}

export async function POST(request: Request) {
  try {
    return await handleOrderPost(request);
  } catch (error) {
    console.error("POST /api/orders failed:", error);
    return NextResponse.json(
      {
        ok: false,
        stored: false,
        emailed: false,
        whatsapped: false,
        sheeted: false,
        paid: false,
        razorpay: null,
        id: null,
        message: "Something went wrong while saving your enquiry. Please try again.",
        errors: ["Server error."],
      } satisfies OrderSubmitResult,
      { status: 500 },
    );
  }
}

function failTooMany() {
  return NextResponse.json(
    {
      ok: false,
      stored: false,
      emailed: false,
      whatsapped: false,
      sheeted: false,
      paid: false,
      razorpay: null,
      id: null,
      message: "Please wait a moment and try again.",
      errors: ["Too many requests."],
    } satisfies OrderSubmitResult,
    { status: 429 },
  );
}

async function handleOrderPost(request: Request) {
  const ip = clientIpFromRequest(request);
  const rate = await consumeRateLimit(`orders:${ip}`, 10, 60 * 60 * 1000);
  if (!rate.ok) return failTooMany();

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 40_000) {
      return NextResponse.json(
        {
          ok: false,
          stored: false,
          emailed: false,
          whatsapped: false,
          sheeted: false,
          paid: false,
          razorpay: null,
          id: null,
          message: "The enquiry could not be read.",
          errors: ["Invalid request body."],
        } satisfies OrderSubmitResult,
        { status: 400 },
      );
    }
    body = JSON.parse(raw) as Record<string, unknown>;
    delete body.user_id;
    delete body.userId;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        stored: false,
        emailed: false,
        whatsapped: false,
        sheeted: false,
        paid: false,
        razorpay: null,
        id: null,
        message: "The enquiry could not be read.",
        errors: ["Invalid request body."],
      } satisfies OrderSubmitResult,
      { status: 400 },
    );
  }

  if (asString(body.website) || asString(body.companyUrl)) {
    return NextResponse.json({
      ok: true,
      stored: false,
      emailed: false,
      whatsapped: false,
      sheeted: false,
      paid: false,
      razorpay: null,
      id: null,
      message: "Thank you.",
    } satisfies OrderSubmitResult);
  }

  const openedAt = Number(body.formOpenedAt);
  if (Number.isFinite(openedAt) && Date.now() - openedAt < 1500) {
    return failTooMany();
  }

  const pin = normalizePinCode(asString(body.pin));
  const items = parseItems(body.items);
  const input: CheckoutEnquiryInput = {
    name: asString(body.name),
    mobile: asString(body.mobile).replace(/\D/g, "").slice(-10),
    email: asString(body.email).toLowerCase(),
    address: asString(body.address),
    city: asString(body.city),
    state: asString(body.state),
    pin,
    items,
  };

  const errors = validate(input);
  if (errors.length) {
    return NextResponse.json(
      {
        ok: false,
        stored: false,
        emailed: false,
        whatsapped: false,
        sheeted: false,
        paid: false,
        razorpay: null,
        id: null,
        message: "Please correct the highlighted fields.",
        errors,
      } satisfies OrderSubmitResult,
      { status: 400 },
    );
  }

  let userId: string | null = null;
  try {
    const authClient = await createAuthClient();
    if (authClient) {
      const {
        data: { user },
      } = await authClient.auth.getUser();
      userId = user?.id ?? null;
    }
  } catch (error) {
    console.error("Order auth lookup failed:", error);
  }

  const idempotencySeed =
    request.headers.get("x-moodlys-idempotency")?.trim() ||
    crypto
      .createHash("sha256")
      .update(`${input.email}|${input.mobile}|${JSON.stringify(input.items)}|${input.pin}`)
      .digest("hex");
  if (!(await consumeIdempotency(`order:${ip}:${idempotencySeed}`))) {
    return failTooMany();
  }

  const totals = calculateTotals(input.items, products, input.pin);
  const lines: OrderLine[] = input.items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) return [];
    return [
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        quantity: item.quantity,
        mrpPaise: product.mrpPaise,
      },
    ];
  });

  if (!isOrdersDatabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      stored: false,
      emailed: false,
      whatsapped: false,
      sheeted: false,
      paid: false,
      razorpay: null,
      id: null,
      message:
        "The enquiry is valid, but the orders database is not connected yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. Nothing was saved or emailed.",
    } satisfies OrderSubmitResult);
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({
      ok: true,
      stored: false,
      emailed: false,
      whatsapped: false,
      sheeted: false,
      paid: false,
      razorpay: null,
      id: null,
      message: "The database client could not be created. The enquiry was not saved.",
    } satisfies OrderSubmitResult);
  }

  const canCharge =
    isRazorpayServerReady() && totals.totalPaise != null && totals.totalPaise > 0;

  const { data, error } = await supabase
    .from("orders")
    .insert({
      status: canCharge ? "pending_payment" : "enquiry",
      source: userId ? "checkout" : "guest_checkout",
      user_id: userId,
      customer_name: input.name,
      mobile: input.mobile,
      email: input.email,
      address: input.address,
      city: input.city,
      state: input.state,
      pin: input.pin,
      items: lines,
      bundles: totals.bundles,
      subtotal_paise: totals.subtotalPaise,
      savings_paise: totals.savingsPaise,
      delivery_paise: totals.deliveryPaise,
      total_paise: totals.totalPaise,
      delivery_label: totals.deliveryLabel,
      free_delivery_applied: totals.freeDeliveryApplied,
      payment_provider: canCharge ? "razorpay" : paymentConfig.provider,
    })
    .select(
      "id, status, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at",
    )
    .single();

  if (error || !data) {
    return NextResponse.json({
      ok: true,
      stored: false,
      emailed: false,
      whatsapped: false,
      sheeted: false,
      paid: false,
      razorpay: null,
      id: null,
      message: "The database did not accept the enquiry. Nothing has been marked as saved.",
    } satisfies OrderSubmitResult);
  }

  const order = data as StoredOrder;
  let razorpay: RazorpayCheckoutPayload | null = null;
  if (canCharge && totals.totalPaise) {
    const razorpayClient = getRazorpay();
    const keyId = razorpayPublicKey();
    if (razorpayClient && keyId) {
      try {
        const rzpOrder = await razorpayClient.orders.create({
          amount: totals.totalPaise,
          currency: "INR",
          receipt: order.id.replace(/-/g, "").slice(0, 40),
          notes: { moodlys_order_id: order.id },
        });
        await supabase.from("orders").update({ razorpay_order_id: rzpOrder.id }).eq("id", order.id);
        razorpay = {
          keyId,
          orderId: rzpOrder.id,
          amount: totals.totalPaise,
          currency: "INR",
        };
      } catch (error) {
        console.error("Razorpay order create failed:", error);
      }
    }
  }

  after(async () => {
    try {
      await emailOrderAlert(order);
    } catch (error) {
      console.error("Order email alert failed:", error);
    }
    try {
      await whatsappOrderAlert(order);
    } catch (error) {
      console.error("Order WhatsApp alert failed:", error);
    }
    try {
      await appendOrderSheet(order);
    } catch (error) {
      console.error("Order sheet webhook failed:", error);
    }
  });

  const parts = [
    razorpay
      ? "Enquiry saved. Complete Razorpay checkout to pay. This is not marked paid until Razorpay confirms."
      : "Enquiry saved in the orders database. This is not a paid order.",
  ];
  if (!razorpay && isRazorpayServerReady() && totals.totalPaise == null) {
    parts.push("Payment was not started because delivery is not quoted yet. Enter a valid PIN.");
  }
  parts.push("The team is being notified in the background.");

  return NextResponse.json({
    ok: true,
    stored: true,
    emailed: false,
    whatsapped: false,
    sheeted: false,
    paid: false,
    razorpay,
    id: order.id,
    message: parts.join(" "),
  } satisfies OrderSubmitResult);
}
