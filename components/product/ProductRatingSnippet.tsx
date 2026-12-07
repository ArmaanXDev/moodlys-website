import { Star } from "lucide-react";
import { productReviews, reviewSummary, formatRating } from "@/lib/content/reviews";

export function ProductRatingSnippet({ className }: { className?: string }) {
  const { count, average } = reviewSummary(productReviews);
  if (count === 0) return null;

  return (
    <p className={`flex flex-wrap items-center gap-2 text-sm text-cocoa/75 ${className ?? ""}`}>
      <span className="inline-flex gap-0.5 text-gold" aria-hidden>
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            size={14}
            strokeWidth={1.5}
            className={index < Math.round(average) ? "fill-gold" : "fill-transparent opacity-40"}
          />
        ))}
      </span>
      <span>
        {formatRating(average)} · {count} reviews
      </span>
    </p>
  );
}