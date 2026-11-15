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
  highlights: { title: string; body: string }[];
  images: ProductImage[];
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
      "58% dark chocolate with a distinctive Vietnamese coffee flavour",
      "No Sugar",
      "Premium Couverture",
      "Coffee Infused",
    ],
    shortDescription:
      "58% dark chocolate with a distinctive Vietnamese coffee flavour.",
    description:
      "Study Survivor is a 50g bar of 58% dark chocolate crafted with Vietnamese coffee flavour — made for late nights, study sessions, and the pause between one task and the next.",
    highlights: [
      {
        title: "58% dark chocolate",
        body: "A dark chocolate bar at 58% cocoa — rich without extra claims.",
      },
      {
        title: "Vietnamese coffee flavour",
        body: "Bold, smooth coffee note, chosen for people who like chocolate with character.",
      },
      {
        title: "Mood-inspired concept",
        body: "Named for the mood of focus and perseverance — not a flavour-only label.",
      },
      {
        title: "Thoughtful presentation",
        body: "Designed to feel considered on a desk, in a gift bag, or in your own cupboard.",
      },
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
        alt: "Back of the Study Survivor pack with ingredients and nutrition",
      },
      {
        src: "/products/study-survivor/back-angle.jpg",
        alt: "Angled back view of the Study Survivor pack",
      },
      {
        src: "/products/study-survivor/nutrition.jpg",
        alt: "Close-up of Study Survivor ingredients and nutritional information",
      },
    ],
    ingredients: {
      verified: true,
      text: "Cocoa mass (43%), cocoa butter (15%), coffee (5%), sweetener (maltitol), emulsifier (sunflower lecithin INS 322).",
    },
    allergens: {
      verified: true,
      text: "Made in a facility that processes tree nuts and milk solids. This product contains maltitol. Polyols may have a laxative effect.",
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
export const homeFeaturedImage = featuredProduct.images[1] ?? featuredProduct.images[0];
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
