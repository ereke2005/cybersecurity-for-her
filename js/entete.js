// Menu du haut selon l'état de connexion
if(sb){
 const lienCompte=document.querySelector('header a[href="#connexion"]');
 const espaceLien=document.createElement('a');
 espaceLien.href='#connexion';espaceLien.textContent='Mon espace';espaceLien.hidden=true;
 lienCompte.before(espaceLien);
 let connectee=false;
 sb.auth.onAuthStateChange((_,session)=>{
  if(connectee===!!session)return;
  connectee=!!session;
  espaceLien.hidden=!connectee;
  lienCompte.textContent=connectee?'Se déconnecter':'Se connecter'; // traduit par i18n.js
 });
 lienCompte.onclick=async e=>{
  if(!connectee)return;
  e.preventDefault();
  const {error}=await sb.auth.signOut({scope:'local'});
  if(error)localStorage.removeItem('sb-'+new URL(URL_SB).hostname.split('.')[0]+'-auth-token');
  localStorage.removeItem('cfh_moi');
  history.replaceState(null,'','#');
  location.reload();
 };
}
