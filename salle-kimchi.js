// Kimchi House en volume : la salle et la même salle vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-boutiques.cjs.
// Le bâtiment de planches brunes a une grande fenêtre de service, à hauteur d'épaule, et une porte d'un seul battant qui glisse derrière le panneau de bois de droite.
// Le long du mur, depuis la fenêtre : trois tables, le réfrigérateur en libre-service, puis la cuisine ouverte de Dae derrière son comptoir.
(() => {
  'use strict';
  const Z=3.7,C=3.3,HAUT=3.1,AXE=4.486;
  const GLOBES=[[1.55,2.35,2.62,.95],[3.72,2.35,2.62,.95],[5.9,2.35,2.62,.85]],SPOTS=[[.75,2.7,3.26,.4],[6.9,1.45,3.26,.5],[8.4,1.45,3.26,.55],[9.9,1.45,3.26,.55],[11,1.45,3.26,.45]],AMPOULES=[[7.8,2.1,2.5,.8],[10.2,2.1,2.5,.8]];
  const BOIS=[134,76,42],SOMBRE=[74,40,26],CLAIR=[206,150,92];
  // Les poutres du plafond, une au-dessus de chaque poteau du mur : [X].
  const POUTRES=[1.9,3.8,5.7,7.6,9.5];
  KoreaBoutique({id:'restaurant',nom:'KoreaSalleKimchi',dossier:'kimchi',dessins:window.PlanchesKimchi,vendeur:'dae',Z,C,AXE,DROITE:5.98,
    FACADE:{loin:[.873,3.909,1.645,HAUT],porte:[4.027,4.945,0,HAUT],mur:.14},PORTE:{haut:2.36,rail:.05,battant:.98,course:.9,coffre:[.99,.28,.14],verre:[.05,.12,2.28],seul:true},
    imposte:[[.873,3.909,HAUT,3.555],[4.027,4.945,HAUT,3.36]],GLOBES,SPOTS,AMPOULES,globe:{nom:'lanterne',l:.32,rayon:1,balance:.012,encre:'#ffbf78'},poli:.07,plan:{POUTRES},
    encres:{cadre:[92,54,36],montant:[[196,140,96],[122,76,50]],seuil:[150,120,98],laiton:[214,162,88],sombre:SOMBRE,sol:[132,130,134],plafond:[176,112,66],plateau:CLAIR,tranche:[158,98,56],bas:BOIS,joint:'rgba(52,46,54,.4)',fondu:'70,34,20',lueur:'#ffc88a'},ombre:[.3,.17,.12],
    staff:[9.3,2.86],cibles:{npc:{X:9.35,signe:[9.3,1.83,2.86]},counter:{X:7.5,zone:[6.6,8.55,0,1.5,2],signe:[7.6,1.42,2]}},
    porte2:{nom:'toilettes',z:[-.35,.65]},panneaux:[{nom:'p2',z:[-.2,.5],h:2.3},{nom:'prive',z:[2.54,2.96],h:2.28},{nom:'noren',z:[2.15,3.35],h:1.7}],
    gens:[['client-dos',4.4,-.62],['client-profil',6.1,1.2]],
    // Les poutres : leur dessous et leurs deux joues, du fond vers nous. Dans la rue, on les voit de face, l'une derrière l'autre.
    solEnPlus(v,{P,teinte}){
      for(const X of POUTRES){const s=v.eye>P.monde(X)?.09:-.09,h=C-.2;P.trace(v,[[X+s,h,-1.4],[X+s,C,-1.4],[X+s,C,Z],[X+s,h,Z]],teinte(v,BOIS,s>0?1.02:.8));P.plat(v,X-.09,.18,h,-1.4,Z,teinte(v,BOIS,.66));}
    },
    rueEnPlus(v,r){
      const a=r.place(Z),l=r.B.X+5.98-a;for(const X of [...POUTRES].reverse()){r.G.plat(v,a,l,C-.2,r.recule(X-.09),r.recule(X+.09),r.teinte(v,BOIS,.6));r.G.face(v,a,C-.2,l,.2,r.recule(X-.09),r.teinte(v,BOIS,.94));}
    },
    meubles({bloc,objet,mural,etagere,pend,libre,P,teinte}){
      // Près de l'entrée : le bambou, la grande jarre et les parapluies.
      objet('bambou',{X:.55,z:3.15});objet('grande-jarre',{X:.5,z:2.35,l:.56});objet('parapluies',{X:.5,z:1.62});
      mural('affiche1',{X:1.05,h:1.42});etagere({X:2.12,l:1.4,h:1.72,p:.28,choses:[['jarres',2.82,1]]});etagere({X:3.98,l:.96,h:1.86,p:.26,choses:[['bocaux',4.46,.84]]});mural('nom',{X:2.75,h:2.36,ep:.05,lueur:[0,.9,'#ffd6a2',.24]});mural('affiche2',{X:4.42,h:1.16,l:.44});
      for(const [n,X] of [['piments',1.99],['ail',3.68],['piments',3.9]])mural(n,{X,h:n==='ail'?1.94:1.98,contour:false,ep:.1});
      // Trois tables, leurs tabourets rouges et le couvert.
      for(const [i,X] of [1.15,3,4.86].entries()){
        for(const [x,z] of [[.3,3.02],[.9,3.02]])objet('tabouret',{X:X+x,z,rond:[.175,[150,40,38],[188,62,54]]});
        const t=bloc('table',{X,z:2.05,p:.7,plateau:[214,162,104],pattes:{x:[[.047,.152],[.85,.955]],haut:.17,encre:[206,144,74],e:.1}});t.sur('condiments',{x:.24,d:.5}).sur(i===1?'banchan':'jjigae',{x:.66,d:.34});if(i!==1)t.sur('banchan',{x:.72,d:.16,l:.5});
        for(const x of [.3,.9])objet('tabouret',{X:X+x,z:1.7,rond:[.175,[150,40,38],[188,62,54]]});
      }
      // L'eau et les boissons sont en libre-service.
      bloc('frigo',{X:5.02,z:3.08,p:.62,plateau:null,lueur:[1.2,.9,'#dff0ff',.28]});mural('mot',{X:5.06,h:2.2,l:.86});
      // La cuisine ouverte : le fourneau, la hotte, les marmites et la vaisselle.
      const c1=bloc('cuisine',{X:6.6,z:3.1,p:.6,plateau:[196,198,202],tranche:[150,152,158]}),c2=bloc('cuisine',{X:9,z:3.1,p:.6,plateau:[196,198,202],tranche:[150,152,158]});
      c1.sur('marmites',{x:.75,d:.3}).sur('casseroles',{x:1.8,d:.3});c2.sur('cuiseur',{x:.45,d:.3}).sur('assiettes',{x:1.72,d:.34});
      bloc('hotte',{X:6.75,z:3.05,p:.65,h:1.98,plateau:null,tranche:[176,178,184],lueur:[-.02,.9,'#fff0d6',.4]});etagere({X:9.35,l:1.9,h:1.66,p:.28,encre:[150,152,158],dessus:[196,198,202],choses:[['bouteilles',9.75,.62],['bols',10.45,.5],['bocaux',10.95,.5]]});
      // Le comptoir de Dae et ses tabourets hauts. Rien de haut devant son visage.
      const k1=bloc('comptoir',{X:6.6,z:2,p:.6}),k2=bloc('comptoir',{X:9,z:2,p:.6});k1.sur('cerisier',{x:.38,d:.34,l:.56}).sur('condiments',{x:1.35,d:.3});k2.sur('ecran-caisse',{x:1.95,d:.36}).sur('assiettes',{x:1.25,d:.36,l:.62});
      for(const X of [7,7.8,8.6,9.9,10.7])objet('tabouret-haut',{X,z:1.68,rond:[.175,[150,40,38],[188,62,54]]});
      // Les cinq plats de la maison, dans leur caisson allumé pendu au plafond.
      libre(2.12,6.6,v=>{for(const X of [6.9,9,11.1])P.barre(v,[[X,3.12,2.16],[X,C,2.16]],teinte(v,SOMBRE),.03);P.boite(v,{X:6.6,l:4.8,h:2.5,t:.62,z:2.1,p:.14,devant:['meubles','plats'],flanc:BOIS,dessous:SOMBRE});for(const X of [7.1,8.05,9,9.95,10.9])P.eclaire(v,X,2.8,2.08,.62,'#ffd9a0',.1+.22*v.lampes);},
        (v,r)=>{r.flanc(v,'plats',2.1,6.6,11.4,2.5,.62,{ombre:0});r.G.face(v,r.place(2.24),2.5,.14,.62,r.recule(6.6),r.teinte(v,BOIS));r.G.eclaire(v,r.place(2.1),2.7,r.recule(8.6),1.1,'#ffd9a0',.3);});
      pend('lierre',{X:6.3,z:3.4,haut:3,l:.9});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      mural('manteaux',{X:1.7,h:1.5,droite:true,contour:false});mural('affiche2',{X:3.1,h:1.3,droite:true});etagere({X:4,l:1.5,h:1.66,p:.26,droite:true,choses:[['jarres',4.75,1]]});mural('affiche1',{X:6.6,h:1.3,droite:true});objet('plante',{X:7.6,z:-1.1,droite:true});
    }});
})();
