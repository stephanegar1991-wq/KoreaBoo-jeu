// HOSTEL en volume : l'accueil de l'auberge et le même accueil vu de la rue, bâtis par boutique-volume.js d'après l'image validée de Nadia (07_HOSTEL). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : le coin cuisine, le salon sous la carte de Séoul, le couloir et l'escalier des dortoirs, les casiers à bagages, l'alcôve d'accueil, la porte.
// La petite fenêtre de la façade est opaque : de la rue, on ne voit la salle que par la porte. Le plancher est 27 cm au-dessus du trottoir ; toutes les hauteurs comptent depuis lui.
(() => {
  'use strict';
  const Z=3.3,C=3.4,HAUT=2.25,L=11.4,ZP=1.2;
  const GLOBES=[[2.9,1.7,2.42,.8]],SPOTS=[[.35,2.7,3.14,.5],[.98,2.7,3.14,.5],[2.2,2.7,3.14,.5],[2.9,2.7,3.14,.5],[3.7,2.7,3.14,.5],[4.4,2.7,3.14,.5],[6.9,2.7,3.14,.5],[10.3,2.3,3.14,.5]],AMPOULES=[[8.9,3.4,2.1,.8],[9.2,2.4,1.3,.4],[5.3,3.9,1.9,.5]];
  const NOIR=[40,34,34],BOIS=[176,126,78],SOMBRE=[104,68,46],BORDEAUX=[98,36,50],BETON=[150,128,114];
  KoreaBoutique({id:'hostel',nom:'KoreaSalleHostel',quartier:'industrielle',miroir:true,large:5.8,dossier:'hostel',dessins:window.PlanchesHostel,vendeur:'sunwoo',nuit:true,boutNu:true,L,Z,C,sol:.27,
    FACADE:{porte:[2.84,4.37,0,HAUT],mur:.3},PORTE:{haut:2.17,rail:.05,battant:.8,course:.7,coffre:[1.55,.16,.12],verre:[.1,.1,2.06],z:ZP},colle:{nom:'decal',h:.86,t:.4,marge:.08},
    GLOBES,SPOTS,AMPOULES,projecteur:'projecteur',globe:{nom:'globe',l:.7,rayon:1.1,balance:.005,encre:'#ffbf74'},poli:.2,pas:2.4,eclat:[255,214,170],
    encres:{cadre:[104,64,42],montant:[[150,98,64],[92,58,40]],seuil:[128,112,102],laiton:[190,150,96],sombre:NOIR,sol:[132,104,90],plafond:[88,76,70],plateau:BOIS,tranche:SOMBRE,fond:BORDEAUX,joint:'rgba(20,12,12,.10)',fondu:'36,20,18',lueur:'#ffc27c'},ombre:[.26,.17,.17],
    staff:[8.72,2.98],cibles:{npc:{X:7.9,signe:[8.72,1.83,2.98]},carte:{X:2.7,zone:[1.96,3.42,1.1,2.2,3.2],signe:[2.68,2.26,3.2]},canape:{X:3.3,zone:[2.1,4.6,.1,1,2.3],signe:[3.2,1.16,2.3]},escalier:{X:5.4,zone:[4.74,6.08,.05,2.1,3.3],signe:[5.4,1.7,3.3]}},
    gens:[['client-dos',2.3,1.2],['client-profil',6.9,1.4]],
    solEnPlus(v,{P}){P.etale(v,'dessus','tapis',{X:1.1,l:4.2,h:.006,z:1.16,p:1.66});P.etale(v,'dessus','paillasson',{X:9.9,l:1.2,h:.006,z:.84,p:.72});},
    meubles({bloc,objet,mural,etagere,pend,tube,libre,passage,P,OU,teinte,DROIT}){
      // Comme sur son image : des tuyaux rouge sombre, et les spots accrochés au rail du fond.
      for(const X of [0,3.8,7.6])for(const [z,h] of [[1.2,3.04],[1.7,3.18],[2.9,3.2]])tube('tuyau',{X,z,h,force:0});
      // Le coin cuisine, sous le mot à la craie.
      mural('mot-hongdae',{X:.86,h:2.34,contour:false,ep:.01});mural('carreaux',{X:.82,h:.94,ep:.012,l:1.6});
      etagere({X:.04,l:1.52,h:1.56,p:.26,choses:[['tasses',.74,1]]});etagere({X:.04,l:1.52,h:1.86,p:.26,choses:[['bocaux',.78,.84],['plante-table',.2,.28]]});pend('lierre',{X:1.42,z:2.92,haut:2.42,l:.74});
      bloc('cuisine',{X:.02,l:1.58,z:2.74,p:.56}).sur('cafetiere',{x:.24,d:.3}).sur('bouilloire',{x:.58,d:.28}).sur('vaisselle',{x:1.12,d:.34});
      objet('fontaine',{X:1.84,z:2.84});
      // Le salon des voyageurs.
      mural('carte-seoul',{X:2.7,h:1.12});mural('liege',{X:4.1,h:1.16,l:1.2});
      bloc('canape',{X:2,z:2.28,p:.92,plateau:null,profil:true,cote:'canape-cote',tranche:[104,58,40]});
      objet('fauteuil',{X:1.56,z:1.52});objet('fauteuil',{X:4.86,z:1.52,miroir:true});
      bloc('table',{X:2.5,z:1.36,p:.62,l:1.4,pattes:{x:[[0,.05],[.95,1]],haut:.18,encre:NOIR,tablette:[.2,[150,106,68]]}}).sur('plante-table',{x:.94,d:.3});
      // Le couloir des dortoirs : la plante, la lampe, et l'escalier, marche par marche, jusqu'au palier.
      passage({X:4.74,l:1.34,t:2.12,p:3.3,large:0,mur:BETON,sol:[126,104,92],plafond:[92,82,76],flancs:'couloir',lampe:[.3,1.9],dedans(v,{ici}){
        const X=5.16,l=.92,n=8,e=.18,g=.27,z0=Z+.9;P.pose(v,OU.palier,'palier',4.66,.06,Z+3.28,1.5,{t:2.5});
        for(let i=n-1;i>=0;i--){const z=z0+i*g;P.plat(v,X,l,(i+1)*e,z,z+g,teinte(v,BETON,.84+i*.02));P.pose(v,OU.marche,'marche',X,i*e,z,l,{t:e});}
        if(v.eye<P.monde(X)){P.trace(v,[[X,0,z0],[X,e,z0],[X,n*e,z0+(n-1)*g],[X,n*e,Z+3.28],[X,0,Z+3.28]],teinte(v,BETON,.66));}
        for(const x of [X+.02,X+l-.03]){P.barre(v,[[x,.95,z0],[x,.95+(n-1)*e,z0+(n-1)*g]],teinte(v,NOIR),.035);for(let i=0;i<n;i+=2)P.barre(v,[[x,i*e,z0+i*g],[x,.95+i*e,z0+i*g]],teinte(v,NOIR),.02);}
        ici(v,'plante',4.96,0,Z+.7,.5);ici(v,'applique',4.8,1.5,Z+1.1,.18);
      }});
      for(const [X,l] of [[4.67,.07],[6.15,.07]])libre(Z-.03,X,v=>P.face(v,X-l/2,0,l,2.2,Z-.03,teinte(v,NOIR)));
      mural('panneau-escalier',{X:5.41,h:2.22,ep:.06,encre:NOIR,l:1.25});
      // Les casiers et leurs valises.
      bloc('casiers',{X:6.34,l:1.42,z:2.76,p:.5,plateau:null,cote:'casiers-cote',tranche:[70,62,58]});pend('lierre',{X:7.58,z:2.72,haut:2.84,l:.8});objet('valise2',{X:6.16,z:2.66});
      // L'alcôve d'accueil : le fond bordeaux, l'enseigne, les clés, le bureau, puis le comptoir de Sunwoo.
      passage({X:7.98,l:1.9,t:2.42,p:.95,large:0,fond:'alcove',flancs:'alcove-cote',mur:SOMBRE,sol:[126,104,92],plafond:BOIS,haut:2.5,lampe:[.95,2.2],dedans(v,{ici}){
        ici(v,'enseigne-hostel',8.93,1.84,Z+.93);ici(v,'cles',8.72,1.36,Z+.93);ici(v,'tiroirs',9.5,0,Z+.5,.66);ici(v,'plante-table',9.38,.8,Z+.6,.3);ici(v,'classeurs',9.66,.8,Z+.6,.3);
      }});
      mural('alcove-haut',{X:8.93,h:2.42,ep:.07,encre:SOMBRE});for(const X of [7.92,9.94])mural('alcove-cote',{X,h:0,l:.13,t:2.42,part:[.1,.26],ep:.07,encre:SOMBRE});
      objet('globe-cage',{X:8.93,z:2.9,h:2.06,ombre:0,brille:0,lueur:[.12,.8,'#ffbf74',.6]});libre(2.91,8.93,v=>P.barre(v,[[8.93,2.44,2.9],[8.93,C,2.9]],teinte(v,NOIR),.014));
      bloc('accueil',{X:8.02,z:2.06,p:.6,l:1.5}).sur('depliants',{x:.2,d:.26}).sur('ecran-caisse',{x:.5,d:.34}).sur('cartes',{x:1.06,d:.24}).sur('lampe',{x:1.3,d:.34,l:.36,lueur:[.3,.8,'#ffd596',.7]});
      pend('plante-pendue',{X:10.5,z:2.5,haut:3.3});objet('plante',{X:10.5,z:2.9});
      // Le long du mur que l'on ne voit que de la rue.
      mural('carte-seoul',{X:8.4,h:1.1,droite:true});mural('liege',{X:6.6,h:1.1,droite:true});
    }});
})();
