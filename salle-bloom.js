// Bloom & Love en volume : l'atelier de la fleuriste et le même atelier vu de la rue, bâtis par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// La devanture vert sauge a deux fenêtres au-dessus d'un soubassement de planches, et la porte coulissante au milieu.
// Le long du mur, depuis la fenêtre : les petits pots, l'armoire fraîche, l'étal des bouquets, l'étagère des vases, puis la table où Mira compose.
(() => {
  'use strict';
  const Z=4.05,C=3.6,HAUT=2.97,AXE=4.385;
  const GLOBES=[[2.7,2.4,3.02,.9],[5.05,2.4,3.02,.95],[7.6,2.2,3.02,.85]],SPOTS=[[.9,3.1,3.56,.45],[3.9,3.1,3.56,.5],[6.3,3.1,3.56,.5],[8.8,2.9,3.56,.5],[10.6,2.9,3.56,.5]],AMPOULES=[[10.7,2.4,1.35,.6]];
  const CHENE=[190,138,84],MIEL=[222,172,112],SAUGE=[132,154,116],LAITON=[222,178,104],BRUN=[122,84,56];
  KoreaBoutique({id:'flowers',nom:'KoreaSalleBloom',quartier:'calme',dossier:'bloom',dessins:window.PlanchesBloom,vendeur:'mira',Z,C,AXE,DROITE:7.98,
    FACADE:{loin:[.445,3.49,1.09,2.9],porte:[3.69,5.08,0,HAUT],pres:[5.29,7.72,1.09,2.9],mur:.2,meneaux:[[1.45,1.09,2.9],[2.45,1.09,2.9],[6.5,1.09,2.9]]},
    PORTE:{haut:2.96,rail:.05,battant:.76,course:.68,coffre:[1.46,.16,.12],verre:[.08,.5,2.86]},colle:{nom:'decal',h:1.64,t:.305,marge:.13},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.44,rayon:.95,balance:.006},projecteur:'projecteur',poli:.12,eclat:[255,214,162],
    encres:{cadre:[116,138,102],montant:[[190,206,174],[136,158,122]],seuil:[186,184,172],laiton:LAITON,sombre:[76,90,68],sol:[202,196,190],plafond:[246,236,226],plateau:MIEL,tranche:CHENE,fond:[232,212,184],bas:SAUGE,joint:'rgba(104,98,94,.3)',fondu:'78,72,58',lueur:'#ffe6bc'},ombre:[.28,.22,.2],
    staff:[9.75,2.86],cibles:{flowers:{X:5,zone:[3.55,6.5,0,1.75,3.3],signe:[5.02,1.86,3.3]}},
    porte2:{nom:'p2porte',z:[-.6,.6]},panneaux:[{nom:'p2',z:[-.45,.45],h:2.3},{nom:'prive',z:[2.89,3.31],h:2.28}],
    gens:[['client-profil',3.2,.9],['client-dos',5.5,-.6]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,DROIT}){
      // Sous la fenêtre : les petits pots sur leur gradin, les seaux de l'arrivage.
      objet('gradin',{X:.98,z:3.3});objet('seau',{X:.5,z:2.6});objet('seau2',{X:1.02,z:2.42});objet('arrosoir',{X:1.5,z:2.7});mural('couronne',{X:1,h:1.7,contour:false,ep:.08});
      // L'armoire fraîche, éclairée.
      bloc('vitrine-froide',{X:1.86,z:3.38,p:.65,plateau:null,tranche:[44,58,52],lueur:[1.2,1,'#fff2dc',.34]}).sur('paniers',{x:.5,d:.34}).sur('petits-pots',{x:1.16,d:.34,l:.6});
      // L'étal des bouquets.
      const a=bloc('meuble',{X:3.62,z:3.3,p:.58}),b=bloc('meuble',{X:5.04,z:3.3,p:.58});
      a.sur('cerisier',{x:.34,d:.42}).sur('lys',{x:1.05,d:.42}).sur('pivoines',{x:.72,d:.2}).sur('tulipes',{x:.2,d:.16,l:.42});b.sur('lavande',{x:.24,d:.4,l:.46}).sur('pivoines',{x:1.12,d:.42}).sur('renoncules',{x:.66,d:.22}).sur('tulipes',{x:1.2,d:.14,l:.44});
      mural('mot',{X:5,h:2.42,ep:.05,lueur:[0,.9,'#ffe6bc',.22]});for(const [n,X,l] of [['lierre',3.7,1],['touffe',6.4,.46]])pend(n,{X,z:3.7,haut:3.1,l});
      // Les vases, les rubans et les papiers.
      rayonnage({X:6.66,l:1.6,p:.42,haut:2.16,pied:['bas',.5],joue:'montant',serre:.04,niveaux:[[.5,'paniers','papiers'],[.92,'rubans','pots'],[1.32,'vases1','graines'],[1.74,'vases2','petits-pots']]});
      // La table de Mira, le bouquet en cours, et derrière elle les fleurs séchées.
      const t=bloc('etabli',{X:8.5,z:2.02,p:.7,pattes:{x:[[.011,.06],[.323,.368],[.621,.664],[.944,.989]],haut:.24,encre:[190,128,60],e:.1,tablette:[.165,[196,140,76]]}});t.sur('renoncules',{x:.34,d:.44,l:.46}).sur('bouquet',{x:.94,d:.3}).sur('outils',{x:1.7,d:.3}).sur('lampe',{x:2.2,d:.42,lueur:[.4,.6,'#ffe0a4',.55]});
      objet('tabouret',{X:8.28,z:2.5,rond:[.175,BRUN,[150,106,74]]});mural('seches',{X:9.75,h:2.14,contour:false,ep:.1});mural('nom',{X:9.75,h:2.86,ep:.05,lueur:[0,.9,'#ffe6bc',.26]});
      mural('affiche1',{X:8.78,h:1.4});mural('affiche2',{X:10.86,h:1.4});objet('plante',{X:11,z:3.6});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      rayonnage({X:1.7,l:1.6,p:.42,haut:2.16,pied:['bas',.5],joue:'montant',serre:.04,droite:true,niveaux:[[.5,'papiers','pots'],[.92,'vases1','rubans'],[1.32,'graines','vases2'],[1.74,'petits-pots','paniers']]});
      const d=bloc('meuble',{X:3.6,z:DROIT+.58,p:.58,droite:true}),e=bloc('meuble',{X:5.02,z:DROIT+.58,p:.58,droite:true});d.sur('lys',{x:.3}).sur('pivoines',{x:.95});e.sur('tulipes',{x:.3}).sur('cerisier',{x:.95});
      mural('affiche2',{X:7,h:1.5,droite:true});mural('affiche1',{X:7.8,h:1.5,droite:true});objet('plante',{X:8.8,z:DROIT+.5,droite:true});objet('seau2',{X:.7,z:DROIT+.5,droite:true});
    }});
})();
