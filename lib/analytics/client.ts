type AnalyticsItem = {
  itemId: string;
  itemName: string;
  quantity: number;
  pricePaise: number;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function paiseToInr(paise: number) {
  return Math.round(paise) / 100;
}

function toGa4Items(items: AnalyticsItem[]) {
  return items.map((item) => ({
    item_id: item.itemId,
    item_name: item.itemName,
    quantity: item.quantity,
    price: paiseToInr(item.pricePaise),
  }));
}

/**
 * GA4 / dataLayer events.
 *
 * These all go through `window.gtag`, which is defined by the GTM dataLayer
 * bootstrap. The equivalent Meta pixel (`fbq`) calls were removed along with the
 * pixel itself — leaving them would have kept Meta-shaped payloads (content_ids,
 * content_type) in the bundle for an integration that no longer exists.
 */

export function trackViewItem(input: {
  itemId: string;
  itemName: string;
  pricePaise: number;
}) {
  const value = paiseToInr(input.pricePaise);
  window.gtag?.("event", "view_item", {
    currency: "INR",
    value,
    items: [
      {
        item_id: input.itemId,
        item_name: input.itemName,
        quantity: 1,
        price: value,
      },
    ],
  });
}

export function trackAddToCart(item: AnalyticsItem) {
  window.gtag?.("event", "add_to_cart", {
    currency: "INR",
    value: paiseToInr(item.pricePaise * item.quantity),
    items: toGa4Items([item]),
  });
}

export function trackBeginCheckout(input: { valuePaise: number; items: AnalyticsItem[] }) {
  window.gtag?.("event", "begin_checkout", {
    currency: "INR",
    value: paiseToInr(input.valuePaise),
    items: toGa4Items(input.items),
  });
}

export function trackPurchase(input: {
  orderId: string;
  valuePaise: number;
  items: AnalyticsItem[];
}) {
  window.gtag?.("event", "purchase", {
    transaction_id: input.orderId,
    currency: "INR",
    value: paiseToInr(input.valuePaise),
    items: toGa4Items(input.items),
  });
}
