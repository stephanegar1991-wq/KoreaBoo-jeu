// BACKSTREET en volume : la friperie et la même friperie vue de la rue, bâties par boutique-volume.js d'après l'image validée de Nadia (03_BACKSTREET). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : les trois cabines, le premier mannequin, le mur de grille, les vestes, les baskets éclairées, le second mannequin, le comptoir, la porte.
(() => {
  'use strict';
  const Z=3.4,C=3.5,HAUT=2.3,L=11.4;
  const GLOBES=[[.6,1.9,2.72,.7],[5.5,1.9,2.72,.8],[10.7,1.9,2.72,.7]],SPOTS=[[2.5,2.3,3.4,.5],[3.5,2.3,3.4,.4],[4.5,2.3,3.4,.5],[6.3,2.3,3.4,.5],[8.25,2.3,3.4,.5],[9.2,2.3,3.4,.5],[10.1,2.3,3.4,.5]],AMPOULES=[[1.3,2.9,1.6,.5],[7.2,2.9,1.3,.5],[10.4,2.6,1.5,.5],[5.2,3.1,2.9,.3]];
  const ACIER=[58,52,52],NOIR=[30,27,32],CYAN='#58e6f2',LAITON=[166,124,80];
  KoreaBoutique({id:'back',nom:'KoreaSalleBack',quartier:'industrielle',miroir:true,large:7.2,dossier:'back',dessins:window.PlanchesBack,vendeur:'rina',sombre:true,nuit:true,boutNu:true,L,Z,C,
    FACADE:{gauche:[.45,2.6,.36,HAUT],porte:[3,4.38,0,2.27],droite:[4.8,6.7,.36,HAUT],mur:.28,verre:.09},PORTE:{haut:2.25,rail:.05,battant:.74,course:.64,coffre:[1.42,.16,.12],verre:[.06,.16,2.17]},colle:{nom:'decal',h:.9,t:.38,marge:.06},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.42,rayon:1,balance:.006,encre:'#ffc278'},projecteur:'projecteur',poli:.28,pas:2.4,eclat:[236,214,206],
    encres:{cadre:[46,42,46],montant:[[104,94,94],[58,52,56]],seuil:[92,86,90],laiton:LAITON,sombre:NOIR,sol:[72,66,72],plafond:[44,38,40],plateau:[104,70,50],tranche:ACIER,fond:[52,48,54],joint:'rgba(20,14,20,.10)',fondu:'14,8,18',lueur:'#ffbe7c'},ombre:[.18,.14,.2],
    staff:[10.02,2.8],cibles:{npc:{X:9.6,signe:[10.02,1.83,2.8]},cabine:{X:1.3,zone:[.88,1.66,.1,2,2.4],signe:[1.27,2.12,2.4]},tele:{X:7.25,zone:[6.9,7.6,2.2,2.8,2.9],signe:[7.2,2.86,2.9]}},
    // Sur le mur du bout, du côté que l'on ne voit que de la rue.
    panneaux:[{nom:'affiche1',z:[-3.2,-2.62],h:1.3},{nom:'affiche3',z:[-2.4,-1.82],h:1.2},{nom:'photos',z:[-1.6,-1],h:1.2},{nom:'affiche4',z:[-.8,-.24],h:1.3}],
    gens:[['client-dos',5.2,1],['client-profil',7.4,1]],
    meubles({etalage,bloc,objet,mural,etagere,pend,tube,libre,P,OU,teinte,x,DROIT}){
      for(const X of [0,3.8,7.6]){tube('gaine',{X,z:2.55,h:3.06,force:0});tube('tuyau',{X,z:3,h:2.98,force:0});}
      tube('tube',{X:1.9,z:2.9,h:2.86,encre:CYAN,rayon:1,force:.55});tube('tube',{X:3.5,z:2.9,h:2.86,encre:CYAN,rayon:1,force:.55});tube('tube',{X:6.55,z:2.9,h:2.9,encre:CYAN,rayon:1,force:.55});tube('tube-chaud',{X:9,z:2.9,h:2.82,encre:'#ffb866',rayon:1,force:.5});
      // Les trois cabines d'essayage : deux rideaux tirés, une ouverte sur son miroir éclairé.
      bloc('cabine',{X:.05,z:2.4,p:.98,l:.8,plateau:null,tranche:ACIER});bloc('cabine-ouverte',{X:.86,z:2.4,p:.98,l:.8,plateau:null,cote:'cabine-cote',lueur:[1.3,.8,'#ffe2b0',.4]});bloc('cabine',{X:1.67,z:2.4,p:.98,l:.8,plateau:null,tranche:ACIER});
      bloc('socle',{X:2.55,z:2.42,p:.8,l:.86,plateau:[146,142,146],ep:.015,cote:null,lueur:[.06,.6,CYAN,.4]});objet('mannequin1',{X:2.98,z:2.74,h:.255,ombre:0});
      // Le mur de grille : l'étagère aux objets, les tee-shirts, les mailles.
      mural('grille',{X:4.42,h:.72,contour:false,ep:.03});etagere({X:3.52,l:1.8,h:2.04,p:.3,choses:[['radio',3.84],['cassettes',4.3,.4],['casque',5.1]]});pend('lierre',{X:4.66,z:3.02,haut:2.44,l:.66});
      mural('tshirts',{X:4.42,h:1.3,contour:false,ep:.16,l:1.66});mural('mailles',{X:4.42,h:.2,contour:false,ep:.3,l:1.56,t:1.04});objet('vinyles',{X:4,z:2.72,l:.64});objet('vieille-radio',{X:4.84,z:2.72,l:.6});
      // Les vestes au-dessus des pantalons, sous la tour au crépuscule et l'orbite de néon.
      mural('manteaux',{X:6,h:1.08,contour:false,ep:.3,l:1.24});mural('pantalons',{X:6,h:.03,contour:false,ep:.3,l:1.22,t:1});mural('affiche4',{X:5.72,h:2.18,t:.72,l:.48});mural('neon-orbite',{X:6.4,h:2.28,contour:false,ep:.05,l:.9,lueur:[0,1,'#c8ff3c',.5]});
      bloc('chaussures',{X:6.76,z:3,p:.38,plateau:null,lueur:[1.2,1,CYAN,.3]});objet('tele',{X:7.22,z:3.06,h:2.25,ombre:0,brille:0,lueur:[.28,.5,'#b06cff',.4]});
      bloc('socle',{X:7.84,z:2.42,p:.8,l:.86,plateau:[146,142,146],ep:.015,cote:null,lueur:[.06,.6,CYAN,.5]});objet('mannequin2',{X:8.27,z:2.74,h:.255,ombre:0});
      // Le comptoir de Rina, devant les sacs, les chaînes et les affiches.
      mural('grille',{X:9.34,h:1.1,contour:false,ep:.02,l:1.3,t:1.6});mural('sac1',{X:8.98,h:1.72,contour:false,ep:.1});mural('sac2',{X:9.46,h:1.72,contour:false,ep:.1});mural('photos',{X:8.98,h:.92,contour:false,ep:.012,l:.5});mural('affiche1',{X:10.1,h:1.9,ep:.012});mural('chaines',{X:10.16,h:1.28,ep:.04});mural('affiche2',{X:10.68,h:1.66,ep:.012});mural('affiche3',{X:11.06,h:1.58,ep:.018,l:.5,t:.84});
      bloc('comptoir',{X:8.72,z:1.9,p:.66,lueur:[.6,.9,'#ffd9a0',.16]}).sur('ecran-caisse',{x:.46,d:.32}).sur('cassettes',{x:.94,d:.26}).sur('poste',{x:1.56,d:.3,l:.56}).sur('lampe',{x:2.08,d:.34,lueur:[.22,.8,'#ffc47a',.6]});
      // Le climatiseur de plafond, au-dessus du comptoir.
      libre(2.5,9.5,v=>P.boite(v,{X:8.8,l:1.3,h:3.02,t:.19,z:2.5,p:.5,devant:[OU['cassette-clim'],'cassette-clim'],flanc:[168,160,154],dessous:[120,113,110]}),(v,r)=>r.caisse(v,{X0:x(10.1),X1:x(8.8),z0:2.5,z1:3,h:3.02,t:.19,flanc:[168,160,154]}));
      // Le long du mur que l'on ne voit que de la rue.
      mural('grille',{X:9.2,h:.7,contour:false,ep:.03,droite:true});mural('tshirts',{X:9.2,h:1.34,contour:false,ep:.16,droite:true});mural('mailles',{X:9.2,h:.24,contour:false,ep:.28,droite:true});mural('manteaux',{X:7.5,h:1.08,contour:false,ep:.28,droite:true});mural('pantalons',{X:7.5,h:.03,contour:false,ep:.28,droite:true});mural('affiche1',{X:6.3,h:1.4,droite:true});
      // La vitrine de gauche : le mannequin sur son socle éclairé, et le mur de chaussures.
      etalage('socle',{u:1.06,d:.5,p:.8,l:.86,t:.24,flanc:[146,142,146],lueur:[.06,.6,CYAN,.4]});etalage('mannequin1',{u:1.06,d:.86,h:.25});etalage('chaussures',{u:2.06,d:.7,p:.38,flanc:ACIER,lueur:[1.2,1,CYAN,.3]});
    }});
})();
