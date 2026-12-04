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
    fbq?: (...args: unknown[]) => void;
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
  window.fbq?.("track", "ViewContent", {
    content_ids: [input.itemId],
    content_type: "product",
    value,
    currency: "INR",
  });
}

export function trackAddToCart(item: AnalyticsItem) {
  const value = paiseToInr(item.pricePaise * item.quantity);
  window.gtag?.("event", "add_to_cart", {
    currency: "INR",
    value,
    items: toGa4Items([item]),
  });
  window.fbq?.("track", "AddToCart", {
    content_ids: [item.itemId],
    content_type: "product",
    value,
    currency: "INR",
  });
}

export function trackBeginCheckout(input: { valuePaise: number; items: AnalyticsItem[] }) {
  const value = paiseToInr(input.valuePaise);
  window.gtag?.("event", "begin_checkout", {
    currency: "INR",
    value,
    items: toGa4Items(input.items),
  });
  window.fbq?.("track", "InitiateCheckout", {
    content_ids: input.items.map((i) => i.itemId),
    content_type: "product",
    value,
    currency: "INR",
    num_items: input.items.reduce((sum, i) => sum + i.quantity, 0),
  });
}

export function trackPurchase(input: {
  orderId: string;
  valuePaise: number;
  items: AnalyticsItem[];
}) {
  const value = paiseToInr(input.valuePaise);
  window.gtag?.("event", "purchase", {
    transaction_id: input.orderId,
    currency: "INR",
    value,
    items: toGa4Items(input.items),
  });
  const eventID = input.orderId;
  window.fbq?.("track", "Purchase", {
    content_ids: input.items.map((i) => i.itemId),
    content_type: "product",
    value,
    currency: "INR",
    order_id: eventID,
  }, { eventID });
}