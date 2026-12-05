import type { BundleLine, CartItem } from "@/lib/cart";

export type OrderStatus = "enquiry" | "pending_payment" | "paid" | "cancelled" | "failed";

export type OrderLine = {
  productId: string;
  name: string;
  slug: string;
  quantity: number;
  mrpPaise: number;
};

export type CheckoutEnquiryInput = {
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  items: CartItem[];
};

export type StoredOrder = {
  id: string;
  /** Customer-facing ref (MD001) when migration 005 is applied */
  order_ref?: string | null;
  status: OrderStatus;
  payment_provider?: string;
  fulfillment_status?: string | null;
  shipped_at?: string | null;
  tracking_ref?: string | null;
  courier_partner?: string | null;
  shadowfax_status?: string | null;
  shadowfax_reverse_awb?: string | null;
  customer_whatsapp_wamid?: string | null;
  whatsapp_delivery_status?: string | null;
  user_id?: string | null;
  customer_name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  items: OrderLine[];
  bundles: BundleLine[];
  subtotal_paise: number;
  savings_paise: number;
  delivery_paise: number | null;
  total_paise: number | null;
  delivery_label: string;
  free_delivery_applied: boolean;
  created_at: string;
};

export type RazorpayCheckoutPayload = {
  keyId: string;
  orderId: string;
  amount: number;
  currency: "INR";
};

export type OrderSubmitResult =
  | {
      ok: true;
      stored: boolean;
      emailed: boolean;
      whatsapped: boolean;
      sheeted: boolean;
      paid: boolean;
      id: string | null;
      ref: string | null;
      razorpay: RazorpayCheckoutPayload | null;
      message: string;
    }
  | {
      ok: false;
      stored: false;
      emailed: false;
      whatsapped: false;
      sheeted: false;
      paid: false;
      id: null;
      ref: null;
      razorpay: null;
      message: string;
      errors: string[];
    };
