import { Star } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { productReviews, reviewSummary, type ProductReview } from "@/lib/content/reviews";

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
    <article className="rounded-xl border border-cocoa/10 bg-beige/20 px-4 py-4">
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
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={review.photoSrc}
          alt=""
          className="mt-3 max-h-48 w-full rounded-lg object-cover"
        />
      ) : null}
    </article>
  );
}

export function ProductReviews() {
  const reviews = productReviews;
  const { count, average } = reviewSummary(reviews);

  if (count === 0) {
    return (
      <section className="mt-14 border-t border-cocoa/10 pt-10" aria-labelledby="social-proof-heading">
        <h2 id="social-proof-heading" className="font-display text-2xl text-cocoa">
          Real packs, real gifting
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-cocoa/75">
          Customer reviews and photos will show here as verified orders come in. Until then, see
          size, unboxings, and gift ideas on Instagram.
        </p>
        <a
          href={siteConfig.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex rounded-md border border-gold bg-cream px-4 py-2 text-sm font-medium text-cocoa hover:bg-beige"
        >
          @{siteConfig.instagramHandle.replace(/^@/, "")} on Instagram
        </a>
      </section>
    );
  }

  return (
    <section className="mt-14 border-t border-cocoa/10 pt-10" aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="reviews-heading" className="font-display text-2xl text-cocoa">
            Customer reviews
          </h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-cocoa/75">
            <Stars rating={average} />
            {average} · {count} {count === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  );
}
