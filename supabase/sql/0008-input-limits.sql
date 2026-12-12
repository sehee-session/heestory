begin;

alter table public.stories
  add constraint stories_title_length
    check (char_length(title) between 1 and 100),
  add constraint stories_summary_length
    check (char_length(summary) <= 300),
  add constraint stories_content_length
    check (char_length(content) between 1 and 50000),
  add constraint stories_thumbnail_url_format
    check (
      thumbnail_url ~ '^/images/[A-Za-z0-9-]+/[0-9a-f-]{36}\.(jpg|png|webp|gif)$'
    );

alter table public.user_profiles
  add constraint user_profiles_intro_length
    check (char_length(intro) <= 500);

revoke insert, update on public.stories from anon, authenticated;
grant insert (title, summary, content, thumbnail_url, series_id)
  on public.stories to authenticated;
grant update (title, summary, content, thumbnail_url, series_id, series_order)
  on public.stories to authenticated;

commit;
