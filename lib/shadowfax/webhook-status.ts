/** Map Shadowfax callback / API status to MOODLYS fulfillment_status. */

export function fulfillmentFromShadowfaxEvent(status?: string | null, statusId?: string | null) {
  const key = (statusId || status || "").toLowerCase().trim();

  if (key === "delivered" || key === "rts_d" || key.includes("delivered")) {
    return "delivered" as const;
  }

  if (
    [
      "picked",
      "ofd",
      "assigned_for_delivery",
      "recd_at_fwd_hub",
      "recd_at_fwd_dc",
      "out for delivery",
    ].some((s) => key.includes(s.replace(/\s/g, "_")) || key === s)
  ) {
    return "shipped" as const;
  }

  if (key === "new" || key.includes("assigned_for_pickup") || key.includes("assigned_for_seller")) {
    return "processing" as const;
  }

  if (key.includes("cancel")) {
    return "cancelled_courier" as const;
  }

  return null;
}