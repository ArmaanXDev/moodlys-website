"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { products } from "@/lib/config/product";
import {
  calculateTotals,
  CART_STORAGE_KEY,
  clampQuantity,
  type CartItem,
  type CartTotals,
} from "@/lib/cart";
import { normalizePinCode } from "@/lib/config/shipping";

type StoredCart = {
  items: CartItem[];
  destinationPin: string;
};

type CartContextValue = {
  items: CartItem[];
  totals: CartTotals;
  itemCount: number;
  destinationPin: string;
  setDestinationPin: (pin: string) => void;
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
  hydrated: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [destinationPin, setPin] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredCart | CartItem[];
        if (Array.isArray(parsed)) {
          setItems(normalizeItems(parsed));
        } else if (parsed && Array.isArray(parsed.items)) {
          setItems(normalizeItems(parsed.items));
          setPin(normalizePinCode(parsed.destinationPin || ""));
        }
      }
    } catch {
      setItems([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: StoredCart = { items, destinationPin };
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  }, [items, destinationPin, hydrated]);

  const addItem = useCallback((productId: string, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (existing) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: clampQuantity(item.quantity + quantity) }
            : item,
        );
      }
      return [...current, { productId, quantity: clampQuantity(quantity) }];
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: clampQuantity(quantity) }
          : item,
      ),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const setDestinationPin = useCallback((pin: string) => {
    setPin(normalizePinCode(pin));
  }, []);

  const totals = useMemo(
    () => calculateTotals(items, products, destinationPin),
    [items, destinationPin],
  );
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      totals,
      itemCount,
      destinationPin,
      setDestinationPin,
      addItem,
      setQuantity,
      removeItem,
      clear,
      hydrated,
    }),
    [items, totals, itemCount, destinationPin, setDestinationPin, addItem, setQuantity, removeItem, clear, hydrated],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function normalizeItems(parsed: CartItem[]) {
  return parsed
    .filter((item) => products.some((product) => product.id === item.productId))
    .map((item) => ({
      productId: item.productId,
      quantity: clampQuantity(item.quantity),
    }));
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
