"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useCart } from "@/components/cart/CartProvider";
import { FestiveBandSparkles } from "@/components/festive/FestiveBandSparkles";
import { diwaliOffers, savingsVsMrpPaise, showFestiveUi } from "@/lib/config/offers";
import { campaignPeriodLabel } from "@/lib/copy/campaign-dates";
import { featuredProduct } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";
import { Reveal } from "@/components/ui/Reveal";

const deliverySummary =
  "Delivery is ₹60 for 1–2 bars and ₹80 for 3 or more bars (all India). Free delivery applies only to the 4-bar bundle while that offer rule is active in checkout.";

export function DiwaliOffers({ variant = "home" }: { variant?: "home" | "product" }) {
  const { addItem } = useCart();
  const router = useRouter();
  const onProductPage = variant === "product";
  const festive = showFestiveUi() && !onProductPage;

  const sectionId = onProductPage ? "product-bundles" : "diwali-offers";
  const offerDescription = `Launch prices through ${campaignPeriodLabel()} versus MRP ${formatInrFromPaise(diwaliOffers.mrpPaisePerBar)} per bar. ${deliverySummary}`;

  return (
    <section
      id={sectionId}
      className={
        onProductPage
          ? "scroll-mt-24 border-t border-cocoa/10 bg-beige/30"
          : `relative scroll-mt-24 overflow-hidden bg-cocoa ${festive ? "diya-glow" : ""}`
      }
      data-festive-band={festive ? "" : undefined}
    >
      {festive ? <FestiveBandSparkles /> : null}
      <div
        className={`container-wide relative z-10 ${onProductPage ? "py-10 sm:py-12" : "section-pad"}`}
      >
        <Reveal>
          <SectionHeader
            eyebrow={diwaliOffers.label}
            title={onProductPage ? "Bundle pricing" : diwaliOffers.headline}
            tone={onProductPage ? "light" : "dark"}
            description={offerDescription}
          />
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {diwaliOffers.bundles.map((bundle, index) => {
            const savings = savingsVsMrpPaise(bundle.quantity, bundle.pricePaise);
            return (
              <Reveal key={bundle.id} delay={index * 90}>
                <article
                  className={`offer-card flex h-full flex-col border p-6 sm:p-7 ${
                    bundle.featured
                      ? "border-gold bg-panel text-cream shadow-[0_20px_50px_rgba(0,0,0,0.25)]"
                      : "border-cream/15 bg-cream text-cocoa"
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold">Diwali Special</p>
                  <h3 className="mt-3 font-display text-2xl sm:text-3xl">{bundle.title}</h3>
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
