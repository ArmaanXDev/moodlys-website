-- Shadowfax forward + reverse logistics metadata on orders.

alter table public.orders
  add column if not exists courier_partner text,
  add column if not exists shadowfax_status text,
  add column if not exists shadowfax_reverse_awb text;

create index if not exists orders_tracking_ref_idx
  on public.orders (tracking_ref)
  where tracking_ref is not null;

create index if not exists orders_shadowfax_reverse_awb_idx
  on public.orders (shadowfax_reverse_awb)
  where shadowfax_reverse_awb is not null;