const sb=URL_SB&&window.supabase?supabase.createClient(URL_SB,CLE_SB):null;
const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const lire=()=>{try{return JSON.parse(localStorage.cfh)}catch{return{d:[],m:[]}}};
const ecrire=x=>localStorage.cfh=JSON.stringify(x);
const uid=()=>crypto.randomUUID();
const ok=r=>{if(r.error)throw r.error;return r.data};
const roleDe=(d,c)=>d.code_resp===c?'responsable':'membre';
const api=sb?{
 invitation:async c=>ok(await sb.rpc('invitation',{p_code:c})),
 rejoindre:async(c,n,e)=>ok(await sb.rpc('rejoindre',{p_code:c,p_nom:n,p_email:e})),
 attestation:async i=>ok(await sb.rpc('attestation',{p_id:i})),
 tout:async()=>({d:ok(await sb.from('departements').select('*')),m:ok(await sb.from('membres').select('*'))}),
 creer:async(nom,universite)=>ok(await sb.from('departements').insert({nom,universite})),
 liste:async()=>ok(await sb.rpc('liste_departements'))||[],
 pubs:async()=>ok(await sb.from('publications').select('*').order('jour',{ascending:false})),
 publier:async o=>ok(await sb.from('publications').insert(o))
}:{
 invitation:async c=>{const d=lire().d.find(d=>[d.code_membre,d.code_resp].includes(c));return d&&{...d,role:roleDe(d,c)}},
 rejoindre:async(c,nom,email)=>{const x=lire(),d=x.d.find(d=>[d.code_membre,d.code_resp].includes(c)),role=roleDe(d,c);
  email=email.toLowerCase();
  if(x.m.some(m=>m.departement_id===d.id&&(m.email===email||(role==='responsable'&&m.role===role))))throw Error('Cet e-mail est déjà inscrit, ou ce département a déjà un responsable');
  const id=uid();x.m.push({id,departement_id:d.id,nom,email,role,date_adhesion:new Date().toISOString().slice(0,10)});ecrire(x);return id},
 attestation:async i=>{const x=lire(),m=x.m.find(m=>m.id===i);if(!m)return;const d=x.d.find(d=>d.id===m.departement_id);
  return{nom:m.nom,role:m.role,date:m.date_adhesion,departement:d.nom,universite:d.universite}},
 tout:async()=>lire(),
 creer:async(nom,universite)=>{const x=lire();x.d.push({id:uid(),nom,universite,code_membre:uid(),code_resp:uid()});ecrire(x)},
 liste:async()=>lire().d,
 pubs:async()=>(lire().p||[]).sort((a,b)=>b.jour.localeCompare(a.jour)),
 publier:async o=>{const x=lire();(x.p=x.p||[]).push(o);ecrire(x)}
};
