/** Shadowfax forward + reverse logistics (staging vs production via base URL + token). */

export type ShadowfaxWarehouse = {
  name: string;
  contact: string;
  addressLine1: string;
  city: string;
  pincode: string;
};

/** Text that means "someone forgot to fill this in" rather than a real address. */
const PLACEHOLDER_PATTERN = /^(replace\b|your\b|todo|tbd|xxx+$|n\/?a$|-+$|example\b|placeholder\b)/i;

function looksLikePlaceholder(value: string) {
  return PLACEHOLDER_PATTERN.test(value.trim());
}

function warehouseFromEnv(prefix: "SHADOWFAX_PICKUP" | "SHADOWFAX_RETURN"): ShadowfaxWarehouse | null {
  const name = process.env[`${prefix}_NAME`]?.trim();
  const contact = process.env[`${prefix}_CONTACT`]?.trim()?.replace(/\D/g, "").slice(-10);
  const addressLine1 = process.env[`${prefix}_ADDRESS`]?.trim();
  const city = process.env[`${prefix}_CITY`]?.trim();
  const pincode = process.env[`${prefix}_PIN`]?.trim()?.replace(/\D/g, "").slice(0, 6);
  if (!name || !contact || contact.length !== 10 || !addressLine1 || !city || !pincode || pincode.length !== 6) {
    return null;
  }
  /**
   * Refuse obvious placeholders. Without this, a warehouse whose address reads
   * "Replace with your real dispatch address line" passes every structural
   * check and dispatches a courier to a non-existent pickup point.
   */
  if (looksLikePlaceholder(addressLine1) || addressLine1.length < 10) {
    return null;
  }
  return { name, contact, addressLine1, city, pincode };
}

export function shadowfaxConfig() {
  const enabled = process.env.SHADOWFAX_ENABLED === "true";
  const token = process.env.SHADOWFAX_API_TOKEN?.trim() ?? "";
  const baseUrl = (process.env.SHADOWFAX_BASE_URL?.trim() || "https://dale.staging.shadowfax.in/api").replace(
    /\/$/,
    "",
  );
  const pickup = warehouseFromEnv("SHADOWFAX_PICKUP");
  const returnWarehouse = warehouseFromEnv("SHADOWFAX_RETURN") ?? pickup;
  const autoDispatchOnFulfill = process.env.SHADOWFAX_AUTO_DISPATCH !== "false";
  const webhookSecret = process.env.SHADOWFAX_WEBHOOK_SECRET?.trim() ?? "";

  return {
    enabled: enabled && Boolean(token),
    token,
    baseUrl,
    pickup,
    returnWarehouse,
    autoDispatchOnFulfill,
    webhookSecret,
  };
}

export function isShadowfaxReady() {
  const cfg = shadowfaxConfig();
  return cfg.enabled && Boolean(cfg.pickup) && Boolean(cfg.returnWarehouse);
}