-- Optional guest tracking OTP audit table.
-- Guest tracking still works with signed cookies if this table is not applied.
-- Run in the Supabase SQL editor only after approval.

create table if not exists public.order_guest_verifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  mobile text not null,
  otp_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists order_guest_verifications_order_id_idx
  on public.order_guest_verifications (order_id, created_at desc);

alter table public.order_guest_verifications enable row level security;
