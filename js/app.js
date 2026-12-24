const lien=h=>location.href.split('#')[0]+'#'+h;
const essai=sb?'':'<p><strong>Mode essai :</strong> les données restent sur cet appareil et les liens ne marchent pas ailleurs.</p>';

const carte=(t,x)=>`<section><h3>${t}</h3><p>${x}</p></section>`;
const grille=l=>'<div class="g">'+l.map(c=>carte(...c)).join('')+'</div>';
const publications=(l,type,vide)=>l.filter(p=>p.type===type).map(p=>carte(esc(p.titre),esc(p.jour)+'<br>'+esc(p.texte))).join('')||`<p>${vide}</p>`;
async function page(){
 const [p,v]=location.hash.slice(1).split('=');
 if(p==='espace'&&sb)return espace();
 if(p==='rejoindre'&&sb)return adhesion(v);
 if(['admin','connexion','opportunites','participer'].includes(p))return pro(p);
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
  app.innerHTML='<div class="hero"><h1>Nées au Togo, tournées vers l’Afrique</h1><p>Cybersecurity for Her est portée par des jeunes femmes qui veulent voir plus de femmes dans la technologie.</p></div><h2>Ce qui nous anime</h2>'+grille([['Apprendre','Oser la technologie et progresser ensemble.'],['Tisser des liens','Créer des liens entre étudiantes et professionnelles.'],['Agir','Ouvrir la voie à d’autres femmes dans le numérique.']])+'<p><a class="btn" href="#adherer">Rejoindre la communauté</a></p>';
 }else if(p==='evenements'||p==='actualites'){
  const e=p==='evenements';
  app.innerHTML=`<h1>${e?'Événements':'Actualités'}</h1>`+publications(await api.pubs(),e?'evenement':'actualite','Rien de publié pour le moment. Revenez bientôt.');
 }else if(p==='adherer'){
  const d=await api.liste();
  app.innerHTML='<h1>Adhérer</h1>'+(d.length?`<p>Choisissez votre université.</p><select><option value="">Mon département</option>${d.map(d=>`<option value="${d.code_membre}">${esc(d.universite)} : ${esc(d.nom)}</option>`).join('')}</select>`:'<p>Aucun département n’est encore ouvert.</p>');
  const c=app.querySelector('select');if(c)c.onchange=()=>c.value&&(location.hash='rejoindre='+c.value);
 }else{
  const t=(await api.pubs()).filter(p=>p.type==='temoignage');
  const liste=l=>grille(l);
  app.innerHTML=`<div class="hero"><h1>Donner aux femmes africaines les moyens de sécuriser l’avenir numérique</h1><p>Un réseau universitaire panafricain qui réunit les jeunes femmes en cybersécurité, un campus et une communauté à la fois.</p><a class="btn" href="#adherer">Rejoindre la communauté</a> <a href="#participer">Devenir bénévole ou partenaire</a></div>`+
  '<h2>Notre ambition</h2>'+liste([['Jusqu’à 57 universités','Une présence à travers l’Afrique.'],['12 mois d’engagement','Un programme d’activités régulières.'],['Une communauté','Panafricaine, portée par ses responsables et bénévoles.']])+
  '<h2>Responsables universitaires</h2>'+liste([['Représenter','Porter Cybersecurity for Her dans son université.'],['Mobiliser','Réunir les étudiantes et recruter des bénévoles.'],['Organiser','Sensibilisation, événements et ateliers.'],['Rendre compte','Partager rapports et retours avec l’équipe centrale.']])+
  '<h2>Au programme</h2>'+liste([['Sensibiliser','Campagnes, vie privée et sécurité en ligne.'],['Se former','Ateliers d’initiation, formations et démonstrations.'],['Rencontrer','Webinaires, conférences et réseautage.'],['Se défier','Compétitions Capture-the-Flag.']])+
  '<h2>En présentiel, en ligne ou hybride</h2><p>Chaque équipe organise ses activités selon ses moyens et son contexte.</p><h2>Reconnaissance</h2><p>Au terme des 12 mois, les bénévoles et responsables qui remplissent les critères de participation pourront recevoir un certificat.</p>'+
  (t.length?'<h2>Témoignages</h2>'+grille(t.map(p=>[esc(p.titre),esc(p.texte)])):'');
 }
 scrollTo(0,0);
}
onhashchange=()=>page().catch(e=>app.textContent='Erreur : '+e.message);onhashchange();