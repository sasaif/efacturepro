-- eFacturePro · schéma Supabase + RLS
-- Exécuter dans l'éditeur SQL, puis créer le bucket privé "invoices"

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  company jsonb,
  stripe_customer_id text unique,
  stripe_subscription_id text,
  subscription_status text not null default 'free'
    check (subscription_status in ('free', 'active', 'canceled', 'past_due', 'premium')),
  subscription_plan text check (subscription_plan in ('monthly', 'yearly')),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  invoice_number text not null,
  profile text not null default 'en16931',
  seller_name text,
  buyer_name text,
  grand_total numeric(12, 2) not null default 0,
  currency text not null default 'EUR',
  issue_date date,
  payload jsonb not null default '{}'::jsonb,
  pdf_path text,
  xml_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  party jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invoices_user_created_idx on public.invoices (user_id, created_at desc);
create index if not exists clients_user_name_idx on public.clients (user_id, name);

-- Premium effectif (active, ou canceled encore dans la période, ou past_due + 3 jours)
create or replace function public.is_premium(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = uid
      and (
        p.subscription_status in ('active', 'premium')
        or (p.subscription_status = 'canceled' and p.current_period_end is not null and p.current_period_end > now())
        or (p.subscription_status = 'past_due' and p.current_period_end is not null and p.current_period_end > now() - interval '3 days')
      )
  );
$$;

alter table public.profiles enable row level security;
alter table public.invoices enable row level security;
alter table public.clients enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "invoices_select_own" on public.invoices;
drop policy if exists "invoices_insert_own" on public.invoices;
drop policy if exists "invoices_delete_own" on public.invoices;
create policy "invoices_select_own" on public.invoices
  for select using (auth.uid() = user_id and public.is_premium(auth.uid()));
create policy "invoices_insert_own" on public.invoices
  for insert with check (auth.uid() = user_id and public.is_premium(auth.uid()));
create policy "invoices_delete_own" on public.invoices
  for delete using (auth.uid() = user_id and public.is_premium(auth.uid()));

drop policy if exists "clients_select_own" on public.clients;
drop policy if exists "clients_insert_own" on public.clients;
drop policy if exists "clients_update_own" on public.clients;
drop policy if exists "clients_delete_own" on public.clients;
create policy "clients_select_own" on public.clients
  for select using (auth.uid() = user_id and public.is_premium(auth.uid()));
create policy "clients_insert_own" on public.clients
  for insert with check (auth.uid() = user_id and public.is_premium(auth.uid()));
create policy "clients_update_own" on public.clients
  for update using (auth.uid() = user_id and public.is_premium(auth.uid()));
create policy "clients_delete_own" on public.clients
  for delete using (auth.uid() = user_id and public.is_premium(auth.uid()));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', null)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
