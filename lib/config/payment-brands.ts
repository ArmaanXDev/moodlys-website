export type PaymentBrand = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** Primary marks shown beside Razorpay (brand assets in /public/payments). */
export const checkoutPaymentBrands: PaymentBrand[] = [
  { src: "/payments/upi.png", alt: "UPI — Unified Payments Interface", width: 140, height: 56 },
  { src: "/payments/visa.png", alt: "Visa", width: 72, height: 48 },
  { src: "/payments/mastercard.png", alt: "Mastercard", width: 72, height: 52 },
];

export const checkoutPaymentMoreBrands: PaymentBrand[] = [
  { src: "/payments/amex.png", alt: "American Express", width: 100, height: 56 },
  { src: "/payments/google-pay.png", alt: "Google Pay", width: 80, height: 80 },
  { src: "/payments/phonepe.png", alt: "PhonePe", width: 120, height: 80 },
  { src: "/payments/paytm.png", alt: "Paytm", width: 100, height: 53 },
];