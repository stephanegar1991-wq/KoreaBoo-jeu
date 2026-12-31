// Haru Mart en volume : la supérette et la même supérette vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// Une devanture toute vitrée, la porte coulissante au milieu, une rangée de petites vitres au-dessus.
// Le long du mur, depuis la vitrine : les fruits et les magazines, deux rayons, deux réfrigérateurs, puis la caisse de Jisoo et le coin des plats à réchauffer.
(() => {
  'use strict';
  const Z=3.5,C=3.3,HAUT=2.75,AXE=3.855;
  // TUBES : les barres de lumière du plafond, [bord gauche, profondeur].
  const TUBES=[[.7,2.2],[3.1,2.2],[5.5,2.2]];
  const GLOBES=[[8.3,2.15,2.98,.8],[9.75,2.15,2.98,.8]],AMPOULES=[[1.4,2.2,2.95,1],[3.8,2.2,2.95,1],[6.2,2.2,2.95,1],[10.8,2.9,1.3,.3]];
  const BLEU=[150,176,206],ACIER=[150,164,186],CLAIR=[214,224,236],ORANGE=[232,150,88],POMME=[150,190,96];
  KoreaBoutique({id:'local-market',nom:'KoreaSalleHaru',quartier:'calme',dossier:'haru',dessins:window.PlanchesHaru,vendeur:'jisoo',Z,C,AXE,DROITE:6.72,
    FACADE:{loin:[.5,2.93,.05,HAUT],porte:[2.98,4.73,0,HAUT],pres:[4.77,6.4,.05,HAUT],mur:.2,meneaux:[[1.72,.05,HAUT],[5.6,.05,HAUT]],traverses:[[.5,2.93,2.41],[4.77,6.4,2.41]]},
    PORTE:{haut:2.4,rail:.05,battant:.94,course:.82,coffre:[1.78,.14,.12],verre:[.06,.15,2.31]},colle:{nom:'decal',h:.94,t:.4,marge:.14},
    GLOBES,AMPOULES,globe:{nom:'globe',l:.42,rayon:.85,balance:.005},poli:.16,pas:.8,plan:{TUBES},eclat:[255,236,214],
    encres:{cadre:[104,70,54],montant:[[186,140,112],[132,94,74]],seuil:[190,184,186],laiton:[226,196,150],sombre:[92,104,128],sol:[222,214,228],plafond:[238,240,248],plateau:CLAIR,tranche:ACIER,fond:[206,222,236],bas:BLEU,joint:'rgba(120,112,140,.28)',fondu:'70,76,104',lueur:'#f2f6ff'},ombre:[.22,.22,.22],
    staff:[9.05,2.66],
    porte2:{nom:'p2porte',z:[-.65,.65]},panneaux:[{nom:'p2',z:[-.4,.4],h:2.32},{nom:'prive',z:[2.34,2.76],h:2.28}],
    gens:[['client-profil',2.6,1],['client-dos',5.4,.2]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,tube,DROIT}){
      // Derrière la vitrine : les fruits, les magazines, les paniers.
      bloc('journaux',{X:.38,z:3.1,p:.36,plateau:null,tranche:ORANGE});bloc('fruits',{X:.42,z:2.05,p:.7,plateau:null,tranche:POMME,tcote:.5});objet('paniers',{X:1.36,z:3.12});objet('parapluies',{X:2.02,z:2.42,l:.32});
      mural('affiche2',{X:1.22,h:1.62});
      // Deux rayons : les nouilles et l'épicerie, puis les chips et les biscuits.
      const N=[.36,.74,1.1,1.46],nouilles=[['conserves','the'],['ramen1','ramen2'],['ramen2','ramen1'],['sauces','sauces']],doux=[['menage','papier'],['biscuits','bonbons'],['chips1','chips2'],['chips2','chips1']];
      for(const [X,t] of [[1.72,nouilles],[3.52,doux]])rayonnage({X,l:1.7,p:.46,haut:1.9,pied:['socle',.36],joue:'montant',niveaux:N.map((h,i)=>[h,...t[i]]),lueur:[0,.6,'#fff4de',.3]});
      mural('banniere',{X:3.47,h:2.2,ep:.05});objet('cartons',{X:3.5,z:3.2,h:1.95,l:.5});for(const [n,X,l] of [['touffe',2.1,.42],['lierre',5.05,.8]])pend(n,{X,z:3.3,haut:l>.5?2.94:2.32,l});
      // Les deux réfrigérateurs, éclairés.
      for(const [n,X] of [['frigo1',5.34],['frigo2',6.56]])bloc(n,{X,z:2.84,p:.66,plateau:null,tranche:ACIER,lueur:[1.2,1,'#e6f2ff',.34]});objet('petite-plante',{X:5.7,z:3.1,h:2.1});objet('gobelets',{X:6.9,z:3.1,h:2.1});
      mural('nom',{X:6.55,h:2.62,ep:.05,l:1.5,lueur:[0,.9,'#fff2da',.22]});
      // La caisse de Jisoo : les brioches, le plateau de samgak, et derrière elle le thé et le papier.
      rayonnage({X:8.15,l:1.7,p:.3,haut:1.9,pied:['socle',.36],joue:'montant',niveaux:[[.36,'papier','menage'],[.74,'cahiers','the'],[1.1,'the','bonbons'],[1.46,'biscuits','cahiers']],lueur:[0,.6,'#fff4de',.26]});
      bloc('comptoir',{X:7.92,z:1.86,p:.6}).sur('brioches',{x:.46,d:.32,lueur:[.24,.5,'#ffe2ae',.4]}).sur('samgak',{x:1.42,d:.2,l:.6}).sur('ecran-caisse',{x:1.98,d:.36}).sur('monnaie',{x:1,d:.14});
      mural('horloge',{X:8.98,h:2.26,contour:'rond'});mural('calendrier',{X:10.02,h:1.5});mural('mot',{X:9.02,h:2.76,t:.34,ep:.05});
      // À droite de la caisse : le micro-ondes et l'eau chaude.
      bloc('coin',{X:10.4,z:3,p:.5}).sur('micro-ondes',{x:.32,d:.2}).sur('bouilloire',{x:.72,d:.24});objet('plante',{X:10.72,z:2.3,l:.5});
      for(const [X,z] of TUBES)tube('tube',{X,z,h:2.95,rayon:1,force:.55});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      for(const [X,t] of [[1.6,doux],[3.4,nouilles]])rayonnage({X,l:1.7,p:.46,haut:1.9,pied:['socle',.36],joue:'montant',droite:true,niveaux:N.map((h,i)=>[h,...t[i]]),lueur:[0,.6,'#fff4de',.3]});
      for(const [n,X] of [['frigo2',5.3],['frigo1',6.52]])bloc(n,{X,z:DROIT+.66,p:.66,plateau:null,tranche:ACIER,droite:true,lueur:[1.2,1,'#e6f2ff',.34]});mural('affiche1',{X:2.4,h:2.05,l:.5,droite:true});objet('cartons',{X:8.6,z:DROIT+.5,droite:true});mural('affiche2',{X:8.9,h:1.4,droite:true});
    }});
})();
