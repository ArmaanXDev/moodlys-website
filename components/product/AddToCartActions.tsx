"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { useCart } from "@/components/cart/CartProvider";
import type { Product } from "@/lib/config/product";

export function AddToCartActions({
  product,
  showQuantity = true,
  compact = false,
}: {
  product: Product;
  showQuantity?: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");

  const add = () => {
    addItem(product.id, quantity);
    setNotice(`${product.name} added to cart.`);
  };

  const buyNow = () => {
    addItem(product.id, quantity);
    router.push("/checkout");
  };

  return (
    <div className="space-y-4">
      {showQuantity ? (
        <div className="flex items-center gap-4">
          <label htmlFor={`${product.id}-qty`} className="text-sm tracking-wide text-ink/70">
            Quantity
          </label>
          <QuantitySelector
            id={`${product.id}-qty`}
            value={quantity}
            onChange={setQuantity}
          />
        </div>
      ) : null}
      <div className={`flex flex-col gap-3 ${compact ? "" : "sm:flex-row"}`}>
        <Button type="button" onClick={add} disabled={!product.inStock} className="flex-1">
          {product.inStock ? "Add to Cart" : "Currently unavailable"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={buyNow}
          disabled={!product.inStock}
          className="flex-1"
        >
          Buy Now
        </Button>
      </div>
      {notice ? (
        <p className="text-sm text-cocoa" role="status">
          {notice}{" "}
          <a className="underline decoration-gold underline-offset-4" href="/cart">
            View cart
          </a>
        </p>
      ) : null}
    </div>
  );
}
