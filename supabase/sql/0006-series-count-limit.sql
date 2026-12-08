create or replace function public.limit_series_count()
returns trigger
language plpgsql
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_key::text, 1));

  if (select count(*) from public.series where user_key = new.user_key) >= 1000 then
    raise exception 'series limit reached';
  end if;

  return new;
end;
$$;

drop trigger if exists limit_series_count on public.series;

create trigger limit_series_count
  before insert on public.series
  for each row execute function public.limit_series_count();
