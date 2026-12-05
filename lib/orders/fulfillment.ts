export type FulfillmentStatus = "processing" | "shipped" | "delivered" | null;

export function fulfillmentStatusLabel(status: string | null | undefined) {
  switch (status) {
    case "processing":
      return "With courier";
    case "shipped":
      return "Shipped";
    case "delivered":
      return "Delivered";
    case "cancelled_courier":
      return "Courier cancelled";
    default:
      return null;
  }
}