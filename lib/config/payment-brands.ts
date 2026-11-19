export type PaymentBrand = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** Primary marks shown beside Razorpay (SVG assets in /public/payments). */
export const checkoutPaymentBrands: PaymentBrand[] = [
  { src: "/payments/upi.svg", alt: "UPI — Unified Payments Interface", width: 140, height: 56 },
  { src: "/payments/visa.svg", alt: "Visa", width: 72, height: 48 },
  { src: "/payments/mastercard.svg", alt: "Mastercard", width: 72, height: 52 },
];

export const checkoutPaymentMoreBrands: PaymentBrand[] = [
  { src: "/payments/amex.svg", alt: "American Express", width: 100, height: 56 },
  { src: "/payments/google-pay.svg", alt: "Google Pay", width: 80, height: 80 },
  { src: "/payments/phonepe.svg", alt: "PhonePe", width: 120, height: 80 },
  { src: "/payments/paytm.svg", alt: "Paytm", width: 100, height: 53 },
];