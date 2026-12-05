import { isShadowfaxReady } from "@/lib/config/shadowfax";
import type { StoredOrder } from "@/lib/orders";
import { buildForwardOrderPayload } from "@/lib/shadowfax/build-forward-order";
import { checkForwardServiceability, placeForwardOrder } from "@/lib/shadowfax/forward";

export type ShadowfaxDispatchResult =
  | { ok: true; awb: string; status: string | null }
  | { ok: false; message: string };

export async function dispatchShadowfaxForwardOrder(order: StoredOrder): Promise<ShadowfaxDispatchResult> {
  if (!isShadowfaxReady()) {
    return { ok: false, message: "Shadowfax is not enabled or warehouse details are missing." };
  }

  const payload = buildForwardOrderPayload(order);
  if ("error" in payload) {
    return { ok: false, message: payload.error };
  }

  const serviceability = await checkForwardServiceability([String(payload.customer_details.pincode)]);
  if (!serviceability.ok) {
    return { ok: false, message: serviceability.message };
  }
  if (!serviceability.serviceable && !("skipped" in serviceability && serviceability.skipped)) {
    return { ok: false, message: "Delivery PIN is not serviceable via Shadowfax." };
  }

  const placed = await placeForwardOrder(payload);
  if (!placed.ok) {
    return { ok: false, message: placed.message };
  }

  const awb = placed.data?.awb_number?.trim();
  if (!awb) {
    return { ok: false, message: "Shadowfax did not return an AWB number." };
  }

  return { ok: true, awb, status: placed.data?.status ?? null };
}