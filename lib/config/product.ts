export type ProductImage = {
  src: string;
  alt: string;
};

export type VerifiedCopy = {
  verified: boolean;
  text: string;
};

export type NutritionRow = {
  nutrient: string;
  per100g: string;
  perServing: string;
  rda: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  collectionLabel: string;
  cocoaPercent: 58;
  flavour: string;
  netWeightGrams: 50;
  mrpPaise: number;
  pricePaise: number;
  currency: "INR";
  shortDescription: string;
  description: string;
  benefitLead?: string;
  audiences: string[];
  highlights: { title: string; body: string }[];
  images: ProductImage[];
  /** Optional product video under /public (e.g. /products/study-survivor/video.mp4) */
  video?: {
    src: string;
    poster?: string;
    /** Public Instagram Reel permalink — embedded when the local mp4 is missing. */
    instagramReel?: string;
  } | null;
  inStock: boolean;
  sku: string;
  fssaiLicense: string;
  packClaims: string[];
  ingredients: VerifiedCopy;
  allergens: VerifiedCopy;
  nutrition: VerifiedCopy;
  nutritionTable: {
    servingSize: string;
    servingsPerPack: number;
    note: string;
    rows: NutritionRow[];
  };
  storage: VerifiedCopy;
};

export const products: Product[] = [
  {
    id: "study-survivor",
    slug: "study-survivor",
    name: "Study Survivor",
    collectionLabel: "MOODLYS chocolate",
    cocoaPercent: 58,
    flavour: "Vietnamese coffee",
    netWeightGrams: 50,
    mrpPaise: 19900,
    pricePaise: 17900,
    currency: "INR",
    sku: "MDLY-SS-50",
    inStock: true,
    fssaiLicense: "20826007001998",
    packClaims: [
      "58% dark chocolate with Vietnamese coffee flavour",
      "No added sugar · sweetened with maltitol (polyol)",
      "Premium couverture",
      "Gift-ready packs from a single bar to a 4-bar bundle",
    ],
    shortDescription:
      "Premium 58% dark chocolate with Vietnamese coffee flavour — for late nights, desks, and thoughtful gifts.",
    benefitLead:
      "58% dark chocolate with Vietnamese coffee — for late nights, desks, and gifting. No added sugar.",
    description:
      "Study Survivor is a 50g bar of 58% dark couverture chocolate with a distinctive Vietnamese coffee flavour. Made for late-night study sessions, breaks between deadlines, and gifting someone who keeps showing up. No added sugar — sweetened with maltitol (a polyol). Choose a single bar or a gift-ready 4-bar bundle with free delivery.",
    highlights: [
      {
        title: "Rich dark taste",
        body: "58% cocoa couverture with a smooth Vietnamese coffee note — chocolate with character, not a bland bar.",
      },
      {
        title: "Made for late nights",
        body: "Named for the mood of focus and perseverance — the pause between one task and the next.",
      },
      {
        title: "No added sugar",
        body: "Sweetened with maltitol (polyol). Added sugars 0.00 g per serving as on pack.",
      },
      {
        title: "Gift-ready presentation",
        body: "Packaged to feel considered on a desk, in a care package, or as a small thank-you.",
      },
    ],
    audiences: [
      "Exam season",
      "Office desks",
      "Care packages",
      "Festival gifting",
      "Corporate hampers",
    ],
    images: [
      {
        src: "/products/study-survivor/front.jpg",
        alt: "MOODLYS Study Survivor 50g pack — 58% dark chocolate with Vietnamese coffee flavour",
      },
      {
        src: "/products/study-survivor/front-angle.jpg",
        alt: "Angled view of the Study Survivor chocolate pack",
      },
      {
        src: "/products/study-survivor/back.jpg",
        alt: "Back of the Study Survivor pack with ingredients and nutrition overview",
      },
      {
        src: "/products/study-survivor/back-angle.jpg",
        alt: "Angled back view of the Study Survivor pack",
      },
      {
        src: "/products/study-survivor/back-side.jpg",
        alt: "Study Survivor pack showing side panel and back labelling",
      },
      {
        src: "/products/study-survivor/nutrition-label.jpg",
        alt: "Close-up of Study Survivor ingredients and nutritional information",
      },
    ],
    video: {
      src: "/products/study-survivor/video.mp4",
      poster: "/products/study-survivor/video-poster.jpg",
      instagramReel: "https://www.instagram.com/reel/Dgcen6-P283/",
    },
    ingredients: {
      verified: true,
      text: "Cocoa mass (43%), cocoa butter (15%), coffee (5%), sweetener (maltitol), emulsifier (sunflower lecithin INS 322).",
    },
    allergens: {
      verified: true,
      text: "Made in a facility that processes tree nuts and milk solids. This product contains maltitol.",
    },
    nutrition: {
      verified: true,
      text: "Serving size 10g; 5 servings per pack. Values below are as printed on the pack and are approximate.",
    },
    nutritionTable: {
      servingSize: "10 g",
      servingsPerPack: 5,
      note: "Approximate values. % RDA based on a 2000 kcal diet for an average adult as per ICMR 2020. It may vary as per an individual’s calorie needs.",
      rows: [
        { nutrient: "Energy", per100g: "499.57 kcal", perServing: "49.96 kcal", rda: "2.50%" },
        { nutrient: "Protein", per100g: "5.74 g", perServing: "0.57 g", rda: "1.06%" },
        { nutrient: "Carbohydrate", per100g: "49.97 g", perServing: "5.00 g", rda: "—" },
        { nutrient: "Total sugars", per100g: "0.22 g", perServing: "0.02 g", rda: "—" },
        { nutrient: "Added sugars", per100g: "0.00 g", perServing: "0.00 g", rda: "0%" },
        { nutrient: "Total fat", per100g: "26.56 g", perServing: "2.66 g", rda: "3.96%" },
        { nutrient: "Saturated fat", per100g: "23.11 g", perServing: "2.31 g", rda: "10.50%" },
        { nutrient: "Trans fat", per100g: "0.00 g", perServing: "0.00 g", rda: "0%" },
        { nutrient: "Cholesterol", per100g: "0.00 mg", perServing: "0.00 mg", rda: "0%" },
      ],
    },
    storage: {
      verified: true,
      text: "Store in a cool, hygienic and dry place. Ideal temperature 20–25°C. Temperature and humidity may cause the product to develop a whitish layer without affecting its fitness for consumption. Best before 9 months from the date of manufacture.",
    },
  },
];

export const featuredProduct = products[0];

export const homeHeroImage = featuredProduct.images[0];
/** Back of pack under the hero so the two home photos are not the same front shot. */
export const homeFeaturedImage = featuredProduct.images[2];
export const homeShowcaseImages = featuredProduct.images.slice(1, 5);

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string) {
  return products.find((product) => product.id === id);
}

export function productCatalogComplete(product: Product) {
  return (
    product.ingredients.verified &&
    product.allergens.verified &&
    product.nutrition.verified &&
    product.storage.verified
  );
}

export function missingProductFields(product: Product) {
  const missing: string[] = [];
  if (!product.ingredients.verified) missing.push("ingredients");
  if (!product.allergens.verified) missing.push("allergens");
  if (!product.nutrition.verified) missing.push("nutritional information");
  if (!product.storage.verified) missing.push("storage instructions");
  return missing;
}
