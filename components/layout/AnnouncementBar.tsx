import Link from "next/link";
import { siteConfig } from "@/lib/config/site";

export function AnnouncementBar() {
  return (
    <div className="announce-sheen relative z-20 border-b border-cream/10 bg-cocoa px-4 py-2.5 text-center text-[11px] uppercase tracking-[0.14em] text-cream/90 sm:text-xs sm:tracking-[0.18em]">
      <Link
        href="/product/study-survivor"
        className="relative z-10 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 transition-colors hover:text-gold"
      >
        <span>{siteConfig.announcement}</span>
        <span className="border border-gold/70 px-2 py-0.5 text-[10px] tracking-[0.16em] text-gold">
          Shop now
        </span>
      </Link>
    </div>
  );
}