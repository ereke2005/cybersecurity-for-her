-- À exécuter une fois, après schema.sql
create table equipe(user_id uuid primary key, role text not null check(role in('partenariats','departement')), departement_id uuid references departements on delete cascade);
create table demandes(id uuid primary key default gen_random_uuid(), type text not null check(type in('benevole','partenaire','mentorat')),
 nom text not null check(length(nom)<=100), email text not null check(length(email)<=150), message text not null check(length(message)<=1500),
 statut text not null default 'nouveau' check(statut in('nouveau','accepte','refuse')), cree date not null default current_date);
alter table equipe enable row level security; alter table demandes enable row level security;
alter table publications drop constraint publications_type_check;
alter table publications add check(type in('evenement','actualite','temoignage','offre','benevolat','mentorat'));
create function mon_role() returns text language sql security definer set search_path=public as
$$ select case when est_admin() then 'admin' else (select role from equipe where user_id=auth.uid()) end $$;
create function mon_dept() returns uuid language sql security definer set search_path=public as
$$ select departement_id from equipe where user_id=auth.uid() and role='departement' $$;
create policy resp on departements for select using(id=mon_dept());
create policy resp on membres for select using(departement_id=mon_dept());
create policy envoi on demandes for insert with check(statut='nouveau');
create policy a on demandes for all using(est_admin()) with check(est_admin());
create policy part on demandes for all using(type='partenaire' and mon_role()='partenariats') with check(type='partenaire' and mon_role()='partenariats');
create function liste_equipe() returns table(user_id uuid,email text,role text) language sql security definer set search_path=public as
$$ select u.id,u.email::text,coalesce(e.role,'admin') from auth.users u left join equipe e on e.user_id=u.id left join admins a on a.user_id=u.id
 where est_admin() and (a.user_id is not null or e.user_id is not null) $$;
create function definir_role(p_email text,p_role text,p_dept uuid default null) returns void language plpgsql security definer set search_path=public as
$$ declare u uuid; begin
 if not est_admin() then raise exception 'Accès refusé'; end if;
 select id into u from auth.users where lower(email)=lower(trim(p_email));
 if u is null then raise exception 'Créez d’abord ce compte dans Supabase > Authentication'; end if;
 if u=auth.uid() then raise exception 'Vous ne pouvez pas modifier votre propre accès'; end if;
 if p_role='departement' and p_dept is null then raise exception 'Choisissez un département'; end if;
 delete from admins where user_id=u; delete from equipe where user_id=u;
 if p_role='admin' then insert into admins values(u);
 elsif p_role<>'aucun' then insert into equipe values(u,p_role,p_dept); end if;
end $$;
grant select,insert,update,delete on departements,membres,publications,equipe,demandes to authenticated;
grant select on publications to anon; grant insert on demandes to anon;
