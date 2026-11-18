-- Fulfillment + WhatsApp delivery tracking (run in Supabase SQL editor).

alter table public.orders
  add column if not exists fulfillment_status text,
  add column if not exists shipped_at timestamptz,
  add column if not exists tracking_ref text,
  add column if not exists customer_whatsapp_wamid text,
  add column if not exists whatsapp_delivery_status text;

create index if not exists orders_fulfillment_status_idx
  on public.orders (fulfillment_status)
  where fulfillment_status is not null;

create index if not exists orders_customer_whatsapp_wamid_idx
  on public.orders (customer_whatsapp_wamid)
  where customer_whatsapp_wamid is not null;