// Ongi Furniture en volume : la boutique de l'ébéniste et la même boutique vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// La devanture de chêne a deux vitrines et une porte à petits carreaux, d'un seul vantail, qui glisse derrière la vitrine de droite.
// Le long du mur, depuis la vitrine : le coin lecture, deux bibliothèques, le canapé, le buffet, puis l'établi de Jin.
(() => {
  'use strict';
  const Z=3.08,C=3.2,HAUT=2.65,AXE=3.33;
  const GLOBES=[[3.05,1.75,2.75,.85],[5.75,1.6,2.75,.95],[7.95,1.75,2.75,.85]],SPOTS=[[.85,2.3,3.16,.45],[4.4,2.3,3.16,.4],[9.2,2.2,3.16,.5],[10.8,2.2,3.16,.5]],AMPOULES=[[.45,2.75,1.45,.6],[7.45,2.8,1.1,.5]];
  const NOYER=[134,82,50],MIEL=[186,124,78],LAITON=[222,180,108],HETRE=[214,174,124];
  KoreaBoutique({id:'furniture',nom:'KoreaSalleOngi',quartier:'calme',dossier:'ongi',dessins:window.PlanchesOngi,vendeur:'jin',Z,C,AXE,DROITE:5.42,
    FACADE:{loin:[.6,2.68,.44,HAUT],porte:[2.87,3.79,0,2.5],pres:[3.93,5.25,.44,HAUT],mur:.2},
    PORTE:{haut:2.48,rail:.05,battant:.98,course:.9,coffre:[.98,.16,.12],verre:[.12,.86,2.36],seul:true},colle:{nom:'decal',h:1.72,t:.34,marge:.22},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.46,rayon:1,balance:.006},projecteur:'projecteur',poli:.12,dalle:false,pas:.26,eclat:[255,206,146],
    encres:{cadre:[128,88,46],montant:[[204,158,100],[146,104,58]],seuil:[190,162,126],laiton:LAITON,sombre:[74,46,32],sol:[204,150,98],plafond:[242,226,214],plateau:MIEL,tranche:NOYER,fond:[214,176,146],joint:'rgba(110,64,38,.28)',fondu:'86,54,44',lueur:'#ffdcb0'},ombre:[.32,.24,.2],
    staff:[10.05,2.52],
    porte2:{nom:'p2porte',z:[-.75,.55]},panneaux:[{nom:'p2',z:[-.5,.3],h:2.3},{nom:'prive',z:[1.92,2.34],h:2.28}],
    gens:[['client-profil',3.4,.7],['client-dos',7.2,-.3]],
    meubles({bloc,objet,mural,etagere,pend,DROIT}){
      // Le coin lecture, dans la vitrine.
      objet('lampadaire',{X:.45,z:2.72,lueur:[1.4,.75,'#ffdca8',.5]});objet('fauteuil',{X:.86,z:2.02});objet('gueridon',{X:1.42,z:2.3,rond:[.21,NOYER,MIEL]});objet('fleurs',{X:1.42,z:2.3,h:.508,l:.3});objet('arbre',{X:1.66,z:2.82});
      // Deux bibliothèques de noyer.
      for(const X of [2.05,3.28])bloc('bibliotheque',{X,z:2.6,p:.42,plateau:null,tranche:NOYER});for(const [n,X,l] of [['touffe',2.5,.44],['lierre',4,.8]])pend(n,{X,z:2.76,haut:2.86,l});
      // Le canapé, sa table basse et le grand tableau.
      bloc('canape',{X:4.72,z:2.06,p:.86,profil:true,plateau:null,bras:[.74,.17,[22,74,44]],plaid:[.26,.6,[226,210,178]]});bloc('table-basse',{X:5.27,z:1.36,p:.52,pattes:{x:[[.085,.17],[.834,.922]],haut:.135,rond:true}}).sur('livres',{x:.3,d:.24}).sur('fleurs',{x:.7,d:.26,l:.3});mural('rue',{X:5.77,h:1.32});mural('mot',{X:5.77,h:2.42,ep:.05});
      // Le buffet, le miroir rond et la lampe.
      bloc('enfilade',{X:7.1,z:2.56,p:.46}).sur('lampe',{x:.35,d:.22,lueur:[.36,.6,'#ffdca8',.5]}).sur('livres',{x:.84,d:.2}).sur('vase',{x:1.3,d:.24,l:.5});mural('miroir',{X:7.95,h:1.22,contour:false,ep:.05});
      // L'établi de Jin, ses outils au mur et ses planches.
      bloc('etabli',{X:9,z:1.72,p:.62,plateau:HETRE,tranche:[180,138,90]}).sur('rabot',{x:.45,d:.3}).sur('maquette',{x:.98,d:.3}).sur('colles',{x:1.52,d:.36}).sur('ecran-caisse',{x:1.96,d:.34});
      mural('outils',{X:10.05,h:1.78,l:1.3});mural('nom',{X:10.05,h:2.5,ep:.05,lueur:[0,.9,'#ffdcb0',.26]});objet('planches',{X:11.08,z:2.78});mural('echantillons',{X:9,h:1.42,l:.62});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      objet('chaise',{X:1.3,z:DROIT+.45,droite:true});objet('chaise',{X:2,z:DROIT+.45,droite:true});mural('echantillons',{X:1.7,h:1.5,droite:true});bloc('enfilade',{X:2.9,z:DROIT+.46,p:.46,droite:true}).sur('etagere-objets',{x:.8});mural('miroir',{X:3.7,h:1.3,droite:true,contour:false});for(const X of [5,6.3])bloc('bibliotheque',{X,z:DROIT+.42,p:.42,plateau:null,tranche:NOYER,droite:true});
      objet('caisse-bois',{X:8.2,z:DROIT+.5,droite:true});objet('plante',{X:9,z:DROIT+.5,droite:true});objet('plante',{X:.6,z:DROIT+.45,droite:true});
    }});
})();
