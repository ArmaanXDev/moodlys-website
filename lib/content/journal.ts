export type JournalPost = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  body: string[];
};

export const journalPosts: JournalPost[] = [
  {
    slug: "what-is-study-survivor-no-sugar-dark-chocolate",
    title: "What Is Study Survivor? MOODLYS No-Sugar Dark Chocolate Explained",
    description:
      "A short guide to Study Survivor — 58% dark chocolate, Vietnamese coffee flavour, 50g packs, and how MOODLYS bundles work.",
    publishedAt: "2026-11-15",
    body: [
      "Study Survivor is the first bar from MOODLYS — a premium Indian chocolate brand organised around moods, not just flavour variants.",
      "Each 50g pack is 58% dark chocolate with a distinctive Vietnamese coffee flavour. The pack is labelled No Sugar; nutritional values are printed on the back of every bar and on the product page.",
      "We describe Study Survivor as chocolate for late nights, study breaks, and the pause between tasks. We do not market it as a health, energy, or concentration product.",
      "You can buy a single bar from ₹179, choose a Duo or Trio pack, or order the 4-bar Study Survivor Bundle for free nationwide delivery. First order? Use code FIRSTMOOD for ₹25 off orders of ₹358 or more. Checkout as a guest — signing in with Google is optional.",
    ],
  },
];

export function getJournalPost(slug: string) {
  return journalPosts.find((post) => post.slug === slug);
}