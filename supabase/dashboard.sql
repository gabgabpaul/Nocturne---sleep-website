-- Nocturne admin dashboard: activity log.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once.

-- 1. Activity log table.
create table if not exists public.audit_log (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  actor        uuid,
  actor_email  text,
  target_id    uuid,
  target_email text,
  action       text not null,
  detail       text
);

alter table public.audit_log enable row level security;

grant select on public.audit_log to authenticated;
revoke all on public.audit_log from anon;

drop policy if exists "admins read audit" on public.audit_log;
create policy "admins read audit"
  on public.audit_log for select
  using (public.is_admin());

-- 2. Log every signup. Replaces the earlier handle_new_user function.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  insert into public.audit_log (actor, target_id, target_email, action)
  values (new.id, new.id, new.email, 'signup');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Log every admin change to a profile (plan, role, disabled).
create or replace function public.log_profile_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_mail text;
  changes text[] := '{}';
begin
  select email into actor_mail from public.profiles where id = auth.uid();

  if new.plan is distinct from old.plan then
    changes := changes || ('plan ' || old.plan || ' -> ' || new.plan);
  end if;
  if new.role is distinct from old.role then
    changes := changes || ('role ' || old.role || ' -> ' || new.role);
  end if;
  if new.disabled is distinct from old.disabled then
    changes := changes || (case when new.disabled then 'disabled' else 'enabled' end);
  end if;

  if array_length(changes, 1) > 0 then
    insert into public.audit_log (actor, actor_email, target_id, target_email, action, detail)
    values (auth.uid(), actor_mail, new.id, new.email, 'change', array_to_string(changes, ', '));
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_audit on public.profiles;
create trigger profiles_audit
  after update on public.profiles
  for each row execute function public.log_profile_change();
