// Seoul Market en volume : la salle et la même salle vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-boutiques.cjs.
// Le bâtiment de pierre crème a une large devanture de métal sombre, la porte automatique au milieu.
// Le long du mur, depuis la vitrine : les fruits et les fleurs, les rayons, les réfrigérateurs allumés, puis la caisse d'Ara.
(() => {
  'use strict';
  const Z=3.2,C=3.3,HAUT=3,AXE=3.93;
  // TUBES : les barres de lumière du plafond, [bord gauche, profondeur].
  const TUBES=[[1.8,1.95],[4,1.95],[6.2,1.95]];
  const GLOBES=[[8.75,1.95,2.16,.8],[10.8,1.95,2.16,.8]],SPOTS=[[.75,1.2,3.26,.45],[.75,2.3,3.26,.45],[9.8,2.75,3.26,.45]],AMPOULES=[[2.5,1.95,3,1],[4.7,1.95,3,1],[6.9,1.95,3,1]];
  const BLOND=[224,188,138],BOIS=[176,130,86],INOX=[198,202,204];
  KoreaBoutique({id:'market',nom:'KoreaSalleMarket',dossier:'market',dessins:window.PlanchesMarket,vendeur:'ara',Z,C,AXE,DROITE:6.75,
    FACADE:{loin:[.973,3.10,.22,HAUT],porte:[3.15,4.71,0,HAUT],pres:[4.76,6.373,.22,HAUT],mur:.14},PORTE:{haut:2.36,rail:.05,battant:.8,course:.72,coffre:[1.56,.28,.14],verre:[.05,.12,2.28]},
    imposte:[[.973,6.373,HAUT,3.273]],GLOBES,SPOTS,AMPOULES,vitrine:true,poli:.12,plan:{TUBES},eclat:[255,214,170],
    encres:{cadre:[46,58,56],montant:[[150,160,154],[82,94,90]],seuil:[178,174,168],laiton:INOX,sombre:[44,50,52],sol:[198,192,184],plafond:[208,204,196],plateau:BLOND,tranche:BOIS,fond:[222,214,202],joint:'rgba(90,84,80,.32)',fondu:'56,54,62',lueur:'#fff0d8'},ombre:[.22,.26,.28],
    staff:[9.9,2.68],cibles:{shelves:{X:3.4,zone:[1.75,5.05,0,2.15,2.7],signe:[3.4,2.36,2.7]},counter:{X:9.3,zone:[8.25,11.15,0,1.4,1.9],signe:[9.9,1.83,2.68]}},
    porte2:{nom:'reserve',z:[-.75,.65]},panneaux:[{nom:'p2',z:[-.45,.35],h:2.3},{nom:'prive',z:[2.04,2.46],h:2.28}],
    gens:[['client-profil',3.3,.7],['client-dos',6.1,-.4]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,tube,DROIT}){
      // La vitrine : les cageots de fruits sur deux gradins, les fleurs et le palmier.
      objet('bacs',{X:.98,z:1.75,h:.26,salleSeule:true});objet('bacs',{X:1.02,z:1.28,salleSeule:true});objet('bacs',{X:.95,z:1.6,h:.26,rueSeule:true});objet('bacs',{X:.5,z:1.55,rueSeule:true});
      objet('palmier',{X:.6,z:2.9});objet('fleurs',{X:1.36,z:2.45});mural('mot',{X:1.02,h:1.98});
      // Trois rayons pleins : les snacks, les ramen, les boîtes, et le petit matériel que Hana vient chercher.
      rayonnage({X:1.75,l:3.3,p:.5,haut:2.12,pied:['socle',.2],joue:'montant',serre:.04,niveaux:[[.2,'bouteilles','conserves','chips4'],[.6,'boites1','ramen1','chips1'],[.96,'fournitures1','ramen2','chips2'],[1.32,'fournitures2','boites2','chips3'],[1.68,'chocolats','bonbons','bouteilles']]});
      for(const [n,X,l,h] of [['touffe',2.2,.46,2.86],['lierre',3.6,1.1,2.86],['touffe',4.75,.46,2.86]])pend(n,{X,z:2.92,haut:h,l});
      // Trois réfrigérateurs allumés.
      for(const [i,n] of ['frigo1','frigo2','frigo3'].entries())bloc(n,{X:5.2+i*.78,z:2.58,p:.62,cote:'frigo-cote',plateau:null,tranche:[70,78,80],lueur:[1.2,.85,'#dff4ff',.3]});
      objet('paniers',{X:7.86,z:2.75});mural('affiche1',{X:7.9,h:1.2});
      // La caisse d'Ara : les pains d'un côté, le café de l'autre, rien devant son visage.
      const k=bloc('comptoir',{X:8.25,z:1.9,p:.6});k.sur('vitrine-pains',{x:.5,d:.3,lueur:[.24,.4,'#ffd9a0',.3]}).sur('ecran-caisse',{x:1.12,d:.34}).sur('presentoir',{x:2.1,d:.3}).sur('cafetiere',{x:2.6,d:.32});
      etagere({X:8.4,l:2.6,h:1.93,choses:[['bocaux',9.02],['the',10.36]]});mural('nom',{X:9.7,h:2.5,ep:.05,lueur:[0,.9,'#ffe2b8',.24]});pend('lierre',{X:11,z:2.98,haut:2.9,l:.7});
      objet('cartons',{X:10.95,z:2.86,l:.7});
      for(const [X,z] of TUBES)tube('tube',{X,z,encre:'#fff4e2',rayon:1});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      rayonnage({X:1.7,l:4.4,p:.5,haut:2.12,pied:['socle',.2],joue:'montant',serre:.04,droite:true,niveaux:[[.2,'conserves','chips3','bouteilles','boites2'],[.6,'chips2','boites1','ramen2','chips4'],[.96,'ramen1','bonbons','chips1','boites2'],[1.32,'fournitures2','chocolats','conserves','ramen1'],[1.68,'bouteilles','chips4','bonbons','boites1']]});
      bloc('frigo2',{X:6.4,z:DROIT+.62,p:.62,cote:'frigo-cote',plateau:null,droite:true,lueur:[1.2,.85,'#dff4ff',.3]});mural('affiche2',{X:7.9,h:1.3,droite:true});objet('escabeau',{X:8.6,z:DROIT+.45,droite:true});objet('plante',{X:1,z:DROIT+.5,droite:true});
    }});
})();
