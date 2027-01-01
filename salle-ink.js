// INK TIGER en volume : le salon de tatouage et le même salon vu de la rue, bâtis par boutique-volume.js d'après l'image validée de Nadia (01_INK_TIGER). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : le poste de tatouage, le paravent, le piercing et la stérilisation, le pilier, l'accueil sous le tigre de néon, le canapé, la porte.
(() => {
  'use strict';
  const Z=3.3,C=3.4,HAUT=2.3,L=11.4,ZP=1.6;
  const GLOBES=[],SPOTS=[[1.35,2.2,3.3,.5],[2.2,2.2,3.3,.5],[3.75,2.2,3.3,.5],[4.9,2.2,3.3,.5],[7,2.2,3.3,.5],[8.1,2.2,3.3,.5],[9.5,2.2,3.3,.5],[10.4,2.2,3.3,.5]],AMPOULES=[[6.5,2.9,1.95,.7],[.9,2.2,.5,.35],[8.45,3.1,2.1,.5],[2.2,2.7,1.4,.35],[10.9,2.6,2.1,.35]];
  const ACIER=[42,38,40],NOIR=[28,25,28],LAITON=[150,112,72],BOIS=[104,68,44];
  KoreaBoutique({id:'ink',nom:'KoreaSalleInk',quartier:'industrielle',miroir:true,large:6.6,dossier:'ink',dessins:window.PlanchesInk,vendeur:'kangmin',sombre:true,nuit:true,boutNu:true,L,Z,C,
    FACADE:{gauche:[1.08,3.58,.16,HAUT],porte:[4.07,5.58,0,HAUT],mur:.26,verre:.09},PORTE:{haut:2.28,rail:.05,battant:.8,course:.7,coffre:[1.5,.16,.12],verre:[.06,.16,2.2],z:ZP},colle:{nom:'decal',h:.84,t:.46,marge:.05},
    GLOBES,SPOTS,AMPOULES,projecteur:'projecteur',poli:.24,dalle:false,pas:2.4,eclat:[255,196,150],
    encres:{cadre:ACIER,montant:[[96,84,80],[58,50,50]],seuil:[104,92,86],laiton:LAITON,sombre:NOIR,sol:[88,70,60],plafond:[54,40,35],plateau:BOIS,tranche:ACIER,fond:[74,56,48],joint:'rgba(20,12,12,.10)',fondu:'16,8,12',lueur:'#ffb070'},ombre:[.2,.14,.2],
    staff:[7.8,2.86],cibles:{npc:{X:8.6,signe:[7.8,1.83,2.86]},portfolio:{X:6.5,zone:[6.94,7.46,1.02,1.3,2.15],signe:[7.2,1.46,2.15]},tigre:{X:1.1,zone:[.2,1.02,1.02,2.9,3.25],signe:[.62,2.96,3.25]},bijoux:{X:8.2,zone:[7.75,8.72,.6,1.02,1.9],signe:[8.25,1.12,1.9]}},
    gens:[['client-profil',5.6,.9],['client-dos',9.9,1]],
    solEnPlus(v,{P}){P.etale(v,'dessus','tapis',{X:8.75,l:2.7,h:.006,z:1.3,p:1.25});},
    meubles({bloc,objet,mural,etagere,pend,tube,paroi,libre,x,P,OU,DROIT,givre}){
      // Ce qui court au plafond : deux tuyaux rouges, et le rail des spots.
      for(const X of [0,3.8,7.6]){tube('tuyau',{X,z:2.9,h:3.14,force:0});tube('rail',{X,z:2.2,h:3.3,force:0});}
      // Le poste de tatouage, sous le tigre.
      mural('tigre',{X:.62,h:1.02});mural('pivoine',{X:1.38,h:2.02});mural('poulpe',{X:1.38,h:1.36});objet('bambou',{X:.42,z:2.7});objet('lanterne',{X:.92,z:2.3,lueur:[.34,.7,'#ffb45e',.5]});
      objet('desserte',{X:1.5,z:2.82});objet('encres',{X:1.44,z:2.86,h:.85});objet('lampe-bras',{X:1.72,z:2.84,h:.85,lueur:[.4,.7,'#ffd9a8',.5]});objet('fauteuil',{X:2.3,z:2.3});objet('tabouret',{X:3.02,z:2.35});
      etagere({X:1.95,l:1.5,h:1.98,p:.28,choses:[['coffrets',2.88]]});etagere({X:1.95,l:1.5,h:1.6,p:.28,choses:[['flacons',2.9]]});pend('lierre',{X:2.12,z:2.98,haut:2.32});
      // Le long bandeau de fenêtres : du verre dépoli, éclairé par la cour. On n'y voit jamais la rue de derrière.
      libre(Z-.01,3.9,v=>{givre(v,{X:1.84,l:4.1,h:2.36,t:.68,z:Z-.005,style:'cour'});},(v,r)=>{const {G}=r,q=r.place(Z-.005),a=r.recule(x(5.94)),b=r.recule(x(1.84));G.trace(v,[[q,2.36,a],[q,2.36,b],[q,3.04,b],[q,3.04,a]],r.teinte(v,[206,150,96],.9));});mural('bandeau',{X:3.9,h:2.33,contour:false,ep:.06});
      // Le paravent ferme le poste : il s'enfonce vers le mur, on le voit donc toujours de biais.
      paroi('paravent',{X:3.42,z:1.75,p:1.53,encre:NOIR});
      // Le piercing et la stérilisation.
      mural('branche',{X:3.92,h:1.4});mural('dragon',{X:4.5,h:1.36});mural('miroir',{X:4.98,h:1.16,contour:false,ep:.03});mural('noeud',{X:5.28,h:1.3,contour:false,ep:.04});
      objet('desserte2',{X:3.95,z:2.72});objet('lampe-bras',{X:4.05,z:2.74,h:.83,lueur:[.4,.7,'#ffd9a8',.5]});objet('fauteuil2',{X:4.62,z:2.25});
      bloc('evier',{X:5.02,z:2.8,p:.48,plateau:null,cote:null,tranche:[142,138,136],pattes:{x:[[0,.06],[.94,1]],haut:.5,encre:[120,118,118],e:.04,tablette:[.14,[138,134,132]]}});objet('poubelle',{X:5.14,z:2.66});bloc('autoclave',{X:5.64,z:2.78,p:.5,plateau:[168,162,158],tranche:[120,116,116],ep:.03}).sur('steril',{x:.33,d:.24});
      etagere({X:5.5,l:.76,h:1.78,p:.26,choses:[['gants',5.88]]});etagere({X:5.5,l:.76,h:1.44,p:.26,choses:[['boites',5.88]]});
      // Le pilier sépare le béton de la brique.
      bloc('pilier',{X:6.31,z:2.96,p:.34,plateau:null,cote:'pilier'});objet('applique',{X:6.5,z:2.9,h:1.72,ombre:0,brille:0,lueur:[.18,.8,'#ffbd6b',.55]});
      // L'accueil.
      for(const [h,n,X] of [[2.02,'gants',7.28],[1.66,'boites',7.22],[1.3,'flacons',7.2]])etagere({X:6.76,l:.84,h,p:.26,choses:[[n,X,.58]]});pend('lierre',{X:6.94,z:2.98,haut:2.36,l:.8});
      bloc('comptoir',{X:6.62,z:1.95,p:.62,lueur:[.66,.8,'#ffb45e',.3]}).sur('fleurs-rouges',{x:.2,d:.34}).sur('livre',{x:.58,d:.2}).sur('reservation',{x:1.06,d:.18}).sur('lampe',{x:1.46,d:.42,lueur:[.2,.7,'#ffcf8a',.6]}).sur('ecran-caisse',{x:1.79,d:.34}).sur('pot-stylos',{x:2.06,d:.24});
      mural('neon-tigre',{X:8.72,h:1.86,contour:false,ep:.05,lueur:[0,1.5,'#ff4a3c',.55]});mural('nom-ink',{X:8.72,h:1.52,contour:false,ep:.05,lueur:[0,.9,'#ff4a3c',.4]});
      // Le coin d'attente, près de la porte.
      mural('grue',{X:9.98,h:1.22});mural('lune',{X:10.86,h:2.06});mural('pin',{X:10.86,h:1.36});
      bloc('canape',{X:8.92,z:2.3,p:.85,plateau:null,profil:true,tranche:NOIR,bras:[.74,.2,[46,42,46]]});bloc('table',{X:9.5,z:1.6,p:.55,ep:.02,pattes:{x:[[.02,.09],[.91,.98]],haut:.18,encre:NOIR,e:.05}}).sur('magazines',{x:.34,d:.24}).sur('magazines',{x:.78,d:.3,l:.4});
      objet('plante',{X:11,z:2.95});objet('lanterne-rouge',{X:11.16,z:.46,h:2.42,ombre:0,brille:0,lueur:[.2,.7,'#ff5a48',.5],salleSeule:true});
      // Le long du mur que l'on ne voit que de la rue.
      mural('grue',{X:8.6,h:1.1,droite:true});mural('dragon',{X:7.4,h:1.3,droite:true});mural('branche',{X:6.6,h:1.3,droite:true});bloc('canape',{X:5.2,z:DROIT+.85,p:.85,plateau:null,profil:true,tranche:NOIR,droite:true});objet('plante',{X:9.9,z:DROIT+.4,droite:true});
    }});
})();
