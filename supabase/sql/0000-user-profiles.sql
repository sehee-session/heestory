-- user_profiles: 운영 DB에 이미 있는 구조를 기록한 파일 (2026-12-12, pg_catalog에서 확인)
-- 운영에서 다시 실행하지 않는다. 빈 DB에 같은 구조를 만들 때만 쓴다.

create table public.user_profiles (
  id uuid not null,
  username text,
  avatar_url text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  intro text,
  constraint user_profiles_pkey primary key (id),
  constraint user_profiles_username_key unique (username),
  constraint user_profiles_id_fkey foreign key (id)
    references auth.users (id) on delete cascade
);

-- 권한 규칙 (RLS)
alter table public.user_profiles enable row level security;

create policy "Anyone can read user profiles" on public.user_profiles
  for select to anon, authenticated
  using (true);

create policy "Users can insert their own profile" on public.user_profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile" on public.user_profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

grant select, insert, update, delete, truncate, references, trigger
  on public.user_profiles to anon, authenticated;

-- 가입하면 프로필을 만든다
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

-- 로그인할 때 앱이 프로필을 맞춘다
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

revoke execute on function public.sync_user_profile(text, text)
  from public, anon;
grant execute on function public.sync_user_profile(text, text)
  to authenticated, service_role;
