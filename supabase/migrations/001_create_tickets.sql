-- AOGG support tickets. Run this migration in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  display_name text not null check (char_length(display_name) between 1 and 80),
  contact text not null check (char_length(contact) between 1 and 160),
  platform text not null check (platform in ('VRChat','Discord','Other')),
  category text not null check (category in ('Moderation report','Safety concern','Appeal','General support','Partnership enquiry')),
  subject text not null check (char_length(subject) between 1 and 120),
  details text not null check (char_length(details) between 20 and 4000),
  status text not null default 'Open' check (status in ('Open','In review','Resolved','Closed')),
  assigned_to text,
  internal_notes text not null default ''
);

create index if not exists tickets_created_at_idx on public.tickets (created_at desc);
create index if not exists tickets_status_idx on public.tickets (status);

create or replace function public.set_ticket_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tickets_set_updated_at on public.tickets;
create trigger tickets_set_updated_at
before update on public.tickets
for each row execute function public.set_ticket_updated_at();

alter table public.tickets enable row level security;

-- Remove broad defaults before defining narrowly scoped staff access.
revoke all on table public.tickets from anon, authenticated;
grant select, update on table public.tickets to authenticated;

drop policy if exists "AOGG admins can read tickets" on public.tickets;
create policy "AOGG admins can read tickets"
on public.tickets for select to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'aogg_role') = 'admin');

drop policy if exists "AOGG admins can update tickets" on public.tickets;
create policy "AOGG admins can update tickets"
on public.tickets for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'aogg_role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'aogg_role') = 'admin');

-- There is intentionally no anonymous insert/read policy.
-- The Edge Function uses the server-side service role to create tickets.
