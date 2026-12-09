import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { brandWordmark } from "@/lib/brand/wordmark";
import { siteConfig } from "@/lib/config/site";
import { formatInrFromPaise } from "@/lib/money";

export const metadata: Metadata = {
  title: "Thank you for your order",
  description: "Your MOODLYS order is confirmed.",
  robots: { index: false, follow: false },
};

type SearchParams = {
  ref?: string;
  total?: string;
  status?: string;
};

/**
 * Post-order confirmation.
 *
 * This is a real route (/thankyou) rather than a state inside the checkout form,
 * so the shopper lands on a shareable, refreshable URL after paying — and the
 * cart, which has just been cleared, cannot bounce them back to an empty
 * checkout page.
 *
 * Query params are display-only: `ref` (MD###), `total` (paise) and `status`
 * (`paid` | `cod`). Nothing here is trusted for money — the server already
 * recorded the order. The email is deliberately NOT passed in the URL so it
 * does not end up in history or analytics; the track-order CTA asks for it.
 */
export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const ref = typeof params.ref === "string" ? params.ref.trim().toUpperCase() : "";
  const status = params.status === "cod" ? "cod" : params.status === "paid" ? "paid" : "";
  const totalPaise = Number.parseInt(String(params.total ?? ""), 10);
  const total = Number.isFinite(totalPaise) && totalPaise > 0 ? totalPaise : null;

  const trackHref = ref
    ? `/track-order?ref=${encodeURIComponent(ref)}`
    : "/track-order";

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-cocoa/10 bg-cream">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
          <Link href="/" className="flex items-center" aria-label="MOODLYS home">
            <Image
              src={brandWordmark.header.src}
              alt="MOODLYS"
              width={brandWordmark.header.width}
              height={brandWordmark.header.height}
              sizes="143px"
              className="h-8 w-auto max-w-[9.5rem] sm:h-9"
            />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold">
          {status === "cod" ? "Order placed" : "Payment confirmed"}
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.25rem,6vw,3.5rem)] leading-tight tracking-[-0.02em] text-cocoa">
          Thank you for your order.
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink/75 sm:text-base sm:leading-8">
          {status === "cod"
            ? "We've received your order. Pay the courier when your pack arrives — no payment is needed now."
            : "Your payment is confirmed and your order is with us."}{" "}
          We&apos;ll email you as soon as it ships.
        </p>

        {(ref || total) ? (
          <dl className="mt-8 divide-y divide-cocoa/10 border-y border-cocoa/10 text-sm">
            {ref ? (
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink/60">Order reference</dt>
                <dd className="font-display text-lg text-cocoa">{ref}</dd>
              </div>
            ) : null}
            {total ? (
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink/60">
                  {status === "cod" ? "Payable on delivery" : "Amount paid"}
                </dt>
                <dd className="font-display text-lg text-cocoa">{formatInrFromPaise(total)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink/60">Delivery</dt>
              <dd className="text-cocoa">3–7 working days after dispatch</dd>
            </div>
          </dl>
        ) : null}

        <section className="mt-10">
          <h2 className="font-display text-xl text-cocoa">What happens next</h2>
          <ol className="mt-4 space-y-3 text-sm leading-7 text-ink/75">
            <li>
              <span className="font-medium text-cocoa">1. Confirmation.</span> A copy of your order is
              emailed to you shortly.
            </li>
            <li>
              <span className="font-medium text-cocoa">2. Packing.</span> Your bars are packed and
              handed to the courier.
            </li>
            <li>
              <span className="font-medium text-cocoa">3. Tracking.</span> We email and WhatsApp your
              tracking number once it ships.
            </li>
          </ol>
        </section>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={trackHref} variant="gold" className="w-full sm:w-auto">
            Track your order
          </ButtonLink>
          <ButtonLink href="/product/study-survivor" variant="secondary" className="w-full sm:w-auto">
            Continue shopping
          </ButtonLink>
        </div>

        <p className="mt-8 text-sm leading-7 text-ink/60">
          Need help? Email{" "}
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="text-gold underline underline-offset-4"
          >
            {siteConfig.contactEmail}
          </a>{" "}
          with your order reference and we&apos;ll sort it out.
        </p>
      </main>
    </div>
  );
}
