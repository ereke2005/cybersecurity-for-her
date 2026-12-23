create table admins(user_id uuid primary key);
create table departements(id uuid primary key default gen_random_uuid(), nom text not null, universite text not null,
 code_membre uuid unique not null default gen_random_uuid(), code_resp uuid unique not null default gen_random_uuid());
create table membres(id uuid primary key default gen_random_uuid(), departement_id uuid not null references departements on delete cascade,
 nom text not null check(length(nom) between 2 and 80), email text not null, role text not null check(role in('membre','responsable')),
 date_adhesion date not null default current_date, unique(departement_id,email));
create unique index un_responsable on membres(departement_id) where role='responsable';
alter table admins enable row level security;
alter table departements enable row level security;
alter table membres enable row level security;
create function est_admin() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from admins where user_id=auth.uid()) $$;
create policy a on departements for all using(est_admin()) with check(est_admin());
create policy a on membres for all using(est_admin()) with check(est_admin());
create function invitation(p_code uuid) returns json language sql security definer set search_path=public as
$$ select json_build_object('nom',nom,'universite',universite,'role',case when code_resp=p_code then 'responsable' else 'membre' end)
 from departements where p_code in(code_membre,code_resp) $$;
create function rejoindre(p_code uuid,p_nom text,p_email text) returns uuid language plpgsql security definer set search_path=public as
$$ declare d departements; r uuid; begin
 select * into d from departements where p_code in(code_membre,code_resp);
 if d.id is null then raise exception 'Lien d’invitation invalide'; end if;
 insert into membres(departement_id,nom,email,role) values(d.id,trim(p_nom),lower(trim(p_email)),
  case when d.code_resp=p_code then 'responsable' else 'membre' end) returning id into r;
 return r;
exception when unique_violation then raise exception 'Cet e-mail est déjà inscrit, ou ce département a déjà un responsable';
end $$;
create function attestation(p_id uuid) returns json language sql security definer set search_path=public as
$$ select json_build_object('nom',m.nom,'role',m.role,'date',m.date_adhesion,'departement',d.nom,'universite',d.universite)
 from membres m join departements d on d.id=m.departement_id where m.id=p_id $$;
create table publications(id uuid primary key default gen_random_uuid(), type text not null check(type in('evenement','actualite','temoignage')),
 titre text not null, texte text not null, jour date not null);
alter table publications enable row level security;
create policy lecture on publications for select using(true);
create policy a on publications for all using(est_admin()) with check(est_admin());
create function liste_departements() returns json language sql security definer set search_path=public as
$$ select json_agg(json_build_object('nom',nom,'universite',universite,'code_membre',code_membre)) from departements $$;
-- Après avoir créé votre compte dans Authentication > Users, copiez son UID :
-- insert into admins values ('VOTRE-UID');
