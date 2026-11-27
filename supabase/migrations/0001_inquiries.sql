-- IDEVA Living — website inquiries (leads)
create table if not exists public.inquiries (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  intent        text not null check (intent in ('consultation','quotation','sample','catalogue','general')),
  name          text not null,
  company       text,
  email         text not null,
  phone         text,
  customer_type text,
  project_type  text,
  collection    text,
  finish        text,
  location      text,
  requirements  text,
  message       text,
  samples       text[] not null default '{}',
  source_page   text,
  consent       boolean not null default false,
  status        text not null default 'new'
);

alter table public.inquiries enable row level security;

-- Newer Supabase projects don't grant table access to API roles by default.
-- Insert only: the public key can never read leads.
grant insert on public.inquiries to anon, authenticated;

-- The website may only INSERT. Nobody can read leads with the public key;
-- view them in the Supabase dashboard (or with the service role).
create policy "website can submit inquiries"
  on public.inquiries for insert
  to anon, authenticated
  with check (consent = true and char_length(name) between 1 and 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
