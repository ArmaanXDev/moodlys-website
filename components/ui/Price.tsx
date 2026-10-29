import { formatInrFromPaise } from "@/lib/money";

export function Price({
  pricePaise,
  mrpPaise,
  className = "",
}: {
  pricePaise: number;
  mrpPaise: number;
  className?: string;
}) {
  const discounted = mrpPaise > pricePaise;
  return (
    <div className={`flex flex-wrap items-baseline gap-3 ${className}`}>
      <span className="font-display text-3xl text-cocoa">
        {formatInrFromPaise(pricePaise)}
      </span>
      {discounted ? (
        <span className="text-sm text-ink/45 line-through">
          MRP {formatInrFromPaise(mrpPaise)}
        </span>
      ) : (
        <span className="text-sm text-ink/45">MRP {formatInrFromPaise(mrpPaise)}</span>
      )}
    </div>
  );
}
