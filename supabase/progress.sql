-- Nocturne progress sync: one row per account holding check-ins, XP inputs, commits and mastered insights.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.
-- Each person can read and write only their own row (Row Level Security).

create table if not exists public.progress (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  state      jsonb not null default '{}'::jsonb check (pg_column_size(state) < 524288),
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "users read own progress" on public.progress;
create policy "users read own progress"
  on public.progress for select
  using (auth.uid() = user_id);

drop policy if exists "users insert own progress" on public.progress;
create policy "users insert own progress"
  on public.progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "users update own progress" on public.progress;
create policy "users update own progress"
  on public.progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Table permissions. Signed-in users only; anonymous visitors get nothing.
grant select, insert, update on public.progress to authenticated;
revoke all on public.progress from anon;
