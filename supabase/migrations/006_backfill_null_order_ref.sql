-- Run if account/track still shows hex refs — assigns MD### to rows with null order_ref.

with maxn as (
  select coalesce(max((substring(order_ref from 3))::integer), 0) as m
  from public.orders
  where order_ref ~ '^MD[0-9]+$'
),
numbered as (
  select o.id, row_number() over (order by o.created_at asc, o.id asc) + (select m from maxn) as n
  from public.orders o
  where o.order_ref is null or trim(o.order_ref) = ''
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