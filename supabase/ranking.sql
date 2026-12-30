-- Ranking mensual voluntario. Se ejecuta una vez en Supabase → SQL Editor.
-- Solo guarda el apodo y los puntos de quien lo activa. La app no toca la tabla: usa las tres funciones.
create table if not exists public.ranking (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nick text not null check (char_length(nick) between 3 and 16),
  month date not null check (extract(day from month) = 1),
  pts int not null check (pts between 0 and 186),
  updated_at timestamptz not null default now()
);
-- Versión de los datos de la persona con la que se calcularon los puntos.
alter table public.ranking add column if not exists rev int not null default 0;
create unique index if not exists ranking_nick on public.ranking (lower(nick));
create index if not exists ranking_month on public.ranking (month, pts desc);
alter table public.ranking enable row level security;
revoke all on public.ranking from public, anon, authenticated;

-- El mes lo dice el móvil (cada país cambia de día a una hora), pero solo vale el actual.
create or replace function public.rank_month_ok(p_month date) returns boolean
language sql stable set search_path = '' as $$
  select p_month is not null and p_month in (
    date_trunc('month', (now() at time zone 'utc') - interval '12 hours')::date,
    date_trunc('month', (now() at time zone 'utc') + interval '14 hours')::date)
$$;

-- Solo entra o cambia de apodo quien lo pulsa (p_join). La subida automática solo toca los puntos de una fila que ya existe.
-- Un móvil con datos más antiguos (p_rev menor) no pisa los puntos del día; pasado un día sí, por si la copia se empezó de nuevo.
drop function if exists public.rank_save(text, date, int);
drop function if exists public.rank_save(text, date, int, boolean);
create or replace function public.rank_save(p_nick text, p_month date, p_pts int, p_join boolean default false, p_rev int default null) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n text := regexp_replace(btrim(coalesce(p_nick, '')), '\s+', ' ', 'g'); top int;
begin
  if u is null then raise exception 'auth' using errcode = '42501'; end if;
  if not public.rank_month_ok(p_month) then return 'month'; end if;
  if n !~ '^[[:alnum:] _-]{3,16}$' or n ~ '[0-9]{5}' or n !~ '[[:alpha:]]' then return 'nick'; end if;
  -- Antes de buscar palabras feas se quitan nombres y palabras normales que las contienen.
  if regexp_replace(regexp_replace(lower(n), '[^[:alpha:]]', '', 'g'), '(maricarmen|maricruz|maricel|computa|disputa|reputa|diputa|imputa|nazir|nazar|shiitake|shitake)', '.', 'g') ~ '(wellmax|admin|soporte|support|puta|puto|mierda|gilipoll|cabron|cabrón|maric|nazi|hitler|fuck|shit|nigg|fagg|cunt|whore|rapist|porn)' then return 'nick'; end if;
  -- Máximo 6 puntos por día transcurrido del mes.
  top := 6 * least(31, greatest(1, ((now() at time zone 'utc') + interval '14 hours')::date - p_month + 1));
  top := least(top, greatest(0, coalesce(p_pts, 0)));
  if coalesce(p_join, false) then
    insert into public.ranking as r (user_id, nick, month, pts, rev) values (u, n, p_month, top, coalesce(p_rev, 0))
      on conflict (user_id) do update set nick = excluded.nick, month = excluded.month, pts = excluded.pts, rev = excluded.rev, updated_at = now();
  else
    update public.ranking set month = p_month, pts = top, rev = coalesce(p_rev, rev), updated_at = now()
      where user_id = u and (p_rev is null or p_rev >= rev or updated_at < now() - interval '1 day');
    if not found and not exists (select 1 from public.ranking where user_id = u) then return 'gone'; end if;
  end if;
  -- Quien deja de usar la app desaparece también de la tabla.
  delete from public.ranking where month < (p_month - interval '2 months')::date;
  return 'ok';
exception when unique_violation then return 'taken';
end $$;

-- Quien no abre la app pierde 1 punto al día desde el cuarto día entero sin usarla (updated_at = última vez que la abrió).
-- Hasta que haya 20 personas solo se dice cuántas son.
create or replace function public.rank_top(p_month date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); n int; res jsonb;
begin
  if u is null then raise exception 'auth' using errcode = '42501'; end if;
  if not public.rank_month_ok(p_month) then return jsonb_build_object('total', 0, 'open', false, 'rows', '[]'::jsonb, 'me', null); end if;
  select count(*) into n from public.ranking where month = p_month;
  with v as (select user_id, nick, updated_at, greatest(0, pts - greatest(0, floor(extract(epoch from now() - updated_at) / 86400)::int - 4)) as pts
             from public.ranking where month = p_month),
  t as (select user_id, nick, pts, rank() over (order by pts desc) as pos, row_number() over (order by pts desc, updated_at, user_id) as i from v)
  select jsonb_build_object('total', n, 'open', n >= 20,
    'rows', case when n >= 20 then coalesce((select jsonb_agg(jsonb_build_object('p', pos, 'n', nick, 's', pts, 'me', user_id = u) order by i) from t where i <= 100), '[]'::jsonb) else '[]'::jsonb end,
    'me', (select jsonb_build_object('p', case when n >= 20 then pos end, 's', pts, 'n', nick) from t where user_id = u)) into res;
  return res;
end $$;

create or replace function public.rank_leave() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'auth' using errcode = '42501'; end if;
  delete from public.ranking where user_id = auth.uid();
end $$;

revoke all on function public.rank_month_ok(date), public.rank_save(text, date, int, boolean, int), public.rank_top(date), public.rank_leave() from public, anon, authenticated;
grant execute on function public.rank_save(text, date, int, boolean, int), public.rank_top(date), public.rank_leave() to authenticated;
notify pgrst, 'reload schema';
