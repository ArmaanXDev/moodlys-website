import Link from "next/link";
import { diwaliOffers, showFestiveUi } from "@/lib/config/offers";
import { siteConfig } from "@/lib/config/site";

export function AnnouncementBar() {
  const festive = showFestiveUi();

  return (
    <div
      className={`relative z-20 border-b border-cream/10 bg-cocoa text-center text-[11px] uppercase tracking-[0.14em] text-cream/90 sm:text-xs sm:tracking-[0.18em] ${
        festive ? "announce-sheen--festive px-4 py-2 pt-5" : "px-4 py-2.5"
      }`}
    >
      {festive ? (
        <div className="string-lights pointer-events-none" aria-hidden>
          {Array.from({ length: 18 }).map((_, index) => (
            <span key={index} className="string-bulb" style={{ animationDelay: `${index * 0.18}s` }} />
          ))}
        </div>
      ) : null}
      <Link
        href="/#diwali-offers"
        className="relative z-10 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 transition-colors duration-premium hover:text-gold"
      >
        <span>{siteConfig.announcement}</span>
        {diwaliOffers.enabled ? (
          <span className="border border-gold/60 px-2 py-0.5 text-[10px] tracking-[0.16em] text-gold">
            View offers
          </span>
        ) : null}
      </Link>
    </div>
  );
}
