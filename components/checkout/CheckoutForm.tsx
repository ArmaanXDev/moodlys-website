"use client";

import { useEffect, useMemo, useState, type InputHTMLAttributes } from "react";
import Image from "next/image";
import { useCart } from "@/components/cart/CartProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { getProductById } from "@/lib/config/product";
import { isPaymentReady, RAZORPAY_CHECKOUT_SCRIPT } from "@/lib/config/payments";
import { isWhatsAppConfigured, whatsappLink } from "@/lib/config/site";
import { indiaStates } from "@/lib/india-states";
import { formatInrFromPaise } from "@/lib/money";
import { normalizePinCode } from "@/lib/config/shipping";
import { diwaliOffers } from "@/lib/config/offers";
import type { OrderSubmitResult, RazorpayCheckoutPayload } from "@/lib/orders";
import { siteConfig } from "@/lib/config/site";
import { useAuthSession } from "@/components/auth/useAuthSession";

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
        theme: { color: "#24140F" },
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
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
};

const empty: FormState = {
  name: "",
  mobile: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pin: "",
};

export function CheckoutForm() {
  const { items, totals, hydrated, destinationPin, setDestinationPin, clear } = useCart();
  const { signedIn, email: sessionEmail, fullName } = useAuthSession();
  const [form, setForm] = useState<FormState>({ ...empty, pin: destinationPin });
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<OrderSubmitResult | null>(null);
  const [formOpenedAt] = useState(() => Date.now());
  const [website, setWebsite] = useState("");

  useEffect(() => {
    setForm((current) => (current.pin ? current : { ...current, pin: destinationPin }));
  }, [destinationPin]);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      email: current.email || sessionEmail,
      name: current.name || fullName,
    }));
  }, [sessionEmail, fullName]);

  useEffect(() => {
    if (isPaymentReady()) void loadRazorpayScript();
  }, []);

  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = getProductById(item.productId);
          if (!product) return null;
          return { product, quantity: item.quantity };
        })
        .filter((line): line is NonNullable<typeof line> => Boolean(line)),
    [items],
  );

  if (!hydrated) return <p className="text-sm text-ink/50">Loading checkout…</p>;

  if (items.length === 0) {
    return (
      <div className="py-10">
        <h1 className="font-display text-4xl text-cocoa">Nothing to check out yet.</h1>
        <div className="mt-8">
          <ButtonLink href="/shop">Return to shop</ButtonLink>
        </div>
      </div>
    );
  }

  const validate = () => {
    const next: string[] = [];
    if (form.name.trim().length < 2) next.push("Enter your name.");
    if (!/^[6-9]\d{9}$/.test(form.mobile)) next.push("Enter a valid 10-digit Indian mobile number.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.push("Enter a valid email.");
    if (form.address.trim().length < 8) next.push("Enter house number and street.");
    if (!form.city.trim()) next.push("Enter your city.");
    if (!form.state) next.push("Select your state.");
    if (!/^[1-9][0-9]{5}$/.test(form.pin)) next.push("Enter a valid delivery PIN code.");
    if (isPaymentReady() && totals.totalPaise == null) {
      next.push("Add items to your cart before paying.");
    }
    setErrors(next);
    return next.length === 0;
  };

  const message = [
    "Hello MOODLYS, I would like to place an order enquiry.",
    "",
    ...lines.map(({ product, quantity }) => `${product.name} x ${quantity}`),
    ...totals.bundles.map(
      (line) =>
        `${line.count} × ${line.quantity}-bar Diwali offer — ${formatInrFromPaise(line.linePaise)}`,
    ),
    `Subtotal: ${formatInrFromPaise(totals.subtotalPaise)}`,
    totals.savingsPaise > 0 ? `Saved vs MRP: ${formatInrFromPaise(totals.savingsPaise)}` : "",
    totals.deliveryPaise == null
      ? "Delivery: see cart"
      : totals.freeDeliveryApplied
        ? "Delivery: free (4-bar Diwali offer)"
        : `Delivery: ${formatInrFromPaise(totals.deliveryPaise)}`,
    totals.totalPaise == null
      ? `Payable: ${formatInrFromPaise(totals.subtotalPaise)} + delivery`
      : `Payable: ${formatInrFromPaise(totals.totalPaise)}`,
    "",
    `Name: ${form.name}`,
    `Mobile: ${form.mobile}`,
    `Email: ${form.email}`,
    `Address: ${form.address}, ${form.city}, ${form.state} ${form.pin}`,
    "",
    "Please review this message before sending. Opening WhatsApp does not confirm an order.",
  ]
    .filter(Boolean)
    .join("\n");

  const field = (key: keyof FormState, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm">
      <span className="text-ink/70">{label}</span>
      <input
        className="mt-2 h-12 w-full border border-cocoa/15 bg-cream px-4 text-cocoa outline-none focus:border-gold"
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

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <form
        className="space-y-5"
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
                ...form,
                website,
                formOpenedAt,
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
                message:
                  response.status >= 500
                    ? "The server took too long or returned an error. Try again in a moment."
                    : "The enquiry could not be sent. Check your connection and try again.",
                errors: [`Unexpected response (${response.status}).`],
              });
              return;
            }
            setResult(data);
            if (data.ok && data.razorpay && data.id) {
              try {
                const payment = await startRazorpayPay({
                  payload: data.razorpay,
                  moodlysId: data.id,
                  name: form.name,
                  email: form.email,
                  mobile: form.mobile,
                });
                setResult({
                  ...data,
                  paid: payment.paid,
                  message: payment.message,
                });
                if (payment.paid) clear();
              } catch (paymentError) {
                setResult({
                  ...data,
                  paid: false,
                  message:
                    paymentError instanceof Error
                      ? `${paymentError.message} Your order is saved${data.id ? ` (ref ${data.id.slice(0, 8)})` : ""}. Try pay again from email or contact us.`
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
            if (data.ok && isWhatsAppConfigured() && !isPaymentReady()) {
              window.open(whatsappLink(message), "_blank", "noreferrer");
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
              message: "The enquiry could not be sent. Check your connection and try again.",
              errors: ["Network error."],
            });
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <h1 className="font-display text-[clamp(2rem,5vw,2.8rem)] text-cocoa">Checkout</h1>
        <p className="text-sm leading-7 text-ink/70">
          {isPaymentReady()
            ? "Guest checkout is available. Enter your details, then pay with Razorpay. The order is marked paid only after Razorpay verifies the payment."
            : "Guest checkout is available. This form saves an enquiry and alerts the team. Online payment is not connected until Razorpay keys are added."}
        </p>
        {!signedIn ? (
          <p className="text-sm leading-7 text-ink/60">
            Optional:{" "}
            <a href="/login?next=/checkout" className="text-cocoa underline decoration-gold underline-offset-4">
              sign in with Google
            </a>{" "}
            to keep this order in your account history.
          </p>
        ) : (
          <p className="text-sm leading-7 text-ink/60">Signed in — this order will appear on your account after checkout.</p>
        )}
        <p className="sr-only">
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </label>
        </p>
        {field("name", "Full name", { autoComplete: "name" })}
        {field("mobile", "Mobile number", { inputMode: "tel", autoComplete: "tel" })}
        {field("email", "Email", { type: "email", autoComplete: "email" })}
        {field("address", "House number and street", { autoComplete: "street-address" })}
        <div className="grid gap-5 sm:grid-cols-2">
          {field("city", "City", { autoComplete: "address-level2" })}
          <label className="block text-sm">
            <span className="text-ink/70">State</span>
            <select
              className="mt-2 h-12 w-full border border-cocoa/15 bg-cream px-3 text-cocoa outline-none focus:border-gold"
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

        {errors.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-red-800">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : null}

        {result ? (
          <div
            className="space-y-3 border border-cocoa/15 bg-beige/50 px-4 py-4 text-sm leading-7 text-cocoa"
            role="status"
          >
            <p>{result.message}</p>
            {result.id ? (
              <>
                <p>
                  Order ID: <code className="break-all text-xs">{result.id}</code>
                </p>
                <p>Short reference for support: {result.id.slice(0, 8).toUpperCase()}.</p>
                <p>
                  Payment status: {result.paid ? "Paid" : result.stored ? "Saved — payment pending or incomplete" : "Not saved"}
                </p>
                <p>
                  What happens next: we pack from Bahadurgarh after payment is confirmed. Courier
                  details follow by SMS or email from the courier when dispatched.
                </p>
                <p>
                  Tracking: save the full order ID, then use{" "}
                  <a href="/track-order" className="underline decoration-gold underline-offset-4">
                    Track order
                  </a>{" "}
                  with the mobile number you entered here. We email a verification code to the
                  checkout email — we do not send automated WhatsApp order updates yet.
                </p>
                <p>
                  Support:{" "}
                  <a href={`mailto:${siteConfig.contactEmail}`} className="underline decoration-gold underline-offset-4">
                    {siteConfig.contactEmail}
                  </a>
                  {isWhatsAppConfigured() ? (
                    <>
                      {" "}
                      or{" "}
                      <a href={whatsappLink()} className="underline decoration-gold underline-offset-4">
                        WhatsApp
                      </a>
                    </>
                  ) : null}
                  .
                </p>
              </>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col items-center gap-3">
          <Button type="submit" className="min-h-11 w-full max-w-md sm:w-auto" disabled={submitting}>
          {submitting
            ? isPaymentReady()
              ? "Opening payment…"
              : "Saving enquiry…"
            : isPaymentReady()
              ? totals.totalPaise == null
                ? "Pay with Razorpay"
                : `Pay ${formatInrFromPaise(totals.totalPaise)} with Razorpay`
              : isWhatsAppConfigured()
                ? "Save enquiry and review on WhatsApp"
                : "Save enquiry"}
          </Button>

          {!isPaymentReady() ? (
            <p className="max-w-md text-center text-sm leading-7 text-ink/60">
              Online payment is not connected on this deployment yet.
            </p>
          ) : process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.startsWith("rzp_live_") ? (
            <p className="max-w-md text-center text-sm leading-7 text-ink/60">
              You will pay securely through Razorpay (UPI, cards, and other methods enabled on your
              account).
            </p>
          ) : (
            <p className="max-w-md text-center text-sm leading-7 text-ink/60">
              Test mode: use Razorpay test cards while the key starts with <code>rzp_test_</code>.
            </p>
          )}
        </div>
      </form>

      <aside className="h-fit border border-cocoa/10 bg-cream p-5 sm:p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl text-cocoa">Order summary</h2>
        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold">{diwaliOffers.label}</p>
        <ul className="mt-6 space-y-4">
          {lines.map(({ product, quantity }) => (
            <li key={product.id} className="flex gap-3">
              <Image src={product.images[0].src} alt="" width={56} height={70} className="h-16 w-12 bg-beige object-contain" />
              <div className="flex-1 text-sm">
                <p className="text-cocoa">{product.name}</p>
                <p className="text-ink/55">Qty {quantity}</p>
              </div>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-cocoa/10 pt-4 text-sm">
          {totals.bundles.map((line) => (
            <div key={`${line.quantity}-${line.count}`} className="flex justify-between gap-3">
              <dt>
                {line.count} × {line.quantity}-bar offer
              </dt>
              <dd>{formatInrFromPaise(line.linePaise)}</dd>
            </div>
          ))}
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatInrFromPaise(totals.subtotalPaise)}</dd>
          </div>
          {totals.savingsPaise > 0 ? (
            <div className="flex justify-between">
              <dt>Saved vs MRP</dt>
              <dd>{formatInrFromPaise(totals.savingsPaise)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>
              {totals.deliveryPaise == null
                ? "Enter PIN"
                : totals.freeDeliveryApplied
                  ? "Free"
                  : formatInrFromPaise(totals.deliveryPaise)}
            </dd>
          </div>
          <div className="flex justify-between font-medium">
            <dt>Payable</dt>
            <dd>
              {totals.totalPaise == null
                ? `${formatInrFromPaise(totals.subtotalPaise)} + delivery`
                : formatInrFromPaise(totals.totalPaise)}
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
