-- Va detrás de prices.sql. Todo se deshace al final.
begin;
alter table public.shared_prices drop constraint shared_prices_user_id_fkey;
do $$
declare a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); r jsonb;
begin
  delete from public.shared_prices;
  perform public.price_put(a, 'leche', 'Leche', 'Lidl', 1, 40), public.price_put(a, '123456', 'Leche', 'Lidl', 5, 40), public.price_put(b, '123456', 'Leche', 'LIDL', 7, 40);
  r := public.price_get('leche', '123456'); assert jsonb_array_length(r) = 1 and r->0->>'price' = '6.00' and (r->0->>'n')::int = 2 and not r->0 ? 'approx', 'exactos';
  perform public.price_put(b, 'leche', 'Leche', 'Aldi', 2, 40);
  r := public.price_get('leche', '123456'); assert r->0->>'store' = 'Aldi' and (r->0->>'approx')::boolean, 'orientativo aparte';
  assert not public.price_get('leche', '')::text like '%approx%', 'sin código no hay orientativos';
  perform public.price_put(b, '123456', 'Leche', 'lidl', 9, 40); assert (select count(*) = 2 and max(price) = 9 from public.shared_prices where key = '123456'), 'corregir sustituye';
  begin perform public.price_put(b, '123456', 'Leche', 'Lidl', 9999, 40); assert false; exception when check_violation then null; end;
  assert (select price = 9 from public.shared_prices where user_id = b and key = '123456'), 'un fallo conserva el anterior';
  delete from public.shared_prices;
  for i in 1..40 loop assert public.price_put(a, 'p' || i, 'p', 'Dia', 1, 40) = 'ok', 'hasta 40'; end loop;
  assert public.price_put(a, 'p41', 'p', 'Dia', 1, 40) = 'limit' and public.price_put(a, 'p1', 'p', 'Dia', 2, 40) = 'ok', 'el 41 no, corregir sí';
  update public.shared_prices set created_at = now() - interval '25 hours' where key = 'p2';
  assert public.price_put(a, 'p41', 'p', 'Dia', 1, 40) = 'ok', 'al vencer el plazo';
  delete from public.shared_prices;
  insert into public.shared_prices (user_id, key, name, store, price) select gen_random_uuid(), 'x', 'x', 'Caro', 5 from generate_series(1, 1500);
  perform public.price_put(a, 'x', 'x', 'Barato', 1, 40);
  r := public.price_get('x', ''); assert r->0->>'store' = 'Barato' and (r->1->>'n')::int = 1500, 'todas las filas';
  assert not has_function_privilege('authenticated', 'public.price_get(text,text)', 'execute'), 'permisos';
end $$;
rollback;
