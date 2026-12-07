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

/** Genuine customer reviews only — quotes match customer messages verbatim. */
export const productReviews: ProductReview[] = [
  {
    id: "ss-01",
    name: "Aditya Sharma",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Bhai maza aagya khake moodlys ki chocolate ko or khas kar isme Jo 58% dark chocolate hai usse to taste or tagda hogya. Thank you moodlys for launching this chocolate",
    photoSrc: "/reviews/study-survivor-01.jpg",
  },
  {
    id: "ss-03",
    name: "Rakesh Thakur",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Just received my chocolate from @hey.moodlys it's so much good in taste and quality with zero sugar and low calories and with a different coffee flavour, with in a decent price. Go and try it once",
    photoSrc: "/reviews/study-survivor-03.jpg",
  },
  {
    id: "ss-04",
    name: "Divya Jain",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Absolutely loved the chocolate! The taste is so rich and delicious, and the packaging is beautiful too. Definitely made my mood better! Will surely order again.",
    photoSrc: "/reviews/study-survivor-04.jpg",
  },
  {
    id: "ss-05",
    name: "Anushka Sharma",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Just received my order! The packaging was really neat and everything arrived safely. Tried the chocolate and absolutely loved the coffee flavour with dark chocolate. Definitely ordering again!",
    photoSrc: "/reviews/study-survivor-05.jpg",
  },
  {
    id: "ss-06",
    name: "Aryan Raj Sharma",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Loved the rich dark chocolate flavour! The coffee twist makes it unique, and the packaging looks absolutely premium. A must-try for chocolate lovers!",
    photoSrc: "/reviews/study-survivor-06.jpg",
  },
  {
    id: "ss-07",
    name: "Riddhi",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Thankyouu for the chocolates Moodlys. The taste is so damn good!!!! Absolutely Loved itt. Best product for a coffee lover",
    photoSrc: "/reviews/study-survivor-07.jpg",
  },
  {
    id: "ss-08",
    name: "Rakesh Sharma",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Thanks for the chocolates Moodlys. Loved it and taste is so good and totally different chocolate",
    photoSrc: "/reviews/study-survivor-08.jpg",
  },
  {
    id: "ss-09",
    name: "Rashi Singh",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Really liked it! The coffee and dark chocolate go so well together. Smooth, rich and not too sweet. Definitely trying it again!",
    photoSrc: "/reviews/study-survivor-09.jpg",
  },
  {
    id: "ss-10",
    name: "Saloni",
    rating: 5,
    verifiedPurchase: true,
    body:
      "Dark chocolate has a rich, intense cocoa flavour with a smooth texture and a pleasant aroma. It offers a perfect balance of bitterness and sweetness, making it enjoyable for chocolate lovers. Overall, a delicious and satisfying experience!",
    photoSrc: "/reviews/study-survivor-10.jpg",
  },
  {
    id: "ss-11",
    name: "Aman Gupta",
    rating: 5,
    verifiedPurchase: true,
    body:
      "This chocolate is something else! I tries it for the first time and fell in love with the perfect balance of coffee and dark chocolate. Totally worth to buy",
    photoSrc: "/reviews/study-survivor-11.jpg",
  },
  {
    id: "ss-02",
    name: "Rahul Kriplani",
    rating: 5,
    verifiedPurchase: true,
    body: "Hi mam chocolate is good. My niece and nephew very happy",
  },
];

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

/**
 * Always render one decimal place, so a perfect score reads "5.0" rather than
 * "5" — matching how marketplace listings present ratings.
 */
export function formatRating(average: number): string {
  return average.toFixed(1);
}