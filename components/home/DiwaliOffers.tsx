"use client";

import { useRouter } from "next/navigation";
import { FestiveBandSparkles } from "@/components/festive/FestiveBandSparkles";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/cart/CartProvider";
import { diwaliOffers, savingsVsMrpPaise } from "@/lib/config/offers";
import { featuredProduct } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";
import { Reveal } from "@/components/ui/Reveal";

const HOME_CTA: Record<string, string> = {
  one: "Shop 1 bar",
  two: "Shop 2 bars",
  four: "Get the 4-bar offer",
};

export function DiwaliOffers() {
  const { addItem } = useCart();
  const router = useRouter();
  const bundles = diwaliOffers.bundles.filter((bundle) => bundle.showInHomePromo !== false);

  return (
    <section
      id="bundles"
      className="diya-glow relative scroll-mt-24 overflow-hidden bg-[var(--color-cocoa)] section-pad"
      data-festive-band
    >
      <FestiveBandSparkles />
      <div className="container-wide relative z-10">
        <Reveal>
          <p className="eyebrow text-gold">{diwaliOffers.label}</p>
          <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.2rem)] leading-tight tracking-[-0.02em] text-cream">
            {diwaliOffers.headline}
          </h2>
          <p className="script-accent mt-2 text-gold/95">Made for late nights</p>
        </Reveal>
        <div className="mt-10 grid items-stretch gap-5 md:grid-cols-3">
          {bundles.map((bundle, index) => {
            const savings = savingsVsMrpPaise(bundle.quantity, bundle.pricePaise);
            const featured = bundle.featured;
            const cta = HOME_CTA[bundle.id] ?? bundle.cta;

            return (
              <Reveal key={bundle.id} delay={index * 90} className="h-full">
                <article
                  className={`offer-card flex h-full min-h-full flex-col overflow-hidden rounded-2xl border-2 p-6 ${
                    featured
                      ? "border-gold bg-[#3a2119] text-cream shadow-[0_0_40px_rgba(200,166,106,0.18)]"
                      : "border-gold/45 bg-cream text-cocoa"
                  }`}
                >
                  <h3 className="font-display text-3xl">{bundle.title}</h3>
                  <p className={`mt-1 text-sm ${featured ? "text-cream/70" : "text-ink/60"}`}>
                    {bundle.subtitle}
                  </p>
                  <p className="mt-6 font-display text-4xl">{formatInrFromPaise(bundle.pricePaise)}</p>
                  <p className={`mt-1 text-sm ${featured ? "text-cream/55" : "text-ink/45"}`}>
                    MRP {formatInrFromPaise(diwaliOffers.mrpPaisePerBar * bundle.quantity)} · Save{" "}
                    {formatInrFromPaise(savings)}
                  </p>
                  {bundle.featured ? (
                    <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">
                      Most Popular · Free Delivery
                    </p>
                  ) : (
                    <span className="mt-4 block min-h-[15px]" aria-hidden />
                  )}
                  <Button
                    type="button"
                    variant={featured ? "gold" : "primary"}
                    className={`btn-luxury mt-auto min-h-11 w-full rounded-xl pt-8 ${
                      featured
                        ? ""
                        : "bg-cocoa text-cream hover:bg-[#3a2119] focus-visible:outline-gold"
                    }`}
                    onClick={() => {
                      addItem(featuredProduct.id, bundle.quantity);
                      router.push(featured ? "/checkout" : "/cart");
                    }}
                  >
                    {cta}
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