-- Nocturne support inbox: people write to the developer inside the app.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.
-- Run after schema.sql.
--
-- Rules, enforced here:
--   * Nobody can read the table directly. Messages come in through send_support_message,
--     and admins read them through admin_support_list.
--   * Anyone can write, signed in or not. Signed-out people must give an email address.
--   * Each person (or email address) can send at most 5 messages a day.

create table if not exists public.support_messages (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete set null,
  email      text not null check (char_length(email) between 3 and 200),
  subject    text not null,
  body       text not null check (char_length(body) between 10 and 2000),
  status     text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);
alter table public.support_messages enable row level security;
revoke all on public.support_messages from anon, authenticated;

create or replace function public.send_support_message(p_email text, p_subject text, p_body text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_subject text := btrim(coalesce(p_subject, ''));
  v_body text := btrim(coalesce(p_body, ''));
  v_recent integer;
begin
  if v_uid is not null then
    select p.email into v_email from public.profiles p where p.id = v_uid;
  else
    v_email := lower(btrim(coalesce(p_email, '')));
  end if;
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+[.][^@\s]+$' then raise exception 'invalid_email'; end if;
  if v_subject not in ('Sign-in problem', 'Account or billing', 'Bug report', 'Feedback', 'Something else') then
    raise exception 'invalid_subject';
  end if;
  if char_length(v_body) < 10 or char_length(v_body) > 2000 then raise exception 'invalid_message'; end if;

  select count(*) into v_recent from public.support_messages m
   where m.created_at > now() - interval '1 day'
     and (m.email = v_email or (v_uid is not null and m.user_id = v_uid));
  if v_recent >= 5 then raise exception 'too_many_messages'; end if;

  insert into public.support_messages (user_id, email, subject, body)
  values (v_uid, v_email, v_subject, v_body);
end;
$$;

-- Admins: read the inbox. Newest first.
create or replace function public.admin_support_list(p_status text default 'open')
returns table(message_id uuid, from_email text, subject text, body text, status text, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  return query
  select m.id, m.email, m.subject, m.body, m.status, m.created_at
  from public.support_messages m
  where p_status = 'all' or m.status = p_status
  order by m.created_at desc
  limit 200;
end;
$$;

-- Admins: mark a message resolved, or open it again.
create or replace function public.admin_set_support_status(p_message_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  if p_status not in ('open', 'resolved') then raise exception 'invalid_status'; end if;
  update public.support_messages set status = p_status where id = p_message_id;
end;
$$;

revoke all on function public.send_support_message(text, text, text) from public;
grant execute on function public.send_support_message(text, text, text) to anon, authenticated;
revoke all on function public.admin_support_list(text) from public, anon;
grant execute on function public.admin_support_list(text) to authenticated;
revoke all on function public.admin_set_support_status(uuid, text) from public, anon;
grant execute on function public.admin_set_support_status(uuid, text) to authenticated;
