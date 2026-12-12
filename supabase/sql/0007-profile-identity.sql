begin;

create or replace function public.sync_user_profile(
  p_username text default null::text,
  p_avatar_url text default null::text
)
returns public.user_profiles
language plpgsql
security definer
set search_path to ''
as $$
declare
  profile public.user_profiles;
  current_user_id uuid;
  github jsonb;
begin
  current_user_id := auth.uid();

  if current_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  select identity_data into github
  from auth.identities
  where user_id = current_user_id and provider = 'github'
  order by updated_at desc
  limit 1;

  if github ->> 'user_name' is null then
    raise exception 'GitHub identity required'
      using errcode = '42501';
  end if;

  insert into public.user_profiles (
    id,
    username,
    avatar_url
  )
  values (
    current_user_id,
    github ->> 'user_name',
    github ->> 'avatar_url'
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

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

drop policy if exists "Users can insert their own profile" on public.user_profiles;

revoke insert, update, delete, truncate, references, trigger
  on public.user_profiles from anon, authenticated;
grant update (intro) on public.user_profiles to authenticated;

commit;
