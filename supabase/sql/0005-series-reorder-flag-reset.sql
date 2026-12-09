create or replace function public.reorder_series_stories(p_series_id uuid, p_story_ids uuid[])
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

  perform pg_advisory_xact_lock(hashtextextended(p_series_id::text, 0));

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

  perform set_config('heestory.reordering', 'on', true);
  update public.stories as s
     set series_order = t.ord
    from unnest(p_story_ids) with ordinality as t (id, ord)
   where s.id = t.id and s.series_id = p_series_id;
  perform set_config('heestory.reordering', 'off', true);

  return query
    select * from public.stories
     where series_id = p_series_id
     order by series_order;
end;
$$;
