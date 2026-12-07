-- Coupon support for checkout.
-- FIRSTMOOD and future codes: the amount charged is always recomputed on the
-- server, these columns simply record what was applied for reconciliation,
-- support, and the first-order check.

alter table public.orders
  add column if not exists coupon_code text,
  add column if not exists discount_paise integer not null default 0;

-- Faster first-order lookups (coupon eligibility checks email OR mobile).
create index if not exists orders_coupon_email_idx
  on public.orders (lower(email));

create index if not exists orders_coupon_mobile_idx
  on public.orders (mobile);
