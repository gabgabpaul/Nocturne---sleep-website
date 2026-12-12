-- Nocturne: user profiles, plans, and admin access.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

-- 1. Profiles: one row per user, created automatically when someone signs up.
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  display_name text,
  role         text not null default 'user' check (role in ('user', 'admin')),
  plan         text not null default 'free' check (plan in ('free', 'pro')),
  disabled     boolean not null default false,
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 2. Helper: is the signed-in user an admin? (security definer avoids recursive policy checks)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- 3. Who can read what.
drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "admins read all profiles" on public.profiles;
create policy "admins read all profiles"
  on public.profiles for select
  using (public.is_admin());

-- 4. Who can change what. Only admins can update rows. Regular users have
--    no update policy, so they cannot change their own plan or role.
drop policy if exists "admins update profiles" on public.profiles;
create policy "admins update profiles"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- 4b. Table permissions. Row rules alone are not enough: the signed-in role
--     also needs basic permission to touch the table.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
revoke all on public.profiles from anon;

-- 5. Create a profile automatically when someone signs up.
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
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Make yourself the admin AFTER you have signed up once.
--    Replace the email with the one you signed up with, then run this line alone:
-- update public.profiles set role = 'admin' where email = 'you@example.com';
