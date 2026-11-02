"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/cart/CartProvider";
import { FestiveBandSparkles } from "@/components/festive/FestiveBandSparkles";
import { diwaliOffers, savingsVsMrpPaise } from "@/lib/config/offers";
import { featuredProduct } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";
import { Reveal } from "@/components/ui/Reveal";

export function DiwaliOffers() {
  const { addItem } = useCart();
  const router = useRouter();

  return (
    <section id="diwali-offers" className="diya-glow relative scroll-mt-24 overflow-hidden bg-cocoa" data-festive-band>
      <FestiveBandSparkles />
      <div className="container-wide relative z-10 py-16 sm:py-20 lg:py-28">
        <Reveal>
        <p className="eyebrow">{diwaliOffers.label}</p>
        <h2 className="mt-3 max-w-xl font-display text-[clamp(2rem,5vw,3.2rem)] text-cream">
          {diwaliOffers.headline}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-cream/70">
          Limited-period Diwali launch prices against MRP {formatInrFromPaise(diwaliOffers.mrpPaisePerBar)} per bar.
          One- and two-bar orders pay delivery after you enter a PIN. Free delivery applies only to the 4-bar offer
          when that rule is enabled in configuration — never to smaller carts.
        </p>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {diwaliOffers.bundles.map((bundle, index) => {
            const savings = savingsVsMrpPaise(bundle.quantity, bundle.pricePaise);
            return (
              <Reveal key={bundle.id} delay={index * 90}>
              <article
                className={`offer-card flex h-full flex-col border p-6 ${
                  bundle.featured
                    ? "border-gold bg-[#3a2119] text-cream shadow-[0_0_40px_rgba(200,166,106,0.18)]"
                    : "border-cream/15 bg-cream text-cocoa"
                }`}
              >
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold">Diwali Special</p>
                <h3 className="mt-3 font-display text-3xl">{bundle.title}</h3>
                <p className={`mt-1 text-sm ${bundle.featured ? "text-cream/70" : "text-ink/60"}`}>
                  {bundle.subtitle}
                </p>
                <p className="mt-6 font-display text-4xl">{formatInrFromPaise(bundle.pricePaise)}</p>
                <p className={`mt-1 text-sm ${bundle.featured ? "text-cream/55" : "text-ink/45"}`}>
                  MRP {formatInrFromPaise(diwaliOffers.mrpPaisePerBar * bundle.quantity)} · Save{" "}
                  {formatInrFromPaise(savings)}
                </p>
                {bundle.deliveryNote ? (
                  <p className={`mt-4 text-sm leading-6 ${bundle.featured ? "text-gold" : "text-cocoa"}`}>
                    {bundle.deliveryNote}
                  </p>
                ) : null}
                <Button
                  type="button"
                  variant={bundle.featured ? "gold" : "primary"}
                  className="mt-8 min-h-11 w-full"
                  onClick={() => {
                    addItem(featuredProduct.id, bundle.quantity);
                    router.push("/cart");
                  }}
                >
                  {bundle.cta}
                </Button>
              </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
