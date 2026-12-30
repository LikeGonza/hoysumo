-- WellMaxxing AI · IA del Coach en el servidor: cuenta de usos por persona y por día.
-- Ejecutar una vez en Supabase → SQL Editor. Solo la función del servidor (service_role) puede tocar esta tabla.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('chat','vision')),
  n int not null default 0,
  primary key (user_id, day, kind)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
grant all on public.ai_usage to service_role;

-- Apunta un uso y dice si se puede: 'ok', 'user' (límite de la persona) o 'global' (límite del día para todos).
create or replace function public.ai_hit(p_user uuid, p_kind text, p_user_limit int, p_global_limit int)
returns text language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'utc')::date; g int; u int;
begin
  perform pg_advisory_xact_lock(hashtextextended('wm_ai', 0)); -- de uno en uno: nadie se cuela en la última plaza
  d := (clock_timestamp() at time zone 'utc')::date;
  delete from public.ai_usage where day < d - 7;
  select coalesce(sum(n), 0) into g from public.ai_usage where day = d;
  if g >= p_global_limit then return 'global'; end if;
  insert into public.ai_usage (user_id, day, kind, n) values (p_user, d, p_kind, 1)
    on conflict (user_id, day, kind) do update set n = public.ai_usage.n + 1 where public.ai_usage.n < p_user_limit
    returning n into u;
  if u is null then return 'user'; end if;
  return 'ok';
end $$;
revoke all on function public.ai_hit(uuid, text, int, int) from public, anon, authenticated;
grant execute on function public.ai_hit(uuid, text, int, int) to service_role;
