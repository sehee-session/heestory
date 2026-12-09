-- 0002-series.sql 되돌리기. 새로 만든 것만 지우고 기존 글 내용은 그대로 둔다.
drop function if exists public.reorder_series_stories(uuid, uuid[]);
drop trigger if exists set_stories_series_order on public.stories;
drop function if exists public.set_story_series_order();

alter table public.stories
  drop constraint if exists stories_series_order_unique,
  drop constraint if exists stories_series_fkey,
  drop column if exists series_order,
  drop column if exists series_id;

drop table if exists public.series;
