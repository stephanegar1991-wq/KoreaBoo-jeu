// Le hanok de Haeun en volume : la grande pièce de bois d'une maison ancienne, bâtie par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// La maison est au fond de sa cour, derrière son mur : de la rue, on ne voit pas cette pièce (sansRue). Ses fenêtres et sa porte sont en papier blanc, qui laisse passer la lumière mais ne montre rien.
// Le long du mur, depuis la porte : le coffre et ses branches de cerisier, deux fenêtres, la table du thé, le paravent de Haeun, puis les armoires laquées.
(() => {
  'use strict';
  const Z=3.1,C=3,AXE=2.5;
  const GLOBES=[[2.85,1.9,2.15,.9],[5.7,1.8,2.15,.95],[8.6,1.9,2.15,.9]],AMPOULES=[[2.2,2.5,.6,.6],[7.55,2.4,.6,.5]];
  const PIN=[204,146,88],SOMBRE=[96,58,34],LAQUE=[74,34,28],LAITON=[214,170,92],PAPIER=[250,242,224];
  // Une travée du mur fait 1,90 m d'un poteau à l'autre : chaque fenêtre et chaque meuble tient dans la sienne.
  const TRAVEE=1.9,FENETRES=[1.5,2.5];
  KoreaBoutique({id:'house',nom:'KoreaSalleHanok',quartier:'calme',sansRue:true,dossier:'hanok',dessins:window.PlanchesHanok,vendeur:'haeun',Z,C,AXE,DROITE:5.1,
    FACADE:{porte:[1.85,3.15,0,2.2],mur:.2},PORTE:{haut:2.2,rail:.03,battant:1.3,course:0,coffre:[.6,.1,.1],fixe:[-.65,.65]},
    GLOBES,AMPOULES,globe:{nom:'globe',l:.36,rayon:1,balance:.008,encre:'#ffd296'},poli:.18,dalle:false,pas:.26,plan:{TRAVEE},eclat:[255,214,158],
    encres:{cadre:PIN,montant:[[226,180,124],[176,122,76]],seuil:[196,150,100],laiton:LAITON,sombre:SOMBRE,sol:[214,158,98],plafond:[226,196,152],plateau:LAQUE,tranche:LAQUE,bas:PIN,joint:'rgba(120,74,40,.28)',fondu:'86,52,28',lueur:'#ffdca6'},
    staff:[6.95,2.02],
    porte2:{nom:'p2porte',z:[-.85,.85]},
    extra:{
      // Le mur de la cour : la porte coulissante au milieu, un grand vantail de papier de chaque côté, les poteaux entre eux. Le jour éclaire le papier par-derrière.
      facade(v,{P,D,mur,OU,DROIT}){
        mur(v,DROIT-.1,Z,0,C);const jour=v.jour*(1-.35*v.l.over),X=.012;
        for(const [a,b] of [[-2.05,-.85],[.85,2.05]]){P.pan(v,OU.cloison,'cloison',[X,X],0,a,b,2.3,{ombre:.02});if(jour>.05)P.trace(v,[[X+.004,.46,a+.08],[X+.004,2.2,a+.08],[X+.004,2.2,b-.08],[X+.004,.46,b-.08]],P.encre(P.soleil(v.l),.2*jour));}
        // Les poteaux et la poutre sont ceux du mur du fond, dans le même bois peint.
        P.pan(v,'murs','mur0',[X,X],2.19,-.66,.66,.13,{ombre:.05,part:[.02,.31],rang:[.168,.203]});for(const z of [-2.25,-.85,.65,2.05])P.pan(v,'murs','mur0',[X,X],0,z,z+.2,2.32,{ombre:.05,part:[.3165,.3485],rang:[1-2.32/C,1]});
        D.coulissante(v);if(jour>.05)P.trace(v,[[.036,.5,-.55],[.036,2.1,-.55],[.036,2.1,.55],[.036,.5,.55]],P.encre(P.soleil(v.l),.2*jour));
      },
      salle:{FENETRES}
    },
    // Le papier des fenêtres du fond s'éclaire avec le jour, et la lumière glisse sur le parquet.
    meubles({bloc,objet,mural,pend,libre,P}){
      const milieu=n=>TRAVEE*(n+.5);
      bloc('coffre',{X:.32,z:2.56,p:.5,plateau:null}).sur('branches',{x:.42,d:.26}).sur('coffrets',{x:1.02,d:.24,l:.44});
      for(const n of [1,2]){const X=milieu(n);mural('fenetre',{X,h:.7,l:1.68,ep:.05,encre:PIN});libre(Z-.052,null,v=>{const j=v.jour*(1-.35*v.l.over);if(j>.05){for(const s of [-.4,.4])P.face(v,X+s-.36,.8,.72,1.3,Z-.053,P.encre(P.soleil(v.l),.22*j));P.eclaire(v,X,1.4,Z-.06,1.3,'#fff0d0',.2*j);P.lueurAuSol(v,X,1,Z-.4,'#fff0d0',.16*j);}});}
      objet('lanterne-sol',{X:2.2,z:2.5,lueur:[.5,.9,'#ffd496',.5]});objet('store',{X:milieu(1),z:3,h:1.84,l:1.5,ombre:0,brille:0});
      // La table du thé et ses coussins.
      for(const X of [3.96,5.66])objet('coussin',{X,z:1.9,ombre:.2});bloc('table-the',{X:4.16,z:1.6,p:.66,plateau:SOMBRE,tranche:LAQUE}).sur('service-the',{x:.6,d:.3});objet('coussin',{X:4.8,z:2.5,ombre:.2});
      // Le paravent, derrière Haeun, et la peinture au-dessus du coussin.
      bloc('paravent',{X:milieu(3)-.8,l:1.6,z:2.74,p:.08,plateau:null,tranche:[120,134,150]});objet('lanterne-sol',{X:7.62,z:2.4,lueur:[.5,.8,'#ffd496',.45]});mural('peinture',{X:milieu(3),h:1.76,l:1});
      // Les armoires laquées à nacre, la jarre de lune, le vase de céladon.
      bloc('armoire',{X:milieu(4)-.6,z:2.56,p:.5,plateau:null}).sur('jarre-lune',{x:.36,d:.24,l:.4}).sur('livres-anciens',{x:.9,d:.24});
      bloc('etagere-lettre',{X:9.76,z:2.66,p:.4,plateau:null});mural('calligraphie',{X:10.86,h:1.06,l:.46});objet('pin',{X:10.86,z:2.62,l:.66});mural('norigae',{X:9.62,h:1.7,contour:false,ep:.02,l:.12});
      objet('plante',{X:3,z:2.7,l:.44});
    }});
})();
