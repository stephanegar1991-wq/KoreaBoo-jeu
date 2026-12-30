// Respawn en volume : la salle de jeux et la même salle vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-boutiques.cjs.
// Le bâtiment d'acier sombre a deux larges vitrines et la porte automatique entre deux montants pleins.
// Au fond, cinq postes contre le mur ; devant eux, une rangée de trois bureaux où l'on joue face à nous. À droite, le comptoir de Hyun, les ramen et les boissons.
(() => {
  'use strict';
  const Z=4.7,C=3.9,HAUT=3.636,AXE=5.46;
  // TUBES : les barres de lumière du plafond, [bord gauche, profondeur]. POSTES : le bord gauche de chaque poste du mur. BUREAUX : ceux de la rangée du milieu.
  const TUBES=[[1.2,2.1],[3.6,2.1],[6,2.1],[8.6,2.3],[2.4,3.5],[4.8,3.5]],POSTES=[1,2.42,3.84,5.26,6.68],BUREAUX=[2.1,3.52,4.94];
  const SPOTS=[[9,2.6,3.8,.5],[10.6,2.6,3.8,.5],[.7,3.2,3.8,.4]],AMPOULES=[[1.9,2.1,3.55,.7],[4.3,2.1,3.55,.7],[6.7,2.1,3.55,.7],[9.3,2.3,3.55,.7],[3.1,3.5,3.55,.7],[5.5,3.5,3.55,.7],[2.4,3.8,1.1,.5],[5.2,3.8,1.1,.5],[7.4,3.8,1.1,.5]];
  const ACIER=[58,64,74],NUIT=[34,38,46],MENTHE=[78,224,206];
  KoreaBoutique({id:'respawn',nom:'KoreaSalleRespawn',dossier:'respawn',dessins:window.PlanchesRespawn,vendeur:'hyun',nuit:true,sombre:true,Z,C,AXE,DROITE:9.7,
    FACADE:{loin:[.827,4.464,1.02,HAUT],porte:[4.69,6.23,0,HAUT],pres:[6.473,9.255,1.02,HAUT],mur:.14},PORTE:{haut:2.36,rail:.05,battant:.8,course:.74,coffre:[1.56,.28,.14],verre:[.05,.12,2.28]},
    jambage:[4.527,6.418],SPOTS,AMPOULES,projecteur:'projecteur',poli:.2,plan:{TUBES,POSTES,BUREAUX},eclat:[150,232,232],
    encres:{cadre:[46,52,60],montant:[[126,142,146],[64,74,82]],seuil:[104,104,112],laiton:MENTHE,sombre:[22,26,34],sol:[64,68,84],plafond:[48,50,58],plateau:ACIER,tranche:NUIT,fond:[44,50,60],joint:'rgba(120,206,214,.2)',fondu:'14,18,40',lueur:'#8df0e4'},ombre:[.2,.24,.34],
    staff:[9.95,2.98],cibles:{counter:{X:9.35,zone:[8.95,10.95,0,1.4,2.2],signe:[9.95,1.83,2.98]}},
    porte2:{nom:'tournoi',z:[-.7,.7]},panneaux:[{nom:'p2',z:[-.55,.55],h:2.4},{nom:'prive',z:[3.54,3.96],h:2.28}],
    gens:[['client-profil',7.6,.6],['client-dos',3.2,-.2]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,tube,DROIT}){
      objet('plante',{X:.5,z:4.1});
      // Les postes du mur : l'écran bleu, le bureau, et le fauteuil vu de dos.
      for(const X of POSTES){bloc('poste',{X,z:3.95,p:.7,plateau:null,lueur:[1.05,.85,'#6fb8ff',.34]});objet('fauteuil-dos',{X:X+.7,z:3.42});}
      // La rangée du milieu : on voit le dos des écrans, et les fauteuils nous font face.
      for(const X of BUREAUX){objet('fauteuil-face',{X:X+.7,z:2.72});bloc('bureau-dos',{X,z:1.95,p:.62,cote:null}).sur('ecran-dos',{x:.7,d:.24,lueur:[.3,.5,'#7fd8ff',.2]});}
      // Au mur : les deux grands écrans, le néon et les câbles.
      mural('ecran1',{X:1.95,h:2.2,ep:.1,lueur:[0,1.2,'#6fb8ff',.36],encre:NUIT});mural('neon',{X:4.55,h:2.28,ep:.09,contour:false,lueur:[0,1.3,'#63f2dc',.4]});mural('ecran2',{X:7.15,h:2.2,ep:.1,lueur:[0,1.2,'#6fb8ff',.36],encre:NUIT});
      for(const X of [1.7,4,6.3])mural('cables',{X,h:3.36,contour:false,ep:.16});mural('fanion',{X:8.42,h:1.9,contour:false,ep:.06});
      // Le comptoir de Hyun, les ramen, les boissons et les trophées.
      const k=bloc('comptoir',{X:8.95,z:2.2,p:.6,lueur:[.5,.9,'#63f2dc',.2]});k.sur('machine',{x:.34,d:.32,lueur:[.3,.4,'#ffd9a0',.2]}).sur('ecran-caisse',{x:1.64,d:.34});
      rayonnage({X:8.85,l:1.72,p:.42,haut:2.06,serre:.03,lueur:[0,.6,'#8df0e4',.3],niveaux:[[.12,'boites','chips'],[.56,'chips','boites'],[1,'ramen','casques'],[1.4,'canettes','ramen'],[1.74,'casques','canettes']]});
      bloc('frigo',{X:10.62,z:4.08,p:.62,plateau:null,tranche:NUIT,lueur:[1.1,.85,'#8fdcff',.32]});etagere({X:8.85,l:1.72,h:2.4,p:.28,choses:[['trophees',9.3],['figurine',10.2,.26]]});mural('mot',{X:9.75,h:3.02,ep:.05,lueur:[0,.8,'#63f2dc',.2]});mural('nom',{X:8.42,h:3.05,l:1.1,ep:.05});
      for(const [X,z] of TUBES)tube('tube',{X,z,h:3.5,encre:'#7df5e2',rayon:1.05,force:.55});
      for(const [n,X,l] of [['lierre',11,.7],['touffe',.98,.42]])pend(n,{X,z:4.64,haut:3.4,l});
      // Le long du mur de droite, que l'on ne voit que de la rue : la banquette d'attente et encore quatre postes.
      bloc('canape',{X:1.2,z:DROIT+.8,p:.8,plateau:null,tranche:NUIT,profil:true,droite:true});mural('affiche1',{X:1.7,h:1.4,droite:true});mural('affiche2',{X:2.6,h:1.4,droite:true});
      for(const X of [3.6,5.02,6.44,7.86])bloc('poste',{X,z:DROIT+.7,p:.7,plateau:null,droite:true,lueur:[1.05,.85,'#6fb8ff',.3]});mural('ecran2',{X:5.7,h:2.3,ep:.1,droite:true,encre:NUIT,lueur:[0,1.1,'#6fb8ff',.3]});objet('plante',{X:9.8,z:DROIT+.5,droite:true});
    }});
})();
