begin;

revoke update (intro) on public.user_profiles from authenticated;
grant insert, update, delete, truncate, references, trigger
  on public.user_profiles to anon, authenticated;

create policy "Users can insert their own profile" on public.user_profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
begin
  insert into public.user_profiles (
    id,
    username,
    avatar_url
  )
  values (
    new.id,
    new.raw_user_meta_data ->> 'user_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.sync_user_profile(
  p_username text default null::text,
  p_avatar_url text default null::text
)
returns public.user_profiles
language plpgsql
set search_path to ''
as $$
declare
  profile public.user_profiles;
  current_user_id uuid;
begin
  current_user_id := auth.uid();

  if current_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  insert into public.user_profiles (
    id,
    username,
    avatar_url
  )
  values (
    current_user_id,
    p_username,
    p_avatar_url
  )
  on conflict (id)
  do update set
    username = excluded.username,
    avatar_url = excluded.avatar_url,
    updated_at = now()
  returning * into profile;

  return profile;
end;
$$;

commit;
