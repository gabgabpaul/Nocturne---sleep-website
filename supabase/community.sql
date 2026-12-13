-- Nocturne community: real members who chose to be listed.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.
-- Run after schema.sql and progress.sql.
--
-- Privacy rules, enforced here in the database:
--   * Nobody is listed unless they join. Leaving removes them at once.
--   * The board shows only a nickname (first name and last initial), level, streak,
--     nights logged, last check-in date and a body clock type.
--   * Sleep times, tags, notes and the raw logs are never shown to other people.
--   * Members can read the board. Nobody can read the membership table directly.

-- Check the earlier files ran first. Fails with a clear message instead of a missing-table error.
do $$
begin
  if to_regclass('public.profiles') is null then
    raise exception 'Run supabase/schema.sql first, then this file.';
  end if;
  if to_regclass('public.progress') is null then
    raise exception 'Run supabase/progress.sql first, then run this file again.';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'avatar_path') then
    raise exception 'Run supabase/avatars.sql first, then run this file again.';
  end if;
end $$;

-- 1. Who has joined. No client policies: people use the functions below, not the table.
create table if not exists public.community_members (
  user_id   uuid primary key references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now()
);
alter table public.community_members enable row level security;
revoke all on public.community_members from anon, authenticated;

-- 2. Join and leave.
create or replace function public.join_community()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'signed_in_required'; end if;
  insert into public.community_members (user_id) values (auth.uid())
  on conflict (user_id) do nothing;
end;
$$;

create or replace function public.leave_community()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'signed_in_required'; end if;
  delete from public.community_members where user_id = auth.uid();
end;
$$;

create or replace function public.my_community_status()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.community_members where user_id = auth.uid());
$$;

-- 3. The board. Computed from each member's check-ins, so nothing extra is stored or sent.
--    This view runs with its owner's rights, so it can read progress for members only.
create or replace view public.community_board as
with
logs as (
  select m.user_id, e.k, e.v
  from public.community_members m
  join public.profiles pr on pr.id = m.user_id and not pr.disabled
  join public.progress p on p.user_id = m.user_id
  cross join lateral jsonb_each(
    case when jsonb_typeof(p.state -> 'logs') = 'object' then p.state -> 'logs' else '{}'::jsonb end
  ) as e(k, v)
  where e.k ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
),
days as (
  select distinct user_id, k::date as day from logs
),
islands as (
  select user_id, day, day - (row_number() over (partition by user_id order by day))::int as grp
  from days
),
runs as (
  select user_id, grp, max(day) as run_end, count(*)::int as len
  from islands group by user_id, grp
),
streaks as (
  -- current streak: the run that ends today or yesterday
  select user_id, coalesce(max(len) filter (where run_end >= current_date - 1), 0) as streak
  from runs group by user_id
),
mids as (
  -- middle of each sleep, in minutes after midnight (same idea as the app's body clock)
  select user_id,
    (v -> 'bed')::text::numeric + ((((v -> 'wake')::text::numeric - (v -> 'bed')::text::numeric) % 1440) + 1440) % 1440 / 2 as mid
  from logs
  where jsonb_typeof(v -> 'bed') = 'number' and jsonb_typeof(v -> 'wake') = 'number'
),
clock as (
  -- circular average, so 23:50 and 00:10 average to midnight, not noon
  select user_id,
    ((atan2(
        avg(sin(mid::float8 / 1440 * 2 * pi())),
        avg(cos(mid::float8 / 1440 * 2 * pi()))
      ) / (2 * pi()) * 1440) + 1440)::numeric % 1440 as mean_mid
  from mids group by user_id
),
counts as (
  select m.user_id,
    coalesce((select count(*)::int from days d where d.user_id = m.user_id), 0) as nights,
    (select max(day) from days d where d.user_id = m.user_id) as last_day,
    case when jsonb_typeof(p.state -> 'commits') = 'object'
      then (select count(*)::int from jsonb_object_keys(p.state -> 'commits')) else 0 end as commits,
    case when jsonb_typeof(p.state -> 'mastered') = 'array'
      then jsonb_array_length(p.state -> 'mastered') else 0 end as mastered
  from public.community_members m
  left join public.progress p on p.user_id = m.user_id
)
select
  coalesce(nullif(split_part(pr.display_name, ' ', 1), ''), 'Member')
    || case when nullif(split_part(pr.display_name, ' ', 2), '') is not null
            then ' ' || left(split_part(pr.display_name, ' ', 2), 1) || '.' else '' end as nickname,
  m.joined_at,
  c.nights,
  c.last_day,
  coalesce(s.streak, 0) as streak,
  (40 * c.nights + 50 * c.commits + 25 * c.mastered) as xp,
  case
    when (40 * c.nights + 50 * c.commits + 25 * c.mastered) >= 700 then 5
    when (40 * c.nights + 50 * c.commits + 25 * c.mastered) >= 450 then 4
    when (40 * c.nights + 50 * c.commits + 25 * c.mastered) >= 250 then 3
    when (40 * c.nights + 50 * c.commits + 25 * c.mastered) >= 100 then 2
    else 1
  end as level,
  case
    when t.mean_mid is null then 'Not yet'
    when t.mean_mid < 240 then 'Early Bird'
    when t.mean_mid < 330 then 'Intermediate'
    else 'Night Owl'
  end as chronotype,
  (m.user_id = auth.uid()) as is_me,
  pr.avatar_path
from public.community_members m
join public.profiles pr on pr.id = m.user_id and not pr.disabled
join counts c on c.user_id = m.user_id
left join streaks s on s.user_id = m.user_id
left join clock t on t.user_id = m.user_id;

-- 4. Who may call what. Signed-in people only.
revoke all on function public.join_community() from public, anon;
grant execute on function public.join_community() to authenticated;
revoke all on function public.leave_community() from public, anon;
grant execute on function public.leave_community() to authenticated;
revoke all on function public.my_community_status() from public, anon;
grant execute on function public.my_community_status() to authenticated;
revoke all on public.community_board from public, anon;
grant select on public.community_board to authenticated;
