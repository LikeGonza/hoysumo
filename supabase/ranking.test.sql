-- Va detrás de ranking.sql. Todo se deshace al final: no deja usuarios ni filas.
begin;
alter table public.ranking drop constraint ranking_user_id_fkey;
do $$
declare m date := date_trunc('month', now() at time zone 'utc')::date; a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); r jsonb; ok boolean := false;
begin
  begin perform public.rank_top(m); exception when insufficient_privilege then ok := true; end;
  assert ok, 'sin sesión';
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  assert public.rank_save('Lince Ñandú', m, 9999, true) = 'ok', 'alta';
  assert (select pts from public.ranking where user_id = a) <= 186, 'tope';
  assert public.rank_save('ab', m, 1, true) = 'nick' and public.rank_save('600123456', m, 1, true) = 'nick' and public.rank_save('a@b.com', m, 1, true) = 'nick' and public.rank_save('Admin 1', m, 1, true) = 'nick', 'apodos';
  assert public.rank_save('Lince', (m - interval '3 months')::date, 1, true) = 'month', 'mes';
  r := public.rank_top(m); assert (r->>'open')::boolean = false and r->'rows' = '[]'::jsonb and r->'me'->>'n' = 'Lince Ñandú', 'cerrado';
  perform set_config('request.jwt.claims', json_build_object('sub', b)::text, true);
  assert public.rank_save('lince ñandú', m, 1, true) = 'taken', 'repetido';
  assert public.rank_save('Zorro', m, 1, true) = 'ok', 'segundo';
  insert into public.ranking(user_id, nick, month, pts) select gen_random_uuid(), 'prueba ' || g, m, g % 7 from generate_series(1, 150) g;
  r := public.rank_top(m); assert jsonb_array_length(r->'rows') = 100 and not (r->'rows')::text ~ b::text, 'cien';
  update public.ranking set pts = 20, updated_at = now() - interval '7 days 1 hour' where user_id = b;
  assert (public.rank_top(m)->'me'->>'s')::int = 17, 'ausencia';
  update public.ranking set updated_at = now() - interval '4 days 1 hour' where user_id = b;
  assert (public.rank_top(m)->'me'->>'s')::int = 20, 'margen';
  assert public.rank_save('Maricarmen', m, 5, true) = 'ok' and public.rank_save('Computadora', m, 5) = 'ok' and public.rank_save('Nazira', m, 5) = 'ok', 'nombres normales';
  assert public.rank_save('Maricon', m, 5) = 'nick' and public.rank_save('La Puta', m, 5) = 'nick' and public.rank_save('Nazi', m, 5) = 'nick', 'insultos';
  -- Un móvil atrasado no devuelve el apodo ni los puntos de antes; una corrección al día, sí.
  assert public.rank_save('Mar', m, 6, true, 9) = 'ok' and public.rank_save('Rio', m, 3, false, 7) = 'ok', 'atrasado';
  assert (select nick = 'Mar' and pts = 6 from public.ranking where user_id = b), 'sigue Mar con 6';
  assert public.rank_save('Rio', m, 4, false, 9) = 'ok', 'corrección'; assert (select nick = 'Mar' and pts = 4 from public.ranking where user_id = b), 'corrección';
  assert public.rank_save('Rio', m, 5) = 'ok', 'app anterior'; assert (select nick = 'Mar' and pts = 5 and rev = 9 from public.ranking where user_id = b), 'app anterior';
  update public.ranking set updated_at = now() - interval '25 hours' where user_id = b;
  assert public.rank_save('Mar', m, 2, false, 1) = 'ok', 'copia nueva'; assert (select pts = 2 and rev = 1 from public.ranking where user_id = b), 'copia nueva';
  perform public.rank_leave();
  assert public.rank_save('Zorro', m, 5) = 'gone' and not exists(select 1 from public.ranking where user_id = b), 'no vuelve sin pulsar Participar';
  assert not exists(select 1 from public.ranking where user_id = b) and exists(select 1 from public.ranking where user_id = a), 'salir';
  assert not has_table_privilege('authenticated', 'public.ranking', 'select') and not has_table_privilege('anon', 'public.ranking', 'select'), 'tabla';
  assert not has_function_privilege('anon', 'public.rank_top(date)', 'execute') and has_function_privilege('authenticated', 'public.rank_top(date)', 'execute'), 'permisos';
end $$;
rollback;
select 'ranking ok' as resultado, (select count(*) from public.ranking) as filas;
