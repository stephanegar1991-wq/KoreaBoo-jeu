// AKMA BAR en volume : le bar rock et le même bar vu de la rue, bâtis par boutique-volume.js d'après l'image validée de Nadia (02_AKMA_BAR). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : les fûts, le long bar et ses bouteilles, la guitare, le juke-box, la banquette sous l'enseigne, le coin des fléchettes, la porte.
// La façade n'a pas de vitrine : on ne voit la salle que par la porte vitrée.
(() => {
  'use strict';
  const Z=3.3,C=3.4,HAUT=2.12,L=11.4,ZP=.9;
  const GLOBES=[[1.85,2.1,2.36,.8],[2.75,2.1,2.36,.8],[3.65,2.1,2.36,.8],[8.1,2.2,2.3,.8]],SPOTS=[],AMPOULES=[[2.6,3.1,1.6,.6],[6.75,3.1,2.6,.7],[5.15,2.7,1,.4],[9.6,2.9,2.1,.6],[.9,2.9,1.9,.4]];
  const NOIR=[30,24,24],BOIS=[112,66,38],SOMBRE=[58,36,28],LAITON=[186,136,72];
  KoreaBoutique({id:'akma',nom:'KoreaSalleAkma',quartier:'industrielle',miroir:true,large:5,dossier:'akma',dessins:window.PlanchesAkma,vendeur:'doyun',sombre:true,nuit:true,boutNu:true,L,Z,C,
    FACADE:{porte:[1.76,3.24,0,HAUT],mur:.3},PORTE:{haut:2.1,rail:.05,battant:.78,course:.68,coffre:[1.5,.16,.12],verre:[.1,.74,1.98],z:ZP},colle:{nom:'decal',h:.9,t:.4,marge:.08},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.56,rayon:1,balance:.006,encre:'#ffbd6b'},poli:.26,pas:2.4,eclat:[255,186,140],
    encres:{cadre:[62,40,30],montant:[[120,78,50],[66,42,30]],seuil:[92,80,76],laiton:LAITON,sombre:NOIR,sol:[70,52,46],plafond:[46,34,32],plateau:BOIS,tranche:SOMBRE,fond:[52,32,26],joint:'rgba(20,12,12,.10)',fondu:'16,6,8',lueur:'#ffac5c'},ombre:[.2,.13,.16],
    staff:[2.35,2.72],cibles:{npc:{X:3.25,signe:[2.35,1.83,2.72]},jukebox:{X:5.2,zone:[4.75,5.6,.1,1.5,2.7],signe:[5.16,1.62,2.7]},cible:{X:9.35,zone:[9.05,9.8,1.3,2.1,3.2],signe:[9.5,2.14,3.2]}},
    gens:[['client-dos',3.3,1],['client-profil',7.4,1]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,tube,paroi,DROIT}){
      for(const X of [0,3.8,7.6]){tube('tuyau',{X,z:2.95,h:3.24,force:0});}
      // Derrière le bar : les fûts, l'étagère de service et son lierre, le ventilateur au-dessus de l'applique.
      objet('futs',{X:.34,z:2.6});etagere({X:.05,l:.62,h:1.55,p:.34,choses:[['metal',.36,.56]]});etagere({X:.05,l:.62,h:2.05,p:.34,choses:[['chopes',.36,.56]]});pend('lierre',{X:.4,z:2.9,haut:2.72,l:.7});
      mural('ventilo',{X:1,h:2.28,contour:'rond',ep:.1,encre:NOIR});mural('applique',{X:.94,h:1.72,contour:false,ep:.1,lueur:[.06,.7,'#ffbd6b',.5]});mural('cadres',{X:.94,h:.74,ep:.03});
      rayonnage({X:1.36,l:2.95,p:.42,haut:2.78,pied:['bas-bar',.9],fond:[74,40,28],serre:.03,lueur:[.04,.62,'#ffae58',.5],niveaux:[[1.28,'verres1','verres2','chopes'],[1.66,'bouteilles1','bouteilles2','bouteilles4'],[2.06,'bouteilles3','bouteilles1','bouteilles2'],[2.45,'metal','bouteilles4','bouteilles3']]});
      bloc('bar',{X:.62,z:1.95,p:.62,lueur:[.95,1,'#ffae58',.18]}).sur('seau',{x:.34,d:.3}).sur('bougie',{x:.68,d:.2,lueur:[.08,.3,'#ffb45e',.6]}).sur('tireuse',{x:1.2,d:.3}).sur('chopes',{x:2.55,d:.34,l:.62}).sur('bougie',{x:3.2,d:.2,lueur:[.08,.3,'#ffb45e',.6]}).sur('ecran-caisse',{x:3.62,d:.32});
      for(const X of [1.02,1.72,2.42,3.12,3.82])objet('tabouret-haut',{X,z:1.56});
      // Le mur de la guitare et des affiches.
      etagere({X:4.5,l:.9,h:2.5,p:.26,choses:[['metal',5.02,.5]]});pend('lierre',{X:4.64,z:2.98,haut:2.9,l:.8});mural('affiche-a',{X:4.86,h:1.52,t:.9,l:.64});mural('guitare',{X:5.58,h:1.4,contour:false,ep:.07});mural('autocollants',{X:6.02,h:1.5,contour:false,ep:.012,l:.4});
      mural('affiche-b',{X:6.58,h:1.32});mural('affiche-c',{X:7.34,h:1.32});mural('affiche-d',{X:7.98,h:1.42,ep:.015});mural('blouson',{X:8.5,h:1.2,contour:false,ep:.08,l:.64});mural('ceintures',{X:8.84,h:1.3,contour:false,ep:.05,l:.22});
      mural('enseigne-akma',{X:6.86,h:2.26,contour:false,ep:.05,lueur:[0,1.6,'#ff4236',.55]});
      objet('jukebox',{X:5.16,z:2.72,lueur:[.8,.9,'#ffae4e',.4]});bloc('ampli',{X:5.66,z:2.86,p:.36,plateau:null,cote:null,tranche:NOIR});objet('caisse-vinyles',{X:6.02,z:2.5});
      // La banquette rouge et ses deux tonneaux.
      bloc('banquette',{X:6.42,z:2.5,p:.66,l:2.4,plateau:null,profil:true,tranche:[96,26,30]});
      for(const X of [7,8.22]){objet('tonneau',{X,z:1.86,rond:[.33,[104,62,40],[138,88,54]]});objet('bougie',{X,z:1.84,h:.848,lueur:[.08,.4,'#ffb45e',.6],devant:.002});}
      for(const X of [6.5,7.5,7.72,8.72])objet('tabouret',{X,z:1.62});
      // Le coin des fléchettes, derrière sa cloison.
      mural('caisson',{X:9.52,h:.02,ep:.04,encre:SOMBRE});mural('cible',{X:9.42,h:1.42,contour:'rond',ep:.1,fond:Z-.04,encre:NOIR});mural('ardoise',{X:9.86,h:1.42,fond:Z-.04});paroi('caisson-cote',{X:8.97,z:2.36,p:.92,encre:SOMBRE});
      mural('applique',{X:10.3,h:1.9,contour:false,ep:.1,lueur:[.06,.7,'#ffbd6b',.5]});objet('seau-bois',{X:10.3,z:2.9});
      // Le long du mur que l'on ne voit que de la rue.
      mural('affiche-c',{X:9.6,h:1.3,droite:true});mural('affiche-b',{X:8.5,h:1.3,droite:true});objet('caisse-vinyles',{X:9.4,z:DROIT+.35,droite:true});
    }});
})();
