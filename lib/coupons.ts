/**
 * Discount codes.
 *
 * Codes are validated on the server only (`/api/orders`). The browser may show a
 * "₹25 off" hint, but the amount actually charged is always recomputed from this
 * file plus the customer's order history.
 */

export type Coupon = {
  code: string;
  /** Flat amount off the subtotal, in paise. */
  amountOffPaise: number;
  /** Minimum subtotal required, inclusive (₹358 qualifies at exactly ₹358). */
  minSubtotalPaise: number;
  /** Only valid if the customer has no prior order. */
  firstOrderOnly: boolean;
  label: string;
  /** Shown to the customer when the code cannot be applied. */
  ineligibleMessage: string;
};

/**
 * FIRSTMOOD — ₹25 off, first order only, on subtotals of ₹358 or more.
 *
 * ₹358 is the Duo price, and it qualifies. The threshold is inclusive, so the
 * Duo — the cheapest pack that should qualify — actually gets the discount.
 * A single bar at ₹179 still does not.
 */
export const coupons: readonly Coupon[] = [
  {
    code: "FIRSTMOOD",
    amountOffPaise: 2500,
    minSubtotalPaise: 35800,
    firstOrderOnly: true,
    label: "₹25 off your first order",
    ineligibleMessage: "FIRSTMOOD is valid on first orders of ₹358 or more.",
  },
] as const;

export function findCoupon(input: string): Coupon | undefined {
  const code = input.trim().toUpperCase();
  if (!code) return undefined;
  return coupons.find((coupon) => coupon.code === code);
}

export type CouponCheck = {
  ok: boolean;
  /** Amount actually applied, 0 when rejected. */
  amountOffPaise: number;
  message: string;
  coupon?: Coupon;
};

/**
 * Pure eligibility check. The caller is responsible for supplying whether the
 * customer already has an order (`hasPriorOrder`).
 */
export function evaluateCoupon(input: {
  code: string;
  subtotalPaise: number;
  hasPriorOrder: boolean;
}): CouponCheck {
  const coupon = findCoupon(input.code);

  if (!coupon) {
    return { ok: false, amountOffPaise: 0, message: "That code is not valid." };
  }

  // Inclusive: a subtotal of exactly ₹358 qualifies.
  if (input.subtotalPaise < coupon.minSubtotalPaise) {
    return {
      ok: false,
      amountOffPaise: 0,
      coupon,
      message: `Spend ₹${coupon.minSubtotalPaise / 100} or more to use ${coupon.code}.`,
    };
  }

  if (coupon.firstOrderOnly && input.hasPriorOrder) {
    return {
      ok: false,
      amountOffPaise: 0,
      coupon,
      message: `${coupon.code} is for first orders only.`,
    };
  }

  // Never discount below zero.
  const amountOffPaise = Math.min(coupon.amountOffPaise, input.subtotalPaise);

  return {
    ok: true,
    amountOffPaise,
    coupon,
    message: `${coupon.code} applied — ₹${amountOffPaise / 100} off.`,
  };
}
