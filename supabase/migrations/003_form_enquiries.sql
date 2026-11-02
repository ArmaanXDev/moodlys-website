-- Wholesale and contact form submissions (service role only).

create table if not exists public.form_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null check (type in ('wholesale', 'contact')),
  payload jsonb not null,
  email_sent boolean not null default false,
  resend_message_id text
);

create index if not exists form_enquiries_created_at_idx on public.form_enquiries (created_at desc);
create index if not exists form_enquiries_type_idx on public.form_enquiries (type);

alter table public.form_enquiries enable row level security;
