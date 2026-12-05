import { products } from "@/lib/config/product";
import { shadowfaxConfig } from "@/lib/config/shadowfax";
import type { StoredOrder } from "@/lib/orders";
import { getOrderReference } from "@/lib/orders/reference";
import type { ReversePlaceOrderPayload } from "@/lib/shadowfax/reverse";

export function buildReversePickupPayload(
  order: StoredOrder,
  returnReason: string,
): ReversePlaceOrderPayload | { error: string } {
  const cfg = shadowfaxConfig();
  const warehouse = cfg.returnWarehouse ?? cfg.pickup;
  if (!warehouse) {
    return { error: "Shadowfax return warehouse env is incomplete." };
  }

  const pin = order.pin.replace(/\D/g, "").slice(0, 6);
  if (pin.length !== 6) {
    return { error: "Customer PIN is invalid." };
  }

  const clientOrderId = `${getOrderReference(order) || order.id}-RET`;
  const line = order.items[0];
  const product = line ? products.find((p) => p.id === line.productId) : undefined;
  const unitRupees = Math.round((product?.pricePaise ?? line?.mrpPaise ?? order.subtotal_paise) / 100) || 179;

  return {
    customer_details: {
      name: order.customer_name,
      contact: order.mobile.replace(/\D/g, "").slice(-10),
      address: order.address,
      city: order.city,
      pincode: Number(pin),
    },
    return_details: {
      return_type: "origin",
      name: warehouse.name,
      address: warehouse.addressLine1,
      pincode: Number(warehouse.pincode),
      contact: warehouse.contact,
    },
    order_details: {
      client_order_id: clientOrderId,
    },
    sku_details: [
      {
        sku_name: line?.name ?? "MOODLYS Study Survivor",
        price: unitRupees,
        return_reason: returnReason.slice(0, 200) || "Damaged in transit",
      },
    ],
  };
}