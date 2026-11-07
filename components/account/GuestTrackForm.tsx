"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatInrFromPaise } from "@/lib/money";

type GuestOrder = {
  id: string;
  created_at: string;
  statusLabel: string;
  items: { name: string; quantity: number }[];
  subtotal_paise: number;
  total_paise: number | null;
  delivery_label: string | null;
};

export function GuestTrackForm() {
  const [orderId, setOrderId] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"request" | "verify" | "status">("request");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<GuestOrder | null>(null);

  const requestCode = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/orders/guest-track/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, mobile, website: "" }),
      });
      const data = (await response.json()) as { ok?: boolean; message?: string };
      setMessage(data.message || "If this order matches, we sent a verification code.");
      if (response.ok) setStep("verify");
    } catch {
      setMessage("Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/orders/guest-track/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, otp }),
      });
      const data = (await response.json()) as { ok?: boolean; message?: string };
      if (!data.ok) {
        setMessage(data.message || "That code could not be verified.");
        return;
      }
      const status = await fetch("/api/orders/guest-track/status");
      const payload = (await status.json()) as { ok?: boolean; order?: GuestOrder; message?: string };
      if (!payload.ok || !payload.order) {
        setMessage(payload.message || "Status is unavailable right now.");
        return;
      }
      setOrder(payload.order);
      setStep("status");
    } catch {
      setMessage("Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-8 max-w-md border border-cocoa/10 bg-cream p-5 sm:p-6">
      <h2 className="font-display text-2xl text-cocoa">Guest order</h2>
      <p className="mt-2 text-sm leading-7 text-ink/70">
        Use the full order ID from your confirmation screen and the mobile number entered at
        checkout. We email a short code to the address used on that order.
      </p>

      {step !== "status" ? (
        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (step === "request") void requestCode();
            else void verifyCode();
          }}
        >
          <label className="block text-sm">
            <span className="text-ink/70">Order ID</span>
            <input
              className="mt-2 h-12 w-full border border-cocoa/15 bg-cream px-4 text-cocoa outline-none focus:border-gold"
              value={orderId}
              onChange={(event) => setOrderId(event.target.value.trim())}
              autoComplete="off"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="text-ink/70">Mobile number</span>
            <input
              className="mt-2 h-12 w-full border border-cocoa/15 bg-cream px-4 text-cocoa outline-none focus:border-gold"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
              inputMode="tel"
              autoComplete="tel"
              required
            />
          </label>
          {step === "verify" ? (
            <label className="block text-sm">
              <span className="text-ink/70">Email code</span>
              <input
                className="mt-2 h-12 w-full border border-cocoa/15 bg-cream px-4 text-cocoa outline-none focus:border-gold"
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
                inputMode="numeric"
                autoComplete="one-time-code"
                required
              />
            </label>
          ) : null}
          <p className="sr-only">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </p>
          {message ? <p className="text-sm leading-7 text-ink/70">{message}</p> : null}
          <Button type="submit" className="min-h-11 w-full" disabled={busy}>
            {busy ? "Please wait…" : step === "request" ? "Send code" : "View status"}
          </Button>
        </form>
      ) : order ? (
        <div className="mt-6 space-y-3 text-sm leading-7 text-ink/75">
          <p className="text-xs uppercase tracking-[0.16em] text-burgundy">{order.statusLabel}</p>
          <p className="font-display text-xl text-cocoa">Ref {order.id.slice(0, 8).toUpperCase()}</p>
          <p>
            {new Date(order.created_at).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
          <p>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</p>
          <p className="text-cocoa">
            {order.total_paise != null
              ? formatInrFromPaise(order.total_paise)
              : `${formatInrFromPaise(order.subtotal_paise)} + delivery`}
            {order.delivery_label ? ` · ${order.delivery_label}` : ""}
          </p>
        </div>
      ) : null}
    </div>
  );
}
