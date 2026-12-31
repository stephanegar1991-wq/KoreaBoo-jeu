// Paw Prints en volume : l'animalerie et la même animalerie vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// La devanture vert de gris a une grande vitrine et une porte à petits carreaux, d'un seul vantail, qui glisse derrière le mur de droite.
// Le long du mur, depuis la vitrine : les coussins du chat, deux étagères, l'arbre à chat, les aquariums, puis le comptoir de Jiho.
(() => {
  'use strict';
  const {sin,cos,floor}=Math;
  const Z=4.6,C=3.1,HAUT=2.59,AXE=5.29;
  const GLOBES=[[2.6,2.9,2.73,.9],[5,2.9,2.73,.9],[9.45,2.5,2.73,.95]],SPOTS=[[.9,3.5,3.06,.45],[3.8,3.5,3.06,.45],[6.2,3.5,3.06,.5],[7.9,3.3,3.06,.5],[10.9,3,3.06,.5]],AMPOULES=[[7.55,3.9,1.2,.45]];
  const BLOND=[222,184,132],BOIS=[196,152,102],MENTHE=[170,206,184],LAITON=[222,184,112];
  // L'eau des deux aquariums : [gauche, droite, bas, haut] en mètres, et leurs poissons : [vitesse, place, hauteur, taille, couleur].
  const BACS=[[6.97,8.16,1.29,1.66],[6.97,8.16,.63,.94]],POISSONS=[[.05,.1,.62,.05,'#ff9a4d'],[.038,.45,.4,.06,'#ffd25e'],[.06,.75,.74,.042,'#ff7d8a'],[.044,.3,.25,.05,'#7fc6ff'],[.052,.9,.52,.046,'#ffb0d0']];
  // Un poisson nage d'un bord à l'autre et se retourne avant la vitre. trace(x, y) : où tombe un point du bac à l'image.
  function nage(c,t,calme,bac,n,place,e,deLoin=false){
    for(const [i,[v,p,h,r,encre]] of POISSONS.entries()){
      if(i%2!==n%2&&i>2)continue;const u=((calme?0:t)*v+p+n*.37)%1,s=u<.5?1:-1,x=.08+.84*(s>0?2*u:2-2*u),y=h+.05*sin((calme?0:t)*.9+i*2),[X,Y]=place(bac[0]+(bac[1]-bac[0])*x,bac[2]+(bac[3]-bac[2])*y),R=r*e,q=.3*sin((calme?0:t)*9+i);
      if(deLoin){c.fillStyle=encre;c.beginPath();c.ellipse(X,Y,R,R*.5,0,0,7);c.moveTo(X-s*R*.8,Y);c.lineTo(X-s*R*1.6,Y-R*.5);c.lineTo(X-s*R*1.6,Y+R*.5);c.fill();continue;}
      c.save();c.translate(X,Y);c.scale(s,1);c.fillStyle=encre;c.beginPath();c.ellipse(0,0,R,R*.5,0,0,7);c.fill();c.beginPath();c.moveTo(-R*.8,0);c.lineTo(-R*1.6,-R*(.5+q));c.lineTo(-R*1.45,0);c.lineTo(-R*1.6,R*(.5-q));c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(R*.1,-R*.18,R*.5,R*.12,0,0,7);c.fill();c.fillStyle='#2a2436';c.beginPath();c.arc(R*.58,-R*.08,R*.11,0,7);c.fill();c.restore();
    }
  }
  // Deux chats dorment : un roux dans la vitrine, un gris en haut de l'arbre. Chacun garde son petit dessin, pris une seule fois dans la planche du chat de la rue.
  const pelages={};
  function dort(c,t,calme,x,y,e,robe){
    let q=pelages[robe];const b=window.HongdaeBlock?.atlas.cat[7],s=window.HongdaeBlock?.sheets.cat;if(!b)return;
    if(!q){if(!s.complete||!s.naturalWidth)return;q=pelages[robe]=document.createElement('canvas');q.width=156;q.height=Math.round(156*b[3]/b[2]);const g=q.getContext('2d');g.imageSmoothingQuality='high';if(robe==='gris')g.filter='saturate(.1) brightness(.96)';g.drawImage(s,b[0],b[1],b[2],b[3],0,0,q.width,q.height);}
    const l=.42*e,h=l*q.height/q.width*(1+.022*sin((calme?0:t)*1.74+(robe==='gris'?2:0)));c.fillStyle='rgba(40,26,30,.2)';c.beginPath();c.ellipse(x,y-.006*e,l*.46,.02*e,0,0,7);c.fill();c.drawImage(q,x-l/2,y-h,l,h);
  }
  KoreaBoutique({id:'pets',nom:'KoreaSallePaw',quartier:'calme',dossier:'paw',dessins:window.PlanchesPaw,vendeur:'jiho',Z,C,AXE,DROITE:7.08,
    FACADE:{loin:[.77,4.49,.53,HAUT],porte:[4.67,5.91,0,2.53],mur:.2},
    PORTE:{haut:2.52,rail:.05,battant:1.3,course:1.08,coffre:[1.2,.16,.12],verre:[.12,.86,2.38],seul:true},colle:{nom:'decal',h:1.66,t:.4,marge:.32},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.42,rayon:.95,balance:.006},projecteur:'projecteur',poli:.11,dalle:false,pas:.26,plan:{BACS},eclat:[255,224,178],
    encres:{cadre:[104,138,118],montant:[[182,206,188],[126,160,140]],seuil:[186,184,170],laiton:LAITON,sombre:[70,98,84],sol:[220,184,136],plafond:[236,244,236],plateau:BLOND,tranche:BOIS,fond:[226,206,170],bas:MENTHE,joint:'rgba(120,86,52,.26)',fondu:'54,78,66',lueur:'#ffecc8'},ombre:[.24,.24,.22],
    staff:[9.5,2.98],
    porte2:{nom:'p2porte',z:[-.55,.55]},panneaux:[{nom:'p2',z:[-.5,.5],h:2.3},{nom:'prive',z:[3.44,3.86],h:2.28}],
    gens:[['client-profil',3.8,1],['client-dos',6.6,-.3]],
    vivants:v=>floor(v.t*6)%360,
    meubles({bloc,objet,mural,etagere,rayonnage,pend,libre,P,DROIT}){
      // Dans la vitrine : un banc, des coussins, une plante.
      bloc('banc',{X:.36,z:3.72,p:.44,plateau:null,tranche:BOIS}).sur('coussins',{x:.7,d:.24,l:.7});objet('plante',{X:.5,z:4.36,salleSeule:true});mural('affiche1',{X:1.3,h:1.36});objet('caisse-jouets',{X:1.12,z:2.6});
      // chat(place dans l'ordre du dessin, X, z, hauteur, robe)
      const chat=(rang,loin,X,z,h,robe)=>libre(rang,loin,v=>dort(v.c,v.t,P.calme.matches,P.vu(X,z,v.eye),P.pied(h,z),P.METRE*P.k(z),robe),(v,r)=>{const {G}=r,q=r.recule(X);dort(v.c,v.t,G.calme.matches,G.vu(r.place(z),q,v.eye),G.pied(h,q),G.METRE*G.k(q),robe);});
      chat(3.715,.355,1.04,3.95,.69,'roux');chat(3.895,6.115,6.04,3.9,1.79,'gris');
      // Les laisses et les paniers, puis la nourriture.
      rayonnage({X:1.82,l:1.7,p:.42,haut:2.04,pied:['socle',.3],joue:'montant',niveaux:[[.3,'transport1','transport2'],[.84,'jouets','bols'],[1.22,'laisses','laisses']]});
      rayonnage({X:3.66,l:1.7,p:.42,haut:2.04,pied:['socle',.3],joue:'montant',niveaux:[[.3,'croquettes1','croquettes2'],[.84,'boites1','boites2'],[1.2,'shampoings','coussins'],[1.6,'boites2','jouets']]});
      for(const [n,X,l] of [['touffe',2.3,.44],['lierre',5.2,.8]])pend(n,{X,z:4.36,haut:l>.5?2.9:2.5,l});mural('nom',{X:3.6,h:2.42,ep:.05,lueur:[0,.9,'#ffecc8',.22]});
      // L'arbre à chat, puis les deux aquariums, où nagent de vrais poissons.
      objet('arbre-chat',{X:6.12,z:3.9});objet('tapis',{X:6.1,z:3.1,ombre:.14,brille:0});objet('panier-chat',{X:6.1,z:3.24});
      bloc('aquariums',{X:6.86,z:4.06,p:.52,plateau:null,tranche:MENTHE,lueur:[1.3,1,'#c8f0ff',.4]});
      libre(4.055,6.85,v=>{const e=P.METRE*P.k(4.06);for(const [n,b] of BACS.entries())nage(v.c,v.t,P.calme.matches,b,n,(X,h)=>[P.vu(X,4.06,v.eye),P.pied(h,4.06)],e);},
        (v,r)=>{const {G}=r;for(const [n,b] of BACS.entries())nage(v.c,v.t,G.calme.matches,b,n,(X,h)=>[G.vu(r.place(4.05),r.recule(X),v.eye),G.pied(h,r.recule(X))],G.METRE*G.k(r.recule(7.5)),true);});
      // Le comptoir de Jiho.
      bloc('comptoir',{X:8.45,z:2.14,p:.6}).sur('fleurs',{x:.26,d:.34,l:.38}).sur('bocaux',{x:.92,d:.2,l:.7}).sur('ecran-caisse',{x:1.8,d:.36}).sur('clochette',{x:1.44,d:.18});
      etagere({X:8.6,l:1.9,h:1.92,p:.26,choses:[['serviettes',8.98,.5],['brosses',9.5],['boites2',10.04,.72]]});mural('patte',{X:8.75,h:1.06,l:.56});mural('tableau-photos',{X:9.82,h:1.06,l:1});mural('mot',{X:9.5,h:2.5,ep:.05});
      bloc('vitrine-gateaux',{X:10.5,z:3.5,p:.5,tranche:BOIS,lueur:[.9,.7,'#ffe8be',.3]});objet('plante2',{X:10.9,z:3.72,h:1.4,l:.44});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      rayonnage({X:2,l:1.7,p:.42,haut:2.04,pied:['socle',.3],joue:'montant',droite:true,niveaux:[[.3,'croquettes2','croquettes1'],[.84,'boites2','boites1'],[1.2,'coussins','shampoings'],[1.6,'jouets','bols']]});bloc('banc',{X:4.2,z:DROIT+.44,p:.44,plateau:null,tranche:BOIS,droite:true});mural('niche',{X:4.4,h:1.6,droite:true,contour:false});mural('affiche2',{X:5.6,h:1.4,droite:true});objet('balance',{X:6.4,z:DROIT+.5,droite:true});objet('plante',{X:7.4,z:DROIT+.5,droite:true});
      mural('niche',{X:7.56,h:2.02,l:.62,contour:false,ep:.3});
    }});
})();
