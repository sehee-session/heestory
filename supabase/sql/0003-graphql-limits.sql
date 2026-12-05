comment on table public.stories is
  e'@graphql({"totalCount": {"enabled": true}})';

comment on schema public is
  e'@graphql({"introspection": true, "max_rows": 1000})';
