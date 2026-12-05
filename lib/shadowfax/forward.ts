import { shadowfaxFetch } from "@/lib/shadowfax/client";

export type ForwardServiceabilityResponse = {
  serviceable_pincodes?: number[] | string[];
  [key: string]: unknown;
};

export type ForwardOrderDetails = {
  id?: number;
  client_order_id?: string;
  awb_number?: string;
  status?: string;
  status_display?: string;
};

export type ForwardPlaceOrderPayload = {
  customer_details: {
    name: string;
    contact: string;
    address_line_1: string;
    city: string;
    pincode: number;
  };
  order_details: {
    client_order_id: string;
    product_value: number;
    payment_mode: "prepaid" | "cod";
    cod_amount: number;
    order_service?: string;
  };
  pickup_details: {
    pickup_type: "seller";
    name: string;
    contact: string;
    address_line_1: string;
    city: string;
    pincode: number;
  };
  return_details: {
    return_type: "seller";
    name: string;
    contact: string;
    address_line_1: string;
    city: string;
    pincode: number;
  };
  product_details: Array<{
    sku_name: string;
    sku_id: string;
    price: number;
    category: string;
  }>;
};

export async function checkForwardServiceability(pincodes: string[]) {
  const list = pincodes.map((p) => p.replace(/\D/g, "").slice(0, 6)).filter(Boolean).join(",");
  if (!list) {
    return { ok: false as const, message: "PIN required.", serviceable: false };
  }
  const result = await shadowfaxFetch<ForwardServiceabilityResponse>(
    `/v1/clients/serviceability/?service=marketplace&pincodes=${encodeURIComponent(list)}`,
    { method: "GET" },
  );
  if (!result.ok) {
    // Some Moodlys staging accounts return "Invalid Request" here while place-order still works.
    if (result.message === "Invalid Request" || result.status === 400) {
      return {
        ok: true as const,
        message: "Forward serviceability skipped (Shadowfax marketplace check unavailable).",
        serviceable: true,
        data: result.errors,
        skipped: true as const,
      };
    }
    return { ok: false as const, message: result.message, serviceable: false };
  }
  const normalized = pincodes.map((p) => p.replace(/\D/g, "").slice(0, 6));
  const data = result.data;
  const fromList = Array.isArray(data?.serviceable_pincodes)
    ? new Set(data.serviceable_pincodes.map((p) => String(p)))
    : new Set<string>();
  const serviceable = normalized.every((pin) => {
    if (fromList.has(pin)) return true;
    if (data && typeof data === "object" && pin in data) {
      const flag = (data as Record<string, unknown>)[pin];
      return flag === true || flag === "true" || flag === 1;
    }
    return fromList.size === 0;
  });
  return { ok: true as const, message: result.message, serviceable, data };
}

export async function placeForwardOrder(payload: ForwardPlaceOrderPayload) {
  return shadowfaxFetch<ForwardOrderDetails>("/v3/clients/orders/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function trackForwardOrder(awb: string) {
  const safe = encodeURIComponent(awb.trim());
  return shadowfaxFetch<unknown>(`/v4/clients/orders/${safe}/track/`, { method: "GET" });
}

export async function cancelForwardOrder(requestId: string, cancelRemarks: string) {
  return shadowfaxFetch<unknown>("/v3/clients/orders/cancel/", {
    method: "POST",
    body: JSON.stringify({ request_id: requestId, cancel_remarks: cancelRemarks }),
  });
}