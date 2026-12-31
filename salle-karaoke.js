// Moon Karaoke en volume : la salle et la même salle vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-boutiques.cjs.
// Le bâtiment de mosaïque gris-violet a une devanture étroite : la porte automatique au milieu, une vitre mince de chaque côté.
// Le long du mur, depuis l'entrée : la grande banquette et ses trois tables, l'accueil de Sol, puis la petite scène de lattes avec son écran et ses deux micros.
(() => {
  'use strict';
  const Z=2.8,C=3.4,HAUT=3.3,AXE=2.955;
  const GLOBES=[[1.9,1.62,2.74,.8],[3.5,1.62,2.74,.8],[5.1,1.62,2.74,.8],[6.8,1.86,2.74,.75],[9.6,1.75,2.62,.3,'boule']],SPOTS=[[8.5,1.6,3.36,.7],[9.6,1.3,3.36,.6],[10.7,1.6,3.36,.7],[.6,1.8,3.36,.45]],AMPOULES=[[1.2,2.6,2.05,.5],[3.35,2.6,2.05,.5],[5.5,2.6,2.05,.5]];
  const NOYER=[150,98,60],SOMBRE=[98,60,42],LAITON=[216,170,96],LATTES=[198,142,92];
  // La scène : [bord gauche, bord droit, profondeur, hauteur].
  const SCENE=[7.9,11.3,1.5,.22];
  KoreaBoutique({id:'karaoke',nom:'KoreaSalleKaraoke',dossier:'karaoke',dessins:window.PlanchesKaraoke,vendeur:'sol',nuit:true,Z,C,AXE,DROITE:5.26,
    FACADE:{loin:[1.427,2.135,.39,HAUT],porte:[2.175,3.735,0,HAUT],pres:[3.775,4.482,.39,HAUT],mur:.14},PORTE:{haut:2.36,rail:.05,battant:.8,course:.72,coffre:[1.56,.28,.14],verre:[.05,.12,2.28]},
    imposte:[[1.427,4.482,HAUT,3.6]],GLOBES,SPOTS,AMPOULES,projecteur:'projecteur',poli:.16,plan:{SCENE},eclat:[255,186,140],
    encres:{cadre:[40,36,46],montant:[[112,102,128],[58,52,70]],seuil:[128,120,132],laiton:LAITON,sombre:[26,40,42],sol:[150,152,168],plafond:[34,66,66],plateau:NOYER,tranche:SOMBRE,fond:[34,92,88],bas:[34,80,78],joint:'rgba(48,46,72,.42)',fondu:'32,20,54',lueur:'#ffcf9a'},ombre:[.28,.26,.36],
    staff:[6.8,2.36],cibles:{karaoke:{X:9.6,zone:[8.05,11.25,.2,2.5,1.5],signe:[9.6,2.56,2]},counter:{X:6.2,zone:[6,7.6,0,1.4,1.8],signe:[6.8,1.83,2.36]}},
    porte2:{nom:'salons',z:[-.5,.5]},panneaux:[{nom:'p2',z:[-.45,.45],h:2.3},{nom:'prive',z:[1.64,2.06],h:2.28}],
    gens:[['client-dos',4.2,.7],['client-profil',8.3,.4]],
    meubles({bloc,objet,mural,etagere,pend,libre,P,teinte,Z,DROIT}){
      objet('palmier',{X:.55,z:2.3});
      // La longue banquette de velours, les disques d'or et les appliques.
      bloc('canape',{X:1,z:2,p:.78,plateau:null,tranche:[34,92,72],profil:true});
      for(const X of [1.2,3.35,5.5])mural('applique',{X,h:1.72,contour:false,ep:.1,lueur:[0,.6,'#ffc98a',.42]});
      for(const X of [2.28,4.42])mural('disques',{X,h:1.72,corps:.82});mural('mot',{X:3.35,h:2.38,ep:.05});mural('neon',{X:5.05,h:2.27,l:1,contour:false,ep:.06,lueur:[0,.9,'#ff8ad0',.34]});mural('affiche1',{X:1.33,h:2.18,l:.48});
      // Trois tables rondes et leurs poufs roses.
      for(const [i,X] of [1.9,3.5,5.1].entries()){
        objet('table',{X,z:1.62,rond:[.42,[132,84,54],[176,120,78]]});
        for(const [n,x,z] of [[['fruits','tambourins','verres'][i],-.12,1.72],['bougie',.24,1.6],[['telecommande','verres','catalogue'][i],.04,1.44]])objet(n,{X:X+x,z,h:.505,lueur:n==='bougie'?[.12,.34,'#ffc070',.5]:undefined,devant:.001});
      }
      for(const X of [2.7,4.3])objet('pouf',{X,z:1.38,rond:[.21,[206,104,134],[236,146,170]]});
      // L'accueil de Sol. Derrière lui, les micros à prêter et les boissons.
      bloc('bar',{X:6,z:1.8,p:.5}).sur('ecran-caisse',{x:.3,d:.3}).sur('tambourins',{x:1.3,d:.26});
      etagere({X:6.05,l:1.5,h:1.93,p:.28,choses:[['micros',6.52],['boissons',7.1,.72]]});mural('nom',{X:6.8,h:2.36,ep:.05,lueur:[0,.9,'#ffd6a2',.26]});
      // La petite scène : son mur de lattes, l'écran, deux micros, deux enceintes et ses rideaux.
      const [a,b,z,h]=SCENE,s=bloc('estrade',{X:a,l:b-a,z,p:Z-z,plateau:LATTES,tranche:SOMBRE,ep:.02,deb:.01});
      mural('lambris',{X:9.6,h:h+.02,ep:.05});mural('ecran',{X:9.6,h:1.42,ep:.13,lueur:[0,1.25,'#a86cff',.42],encre:[28,26,36]});for(const X of [8.28,10.94])mural('rideau',{X,h:h+.02,contour:false,ep:.16});
      s.sur('enceinte',{x:.62,d:.7}).sur('enceinte',{x:2.8,d:.7}).sur('micro',{x:1.15,d:.36}).sur('micro',{x:2.25,d:.36});
      // Les projecteurs peignent deux ronds de lumière sur les lattes.
      libre(z+.3,99,v=>{for(const [X,e] of [[9.05,'#ff9ad8'],[10.15,'#9aa8ff']])P.eclaire(v,X,h+.05,z+.4,.7,e,.34*v.lampes);});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      mural('affiche2',{X:1.7,h:1.3,droite:true});mural('applique',{X:2.6,h:1.72,contour:false,ep:.1,droite:true,lueur:[0,.6,'#ffc98a',.42]});objet('plante',{X:3.4,z:DROIT+.45,droite:true});mural('disques',{X:4.6,h:1.72,droite:true,corps:.82});mural('applique',{X:6,h:1.72,contour:false,ep:.1,droite:true,lueur:[0,.6,'#ffc98a',.42]});objet('palmier',{X:8,z:DROIT+.5,droite:true});
    }});
})();
