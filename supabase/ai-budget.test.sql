-- Va detrás de ai-budget.sql. Solo en una base de pruebas con un usuario ficticio. Todo se deshace.
begin;
do $$
declare u uuid := (select id from auth.users limit 1); r jsonb; a uuid; h date := (now() at time zone 'utc')::date;
begin
  if u is null then raise exception 'Falta usuario ficticio'; end if;
  delete from public.ai_usage;
  r := public.ai_take(u, 'chat', 2, 9, 60, 100); a := (r->>'id')::uuid; assert r->>'r' = 'ok', 'entra';
  assert public.ai_take(u, 'vision', 2, 9, 41, 100)->>'r' = 'user', 'tope de tokens';
  assert (select sum(n) = 1 and sum(tokens) = 60 from public.ai_usage), 'un rechazo no gasta';
  assert public.ai_settle(a, 75), 'exceso'; assert not public.ai_settle(a, 5), 'dos veces';
  assert (select tokens = 75 from public.ai_usage), 'el exceso se apunta una vez';
  a := (public.ai_take(u, 'chat', 2, 9, 20, 100)->>'id')::uuid;
  assert public.ai_settle(a, null), 'medición a medias: se conserva'; assert (select tokens = 95 and n = 2 from public.ai_usage), 'medición a medias: se conserva';
  assert public.ai_take(u, 'chat', 2, 9, 1, 100)->>'r' = 'user' and public.ai_take(u, 'vision', 2, 2, 1, 100)->>'r' = 'global', 'topes';
  delete from public.ai_usage;
  a := (public.ai_take(u, 'chat', 2, 9, 30, 100)->>'id')::uuid;
  -- Cruza la medianoche: se liquida en el día en que empezó.
  update public.ai_usage set day = h - 1; update public.ai_ops set day = h - 1 where id = a;
  assert public.ai_take(u, 'chat', 2, 9, 30, 100)->>'r' = 'ok', 'el día nuevo empieza vacío';
  assert public.ai_settle(a, null, true), 'devolución'; assert (select n = 0 and tokens = 0 from public.ai_usage where day = h - 1) and (select n = 1 and tokens = 30 from public.ai_usage where day = h), 'devolución';
  delete from public.ai_usage; delete from public.ai_ops;
  for i in 1..25 loop perform public.ai_settle((public.ai_take(u, 'chat', 99, 99, 5, 100)->>'id')::uuid, null, true); end loop;
  assert (select n = 5 and tokens = 0 from public.ai_usage), 'tope de devoluciones';
  assert not has_function_privilege('authenticated', 'public.ai_take(uuid,text,int,int,bigint,bigint)', 'execute') and not has_function_privilege('anon', 'public.ai_settle(uuid,bigint,boolean)', 'execute'), 'permisos';
end $$;
rollback;
