-- Nocturne admin dashboard: check-in stats for admins.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.
--
-- Admins get counts and dates only. These functions never return sleep details,
-- and they refuse anyone who is not an admin (is_admin() from schema.sql).

-- Check the earlier files ran first. Fails with a clear message instead of a missing-table error.
do $$
begin
  if to_regclass('public.profiles') is null then
    raise exception 'Run supabase/schema.sql first, then this file.';
  end if;
  if to_regclass('public.progress') is null then
    raise exception 'Run supabase/progress.sql first, then run this file again.';
  end if;
end $$;

-- 1. One row per user: how many nights they have logged, and the most recent night.
create or replace function public.admin_user_stats()
returns table(uid uuid, nights integer, last_day date)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  return query
  select
    p.id,
    coalesce((
      select count(*)::int
      from jsonb_object_keys(
        case when jsonb_typeof(pr.state -> 'logs') = 'object' then pr.state -> 'logs' else '{}'::jsonb end
      ) as k
      where k ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
    ), 0),
    (
      select max(k)::date
      from jsonb_object_keys(
        case when jsonb_typeof(pr.state -> 'logs') = 'object' then pr.state -> 'logs' else '{}'::jsonb end
      ) as k
      where k ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
    )
  from public.profiles p
  left join public.progress pr on pr.user_id = p.id;
end;
$$;

-- 2. How many nights were logged on each day, and by how many people. Last 90 days only.
create or replace function public.admin_checkins_by_day()
returns table(day_key text, user_count integer, night_count integer)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  return query
  select
    x.k,
    count(distinct x.user_id)::int,
    count(*)::int
  from (
    select pr.user_id, k
    from public.progress pr
    cross join lateral jsonb_object_keys(
      case when jsonb_typeof(pr.state -> 'logs') = 'object' then pr.state -> 'logs' else '{}'::jsonb end
    ) as k
    where k ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
  ) x
  where x.k::date >= current_date - 90
  group by x.k
  order by x.k;
end;
$$;

revoke all on function public.admin_user_stats() from public, anon;
grant execute on function public.admin_user_stats() to authenticated;
revoke all on function public.admin_checkins_by_day() from public, anon;
grant execute on function public.admin_checkins_by_day() to authenticated;
