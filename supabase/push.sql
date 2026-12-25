-- Avisos push de WellMaxxing AI. Se ejecuta una vez en el SQL Editor del proyecto.
-- No guarda datos de salud: solo el "buzón" del móvil, su zona horaria y las horas de los avisos con textos genéricos.
create table if not exists public.push_subs (
  endpoint   text primary key,
  p256dh     text not null,
  auth       text not null,
  tz         text not null default 'Europe/Madrid',
  reminders  jsonb not null default '[]'::jsonb,
  last_sent  jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
-- Sin políticas: nadie con la clave pública puede leer ni escribir. Solo las funciones del servidor (service role).
revoke all on public.push_subs from anon, authenticated;
-- Las funciones del servidor entran con service_role; sin este permiso dan «permission denied».
grant usage on schema public to service_role;
grant all on table public.push_subs to service_role;

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
-- Cada minuto, el servidor mira qué avisos tocan y los manda.
select cron.unschedule('hoysumo-push') where exists (select 1 from cron.job where jobname='hoysumo-push');
select cron.schedule('hoysumo-push','* * * * *',
  $$select net.http_post(url:='https://yourqtlqbqklhrtoedru.supabase.co/functions/v1/push-send', headers:='{"Content-Type":"application/json"}'::jsonb, body:='{}'::jsonb, timeout_milliseconds:=20000)$$);
-- Después, ejecutar push-key.sql: añade la clave interna que exige push-send.
