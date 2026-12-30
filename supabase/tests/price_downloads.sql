begin;
set local role service_role;
insert into public.price_downloads(email,file,page,utm_source,utm_medium)
values('qa@example.invalid','papa','/precios-mayoristas/papa','google','organic'),
('qa@example.invalid','mercado/talca','/precios-mayoristas/mercado/talca',null,null),
('otra@example.invalid','hoy','/precios-mayoristas',null,null);
reset role;
do $$ begin
  assert (select count(*) from public.price_downloads where email='qa@example.invalid' and created_at is not null) = 2, 'Each file is its own row';
  assert (select relrowsecurity from pg_class where oid='public.price_downloads'::regclass);
  assert not has_table_privilege('anon','public.price_downloads','select,insert,update,delete'), 'The public key reads and writes nothing';
  assert not has_table_privilege('authenticated','public.price_downloads','select,insert,update,delete');
  assert not exists(select 1 from pg_trigger where tgrelid='public.price_downloads'::regclass), 'A download starts no commercial automation';
  begin
    insert into public.price_downloads(email,file,page) values('QA@example.invalid','papa','/precios-mayoristas/papa');
    raise exception 'An address with capitals would escape a deletion request';
  exception when check_violation then null; end;
  begin
    insert into public.price_downloads(email,file,page) values('qa@example.invalid','../datos','/precios-mayoristas/papa');
    raise exception 'Unknown files are rejected';
  exception when check_violation then null; end;
end $$;
rollback;
