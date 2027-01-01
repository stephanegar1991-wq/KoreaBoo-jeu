// URI SINDANG en volume : la boutique d'objets traditionnels et la même boutique vue de la rue, bâties par boutique-volume.js d'après l'image validée de Nadia (08_URI_SINDANG). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : l'estrade sous ses rideaux, sa table basse et le tigre peint, les trois étagères d'éventails, le comptoir de Danbi, la porte ajourée.
// C'est un magasin : aucun papier de prière ni autel, mais des peintures de fleurs. Le plancher est 19 cm au-dessus du trottoir ; toutes les hauteurs comptent depuis lui.
(() => {
  'use strict';
  const Z=4.5,C=3.2,HAUT=2.06,L=11.4;
  const GLOBES=[[.6,1.6,2.16,.8],[10.6,1.6,2.16,.8],[5.7,1.9,2.02,.9,'lustre']],SPOTS=[],AMPOULES=[[2.8,3.2,1,.7],[3.95,2.5,.6,.5],[7.75,4.2,2.3,.6],[2.4,4,2.2,.4]];
  const ROUX=[112,58,34],SOMBRE=[66,34,24],LAITON=[204,156,84],CREME=[232,206,166];
  KoreaBoutique({id:'uri',nom:'KoreaSalleUri',quartier:'industrielle',miroir:true,large:6.4,dossier:'uri',dessins:window.PlanchesUri,vendeur:'danbi',nuit:true,boutNu:true,L,Z,C,sol:.19,
    FACADE:{porte:[.88,2.37,0,HAUT],droite:[2.7,5.58,.34,HAUT],mur:.3,verre:.1},PORTE:{haut:1.99,rail:.05,battant:.77,course:.68,coffre:[1.5,.14,.12],verre:[.08,.5,1.9]},colle:{nom:'decal',h:.62,t:.34,marge:.06},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.5,rayon:1.2,balance:.008,encre:'#ffb560'},poli:.22,dalle:false,pas:.2,eclat:[255,200,140],
    encres:{cadre:SOMBRE,montant:[[142,82,50],[78,42,28]],seuil:[122,98,84],laiton:LAITON,sombre:[38,22,18],sol:[112,54,34],plafond:[70,38,26],plateau:ROUX,tranche:SOMBRE,fond:[54,28,22],joint:'rgba(40,14,8,.3)',fondu:'30,10,6',lueur:'#ffac58'},ombre:[.24,.13,.12],
    staff:[8.96,3.36],cibles:{npc:{X:8.05,signe:[8.96,1.8,3.36]},eventails:{X:5.5,zone:[4.9,6.16,1.7,2.5,4.1],signe:[5.53,1.62,4]},tigre:{X:2.5,zone:[1.84,3.14,1.3,2.34,4.4],signe:[2.48,1.22,4.3]}},
    gens:[['client-dos',5.1,2],['client-profil',3.6,1.4]],
    solEnPlus(v,{P}){P.etale(v,'dessus','tapis',{X:2.9,l:5.6,h:.005,z:-.34,p:1.24});},
    meubles({bloc,objet,mural,rayonnage,pend,libre,P,teinte,DROIT}){
      // Les poutres du plafond, du fond vers nous, et la grosse poutre de la façade.
      for(const z of [3.6,2.6,1.6,.6])libre(z,0,v=>{P.boite(v,{X:0,l:L,h:C-.16,t:.16,z,p:.14,flanc:SOMBRE,dessous:[52,28,20]});});
      // L'estrade : ses rideaux, son paravent, le tigre, la commode, puis la table basse et ses deux coussins.
      const E=.28;bloc('estrade',{X:.02,l:3.68,z:2.72,p:1.78,cote:null,ep:.04,deb:.01,plateau:[126,68,40],estrade:true});
      mural('peinture-tigre',{X:2.49,h:1.3});bloc('commode',{X:1.06,z:3.98,p:.44,h:E}).sur('vase-prunier',{x:.34,d:.2}).sur('coffret',{x:.72,d:.2,l:.28});
      objet('rideau',{X:.56,z:4.1,h:E,l:1.1,ombre:0,brille:0});objet('paravent',{X:.68,z:3.4,h:E,ombre:0,brille:0});objet('rideau',{X:3.3,z:3.02,h:.3,l:1.05,ombre:0,brille:0,miroir:true});objet('drape',{X:1.86,z:3,h:2.3,l:3.66,ombre:0,brille:0});
      bloc('table',{X:1.24,l:1.86,z:3.16,p:.66,h:E,pattes:{x:[[.02,.09],[.91,.98]],haut:.3,encre:SOMBRE}}).sur('pinceaux',{x:.2,d:.3,l:.15}).sur('bronze',{x:.66,d:.34,l:.4}).sur('livre',{x:1.16,d:.24}).sur('lampe-papier',{x:1.6,d:.34,lueur:[.36,1,'#ffc272',.8]});
      for(const X of [1.68,2.66])objet('coussin',{X,z:2.86,h:E,ombre:0,brille:0});
      objet('noeud',{X:2.66,z:2.94,h:1.62,ombre:0,brille:0,l:.26});objet('lanterne',{X:3.95,z:2.5,lueur:[.4,1,'#ffc272',.8]});
      // Les deux piliers de bois.
      for(const X of [3.66,7.4])bloc('montant',{X:X-.11,l:.22,t:C-.16,z:3.7,p:.24,part:[.25,.75],plateau:null,cote:'montant'});
      // Trois étagères : les éventails en haut, les portes peintes en bas.
      const R=(X,l,bas,niveaux)=>rayonnage({X,l,p:.44,haut:2.52,pied:[bas,.58],encre:SOMBRE,joue:'montant',serre:.05,lueur:[.08,.7,'#ffb560',.28],niveaux});
      R(3.84,1.06,'bas1',[[.62,'tambour','grelots'],[1.22],[1.84,'eventail1']]);R(4.91,1.26,'bas2',[[.62,'tissus1','tissus2'],[1.06,'poterie','coffret'],[1.84,'eventail2']]);R(6.18,1.06,'bas1',[[.62,'bronze','paquets2'],[1.06,'coffret2',null],[1.42,'coffret',null],[1.84,'eventail3']]);
      objet('cloches',{X:4.37,z:4.16,h:1.44,l:.94,ombre:0,brille:0});objet('bourses',{X:5.54,z:4.12,h:1.34,l:1.16,ombre:0,brille:0});objet('rubans',{X:7,z:4.1,h:.82,l:.4,ombre:0,brille:0});
      objet('guirlande',{X:5.55,z:3.96,h:2.44,ombre:0,brille:0});
      mural('peinture-fleur',{X:7.4,h:1.9,l:.24,fond:3.7,ep:.012});mural('peinture-fleur2',{X:7.4,h:1.42,l:.24,fond:3.7,ep:.012});
      // Le comptoir de Danbi, son casier à paquets et l'enseigne.
      mural('casier',{X:8.72,h:1.06,ep:.32,encre:SOMBRE});for(const [n,X,h,l] of [['paquets1',8.24,1.84,.46],['paquets1',8.76,1.84,.46],['paquets2',9.26,1.84,.44],['paquets2',8.24,1.5,.44],['paquets1',9.26,1.5,.44]])objet(n,{X,z:4.16,h,l,ombre:0,brille:0});
      objet('lanterne2',{X:7.92,z:4.2,h:2.12,ombre:0,brille:0,lueur:[.3,.9,'#ffc272',.7]});mural('enseigne-uri',{X:9,h:2.3,ep:.06,encre:SOMBRE});
      bloc('comptoir',{X:7.5,l:2.7,z:2.6,p:.66}).sur('presentoir',{x:.3,d:.3}).sur('livre',{x:.84,d:.24}).sur('pinceaux',{x:1.84,d:.3}).sur('coffret2',{x:2.14,d:.28,l:.32}).sur('vase-prunier',{x:2.44,d:.36});
      objet('cloche',{X:10.06,z:4.3,h:1.9,ombre:0,brille:0});mural('banniere',{X:10.42,h:1.42,contour:false,ep:.02});objet('prunier',{X:10.66,z:3.9});
      // Le long du mur que l'on ne voit que de la rue.
      mural('peinture-tigre',{X:8,h:1.1,droite:true});mural('peinture-fleur',{X:6.4,h:1.2,droite:true});mural('peinture-fleur2',{X:5.8,h:1.2,droite:true});
    }});
})();
