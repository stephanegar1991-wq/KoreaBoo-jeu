// Daon Realty en volume : l'agence et la même agence vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// La devanture bleu nuit a une vitrine, une porte d'un seul vantail et une vitre étroite. Les annonces pendent à deux fils derrière la vitrine : on les lit de la rue.
// Le long du mur, depuis la vitrine : l'attente et les annonces, la maquette, un premier bureau, les classeurs, puis le bureau de Jiyoon.
(() => {
  'use strict';
  const Z=3,C=3.3,HAUT=2.87,AXE=3.26;
  // TUBES : les longues suspensions du plafond, [bord gauche, profondeur].
  const TUBES=[[5.45,2.1],[9.3,2]];
  const SPOTS=[[1.3,2.2,3.26,.5],[3.9,2.1,3.26,.5],[7.9,2.2,3.26,.45],[11,2,3.26,.35]],AMPOULES=[[6.1,2.1,2.4,.9],[10,2,2.4,.9],[6.8,2.3,1.1,.4]];
  const CHENE=[206,168,118],BLOND=[226,194,148],LAITON=[222,182,110],CREME=[238,228,210];
  KoreaBoutique({id:'realty',nom:'KoreaSalleDaon',quartier:'calme',dossier:'daon',dessins:window.PlanchesDaon,vendeur:'jiyoon',Z,C,AXE,DROITE:4.62,
    FACADE:{loin:[.58,2.6,.68,HAUT],porte:[2.68,3.84,0,2.75],pres:[3.86,4.31,.68,HAUT],mur:.2,meneaux:[[1.6,2.33,HAUT]],traverses:[[.58,2.6,2.31]]},
    PORTE:{haut:2.38,rail:.05,battant:1.22,course:.72,coffre:[1.02,.1,.1],verre:[.14,.84,2.24],seul:true},colle:{nom:'decal',h:1.7,t:.38,marge:.3},
    SPOTS,AMPOULES,projecteur:'projecteur',poli:.12,dalle:false,pas:.26,plan:{TUBES},eclat:[255,222,176],
    encres:{cadre:[44,60,88],montant:[[128,146,172],[66,86,116]],seuil:[186,176,160],laiton:LAITON,sombre:[36,48,68],sol:[214,178,130],plafond:[244,240,230],plateau:BLOND,tranche:CHENE,fond:[222,204,170],bas:CREME,joint:'rgba(112,78,46,.26)',fondu:'48,62,56',lueur:'#fff0d2'},ombre:[.24,.24,.24],
    staff:[10,2.42],
    porte2:{nom:'p2porte',z:[-.65,.55]},panneaux:[{nom:'p2',z:[-.5,.4],h:2.3},{nom:'prive',z:[1.84,2.26],h:2.28}],
    gens:[['client-profil',4.2,.8],['client-dos',2,-.2]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,tube,libre,P,OU,DROIT,teinte}){
      // Les annonces pendues derrière la vitrine : leur face est tournée vers la rue, on n'en voit de la salle que la tranche et le dos.
      for(const z of [1.42,2.26])libre(z-.36,0,v=>{for(const q of [z-.3,z+.3])P.barre(v,[[.24,C,q],[.24,2.3,q]],teinte(v,[120,112,100]),.01);P.trace(v,[[.24,1.32,z-.35],[.24,2.32,z-.35],[.24,2.32,z+.35],[.24,1.32,z+.35]],teinte(v,CREME,.94));});
      libre(0,.24,null,(v,r)=>{for(const z of [1.42,2.26]){for(const q of [z-.3,z+.3])r.G.barre(v,[[r.place(q),C,r.recule(.24)],[r.place(q),2.3,r.recule(.24)]],r.teinte(v,[120,112,100]),.01);r.sur(v,'kakemono',.24,z,1.32,.7,{t:1});}});
      // L'attente, sous le panneau des logements du quartier.
      objet('plante',{X:.52,z:2.62});bloc('banc',{X:1.02,z:2.4,p:.5,plateau:null,tranche:CHENE});mural('annonces',{X:1.76,h:1.12});objet('presentoir',{X:2.82,z:2.6});mural('mot',{X:1.76,h:2.46,ep:.05,lueur:[0,.8,'#fff0d2',.2]});
      // La maquette de la résidence, sous son verre.
      bloc('maquette-socle',{X:3.35,z:1.78,p:.7,cote:'maquette-cote',plateau:null,tranche:CREME}).sur('maquette-verre',{x:.7,d:.3});
      libre(1.76,0,v=>{const {c}=v,a=[[3.4,.86],[4.7,.86],[4.7,1.35],[3.4,1.35]];c.save();c.globalAlpha*=.5;P.trace(v,[[3.4,1.35,1.8],[4.7,1.35,1.8],[4.7,1.35,2.44],[3.4,1.35,2.44]],'rgba(236,248,248,.35)');for(const [X,h] of [a[0],a[1]])P.barre(v,[[X,h,1.8],[X,1.35,1.8]],teinte(v,[214,226,226]),.012);P.barre(v,[[3.4,1.35,1.8],[4.7,1.35,1.8]],teinte(v,[232,242,242]),.012);c.restore();});
      // Le premier bureau, pour les rendez-vous.
      mural('ville',{X:6.12,h:1.52});objet('chaise',{X:6.1,z:2.66});bloc('bureau',{X:5.2,z:1.98,p:.65}).sur('ecran',{x:.52,d:.3}).sur('bloc',{x:1,d:.24}).sur('lampe',{x:1.5,d:.32,lueur:[.32,.55,'#ffe6b4',.45]});for(const X of [5.68,6.6])objet('chaise-dos',{X,z:1.58});
      rayonnage({X:7.3,l:1.6,p:.36,haut:2.12,pied:['bas',.6],joue:'montant',serre:.04,niveaux:[[.6,'classeurs1','classeurs2'],[1,'dossiers','plans'],[1.38,'maisons','classeurs1'],[1.76,'classeurs2','livres1']]});objet('fontaine',{X:4.92,z:2.7,l:.32});
      // Le bureau de Jiyoon, devant le plan du quartier.
      mural('plan',{X:10,h:1.72,l:1.2});mural('nom',{X:10,h:2.76,t:.38,ep:.05,lueur:[0,.9,'#fff0d2',.24]});bloc('bureau',{X:9.08,z:1.75,p:.65}).sur('ecran',{x:.42,d:.32}).sur('cles',{x:1.42,d:.28}).sur('cartes',{x:.98,d:.2}).sur('fleurs',{x:1.6,d:.42,l:.36});objet('chaise-dos',{X:9.6,z:1.4});objet('plante2',{X:11.02,z:2.6});mural('horloge',{X:9.1,h:1.9,contour:'rond'});
      for(const [X,z] of TUBES)tube('tube',{X,z,h:2.5,encre:'#fff2d8',rayon:.95});for(const [n,X,l] of [['touffe',7.7,.42],['lierre',4,.8]])pend(n,{X,z:2.7,haut:3,l});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      mural('ville',{X:2.6,h:1.5,droite:true});bloc('banc',{X:1.9,z:DROIT+.5,p:.5,plateau:null,tranche:CHENE,droite:true});rayonnage({X:4,l:1.6,p:.36,haut:2.12,pied:['bas',.6],joue:'montant',serre:.04,droite:true,niveaux:[[.6,'classeurs2','dossiers'],[1,'classeurs1','livres1'],[1.38,'plans','classeurs2'],[1.76,'maisons','dossiers']]});mural('plan',{X:6.6,h:1.4,droite:true});objet('plante2',{X:7.8,z:DROIT+.5,droite:true});
    }});
})();
