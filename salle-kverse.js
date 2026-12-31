// K-Verse en volume : la boutique de disques et la même boutique vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-boutiques.cjs.
// Le bâtiment lilas a deux larges vitrines et la porte automatique entre deux montants pleins.
// Le long du mur, depuis la vitrine : les vinyles près de la porte, les albums, les bâtons lumineux, les cartes à collectionner, puis la caisse de Yeri.
(() => {
  'use strict';
  const Z=3.85,C=3.9,HAUT=3.636,AXE=4.51;
  const SPOTS=[[1.3,2.6,3.8,.55],[2.9,2.6,3.8,.6],[4.5,2.6,3.8,.6],[6.1,2.6,3.8,.6],[7.7,2.6,3.8,.6],[9.3,2.6,3.8,.55],[10.8,2.6,3.8,.5]],AMPOULES=[[10,3.3,2.9,.7],[10.9,2.3,1.35,.5],[6.6,3.5,1.4,.6]];
  const BLOND=[234,200,154],BOIS=[198,154,110],OR=[238,192,122],LILAS=[172,148,208];
  // Les trois meubles d'albums : leur bord gauche, et ce qui est rangé dessus, de bas en haut.
  const RAYONS=[[4.95,[[.98,'tranches1','tranches2'],[1.32,'albums1','albums2'],[1.7,'albums3','cadres']]],[6.7,[[.98,'batons1','batons2'],[1.38,'coffrets','peluches1'],[1.78,'badges','casques']]]];
  KoreaBoutique({id:'kverse',nom:'KoreaSalleKverse',dossier:'kverse',dessins:window.PlanchesKverse,vendeur:'yeri',Z,C,AXE,DROITE:8.6,
    FACADE:{loin:[.736,3.591,1.02,HAUT],porte:[3.74,5.28,0,HAUT],pres:[5.427,8.164,1.02,HAUT],mur:.14},PORTE:{haut:2.36,rail:.05,battant:.8,course:.74,coffre:[1.56,.28,.14],verre:[.05,.12,2.28]},
    jambage:[3.691,5.327],SPOTS,AMPOULES,projecteur:'projecteur',poli:.16,plan:{RAYONS},eclat:[255,206,222],
    encres:{cadre:[150,122,190],montant:[[224,208,240],[172,148,208]],seuil:[214,204,220],laiton:OR,sombre:[96,68,124],sol:[228,212,232],plafond:[244,236,246],plateau:BLOND,tranche:BOIS,fond:[214,192,232],bas:LILAS,joint:'rgba(140,108,160,.3)',fondu:'92,52,112',lueur:'#ffd6ee'},ombre:[.34,.26,.4],
    staff:[10,2.62],cibles:{counter:{X:9.4,zone:[8.9,11.2,0,1.4,1.95],signe:[10,1.83,2.62]}},
    porte2:{nom:'ecoute',z:[-.7,.7]},panneaux:[{nom:'p2',z:[-.55,.55],h:2.4},{nom:'prive',z:[2.69,3.11],h:2.28}],
    gens:[['client-profil',5.6,.9],['client-dos',7.6,-.6]],
    meubles({bloc,objet,mural,etagere,rayonnage,pend,DROIT}){
      // La vitrine : la borne d'écoute, les ballons et la plante.
      objet('plante',{X:.55,z:3.4});objet('ballons',{X:.75,z:2.5});objet('borne',{X:1.05,z:1.7,lueur:[.9,.5,'#ff9ae0',.3]});
      // Les bacs à vinyles, et les pochettes au mur.
      for(const X of [1.6,3.24])bloc('bac',{X,z:3.15,p:.66,plateau:null,tranche:BOIS});for(const X of [2.35,3.98])mural('vinyles',{X,h:1.28});
      mural('ecran',{X:3.16,h:2.5,ep:.09,lueur:[0,1.1,'#ff9ae0',.34],encre:[84,60,110]});mural('album-geant',{X:1.62,h:2.44});mural('vinyle-geant',{X:4.68,h:2.46,corps:.46});
      // Les albums, les bâtons lumineux, les coffrets et les peluches.
      for(const [X,niveaux] of RAYONS)rayonnage({X,l:1.7,p:.44,haut:2.14,pied:['bas',.58],joue:'montant',serre:.03,lueur:[0,.6,'#ffd6ee',.3],niveaux:[[.58,X<6?'albums4':'peluches2',X<6?'albums2':'coffrets'],...niveaux]});
      mural('mot',{X:5.8,h:2.42,ep:.05,lueur:[0,.8,'#ffd6ee',.24]});mural('poster1',{X:7.35,h:2.44,l:1.2});mural('guirlande',{X:5.8,h:3,contour:false,ep:.1});
      mural('baton-geant',{X:8.62,h:1.96,contour:false,ep:.14,lueur:[.3,.7,'#ffb0ea',.4]});objet('tabouret',{X:8.6,z:3.2});
      // L'îlot des nouveautés, au milieu.
      bloc('ilot',{X:5.3,z:1.62,p:.8}).sur('coffrets',{x:.45,d:.5}).sur('albums1',{x:1.24,d:.52}).sur('presentoir',{x:.85,d:.2});
      // La caisse de Yeri, sous le néon.
      bloc('comptoir',{X:8.9,z:1.95,p:.6}).sur('ecran-caisse',{x:.42,d:.34}).sur('lampe',{x:2,d:.32,lueur:[.32,.6,'#ffd9b0',.5]});
      mural('neon',{X:10,h:2.42,ep:.09,contour:false,lueur:[0,1.2,'#ff7be0',.42]});etagere({X:9,l:2.1,h:1.94,p:.28,choses:[['badges',9.5],['peluches1',10.5]]});
      for(const [n,X,l] of [['touffe',8.16,.38],['lierre',11.05,.66]])pend(n,{X,z:3.79,haut:3.5,l});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      for(const [X,g,d,e,f] of [[1.7,'albums2','cadres','coffrets','albums3'],[3.5,'peluches2','albums1','tranches2','casques']])rayonnage({X,l:1.7,p:.44,haut:2.14,pied:['bas',.58],joue:'montant',serre:.03,droite:true,lueur:[0,.6,'#ffd6ee',.3],niveaux:[[.58,g,d],[.98,e,f],[1.36,d,g],[1.74,f,e]]});
      mural('cartes',{X:6.2,h:.8,droite:true});mural('poster2',{X:7.9,h:1.5,droite:true});mural('poster1',{X:2.6,h:2.44,l:1.2,droite:true});mural('vinyles',{X:4.4,h:2.44,l:1.3,droite:true});objet('plante',{X:9.2,z:DROIT+.5,droite:true});objet('fleurs',{X:.9,z:DROIT+.6,droite:true});
    }});
})();
