// Dream Books en volume : la librairie et la même librairie vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// La devanture de noyer a deux longues fenêtres au-dessus d'un soubassement de planches, et la porte coulissante au milieu.
// Le long du mur, depuis la fenêtre : la banquette de lecture, deux bibliothèques, le meuble à papier, la grande table où l'on peint, puis le comptoir d'Eun.
(() => {
  'use strict';
  const Z=4,C=3.6,HAUT=2.97,AXE=4.215;
  const GLOBES=[[2.7,2.5,2.8,.9],[4.9,2.5,2.8,.9],[7.25,2.1,2.8,.9]],SPOTS=[[.9,3.1,3.56,.4],[3.7,3.1,3.56,.5],[6.3,3.1,3.56,.5],[8.9,2.9,3.56,.5],[10.6,2.9,3.56,.5]],AMPOULES=[[10.75,2.3,1.35,.6]];
  const NOYER=[150,92,56],MIEL=[196,132,82],LAITON=[222,176,100];
  KoreaBoutique({id:'stationery',nom:'KoreaSalleDream',quartier:'calme',dossier:'dream',dessins:window.PlanchesDream,vendeur:'eun',Z,C,AXE,DROITE:8.45,
    FACADE:{loin:[.44,3.39,1.17,2.9],porte:[3.52,4.91,0,HAUT],pres:[5.07,8.2,1.17,2.9],mur:.2,meneaux:[[1.42,1.17,2.9],[2.42,1.17,2.9],[6.08,1.17,2.9],[7.1,1.17,2.9]]},
    PORTE:{haut:2.96,rail:.05,battant:.76,course:.68,coffre:[1.46,.16,.12],verre:[.08,1.06,2.86]},colle:{nom:'decal',h:1.72,t:.3,marge:.14},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.44,rayon:.95,balance:.006},projecteur:'projecteur',poli:.1,dalle:false,pas:.26,eclat:[255,204,140],
    encres:{cadre:[122,70,42],montant:[[198,136,92],[140,86,54]],seuil:[190,160,128],laiton:LAITON,sombre:[78,46,32],sol:[214,178,132],plafond:[244,234,216],plateau:MIEL,tranche:NOYER,fond:[206,170,130],bas:NOYER,joint:'rgba(110,70,44,.26)',fondu:'84,52,40',lueur:'#ffdca8'},ombre:[.34,.26,.2],
    staff:[9.9,2.78],cibles:{desk:{X:7.2,zone:[6.25,8.3,0,1.45,1.8],signe:[7.25,1.62,1.8]}},
    porte2:{nom:'p2porte',z:[-.4,.6]},panneaux:[{nom:'p2',z:[-.3,.5],h:2.3},{nom:'prive',z:[2.84,3.26],h:2.28}],
    gens:[['client-profil',3.3,.9],['client-dos',5.3,-.6]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,DROIT}){
      // Sous la fenêtre : la banquette de lecture et ses coussins, une plante, les cartes postales près de l'entrée.
      bloc('banc',{X:.36,z:3.2,p:.5,plateau:null,tranche:NOYER}).sur('coussins',{x:.5,d:.3});objet('plante',{X:.42,z:3.86,h:.02,l:.62,salleSeule:true});
      mural('affiche1',{X:1.05,h:1.42});objet('tourniquet',{X:1.24,z:2.35});objet('panier',{X:.62,z:2.45});
      // Deux bibliothèques et leur échelle.
      const tours=[['livres1','livres3'],['livres5','livres2'],['livres4','livres1'],['livres2','livres6']],tours2=[['livres3','livres4'],['livres2','livres5'],['livres1','peluche'],['livres3','livres2']];
      for(const [X,t] of [[1.86,tours],[3.7,tours2]])rayonnage({X,l:1.8,p:.36,haut:2.34,pied:['bas',.62],joue:'montant',serre:.03,niveaux:[.62,1.05,1.48,1.91].map((h,i)=>[h,...t[i]])});
      objet('echelle',{X:3.68,z:3.5,ombre:.2});for(const [n,X,l] of [['touffe',2.3,.46],['lierre',4.9,1]])pend(n,{X,z:3.6,haut:3.05,l});
      // Le meuble à papier, son tableau, les planches botaniques.
      bloc('tiroirs',{X:5.74,z:3.48,p:.5}).sur('encres',{x:.4,d:.2}).sur('fleurs',{x:.9,d:.24});mural('tableau',{X:6.28,h:1.5});mural('affiche2',{X:7.25,h:1.5});mural('nom',{X:8.05,h:2.55,ep:.05,lueur:[0,.9,'#ffe2b0',.24]});mural('mot',{X:6.3,h:2.55,ep:.05});
      // La grande table d'atelier : c'est là que l'on peint la bannière.
      bloc('table',{X:6.3,z:1.8,p:.8,pattes:{x:[[.02,.09],[.91,.98]],haut:.22,encre:[150,84,46],e:.12,tablette:[.18,[150,88,54]]}}).sur('papiers',{x:.5,d:.4}).sur('rubans',{x:1.62,d:.55}).sur('crayons',{x:1.15,d:.5}).sur('pinceaux',{x:.98,d:.22});
      objet('tabouret',{X:6.05,z:2.3,rond:[.175,NOYER,MIEL]});objet('tabouret',{X:8.4,z:2.72,rond:[.175,NOYER,MIEL]});
      // Le comptoir d'Eun, et derrière elle les carnets, les lettres et les encres.
      rayonnage({X:9,l:1.8,p:.36,haut:2.34,pied:['bas',.62],joue:'montant',serre:.03,niveaux:[[.62,'boites','livres4'],[1.05,'carnets2','carnets1'],[1.48,'cartes1','encres'],[1.91,'livres5','livres3']]});
      bloc('comptoir',{X:8.75,z:1.98,p:.6}).sur('cerisier',{x:.34,d:.34,l:.5}).sur('ecran-caisse',{x:.86,d:.36}).sur('pile',{x:1.62,d:.34}).sur('lampe',{x:2,d:.32,lueur:[.34,.6,'#ffe0a4',.55]});
      mural('pendule',{X:8.62,h:1.9,contour:false});objet('mappemonde',{X:11.1,z:3.7,h:.02});mural('affiche1',{X:11.12,h:1.5,l:.44});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      for(const [X,t] of [[1.7,tours2],[3.6,tours]])rayonnage({X,l:1.8,p:.36,haut:2.34,pied:['bas',.62],joue:'montant',serre:.03,droite:true,niveaux:[.62,1.05,1.48,1.91].map((h,i)=>[h,...t[i]])});
      bloc('banc',{X:5.8,z:DROIT+.5,p:.5,plateau:null,tranche:NOYER,droite:true});mural('tableau',{X:6.5,h:1.4,droite:true});bloc('tiroirs',{X:7.6,z:DROIT+.5,p:.5,droite:true}).sur('theiere',{x:.5});mural('affiche2',{X:8.2,h:1.5,droite:true});objet('plante',{X:9.4,z:DROIT+.5,droite:true});objet('plante',{X:.8,z:DROIT+.5,droite:true});
    }});
})();
