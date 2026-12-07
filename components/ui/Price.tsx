import { formatInrFromPaise } from "@/lib/money";

/**
 * Selling price with the MRP struck through beside it.
 *
 * Used wherever a price is shown so the discount reads the same way everywhere:
 * "~~MRP ₹199~~ ₹179". When there is no discount the MRP is shown plain.
 */
export function Price({
  pricePaise,
  mrpPaise,
  className = "",
  size = "lg",
}: {
  pricePaise: number;
  mrpPaise: number;
  className?: string;
  size?: "sm" | "lg";
}) {
  const discounted = mrpPaise > pricePaise;
  const priceClass = size === "lg" ? "font-display text-3xl" : "font-display text-xl";

  return (
    <div className={`flex flex-wrap items-baseline gap-2.5 ${className}`}>
      <span className={`${priceClass} text-cocoa`}>{formatInrFromPaise(pricePaise)}</span>
      {discounted ? (
        <span className="text-sm text-ink/45 line-through">
          {formatInrFromPaise(mrpPaise)}
        </span>
      ) : (
        <span className="text-sm text-ink/45">MRP {formatInrFromPaise(mrpPaise)}</span>
      )}
    </div>
  );
}
