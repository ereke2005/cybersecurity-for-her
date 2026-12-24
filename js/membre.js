async function demanderCode(email,creer,ensuite){
  ok(await sb.auth.signInWithOtp({email,options:{shouldCreateUser:creer}}));
  app.innerHTML=`<h1>Vérifiez votre e-mail</h1><p>Saisissez le code envoyé à ${esc(email)}.</p><form><input name="token" inputmode="numeric" autocomplete="one-time-code" placeholder="Code reçu" required><button>Valider</button></form>`;
  formulaire('form',async d=>{ok(await sb.auth.verifyOtp({email,token:d.token.trim(),type:'email'}));await ensuite()});
 }
 async function adhesion(code){
  const i=await api.invitation(code);
  if(!i){app.innerHTML='<h1>Lien invalide</h1>';return}
  app.innerHTML=`<h1>Rejoindre ${esc(i.nom)}</h1><p>${esc(i.universite)}, en tant que ${i.role}.</p><form><input name="nom" placeholder="Nom et prénom" required minlength="2" maxlength="80"><input name="email" type="email" placeholder="E-mail" required><button>Recevoir mon code</button></form>`;
  formulaire('form',d=>demanderCode(d.email.trim(),true,async()=>{
   ok(await sb.rpc('rejoindre',{p_code:code,p_nom:d.nom,p_email:d.email}));location.hash='espace'}));
 }
 async function espace(){
  if(!(await sb.auth.getSession()).data.session)return pro('connexion');
  const l=ok(await sb.rpc('mon_espace'));
  app.innerHTML=`<h1>Mon espace</h1><section><h2>Mon compte</h2><form id="n"><input name="nom" placeholder="Nom et prénom" value="${esc(l[0]?.nom||'')}" required><button>Mettre à jour mon nom</button></form><form id="m"><input name="password" type="password" autocomplete="new-password" minlength="10" placeholder="Nouveau mot de passe (10 caractères minimum)" required><button>Enregistrer le mot de passe</button></form><button id="out">Se déconnecter</button></section><h2>Mes attestations</h2>`+
   (l.length?l.map(()=>'<canvas width="1600" height="1130"></canvas><button class="dl">Télécharger</button>').join(''):'<p>Aucune attestation. <a href="#adherer">Choisissez votre université</a>.</p>');
  const c=app.querySelectorAll('canvas');
  for(let k=0;k<l.length;k++){await dessiner(c[k],l[k]);app.querySelectorAll('.dl')[k].onclick=()=>{const a=document.createElement('a');a.href=c[k].toDataURL();a.download='attestation.png';a.click()}}
  formulaire('#n',async d=>{ok(await sb.rpc('maj_nom',{p_nom:d.nom}));await page()});
  formulaire('#m',async d=>{ok(await sb.auth.updateUser({password:d.password}));alert('Mot de passe enregistré')});
  app.querySelector('#out').onclick=async()=>{await sb.auth.signOut();location.hash=''};
 }
 
 // Déconnexion après 3 minutes sans activité (onglet fermé ou appareil en veille compris)
 const DELAI=3*60*1000;
 let sortie=false;
 async function controler(active){
  if(!sb||sortie||!(await sb.auth.getSession()).data.session){if(active)localStorage.cfh_actif=Date.now();return}
  const dernier=Number(localStorage.cfh_actif)||Date.now();
  if(Date.now()-dernier>DELAI){
   sortie=true;await sb.auth.signOut({scope:'local'});delete localStorage.cfh_actif;
   alert('Vous avez été déconnectée pour cause d’inactivité.');location.hash='connexion';location.reload();return}
  if(active||!localStorage.cfh_actif)localStorage.cfh_actif=Date.now();
 }
 ['pointerdown','pointermove','keydown','scroll','touchstart'].forEach(e=>addEventListener(e,()=>controler(true),{passive:true}));
 document.addEventListener('visibilitychange',()=>controler(false));
 setInterval(()=>controler(false),5000);
 controler(false);