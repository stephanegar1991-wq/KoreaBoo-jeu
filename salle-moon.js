// Moon After Dark en volume : le club et le même club vu de la rue, bâtis par boutique-volume.js. Les dessins viennent de Tests/planches-boutiques.cjs.
// Le bâtiment de cuivre patiné n'a pas de vitrine : seulement une large porte de bronze et de verre, automatique, au milieu. La salle ne vit que de ses lampes, même à midi.
// Le long du mur, depuis l'entrée : le vestiaire, le bar de Minho, la banquette sous la lune, la piste, puis la scène du DJ et son mur lumineux. Les gens et ce que montre ce mur sont dans club.js.
(() => {
  'use strict';
  const Z=3.5,C=3.9,HAUT=2.6,AXE=3.736,L=11.4;
  const GLOBES=[[2.2,2.35,2.42,.8],[4.05,2.35,2.42,.8],[4.72,2.7,2.3,.6],[6.88,2.7,2.3,.6],[8,1.95,2.72,.3,'boule']],SPOTS=[[1,1.9,3.8,.4],[5.8,2.5,3.8,.35],[7.1,2.1,3.8,.6],[8.9,2.1,3.8,.6],[10.1,2.6,3.8,.6]],AMPOULES=[[3.1,3.2,1.7,.7],[5.8,3.3,2,.8],[10.1,3.2,2,.7]];
  const BRONZE=[206,156,86],PRUNE=[84,48,86],NOIR=[34,24,40];
  // La scène du DJ : [bord gauche, bord droit, profondeur, hauteur]. ECRAN : le mur lumineux, [bord gauche, bord droit, bas, haut, profondeur].
  const SCENE=[9.05,11.35,2.15,.34],ECRAN=[9.1,11.3,1.36,3.06,3.44];
  KoreaBoutique({id:'club',nom:'KoreaSalleMoon',dossier:'moon',dessins:window.PlanchesMoon,vendeur:'minho',nuit:true,sombre:true,L,Z,C,AXE,DROITE:7.2,
    FACADE:{porte:[2.827,4.645,0,HAUT],mur:.14},PORTE:{haut:2.3,rail:.05,battant:.96,course:.88,coffre:[1.87,.28,.14],verre:[.06,.14,2.22]},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.27,rayon:.95,balance:.006,encre:'#ffbd6b'},projecteur:'projecteur',poli:.24,plan:{SCENE,ECRAN},eclat:[255,170,196],
    encres:{cadre:[142,102,58],montant:[[206,158,96],[120,84,54]],seuil:[96,76,84],laiton:BRONZE,sombre:NOIR,sol:[58,48,64],plafond:[52,34,60],plateau:[72,52,66],tranche:NOIR,fond:[70,42,64],joint:'rgba(206,160,96,.16)',fondu:'20,8,34',lueur:'#ffb878'},ombre:[.2,.14,.26],
    staff:[3.1,2.98],cibles:{npc:{X:3.1,signe:[3.1,1.83,2.98]}},
    porte2:{nom:'loges',z:[-.55,.55]},panneaux:[{nom:'p2',z:[-.45,.45],h:2.4},{nom:'prive',z:[2.34,2.76],h:2.36}],
    gens:[['client-dos',7.4,.5],['client-profil',5,.8]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,met,rue,P,teinte,DROIT}){
      // L'entrée : la plante, le vestiaire et le cordon de velours.
      objet('plante',{X:.42,z:2.5});objet('vestiaire',{X:.98,z:3.2,l:1.2});objet('cordon',{X:.98,z:2.5,l:1.1});mural('affiche1',{X:.98,h:1.92,l:.62});
      // Le bar de Minho, ses bouteilles allumées, trois tabourets.
      mural('pilier',{X:1.62,h:.14,ep:.1});mural('pilier',{X:4.58,h:.14,ep:.1});
      rayonnage({X:1.85,l:2.5,p:.34,haut:2.62,fond:[96,58,40],serre:.04,lueur:[.04,.6,'#ffb25e',.5],niveaux:[[.92,'verres','bouteilles3'],[1.36,'bouteilles1','bouteilles2'],[1.8,'bouteilles3','bouteilles1'],[2.22,'bouteilles2','verres']]});
      mural('nom',{X:3.1,h:2.84,l:1.5,ep:.05,lueur:[0,.8,'#ffcf9a',.24]});
      bloc('bar',{X:1.8,z:2.2,p:.6,lueur:[1,1,'#ffb25e',.2]}).sur('shaker',{x:.42,d:.36}).sur('cocktails',{x:2.02,d:.26}).sur('bijou',{x:2.42,d:.3,lueur:[.12,.4,'#ff9ab8',.5]});
      for(const X of [3.1,3.85])objet('tabouret',{X,z:1.86,rond:[.17,[116,34,52],[156,54,72]]});
      // La banquette sous la lune.
      mural('lune',{X:5.8,h:1.06,ep:.09,contour:'arche',lueur:[0,1.5,'#ffcf7a',.34]});for(const X of [4.32+.6,6.7])mural('applique',{X,h:1.6,contour:false,ep:.1,lueur:[.1,.6,'#ffbd6b',.45]});
      bloc('banquette',{X:4.75,z:2.52,p:.9,plateau:null,tranche:[104,30,46],profil:true});
      objet('table',{X:5.83,z:1.84,rond:[.35,[150,104,58],[196,146,86]]});objet('bijou',{X:5.7,z:1.86,h:.505,lueur:[.12,.4,'#ff9ab8',.5],devant:.001});objet('cocktails',{X:6,z:1.8,h:.505,l:.34,devant:.002});
      // Derrière la piste, le mur est capitonné.
      mural('pilier',{X:7.22,h:.14,ep:.1});mural('garde',{X:8.13,h:.12,l:1.62,t:1.12,ep:.12,part:[0,.6]});mural('affiche2',{X:8.1,h:1.62,l:.8});bloc('enceinte',{X:8.5,z:2.96,p:.44,plateau:null,tranche:NOIR});
      // La scène du DJ, son mur lumineux, sa cabine et ses platines.
      const [a,b,z,h]=SCENE,[e0,e1,f0,f1,ze]=ECRAN,k=bloc('estrade',{X:a,l:b-a,z,p:Z-z,plateau:[46,34,52],ep:.02,deb:.01,lueur:[.1,1.2,'#4fe3da',.24]});
      mural('mur-led',{X:(e0+e1)/2,h:f0-.02,l:e1-e0,t:f1-f0,ep:Z-ze});
      met(ze-.004,v=>window.KoreaClub?.ecran(v.c,P.vu(e0+.07,ze-.004,v.eye),P.pied(f1-.07,ze-.004),(e1-e0-.14)*P.k(ze)*P.METRE,(f1-f0-.16)*P.k(ze)*P.METRE,P.calme.matches?6:v.t));
      rue(e1,(v,r)=>{const {G}=r,p=r.place(ze-.01),q0=r.recule(e0+.08),q1=r.recule(e1-.08),g=v.c.createLinearGradient(0,G.pied(f0,q0),0,G.pied(f1,q0));for(const [at,encre] of [[0,'#4fd6cc'],[.5,'#7f6ff0'],[1,'#d85fc0']])g.addColorStop(at,encre);G.trace(v,[[p,f0+.08,q0],[p,f0+.08,q1],[p,f1-.08,q1],[p,f1-.08,q0]],g);G.eclaire(v,p,(f0+f1)/2,(q0+q1)/2,1.6,'#b06cff',.4);});
      bloc('cabine',{X:9.3,z:2.42,p:.6,h:h+.02,plateau:[52,40,58],lueur:[.5,.9,'#8f7dff',.2]}).sur('platines',{x:.9,d:.3,lueur:[.06,.6,'#4fe3da',.3]});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      bloc('garde',{X:1.4,z:DROIT+.3,p:.3,droite:true,plateau:null,tranche:NOIR});bloc('banquette',{X:4.6,z:DROIT+.9,p:.9,plateau:null,tranche:[104,30,46],profil:true,droite:true});for(const X of [1.2,4.3,7])mural('pilier',{X,h:.14,ep:.1,droite:true});mural('affiche1',{X:2.7,h:1.5,droite:true});mural('applique',{X:5.6,h:1.7,contour:false,ep:.1,droite:true,lueur:[.1,.6,'#ffbd6b',.45]});objet('cerisier',{X:3.2,z:DROIT+.18,h:1.13,droite:true});bloc('enceinte',{X:8.4,z:DROIT+.5,p:.44,plateau:null,tranche:NOIR,droite:true});mural('rideau',{X:9.6,h:.05,ep:.12,droite:true});mural('rideau',{X:10.4,h:.05,ep:.12,droite:true});
    },
    // La lumière de la piste, les faisceaux et les taches de la boule à facettes, par-dessus la salle.
    finEnPlus(v,{P}){window.KoreaClub?.lumieres(v,P,{piste:[7.95,1.9],L,Z,C});},
    extra:{gens(v,place,{P}){window.KoreaClub?.personnes(v,P,place,KoreaPieces.club.lumiere,h=>h==='dj'?SCENE[3]+.02:0);}}
    });
})();
