-- MOODLYS orders. Run in the Supabase SQL editor.
-- Service role bypasses RLS; the anon key must not write this table.

create type public.order_status as enum (
  'enquiry',
  'pending_payment',
  'paid',
  'cancelled',
  'failed'
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status public.order_status not null default 'enquiry',
  source text not null default 'checkout',
  customer_name text not null,
  mobile text not null,
  email text not null,
  address text not null,
  city text not null,
  state text not null,
  pin text not null,
  items jsonb not null default '[]'::jsonb,
  bundles jsonb not null default '[]'::jsonb,
  subtotal_paise integer not null,
  savings_paise integer not null default 0,
  delivery_paise integer,
  total_paise integer,
  delivery_label text,
  free_delivery_applied boolean not null default false,
  payment_provider text not null default 'none',
  razorpay_order_id text,
  razorpay_payment_id text,
  notes text
);

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);
create index orders_email_idx on public.orders (email);

create or replace function public.set_orders_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_set_updated_at
before update on public.orders
for each row
execute procedure public.set_orders_updated_at();

alter table public.orders enable row level security;
