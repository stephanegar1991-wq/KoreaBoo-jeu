// GODONG en volume : l'antiquaire et la même boutique vue de la rue, bâties par boutique-volume.js d'après l'image validée de Nadia (06_GODONG). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : les étagères et les malles, les rouleaux peints, les laques à la nacre, la grande vitrine de verre, le mur de curiosités, le comptoir sous les horloges, la réserve, la porte.
(() => {
  'use strict';
  const Z=3.2,C=3.6,HAUT=2.61,L=11.4,ZP=2.2;
  const GLOBES=[[2.3,1.5,2.8,.7],[6.6,1.5,2.8,.7],[3.86,2,2.5,.7,'lustre'],[9.33,4.2,2.06,.3]],SPOTS=[],AMPOULES=[[.34,2.4,.9,.5],[7.5,2.3,1.5,.6],[10.2,3.1,1.9,.5],[5.3,3,2.2,.5]];
  const VERT=[46,62,54],BOIS=[110,62,42],SOMBRE=[62,38,30],LAITON=[196,156,92],NUIT=[40,28,26];
  KoreaBoutique({id:'godong',nom:'KoreaSalleGodong',quartier:'industrielle',miroir:true,large:7.2,dossier:'godong',dessins:window.PlanchesGodong,vendeur:'heo',nuit:true,boutNu:true,L,Z,C,
    FACADE:{gauche:[.46,5.27,.79,HAUT],porte:[5.45,6.77,0,2.6],mur:.3,verre:.1,meneaux:[[1.865,.79,HAUT]]},PORTE:{haut:2.44,rail:.05,battant:1.36,course:1.2,coffre:[1.34,.16,.12],verre:[.13,.86,2.3],seul:true,z:ZP},colle:{nom:'decal',h:1.2,t:.44,marge:.28},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.62,rayon:1.1,balance:.005,encre:'#ffbf74'},poli:.2,pas:2.4,eclat:[255,214,166],
    encres:{cadre:VERT,montant:[[96,116,100],[52,68,60]],seuil:[112,100,92],laiton:LAITON,sombre:NUIT,sol:[116,90,76],plafond:[56,42,36],plateau:BOIS,tranche:SOMBRE,fond:[66,42,32],joint:'rgba(20,12,12,.10)',fondu:'30,16,12',lueur:'#ffbd72'},ombre:[.24,.16,.16],
    staff:[8.02,2.72],cibles:{npc:{X:7.2,signe:[8.02,1.83,2.72]},vitrine:{X:3.9,zone:[2.9,4.9,.62,1.5,1.6],signe:[3.9,1.6,1.6]},masque:{X:6.1,zone:[6.3,6.8,1.24,1.66,3.2],signe:[6.54,1.72,3.2]}},
    // Sur le mur du bout, du côté que l'on ne voit que de la rue.
    panneaux:[{nom:'claustra',z:[-3.3,-2.8],h:1.1},{nom:'carte',z:[-2.5,-1.3],h:1.45},{nom:'claustra',z:[-1,-.5],h:1.1}],
    gens:[['client-dos',5.6,1.5],['client-profil',1.9,1.3]],
    solEnPlus(v,{P}){P.etale(v,'dessus','tapis',{X:2.2,l:3.4,h:.006,z:1.2,p:1.6});},
    meubles({etalage,bloc,objet,mural,etagere,rayonnage,pend,libre,passage,P,teinte,DROIT}){
      // Le coin des étagères, la lanterne et les deux malles.
      rayonnage({X:.03,l:1.02,p:.42,haut:2.9,encre:SOMBRE,joue:'montant',serre:.1,lueur:[.06,.6,'#ffbf74',.2],niveaux:[[.1,'livres2'],[.5,'coffrets'],[.94,'bols'],[1.26,'animaux'],[1.66,'livres1'],[2.08,'poupees'],[2.52,'cloches']]});
      mural('claustra',{X:1.3,h:1.32,l:.4});objet('lanterne',{X:.3,z:2.3,lueur:[.4,.9,'#ffd092',.7]});
      bloc('coffre1',{X:.5,z:2.34,p:.52,plateau:null,cote:null,tranche:[38,62,56]});bloc('coffre2',{X:.58,z:2.38,h:.52,p:.44,plateau:null,cote:null,tranche:[84,38,32]});
      // Le tigre et la montagne, au-dessus du coffre à la nacre.
      mural('rouleau-tigre',{X:1.86,h:1.18,ep:.02,l:.58});mural('rouleau-mont',{X:2.5,h:1.2,ep:.02,l:.52});
      bloc('nacre',{X:1.5,z:2.72,p:.44,tranche:NUIT,plateau:[52,36,34]}).sur('jarre',{x:.24,d:.2}).sur('coffrets',{x:.78,d:.2,l:.62});
      bloc('tiroirs',{X:2.68,z:2.66,p:.36,l:.34,t:.46,cote:null}).sur('vase-fleur',{x:.17,d:.18});
      bloc('comptoir',{X:3.04,z:2.74,p:.44,l:.96,t:.48,part:[.2,.62],cote:null,plateau:null});bloc('armoire-nacre',{X:3.01,z:2.72,p:.46,h:.48,plateau:null}).sur('coffrets',{x:.5,d:.2,l:.74});objet('cerisier',{X:3.56,z:2.94,h:2.02,ombre:0,brille:0});
      // Le mur de curiosités : un petit rayonnage, puis le grand sur son buffet turquoise.
      rayonnage({X:4.08,l:.62,p:.4,haut:1.78,encre:SOMBRE,serre:.06,lueur:[.06,.6,'#ffbf74',.2],niveaux:[[.1,'coffrets'],[.52,'livres2'],[.92,'rouleaux'],[1.26,'bols']]});objet('automates',{X:4.39,z:2.9,h:1.83,l:.6,ombre:0,brille:0});
      rayonnage({X:4.74,l:1.56,p:.44,haut:2.34,pied:['turquoise',.82],encre:SOMBRE,serre:.06,lueur:[.06,.7,'#ffbf74',.26],niveaux:[[.86,'lettres','coffrets'],[1.32,'tele','radio'],[1.82,'celadon1','appareil']]});
      objet('livres1',{X:5.1,z:2.9,h:2.39,l:.66,ombre:0,brille:0});objet('porcelaine',{X:5.9,z:2.9,h:2.39,l:.7,ombre:0,brille:0});
      mural('aff-femme',{X:6.56,h:1.78,ep:.02});mural('aff-velo',{X:7.1,h:1.74,ep:.02});mural('masque',{X:6.54,h:1.28,contour:false,ep:.1});
      bloc('tiroirs',{X:6.34,z:2.76,p:.4,cote:null}).sur('coffrets',{x:.23,d:.2,l:.44});bloc('tiroirs',{X:6.84,z:2.76,p:.4,cote:null}).sur('ventilo',{x:.23,d:.2});
      // La vitrine de verre : le globe céleste entre le compas et la sphère armillaire.
      const V=[2.87,2.05,1.6,.9],[Xv,lv,zv,pv]=V,hv=.7,tv=.9;
      bloc('vitrine',{X:Xv,z:zv,p:pv,l:lv,plateau:[120,32,36],tranche:NUIT});objet('compas',{X:3.3,z:2,h:hv,ombre:0,brille:0});objet('globe-ciel',{X:3.92,z:2.02,h:hv,l:.74,ombre:0,brille:0,lueur:[.5,.7,'#ffd79a',.3]});objet('armillaire',{X:4.52,z:2,h:hv,ombre:0,brille:0});
      libre(zv-.01,Xv+lv/2,v=>{
        const {c}=v,x0=Xv+.04,x1=Xv+lv-.04,z1=zv+pv-.04,or=teinte(v,LAITON),h1=hv+tv,verre=(a,f)=>{c.save();c.globalAlpha*=a;f();c.restore();};
        for(const [X,s] of [[x0,1],[x1,-1]])if((v.eye-P.monde(X))*s<0)verre(.16,()=>P.trace(v,[[X,hv,zv],[X,h1,zv],[X,h1,z1],[X,hv,z1]],'#cfe4e6'));
        for(const X of [x0,x1]){P.barre(v,[[X,hv,z1],[X,h1,z1]],or,.014);P.barre(v,[[X,h1,zv],[X,h1,z1]],or,.018);}P.barre(v,[[x0,h1,z1],[x1,h1,z1]],or,.014);
        verre(.1,()=>P.face(v,x0,hv,x1-x0,tv,zv,'#e4f2f4'));verre(.16,()=>{for(const [a,l] of [[.16,.2],[.44,.07]])P.trace(v,[[x0+a*lv,hv,zv],[x0+(a+l)*lv,hv,zv],[x0+(a+l)*lv+.34,h1,zv],[x0+a*lv+.34,h1,zv]],'#ffffff');});
        for(const q of [[[x0,hv],[x1,hv]],[[x1,hv],[x1,h1]],[[x1,h1],[x0,h1]],[[x0,h1],[x0,hv]]])P.barre(v,q.map(([X,h])=>[X,h,zv]),or,.024);
      },(v,r)=>{const {G}=r,a=r.place(zv+pv),b=r.place(zv);v.c.save();v.c.globalAlpha*=.14;G.face(v,min(a,b),hv,pv,tv,r.recule(Xv+lv),'#e4f2f4');v.c.restore();for(const [X,h,w,t] of [[min(a,b),hv,.02,tv],[max(a,b)-.02,hv,.02,tv],[min(a,b),hv+tv-.02,pv,.02]])G.face(v,X,h,w,t,r.recule(Xv+lv),r.teinte(v,LAITON));});
      // Le comptoir de Heo sous les horloges, la carte ancienne et l'enseigne.
      mural('pendule1',{X:7.6,h:1.92,ep:.12});mural('horloge1',{X:8.08,h:2.26,contour:'rond',ep:.09,encre:SOMBRE});mural('horloge2',{X:7.98,h:1.84,contour:'rond',ep:.07,encre:SOMBRE});mural('horloge2',{X:8.36,h:1.98,contour:'rond',ep:.07,l:.3,encre:SOMBRE});mural('carte',{X:8,h:1.06,l:1});
      bloc('comptoir',{X:6.9,z:1.94,p:.68}).sur('lampe',{x:.5,d:.34,lueur:[.3,.9,'#ffd596',.7]}).sur('telephone',{x:1.5,d:.3}).sur('plumes',{x:1.8,d:.28}).sur('vase-fleur',{x:2.04,d:.36});
      mural('panneau-godong',{X:9.33,h:2.46,ep:.06,encre:SOMBRE});
      // La réserve, derrière son passage.
      passage({X:8.68,l:1.3,t:2.35,p:2.4,fond:'reserve',cadre:'cadre-passage',mur:[78,54,42],sol:[104,80,66],plafond:[48,34,30],lampe:[.65,2.06]});
      mural('applique',{X:10.24,h:1.72,contour:false,ep:.1,lueur:[.06,.8,'#ffbd6b',.5]});
      // Le long du mur que l'on ne voit que de la rue.
      rayonnage({X:7,l:3,p:.42,haut:2.34,encre:SOMBRE,droite:true,serre:.08,lueur:[.06,.7,'#ffbf74',.26],niveaux:[[.1,'coffrets','livres2','radio'],[.6,'animaux','celadon1','livres1'],[1.14,'tele','poupees','porcelaine'],[1.66,'livres1','cloches','celadon1']]});
      mural('carte',{X:5,h:1.3,droite:true});
      // La grande vitrine, côté rue : un buffet de nacre et un buffet turquoise, avec ce que Heo a sorti cette semaine.
      etalage('nacre',{u:1.15,d:.5,p:.44,t:.84,flanc:NUIT});etalage('jarre',{u:.8,d:.66,h:.84});etalage('vase-fleur',{u:1.42,d:.66,h:.84});etalage('turquoise',{u:2.72,d:.5,p:.44,t:.84,flanc:SOMBRE});etalage('celadon1',{u:2.34,d:.66,h:.84,l:.8});etalage('automates',{u:3.14,d:.66,h:.84,l:.74});
    }});
  function min(a,b){return Math.min(a,b);}function max(a,b){return Math.max(a,b);}
})();
