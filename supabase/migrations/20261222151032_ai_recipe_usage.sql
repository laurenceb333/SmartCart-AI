create table public.ai_recipe_usage (
 user_id uuid not null references auth.users(id) on delete cascade,
 usage_day date not null,
 slot smallint not null check (slot between 1 and 10),
 primary key (user_id, usage_day, slot)
);
alter table public.ai_recipe_usage enable row level security;
revoke all on public.ai_recipe_usage from public, anon, authenticated;
grant insert on public.ai_recipe_usage to authenticated;
create policy "Reserve own daily AI slot" on public.ai_recipe_usage
 for insert to authenticated
 with check (user_id = (select auth.uid()) and usage_day = (now() at time zone 'UTC')::date);
comment on table public.ai_recipe_usage is 'Insert-only daily generation reservations; max 10 paid requests per user per UTC day.';
