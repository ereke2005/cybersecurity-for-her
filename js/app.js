const lien=h=>location.href.split('#')[0]+'#'+h;
const essai=sb?'':'<p><strong>Mode essai :</strong> les données restent sur cet appareil et les liens ne marchent pas ailleurs.</p>';

const carte=(t,x)=>`<section><h3>${t}</h3><p>${x}</p></section>`;
const grille=l=>'<div class="g">'+l.map(c=>carte(...c)).join('')+'</div>';
const publications=(l,type,vide)=>l.filter(p=>p.type===type).map(p=>carte(esc(p.titre),esc(p.jour)+'<br>'+esc(p.texte))).join('')||`<p>${vide}</p>`;
async function page(){
 const [p,v]=location.hash.slice(1).split('=');
 if(['admin','opportunites','participer'].includes(p))return pro(p);
 if(p==='rejoindre'){
  const i=await api.invitation(v);
  if(!i){app.innerHTML='<h1>Lien invalide</h1><p>Demandez un nouveau lien à votre responsable.</p>';return}
  app.innerHTML=`<h1>Rejoindre ${esc(i.nom)}</h1><p>${esc(i.universite)}, en tant que ${i.role}.</p>${essai}
  <form><input name="n" placeholder="Nom et prénom" required minlength="2" maxlength="80"><input name="e" type="email" placeholder="E-mail" required>
  <button>Rejoindre et obtenir mon attestation</button></form>`;
  app.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const f=ev.target;
   try{location.hash='attestation='+await api.rejoindre(v,f.n.value.trim(),f.e.value.trim())}catch(e){alert(e.message)}};
 }else if(p==='attestation'){
  const a=await api.attestation(v);
  if(!a){app.innerHTML='<h1>Attestation introuvable</h1>';return}
  app.innerHTML=`<h1>Mon espace membre</h1><p>Gardez l’adresse de cette page : elle vous sert de connexion.</p><section><h2>Carte de membre</h2><p><strong>${esc(a.nom)}</strong><br>${a.role}, ${esc(a.departement)}<br>${esc(a.universite)}</p></section><h2>Événements à venir</h2>${publications(await api.pubs(),'evenement','Aucun événement pour le moment.')}<h2>Mon attestation</h2><canvas width="1600" height="1130"></canvas><button>Télécharger l’attestation</button>`;
  localStorage.cfh_moi=v;
  const c=app.querySelector('canvas');await dessiner(c,a);
  app.querySelector('button').onclick=()=>{const l=document.createElement('a');l.href=c.toDataURL();l.download='attestation.png';l.click()};
 }else if(p==='apropos'){
  app.innerHTML='<h1>Qui sommes-nous ?</h1><p>Cybersecurity for Her est une communauté fondée par BINAWAI Ereke Rachel pour former et réunir les femmes autour de la cybersécurité, université par université.</p>';
 }else if(p==='evenements'||p==='actualites'){
  const e=p==='evenements';
  app.innerHTML=`<h1>${e?'Événements':'Actualités'}</h1>`+publications(await api.pubs(),e?'evenement':'actualite','Rien de publié pour le moment. Revenez bientôt.');
 }else if(p==='adherer'){
  const d=await api.liste();
  app.innerHTML='<h1>Adhérer</h1>'+(d.length?`<p>Choisissez votre université.</p><select><option value="">Mon département</option>${d.map(d=>`<option value="${d.code_membre}">${esc(d.universite)} : ${esc(d.nom)}</option>`).join('')}</select>`:'<p>Aucun département n’est encore ouvert.</p>');
  const c=app.querySelector('select');if(c)c.onchange=()=>c.value&&(location.hash='rejoindre='+c.value);
 }else if(p==='connexion'){
  const moi=localStorage.cfh_moi;
  app.innerHTML='<h1>Se connecter</h1>'+(moi?`<p><a class="btn" href="#attestation=${esc(moi)}">Ouvrir mon espace</a></p>`:'<p>Ouvrez le lien de votre espace membre, reçu lors de votre adhésion.</p>');
 }else{
  const t=(await api.pubs()).filter(p=>p.type==='temoignage');
  app.innerHTML=`<div class="hero"><p>Former, innover, protéger</p><h1>La communauté qui ouvre la cybersécurité aux femmes d’Afrique</h1><p>Formations, événements, projets et mentorat, université par université.</p><a class="btn" href="#adherer">Rejoindre la communauté</a> <a href="#evenements" style="color:var(--t)">Voir les événements</a></div>
  <h2>Quatre pôles, une même ambition</h2>`+grille([['CFH Challenge','Un défi annuel de cybersécurité entre universités.'],['CFH Academy','Des parcours de formation et de certification.'],['CFH Média','Articles et conseils pour se protéger en ligne.'],['CFH Labs','Des projets pour répondre à des problèmes concrets.']])+
  '<h2>Apprendre, partager et créer</h2>'+grille([['Apprentissage','Réseaux, cryptographie et défense, à tous les niveaux.'],['Innovation','Hackathons et projets communautaires.'],['Collaboration','Mentorat, réseau et opportunités professionnelles.'],['Recherche','Publications et conférences.']])+
  (t.length?'<h2>Témoignages</h2>'+grille(t.map(p=>[esc(p.titre),esc(p.texte)])):'')+'<div class="hero"><h2>Prête à rejoindre l’aventure ?</h2><a class="btn" href="#adherer">Devenir membre</a></div>';
 }
 scrollTo(0,0);
}
onhashchange=()=>page().catch(e=>app.textContent='Erreur : '+e.message);onhashchange();
