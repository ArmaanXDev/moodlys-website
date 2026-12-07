import Image from "next/image";
import { Star } from "lucide-react";
import { productReviews, reviewSummary, formatRating, type ProductReview } from "@/lib/content/reviews";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5 text-gold" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={14}
          strokeWidth={1.5}
          className={index < Math.round(rating) ? "fill-gold" : "fill-transparent opacity-40"}
        />
      ))}
    </span>
  );
}

function ReviewCard({ review }: { review: ProductReview }) {
  return (
    <article className="h-fit rounded-xl border border-cocoa/10 bg-beige/20 px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium text-cocoa">
          {review.name}
          {review.city ? <span className="font-normal text-cocoa/55"> · {review.city}</span> : null}
        </p>
        <Stars rating={review.rating} />
      </div>
      {review.verifiedPurchase ? (
        <p className="mt-1 text-[11px] uppercase tracking-wider text-gold">Verified purchase</p>
      ) : null}
      {review.title ? <p className="mt-2 font-display text-lg text-cocoa">{review.title}</p> : null}
      <p className="mt-2 text-sm leading-6 text-cocoa/80">{review.body}</p>
      {review.photoSrc ? (
        <div className="mt-3 overflow-hidden rounded-lg bg-cream">
          <Image
            src={review.photoSrc}
            alt=""
            width={720}
            height={960}
            sizes="(max-width: 640px) 100vw, 420px"
            className="h-auto w-full max-h-[min(28rem,70vh)] object-contain object-top"
          />
        </div>
      ) : null}
    </article>
  );
}

export function ProductReviews({
  className,
  bordered = true,
}: {
  className?: string;
  /** Top divider + spacing when nested on the PDP; false for a standalone home section. */
  bordered?: boolean;
}) {
  const reviews = productReviews;
  const { count, average } = reviewSummary(reviews);

  if (count === 0) {
    return null;
  }

  const sectionClass = [
    bordered ? "mt-14 border-t border-cocoa/10 pt-10" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={sectionClass || undefined} aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="reviews-heading" className="section-title">
            Let&apos;s See What Our Moodliers Say <span aria-hidden>🤎</span>
          </h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-cocoa/75">
            <Stars rating={average} />
            {formatRating(average)} · {count} {count === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>
      <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  );
}