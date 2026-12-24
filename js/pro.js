let onglet='Vue d’ensemble', edition=null;
const NOMS={admin:'Administratrice',partenariats:'Responsable des partenariats',departement:'Responsable de département'};
const options=o=>Object.entries(o).map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const tableau=(t,l)=>l.length?`<div class="defile"><table><tr>${t.map(x=>`<th>${x}</th>`).join('')}</tr>${l.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`:'<p>Rien à afficher pour le moment.</p>';
const essayer=async f=>{try{await f()}catch(e){alert(e.message)}};
const formulaire=(sel,f)=>{const el=app.querySelector(sel);if(el)el.onsubmit=e=>{e.preventDefault();essayer(()=>f(Object.fromEntries(new FormData(el)),el))}};

async function pro(p){
 if(!sb){app.innerHTML='<h1>Service indisponible</h1><p>La base de données n’est pas reliée (js/config.js).</p>';return}
 if(p==='participer'){
  app.innerHTML=`<h1>Participer</h1><p>Devenez bénévole, demandez un mentorat ou proposez un partenariat.</p><form><select name="type">${options({benevole:'Devenir bénévole',mentorat:'Demander un mentorat',partenaire:'Devenir partenaire'})}</select><input name="nom" placeholder="Nom ou organisation" required maxlength="100"><input name="email" type="email" placeholder="E-mail" required><textarea name="message" rows="5" placeholder="Votre message" required maxlength="1500"></textarea><button>Envoyer ma demande</button></form>`;
  formulaire('form',async(d,el)=>{ok(await sb.from('demandes').insert(d));el.outerHTML='<p>Votre demande a été envoyée.</p>'});return}
 if(p==='opportunites'){
  const l=await api.pubs();
  app.innerHTML='<h1>Opportunités</h1>'+[['Offres','offre'],['Bénévolat','benevolat'],['Sessions de mentorat','mentorat']].map(([t,k])=>`<h2>${t}</h2>${publications(l,k,'Rien de publié pour le moment.')}`).join('')+'<p><a class="btn" href="#participer">Envoyer une demande</a></p>';return}
 if(!(await sb.auth.getSession()).data.session){
  app.innerHTML='<h1>Se connecter</h1><form><input name="email" type="email" placeholder="E-mail" required><input name="password" type="password" placeholder="Mot de passe" required><button>Se connecter</button></form>'+(localStorage.cfh_moi?`<p><a href="#attestation=${esc(localStorage.cfh_moi)}">Ouvrir mon espace membre</a></p>`:'<p>Pas encore de compte ? <a href="#adherer">Adhérer</a></p>');
  formulaire('form',async d=>{if((await sb.auth.signInWithPassword(d)).error)throw Error('Identifiants incorrects');await page()});
  app.querySelector('form').insertAdjacentHTML('beforeend','<button type="button" id="code">Recevoir un code par e-mail</button>');
  app.querySelector('#code').onclick=()=>essayer(async()=>{const e=app.querySelector('[name=email]');if(e.reportValidity())await demanderCode(e.value,false,page)});return}
 const role=ok(await sb.rpc('mon_role'));
 const sortir=async()=>{await sb.auth.signOut();onglet='Vue d’ensemble';await page()};
 if(!role)return espace();
 const lire=async t=>ok(await sb.from(t).select('*'));
 const [deps,mem,dem,pubs]=await Promise.all(['departements','membres','demandes','publications'].map(lire));
 const onglets={admin:['Vue d’ensemble','Départements','Membres','Demandes','Publications','Accès','Droits d’accès','Journal'],partenariats:['Vue d’ensemble','Demandes'],departement:['Vue d’ensemble','Membres']}[role];
 if(!onglets.includes(onglet))onglet=onglets[0];
 const dep=id=>esc(deps.find(d=>d.id===id)?.nom||'');
 const bouton=(a,id,t)=>`<button data-a="${a}" data-id="${id}">${t}</button>`;
 let h='';
 if(onglet==='Vue d’ensemble'){
  const n=t=>dem.filter(d=>d.type===t&&d.statut==='nouveau').length;
  const s={admin:[['Départements',deps.length],['Membres',mem.length],['Bénévoles à traiter',n('benevole')],['Mentorats à traiter',n('mentorat')],['Partenaires à traiter',n('partenaire')],['Publications',pubs.length]],
   partenariats:[['Partenaires à traiter',n('partenaire')],['Demandes reçues',dem.length]],departement:[['Membres de mon département',mem.length]]}[role];
  h='<div class="g">'+s.map(([t,v])=>`<section><strong class="chiffre">${v}</strong><br>${t}</section>`).join('')+'</div>';
  if(role==='admin')h+='<h2>Membres par département</h2>'+tableau(['Université','Département','Membres',''],deps.map(d=>{const k=mem.filter(m=>m.departement_id===d.id).length;return[esc(d.universite),esc(d.nom),k,`<div class="barre" style="width:${mem.length?k/mem.length*160:0}px"></div>`]}))+
  '<h2>Dernières demandes</h2>'+tableau(['Date','Type','Nom','Statut'],[...dem].sort((a,b)=>b.cree.localeCompare(a.cree)).slice(0,5).map(d=>[d.cree,d.type,esc(d.nom),d.statut]));
 }else if(onglet==='Droits d’accès'){
  h=tableau(['Action','Administratrice','Partenariats','Département','Visiteur'],[['Gérer les départements','Oui','','',''],['Voir les membres','Tous','','Son département',''],['Modifier ou supprimer un membre','Oui','','',''],['Traiter les demandes','Toutes','Partenariats','',''],['Publier','Oui','','',''],['Gérer les accès et le journal','Oui','','',''],['Envoyer une demande','Oui','Oui','Oui','Oui']]);
 }else if(onglet==='Journal'){
  const r=await sb.from('journal').select('*').order('id',{ascending:false}).limit(100);
  h=r.error?'<p>Exécutez supabase/maj3.sql pour activer le journal.</p>':tableau(['Date','Compte','Action','Table'],r.data.map(j=>[new Date(j.quand).toLocaleString('fr-FR'),esc(j.qui),j.action,j.objet]));
 }else if(onglet==='Départements'){
  h='<form id="f"><input name="nom" placeholder="Nom du département" required><input name="universite" placeholder="Université" required><button>Créer le département</button></form>'+
  tableau(['Département','Université','Membres','Liens d’invitation','Actions'],deps.map(d=>[esc(d.nom),esc(d.universite),mem.filter(m=>m.departement_id===d.id).length,bouton('lien',d.code_resp,'Responsable')+bouton('lien',d.code_membre,'Membres'),bouton('modif-departements',d.id,'Modifier')+bouton('suppr-departements',d.id,'Supprimer')]));
 }else if(onglet==='Membres'){
  h=(edition?`<form id="f"><input name="nom" placeholder="Nom et prénom" required minlength="2" maxlength="80"><select name="role">${options({membre:'Membre',responsable:'Responsable'})}</select></form>`:'')+'<input id="q" placeholder="Rechercher un membre"><button id="csv">Exporter en CSV</button>'+tableau(['Nom','E-mail','Département','Rôle','Actions'],mem.map(m=>[esc(m.nom),esc(m.email),dep(m.departement_id),m.role,`<a href="#attestation=${m.id}">Attestation</a> `+(role==='admin'?bouton('modif-membres',m.id,'Modifier')+bouton('suppr-membres',m.id,'Supprimer'):'')]));
 }else if(onglet==='Demandes'){
  h=tableau(['Date','Type','Contact','Message','Statut','Actions'],dem.map(d=>[d.cree,d.type,esc(d.nom)+'<br>'+esc(d.email),esc(d.message),d.statut,bouton('accepte',d.id,'Accepter')+bouton('refuse',d.id,'Refuser')+(role==='admin'?bouton('suppr-demandes',d.id,'Supprimer'):'')]));
 }else if(onglet==='Publications'){
  h=`<form id="f"><select name="type">${options({evenement:'Événement',actualite:'Actualité',offre:'Offre',benevolat:'Appel à bénévoles',mentorat:'Session de mentorat',temoignage:'Témoignage'})}</select><input name="titre" placeholder="Titre" required><textarea name="texte" placeholder="Texte" required></textarea><input name="jour" type="date" required><button>Publier</button></form>`+
  tableau(['Date','Type','Titre','Actions'],pubs.map(x=>[x.jour,x.type,esc(x.titre),bouton('modif-publications',x.id,'Modifier')+bouton('suppr-publications',x.id,'Supprimer')]));
 }else{
  const eq=ok(await sb.rpc('liste_equipe'));
  h=`<p>Créez d’abord le compte dans Supabase (Authentication, Users), puis donnez-lui un rôle ici.</p><form id="f"><input name="p_email" type="email" placeholder="E-mail du compte" required><select name="p_role">${options(NOMS)}<option value="aucun">Retirer l’accès</option></select><select name="p_dept"><option value="">Département (pour un responsable)</option>${deps.map(d=>`<option value="${d.id}">${esc(d.universite)} : ${esc(d.nom)}</option>`).join('')}</select><button>Enregistrer l’accès</button></form>`+
  tableau(['E-mail','Rôle','Actions'],eq.map(u=>[esc(u.email),NOMS[u.role],bouton('role',esc(u.email)+'" data-role="'+u.role,'Modifier')+bouton('retirer',esc(u.email),'Retirer l’accès')]));
 }
 app.innerHTML=`<h1>Tableau de bord</h1><p>${NOMS[role]} <button id="out">Se déconnecter</button> <a href="#espace">Mon compte et attestation</a></p><div class="tableau"><nav class="onglets">${onglets.map(o=>`<button data-o="${o}" ${o===onglet?'class="actif"':''}>${o}</button>`).join('')}</nav><div>${h}</div></div>`;
 const x=app.querySelector('#csv');if(x)x.onclick=()=>{const c=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['\ufeff'+[['Nom','E-mail','Département','Rôle','Adhésion'],...mem.map(m=>[m.nom,m.email,deps.find(d=>d.id===m.departement_id)?.nom||'',m.role,m.date_adhesion])].map(r=>r.map(c).join(';')).join('\n')],{type:'text/csv'}));l.download='membres.csv';l.click()};
 app.querySelector('#out').onclick=sortir;
 app.querySelectorAll('.onglets button').forEach(b=>b.onclick=()=>{onglet=b.dataset.o;edition=null;essayer(page)});
 const q=app.querySelector('#q');if(q)q.oninput=()=>app.querySelectorAll('tr+tr').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q.value.toLowerCase()));
 // Mode modification : on préremplit le formulaire
 const f=app.querySelector('#f');
 if(f&&edition){
  const ligne={departements:deps,membres:mem,publications:pubs}[edition.table].find(x=>x.id===edition.id);
  if(ligne){
   [...f.elements].forEach(c=>{if(c.name)c.value=ligne[c.name]});
   let ok_=f.querySelector('button');if(!ok_){ok_=document.createElement('button');f.append(ok_)}
   ok_.textContent='Enregistrer';
   const non=document.createElement('button');non.type='button';non.textContent='Annuler';f.append(non);
   non.onclick=()=>{edition=null;essayer(page)};
  }else edition=null;
 }
 formulaire('#f',async d=>{
  if(edition){
   const r=await sb.from(edition.table).update(d).eq('id',edition.id).select();
   if(r.error?.code==='23505')throw Error('Ce département a déjà un responsable');
   if(!ok(r).length)throw Error('Modification refusée');
   edition=null}
  else if(onglet==='Accès')ok(await sb.rpc('definir_role',{...d,p_dept:d.p_dept||null}));
  else ok(await sb.from(onglet==='Départements'?'departements':'publications').insert(d));
  await page()});
 app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>essayer(async()=>{
  const {a,id}=b.dataset;
  if(a==='lien'){const u=lien('rejoindre='+id);await navigator.clipboard.writeText(u).then(()=>b.textContent='Lien copié',()=>prompt('Copiez ce lien',u));return}
  if(a.startsWith('modif-')){edition={table:a.slice(6),id};await page();app.querySelector('#f')?.scrollIntoView();return}
  if(a==='role'){f.elements.p_email.value=id;f.elements.p_role.value=b.dataset.role;f.scrollIntoView();return}
  if(a==='retirer'){if(!confirm('Retirer l’accès ?'))return;ok(await sb.rpc('definir_role',{p_email:id,p_role:'aucun',p_dept:null}))}
  else if(a.startsWith('suppr-')){
   const t=a.slice(6);
   if(!confirm(t==='departements'?'Supprimer ce département et tous ses membres ?':'Supprimer définitivement ?'))return;
   ok(await sb.from(t).delete().eq('id',id));edition=null}
  else ok(await sb.from('demandes').update({statut:a}).eq('id',id));
  await page()}));
}