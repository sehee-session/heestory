create or replace function public.set_story_series_order()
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

    perform pg_advisory_xact_lock(hashtextextended(new.series_id::text, 0));

    if (
      select count(*) from public.stories where series_id = new.series_id
    ) >= 1000 then
      raise exception 'series is full';
    end if;

    select coalesce(max(series_order), 0) + 1 into new.series_order
      from public.stories
     where series_id = new.series_id;
  elsif new.series_order is distinct from old.series_order
    and current_setting('heestory.reordering', true) is distinct from 'on' then
    raise exception 'series_order can only be changed by reorder_series_stories';
  end if;

  return new;
end;
$$;

drop trigger if exists set_stories_series_order on public.stories;

create trigger set_stories_series_order
  before insert or update of series_id, series_order on public.stories
  for each row execute function public.set_story_series_order();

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
  perform set_config('heestory.reordering', 'on', true);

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
