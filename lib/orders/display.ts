export function orderStatusLabel(status: string, paymentProvider?: string | null) {
  if (status === "pending_payment" && paymentProvider === "cod") {
    return "COD — pay on delivery";
  }
  switch (status) {
    case "paid":
      return "Paid";
    case "pending_payment":
      return "Awaiting payment";
    case "enquiry":
      return "Enquiry";
    case "cancelled":
      return "Cancelled";
    case "failed":
      return "Failed";
    default:
      return status;
  }
}

export type OrderRow = {
  id: string;
  order_ref?: string | null;
  created_at: string;
  status: string;
  payment_provider?: string | null;
  fulfillment_status?: string | null;
  subtotal_paise: number;
  total_paise: number | null;
  delivery_label: string | null;
  items: unknown;
};
