-- Va detrás de ai.sql y antes de desplegar coach-ai. Se puede repetir.
-- Cada consulta se admite en una sola operación: un día UTC, los tres límites y una reserva con identificador.
alter table public.ai_usage add column if not exists tokens bigint not null default 0;
create table if not exists public.ai_ops (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('chat','vision')),
  reserved bigint not null check (reserved >= 0),
  done boolean not null default false,
  refunded boolean not null default false
);
create index if not exists ai_ops_day on public.ai_ops (day);
create index if not exists ai_ops_user on public.ai_ops (user_id);
alter table public.ai_ops enable row level security;
revoke all on public.ai_ops from public, anon, authenticated;

-- Devuelve {"r":"ok","id":…}, {"r":"user"} (límite de la persona) o {"r":"global"}. Un rechazo no gasta nada.
create or replace function public.ai_take(p_user uuid, p_kind text, p_user_limit int, p_global_limit int, p_tokens bigint, p_token_limit bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare d date; op uuid;
begin
  -- De una en una: dos personas no pueden ocupar a la vez la última plaza.
  perform pg_advisory_xact_lock(hashtextextended('wm_ai', 0));
  perform 1 from auth.users where id = p_user for key share; -- mismo orden que el borrado de la cuenta
  d := (clock_timestamp() at time zone 'utc')::date;
  delete from public.ai_usage where day < d - 7;
  delete from public.ai_ops where day < d - 7;
  if (select coalesce(sum(n), 0) from public.ai_usage where day = d) >= p_global_limit then return '{"r":"global"}'; end if;
  if (select coalesce(sum(n), 0) from public.ai_usage where user_id = p_user and day = d and kind = p_kind) >= p_user_limit
     or (select coalesce(sum(tokens), 0) from public.ai_usage where user_id = p_user and day = d) + p_tokens > p_token_limit
  then return '{"r":"user"}'; end if;
  insert into public.ai_usage (user_id, day, kind, n, tokens) values (p_user, d, p_kind, 1, p_tokens)
    on conflict (user_id, day, kind) do update set n = public.ai_usage.n + 1, tokens = public.ai_usage.tokens + excluded.tokens;
  insert into public.ai_ops (user_id, day, kind, reserved) values (p_user, d, p_kind, p_tokens) returning id into op;
  return jsonb_build_object('r', 'ok', 'id', op);
end $$;

-- Cierra una reserva una sola vez, en el día en que se hizo. Repetirlo no cambia nada.
-- p_refund: el proveedor estaba saturado, se devuelve entera (20 veces al día por persona; después el uso cuenta). p_tokens: consumo final comprobado, también si pasó de la reserva.
-- Sin ninguno de los dos, la medición quedó a medias y se conserva la reserva.
create or replace function public.ai_settle(p_id uuid, p_tokens bigint, p_refund boolean default false)
returns boolean language plpgsql security definer set search_path = '' as $$
declare o public.ai_ops; back boolean;
begin
  perform 1 from public.ai_usage u join public.ai_ops p on p.user_id = u.user_id and p.day = u.day and p.kind = u.kind where p.id = p_id for update of u;
  update public.ai_ops set done = true where id = p_id and not done returning * into o;
  if not found then return false; end if;
  back := coalesce(p_refund, false) and (select count(*) from public.ai_ops where user_id = o.user_id and day = o.day and refunded) < 20;
  if back then update public.ai_ops set refunded = true where id = p_id; end if;
  update public.ai_usage set
    n = greatest(0, n - case when back then 1 else 0 end),
    tokens = greatest(0, tokens + case when p_refund then -o.reserved when p_tokens >= 0 then p_tokens - o.reserved else 0 end)
  where user_id = o.user_id and day = o.day and kind = o.kind;
  return true;
end $$;
drop function if exists public.ai_budget(uuid, text, date, bigint, bigint);
revoke all on function public.ai_take(uuid, text, int, int, bigint, bigint), public.ai_settle(uuid, bigint, boolean) from public, anon, authenticated;
grant execute on function public.ai_take(uuid, text, int, int, bigint, bigint), public.ai_settle(uuid, bigint, boolean) to service_role;
