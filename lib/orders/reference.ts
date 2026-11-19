import type { StoredOrder } from "@/lib/orders";

/** MOODLYS customer-facing ref, e.g. MD001 */
export function isMoodlysOrderRef(value: string) {
  return /^MD\d{3,}$/i.test(value.trim());
}

export function isFullUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export function normalizeOrderReference(value: string) {
  const trimmed = value.trim();
  const compact = trimmed.replace(/\s/g, "").toUpperCase();
  if (/^MD\d+$/i.test(compact)) return compact;
  return trimmed.replace(/[^a-fA-F0-9-]/g, "").trim();
}

export function isValidOrderReference(value: string) {
  const norm = normalizeOrderReference(value);
  if (!norm) return false;
  if (isFullUuid(norm)) return true;
  if (isMoodlysOrderRef(norm)) return true;
  return /^[a-f0-9]{8,}$/i.test(norm);
}

export type OrderReferenceLookup =
  | { kind: "uuid"; value: string }
  | { kind: "order_ref"; value: string }
  | { kind: "uuid_prefix"; value: string };

export function parseOrderReferenceLookup(raw: string): OrderReferenceLookup | null {
  const reference = normalizeOrderReference(raw);
  if (!reference || !isValidOrderReference(reference)) return null;
  if (isFullUuid(reference)) return { kind: "uuid", value: reference };
  if (isMoodlysOrderRef(reference)) return { kind: "order_ref", value: reference.toUpperCase() };
  return { kind: "uuid_prefix", value: reference.toLowerCase() };
}

export function getOrderReference(order: Pick<StoredOrder, "id" | "order_ref">) {
  const stored = order.order_ref?.trim().toUpperCase();
  if (stored && isMoodlysOrderRef(stored)) return stored;
  return order.id.slice(0, 8).toUpperCase();
}