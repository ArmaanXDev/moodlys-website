export type PaymentProviderId = "none" | "razorpay" | "stripe";

export function isRazorpayServerReady() {
  return Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim());
}

export function isPaymentReady() {
  return Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || process.env.RAZORPAY_KEY_ID?.trim(),
  );
}

/** Razorpay-hosted checkout script (use v1 path; `/checkout.js` fails to load). */
export const RAZORPAY_CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

export const paymentConfig = {
  provider: (isRazorpayServerReady() ? "razorpay" : "none") as PaymentProviderId,
  get ready() {
    return isRazorpayServerReady();
  },
};
