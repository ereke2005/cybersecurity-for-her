async function dessiner(c,a){
 const g=c.getContext('2d'),t=(s,y,px,col='#24123f',gras='')=>{g.fillStyle=col;g.font=`${gras} ${px}px Georgia,serif`;g.fillText(s,800,y,1400)};
 g.fillStyle='#fff';g.fillRect(0,0,1600,1130);g.strokeStyle='#5b21b6';g.lineWidth=24;g.strokeRect(30,30,1540,1070);
 g.strokeStyle='#e8457c';g.lineWidth=4;g.strokeRect(62,62,1476,1006);g.textAlign='center';
 t('Attestation d’appartenance',325,64);t('Nous attestons que',390,32);
 t(a.nom,490,68,'#e8457c','bold');t(a.role==='responsable'?'est responsable d’université':a.role==='partenariats'?'est responsable des partenariats':'est membre du département',580,34);
 t(a.departement,645,42,'#24123f','bold');t(a.universite,705,34);
 t('A rejoint la communauté le '+new Date(a.date+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),790,30);
 const l=new Image();l.src=LOGO;await l.decode();g.drawImage(l,800-156,70,313,180);
  const s=new Image();s.src=SIGNATURE;await s.decode();g.drawImage(s,650,850,300,102);
 t('BINAWAI Ereke Rachel',995,32,'#24123f','bold');t('Fondatrice',1035,26);
}
