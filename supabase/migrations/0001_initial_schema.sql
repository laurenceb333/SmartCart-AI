-- SmartCart AI initial schema. Apply to a new Supabase project.
create extension if not exists pgcrypto;

create type public.planning_period as enum ('daily','weekly','monthly');
create type public.subscription_plan as enum ('free','plus','premium','family');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  household_name text,
  dietary_preferences text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan public.subscription_plan not null default 'free',
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  status text not null default 'inactive',
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create table public.grocery_lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  period public.planning_period not null default 'weekly',
  budget_cents integer check (budget_cents is null or budget_cents >= 0),
  currency char(3) not null default 'USD',
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.grocery_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.grocery_lists(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 160),
  quantity numeric(12,3) check (quantity is null or quantity > 0),
  unit text,
  category text,
  checked boolean not null default false,
  estimated_price_cents integer check (estimated_price_cents is null or estimated_price_cents >= 0),
  source text not null default 'manual',
  created_at timestamptz not null default now()
);

create table public.store_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  retailer_code text not null,
  is_favorite boolean not null default true,
  preferred_store_label text,
  created_at timestamptz not null default now(),
  unique(user_id, retailer_code)
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  title text not null,
  servings integer not null check (servings between 1 and 100),
  ingredients jsonb not null,
  instructions jsonb not null default '[]'::jsonb,
  nutrition_estimate jsonb,
  source text not null default 'ai',
  created_at timestamptz not null default now()
);

create table public.shopping_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  list_id uuid references public.grocery_lists(id) on delete set null,
  event_type text not null,
  amount_cents integer check (amount_cents is null or amount_cents >= 0),
  currency char(3) not null default 'USD',
  occurred_at timestamptz not null default now()
);

create index grocery_lists_owner_created_idx on public.grocery_lists(owner_id, created_at desc);
create index grocery_items_list_idx on public.grocery_list_items(list_id);
create index recipes_owner_created_idx on public.recipes(owner_id, created_at desc);
create index activity_user_date_idx on public.shopping_activity(user_id, occurred_at desc);

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.grocery_lists enable row level security;
alter table public.grocery_list_items enable row level security;
alter table public.store_preferences enable row level security;
alter table public.recipes enable row level security;
alter table public.shopping_activity enable row level security;

create policy "profile owner read" on public.profiles for select using (auth.uid() = id);
create policy "profile owner insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profile owner update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Subscription writes are intentionally server-only. Users may read their own entitlement.
create policy "subscription owner read" on public.subscriptions for select using (auth.uid() = user_id);

create policy "list owner all" on public.grocery_lists for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "item owner all" on public.grocery_list_items for all
  using (exists(select 1 from public.grocery_lists l where l.id = list_id and l.owner_id = auth.uid()))
  with check (exists(select 1 from public.grocery_lists l where l.id = list_id and l.owner_id = auth.uid()));
create policy "store preference owner all" on public.store_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "recipe owner read" on public.recipes for select using (owner_id is null or auth.uid() = owner_id);
create policy "recipe owner insert" on public.recipes for insert with check (owner_id is null or auth.uid() = owner_id);
create policy "recipe owner update" on public.recipes for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "recipe owner delete" on public.recipes for delete using (auth.uid() = owner_id);
create policy "activity owner read" on public.shopping_activity for select using (auth.uid() = user_id);
create policy "activity owner insert" on public.shopping_activity for insert with check (auth.uid() = user_id);

-- Create a profile and free subscription row whenever a new auth user registers.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'name',''));
  insert into public.subscriptions(user_id, plan, status) values (new.id, 'free', 'active');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
