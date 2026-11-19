-- Human-friendly order references: MD001, MD002, …

create sequence if not exists public.order_ref_seq start 1;

alter table public.orders
  add column if not exists order_ref text;

create unique index if not exists orders_order_ref_uidx on public.orders (order_ref)
  where order_ref is not null;

create or replace function public.assign_order_ref()
returns trigger
language plpgsql
as $$
begin
  if new.order_ref is null or new.order_ref = '' then
    new.order_ref := 'MD' || lpad(nextval('public.order_ref_seq')::text, 3, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists orders_assign_ref on public.orders;

create trigger orders_assign_ref
before insert on public.orders
for each row
execute function public.assign_order_ref();

-- Backfill existing rows (oldest = MD001)
with numbered as (
  select id, row_number() over (order by created_at asc, id asc) as n
  from public.orders
  where order_ref is null
)
update public.orders o
set order_ref = 'MD' || lpad(numbered.n::text, 3, '0')
from numbered
where o.id = numbered.id;

select setval(
  'public.order_ref_seq',
  coalesce(
  (select max((substring(order_ref from 3))::integer)
   from public.orders
   where order_ref ~ '^MD[0-9]+$'),
  0
)
);