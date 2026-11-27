-- IDEVA Living — admin panel / content management
-- Run once in Supabase → SQL Editor. Safe to re-run.

-- 1. Who may edit the site ------------------------------------------------
create table if not exists public.admins (
  email text primary key
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;
alter table public.admins enable row level security;

-- 2. Site content ---------------------------------------------------------
-- One row per product / collection / project / article, plus one 'settings' row.
create table if not exists public.entries (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('settings','collection','product','project','article')),
  slug       text not null,
  data       jsonb not null default '{}'::jsonb,
  sort       integer not null default 0,
  published  boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (kind, slug)
);

alter table public.entries enable row level security;

drop policy if exists "content is readable" on public.entries;
create policy "content is readable" on public.entries
  for select to anon, authenticated using (true);

drop policy if exists "admins manage content" on public.entries;
create policy "admins manage content" on public.entries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.entries to anon, authenticated;
grant insert, update, delete on public.entries to authenticated;

create index if not exists entries_kind_sort_idx on public.entries (kind, sort);

-- 3. Admins can read and manage enquiries ---------------------------------
drop policy if exists "admins read inquiries" on public.inquiries;
create policy "admins read inquiries" on public.inquiries
  for select to authenticated using (public.is_admin());

drop policy if exists "admins update inquiries" on public.inquiries;
create policy "admins update inquiries" on public.inquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins delete inquiries" on public.inquiries;
create policy "admins delete inquiries" on public.inquiries
  for delete to authenticated using (public.is_admin());

grant select, update, delete on public.inquiries to authenticated;

-- 4. Image uploads (public bucket "media") --------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins update media" on storage.objects;
create policy "admins update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- 5. Add yourself as an admin (change the email, then run) -----------------
-- insert into public.admins (email) values ('you@example.com') on conflict do nothing;
