-- Optional Supabase PostgreSQL schema for a future cloud-sync version.
-- V1.0 browser app uses localStorage and DOES NOT connect to these tables.
create extension if not exists pgcrypto;
create table if not exists public.astrology_rules (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null,
 category text not null,
 planet text,
 house smallint check (house between 1 and 12),
 sign smallint check (sign between 0 and 11),
 prediction_text text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.customers (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null,
 birth_date date,
 birth_time time,
 utc_offset text,
 latitude double precision,
 longitude double precision,
 chart jsonb,
 created_at timestamptz not null default now()
);
create table if not exists public.prediction_reports (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 customer_id uuid references public.customers(id) on delete set null,
 customer_name text not null,
 chart jsonb not null,
 matched_rules jsonb not null default '[]'::jsonb,
 created_at timestamptz not null default now()
);
alter table public.astrology_rules enable row level security;
alter table public.customers enable row level security;
alter table public.prediction_reports enable row level security;
create policy "owner manages rules" on public.astrology_rules for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "owner manages customers" on public.customers for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "owner manages reports" on public.prediction_reports for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create index if not exists astrology_rules_owner on public.astrology_rules(user_id);
create index if not exists customers_owner on public.customers(user_id);
create index if not exists reports_owner on public.prediction_reports(user_id);
