-- Link checkout orders to Supabase Auth users; allow signed-in users to read their own rows.

alter table public.orders
  add column if not exists user_id uuid references auth.users (id) on delete set null;

create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);

create policy orders_select_own
  on public.orders
  for select
  to authenticated
  using (user_id = auth.uid());
