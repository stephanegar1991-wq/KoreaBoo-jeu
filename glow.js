// Glow Beauty vu de l'intérieur : une vraie pièce en volume (pieces-volume.js), celle du bâtiment de pierre crème que l'on voit dans la grande rue.
// On regarde la boutique de côté. La façade sur la rue est le mur de gauche : même porte automatique, mêmes vitrines, mêmes mesures que dans grande-rue.js. glow-rue.js montre la même boutique depuis la rue.
// X : la distance depuis la façade. z : la profondeur ; z=0 est l'axe de la porte. Dans la rue, u compte depuis le bord gauche de la façade : z = 3,445 − u.
// Le bâtiment fait 6,93 m sur 12 m : la boutique fait 11,4 m de long et tient dedans. Au bout, un petit ascenseur monte au salon d'ongles de l'étage.
// Le long du mur, depuis la vitrine : les trois arches des parfums, la coiffeuse où Jun maquille Hana, les soins, puis la caisse. Les trois bijoux de cheveux et les trois rouges posés devant le miroir sont ceux que Hana essaie (ateliers.js).
(() => {
  'use strict';
  const L=11.4,Z=3.2,C=3.25,AXE=3.445;
  // Les ouvertures de la façade, en mètres dans la rue : [gauche, droite, bas, haut]. mur : le creux des vitrines dans relief-grande-rue.cjs.
  const FACADE={porte:[2.76,4.13,0,2.70],loin:[.50,2.72,.30,2.70],pres:[4.17,6.42,.30,2.70],mur:.14};
  // [X, z, hauteur, force] : la même liste sert au dessin du soir (Tests/decors-glow.cjs), aux personnes et aux reflets du sol. GLOBES : les boules de verre rosé. SPOTS : ceux du plafond. AMPOULES : celles du miroir.
  const GLOBES=[[2.42,2.3,2.3,.95],[3.3,2.3,2.3,.95],[4.18,2.3,2.3,.95],[7.02,1.75,2.4,.8],[8.65,1.72,2.36,.75],[11,1.72,2.36,.75]];
  const SPOTS=[[.75,1.1,3.2,.5],[.75,1.9,3.2,.5],[.75,2.7,3.2,.5],[5.25,2.3,3.2,.55],[6.35,2.3,3.2,.55],[7.75,2.3,3.2,.55],[8.65,2.3,3.2,.55]];
  const AMPOULES=[[5.8,2.95,1.5,.9]];
  const LAMPES=[...GLOBES,...SPOTS,...AMPOULES];
  const PORTE={haut:2.36,rail:.05,battant:.76,course:.66,coffre:[1.49,.28,.14],verre:[.05,.14,2.3]};
  // Où est chaque meuble : [X0, X1, z0, z1] ou [X, z]. arches : le bord gauche et la largeur de chaque arche, depuis le bord du meuble. miroir : [X0, X1, bas, haut, z].
  const PLAN={L,Z,C,AXE,FACADE,PORTE,LAMPES,GLOBES,SPOTS,AMPOULES,estrade:[.24,1.24,.76,3.12],vedettes:[['geant-fleurs',.72,2.68,.8,0],['geant-parfum',.76,1.95,.48,.35],['geant-pinceau',.52,1.5,.23,0],['geant-rouge',.95,1.34,.23,0],['boule',.72,.99,.34,.7]],
    magnolia:[1.6,2.88],niches:[1.95,4.65,2.86,3.2],arches:[[.08,.78],[.96,.78],[1.84,.78]],bas:2.78,gueridon:[4.82,2.2],coiffeuse:[5,6.6,2.62,3.12],miroir:[5.15,6.45,.79,1.89,3.13],tabouret:[5.86,2.2],desserte:[6.96,2.75],
    soins:[7.3,9.1,2.86,3.2],ilot:[8.2,1.72],comptoir:[9.3,11,1.45,2.05],ascenseur:[-.25,1.15],
    // Le côté que l'on ne voit pas dans la pièce : la rue et le miroir le montrent. fond : le mur.
    encore:{fond:-3.275,rayon:[1.75,4.45],banquette:[5.2,6.33],cadres:[5.32,5.77,6.22]}};
  // Ce qui est rangé sur chaque étagère. PARFUMS : par arche, de bas en haut. SOINS : par tablette, [hauteur, gauche, droite].
  const PARFUMS=[['p1','p5','p9'],[null,'p6','p2'],['p4','p8','p12']],SOINS=[[.96,'rouges','palettes'],[1.3,'lotions','sauge'],[1.64,'serums','cremes'],[1.98,'lavande','tubes']],NIVEAUX=[.96,1.38,1.8];
  Object.assign(PLAN,{PARFUMS,SOINS,NIVEAUX});

  const {min,max,abs}=Math,borne=(v,a=0,b=1)=>min(b,max(a,v));
  const SALLE=['murs','porte','meubles','parfums','soins','objets','deco'],RUE=['rue','rue-soir'],DESSINS=[...[...SALLE,'sol','plafond'].flatMap(n=>[n,n+'-soir']),...RUE];
  // La rue vue par les vitres est la même que celle du Sakura Café et de Seoul Style.
  const planches={...window.GlowPlanches?.boites,rue:window.CafePlanches?.boites.rue};
  const P=KoreaPiece({large:L,fond:Z,plafond:C,dossier:'assets/rooms/glow/',planches,noms:DESSINS,ailleurs:Object.fromEntries(RUE.map(n=>[n,'assets/rooms/cafe/'+n]))});
  const {METRE,OEIL,k,pied,vu,monde,pose,pan,trace,plat,face,ombre,socle,barre,eclaire,teinte,boite,rond,reflet,suspension,encastre,lueurAuSol,etendue,fondDe,piedDe,fuite,taille,large}=P;
  const resources=()=>DESSINS.map(P.image),pret=()=>DESSINS.every(n=>P.images[n]?.naturalWidth);
  const LAITON=[222,176,104],BRONZE=[126,88,60],PIERRE=[230,216,196],MARBRE=[238,210,204],PLATEAU=[248,238,228],CREME=[240,226,208],VELOURS=[214,146,152],OMBRE=[132,88,86],NICHE=[240,206,190];
  const box=(atlas,nom)=>planches[atlas]?.[nom]||[0,0,1,1],haute=(atlas,nom,l)=>{const b=box(atlas,nom);return l*b[3]/b[2];};
  const sur=(v,atlas,nom,X,h,z,l,o)=>pose(v,atlas,nom,X-l/2,h,z,l,o);

  // --- La devanture ----------------------------------------------------------------------------------------
  const D=KoreaDevanture(P,{id:'music',AXE,FACADE,PORTE,rue:19.869,encres:{cadre:BRONZE,montant:[[226,190,142],[156,112,78]],seuil:[226,212,196],laiton:LAITON},colle:{nom:'pinceau',h:1.04,t:.36,marge:.08}}),{zDe}=D;
  const VITRES=[[zDe(2.68),zDe(.54),.35,2.65],[zDe(6.38),zDe(4.21),.35,2.65]];
  function facade(v,seuil){
    if(v.eye*(1-k(Z))<v.gauche)return;
    const {dehors,embrasure,vitre,coulissante}=D,LOIN=Z,PRES=-3.6,bande=(h,t,z0,z1,encre,f)=>trace(v,[[0,h,z0],[0,h+t,z0],[0,h+t,z1],[0,h,z1]],teinte(v,encre,f));
    dehors(v);for(const o of [FACADE.loin,FACADE.porte,FACADE.pres])embrasure(v,o);
    vitre(v,FACADE.loin,33);vitre(v,FACADE.pres,49);
    seuil?.();
    // Autour des vitres : le linteau de marbre et sa corniche, les cadres de bronze, et le muret de pierre sous les vitrines.
    pan(v,'murs','linteau',[0,0],2.93,PRES,LOIN,C-2.93,{ombre:.05});bande(2.7,.235,PRES,LOIN,MARBRE,.9);bande(2.9,.02,PRES,LOIN,LAITON,.95);bande(2.66,.06,PRES,LOIN,BRONZE,1.05);bande(2.7,.014,PRES,LOIN,LAITON,1);
    for(const [z0,z1] of [[zDe(2.76),LOIN],[PRES,zDe(4.13)]]){bande(0,.3,z0,z1,PIERRE,.9);bande(.02,.015,z0,z1,LAITON,.8);bande(.28,.05,z0,z1,BRONZE,1);bande(.325,.012,z0,z1,LAITON,1.05);}
    bande(0,2.7,zDe(.5),LOIN,MARBRE,.84);bande(.3,2.4,zDe(.55),zDe(.48),BRONZE,1);bande(0,2.7,PRES,zDe(6.42),MARBRE,.84);
    for(const u of [2.72,4.13]){bande(0,2.7,zDe(u+.045),zDe(u),BRONZE,1.02);bande(0,2.7,zDe(u+.012),zDe(u),LAITON,1);}
    coulissante(v);
  }

  // --- Le sol, les murs, le plafond ----------------------------------------------------------------------------
  function fondEtSol(v){
    const {c}=v,[a0,a1]=PLAN.ascenseur;
    etendue(v,'sol',piedDe(Z)-6,4);
    // Le mur du fond se devine dans le marbre poli.
    c.save();c.beginPath();c.rect(v.gauche,piedDe(Z),v.droite-v.gauche,900);c.clip();for(const n of [0,1])reflet(v,'murs','mur'+n,n*5.7,Z,5.7,C,.15);c.restore();
    for(const n of [0,1])pose(v,'murs','mur'+n,n*5.7,0,Z,5.705,{t:C});
    etendue(v,'plafond',0,4,C);
    // Le mur du bout, plein : la porte du personnel, et l'ascenseur qui monte au salon d'ongles.
    pan(v,'murs','bout',[L,L],0,Z-5.4,Z-3.58,C,{face:-1,part:[.5,1],ombre:.04});pan(v,'murs','bout',[L,L],0,Z-3.6,Z,C,{face:-1,part:[1,0],ombre:.04});
    pan(v,'murs','ascenseur',[L-.02,L-.02],0,a0,a1,2.4,{face:-1,part:[1,0],ombre:.03});eclaire(v,L-.05,2.27,(a0+a1)/2,.16,'#ffd9a0',.5);
    pan(v,'meubles','etage',[L-.03,L-.03],2.46,a0+.15,a1-.15,.33,{face:-1,part:[1,0],ombre:.04,net:false});
    pan(v,'meubles','prive',[L-.05,L-.05],1.55,2.06,2.44,.115,{face:-1,part:[1,0],ombre:0,net:false});
    for(const [X,z] of SPOTS)encastre(v,X,z);
    socle(v,0,L,Z,.3,.36);
  }

  // --- Les meubles ---------------------------------------------------------------------------------------
  // Un meuble : [sa profondeur, ce qui le dessine]. Les personnes se glissent entre eux selon leur propre profondeur.
  const MEUBLES=[],met=(z,f)=>MEUBLES.push([z,f]);
  const tablette=(v,X,l,h,z,choses,p,t)=>P.tablette(v,'objets',{X,l,h,z,p,t,flanc:CREME,dessus:PLATEAU,dessous:OMBRE,filet:LAITON},choses);
  // Le meuble bas, commun aux parfums et aux soins : sa face, son côté et son plateau de marbre. part : la portion de la face, un panneau tous les 90 cm.
  function bas(v,a,b,part){
    const z=PLAN.bas,l=b-a;socle(v,a,l,z,.42,.42);reflet(v,'meubles','bas',a,z,l,.92,.16,{part});
    boite(v,{X:a,l,h:0,t:.92,z,p:Z-z,devant:['meubles','bas'],cote:['meubles','cote-bas'],part});
    boite(v,{X:a-.02,l:l+.04,h:.92,t:.04,z:z-.03,p:Z-z+.03,flanc:CREME,dessus:PLATEAU,filet:LAITON});
  }

  // La vitrine : une estrade de pierre et les créations du mois, en géant, tournées vers la rue.
  met(3.05,v=>{const [a,b,z0,z1]=PLAN.estrade;socle(v,a,b-a,z0,.4,.4);reflet(v,'meubles','estrade-bout',a,z0,b-a,.3,.14);boite(v,{X:a,l:b-a,h:0,t:.3,z:z0,p:z1-z0,devant:['meubles','estrade-bout'],cote:['meubles','estrade'],dessus:PIERRE,filet:LAITON});});
  for(const [nom,X,z,l,h] of PLAN.vedettes)met(z,v=>{
    ombre(v,X,z,.24,.3,.3);if(h){const s=h>.5?'socle-haut':'socle-bas',w=h>.5?.4:.5;sur(v,'meubles',s,X,.3,z,w,{t:h});rond(v,X,.3+h,z,w*.49,{e:.012,encre:PIERRE,clair:PLATEAU,bord:LAITON,droit:true});}
    sur(v,'objets',nom,X,.3+h,z,l);eclaire(v,X,.6+h,z,.5,'#ffe6cc',.12*v.lampes);if(nom==='boule')eclaire(v,X,.3+h+l*.5,z,.4,'#ffd9a8',.6*v.lampes);
  });
  met(PLAN.magnolia[1],v=>{const [X,z]=PLAN.magnolia,l=2.05*box('deco','magnolia')[2]/box('deco','magnolia')[3];ombre(v,X,z,.3,.36);reflet(v,'deco','magnolia',X-l/2,z,l,2.05,.12);sur(v,'deco','magnolia',X,0,z,l);});

  // Le mur des parfums : trois arches de laiton, éclairées du dedans, sur un long meuble bas.
  met(PLAN.bas+.02,v=>{
    const [a,b,z0,z1]=PLAN.niches,l=b-a;bas(v,a,b);
    for(const [i,[g,w]] of PLAN.arches.entries()){
      const X=a+g,fond=v.c.createLinearGradient(0,pied(2.6,z1),0,pied(.96,z1));fond.addColorStop(0,teinte(v,NICHE,.82));fond.addColorStop(.3,teinte(v,NICHE,1.05));fond.addColorStop(1,teinte(v,NICHE,.98));face(v,X-.04,.96,w+.08,1.66,z1-.02,fond);
      for(const [x,s] of [[X,1],[X+w,-1]])if((v.eye-monde(x))*s>0)trace(v,[[x,.96,z0],[x,.96,z1],[x,2.6,z1],[x,2.6,z0]],teinte(v,NICHE,.78));
      eclaire(v,X+w/2,2.05,z1-.03,.62,'#ffd9a8',.2+.5*v.lampes);eclaire(v,X+w/2,1.2,z1-.03,.62,'#ffd9a8',.12+.36*v.lampes);
      for(const [n,h] of NIVEAUX.entries()){
        if(n)boite(v,{X,l:w,h,t:.018,z:z0+.02,p:.29,flanc:LAITON,dessus:[250,230,214],dessous:OMBRE});
        const nom=PARFUMS[i][n],y=h+(n?.018:0);
        if(nom)sur(v,'parfums',nom,X+w/2,y,z0+.14,w-.07);
        // Au milieu, sur leur plateau de laiton : les trois grands flacons de la maison.
        else{boite(v,{X:X+.05,l:w-.1,h:y,t:.03,z:z0+.02,p:.26,flanc:LAITON,dessus:PLATEAU});for(const [f,x,t] of [['flacon-prune',.17,.27],['flacon-rond',.41,.29],['flacon-haut',.63,.33]])sur(v,'parfums',f,X+x,y+.03,z0+.14,t*box('parfums',f)[2]/box('parfums',f)[3]);}
      }
    }
    boite(v,{X:a,l,h:.96,t:1.7,z:z0,p:z1-z0,devant:['meubles','arches'],cote:['meubles','joue']});
    pose(v,'deco','jasmin-touffe',a-.12,1.86,z0-.03,.62);
  });
  // Un guéridon et ses orchidées, entre les parfums et la coiffeuse.
  met(PLAN.gueridon[1],v=>{const [X,z]=PLAN.gueridon;ombre(v,X,z,.3,.4);reflet(v,'meubles','gueridon',X-.26,z,.52,.93,.14);sur(v,'meubles','gueridon',X,0,z,.52,{t:.93});rond(v,X,.93,z,.265,{e:.014,encre:CREME,clair:PLATEAU,bord:LAITON,droit:true});sur(v,'deco','orchidee',X,.93,z,.5);});

  // La coiffeuse de Jun. Ce que l'on voit dans son miroir est la boutique elle-même : chaque chose est aussi loin derrière le verre qu'elle est devant.
  const DESSUS=[['brosse',5.12,.09],['accessoires',5.44,.44],['rouges-levres',5.82,.15],['palette',6.08,.27],['pot-pinceaux',6.32,.12],['vaporisateur',6.45,.062]],zD=2.86;
  met(3.12,v=>{
    const [a,b,h0,h1,z]=PLAN.miroir,E=PLAN.encore;if(P.loin(v,vu(a,z,v.eye),vu(b,z,v.eye)))return;
    P.glace(v,{X0:a,X1:b,h0,h1,z,trou:c=>{const g=vu(a+.075,z,v.eye),y=pied(h1-.075,z);c.roundRect(g,y,vu(b-.075,z,v.eye)-g,pied(h0+.05,z)-y,7);},decor:derriere=>{
      // Le côté de la boutique où l'on se tient : le marbre, le mur, les rayons de soins, la banquette et ses trois dessins. Les mêmes que dans glow-rue.js.
      const {c}=v,f=derriere(E.fond),d=derriere(E.fond+.34),sol=c.createLinearGradient(0,pied(0,f),0,pied(0,z));sol.addColorStop(0,teinte(v,MARBRE,.9));sol.addColorStop(1,teinte(v,MARBRE));plat(v,-3,L+6,0,z,f,sol);
      for(const n of [0,1])pose(v,'murs','mur'+n,n*5.7,0,f,5.705,{t:C});
      const [r0,r1]=E.rayon;pose(v,'meubles','bas',r0,0,d,r1-r0,{t:.92});face(v,r0,.92,r1-r0,1.5,f-.02,teinte(v,NICHE));
      for(const [h,...noms] of [[.96,'vernis','pinceaux','poudriers'],[1.32,'teints','cremes','lotions'],[1.68,'p3','p7','p11']]){face(v,r0,h-.03,r1-r0,.03,d,teinte(v,LAITON));for(const [i,n] of noms.entries())pose(v,n[0]==='p'&&+n[1]?'parfums':'soins',n,r0+.06+i*.9,h,d,.78);}
      const [s0,s1]=E.banquette;pose(v,'meubles','banquette',s0,0,derriere(E.fond+.5),s1-s0,{t:.43});for(const [i,X] of E.cadres.entries())pose(v,'deco','cadre'+(i+1),X-.19,1.32,f-.02,.38);
      for(const [X,q,,g] of GLOBES)if(q<2)eclaire(v,X,2.42,derriere(q),.5,'#ffe0b0',g*.4*v.lampes);
      for(const [nom,X,l] of DESSUS)sur(v,'objets',nom,X,.775,derriere(zD),l);
    }});
    boite(v,{X:a,l:b-a,h:h0,t:h1-h0,z,p:.05,devant:['meubles','miroir'],flanc:LAITON});
    for(const [X,h] of [[a+.05,1.4],[b-.05,1.4],[(a+b)/2,h1-.05]])eclaire(v,X,h,z-.03,.55,'#fff0d8',.16+.4*v.lampes);
    boite(v,{X:5.35,l:.9,h:2.05,t:.236,z:3.16,p:.03,devant:['meubles','maquillage'],flanc:BRONZE});eclaire(v,5.8,2.18,3.14,.7,'#ffdcae',.26*v.lampes);
  });
  met(PLAN.coiffeuse[2]+.03,v=>{
    const [a,b,z0,z1]=PLAN.coiffeuse,l=b-a;ombre(v,(a+b)/2,(z0+z1)/2,.8,.4);socle(v,a,l,z0,.35,.3);reflet(v,'meubles','coiffeuse',a,z0,l,.74,.14);
    boite(v,{X:a,l,h:0,t:.74,z:z0,p:z1-z0,devant:['meubles','coiffeuse'],cote:['meubles','cote-coiffeuse']});boite(v,{X:a-.03,l:l+.06,h:.74,t:.035,z:z0-.03,p:z1-z0+.05,flanc:CREME,dessus:PLATEAU,filet:LAITON});
    for(const [nom,X,w] of DESSUS)sur(v,'objets',nom,X,.775,zD,w);eclaire(v,5.8,.9,zD,.8,'#fff0d8',.14*v.lampes);
  });
  met(PLAN.tabouret[1],v=>{const [X,z]=PLAN.tabouret;ombre(v,X,z,.3,.38);reflet(v,'meubles','tabouret',X-.22,z,.44,.48,.14);sur(v,'meubles','tabouret',X,0,z,.44,{t:.48});rond(v,X,.48,z,.215,{e:.012,encre:VELOURS,clair:[238,178,180],bord:[192,120,128],droit:true});});
  met(PLAN.desserte[1],v=>{const [X,z]=PLAN.desserte;ombre(v,X,z,.3,.36);reflet(v,'meubles','desserte',X-.24,z,.48,.9,.12);sur(v,'meubles','desserte',X,0,z,.48);});

  // Les soins : quatre tablettes éclairées, entre des montants de laiton.
  met(PLAN.bas+.01,v=>{
    const [a,b,z0,z1]=PLAN.soins,l=b-a,m=(a+b)/2,haut=2.36,fer=teinte(v,LAITON);bas(v,a,b,[0,2/3]);
    const fond=v.c.createLinearGradient(0,pied(haut,z1),0,pied(.96,z1));fond.addColorStop(0,teinte(v,NICHE,1.06));fond.addColorStop(1,teinte(v,NICHE,.94));face(v,a,.96,l,haut-.96,z1-.02,fond);
    for(const [x,s] of [[a,1],[b,-1]])if((v.eye-monde(x))*s>0)trace(v,[[x,.96,z0],[x,.96,z1],[x,haut,z1],[x,haut,z0]],teinte(v,NICHE,.8));
    for(const [h,...noms] of SOINS){
      eclaire(v,m-.45,h+.24,z1-.03,.5,'#ffe0b8',.1+.34*v.lampes);eclaire(v,m+.45,h+.24,z1-.03,.5,'#ffe0b8',.1+.34*v.lampes);
      if(h>1)boite(v,{X:a,l,h:h-.02,t:.02,z:z0,p:z1-z0,flanc:LAITON,dessus:[252,236,222],dessous:OMBRE});for(const [i,nom] of noms.entries())sur(v,'soins',nom,m+(i-.5)*.89,h,z0+.13,.8);
    }
    boite(v,{X:a-.03,l:l+.06,h:haut,t:.07,z:z0-.03,p:z1-z0+.03,flanc:CREME,dessus:PLATEAU,dessous:OMBRE});barre(v,[[a-.03,haut+.01,z0-.03],[b+.03,haut+.01,z0-.03]],fer,.018);
    for(const X of [a+.015,m,b-.015])barre(v,[[X,.96,z0],[X,haut,z0]],fer,.026);
    // Le côté du meuble, puis le jasmin qui retombe.
    for(const [x,s] of [[a,-1],[b,1]])if((v.eye-monde(x))*s>0)pan(v,'meubles','joue',[x,x],.96,z0,z1,haut-.96,{face:s<0?-1:1,part:s<0?[1,0]:[0,1],ombre:.1});
    const w=1.66;pose(v,'deco','jasmin',m-w/2,2.5-haute('deco','jasmin',w)+.08,z0-.05,w);
  });
  // L'îlot rond : les hortensias, les échantillons à sentir et un miroir de table.
  met(PLAN.ilot[1],v=>{
    const [X,z]=PLAN.ilot;ombre(v,X,z,.6,.42);reflet(v,'meubles','ilot',X-.52,z,1.04,.86,.16);sur(v,'meubles','ilot',X,0,z,1.04,{t:.86});rond(v,X,.86,z,.525,{e:.02,encre:PLATEAU,clair:[255,250,244],bord:LAITON,droit:true});
    sur(v,'objets','hortensias',X+.06,.86,z+.2,.46);sur(v,'objets','miroir-rond',X-.32,.86,z+.1,.2);sur(v,'parfums','flacon-rond',X+.34,.86,z,.17);sur(v,'objets','echantillons',X-.06,.86,z-.24,.4);
  });

  // La caisse de Jun. Derrière elle : l'enseigne et deux tablettes. Rien de haut sur le comptoir devant son visage.
  met(3,v=>{
    const [a,b]=PLAN.comptoir;eclaire(v,(a+b)/2,2.66,3.17,1.25,'#ffd6a2',.34*v.lampes);boite(v,{X:9.76,l:1.1,h:2.48,t:.289,z:3.12,p:.05,devant:['meubles','enseigne'],flanc:BRONZE});
    tablette(v,a,b-a,1.98,2.88,[['cadeaux',9.55,.34],['cerisier',10.72,.5],['sacs',10.2,.4]]);tablette(v,a,b-a,1.52,2.88,[['savons',9.42,.17],['sacs',10.42,.38],['cadeaux',10.8,.3]]);
  });
  met(PLAN.comptoir[2]+.04,v=>{
    const [a,b,z0,z1]=PLAN.comptoir,l=b-a;socle(v,a,l,z0,.5,.5);reflet(v,'meubles','comptoir',a,z0,l,1.05,.2);
    boite(v,{X:a,l,h:0,t:1.03,z:z0,p:z1-z0,devant:['meubles','comptoir'],cote:['meubles','cote']});boite(v,{X:a-.03,l:l+.06,h:1.03,t:.045,z:z0-.05,p:z1-z0+.09,flanc:CREME,dessus:PLATEAU,filet:LAITON});
    sur(v,'objets','bonbons',9.5,1.075,z0+.3,.15);sur(v,'objets','ecran',10.5,1.075,z0+.34,.36);sur(v,'objets','lampe',10.84,1.075,z0+.26,.27);eclaire(v,10.84,1.36,z0+.24,.55,'#ffcf92',.5*v.lampes);
  });
  for(const [X,z,h] of GLOBES)met(z,v=>suspension(v,'deco','globe',{X,h,z,l:.34,rayon:.95,balance:.005}));
  MEUBLES.sort((a,b)=>b[0]-a[0]);

  // --- Où l'on marche --------------------------------------------------------------------------------------
  // Une grande allée devant les meubles. Près de la porte, l'estrade de la vitrine la resserre.
  const DEVANT=1.1,PRES=-.95,loinA=X=>X<1.56?.56:DEVANT;
  const libre=(X,z)=>z>=PRES-.001&&X>=.3&&X<=11&&z<=loinA(X)+.001,move=P.marche(libre,PRES,()=>DEVANT);
  // Un client passe la porte : le capteur le voit, comme il voit Hana.
  function tick(dt,x,foot,calme){
    if(dt<=0)return;const X=x/METRE,z=fondDe(foot);
    D.coulisse(dt,X<1.3&&abs(z)<1||!calme&&(window.KoreaInterieurs?.clients||[]).some(c=>c.x>-1.09*METRE&&c.x<1.3*METRE),.2*METRE,calme);
  }
  const reset=entre=>D.remet(entre);reset(false);
  const lumiere=P.eclairage(LAMPES);

  // --- Toute la boutique, du plus loin au plus proche ----------------------------------------------------------
  // gens : ceux que le jeu dessine lui-même, [profondeur, dessin]. dehors : ceux qui sont encore derrière la porte. doubles : ceux que le miroir peut montrer, [X, z, dessin]. seul : la boutique sans personne.
  function peint(c,{time,camera,view,gens=[],dehors=[],doubles=[],seul=false}){
    if(!pret())return null;
    const v=P.regard(c,time,camera,view),suite=[...MEUBLES],ici=(z,f)=>{let i=0;while(i<suite.length&&suite[i][0]>=z)i++;suite.splice(i,0,[z,f]);};v.doubles=seul?[]:doubles;
    fondEtSol(v);facade(v,!seul&&dehors.length?()=>{for(const [,f] of dehors)f(v);}:null);D.soleil(v,VITRES);
    for(const [X,z,h,f] of GLOBES)lueurAuSol(v,X,h,z,'#ffd2a0',f*(.2+.3*v.h.ombre));
    if(!seul)for(const [z,f] of gens)ici(z,f);
    for(const [,f] of suite)f(v);
    // Le fond de la boutique est loin des vitrines : le jour y arrive moins.
    if(v.jour>.05){const g=c.createLinearGradient(monde(3),0,monde(L),0);g.addColorStop(0,'rgba(84,44,54,0)');g.addColorStop(1,`rgba(84,44,54,${(.12*v.jour).toFixed(3)})`);c.fillStyle=g;c.fillRect(v.gauche-4,-4,view+16,1100);}
    P.atmosphere(v);
    return v;
  }

  // --- Ce que l'on peut faire ------------------------------------------------------------------------------------
  const STAFF=[9.9,2.42],CIBLES={
    exit:{X:.62},npc:{X:9.26,signe:[STAFF[0],1.83,STAFF[1]]},counter:{X:9.26,zone:[9.3,11,0,1.45,1.45],signe:[STAFF[0],1.83,STAFF[1]]},
    coiffeuse:{X:5.1,zone:[5,6.6,0,2.3,2.62],signe:[5.8,2.46,3.1]},parfums:{X:2.5,zone:[1.95,4.65,0,2.66,2.78],signe:[3.74,2.86,2.86]}};
  const {cible,zone,repere}=P.reperes(CIBLES,[zDe(FACADE.porte[1]),zDe(FACADE.porte[0]),2.7]);
  const ecart=(t,x,foot)=>abs(x-cible(t))+(t.type==='exit'?0:abs(fondDe(foot)-.7)*METRE*.1);

  window.KoreaGlow=window.KoreaPieces.music={id:'music',PLAN,LAMPES,FACADE,MEUBLES,CIBLES,P,large,resources,pret,bornes:view=>P.bornes(view,zDe(FACADE.porte[1])),fondDe,piedDe,fuite,taille,TAILLE:P.TAILLE*METRE,
    haut:()=>piedDe(DEVANT),voie:x=>piedDe(loinA(x/METRE)),bas:piedDe(PRES),sortie:CIBLES.exit.X*METRE,porteX:-1.06*METRE,entree:[1.5,0],staff:{x:STAFF[0]*METRE,X:STAFF[0],z:STAFF[1],foot:piedDe(STAFF[1])},
    porte:D.porte,course:D.course,coulisse:D.coulisse,libre,move,contourne:()=>0,tick,reset,staffAttention:()=>null,lumiere,peint,cible,zone,repere,atteint:()=>true,ecart};
})();
