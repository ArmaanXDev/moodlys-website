import { Award, Coffee, ShieldCheck } from "lucide-react";

const badges = [
  { icon: ShieldCheck, label: "No Sugar" },
  { icon: Award, label: "Premium Couverture" },
  { icon: Coffee, label: "Coffee Infused" },
] as const;

export function ProductTrustBadges() {
  return (
    <div className="grid grid-cols-3 gap-3 border-t border-cocoa/10 pt-6">
      {badges.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="group relative flex flex-col items-center gap-2 overflow-hidden rounded-xl border-2 border-gold/55 bg-cream px-2 py-4 text-center transition-[transform,box-shadow,border-color] duration-[250ms] motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-gold motion-safe:hover:shadow-[0_8px_24px_rgba(196,165,116,0.15)]"
        >
          <span
            className="absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
            aria-hidden
          />
          <Icon className="h-6 w-6 text-gold/90" aria-hidden strokeWidth={1.25} />
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-cocoa sm:text-xs">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}