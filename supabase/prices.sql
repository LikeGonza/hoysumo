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
