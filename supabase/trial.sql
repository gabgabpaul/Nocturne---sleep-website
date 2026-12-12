-- Nocturne free Pro trial: 14 days, one per account, no card.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.

alter table public.profiles add column if not exists pro_until timestamptz;
alter table public.profiles add column if not exists trial_used boolean not null default false;

-- Starts the trial for the signed-in user. Only this function may turn a trial on.
create or replace function public.start_free_trial()
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  ends timestamptz;
begin
  if uid is null then raise exception 'signed_in_required'; end if;
  select * into p from public.profiles where id = uid for update;
  if p.trial_used then raise exception 'trial_already_used'; end if;
  if p.plan = 'pro' then raise exception 'already_pro'; end if;
  ends := now() + interval '14 days';
  update public.profiles set plan = 'pro', pro_until = ends, trial_used = true where id = uid;
  return ends;
end;
$$;

-- Turns an expired trial back to Free. Runs each time the app loads.
create or replace function public.expire_trial_if_due()
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles set plan = 'free', pro_until = null
  where id = auth.uid() and plan = 'pro' and pro_until is not null and pro_until < now();
$$;

-- If an admin makes someone Pro by hand, drop any old trial end date so it can't expire the grant.
create or replace function public.clear_stale_trial_end()
returns trigger
language plpgsql
as $$
begin
  if new.plan = 'pro' and old.plan is distinct from 'pro' and new.pro_until is not distinct from old.pro_until then
    new.pro_until := null;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_clear_stale_trial on public.profiles;
create trigger profiles_clear_stale_trial
  before update on public.profiles
  for each row execute function public.clear_stale_trial_end();

revoke all on function public.start_free_trial() from public, anon;
grant execute on function public.start_free_trial() to authenticated;
revoke all on function public.expire_trial_if_due() from public, anon;
grant execute on function public.expire_trial_if_due() to authenticated;
