import Link from "next/link";
import { diwaliOffers } from "@/lib/config/offers";
import { siteConfig } from "@/lib/config/site";

export function AnnouncementBar() {
  return (
    <div className="announce-sheen relative z-20 bg-cocoa px-4 py-2 pt-5 text-center text-[11px] uppercase tracking-[0.14em] text-cream/90 sm:text-xs sm:tracking-[0.18em]">
      {diwaliOffers.festiveEffects ? (
        <div className="string-lights pointer-events-none" aria-hidden>
          {Array.from({ length: 18 }).map((_, index) => (
            <span key={index} className="string-bulb" style={{ animationDelay: `${index * 0.18}s` }} />
          ))}
        </div>
      ) : null}
      <Link href="/#diwali-offers" className="relative z-10 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 hover:text-gold">
        <span>{siteConfig.announcement}</span>
        <span className="border border-gold/70 px-2 py-0.5 text-[10px] tracking-[0.16em] text-gold">
          View offers
        </span>
      </Link>
    </div>
  );
}
