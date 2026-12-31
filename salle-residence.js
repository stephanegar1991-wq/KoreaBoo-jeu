// La Résidence Hongdae en volume : le hall de l'immeuble et le même hall vu de la rue, bâtis par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// L'entrée est une grande porte de verre coulissante entre deux vitres étroites. Au fond du hall, un mur plein.
// Le long du mur, depuis l'entrée : les boîtes aux lettres, l'accueil de Sora devant ses lattes de noyer, la consigne à colis, les boissons et les deux ascenseurs.
(() => {
  'use strict';
  const Z=3.1,C=3.1,HAUT=2.82,AXE=3.32;
  const GLOBES=[[4.1,2.1,2.72,.85],[5.5,2.1,2.72,.85]],SPOTS=[[1,1.9,3.08,.5],[2.4,1.9,3.08,.55],[7,1.9,3.08,.5],[8.4,1.9,3.08,.5],[9.6,1.9,3.08,.55],[10.8,1.9,3.08,.5]],AMPOULES=[[8.1,2.3,1.2,.4]];
  const NOYER=[134,88,56],PIERRE=[236,230,220],LAITON=[214,176,106],SAUGE=[146,162,140];
  KoreaBoutique({id:'apartments',nom:'KoreaSalleResidence',quartier:'calme',dossier:'residence',dessins:window.PlanchesResidence,vendeur:'sora',Z,C,AXE,DROITE:5.9,
    FACADE:{loin:[1.99,2.5,.05,2.42],porte:[2.54,4.1,0,HAUT],pres:[4.13,4.65,.05,HAUT],mur:.2},
    PORTE:{haut:2.4,rail:.05,battant:.84,course:.74,coffre:[1.6,.14,.12],verre:[.09,.13,2.3]},colle:{nom:'decal',h:1,t:.32,marge:.16},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.32,rayon:.95,balance:.004},projecteur:'projecteur',poli:.2,pas:.8,eclat:[255,226,182],
    encres:{cadre:[122,80,52],montant:[[196,146,104],[142,98,66]],seuil:[196,186,170],laiton:LAITON,sombre:[72,60,48],sol:[226,214,196],plafond:[242,238,230],plateau:PIERRE,tranche:NOYER,bas:SAUGE,joint:'rgba(126,112,92,.28)',fondu:'62,66,58',lueur:'#ffecca'},ombre:[.24,.23,.2],
    staff:[4.8,2.72],cibles:{npc:{X:4.8,signe:[4.8,1.83,2.72]}},
    porte2:{nom:'p2porte',z:[-.65,.65]},panneaux:[{nom:'p2',z:[-.4,.4],h:2.42},{nom:'prive',z:[1.94,2.36],h:2.28}],
    gens:[['client-dos',2.3,.9],['client-profil',7.4,.4]],
    meubles({bloc,objet,mural,pend,DROIT}){
      // L'entrée : les parapluies, le panneau de l'immeuble, puis les boîtes aux lettres.
      objet('palmier',{X:.62,z:2.55});mural('affichage',{X:1.02,h:1.34,l:.8});objet('parapluies',{X:1.12,z:2.7});mural('boites',{X:2.5,h:.66,ep:.16,encre:LAITON,lueur:[.5,1,'#ffe8be',.16]});objet('colis-pile',{X:3.42,z:2.7,l:.56});
      // L'accueil de Sora.
      mural('lattes',{X:4.8,h:.06,ep:.05,encre:NOYER,lueur:[1.3,1.4,'#ffe2b0',.22]});mural('nom',{X:4.8,h:2.42,l:1.5,ep:.09,lueur:[0,.9,'#ffe6b8',.3]});
      bloc('accueil',{X:3.75,z:1.84,p:.62}).sur('fleurs',{x:.32,d:.32,l:.48}).sur('ecran-caisse',{x:1.62,d:.34}).sur('registre',{x:1.02,d:.16}).sur('lampe',{x:1.92,d:.28,l:.3,lueur:[.3,.5,'#ffe2ac',.45]});
      // La consigne à colis, les boissons.
      bloc('colis',{X:6.28,z:2.6,p:.5,tranche:SAUGE});mural('mot',{X:6.98,h:2.12,ep:.05});bloc('distributeur',{X:7.74,z:2.4,p:.68,plateau:null,tranche:[232,224,208],lueur:[1.1,.9,'#fff2dc',.32]});
      // Les deux ascenseurs.
      for(const X of [9.3,10.72])mural('ascenseur',{X,h:0,l:1.26,t:2.3,ep:.07,encre:[166,168,172]});mural('boutons',{X:10.01,h:1.1,ep:.03});mural('horloge',{X:10.01,h:2.46,l:.34,contour:'rond'});
      for(const [n,X,l] of [['lierre',7,.7],['touffe',8.2,.42]])pend(n,{X,z:2.84,haut:l>.5?2.9:2.2,l});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      bloc('banc',{X:2.2,z:DROIT+.5,p:.5,plateau:null,tranche:NOYER,droite:true});mural('tableau',{X:2.95,h:1.3,droite:true});for(const X of [1.5,4.4])mural('applique',{X,h:1.7,droite:true,contour:false,lueur:[0,.6,'#ffe2ac',.4]});objet('plante',{X:4.5,z:DROIT+.5,droite:true});objet('chariot',{X:6,z:DROIT+.5,droite:true});objet('palmier',{X:8,z:DROIT+.6,droite:true});
    }});
})();
