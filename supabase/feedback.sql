-- Sugerencias de la app (Ajustes -> Sugerencias). Solo las lee el dueño, desde el panel de Supabase (Table Editor).
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  msg text not null check (char_length(msg) between 5 and 500),
  plat text not null default '' check (char_length(plat) <= 12),
  name text check (name is null or char_length(name) <= 40)
);
-- Si la tabla ya existía sin nombre (opcional):
alter table public.feedback add column if not exists name text check (name is null or char_length(name) <= 40);
alter table public.feedback enable row level security;
-- Sin políticas: con la clave pública nadie puede leer ni escribir. Solo la función feedback-send (service role).
revoke all on public.feedback from anon, authenticated;
grant usage on schema public to service_role;
grant all on table public.feedback to service_role;
-- Tope de 40 por hora para todos y guardado en una sola operación. Si se repite el mismo envío, no se duplica.
create or replace function public.feedback_put(p_msg text, p_plat text, p_name text) returns text
language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('wm_feedback', 0));
  if exists (select 1 from public.feedback where created_at > now() - interval '1 hour' and msg = p_msg and plat = p_plat and name is not distinct from p_name) then return 'ok'; end if;
  if (select count(*) from public.feedback where created_at > now() - interval '1 hour') >= 40 then return 'limit'; end if;
  insert into public.feedback (msg, plat, name) values (p_msg, p_plat, p_name);
  return 'ok';
end $$;
revoke all on function public.feedback_put(text, text, text) from public, anon, authenticated;
grant execute on function public.feedback_put(text, text, text) to service_role;
