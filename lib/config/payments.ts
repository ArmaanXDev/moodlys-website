export type PaymentProviderId = "none" | "razorpay" | "stripe";

export function isRazorpayServerReady() {
  return Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim());
}

export function isPaymentReady() {
  return Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim());
}

export const paymentConfig = {
  provider: (isRazorpayServerReady() ? "razorpay" : "none") as PaymentProviderId,
  get ready() {
    return isRazorpayServerReady();
  },
};
