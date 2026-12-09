"use client";

import { useEffect, useMemo, useState } from "react";
import type { InputHTMLAttributes, Dispatch, SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { getProductById, products } from "@/lib/config/product";
import { calculateTotals } from "@/lib/cart";
import { isPaymentReady, RAZORPAY_CHECKOUT_SCRIPT } from "@/lib/config/payments";
import { indiaStates } from "@/lib/india-states";
import { formatInrFromPaise } from "@/lib/money";
import { normalizePinCode } from "@/lib/config/shipping";
import { findCoupon } from "@/lib/coupons";
import type { OrderSubmitResult, RazorpayCheckoutPayload } from "@/lib/orders";
import { siteConfig } from "@/lib/config/site";
import { CheckoutOrderSummary } from "@/components/checkout/CheckoutOrderSummary";
import {
  PaymentMethodPicker,
  type CheckoutPaymentMethod,
} from "@/components/checkout/PaymentMethodPicker";
import { trackBeginCheckout, trackPurchase } from "@/lib/analytics/client";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector(`script[src="${RAZORPAY_CHECKOUT_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = RAZORPAY_CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

async function startRazorpayPay(input: {
  payload: RazorpayCheckoutPayload;
  moodlysId: string;
  name: string;
  email: string;
  mobile: string;
}) {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error("Razorpay checkout could not be loaded.");
  }
  return new Promise<{ ok: boolean; paid: boolean; message: string }>((resolve, reject) => {
    let rzp: InstanceType<NonNullable<typeof window.Razorpay>>;
    try {
      rzp = new window.Razorpay!({
        key: input.payload.keyId,
        currency: input.payload.currency,
        name: siteConfig.name,
        description: "Study Survivor",
        order_id: input.payload.orderId,
        prefill: {
          name: input.name,
          email: input.email,
          contact: input.mobile.length === 10 ? `+91${input.mobile}` : input.mobile,
        },
        theme: { color: "#2b1712" },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const verify = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...response, moodlys_order_id: input.moodlysId }),
        });
        const data = (await verify.json()) as { ok: boolean; paid: boolean; message: string };
        resolve(data);
      },
        modal: {
          ondismiss: () => {
            resolve({
              ok: true,
              paid: false,
              message: "Payment window closed. The order is saved as pending payment, not paid.",
            });
          },
        },
      });
    } catch (error) {
      reject(error instanceof Error ? error : new Error("Razorpay checkout could not start."));
      return;
    }
    rzp.on("payment.failed", (response) => {
      resolve({
        ok: false,
        paid: false,
        message: response.error?.description || "Razorpay reported a failed payment. The order was not marked paid.",
      });
    });
    rzp.open();
  });
}

type FormState = {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
};

/** Client mirror of the server rule, so the field can confirm the code before submit. */
function couponPreview(input: {
  code: string;
  subtotalPaise: number;
}): { ok: boolean; amountOffPaise: number; message: string } {
  const coupon = findCoupon(input.code);
  if (!coupon) return { ok: false, amountOffPaise: 0, message: "That code is not valid." };
  if (input.subtotalPaise < coupon.minSubtotalPaise) {
    return {
      ok: false,
      amountOffPaise: 0,
      message: `Spend ₹${coupon.minSubtotalPaise / 100} or more to use ${coupon.code}.`,
    };
  }
  return {
    ok: true,
    amountOffPaise: Math.min(coupon.amountOffPaise, input.subtotalPaise),
    message: `${coupon.code} will be applied — ₹${coupon.amountOffPaise / 100} off. Confirmed at payment.`,
  };
}

const empty: FormState = {
  firstName: "",
  lastName: "",
  mobile: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pin: "",
};

export function CheckoutForm() {
  const { items, totals, hydrated, destinationPin, setDestinationPin, clear } = useCart();
  const [form, setForm] = useState<FormState>({ ...empty, pin: destinationPin });
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>(
    // Default to online payment only when it can actually work; otherwise COD.
    isPaymentReady() ? "razorpay" : "cod",
  );
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPaise: number } | null>(
    null,
  );
  const [couponMessage, setCouponMessage] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<OrderSubmitResult | null>(null);
  /** True while navigating to /thankyou, so the cleared cart does not flash an empty state. */
  const [redirecting, setRedirecting] = useState(false);
  const router = useRouter();

  /**
   * Send the shopper to the confirmation page.
   *
   * `replace` rather than `push` so the browser Back button does not return to a
   * checkout screen whose cart has already been emptied.
   */
  const goToThankYou = (input: {
    ref: string | null;
    id: string | null;
    totalPaise: number | null;
    paid: boolean;
  }) => {
    const ref = input.ref ?? (input.id ? input.id.slice(0, 8).toUpperCase() : null);
    const query = new URLSearchParams();
    if (ref) query.set("ref", ref);
    if (input.totalPaise != null) query.set("total", String(input.totalPaise));
    query.set("status", input.paid ? "paid" : "cod");
    setRedirecting(true);
    router.replace(`/thankyou?${query.toString()}`);
  };

  const fullName = `${form.firstName} ${form.lastName}`.trim();

  /**
   * Effective totals including any applied coupon.
   *
   * Recomputed locally so the summary and pay button update instantly. The
   * server independently re-derives the same numbers and is the source of truth
   * for the amount actually charged.
   */
  const effectiveTotals = useMemo(
    () =>
      calculateTotals(
        items,
        products,
        destinationPin,
        appliedCoupon
          ? { couponCode: appliedCoupon.code, discountPaise: appliedCoupon.discountPaise }
          : undefined,
      ),
    [items, destinationPin, appliedCoupon],
  );

  useEffect(() => {
    setForm((current) => (current.pin ? current : { ...current, pin: destinationPin }));
  }, [destinationPin]);

  useEffect(() => {
    if (isPaymentReady()) void loadRazorpayScript();
  }, []);

  const lines = items
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;
      return { product, quantity: item.quantity };
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));

  const [checkoutTracked, setCheckoutTracked] = useState(false);
  useEffect(() => {
    if (!hydrated || items.length === 0 || effectiveTotals.totalPaise == null || checkoutTracked) return;
    trackBeginCheckout({
      valuePaise: effectiveTotals.totalPaise,
      items: lines.map(({ product, quantity }) => ({
        itemId: product.sku,
        itemName: product.name,
        quantity,
        pricePaise: product.pricePaise,
      })),
    });
    setCheckoutTracked(true);
  }, [hydrated, items.length, effectiveTotals.totalPaise, checkoutTracked, lines]);

  if (!hydrated) return <p className="px-4 py-10 text-sm text-ink/50">Loading checkout…</p>;

  /**
   * After a successful order the cart is cleared, which would otherwise render
   * "Nothing to check out yet" for a moment before the route change lands.
   */
  if (redirecting) {
    return (
      <div className="py-10" role="status">
        <h1 className="font-display text-4xl text-cocoa">Order confirmed.</h1>
        <p className="mt-4 text-sm text-ink/70">Taking you to your confirmation…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-10">
        <h1 className="font-display text-4xl text-cocoa">Nothing to check out yet.</h1>
        <div className="mt-8">
          <ButtonLink href="/product/study-survivor">Return to shop</ButtonLink>
        </div>
      </div>
    );
  }

  const validate = () => {
    const next: string[] = [];
    if (fullName.length < 2) next.push("Enter your first and last name.");
    if (!/^[6-9]\d{9}$/.test(form.mobile)) next.push("Enter a valid 10-digit Indian mobile number.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.push("Enter a valid email.");
    if (form.address.trim().length < 8) next.push("Enter house number and street.");
    if (!form.city.trim()) next.push("Enter your city.");
    if (!form.state) next.push("Select your state.");
    if (!/^[1-9][0-9]{5}$/.test(form.pin)) next.push("Enter a valid delivery PIN code.");
    if (isPaymentReady() && effectiveTotals.totalPaise == null) {
      next.push("Add items to your cart before paying.");
    }
    setErrors(next);
    return next.length === 0;
  };

  const field = (key: keyof FormState, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm">
      <span className="text-ink/70">{label}</span>
      <input
        className="mt-2 h-11 w-full rounded-md border border-cocoa/15 bg-white px-3 text-cocoa shadow-sm outline-none transition-colors focus:border-gold focus:ring-1 focus:ring-gold/30"
        value={form[key]}
        onChange={(event) => {
          const value = key === "pin" ? normalizePinCode(event.target.value) : event.target.value;
          setForm((current) => ({ ...current, [key]: value }));
          if (key === "pin") setDestinationPin(value);
        }}
        {...props}
      />
    </label>
  );

  const payLabel =
    paymentMethod === "cod"
      ? effectiveTotals.totalPaise != null
        ? `Place order · ${formatInrFromPaise(effectiveTotals.totalPaise)} COD`
        : "Place order (COD)"
      : isPaymentReady() && effectiveTotals.totalPaise != null
        ? `Pay ${formatInrFromPaise(effectiveTotals.totalPaise)}`
        : isPaymentReady()
          ? "Pay now"
          : effectiveTotals.totalPaise != null
            ? `Place order · ${formatInrFromPaise(effectiveTotals.totalPaise)}`
            : "Place order";

  return (
    <div className="mx-auto grid max-w-6xl items-start lg:grid-cols-[minmax(0,1fr)_min(400px,42%)]">
      <form
        className="order-2 space-y-8 px-4 py-8 sm:px-6 lg:order-1 lg:max-w-xl lg:py-10 lg:pl-8 lg:pb-16"
        onSubmit={async (event) => {
          event.preventDefault();
          if (submitting) return;
          if (!validate()) return;
          setSubmitting(true);
          setResult(null);
          try {
            const response = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: fullName,
                mobile: form.mobile,
                email: form.email,
                address: form.address,
                city: form.city,
                state: form.state,
                pin: form.pin,
                marketingOptIn,
                paymentMethod,
                couponCode: appliedCoupon?.code ?? "",
                items: items.map((item) => ({
                  productId: item.productId,
                  quantity: item.quantity,
                })),
              }),
            });
            const raw = await response.text();
            let data: OrderSubmitResult;
            try {
              data = JSON.parse(raw) as OrderSubmitResult;
            } catch {
              setResult({
                ok: false,
                stored: false,
                emailed: false,
                whatsapped: false,
                sheeted: false,
                paid: false,
                razorpay: null,
                id: null,
                ref: null,
                message:
                  response.status >= 500
                    ? "The server took too long or returned an error. Try again in a moment."
                    : "The enquiry could not be sent. Check your connection and try again.",
                errors: [`Unexpected response (${response.status}).`],
              });
              return;
            }
            setResult(data);
            if (data.ok && paymentMethod === "cod" && data.stored) {
              const totalPaise = effectiveTotals.totalPaise;
              if (totalPaise != null) {
                trackPurchase({
                  orderId: data.ref || data.id || "cod",
                  valuePaise: totalPaise,
                  items: lines.map(({ product, quantity }) => ({
                    itemId: product.sku,
                    itemName: product.name,
                    quantity,
                    pricePaise: product.pricePaise,
                  })),
                });
              }
              // Capture the amount before clearing the cart.
              goToThankYou({
                ref: data.ref,
                id: data.id,
                totalPaise,
                paid: false,
              });
              clear();
              return;
            }
            if (data.ok && data.razorpay && data.id) {
              try {
                const payment = await startRazorpayPay({
                  payload: data.razorpay,
                  moodlysId: data.id,
                  name: fullName,
                  email: form.email,
                  mobile: form.mobile,
                });
                setResult({
                  ...data,
                  paid: payment.paid,
                  message: payment.message,
                });
                if (payment.paid) {
                  const totalPaise = effectiveTotals.totalPaise;
                  if (totalPaise != null) {
                    trackPurchase({
                      orderId: data.ref || data.id,
                      valuePaise: totalPaise,
                      items: lines.map(({ product, quantity }) => ({
                        itemId: product.sku,
                        itemName: product.name,
                        quantity,
                        pricePaise: product.pricePaise,
                      })),
                    });
                  }
                  goToThankYou({
                    ref: data.ref,
                    id: data.id,
                    totalPaise,
                    paid: true,
                  });
                  clear();
                }
              } catch (paymentError) {
                setResult({
                  ...data,
                  paid: false,
                  message:
                    paymentError instanceof Error
                      ? `${paymentError.message} Your order is saved${data.ref || data.id ? ` (ref ${data.ref ?? data.id?.slice(0, 8)})` : ""}. Try pay again from email or contact us.`
                      : "Razorpay could not open. Your order is saved but not paid.",
                });
              }
              return;
            }
            if (data.ok && isPaymentReady() && !data.razorpay) {
              setResult({
                ...data,
                message:
                  "Your details were saved, but Razorpay could not be started. Check Razorpay keys on the server and try again.",
              });
              return;
            }
          } catch {
            setResult({
              ok: false,
              stored: false,
              emailed: false,
              whatsapped: false,
              sheeted: false,
              paid: false,
              razorpay: null,
              id: null,
              ref: null,
              message: "The enquiry could not be sent. Check your connection and try again.",
              errors: ["Network error."],
            });
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl text-cocoa">Contact</h2>
            <a href="/login?next=/checkout" className="text-sm text-gold underline underline-offset-4">
              Sign in
            </a>
          </div>
          {field("email", "Email", { type: "email", autoComplete: "email" })}
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink/70">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(event) => setMarketingOptIn(event.target.checked)}
              className="h-4 w-4 rounded border-cocoa/20 accent-cocoa"
            />
            Email me with news and offers
          </label>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl text-cocoa">Billing address</h2>
          <CheckoutCountryField />
          <CheckoutBillingFields field={field} form={form} setForm={setForm} indiaStates={indiaStates} />
        </section>

        <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} />

        <section className="space-y-3">
          <h2 className="font-display text-xl text-cocoa">Discount code</h2>
          <div className="flex gap-2">
            <input
              className="h-11 w-full rounded-md border border-cocoa/15 bg-white px-3 uppercase tracking-wide text-cocoa shadow-sm outline-none transition-colors placeholder:normal-case placeholder:tracking-normal focus:border-gold focus:ring-1 focus:ring-gold/30"
              placeholder="Enter code"
              value={couponInput}
              onChange={(event) => {
                setCouponInput(event.target.value.toUpperCase());
                setCouponMessage("");
              }}
              aria-label="Discount code"
            />
            <Button
              type="button"
              variant="secondary"
              className="shrink-0 px-5"
              onClick={() => {
                const preview = couponPreview({
                  code: couponInput,
                  subtotalPaise: totals.subtotalPaise,
                });
                setCouponMessage(preview.message);
                setAppliedCoupon(
                  preview.ok
                    ? { code: couponInput.trim().toUpperCase(), discountPaise: preview.amountOffPaise }
                    : null,
                );
              }}
            >
              Apply
            </Button>
          </div>
          {appliedCoupon ? (
            <p className="text-sm text-cocoa" role="status">
              <span className="font-medium">{appliedCoupon.code}</span> applied — save{" "}
              {formatInrFromPaise(appliedCoupon.discountPaise)}.{" "}
              <button
                type="button"
                className="text-gold underline underline-offset-4"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponInput("");
                  setCouponMessage("");
                }}
              >
                Remove
              </button>
            </p>
          ) : couponMessage ? (
            <p className="text-sm text-ink/60" role="status">
              {couponMessage}
            </p>
          ) : (
            <p className="text-xs text-ink/50">
              First order? Try FIRSTMOOD for ₹25 off orders of ₹358 or more.
            </p>
          )}
        </section>

        {errors.length > 0 ? (
          <ul className="list-disc space-y-1 rounded-md border border-red-200 bg-red-50 px-4 py-3 pl-8 text-sm text-red-800">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : null}

        {result ? (
          <p
            className="rounded-md border border-cocoa/15 bg-beige/40 px-4 py-3 text-sm leading-7 text-cocoa"
            role="status"
          >
            {result.message}
            {result.ref || result.id
              ? ` Reference ${result.ref ?? result.id?.slice(0, 8)}.`
              : ""}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="gold"
          className="btn-luxury min-h-12 w-full rounded-md text-base"
          disabled={submitting}
        >
          {submitting ? (isPaymentReady() ? "Opening payment…" : "Saving enquiry…") : payLabel}
        </Button>

        <p className="text-center text-xs leading-6 text-ink/50">
          By paying, you agree to our{" "}
          <a href="/terms" className="underline underline-offset-2 hover:text-gold">
            terms
          </a>{" "}
          and{" "}
          <a href="/privacy" className="underline underline-offset-2 hover:text-gold">
            privacy policy
          </a>
          .
        </p>
      </form>

      <div className="order-1 lg:sticky lg:top-16 lg:z-10 lg:order-2 lg:max-h-[calc(100vh-4rem)] lg:self-start">
        <CheckoutOrderSummary totals={effectiveTotals} />
      </div>
    </div>
  );
}

function CheckoutCountryField() {
  return (
    <label className="block text-sm">
      <span className="text-ink/70">Country / Region</span>
      <select
        disabled
        className="mt-2 h-11 w-full cursor-not-allowed rounded-md border border-cocoa/15 bg-beige/30 px-3 text-cocoa"
        value="India"
      >
        <option value="India">India</option>
      </select>
    </label>
  );
}

function CheckoutBillingFields({
  field,
  form,
  setForm,
  indiaStates,
}: {
  field: (
    key: keyof FormState,
    label: string,
    props?: InputHTMLAttributes<HTMLInputElement>,
  ) => import("react").ReactNode;
  form: FormState;
  setForm: Dispatch<SetStateAction<FormState>>;
  indiaStates: readonly string[];
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("firstName", "First name", { autoComplete: "given-name" })}
        {field("lastName", "Last name", { autoComplete: "family-name" })}
      </div>
      {field("address", "Address", { autoComplete: "street-address" })}
      <p className="-mt-2 text-xs text-ink/50">House number, street, building</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("city", "City", { autoComplete: "address-level2" })}
        <label className="block text-sm">
          <span className="text-ink/70">State</span>
          <select
            className="mt-2 h-11 w-full rounded-md border border-cocoa/15 bg-white px-3 text-cocoa shadow-sm outline-none focus:border-gold focus:ring-1 focus:ring-gold/30"
            value={form.state}
            onChange={(event) => setForm((current) => ({ ...current, state: event.target.value }))}
          >
            <option value="">Select state</option>
            {indiaStates.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </label>
      </div>
      {field("pin", "PIN code", { inputMode: "numeric", autoComplete: "postal-code" })}
      {field("mobile", "Phone", { inputMode: "tel", autoComplete: "tel" })}
    </>
  );
}
