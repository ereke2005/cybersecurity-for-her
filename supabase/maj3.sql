-- À exécuter une fois, après maj2.sql : journal des actions
create table journal(id bigint generated always as identity primary key, quand timestamptz not null default now(), qui text, action text, objet text);
alter table journal enable row level security;
create policy lecture on journal for select using(est_admin());
grant select on journal to authenticated;
create function noter() returns trigger language plpgsql security definer set search_path=public as
$$ begin
 insert into journal(qui,action,objet) values(coalesce((select email::text from auth.users where id=auth.uid()),'visiteur'),
  case tg_op when 'INSERT' then 'Ajout' when 'UPDATE' then 'Modification' else 'Suppression' end, tg_table_name);
 return null;
end $$;
create trigger j after insert or update or delete on departements for each row execute function noter();
create trigger j after insert or update or delete on membres for each row execute function noter();
create trigger j after insert or update or delete on publications for each row execute function noter();
create trigger j after insert or update or delete on demandes for each row execute function noter();
create trigger j after insert or update or delete on equipe for each row execute function noter();
create trigger j after insert or update or delete on admins for each row execute function noter();
