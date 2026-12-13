-- Nocturne profile photos.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.
-- Run after schema.sql and profile.sql.
--
-- Each person can upload photos only into their own folder (named after their user id),
-- and can only point their profile at a file in that folder. Photos are public by URL,
-- so the file names are unguessable (a timestamp plus the user id folder).

alter table public.profiles add column if not exists avatar_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "avatars: upload own folder" on storage.objects;
create policy "avatars: upload own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: update own folder" on storage.objects;
create policy "avatars: update own folder"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: delete own folder" on storage.objects;
create policy "avatars: delete own folder"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- The only way to change your photo: point your profile at a file in your own folder, or clear it.
create or replace function public.set_my_avatar(new_path text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  clean text := nullif(btrim(coalesce(new_path, '')), '');
begin
  if auth.uid() is null then raise exception 'signed_in_required'; end if;
  if clean is not null and (
       split_part(clean, '/', 1) <> auth.uid()::text
    or clean !~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}[.](jpg|png|webp)$'
  ) then
    raise exception 'invalid_avatar_path';
  end if;
  update public.profiles set avatar_path = clean where id = auth.uid();
  return clean;
end;
$$;

revoke all on function public.set_my_avatar(text) from public, anon;
grant execute on function public.set_my_avatar(text) to authenticated;
