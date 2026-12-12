begin;

revoke insert (title, summary, content, thumbnail_url, series_id)
  on public.stories from authenticated;
revoke update (title, summary, content, thumbnail_url, series_id, series_order)
  on public.stories from authenticated;
grant insert, update on public.stories to anon, authenticated;

alter table public.user_profiles
  drop constraint user_profiles_intro_length;

alter table public.stories
  drop constraint stories_title_length,
  drop constraint stories_summary_length,
  drop constraint stories_content_length,
  drop constraint stories_thumbnail_url_format;

commit;
