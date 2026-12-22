create table if not exists public.svecha_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.svecha_state enable row level security;
drop policy if exists "own svecha state" on public.svecha_state;
create policy "own svecha state" on public.svecha_state
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.svecha_state to authenticated;
