-- Va detrás de push.sql y antes de desplegar push-send y push-subscribe. Se puede repetir.
-- Reserva un aviso ANTES de mandarlo. Solo una llamada recibe «true» para la misma fecha y hora; de paso limpia marcas viejas.
create or replace function public.push_claim(p_endpoint text, p_id text, p_mark text, p_keep text) returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  update public.push_subs set last_sent = (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(last_sent) as e(k, v)
      where k <> p_id and left(v #>> '{}', 10) >= p_keep) || jsonb_build_object(p_id, p_mark)
    where endpoint = p_endpoint and coalesce(last_sent ->> p_id, '') not in (p_mark, left(p_mark, 10));
  return found;
end $$;
-- El servicio de avisos dijo que NO lo entregó: se podrá repetir.
create or replace function public.push_release(p_endpoint text, p_id text, p_mark text) returns void
language sql security invoker set search_path = '' as $$
  update public.push_subs set last_sent = last_sent - p_id where endpoint = p_endpoint and last_sent ->> p_id = p_mark
$$;
-- Aviso de prueba: uno cada 20 segundos, sin pisar las otras marcas.
create or replace function public.push_test(p_endpoint text) returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  update public.push_subs set last_sent = last_sent || jsonb_build_object('test', to_char(clock_timestamp() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))
    where endpoint = p_endpoint and (last_sent ->> 'test' is null or (last_sent ->> 'test')::timestamptz <= clock_timestamp() - interval '20 seconds');
  return found;
end $$;
revoke all on function public.push_claim(text, text, text, text), public.push_release(text, text, text), public.push_test(text) from public, anon, authenticated;
grant execute on function public.push_claim(text, text, text, text), public.push_release(text, text, text), public.push_test(text) to service_role;
