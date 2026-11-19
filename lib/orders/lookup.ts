import type { StoredOrder } from "@/lib/orders";

export {
  isFullUuid,
  isMoodlysOrderRef,
  isValidOrderReference,
  normalizeOrderReference,
  parseOrderReferenceLookup,
  getOrderReference,
} from "@/lib/orders/reference";

export function orderMatchesGuestProof(order: StoredOrder, email: string, mobile: string) {
  const emailOk = email && order.email.toLowerCase() === email.toLowerCase();
  const digits = mobile.replace(/\D/g, "").slice(-10);
  const mobileOk = digits.length === 10 && order.mobile.replace(/\D/g, "").slice(-10) === digits;
  return emailOk || mobileOk;
}