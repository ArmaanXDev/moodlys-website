import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { diwaliOffers } from "@/lib/config/offers";
import { featuredProduct } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";
import { siteConfig, PRODUCT_PATH } from "@/lib/config/site";
import { getBundleById } from "@/lib/pricing";

const fourBar = diwaliOffers.bundles.find((b) => b.id === "four")!;

export const metadata: Metadata = {
  title: "Chocolate Gifts for Students & Professionals",
  description: `Gift ${siteConfig.name} Study Survivor — mood-led no-sugar dark chocolate. Duo, trio, and 4-bar bundles from ${formatInrFromPaise(featuredProduct.pricePaise)} per bar with free delivery on 4 bars.`,
};

export default function ChocolateGiftsPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16 lg:py-24">
      <Reveal>
        <p className="eyebrow">Gifting</p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,3.6rem)] leading-tight text-cocoa">
          Chocolate Gifts for Students &amp; Professionals
        </h1>
        <p className="mt-6 text-sm leading-7 text-ink/75 sm:text-base sm:leading-8">
          MOODLYS gifts are built around moods, not flavours alone. {featuredProduct.name} is a
          thoughtful pick for someone in exam season, starting a new role, or celebrating a small
          win — with premium packaging and a clear story behind the bar.
        </p>
        <h2 className="mt-10 font-display text-2xl text-cocoa">Popular gift packs</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-ink/75">
          <li>
            <strong>Single bar</strong> — a simple introduction at{" "}
            {formatInrFromPaise(featuredProduct.pricePaise)}.
          </li>
          <li>
            <strong>{getBundleById("two")!.title}</strong> —{" "}
            {formatInrFromPaise(getBundleById("two")!.pricePaise)}, an easy first gift.
          </li>
          <li>
            <strong>{getBundleById("three")!.title}</strong> —{" "}
            {formatInrFromPaise(getBundleById("three")!.pricePaise)}, a desk or hostel stash without
            over-ordering.
          </li>
          <li>
            <strong>{fourBar.title}</strong> — {formatInrFromPaise(fourBar.pricePaise)} with free
            delivery; our default gifting and “care package” size.
          </li>
        </ul>
        <p className="mt-6 text-sm leading-7 text-ink/75">
          For campus drives, HR hampers, or retail, use our{" "}
          <a href="/wholesale" className="text-gold underline underline-offset-4">
            wholesale page
          </a>
          .
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={`/product/${featuredProduct.slug}?bundle=four`}>Shop 4-bar gift</ButtonLink>
          <ButtonLink href={PRODUCT_PATH} variant="secondary">
            Compare packs
          </ButtonLink>
        </div>
      </Reveal>
    </article>
  );
}