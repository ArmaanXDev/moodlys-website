"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { formatIndiaDateTime } from "@/lib/format-datetime";
import { formatInrFromPaise } from "@/lib/money";

type TrackResult = {
  ref: string;
  createdAt: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  shippedAt: string | null;
  trackingRef: string | null;
  whatsappDelivery: string | null;
  deliveryLabel: string | null;
  items: { name?: string; quantity?: number }[];
  totalPaise: number | null;
  subtotalPaise: number;
};

function TrackOrderGuestForm() {
  const searchParams = useSearchParams();
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackResult | null>(null);

  useEffect(() => {
    const ref = searchParams.get("ref")?.trim().toUpperCase() ?? "";
    const fromEmail = searchParams.get("email")?.trim() ?? "";
    if (ref) setReference(ref);
    if (fromEmail) setEmail(fromEmail);
  }, [searchParams]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedMobile = mobile.replace(/\D/g, "").slice(-10);
    if (!reference.trim()) {
      setError("Enter your order reference (e.g. MD001).");
      return;
    }
    if (!email.trim() && normalizedMobile.length !== 10) {
      setError("Enter the email or 10-digit mobile used at checkout.");
      return;
    }
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, email, mobile: normalizedMobile }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        order?: TrackResult;
      };
      if (!data.ok || !data.order) {
        setError(data.message ?? "Order not found.");
        return;
      }
      setOrder(data.order);
    } catch {
      setError("Could not look up your order. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const itemSummary = order?.items
    ?.map((item) => `${item.name ?? "Item"} × ${item.quantity ?? 1}`)
    .join(", ");

  const payable =
    order?.totalPaise != null
      ? formatInrFromPaise(order.totalPaise)
      : order
        ? `${formatInrFromPaise(order.subtotalPaise)} + delivery`
        : "";

  return (
    <section className="mt-10 max-w-xl border border-cocoa/10 bg-white/50 p-6">
      <h2 className="font-display text-xl text-cocoa">Guest order lookup</h2>
      <p className="mt-2 text-sm text-ink/60">
        No login required. Use your order reference (e.g. MD001) from your confirmation email plus the
        email or mobile from checkout.
      </p>
      <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
        <label className="block text-sm">
          <span className="text-ink/70">Order reference</span>
          <input
            className="mt-2 h-11 w-full rounded-md border border-cocoa/15 bg-white px-3 text-cocoa"
            value={reference}
            onChange={(e) => setReference(e.target.value.toUpperCase())}
            placeholder="e.g. MD001"
            required
            autoComplete="off"
          />
        </label>
        <label className="block text-sm">
          <span className="text-ink/70">Email (checkout)</span>
          <input
            type="email"
            className="mt-2 h-11 w-full rounded-md border border-cocoa/15 bg-white px-3 text-cocoa"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label className="block text-sm">
          <span className="text-ink/70">Or mobile (10-digit)</span>
          <input
            inputMode="tel"
            className="mt-2 h-11 w-full rounded-md border border-cocoa/15 bg-white px-3 text-cocoa"
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
            autoComplete="tel"
          />
        </label>
        <Button type="submit" variant="gold" disabled={loading} className="w-full">
          {loading ? "Looking up…" : "Track order"}
        </Button>
      </form>

      {error ? (
        <p className="mt-4 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      {order ? (
        <motion className="mt-6 border-t border-cocoa/10 pt-6 text-sm" role="status">
          <p className="font-display text-lg text-cocoa">Ref {order.ref}</p>
          <p className="mt-2 text-ink/70">
            Payment: {order.paymentStatus} · Fulfillment: {order.fulfillmentStatus}
          </p>
          {order.shippedAt ? (
            <p className="mt-1 text-ink/60">Shipped {formatIndiaDateTime(order.shippedAt)}</p>
          ) : null}
          {order.trackingRef ? <p className="mt-1 text-ink/70">Tracking: {order.trackingRef}</p> : null}
          {order.whatsappDelivery ? (
            <p className="mt-1 text-ink/55">WhatsApp delivery status: {order.whatsappDelivery}</p>
          ) : null}
          {itemSummary ? <p className="mt-3 text-ink/75">{itemSummary}</p> : null}
          <p className="mt-2 text-cocoa">
            {payable}
            {order.deliveryLabel ? <span className="text-ink/50"> · {order.deliveryLabel}</span> : null}
          </p>
        </motion>
      ) : null}
    </section>
  );
}

function motion(props: { className?: string; children: React.ReactNode; role?: string }) {
  return <div className={props.className} role={props.role}>{props.children}</div>;
}

function TrackOrderGuestFallback() {
  return (
    <section className="mt-10 max-w-xl border border-cocoa/10 bg-white/50 p-6 text-sm text-ink/55">
      Loading guest lookup…
    </section>
  );
}

export function TrackOrderGuest() {
  return (
    <Suspense fallback={<TrackOrderGuestFallback />}>
      <TrackOrderGuestForm />
    </Suspense>
  );
}