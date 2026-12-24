// Déconnexion automatique après inactivité
const DELAI=3*60*1000; // 3 minutes (pour 3 secondes : 3*1000)
if(sb){
 const ACTIVITE='cfh_activite';
 const SESSION='sb-'+new URL(URL_SB).hostname.split('.')[0]+'-auth-token';
 let enCours=false;
 // La date est dans localStorage : commune à tous les onglets, conservée après fermeture
 const expire=()=>Date.now()-Number(localStorage.getItem(ACTIVITE)||Date.now())>=DELAI;
 const verifier=async()=>{
  if(!localStorage.getItem(ACTIVITE))localStorage.setItem(ACTIVITE,Date.now()); // démarre le compteur sans attendre un geste
  if(enCours||!expire())return;
  enCours=true;
  const connectee=(await sb.auth.getSession()).data.session;
  if(connectee){
   localStorage.cfh_motif='inactivite'; // pour alerter aussi les autres onglets
   const {error}=await sb.auth.signOut({scope:'local'});
   if(error)localStorage.removeItem(SESSION); // hors ligne : on efface quand même la session
   localStorage.removeItem('cfh_moi');
   sessionStorage.cfh_expire='1';
  }
  localStorage.removeItem(ACTIVITE);
  if(connectee){history.replaceState(null,'','#connexion');location.reload()}
  enCours=false;
 };
 const activite=()=>expire()?verifier():localStorage.setItem(ACTIVITE,Date.now());
 ['pointerdown','pointermove','keydown','scroll','touchstart'].forEach(e=>addEventListener(e,activite,{passive:true}));
 document.addEventListener('visibilitychange',verifier);
 // Déconnexion dans un autre onglet : on efface aussi les données affichées ici
 addEventListener('storage',e=>{if(e.key!==SESSION||e.newValue)return;if(localStorage.cfh_motif)sessionStorage.cfh_expire='1';location.reload()});
 setInterval(verifier,1000);
 sb.auth.onAuthStateChange((_,session)=>{if(session)localStorage.removeItem('cfh_motif')});
 verifier();
 if(sessionStorage.cfh_expire){
  delete sessionStorage.cfh_expire;
  const msg=document.createElement('p');
  msg.setAttribute('role','alert');
  msg.textContent='Vous avez été déconnectée pour cause d’inactivité.'; // traduit par i18n.js
  msg.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:100;width:max-content;max-width:90%;margin:0;padding:3px 10px;font-size:12px;color:#9b2c2c;background:#fdf2f2;border:1px solid #f0caca;border-radius:6px;cursor:pointer';
  msg.onclick=()=>msg.remove(); // un clic ferme l’alerte
  document.body.append(msg);
  // Le message disparaît en changeant de page ou en se reconnectant
  addEventListener('hashchange',()=>msg.remove(),{once:true});
  sb.auth.onAuthStateChange((_,session)=>{if(session)msg.remove()});
 }
}