import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your MOODLYS cart.",
};

export default function CartPage() {
  return (
    <section className="container-wide py-10 sm:py-16 lg:py-24">
      <CartView />
    </section>
  );
}
