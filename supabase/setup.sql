-- My Astrology AI: run once in Supabase → SQL Editor → New query → Run.
-- One encrypted row per signed-in user. The app encrypts the data on the device before sending it.
create table if not exists public.vault (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data text not null,
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.vault enable row level security;

drop policy if exists "owner only" on public.vault;
create policy "owner only" on public.vault
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.vault from anon;
grant select, insert, update on public.vault to authenticated;
