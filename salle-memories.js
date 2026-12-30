// Seoul Memories en volume : la salle et la même salle vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-boutiques.cjs.
// Le bâtiment de pierre crème a une devanture anthracite, la porte automatique au milieu.
// Le long du mur, depuis la vitrine : le coin des portraits et sa toile de fond, le buffet des appareils anciens, les deux cabines, puis la caisse de Bomi.
(() => {
  'use strict';
  const Z=2.85,C=3.3,HAUT=3.1,AXE=3.01;
  const GLOBES=[[3.95,1.9,2.66,.8],[5.35,1.9,2.66,.8],[9.62,1.9,2.66,.75],[11.05,1.9,2.66,.75]],SPOTS=[[1.2,1.9,3.26,.6],[2.4,1.9,3.26,.6],[6.6,1.5,3.26,.55],[8.3,1.5,3.26,.55]],AMPOULES=[[6.6,1.75,1.9,.5],[8.3,1.75,1.9,.5]];
  const NOYER=[150,94,58],SOMBRE=[108,64,42];
  KoreaBoutique({id:'photo',nom:'KoreaSalleMemories',dossier:'memories',dessins:window.PlanchesMemories,vendeur:'bomi',Z,C,AXE,DROITE:5.6,
    FACADE:{loin:[.582,2.22,.19,HAUT],porte:[2.26,3.76,0,HAUT],pres:[3.8,5.409,.19,HAUT],mur:.14},PORTE:{haut:2.36,rail:.05,battant:.8,course:.7,coffre:[1.56,.28,.14],verre:[.05,.12,2.28]},
    imposte:[[.582,5.409,HAUT,3.318]],GLOBES,SPOTS,AMPOULES,poli:.12,dalle:false,pas:.26,eclat:[255,204,152],
    encres:{cadre:[66,62,70],montant:[[176,166,162],[104,98,104]],seuil:[190,182,174],laiton:[218,172,100],sombre:[84,40,40],sol:[210,162,134],plafond:[238,228,214],plateau:NOYER,tranche:SOMBRE,fond:[150,44,42],bas:[222,210,196],joint:'rgba(96,50,40,.26)',fondu:'82,30,34',lueur:'#ffdcb0'},ombre:[.3,.2,.2],
    staff:[10.3,2.42],cibles:{photobooth:{X:7.45,zone:[5.85,9.05,0,2.35,1.72],signe:[7.45,2.56,1.72]},counter:{X:9.7,zone:[9.3,11.3,0,1.4,1.85],signe:[10.3,1.83,2.42]}},
    porte2:{nom:'labo',z:[-.5,.5]},panneaux:[{nom:'p2',z:[-.4,.4],h:2.3},{nom:'prive',z:[1.69,2.11],h:2.28}],
    gens:[['client-profil',4.6,.5],['client-dos',7,.2]],
    meubles({bloc,objet,mural,etagere,pend,DROIT}){
      // Le coin des portraits : la toile peinte, un petit podium, une chaise, le parapluie de lumière et l'appareil sur son trépied.
      objet('palmier',{X:.52,z:2.45,l:1});mural('fond-toile',{X:1.98,h:.3,contour:false,ep:.1});
      bloc('tapis',{X:1.2,z:1.95,p:.7,plateau:[176,116,74],tranche:SOMBRE,ep:.015,deb:.01}).sur('chaise',{x:.82,d:.32});
      objet('parapluie',{X:3.05,z:2.2,lueur:[1.6,.8,'#fff4e0',.36]});objet('trepied',{X:.98,z:1.42,l:.72});
      // Le buffet des appareils anciens, et les souvenirs encadrés.
      bloc('buffet',{X:3.6,z:2.35,p:.46}).sur('lampe',{x:.32,d:.26,lueur:[.4,.7,'#ffcf92',.5]}).sur('appareil1',{x:.78,d:.2}).sur('appareil2',{x:1.1,d:.24}).sur('cerisier',{x:1.6,d:.26,l:.7});
      for(const [n,X,h] of [['cadre1',3.95,1.72],['cadre2',4.52,1.86],['cadre3',4.92,1.8],['cadre5',5.36,2.12],['cadre6',5.38,1.52]])mural(n,{X,h});
      // Les deux cabines, avec leur rideau rouge.
      for(const X of [5.85,7.45])bloc('cabine',{X,z:1.72,p:1.1,plateau:null,tranche:[214,198,174],lueur:[1.9,.7,'#ffe0b0',.3]});
      pend('lierre',{X:6.12,z:2.8,haut:3.08,l:.9});objet('plante',{X:8.75,z:2.1,h:2.3,l:.44});
      // La caisse de Bomi. Derrière elle : les albums, les pellicules et les photos qui sèchent.
      bloc('buffet',{X:9.3,z:1.85,p:.48}).sur('imprimante',{x:.34,d:.26}).sur('ecran-caisse',{x:1.62,d:.28});
      etagere({X:9.3,l:1.98,h:1.93,p:.28,choses:[['albums',9.8],['pellicules',10.75]]});mural('nom',{X:10.3,h:2.33,ep:.05,lueur:[0,.9,'#ffdcae',.26]});mural('photos',{X:9.95,h:1.42,l:1,contour:false});mural('mot',{X:7.5,h:2.6});
      // Le long du mur de droite, que l'on ne voit que de la rue : la banquette, la petite table et la desserte.
      bloc('banquette',{X:1.5,z:DROIT+.6,p:.6,plateau:null,tranche:[150,40,44],profil:true,droite:true});for(const [n,X] of [['cadre4',1.8],['cadre1',2.6],['cadre2',3.3]])mural(n,{X,h:1.6,droite:true});
      objet('table',{X:3.9,z:DROIT+.7,droite:true,rond:[.34,[150,94,58],[190,130,84]]});objet('bouquet',{X:3.9,z:DROIT+.7,h:.75,droite:true,devant:.01});objet('desserte',{X:5.4,z:DROIT+.4,droite:true});mural('affiche',{X:5.4,h:1.5,droite:true});mural('photos',{X:7,h:1.6,contour:false,droite:true});objet('palmier',{X:8.6,z:DROIT+.55,droite:true});
    }});
})();
