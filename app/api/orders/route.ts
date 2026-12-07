import { NextResponse } from "next/server";
import { calculateTotals, clampQuantity, type CartItem } from "@/lib/cart";
import { evaluateCoupon } from "@/lib/coupons";
import { products } from "@/lib/config/product";
import { isRazorpayServerReady, paymentConfig } from "@/lib/config/payments";
import { normalizePinCode } from "@/lib/config/shipping";
import { indiaStates } from "@/lib/india-states";
import { createAdminClient, isOrdersDatabaseConfigured } from "@/lib/supabase/admin";
import { createClient as createAuthClient } from "@/lib/supabase/server";
import { deferServerTask } from "@/lib/defer-server-task";
import { runOrderNotifications } from "@/lib/orders/run-notifications";
import { razorpayPublicKey } from "@/lib/razorpay";
import { createRazorpayGatewayOrder, RAZORPAY_MIN_AMOUNT_PAISE } from "@/lib/razorpay/create-gateway-order";
import type {
  CheckoutEnquiryInput,
  OrderLine,
  OrderSubmitResult,
  RazorpayCheckoutPayload,
  StoredOrder,
} from "@/lib/orders";
import { sendMetaCapiPurchase } from "@/lib/analytics/capi";
import { getOrderReference } from "@/lib/orders/reference";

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
        ref: null,
        message: "Something went wrong while saving your enquiry. Please try again.",
        errors: ["Server error."],
      } satisfies OrderSubmitResult,
      { status: 500 },
    );
  }
}

async function handleOrderPost(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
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
        ref: null,
        message: "The enquiry could not be read.",
        errors: ["Invalid request body."],
      } satisfies OrderSubmitResult,
      { status: 400 },
    );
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
        ref: null,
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

  const baseTotals = calculateTotals(input.items, products, input.pin);
  let totals = baseTotals;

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
      ref: null,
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
      ref: null,
      message: "The database client could not be created. The enquiry was not saved.",
    } satisfies OrderSubmitResult);
  }

  /**
   * Coupon validation — server-side and authoritative.
   *
   * FIRSTMOOD is first-order-only, so eligibility depends on whether this email
   * or mobile has ordered before. That lookup needs the admin client, which is
   * why pricing is finalised here rather than earlier. `hasPriorOrder` fails
   * closed: if the check errors we treat the customer as ineligible rather than
   * risk handing out unlimited discounts.
   */
  const requestedCoupon = asString(body.couponCode).toUpperCase();
  if (requestedCoupon) {
    let hasPriorOrder = true;
    try {
      const { data: prior } = await supabase
        .from("orders")
        .select("id")
        .or(`email.eq.${input.email},mobile.eq.${input.mobile}`)
        .not("status", "eq", "failed")
        .limit(1);
      hasPriorOrder = Boolean(prior && prior.length > 0);
    } catch (error) {
      console.error("Coupon history lookup failed:", error);
      hasPriorOrder = true;
    }

    const check = evaluateCoupon({
      code: requestedCoupon,
      // Discounts apply to the product subtotal, never to delivery.
      subtotalPaise: baseTotals.subtotalPaise,
      hasPriorOrder,
    });

    if (check.ok) {
      totals = calculateTotals(input.items, products, input.pin, {
        couponCode: check.coupon!.code,
        discountPaise: check.amountOffPaise,
      });
    }
  }

  const paymentMethod = body.paymentMethod === "cod" ? "cod" : "razorpay";
  const canCharge =
    paymentMethod !== "cod" &&
    isRazorpayServerReady() &&
    totals.totalPaise != null &&
    totals.totalPaise > 0;

  const orderRow = {
    status: paymentMethod === "cod" ? "pending_payment" : canCharge ? "pending_payment" : "enquiry",
    source: "checkout",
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
    payment_provider: paymentMethod === "cod" ? "cod" : canCharge ? "razorpay" : paymentConfig.provider,
  };

  const orderSelect =
    "id, order_ref, status, payment_provider, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at";

  let insert = await supabase
    .from("orders")
    .insert({
      ...orderRow,
      coupon_code: totals.couponCode,
      discount_paise: totals.discountPaise,
    })
    .select(orderSelect)
    .single();

  /**
   * Migration 008 adds coupon_code / discount_paise. If it has not been applied
   * yet, retry without those columns so a deploy never blocks checkout — the
   * discount is still honoured because total_paise already reflects it.
   */
  if (insert.error && /coupon_code|discount_paise/i.test(insert.error.message)) {
    console.warn("Orders table missing coupon columns — run migration 008_coupons.sql.");
    insert = await supabase.from("orders").insert(orderRow).select(orderSelect).single();
  }

  const { data, error } = insert;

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
      ref: null,
      message: "The database did not accept the enquiry. Nothing has been marked as saved.",
    } satisfies OrderSubmitResult);
  }

  const order = data as StoredOrder;
  let razorpay: RazorpayCheckoutPayload | null = null;
  if (canCharge && totals.totalPaise && totals.totalPaise >= RAZORPAY_MIN_AMOUNT_PAISE) {
    const created = await createRazorpayGatewayOrder({
      amount: totals.totalPaise,
      currency: "INR",
      receipt: (getOrderReference(order) || order.id.replace(/-/g, "")).slice(0, 40),
      notes: { moodlys_order_id: order.id },
    });
    if (created.ok) {
      await supabase.from("orders").update({ razorpay_order_id: created.order_id }).eq("id", order.id);
      razorpay = {
        keyId: created.key_id || razorpayPublicKey(),
        orderId: created.order_id,
        amount: totals.totalPaise,
        currency: "INR",
      };
    } else {
      console.error("Razorpay order create failed:", created.message);
    }
  }

  const customerEmailKind =
    paymentMethod === "cod" ? ("placed_cod" as const) : ("placed_razorpay" as const);

  deferServerTask(() => runOrderNotifications(order, customerEmailKind));

  if (paymentMethod === "cod" && totals.totalPaise != null) {
    deferServerTask(async () => {
      await sendMetaCapiPurchase({
        orderId: getOrderReference(order),
        valuePaise: totals.totalPaise!,
        email: order.email,
        phone: order.mobile,
        eventId: getOrderReference(order),
        contentIds: lines.map(
          (line) => products.find((entry) => entry.id === line.productId)?.sku ?? line.productId,
        ),
      });
    });
  }

  const parts =
    paymentMethod === "cod"
      ? [
          "Order placed with Cash on Delivery. Pay when your package arrives — we'll confirm by email or WhatsApp.",
        ]
      : [
          razorpay
            ? "Complete Razorpay checkout to pay. This is not marked paid until Razorpay confirms."
            : "Enquiry saved in the orders database. This is not a paid order.",
        ];
  if (paymentMethod !== "cod" && !razorpay && isRazorpayServerReady() && totals.totalPaise == null) {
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
    ref: getOrderReference(order),
    message: parts.join(" "),
  } satisfies OrderSubmitResult);
}
