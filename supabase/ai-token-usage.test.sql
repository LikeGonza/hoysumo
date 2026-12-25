-- Ejecutar solo en una base local desechable tras ai-token-usage.sql.
begin;
do $$
begin
  if has_table_privilege('anon','public.ai_token_daily','select')
     or has_table_privilege('authenticated','public.ai_token_daily','select')
     or not has_table_privilege('service_role','public.ai_token_daily','select')
  then raise exception 'Permisos incorrectos'; end if;
end $$;
set local role service_role;
insert into public.ai_token_usage
  (day, model, kind, outcome, input_tokens, output_tokens, thought_tokens)
values
  (current_date, 'unit-a', 'chat', 'reported', 100, 20, null),
  (current_date, 'unit-a', 'chat', 'reported', 300, 40, 20),
  (current_date, 'unit-a', 'chat', 'missing', 900, null, null),
  (current_date, 'unit-a', 'chat', 'interrupted', 500, 300, 10),
  (current_date, 'unit-a', 'vision', 'upstream_error', null, null, null),
  (current_date, 'unit-b', 'chat', 'reported', 1, 0, 0),
  (current_date - 1, 'unit-a', 'chat', 'reported', 2, 1, 3);

do $$
declare r record;
begin
  if (select count(*) from public.ai_token_daily where model in ('unit-a','unit-b')) <> 4
    then raise exception 'Agrupación incorrecta'; end if;
  select * into strict r from public.ai_token_daily
    where day = current_date and model = 'unit-a' and kind = 'chat';
  if (r.requests, r.complete_requests, r.complete_pct, r.mean_input,
      r.median_input, r.p95_input, r.mean_billed_output, r.median_billed_output,
      r.p95_billed_output) is distinct from
     (4::bigint, 2::bigint, 50::numeric, 200::numeric, 200::float8, 290::float8,
      40::numeric, 40::float8, 58::float8)
    then raise exception 'Estadísticas incorrectas'; end if;
  if not exists (select from public.ai_token_daily where model = 'unit-a'
    and kind = 'vision' and complete_pct = 0 and mean_input is null
    and median_input is null and p95_billed_output is null)
    then raise exception 'Faltan datos y no deben convertirse en ceros'; end if;
  if not exists (select from public.ai_token_daily where model = 'unit-b'
    and complete_pct = 100 and mean_billed_output = 0)
    then raise exception 'Cero válido descartado'; end if;
end $$;
rollback;
