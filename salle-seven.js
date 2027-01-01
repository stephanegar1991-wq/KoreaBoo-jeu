// 24 SEVEN en volume : la supérette et la même supérette vue de la rue, bâties par boutique-volume.js d'après l'image validée de Nadia (09_24_SEVEN). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : le comptoir où l'on mange debout, l'eau chaude et le tri, trois réfrigérateurs, cinq rayons derrière la gondole, la caisse devant la réserve, la porte.
// Le mur de gauche est plein : aucune boutique de cette rue n'a de fenêtre à l'arrière.
(() => {
  'use strict';
  const Z=3.5,C=3.4,HAUT=2.45,L=11.4,ZP=.4;
  const GLOBES=[[.5,1.7,2.1,.6],[1.06,2.3,2.16,.6]],SPOTS=[],AMPOULES=[[2.4,1.3,3.1,.9],[5.6,1.3,3.1,.9],[8.9,1.3,3.1,.9],[3.3,2.6,3.1,.8],[6.6,2.6,3.1,.8],[2.9,3,1.4,.6]];
  const GRIS=[58,60,66],BLANC=[232,234,236],HETRE=[206,164,112];
  KoreaBoutique({id:'seven',nom:'KoreaSalleSeven',quartier:'industrielle',miroir:true,large:7,dossier:'seven',dessins:window.PlanchesSeven,vendeur:'minjae',nuit:true,boutNu:true,L,Z,C,
    FACADE:{gauche:[.48,2.8,.12,HAUT],porte:[2.93,4.52,0,2.43],droite:[4.66,6.42,.12,HAUT],mur:.3,verre:.1},PORTE:{haut:2.34,rail:.05,battant:.82,course:.72,coffre:[1.6,.14,.12],verre:[.07,.14,2.26],z:ZP},colle:{nom:'decal',h:.62,t:.36,marge:.06},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.34,rayon:.7,balance:.005,encre:'#ffdca8'},poli:.22,pas:.8,eclat:[236,244,255],
    encres:{cadre:GRIS,montant:[[112,116,124],[64,66,74]],seuil:[124,122,124],laiton:[150,206,70],sombre:[44,46,52],sol:[126,126,130],plafond:[74,74,78],plateau:HETRE,tranche:GRIS,fond:[226,228,230],joint:'rgba(40,42,52,.26)',fondu:'40,44,60',lueur:'#eef6ff'},ombre:[.2,.2,.24],
    staff:[8.66,2.94],cibles:{npc:{X:7.82,signe:[8.66,1.83,2.94]},frigos:{X:3,zone:[1.94,4.3,.2,2.1,2.84],signe:[3.1,1.4,2.8]},ramens:{X:1.4,zone:[.6,1.7,.84,1.9,2.9],signe:[1.16,1.96,2.9]}},
    // Sur le mur du bout, du côté que l'on ne voit que de la rue.
    panneaux:[{nom:'panneau-24h',z:[-1.7,-1.2],h:1.2},{nom:'panneau-food',z:[-2.7,-2.1],h:1.1}],
    gens:[['client-dos',5.7,2.5],['client-profil',6.7,1.3]],
    solEnPlus(v,{P}){P.etale(v,'dessus','paillasson',{X:9.9,l:1.24,h:.005,z:-.02,p:.84});},
    meubles({etalage,bloc,objet,mural,etagere,pend,tube,libre,passage,P,OU,teinte,DROIT}){
      for(const X of [0,3.8,7.6]){tube('gaine',{X,z:2,h:3.02,force:0});tube('tuyau',{X,z:3.1,h:3.06,force:0});}
      for(const [X,z] of [[1.5,1.2],[4.7,1.2],[8,1.2],[2.4,2.6],[5.7,2.6]])tube('tube',{X,z,h:3.02,rayon:1,force:.42});
      tube('clim',{X:6.9,z:1.7,h:3,force:0});objet('camera',{X:1.9,z:3.3,h:2.82,ombre:0,brille:0});
      // Le coin pour manger : le comptoir suit le mur de gauche, puis l'eau chaude, le micro-ondes et le tri.
      bloc('bar-bout',{X:.03,z:1.3,p:1.66,l:.5,cote:'bar-long',tranche:BLANC}).sur('plante-table',{x:.22,d:.3}).sur('serviettes',{x:.3,d:.86});
      for(const z of [1.5,2,2.5])objet('tabouret',{X:.86,z});pend('plante-pendue',{X:.28,z:1.5,haut:3.36});
      bloc('tri',{X:.5,z:2.96,p:.5,l:1.26,tranche:BLANC}).sur('eau-chaude',{x:.26,d:.22,l:.34}).sur('micro-ondes',{x:.88,d:.22});mural('etagere-food',{X:1.34,h:1.3,ep:.3,l:.84,encre:BLANC});objet('ramens',{X:1.34,z:3.24,h:1.58,l:.7,ombre:0,brille:0});objet('ramens',{X:1.34,z:3.24,h:1.33,l:.7,ombre:0,brille:0});
      mural('panneau-food',{X:.44,h:1.28,ep:.03});
      // Trois réfrigérateurs allumés, puis cinq rayons.
      for(let i=0;i<3;i++)bloc('frigo'+(i+1),{X:1.92+i*.79,l:.79,z:2.88,p:.6,plateau:null,cote:'frigo-cote',profil:['gauche',null,'droite'][i]||'aucun',tranche:[30,32,40],lueur:[1.2,.9,'#d6ecff',.26]});
      for(let i=0;i<5;i++)bloc('rayon'+(i+1),{X:4.36+i*.79,l:.79,z:3.06,p:.42,plateau:null,cote:'rayon-cote',profil:['gauche',,,,'droite'][i]||'aucun',tranche:[176,180,186]});
      // Le nom du magasin interrompt les bandes vertes et bleues, sur le même bandeau blanc.
      libre(Z-.004,8.5,v=>P.face(v,7.34,2.305,2.34,.47,Z-.004,teinte(v,BLANC)));mural('logo-seven',{X:8.14,h:2.36,l:1.5,contour:false,ep:.03});mural('mot-pyeon',{X:9.28,h:2.38,contour:false,ep:.03});
      etalage('gondole',{u:1.62,d:.8,p:.62,l:2.1,t:1.5,flanc:GRIS});
      // La gondole du milieu.
      bloc('gondole',{X:3.95,z:1.5,p:.62,plateau:null,tranche:GRIS});
      // La réserve, derrière la caisse.
      passage({X:8.44,l:1.16,t:2.1,p:2.5,large:.25,mur:[206,208,212],sol:[126,126,130],plafond:[196,198,202],lampe:[.6,2.4],dedans(v,{ici}){
        ici(v,'porte-reserve',9.24,0,Z+2.48);P.pan(v,OU.stock,'stock',[8.3,8.3],0,Z+.5,Z+2.2,2,{face:1,ombre:.1});ici(v,'stock',8.5,0,Z+2.3,.5,{t:2,part:[0,.4]});
      }});
      for(const X of [8.4,9.64])libre(Z-.02,X,v=>P.face(v,X-.03,0,.06,2.14,Z-.02,teinte(v,GRIS)));libre(Z-.02,9,v=>P.face(v,8.4,2.1,1.24,.06,Z-.02,teinte(v,GRIS)));
      bloc('caisse',{X:7.72,z:2.1,p:.64}).sur('bonbons',{x:.26,d:.24}).sur('sac',{x:.58,d:.34,l:.24}).sur('ecran-caisse',{x:1.2,d:.34}).sur('paiement',{x:1.44,d:.22,l:.2});
      mural('panneau-24h',{X:10.02,h:1.24,ep:.03});objet('paniers',{X:10.16,z:2.9});
      // Le long du mur que l'on ne voit que de la rue.
      for(let i=0;i<4;i++)bloc('rayon'+[2,1,5,3][i],{X:5.4+i*.8,l:.8,z:DROIT+.42,p:.42,plateau:null,cote:i===3?'rayon-cote':null,droite:true,tranche:[176,180,186]});
    }});
})();
