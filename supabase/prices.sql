-- WellMaxxing AI · precios de la comunidad. Ejecutar una vez en Supabase → SQL Editor.
-- Solo la función del servidor (service_role) toca esta tabla; la app nunca la lee directamente.
-- Se guarda producto, tienda y precio. El usuario solo sirve para poner límites y borrar sus datos al borrar la cuenta; nunca se muestra.
create table if not exists public.shared_prices (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  name text not null,
  store text not null,
  price numeric(7,2) not null check (price >= 0.05 and price <= 500),
  created_at timestamptz not null default now()
);
create index if not exists shared_prices_key_idx on public.shared_prices (key, created_at desc);
create index if not exists shared_prices_user_idx on public.shared_prices (user_id, created_at desc);
alter table public.shared_prices enable row level security;
revoke all on public.shared_prices from anon, authenticated;
grant usage on schema public to service_role;
grant all on table public.shared_prices to service_role;
grant all on all sequences in schema public to service_role;

-- Una sola aportación por persona, producto y tienda: se queda la última. A partir de aquí todo se puede repetir.
delete from public.shared_prices a using public.shared_prices b
  where a.user_id = b.user_id and a.key = b.key and lower(a.store) = lower(b.store) and (a.created_at, a.id) < (b.created_at, b.id);
create unique index if not exists shared_prices_one on public.shared_prices (user_id, key, lower(store));

-- Guarda o corrige un precio en una operación: si falla, queda el anterior.
-- El límite cuenta productos y tiendas distintos en 24 horas; corregir uno que ya tenías se puede siempre.
create or replace function public.price_put(p_user uuid, p_key text, p_name text, p_store text, p_price numeric, p_limit int) returns text
language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('wm_price' || p_user, 0));
  if not exists (select 1 from public.shared_prices where user_id = p_user and key = p_key and lower(store) = lower(p_store))
     and (select count(*) from public.shared_prices where user_id = p_user and created_at > now() - interval '24 hours') >= p_limit
  then return 'limit'; end if;
  insert into public.shared_prices (user_id, key, name, store, price, created_at) values (p_user, p_key, p_name, p_store, p_price, clock_timestamp())
    on conflict (user_id, key, lower(store)) do update set name = excluded.name, store = excluded.store, price = excluded.price, created_at = excluded.created_at;
  return 'ok';
end $$;

-- Mediana por tienda de los últimos 60 días sobre todas las filas. Con código manda el producto exacto;
-- lo apuntado solo por nombre sale aparte («approx») y únicamente si en esa tienda no hay nada exacto.
create or replace function public.price_get(p_name text, p_code text) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with v as (select *, lower(store) as s, p_code <> '' and key <> p_code as aprox from public.shared_prices
             where key in (p_name, nullif(p_code, '')) and created_at >= now() - interval '60 days'),
  t as (select s, bool_and(aprox) as aprox from v group by s),
  g as (select v.s, (array_agg(v.store order by v.created_at desc, v.id desc))[1] as store, round((percentile_cont(0.5) within group (order by v.price))::numeric, 2) as price,
               count(distinct v.user_id) as n, (max(v.created_at) at time zone 'utc')::date as d, t.aprox
        from v join t on t.s = v.s and t.aprox = v.aprox group by v.s, t.aprox order by 3, 1 limit 8)
  select coalesce(jsonb_agg(jsonb_build_object('store', store, 'price', price, 'n', n, 'date', d) || case when aprox then '{"approx":true}'::jsonb else '{}'::jsonb end order by price, s), '[]'::jsonb) from g
$$;
revoke all on function public.price_put(uuid, text, text, text, numeric, int), public.price_get(text, text) from public, anon, authenticated;
grant execute on function public.price_put(uuid, text, text, text, numeric, int), public.price_get(text, text) to service_role;
