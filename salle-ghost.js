// GHOST TRACK en volume : le disquaire et le même disquaire vu de la rue, bâtis par boutique-volume.js d'après l'image validée de Nadia (04_GHOST_TRACK). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : le coin d'écoute sous les affiches de concert, le pilier, l'étagère de métal, le mur de pochettes et ses bacs sous le fantôme de néon, le comptoir, la porte.
(() => {
  'use strict';
  const Z=3.3,C=3.4,HAUT=2.37,L=11.4,ZP=1.2;
  const GLOBES=[[3.69,1.9,2.74,.8],[5.49,1.9,2.74,.8],[7.78,1.9,2.74,.8],[10.75,1.3,2.5,.6,'applique']],SPOTS=[],AMPOULES=[[.4,2.7,1.3,.6],[9.8,2.3,1.5,.6],[5.8,3,2.4,.7],[2.1,2.8,2.7,.5],[2.9,2.8,2.4,.4]];
  const NOIR=[30,26,28],BOIS=[122,72,42],SOMBRE=[62,38,28],ACIER=[56,50,50];
  KoreaBoutique({id:'ghost',nom:'KoreaSalleGhost',quartier:'industrielle',miroir:true,large:6.8,dossier:'ghost',dessins:window.PlanchesGhost,vendeur:'siwoo',sombre:true,nuit:true,boutNu:true,L,Z,C,
    FACADE:{gauche:[.65,3.49,.2,HAUT],porte:[3.87,5.34,0,HAUT],mur:.28,verre:.09},PORTE:{haut:2.3,rail:.05,battant:1.5,course:1.34,coffre:[1.45,.16,.12],verre:[.1,.16,2.18],seul:true,z:ZP},colle:{nom:'decal',h:1.34,t:.5,marge:.37},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.66,rayon:1.1,balance:.005,encre:'#ffbf74'},poli:.26,pas:2.4,eclat:[255,206,160],
    encres:{cadre:NOIR,montant:[[92,76,70],[54,46,46]],seuil:[104,92,86],laiton:[150,112,72],sombre:NOIR,sol:[112,88,76],plafond:[52,40,36],plateau:BOIS,tranche:SOMBRE,fond:[56,34,26],joint:'rgba(20,12,12,.10)',fondu:'16,8,12',lueur:'#ffb56a'},ombre:[.22,.15,.18],
    staff:[9.5,2.82],cibles:{npc:{X:8.62,signe:[9.5,1.83,2.82]},ecoute:{X:1.3,zone:[.7,1.9,.8,1.3,2.3],signe:[1.26,1.3,2.3]},bacs:{X:5.6,zone:[4.7,6.4,.7,1.2,2.3],signe:[5.55,1.26,2.3]}},
    // Sur le mur du bout, du côté que l'on ne voit que de la rue.
    panneaux:[{nom:'aff3',z:[-3,-2.45],h:1.3},{nom:'aff5',z:[-2.25,-1.65],h:1.3},{nom:'aff7',z:[-1.45,-.9],h:1.3}],
    gens:[['client-dos',5.2,1.6],['client-profil',7.3,1.1]],
    solEnPlus(v,{P}){P.etale(v,'dessus','tapis',{X:.05,l:2.4,h:.006,z:1.72,p:1.05});},
    meubles({etalage,bloc,objet,mural,etagere,rayonnage,pend,tube,DROIT}){
      for(const X of [0,3.8,7.6])tube('gaine',{X,z:2.7,h:2.98,force:0});
      tube('tuyau',{X:7.9,z:2.3,h:3.06,l:3.5,force:0});
      // Le coin d'écoute : deux casques, une platine, deux tabourets, six affiches de concert.
      for(const [n,X,h] of [['aff1',.84,1.96],['aff2',1.56,1.96],['aff3',2.18,1.9],['aff4',.8,1.06],['aff5',1.54,1.06],['aff6',2.18,1.04]])mural(n,{X,h,ep:.012,l:n==='aff3'||n==='aff6'?.48:.56});
      pend('lierre',{X:.42,z:2.9,haut:3.36,l:.95});mural('spot-mur',{X:2.14,h:2.84,contour:false,ep:.12,lueur:[-.1,.8,'#ffce90',.4]});
      bloc('bureau',{X:.1,z:2.56,p:.56}).sur('abat-jour',{x:.3,d:.3,lueur:[.34,.9,'#ffd596',.7]}).sur('casque',{x:.68,d:.24}).sur('platine',{x:1.18,d:.22}).sur('casque',{x:1.7,d:.24});
      for(const X of [.9,1.68])objet('tabouret',{X,z:2.1});
      bloc('pilier',{X:2.38,z:2.94,p:.36,plateau:null,cote:'pilier'});
      // L'étagère de métal : les cassettes, l'ampli, la platine, les boîtes.
      rayonnage({X:2.8,l:.98,p:.46,haut:2.28,encre:ACIER,fond:[60,38,30],joue:'montant',serre:.08,lueur:[.04,.6,'#ffbf74',.24],niveaux:[[.1,'boites'],[.62,'platine'],[1.06,'cassettes'],[1.4,'ampli'],[1.74,'cassettes2'],[2.02,'cassettes']]});
      objet('enceintes',{X:3.28,z:2.98,h:2.33,ombre:0,brille:0});objet('applique',{X:2.86,z:2.78,h:2.16,ombre:0,brille:0,lueur:[.14,.7,'#ffbd6b',.5]});pend('lierre',{X:3.88,z:2.9,haut:2.86,l:.7});
      // Le mur de pochettes, puis les cinq bacs devant.
      rayonnage({X:3.9,l:3.66,p:.36,haut:2.1,serre:.04,encre:SOMBRE,lueur:[.06,.7,'#ffbf74',.26],niveaux:[[1.2,'disques1','disques2','disques1','disques2'],[1.6,'pochettes1','pochettes2','pochettes3','pochettes4']]});
      mural('disque-rose',{X:7.87,h:1.66});mural('disque-or',{X:7.87,h:1.12});
      mural('neon-ghost',{X:5.78,h:2.2,contour:false,ep:.05,l:2.56,lueur:[0,1.7,'#ffb45e',.5]});
      for(let i=0;i<5;i++){const X=3.82+i*.882,bout=i===0||i===4;bloc('bac',{X,z:2.28+(bout?.002:0),p:.6,l:.88,plateau:null,profil:i===0?'gauche':i===4?'droite':false,cote:bout?'bac-cote':null,tranche:SOMBRE});objet('bac'+(i%4+1),{X:X+.44,z:2.3,h:.7,l:.87,ombre:0,brille:0,devant:.004});}
      // Le comptoir de Siwoo, sous ses étagères.
      etagere({X:8.3,l:.94,h:2.3,p:.28,choses:[['enceintes',8.92,.5]]});etagere({X:8.3,l:.94,h:1.76,p:.28,choses:[['livres',8.84,.62]]});pend('lierre',{X:8.44,z:2.96,haut:2.84,l:.8});
      mural('aff7',{X:9.56,h:1.7,ep:.012});mural('spot-mur',{X:9.6,h:2.62,contour:false,ep:.12,lueur:[-.1,.8,'#ffce90',.4]});
      bloc('comptoir',{X:8.3,z:1.9,p:.66}).sur('ecran-caisse',{x:.3,d:.32}).sur('ampli',{x:.9,d:.34,l:.66}).sur('revues',{x:1.42,d:.2,l:.24}).sur('abat-jour',{x:1.76,d:.36,lueur:[.34,.9,'#ffd596',.7]});
      // Le long du mur que l'on ne voit que de la rue.
      rayonnage({X:5.6,l:3.66,p:.36,haut:2.1,serre:.04,encre:SOMBRE,droite:true,lueur:[.06,.7,'#ffbf74',.26],niveaux:[[.3,'disques2','disques1','disques2','disques1'],[.76,'disques1','disques2','disques1','disques2'],[1.2,'disques2','disques1','disques2','disques1'],[1.6,'pochettes4','pochettes3','pochettes2','pochettes1']]});
      mural('aff5',{X:4.6,h:1.2,droite:true,ep:.012});mural('aff1',{X:9.9,h:1.2,droite:true,ep:.012});
      // La vitrine de gauche : deux bacs de disques tournés vers la rue.
      for(const [u,n] of [[1.28,'bac1'],[2.24,'bac3']]){etalage('bac',{u,d:.62,p:.6,l:.92,t:.7,flanc:SOMBRE});etalage(n,{u,d:.8,h:.7,l:.9});}etalage('enceintes',{u:3.02,d:.7,h:.2,l:.6});
    }});
})();
