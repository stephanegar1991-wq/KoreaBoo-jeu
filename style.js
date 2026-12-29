// Seoul Style vu de l'intérieur : une vraie pièce en volume (pieces-volume.js), celle du bâtiment gris que l'on voit dans la grande rue.
// On regarde la boutique de côté. La façade sur la rue est le mur de gauche : même porte automatique, mêmes vitrines, mêmes mesures que dans grande-rue.js. style-rue.js montre la même boutique depuis la rue.
// X : la distance depuis la façade. z : la profondeur ; z=0 est l'axe de la porte. Dans la rue, u compte depuis le bord gauche de la façade : z = 3,395 − u.
// Le bâtiment fait 6,86 m sur 12 m : la boutique fait 11,5 m de long et tient dedans. Le côté d'où l'on regarde n'est pas montré : c'est là qu'est l'escalier de l'étage.
// Le long du mur, depuis la vitrine : les robes, l'étagère, les trois costumes du festival, le grand miroir, les cabines, puis la caisse de Minji. Les costumes de la vitrine sont les mêmes que ceux que Hana essaie.
(() => {
  'use strict';
  const L=11.5,Z=3.2,C=3.25,AXE=3.395;
  // Les ouvertures de la façade, en mètres dans la rue : [gauche, droite, bas, haut]. mur : le creux des vitrines dans relief-grande-rue.cjs.
  const FACADE={porte:[2.70,4.09,0,2.85],loin:[.30,2.66,.17,2.85],pres:[4.13,6.51,.17,2.85],mur:.14};
  // [X, z, hauteur, force] : la même liste sert au dessin du soir (Tests/decors-style.cjs), aux personnes et aux reflets du sol. GLOBES : les suspensions de verre. SPOTS : ceux du rail, tournés vers le mur.
  const GLOBES=[[2.62,1.9,2.36,.95],[3.78,1.9,2.36,.95],[7.7,1.75,2.4,.8],[9.02,1.72,2.36,.75],[10.9,1.72,2.36,.75]];
  const SPOTS=[[.8,1.12,2.9,.5],[.8,1.88,2.9,.5],[.8,2.64,2.9,.5],[2.3,2.35,2.95,.45],[3.1,2.35,2.95,.45],[3.95,2.35,2.95,.45],[4.75,2.35,2.95,.6],[5.3,2.35,2.95,.6],[5.85,2.35,2.95,.6],[6.7,2.35,2.95,.5]];
  const LAMPES=[...GLOBES,...SPOTS];
  const PORTE={haut:2.5,rail:.05,battant:.74,course:.69,coffre:[1.45,.28,.14],verre:[.05,.14,2.44]};
  // Où est chaque meuble : [X0, X1, z0, z1] ou [X, z].
  const PLAN={L,Z,C,AXE,FACADE,PORTE,LAMPES,GLOBES,SPOTS,estrade:[.24,1.3,.76,3.12],mannequins:[['voile',.74,1.12],['couleurs',.98,1.88],['lune',.74,2.66]],cerisier:[1.58,2.95],buste:[1.98,2.25],
    robes:[2.1,3.35],etagere:[3.45,4.35,2.84,3.18],costumes:[['lune',4.75,2.96],['couleurs',5.3,2.86],['voile',5.85,2.96]],miroir:[6.25,7.11,3.1],cabines:[7.2,9,2.15,3.2],comptoir:[9.2,10.9,1.45,2.05],
    table:[2.6,3.8,1.6,2.15],pouf:[8.1,1.72]};

  const {min,max,abs,sin,PI}=Math,borne=(v,a=0,b=1)=>min(b,max(a,v));
  const SALLE=['murs','porte','meubles','vetements','costumes','objets','deco'],RUE=['rue','rue-soir'],DESSINS=[...[...SALLE,'sol','plafond'].flatMap(n=>[n,n+'-soir']),...RUE];
  // La rue vue par les vitres est la même que celle du Sakura Café, deux portes plus loin.
  const planches={...window.StylePlanches?.boites,rue:window.CafePlanches?.boites.rue};
  const P=KoreaPiece({large:L,fond:Z,plafond:C,dossier:'assets/rooms/style/',planches,noms:DESSINS,ailleurs:Object.fromEntries(RUE.map(n=>[n,'assets/rooms/cafe/'+n]))});
  const {METRE,k,pied,vu,monde,pose,pan,trace,plat,face,barre,ombre,socle,eclaire,teinte,boite,rond,reflet,suspension,lueurAuSol,etendue,fondDe,piedDe,fuite,taille,large}=P;
  const resources=()=>DESSINS.map(P.image),pret=()=>DESSINS.every(n=>P.images[n]?.naturalWidth);
  const NOYER=[122,78,54],CLAIR=[186,134,92],LAITON=[222,176,104],VELOURS=[208,134,144],ACIER=[70,72,82],PLATRE=[226,206,188],OMBRE=[74,48,40];
  const box=(atlas,nom)=>planches[atlas]?.[nom]||[0,0,1,1],haute=(atlas,nom,l)=>{const b=box(atlas,nom);return l*b[3]/b[2];};
  const sur=(v,atlas,nom,X,h,z,l,o)=>pose(v,atlas,nom,X-l/2,h,z,l,o);

  // --- La devanture ----------------------------------------------------------------------------------------
  const D=KoreaDevanture(P,{id:'fashion',AXE,FACADE,PORTE,rue:12.471,encres:{cadre:ACIER,montant:[[176,182,196],[112,116,130]],seuil:[186,180,174],laiton:LAITON},colle:{nom:'cintre',h:1.02,t:.36,marge:.07}}),{zDe}=D;
  const VITRES=[[zDe(2.62),zDe(.34),.21,2.8],[zDe(6.47),zDe(4.17),.21,2.8]];
  function facade(v,seuil){
    if(v.eye*(1-k(Z))<v.gauche)return;
    const {dehors,embrasure,vitre,coulissante}=D,LOIN=Z,PRES=-3.6,bande=(h,t,z0,z1,encre,f)=>trace(v,[[0,h,z0],[0,h+t,z0],[0,h+t,z1],[0,h,z1]],teinte(v,encre,f));
    dehors(v);for(const o of [FACADE.loin,FACADE.porte,FACADE.pres])embrasure(v,o);
    vitre(v,FACADE.loin,31);vitre(v,FACADE.pres,47);
    seuil?.();
    // Autour des vitres : le linteau de plâtre avec sa corniche, les montants et le rebord d'acier.
    pan(v,'murs','linteau',[0,0],2.85,PRES,LOIN,C-2.85,{ombre:.05});bande(2.81,.05,PRES,LOIN,ACIER,1.05);
    bande(0,.2,zDe(2.70),LOIN,ACIER,.92);bande(0,.2,PRES,zDe(4.09),ACIER,.92);bande(.19,.02,zDe(2.70),LOIN,ACIER,1.5);bande(.19,.02,PRES,zDe(4.09),ACIER,1.5);
    bande(0,2.85,zDe(.34),LOIN,PLATRE,.86);bande(0,2.85,zDe(.36),zDe(.30),ACIER,1);bande(0,2.85,PRES,zDe(6.47),PLATRE,.86);
    for(const u of [2.66,4.09]){bande(0,2.85,zDe(u+.045),zDe(u),ACIER,1.02);bande(0,2.85,zDe(u+.012),zDe(u),ACIER,1.45);}
    coulissante(v);
  }

  // --- Le sol, les murs, le plafond ----------------------------------------------------------------------------
  function fondEtSol(v){
    const {c}=v;
    etendue(v,'sol',piedDe(Z)-6,4);
    // Le mur du fond se devine dans le parquet ciré.
    c.save();c.beginPath();c.rect(v.gauche,piedDe(Z),v.droite-v.gauche,900);c.clip();for(const n of [0,1])reflet(v,'murs','mur'+n,n*5.75,Z,5.75,C,.11);c.restore();
    for(const n of [0,1])pose(v,'murs','mur'+n,n*5.75,0,Z,5.755,{t:C});
    // Le mur du bout, plein, avec la porte de la réserve.
    pan(v,'murs','bout',[L,L],0,Z-5.4,Z-3.58,C,{face:-1,part:[.5,1],ombre:.04});pan(v,'murs','bout',[L,L],0,Z-3.6,Z,C,{face:-1,part:[1,0],ombre:.04});
    pan(v,'meubles','etage',[L-.03,L-.03],1.8,.1,1.1,.3,{face:-1,part:[1,0],ombre:.04,net:false});
    pan(v,'meubles','prive',[L-.05,L-.05],1.55,2.06,2.44,.115,{face:-1,part:[1,0],ombre:0,net:false});
    etendue(v,'plafond',0,4,C);
    // Le rail des spots, le long du mur, et celui de la vitrine.
    barre(v,[[1.7,C-.03,2.35],[10.9,C-.03,2.35]],teinte(v,ACIER,.8),.05);barre(v,[[.8,C-.03,.7],[.8,C-.03,3.1]],teinte(v,ACIER,.8),.05);
    socle(v,0,L,Z,.3,.45);
  }

  // --- Les meubles ---------------------------------------------------------------------------------------
  // Un meuble : [sa profondeur, ce qui le dessine]. Les personnes se glissent entre eux selon leur propre profondeur.
  const MEUBLES=[],met=(z,f)=>MEUBLES.push([z,f]);
  // Une planche de noyer tenue au mur, et ce qui est posé dessus : [dessin, X, largeur, recul].
  const tablette=(v,X,l,h,z,choses,p=.32)=>{boite(v,{X,l,h,t:.035,z,p,flanc:NOYER,dessus:CLAIR,dessous:OMBRE,filet:h<P.OEIL?LAITON:undefined});for(const [nom,x,w,r=.14] of choses)sur(v,'objets',nom,x,h+.035,z+r,w);};
  // Un portant fixé au mur. Les vêtements sont vus par la tranche, sur deux épaisseurs : le rang glisse un peu quand on marche.
  function portant(v,nom,X,l,h,z){
    const t=haute('vetements',nom,l);pose(v,'vetements',nom,X,h-t+.05,z+.2,l,{t,miroir:true});face(v,X,h-t+.05,l,t-.12,z+.19,'#3a2430',.0);
    barre(v,[[X-.08,h,z],[X+l+.08,h,z]],teinte(v,LAITON),.032);for(const x of [X-.05,X+l+.05])barre(v,[[x,h,z],[x,h,Z]],teinte(v,LAITON,.8),.028);
    pose(v,'vetements',nom,X,h-t+.05,z,l,{t});
  }

  // La vitrine : une estrade basse et les trois costumes du festival, tournés vers la rue.
  met(3.05,v=>{const [a,b,z0,z1]=PLAN.estrade;socle(v,a,b-a,z0,.4,.4);boite(v,{X:a,l:b-a,h:0,t:.14,z:z0,p:z1-z0,devant:['meubles','estrade-bout'],cote:['meubles','estrade'],dessus:CLAIR,filet:LAITON});});
  for(const [nom,X,z] of PLAN.mannequins)met(z,v=>{const n='profil-'+nom,l=box('costumes',n)[2]/costumeK();ombre(v,X,z,l*.42,.34,.14);sur(v,'costumes',n,X,.14,z,l);eclaire(v,X-.1,1.2,z,.75,'#ffe2bc',.16*v.lampes);});
  const costumeK=()=>planches.costumes?.metre?.[0]||400;
  met(PLAN.cerisier[1],v=>{const [X,z]=PLAN.cerisier;ombre(v,X,z,.3,.36);reflet(v,'deco','cerisier',X-.62,z,1.24,2.35,.1);sur(v,'deco','cerisier',X,0,z,1.24);});
  met(PLAN.buste[1],v=>{const [X,z]=PLAN.buste;ombre(v,X,z,.24,.36);const l=1.72*box('meubles','buste')[2]/box('meubles','buste')[3];reflet(v,'meubles','buste',X-l/2,z,l,1.72,.1);sur(v,'meubles','buste',X,0,z,l);});
  // Les robes de printemps, et les sacs au-dessus.
  met(2.84,v=>{
    const [a,b]=PLAN.robes;for(const [nom,X] of [['croquis1',2.32],['croquis2',2.92]])boite(v,{X,l:.38,h:2.42,t:haute('deco',nom,.38),z:3.17,p:.03,devant:['deco',nom],flanc:LAITON});
    portant(v,'robes',a,b-a,1.66,2.78);tablette(v,a-.08,b-a+.16,1.94,2.86,[['sac-blanc',2.28,.31],['chapeau',2.68,.37],['sac-camel',3.06,.31]]);
  });
  // L'étagère de laiton : la commode en bas, puis les pulls, les chaussures et les boîtes.
  met(2.83,v=>{
    const [a,b,z0,z1]=PLAN.etagere,l=b-a,fer=teinte(v,LAITON);socle(v,a,l,z0,.42,.4);
    for(const X of [a+.02,b-.02])barre(v,[[X,0,z1],[X,2.12,z1]],teinte(v,LAITON,.7),.028);
    boite(v,{X:a,l,h:0,t:.62,z:z0,p:z1-z0,devant:['meubles','commode'],flanc:NOYER,dessus:CLAIR});
    for(const [nom,x] of [['escarpins',3.7],['ballerines',4.08]])sur(v,'objets',nom,x,.62,z0+.14,.27);
    for(const [h,choses] of [[.92,[['pulls',3.7,.38],['jeans',4.12,.38]]],[1.3,[['mocassins',3.68,.27],['sac-rose',4.1,.31]]],[1.7,[['pulls-creme',3.7,.38],['boites-chaussures',4.12,.35]]],[2.08,[['boites-chapeau',3.74,.34],['succulente',4.14,.2]]]])tablette(v,a,l,h,z0,choses,z1-z0);
    for(const X of [a+.02,b-.02])barre(v,[[X,.62,z0+.01],[X,2.12,z0+.01]],fer,.028);
  });
  // Les trois costumes du festival, sur une barre au mur, avec leur plaque.
  met(2.82,v=>{
    const h=2.04;barre(v,[[4.42,h,2.92],[6.16,h,2.92]],teinte(v,LAITON),.034);for(const x of [4.45,6.13])barre(v,[[x,h,2.92],[x,h,Z]],teinte(v,LAITON,.8),.03);
    boite(v,{X:4.85,l:.9,h:2.24,t:.236,z:3.16,p:.03,devant:['meubles','fete'],flanc:ACIER});eclaire(v,5.3,2.36,3.14,.7,'#ffdcae',.3*v.lampes);
    for(const [nom,X,z] of [...PLAN.costumes].sort((a,b)=>b[2]-a[2])){const n='cintre-'+nom,b=box('vetements',n),t=1.56,l=t*b[2]/b[3];eclaire(v,X,1.3,Z-.02,.8,'#ffdfb4',.2*v.lampes);sur(v,'vetements',n,X,h-t+.05,z,l,{t});}
    for(const [,X] of PLAN.costumes)eclaire(v,X,1.45,2.8,.62,'#fff0d8',.13*v.lampes);
  });

  // Le grand miroir. Ce que l'on y voit est la boutique elle-même : chaque chose est aussi loin derrière le verre qu'elle est devant.
  const derriere=(z,zm)=>2*zm-z;
  function arche(c,v,a,b,h0,h1,z){
    const g=vu(a,z,v.eye),d=vu(b,z,v.eye),bas=pied(h0,z),haut=pied(h1,z),r=(d-g)/2;
    c.beginPath();c.moveTo(g,bas);c.lineTo(g,haut+r);c.arc(g+r,haut+r,r,PI,0);c.lineTo(d,bas);c.closePath();
  }
  met(3.09,v=>{
    const [a,b,z]=PLAN.miroir,{c}=v;if(P.loin(v,vu(a,z,v.eye),vu(b,z,v.eye)))return;
    ombre(v,(a+b)/2,z-.03,.42,.34);
    c.save();arche(c,v,a+.05,b-.05,.09,2.03,z);c.clip();
    // Le côté de la boutique où l'on se tient : le parquet, le mur, un portant de manteaux et l'escalier de l'étage.
    // Comme vue de la rue (style-rue.js) : l'escalier part à 4,3 m de la façade, le long de ce mur.
    const fond=derriere(-3.26,z),g0=vu(a,z,v.eye),d0=vu(b,z,v.eye),bois=c.createLinearGradient(0,pied(0,fond),0,pied(0,z));bois.addColorStop(0,teinte(v,[206,150,108],.86));bois.addColorStop(1,teinte(v,[218,162,118]));plat(v,-3,L+6,0,z,fond,bois);plat(v,-3,L+6,C,z,fond,teinte(v,[240,230,218]));
    c.strokeStyle=teinte(v,[128,78,54]);c.lineWidth=1;c.globalAlpha=.6;c.beginPath();for(let q=z+.1;q<fond;q+=.26){const y=pied(0,q);c.moveTo(g0,y);c.lineTo(d0,y);}c.stroke();c.globalAlpha=1;
    for(const n of [0,1])pose(v,'murs','mur'+n,n*5.75,0,fond,5.755,{t:C});
    const E=[4.3,9.62,3.35],q=derriere(-2.36,z),pas=19,marche=(i,h=0)=>[E[0]+(E[1]-E[0])*i/pas,E[2]*i/pas+h,q],bord=[];for(let i=0;i<pas;i++){bord.push([E[0]+(E[1]-E[0])*i/pas,E[2]*(i+1)/pas,q],[E[0]+(E[1]-E[0])*(i+1)/pas,E[2]*(i+1)/pas,q]);}
    trace(v,[[E[0],0,q],...bord,[E[1],0,q]],teinte(v,PLATRE,.9));
    // Le flanc de l'escalier est lambrissé comme les murs : une plinthe de noyer et une moulure qui suit la pente.
    trace(v,[[E[0]+.1,0,q],[E[1],0,q],[E[1],.13,q],[E[0]+.2,.13,q]],teinte(v,NOYER,.92));
    for(const [g,d] of [[E[0]+1.15,E[0]+2.6],[E[0]+2.85,E[1]-.2]]){const s=X=>(X-E[0])/(E[1]-E[0])*E[2]-.34,l=[[g,.3,q],[d,.3,q],[d,s(d),q],[g,s(g),q],[g,.3,q]];barre(v,l.map(([X,h])=>[X+.012,h-.012,q]),teinte(v,PLATRE,.68),.022);barre(v,l,teinte(v,PLATRE,1.06),.02);}
    barre(v,bord,teinte(v,CLAIR),.05);for(let i=1;i<pas;i+=2)barre(v,[marche(i),marche(i,.92)],teinte(v,ACIER),.026);barre(v,[marche(0,.92),marche(pas,.92)],teinte(v,LAITON),.045);
    for(const [X,Q,,f] of GLOBES)eclaire(v,X,2.42,derriere(Q-1,z),.5,'#ffe0b0',f*.4*v.lampes);
    // Ceux qui sont devant lui, du plus loin au plus proche dans le reflet.
    for(const [X,Q,dessine] of [...v.doubles||[]].sort((m,n)=>m[1]-n[1])){
      const zv=derriere(Q,z),x=vu(X,zv,v.eye),e=k(zv)/k(Q),R=METRE*k(zv)*.7;if(x+R<vu(a,z,v.eye)||x-R>vu(b,z,v.eye))continue;
      c.save();c.translate(x,piedDe(zv));c.scale(e,e);c.translate(-vu(X,Q,v.eye),-piedDe(Q));dessine(v);c.restore();
    }
    // Le verre : un léger voile et deux éclats en biais.
    const g=vu(a,z,v.eye),d=vu(b,z,v.eye),y=pied(2.1,z),w=c.createLinearGradient(g,y,d,y+(d-g)*1.7),f=.1+.1*v.jour;for(const [at,s] of [[0,.7],[.3,.1],[.42,.9],[.5,.35],[.52,.05],[1,.25]])w.addColorStop(at,`rgba(255,250,244,${(f*s).toFixed(3)})`);c.fillStyle=w;c.fillRect(g,y-20,d-g,pied(0,z)-y+30);
    c.restore();
    pose(v,'meubles','miroir',a,0,z,b-a,{t:2.15});
  });

  // Les cabines : la première est ouverte, une robe attend au crochet. Le rideau de la seconde est fermé.
  met(2.14,v=>{
    const [a,b,z0,z1]=PLAN.cabines,m=(a+b)/2,{c}=v;socle(v,a,b-a,z0,.45,.45);reflet(v,'meubles','cabines',a,z0,b-a,2.35,.1);
    // Le dedans : ses cloisons, son sol dans l'ombre, sa petite lampe.
    for(const [x0,x1] of [[a+.05,m-.02],[m+.02,b-.05]]){
      face(v,x0,0,x1-x0,2.3,z1-.02,'#3c2230',.36);for(const [X,s] of [[x0,1],[x1,-1]])if((v.eye-monde(X))*s>0)trace(v,[[X,0,z0],[X,0,z1],[X,2.3,z1],[X,2.3,z0]],teinte(v,NOYER,.72));
      plat(v,x0,x1-x0,2.3,z0,z1,teinte(v,OMBRE,.9));
    }
    const o=(a+m)/2;sur(v,'vetements','robe-fleurs',o+.12,.72,z1-.12,.47);barre(v,[[o-.02,1.83,z1-.1],[o+.26,1.83,z1-.1]],teinte(v,LAITON),.02);eclaire(v,o,2.1,z1-.3,.9,'#ffdcaa',.34*v.lampes);
    // Les rideaux et leur tringle. L'air de la boutique fait à peine bouger celui qui est fermé.
    const zr=z0+.06,souffle=P.calme.matches?0:.004*sin(v.t*.9);barre(v,[[a+.06,2.12,zr],[b-.06,2.12,zr]],teinte(v,LAITON),.028);
    pose(v,'meubles','rideau-ouvert',a+.08,.06,zr,.27,{t:2.04});pose(v,'meubles','rideau',m+.04-souffle,.06,zr,.83+2*souffle,{t:2.04});
    boite(v,{X:a,l:b-a,h:0,t:2.35,z:z0,p:z1-z0,devant:['meubles','cabines'],cote:['meubles','flanc'],ombreCote:.1});
    pose(v,'deco','lierre1',a+.12,2.2,z0-.02,.62);pose(v,'deco','lierre2',b-.52,1.92,z0-.02,.34);
  });
  // Un pouf de velours pour attendre.
  met(PLAN.pouf[1],v=>{const [X,z]=PLAN.pouf;ombre(v,X,z,.42,.4);reflet(v,'meubles','pouf',X-.36,z,.72,.43,.12);sur(v,'meubles','pouf',X,0,z,.72,{t:.44});rond(v,X,.44,z,.355,{e:.012,encre:VELOURS,clair:[232,166,172],bord:[186,110,122],droit:true});});

  // La table de présentation, au milieu : des piles de mailles, des foulards et des bijoux.
  met(PLAN.table[2]+.02,v=>{
    const [a,b,z0,z1]=PLAN.table,l=b-a;ombre(v,(a+b)/2,(z0+z1)/2,.62,.4);socle(v,a,l,z0,.3,.35);reflet(v,'meubles','table',a,z0,l,.74,.12);
    pose(v,'meubles','table',a,0,z1,l,{t:.74});plat(v,a+.04,l-.08,.36,z0,z1,teinte(v,NOYER,1.05));sur(v,'objets','boites-chaussures',a+.4,.37,z0+.3,.33);sur(v,'objets','panier',b-.36,.37,z0+.3,.34);
    pose(v,'meubles','table',a,0,z0,l,{t:.74});boite(v,{X:a-.03,l:l+.06,h:.74,t:.04,z:z0-.03,p:z1-z0+.06,flanc:NOYER,dessus:CLAIR,filet:LAITON});
    sur(v,'objets','foulards',a+.2,.78,z1-.12,.36);sur(v,'objets','pulls',a+.58,.78,z1-.18,.38);sur(v,'objets','bijoux',b-.18,.78,z1-.14,.24);
    sur(v,'objets','pulls-creme',a+.3,.78,z0+.12,.38);sur(v,'objets','lunettes',b-.3,.78,z0+.14,.4);sur(v,'meubles','chevalet',a+.7,.78,z0+.1,.17);
  });

  // La caisse de Minji. Derrière elle : l'enseigne et deux tablettes. Rien de haut sur le comptoir devant son visage.
  met(3.0,v=>{
    const [a,b]=PLAN.comptoir;eclaire(v,(a+b)/2,2.66,3.17,1.25,'#ffd6a2',.34*v.lampes);boite(v,{X:9.7,l:1.1,h:2.48,t:.289,z:3.12,p:.05,devant:['meubles','enseigne'],flanc:ACIER});
    tablette(v,a,b-a,1.98,2.88,[['boites-chapeau',9.46,.32],['sac-seau',9.86,.23],['sac-noir',10.24,.31],['hortensias',10.66,.44]]);
    tablette(v,a,b-a,1.52,2.88,[['sac-rose',9.36,.3],['sac-camel',10.34,.3],['sac-blanc',10.7,.3]]);
  });
  met(PLAN.comptoir[2]+.04,v=>{
    const [a,b,z0,z1]=PLAN.comptoir,l=b-a;socle(v,a,l,z0,.5,.55);reflet(v,'meubles','comptoir',a,z0,l,1.05,.18);
    boite(v,{X:a,l,h:0,t:1.03,z:z0,p:z1-z0,devant:['meubles','comptoir'],cote:['meubles','cote']});boite(v,{X:a-.03,l:l+.06,h:1.03,t:.045,z:z0-.05,p:z1-z0+.09,flanc:[158,108,72],dessus:CLAIR,filet:LAITON});
    sur(v,'deco','soie',a+.19,1.075,z0+.3,.32);sur(v,'objets','caisse',10.42,1.075,z0+.34,.38);sur(v,'objets','lampe',10.76,1.075,z0+.26,.32);eclaire(v,10.76,1.36,z0+.24,.55,'#ffcf92',.5*v.lampes);
  });
  for(const [X,z,h] of GLOBES)met(z,v=>suspension(v,'deco','globe',{X,h,z,l:.36,rayon:.95,balance:.005}));
  for(const [X,z,h] of SPOTS)met(z+.001,v=>{sur(v,'deco','spot',X,h,z,.14);eclaire(v,X,h+.01,z,.2,'#fff0d2',.7*v.lampes);});
  MEUBLES.sort((a,b)=>b[0]-a[0]);

  // --- Où l'on marche --------------------------------------------------------------------------------------
  // Une grande allée devant les meubles. Près de la porte, l'estrade de la vitrine la resserre.
  const DEVANT=1.1,PRES=-.95,loinA=X=>X<1.62?.56:DEVANT;
  const libre=(X,z)=>z>=PRES-.001&&X>=.3&&X<=11.1&&z<=loinA(X)+.001,move=P.marche(libre,PRES,()=>DEVANT);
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
    for(const [X,z,h,f] of GLOBES)lueurAuSol(v,X,h,z,'#ffd2a0',f*(.16+.28*v.h.ombre));
    if(!seul)for(const [z,f] of gens)ici(z,f);
    for(const [,f] of suite)f(v);
    // Le fond de la boutique est loin des vitrines : le jour y arrive moins.
    if(v.jour>.05){const g=c.createLinearGradient(monde(3),0,monde(L),0);g.addColorStop(0,'rgba(70,40,48,0)');g.addColorStop(1,`rgba(70,40,48,${(.13*v.jour).toFixed(3)})`);c.fillStyle=g;c.fillRect(v.gauche-4,-4,view+16,1100);}
    P.atmosphere(v);
    return v;
  }

  // --- Ce que l'on peut faire ------------------------------------------------------------------------------------
  const STAFF=[9.78,2.42],CIBLES={
    exit:{X:.62},npc:{X:9.16,signe:[STAFF[0],1.83,STAFF[1]]},counter:{X:9.16,zone:[9.2,10.9,0,1.45,1.45],signe:[STAFF[0],1.83,STAFF[1]]},
    rack:{X:5.3,zone:[4.42,6.16,.4,2.12,2.9],signe:[5.3,2.62,2.9]},mirror:{X:6.92,zone:[6.22,7.14,0,2.2,3.1],signe:[6.68,2.36,3.05]},cabine:{X:7.7,zone:[7.18,9.02,0,2.4,2.15],signe:[8.1,2.52,2.15]}};
  const {cible,zone,repere}=P.reperes(CIBLES,[zDe(FACADE.porte[1]),zDe(FACADE.porte[0]),2.85]);
  const ecart=(t,x,foot)=>abs(x-cible(t))+(t.type==='exit'?0:abs(fondDe(foot)-.7)*METRE*.1);

  window.KoreaStyle=window.KoreaPieces.fashion={id:'fashion',PLAN,LAMPES,FACADE,MEUBLES,CIBLES,P,large,resources,pret,bornes:view=>P.bornes(view,zDe(FACADE.porte[1])),fondDe,piedDe,fuite,taille,TAILLE:P.TAILLE*METRE,
    haut:()=>piedDe(DEVANT),voie:x=>piedDe(loinA(x/METRE)),bas:piedDe(PRES),sortie:CIBLES.exit.X*METRE,porteX:-1.06*METRE,entree:[1.5,0],staff:{x:STAFF[0]*METRE,X:STAFF[0],z:STAFF[1],foot:piedDe(STAFF[1])},
    porte:D.porte,course:D.course,coulisse:D.coulisse,libre,move,contourne:()=>0,tick,reset,staffAttention:()=>null,lumiere,peint,cible,zone,repere,atteint:()=>true,ecart};
})();
