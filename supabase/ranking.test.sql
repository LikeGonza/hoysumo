-- Va detrás de ranking.sql. Todo se deshace al final: no deja usuarios ni filas.
begin;
alter table public.ranking drop constraint ranking_user_id_fkey;
do $$
declare m date := date_trunc('month', now() at time zone 'utc')::date; a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); r jsonb; ok boolean := false;
begin
  begin perform public.rank_top(m); exception when insufficient_privilege then ok := true; end;
  assert ok, 'sin sesión';
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  assert public.rank_save('Lince Ñandú', m, 9999) = 'ok', 'alta';
  assert (select pts from public.ranking where user_id = a) <= 186, 'tope';
  assert public.rank_save('ab', m, 1) = 'nick' and public.rank_save('600123456', m, 1) = 'nick' and public.rank_save('a@b.com', m, 1) = 'nick' and public.rank_save('Admin 1', m, 1) = 'nick', 'apodos';
  assert public.rank_save('Lince', (m - interval '3 months')::date, 1) = 'month', 'mes';
  r := public.rank_top(m); assert (r->>'open')::boolean = false and r->'rows' = '[]'::jsonb and r->'me'->>'n' = 'Lince Ñandú', 'cerrado';
  perform set_config('request.jwt.claims', json_build_object('sub', b)::text, true);
  assert public.rank_save('lince ñandú', m, 1) = 'taken', 'repetido';
  assert public.rank_save('Zorro', m, 1) = 'ok', 'segundo';
  insert into public.ranking(user_id, nick, month, pts) select gen_random_uuid(), 'prueba ' || g, m, g % 7 from generate_series(1, 150) g;
  r := public.rank_top(m); assert jsonb_array_length(r->'rows') = 100 and not (r->'rows')::text ~ b::text, 'cien';
  update public.ranking set pts = 20, updated_at = now() - interval '7 days 1 hour' where user_id = b;
  assert (public.rank_top(m)->'me'->>'s')::int = 17, 'ausencia';
  update public.ranking set updated_at = now() - interval '4 days 1 hour' where user_id = b;
  assert (public.rank_top(m)->'me'->>'s')::int = 20, 'margen';
  perform public.rank_leave();
  assert not exists(select 1 from public.ranking where user_id = b) and exists(select 1 from public.ranking where user_id = a), 'salir';
  assert not has_table_privilege('authenticated', 'public.ranking', 'select') and not has_table_privilege('anon', 'public.ranking', 'select'), 'tabla';
  assert not has_function_privilege('anon', 'public.rank_top(date)', 'execute') and has_function_privilege('authenticated', 'public.rank_top(date)', 'execute'), 'permisos';
end $$;
rollback;
select 'ranking ok' as resultado, (select count(*) from public.ranking) as filas;
