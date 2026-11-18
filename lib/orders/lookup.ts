import type { StoredOrder } from "@/lib/orders";

export function normalizeOrderReference(value: string) {
  return value.replace(/[^a-fA-F0-9-]/g, "").trim();
}

export function isFullUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function orderMatchesGuestProof(order: StoredOrder, email: string, mobile: string) {
  const emailOk = email && order.email.toLowerCase() === email.toLowerCase();
  const digits = mobile.replace(/\D/g, "").slice(-10);
  const mobileOk = digits.length === 10 && order.mobile.replace(/\D/g, "").slice(-10) === digits;
  return emailOk || mobileOk;
}