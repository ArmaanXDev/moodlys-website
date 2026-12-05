import { shadowfaxFetch } from "@/lib/shadowfax/client";

export type ReversePlaceOrderPayload = {
  customer_details: {
    name: string;
    contact: string;
    address: string;
    city: string;
    pincode: number;
  };
  return_details: {
    return_type: "origin";
    name: string;
    address: string;
    pincode: number;
    contact?: string;
  };
  order_details: {
    client_order_id: string;
  };
  sku_details: Array<{
    sku_name: string;
    price: number;
    return_reason: string;
  }>;
};

export type ReverseOrderDetails = {
  awb_number?: string;
  client_order_id?: string;
  status?: string;
};

export async function checkReverseServiceability(pincodes: string[]) {
  const list = pincodes.map((p) => p.replace(/\D/g, "").slice(0, 6)).filter(Boolean).join(",");
  if (!list) {
    return { ok: false as const, message: "PIN required.", serviceable: false };
  }
  const result = await shadowfaxFetch<unknown>(
    `/v1/clients/serviceability/?service=customer_pickup&pincodes=${encodeURIComponent(list)}`,
    { method: "GET" },
  );
  if (!result.ok) {
    return { ok: false as const, message: result.message, serviceable: false };
  }
  const data = result.data as { serviceable_pincodes?: Array<number | string> } | undefined;
  const raw = data?.serviceable_pincodes ?? [];
  const serviceableSet = new Set(raw.map((p) => String(p)));
  const serviceable = pincodes.every((p) => serviceableSet.has(p.replace(/\D/g, "").slice(0, 6)));
  return { ok: true as const, message: result.message, serviceable, data: result.data };
}

export async function placeReversePickupOrder(payload: ReversePlaceOrderPayload) {
  return shadowfaxFetch<ReverseOrderDetails>("/v1/clients/pickup/orders/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function trackReverseOrder(awb: string) {
  const safe = encodeURIComponent(awb.trim());
  return shadowfaxFetch<unknown>(`/v4/clients/requests/${safe}`, { method: "GET" });
}