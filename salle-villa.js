// La Villa en briques en volume : le salon de monsieur Baek et le même salon vu de la rue, bâtis par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// C'est une maison : on y entre par la porte du porche, en retrait de 1,10 m, et elle reste fermée. Le salon est cinq marches plus haut que le trottoir (sol).
// Le long du mur, depuis l'entrée : le portemanteau, la bibliothèque basse, la cheminée et ses fauteuils, puis l'escalier de l'étage.
(() => {
  'use strict';
  const {sin}=Math;
  const Z=3.1,C=2.9,AXE=3.3,DROITE=5.2,DROIT=AXE-DROITE,SOL=1.02,PORCHE=1.1,COIN=1;
  const GLOBES=[[3.4,1.9,2.2,.9],[7.3,1.7,2.2,.9]],SPOTS=[[1.75,2,2.88,.45],[5.8,2.2,2.88,.45]],AMPOULES=[[5.8,2.7,.45,.9],[4.5,2.3,1.35,.5],[2.7,2.8,1.15,.45]];
  const BOIS=[112,68,42],NOYER=[78,54,46],FER=[50,46,50],CIRE=[156,102,64],CREME=[236,224,202],LAITON=[212,168,96],SAPIN=[62,88,70];
  // La fenêtre à quatre vantaux du salon.
  const FENETRE=[3.14,5.04,1.12,2.69];
  // L'escalier : [pied, sommet, profondeur du limon], puis chaque marche du dessin, son nez et sa hauteur. La dernière contremarche passe dans le plafond.
  const ESCALIER=[7.92,11.4,2.24],MARCHES=[[0,.206],[.206,.394],[.457,.594],[.709,.789],[.96,.983],[1.211,1.177],[1.457,1.371],[1.709,1.554],[1.949,1.749],[2.189,1.937],[2.429,2.126],[2.68,2.32],[2.92,2.514],[3.171,2.691],[3.4,C]];
  KoreaBoutique({id:'villa',nom:'KoreaSalleVilla',quartier:'calme',sol:SOL,dossier:'villa',dessins:window.PlanchesVilla,vendeur:'baek',Z,C,AXE,DROITE,
    FACADE:{porte:[.93,2.09,0,2.2],pres:FENETRE,mur:.26},PORTE:{haut:2.2,rail:PORCHE,battant:1.16,course:0,coffre:[.6,.1,.1],fixe:[1.21,2.37]},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.38,rayon:.95,balance:.003},projecteur:'projecteur',poli:.12,pas:.8,plan:{FENETRE,ESCALIER,PORCHE,COIN},eclat:[255,196,132],bord:-.5,
    encres:{cadre:CREME,montant:[[244,234,214],[214,198,172]],seuil:[214,202,182],laiton:LAITON,sombre:[74,44,30],sol:[222,196,160],plafond:[244,234,214],plateau:CIRE,tranche:BOIS,bas:[176,104,80],joint:'rgba(120,92,64,.28)',fondu:'74,36,26',lueur:'#ffd8a6'},ombre:[.32,.2,.16],
    staff:[7.42,2.02],entree:[1.95,.9],allee:X=>X<PORCHE+.32?COIN-.16:X<2.2?1.8:1.1,
    cibles:{exit:{X:1.75}},porte2:{nom:'p2porte',z:[-.5,.45]},
    extra:{
      // Le mur de la rue et sa fenêtre, puis le retour du porche et la porte d'entrée, au fond de ce retrait.
      facade(v,{P,D,mur,bande,teinte,DROIT}){
        const {pose,pan,trace,face}=P,z0=AXE-FENETRE[1],z1=AXE-FENETRE[0],[,,h0,h1]=FENETRE;
        D.dehors(v);D.embrasure(v,FENETRE);D.vitre(v,FENETRE,49);
        mur(v,z1,COIN,0,C);mur(v,z0,z1,0,h0);mur(v,z0,z1,h1,C);mur(v,DROIT-.1,z0,0,C);
        for(const [h,t,a,b,f] of [[h0-.06,.06,z0-.06,z1+.06,1],[h1,.08,z0-.06,z1+.06,.98],[h0,h1-h0,z0-.06,z0+.04,1.02],[h0,h1-h0,z1-.04,z1+.06,.94]])bande(v,h,t,a,b,FER,f);
        for(const i of [1,2,3]){const z=z0+(z1-z0)*i/4;bande(v,h0,h1-h0,z-.035,z+.035,FER,i===2?1.06:.96);}bande(v,h0+1.02,.045,z0,z1,FER,1);
        // Les voilages, tirés de chaque côté.
        for(const [a,b] of [[z0-.2,z0+.24],[z1-.24,z1+.2]])pan(v,'deco','rideau',[.05,.05],.42,a,b,2.36,{ombre:.04,net:false});trace(v,[[.06,2.78,z0-.3],[.06,2.8,z0-.3],[.06,2.8,z1+.3],[.06,2.78,z1+.3]],teinte(v,LAITON));
        pose(v,'murs','mur0',0,0,COIN,PORCHE,{t:C,part:[0,PORCHE/5.7]});mur(v,COIN,Z,0,C,PORCHE);
        const g=v.c.createLinearGradient(P.vu(0,COIN,v.eye),0,P.vu(PORCHE,COIN,v.eye),0);g.addColorStop(0,'rgba(40,18,20,.3)');g.addColorStop(.5,'rgba(40,18,20,0)');v.c.fillStyle=g;v.c.fillRect(P.vu(0,COIN,v.eye)-1,P.pied(C,COIN),P.METRE*P.k(COIN)*PORCHE+1,P.pied(0,COIN)-P.pied(C,COIN));
        const [a,b]=[1.21,2.37];bande(v,2.2,.1,a-.1,b+.1,NOYER,1,PORCHE+.004);bande(v,0,2.2,a-.1,a,NOYER,1.06,PORCHE+.004);bande(v,0,2.2,b,b+.1,NOYER,.92,PORCHE+.004);
        D.coulissante(v);
      },
      // Vu par la fenêtre, le retour du porche ferme le salon à gauche.
      rue(r){r.met(PORCHE,v=>{r.G.pan(v,r.A,'mur0',[r.place(COIN),r.place(COIN)],0,r.recule(0),r.recule(PORCHE),C,{ombre:.1,part:[0,PORCHE/5.7],face:1});});}
    },
    meubles({bloc,objet,mural,pend,libre,met,rue,P,teinte}){
      // L'entrée.
      mural('manteaux',{X:1.72,h:1.22,contour:false,ep:.14});objet('petite-plante',{X:1.36,z:2.86,l:.34});
      // La bibliothèque basse, la lampe, les photos ; la petite rue peinte au-dessus.
      bloc('bibliotheque',{X:2.4,z:2.68,p:.4}).sur('lampe',{x:.3,d:.2,l:.4,lueur:[.34,.6,'#ffdca4',.5]}).sur('photos',{x:.98,d:.2}).sur('radio',{x:1.72,d:.2});mural('quartier',{X:3.45,h:1.3});mural('botanique',{X:4.22,h:1.42,l:.42});mural('botanique',{X:2.72,h:1.5,l:.36});
      // La cheminée, son feu, les deux fauteuils.
      bloc('cheminee',{X:4.86,z:2.7,p:.38,plateau:CREME,tranche:[214,202,180]}).sur('bougies',{x:.34,d:.16}).sur('livres1',{x:1.4,d:.18,l:.6});
      libre(2.695,4.86,v=>{const f=P.calme.matches?1:.86+.1*sin(v.t*7.3)+.06*sin(v.t*12.7+1);P.eclaire(v,5.81,.36,2.69,.75*f,'#ff9a4a',.5);P.eclaire(v,5.81,.3,2.69,.34*f,'#ffe0a0',.55);P.lueurAuSol(v,5.81,.4,2.5,'#ff9a4a',.4*f);});
      objet('buches',{X:6.86,z:2.82});objet('liseuse',{X:4.5,z:2.5,lueur:[1.36,.7,'#ffdca4',.5]});objet('fauteuil-g',{X:4.86,z:1.86,salleSeule:true});objet('fauteuil-d',{X:6.78,z:1.86,salleSeule:true});objet('gueridon',{X:5.82,z:1.6,rond:[.22,BOIS,CIRE]});objet('theiere',{X:5.82,z:1.6,h:.575,l:.36});
      objet('arbre',{X:7.46,z:2.8});pend('lierre',{X:3.9,z:2.9,haut:2.74,l:.8});
      // Du côté que l'on ne voit pas dans la pièce, près de la fenêtre : une suspension, un grand ficus et les tableaux. La rue les montre.
      rue(2.4,(v,r)=>r.lampe(v,'globe',2.4,-1,2.2,.38));objet('arbre',{X:.95,z:DROIT+.55,droite:true});mural('quartier',{X:3.1,h:1.42,droite:true});mural('botanique',{X:4.6,h:1.5,l:.5,droite:true});mural('botanique',{X:5.6,h:1.5,l:.5,droite:true});
      // L'escalier : le dessus et le devant de chaque marche, puis le limon et sa rampe, dessinés de profil. Au plafond, la trémie.
      const [x0,x1,q]=ESCALIER;
      met(q+.01,v=>{
        P.plat(v,x0+1.5,x1-x0-1.5,C-.002,q,Z,teinte(v,[196,172,142],.8));
        for(let i=MARCHES.length-1;i>=0;i--){const [u,h]=MARCHES[i],bas=i?MARCHES[i-1][1]:0,X=x0+u+.03,suite=MARCHES[i+1]?.[0]??3.48;if(P.monde(X)>v.eye)P.trace(v,[[X,bas,q],[X,h,q],[X,h,Z],[X,bas,Z]],teinte(v,CREME,.86-.012*i));if(h<P.OEIL)P.plat(v,X-.03,suite-u+.05,h,q,Z,teinte(v,CIRE,1.02-.02*i));}
      });
      objet('marches',{X:(x0+x1)/2,z:q,l:x1-x0,salleSeule:true,ombre:0});rue(x0,(v,r)=>r.flanc(v,'marches',q,x0,x1,0,C,{ombre:.05,net:false}));
    }});
})();
