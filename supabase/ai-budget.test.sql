-- Solo en base de pruebas con un usuario ficticio.
begin;
do $$
declare u uuid := (select id from auth.users limit 1);
begin
 if u is null then raise exception 'Falta usuario ficticio'; end if;
 insert into public.ai_usage(user_id,day,kind,n,tokens) values(u,'2099-01-01','chat',1,0),(u,'2099-01-01','vision',1,0);
 assert public.ai_budget(u,'chat','2099-01-01',90,100);
 assert not public.ai_budget(u,'vision','2099-01-01',11,100);
 assert public.ai_budget(u,'vision','2099-01-01',10,100);
end $$;
rollback;
