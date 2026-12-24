-- À exécuter une fois, après maj3.sql : comptes membres
alter table equipe add column nom text, add column depuis date not null default current_date;
create function mon_email() returns text language sql security definer set search_path=public as
$$ select lower(email::text) from auth.users where id=auth.uid() $$;
create or replace function rejoindre(p_code uuid,p_nom text,p_email text) returns uuid language plpgsql security definer set search_path=public as
$$ declare d departements; r uuid; begin
 if mon_email() is distinct from lower(trim(p_email)) then raise exception 'Confirmez d’abord votre e-mail'; end if;
 select * into d from departements where p_code in(code_membre,code_resp);
 if d.id is null then raise exception 'Lien d’invitation invalide'; end if;
 select id into r from membres where departement_id=d.id and email=mon_email();
 if r is not null then return r; end if;
 insert into membres(departement_id,nom,email,role) values(d.id,trim(p_nom),mon_email(),case when d.code_resp=p_code then 'responsable' else 'membre' end) returning id into r;
 return r;
exception when unique_violation then raise exception 'Ce département a déjà un responsable';
end $$;
revoke execute on function rejoindre(uuid,text,text) from public,anon;
grant execute on function rejoindre(uuid,text,text) to authenticated;
create function mon_espace() returns json language sql security definer set search_path=public as
$$ select coalesce(json_agg(x),'[]') from(
 select m.nom,m.role,m.date_adhesion as date,d.nom as departement,d.universite from membres m join departements d on d.id=m.departement_id where m.email=mon_email()
 union all select coalesce(e.nom,(select nom from membres where email=mon_email() limit 1),mon_email()),'partenariats',e.depuis,'Cybersecurity for Her',''
 from equipe e where e.user_id=auth.uid() and e.role='partenariats') x $$;
create function maj_nom(p_nom text) returns void language plpgsql security definer set search_path=public as
$$ begin
 if length(trim(p_nom)) not between 2 and 80 then raise exception 'Nom invalide'; end if;
 update membres set nom=trim(p_nom) where email=mon_email();
 update equipe set nom=trim(p_nom) where user_id=auth.uid();
end $$;
