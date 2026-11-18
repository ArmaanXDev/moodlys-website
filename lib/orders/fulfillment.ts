export type FulfillmentStatus = "processing" | "shipped" | "delivered" | null;

export function fulfillmentStatusLabel(status: string | null | undefined) {
  switch (status) {
    case "processing":
      return "Processing";
    case "shipped":
      return "Shipped";
    case "delivered":
      return "Delivered";
    default:
      return null;
  }
}