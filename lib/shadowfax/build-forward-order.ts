import { products } from "@/lib/config/product";
import { shadowfaxConfig } from "@/lib/config/shadowfax";
import type { StoredOrder } from "@/lib/orders";
import { getOrderReference } from "@/lib/orders/reference";
import type { ForwardPlaceOrderPayload } from "@/lib/shadowfax/forward";

function cityForApi(city: string) {
  return city.trim().toUpperCase() || "INDIA";
}

export function buildForwardOrderPayload(order: StoredOrder): ForwardPlaceOrderPayload | { error: string } {
  const cfg = shadowfaxConfig();
  const pickup = cfg.pickup;
  const returnWarehouse = cfg.returnWarehouse;
  if (!pickup || !returnWarehouse) {
    return { error: "Shadowfax pickup/return warehouse env is incomplete." };
  }

  const clientOrderId = getOrderReference(order) || order.id;
  const pin = order.pin.replace(/\D/g, "").slice(0, 6);
  if (pin.length !== 6) {
    return { error: "Order PIN is invalid for Shadowfax." };
  }

  const productValueRupees = Math.max(1, Math.round((order.subtotal_paise ?? 0) / 100));
  const isCod = order.payment_provider === "cod";
  const totalRupees = Math.max(0, Math.round((order.total_paise ?? productValueRupees * 100) / 100));
  const codAmount = isCod ? totalRupees : 0;

  const productDetails = order.items.map((line) => {
    const product = products.find((p) => p.id === line.productId);
    const unitRupees = Math.round((product?.pricePaise ?? line.mrpPaise) / 100);
    return {
      sku_name: line.name,
      sku_id: product?.sku ?? line.productId,
      price: unitRupees,
      category: "Confectionery",
    };
  });

  if (productDetails.length === 0) {
    return { error: "Order has no line items for Shadowfax." };
  }

  return {
    customer_details: {
      name: order.customer_name,
      contact: order.mobile.replace(/\D/g, "").slice(-10),
      address_line_1: order.address,
      city: cityForApi(order.city),
      pincode: Number(pin),
    },
    order_details: {
      client_order_id: clientOrderId,
      product_value: productValueRupees,
      payment_mode: isCod ? "cod" : "prepaid",
      cod_amount: codAmount,
      order_service: "Regular",
    },
    pickup_details: {
      pickup_type: "seller",
      name: pickup.name,
      contact: pickup.contact,
      address_line_1: pickup.addressLine1,
      city: cityForApi(pickup.city),
      pincode: Number(pickup.pincode),
    },
    return_details: {
      return_type: "seller",
      name: returnWarehouse.name,
      contact: returnWarehouse.contact,
      address_line_1: returnWarehouse.addressLine1,
      city: cityForApi(returnWarehouse.city),
      pincode: Number(returnWarehouse.pincode),
    },
    product_details: productDetails,
  };
}