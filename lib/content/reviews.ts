export type ProductReview = {
  id: string;
  name: string;
  city?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title?: string;
  body: string;
  photoSrc?: string;
  verifiedPurchase?: boolean;
};

/**
 * Genuine customer reviews only. Paste quotes, names, cities, and photos here.
 * The product page hides this block while the list is empty — no placeholder reviews.
 */
export const productReviews: ProductReview[] = [];

export function reviewSummary(reviews: ProductReview[] = productReviews) {
  if (reviews.length === 0) {
    return { count: 0, average: 0 };
  }
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  return {
    count: reviews.length,
    average: Math.round((sum / reviews.length) * 10) / 10,
  };
}
