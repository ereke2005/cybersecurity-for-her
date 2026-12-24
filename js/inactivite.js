// Déconnexion automatique après inactivité
const DELAI=3*60*1000; // 3 minutes (pour 3 secondes : 3*1000)
if(sb){
 const ACTIVITE='cfh_activite';
 const SESSION='sb-'+new URL(URL_SB).hostname.split('.')[0]+'-auth-token';
 let enCours=false;
 // La date est dans localStorage : commune à tous les onglets, conservée après fermeture
 const expire=()=>Date.now()-Number(localStorage.getItem(ACTIVITE)||Date.now())>=DELAI;
 const verifier=async()=>{
  if(enCours||!expire())return;
  enCours=true;
  const connectee=(await sb.auth.getSession()).data.session;
  if(connectee){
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
 addEventListener('storage',e=>{if(e.key===SESSION&&!e.newValue)location.reload()});
 setInterval(verifier,1000);
 verifier();
 if(sessionStorage.cfh_expire){
  delete sessionStorage.cfh_expire;
  setTimeout(()=>alert('Vous avez été déconnectée pour cause d’inactivité.'),300);
 }
}
