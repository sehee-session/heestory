-- stories: 운영 DB에 이미 있는 구조를 기록한 파일 (2026-12-05, pg_catalog에서 확인)
-- 운영에서 다시 실행하지 않는다. 빈 DB에 같은 구조를 만들 때만 쓴다.
-- user_profiles 테이블이 먼저 있어야 한다 (아직 파일로 남기지 않음).

-- updated_at 자동 갱신 (다른 테이블도 같이 쓴다)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.stories (
  id uuid not null default gen_random_uuid(),
  user_key uuid not null default auth.uid(),
  thumbnail_url text,
  title text not null,
  summary text not null default ''::text,
  content text not null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint stories_pkey primary key (id),
  constraint stories_user_key_fkey foreign key (user_key)
    references auth.users (id) on delete cascade,
  constraint stories_user_profile_fkey foreign key (user_key)
    references public.user_profiles (id) on delete cascade
);

create index stories_user_key_idx on public.stories using btree (user_key);
create index stories_created_at_idx on public.stories using btree (created_at desc);

create trigger set_stories_updated_at
  before update on public.stories
  for each row execute function public.set_updated_at();

-- 권한 규칙 (RLS)
alter table public.stories enable row level security;

create policy "Anyone can read stories" on public.stories
  for select to anon, authenticated
  using (true);

-- "Anyone can read stories"가 이미 모두에게 읽기를 열어 두어서 지금은 효과가 없다
create policy "Users can select own stories" on public.stories
  for select to authenticated
  using ((select auth.uid()) = user_key);

create policy "Users can insert own stories" on public.stories
  for insert to authenticated
  with check ((select auth.uid()) = user_key);

create policy "Users can update own stories" on public.stories
  for update to authenticated
  using ((select auth.uid()) = user_key)
  with check ((select auth.uid()) = user_key);

create policy "Users can delete own stories" on public.stories
  for delete to authenticated
  using ((select auth.uid()) = user_key);
