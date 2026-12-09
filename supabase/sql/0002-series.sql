-- series: 글을 시리즈로 묶는다 (#109)
-- 추가만 하는 변경이라 지금 코드는 그대로 동작한다.

-- 1. 시리즈 테이블 (stories와 같은 주인·시간 칸 구성)
create table public.series (
  id uuid not null default gen_random_uuid(),
  user_key uuid not null default auth.uid(),
  title text not null,
  thumbnail_url text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint series_pkey primary key (id),
  constraint series_title_length check (char_length(btrim(title)) between 1 and 100),
  constraint series_user_key_fkey foreign key (user_key)
    references auth.users (id) on delete cascade,
  constraint series_user_profile_fkey foreign key (user_key)
    references public.user_profiles (id) on delete cascade
);

create index series_user_key_idx on public.series using btree (user_key);

create trigger set_series_updated_at
  before update on public.series
  for each row execute function public.set_updated_at();

-- 2. 글에 시리즈 칸 추가 (비워 둘 수 있어서 기존 글은 그대로)
alter table public.stories
  add column series_id uuid,
  add column series_order integer,
  add constraint stories_series_fkey foreign key (series_id)
    references public.series (id) on delete set null,
  add constraint stories_series_order_unique unique (series_id, series_order)
    deferrable initially deferred;

-- 3. 권한 규칙 (RLS): 읽기는 누구나, 쓰기는 주인만
alter table public.series enable row level security;

create policy "Anyone can read series" on public.series
  for select to anon, authenticated
  using (true);

create policy "Users can insert own series" on public.series
  for insert to authenticated
  with check ((select auth.uid()) = user_key);

create policy "Users can update own series" on public.series
  for update to authenticated
  using ((select auth.uid()) = user_key)
  with check ((select auth.uid()) = user_key);

create policy "Users can delete own series" on public.series
  for delete to authenticated
  using ((select auth.uid()) = user_key);

-- 4. 글을 시리즈에 넣을 때: 글쓴이의 시리즈인지 확인하고 맨 뒤 번호를 붙인다
create function public.set_story_series_order()
returns trigger
language plpgsql
as $$
begin
  if new.series_id is null then
    new.series_order := null;
  elsif tg_op = 'INSERT' or new.series_id is distinct from old.series_id then
    if not exists (
      select 1 from public.series
       where id = new.series_id and user_key = new.user_key
    ) then
      raise exception 'series not owned by story author';
    end if;

    select coalesce(max(series_order), 0) + 1 into new.series_order
      from public.stories
     where series_id = new.series_id;
  end if;

  return new;
end;
$$;

create trigger set_stories_series_order
  before insert or update of series_id on public.stories
  for each row execute function public.set_story_series_order();

-- 5. 순서 한 번에 저장: 새 순서대로 글 id 목록을 받는다. 전부 성공하거나 전부 취소된다
create function public.reorder_series_stories(p_series_id uuid, p_story_ids uuid[])
returns setof public.stories
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.series
     where id = p_series_id and user_key = (select auth.uid())
  ) then
    raise exception 'series not found or not owned';
  end if;

  if cardinality(p_story_ids) <> (
       select count(distinct id) from unnest(p_story_ids) as t (id)
     )
     or cardinality(p_story_ids) <> (
       select count(*) from public.stories where series_id = p_series_id
     )
     or cardinality(p_story_ids) <> (
       select count(*) from public.stories
        where series_id = p_series_id and id = any (p_story_ids)
     ) then
    raise exception 'story ids do not match series';
  end if;

  update public.stories as s
     set series_order = t.ord
    from unnest(p_story_ids) with ordinality as t (id, ord)
   where s.id = t.id and s.series_id = p_series_id;

  return query
    select * from public.stories
     where series_id = p_series_id
     order by series_order;
end;
$$;

-- 로그인한 사용자만 실행할 수 있다
revoke execute on function public.reorder_series_stories(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_series_stories(uuid, uuid[]) to authenticated;
