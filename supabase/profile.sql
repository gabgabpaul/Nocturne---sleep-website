-- Nocturne profile: lets a signed-in user change their own display name.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.
--
-- Regular users have no UPDATE policy on public.profiles (so they cannot change their own
-- plan or role). This function is the only door: it touches display_name and nothing else.

create or replace function public.update_my_display_name(new_name text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  clean text := btrim(coalesce(new_name, ''));
begin
  if auth.uid() is null then raise exception 'signed_in_required'; end if;
  if char_length(clean) < 1 or char_length(clean) > 40 then raise exception 'invalid_name'; end if;
  update public.profiles set display_name = clean where id = auth.uid();
  return clean;
end;
$$;

revoke all on function public.update_my_display_name(text) from public, anon;
grant execute on function public.update_my_display_name(text) to authenticated;
