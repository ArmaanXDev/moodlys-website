import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { readStatusCookie, statusCookieName } from "@/lib/security/guest-otp";
import { orderStatusLabel } from "@/lib/orders/display";

export async function GET() {
  const jar = await cookies();
  const orderId = readStatusCookie(jar.get(statusCookieName())?.value);
  if (!orderId) {
    return NextResponse.json({ ok: false, message: "Sign in or verify your order to view status." }, { status: 401 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Status is unavailable right now." }, { status: 503 });
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, created_at, status, items, subtotal_paise, total_paise, delivery_label")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ ok: false, message: "Status is unavailable right now." }, { status: 404 });
  }

  const items = Array.isArray(order.items)
    ? (order.items as { name?: string; quantity?: number }[]).map((item) => ({
        name: item.name ?? "Item",
        quantity: item.quantity ?? 1,
      }))
    : [];

  return NextResponse.json({
    ok: true,
    order: {
      id: order.id,
      created_at: order.created_at,
      status: order.status,
      statusLabel: orderStatusLabel(String(order.status)),
      items,
      subtotal_paise: order.subtotal_paise,
      total_paise: order.total_paise,
      delivery_label: order.delivery_label,
    },
  });
}
