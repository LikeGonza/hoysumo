-- Clave interna del envío de avisos. Se ejecuta una vez en el SQL Editor, ANTES de desplegar push-send.
-- La clave la crea la base de datos y no sale de ella: solo la leen el cron y la función.
create table if not exists public.push_key (
  id  int primary key default 1 check (id = 1),
  key text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
alter table public.push_key enable row level security;
revoke all on public.push_key from public, anon, authenticated;
grant select on public.push_key to service_role;
insert into public.push_key (id) values (1) on conflict (id) do nothing;

-- El mismo trabajo de cada minuto, ahora con la clave (mismo nombre: lo sustituye).
select cron.schedule('hoysumo-push', '* * * * *',
  $$select net.http_post(url:='https://yourqtlqbqklhrtoedru.supabase.co/functions/v1/push-send', headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select key from public.push_key where id=1)), body:='{}'::jsonb, timeout_milliseconds:=20000)$$);
