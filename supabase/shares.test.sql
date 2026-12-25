-- Va detrás de shares.sql. Todo se deshace al final: no deja filas.
begin;
do $$
declare d text := 'prueba-' || left(gen_random_uuid()::text, 20); n int;
begin
  delete from public.shares;
  set local role anon;
  for i in 1..25 loop insert into public.shares (device) values (d); end loop;
  reset role;
  select count(*) into n from public.shares; assert n = 20, 'tope por móvil';
  for i in 1..600 loop insert into public.shares (device) values (d || i); end loop;
  select count(*) into n from public.shares; assert n = 500, 'tope por hora';
end $$;
rollback;
