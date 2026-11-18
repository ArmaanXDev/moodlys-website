import { createAdminClient } from "@/lib/supabase/admin";

export async function persistCustomerWhatsappWamid(orderId: string, wamid: string | null) {
  if (!wamid) return;
  const supabase = createAdminClient();
  if (!supabase) return;
  await supabase.from("orders").update({ customer_whatsapp_wamid: wamid }).eq("id", orderId);
}

export async function persistWhatsappDeliveryStatus(wamid: string, status: string) {
  const supabase = createAdminClient();
  if (!supabase) return;
  await supabase.from("orders").update({ whatsapp_delivery_status: status }).eq("customer_whatsapp_wamid", wamid);
}