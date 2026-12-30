-- Va detrás de push-claim.sql. Todo se deshace al final.
begin;
insert into public.push_subs (endpoint, p256dh, auth, last_sent) values ('prueba', 'x', 'x', '{"a":"2026-01-01 08:00","b":"2026-01-02 09:00","c":"2026-01-03","test":"2020-01-01T00:00:00.000Z"}');
do $$
begin
  assert public.push_claim('prueba', 'a', '2026-01-03 08:00', '2026-01-02') and not public.push_claim('prueba', 'a', '2026-01-03 08:00', '2026-01-02'), 'una vez';
  assert not public.push_claim('prueba', 'c', '2026-01-03 10:00', '2026-01-02'), 'marca antigua sin hora';
  assert (select last_sent = '{"a":"2026-01-03 08:00","b":"2026-01-02 09:00","c":"2026-01-03"}' from public.push_subs where endpoint = 'prueba'), 'limpieza';
  assert public.push_claim('prueba', 'a', '2026-01-03 09:00', '2026-01-02'), 'otra hora';
  perform public.push_release('prueba', 'a', '2026-01-03 08:00'); assert not public.push_claim('prueba', 'a', '2026-01-03 09:00', '2026-01-02'), 'solo suelta la suya';
  perform public.push_release('prueba', 'a', '2026-01-03 09:00'); assert public.push_claim('prueba', 'a', '2026-01-03 09:00', '2026-01-02'), 'se puede repetir';
  assert not public.push_claim('otra', 'a', '2026-01-03 09:00', '2026-01-02'), 'dada de baja';
  assert public.push_test('prueba') and not public.push_test('prueba') and (select last_sent ? 'a' from public.push_subs where endpoint = 'prueba'), 'prueba';
  assert not has_function_privilege('anon', 'public.push_claim(text,text,text,text)', 'execute'), 'permisos';
end $$;
rollback;
