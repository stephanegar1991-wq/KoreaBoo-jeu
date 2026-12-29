// Le Sakura Café vu de l'intérieur : une vraie pièce en volume (pieces-volume.js), celle du bâtiment que l'on voit dans la grande rue.
// On regarde la salle de côté. La façade sur la rue est le mur de gauche : même porte, mêmes vitrines, mêmes mesures que dans grande-rue.js.
// La porte est automatique : deux battants de verre glissent le long de la façade, côté salle (PORTE). cafe-rue.js montre la même porte et la même salle depuis la rue.
// X : la distance depuis la façade. z : la profondeur ; z=0 est l'axe de la porte. Dans la rue, u compte depuis le bord gauche de la façade : z = 3,69 − u.
// Le bâtiment fait 7,35 m sur 12 m : la salle fait 11,5 m de long et tient dedans. Le côté d'où l'on regarde n'est pas montré : c'est là que sont l'escalier et les toilettes.
// Toute la salle est décrite ici : les meubles (MEUBLES), les lampes (LAMPES), où l'on marche (libre), où l'on s'assoit (seats), le client de passage (ROUTE).
(() => {
  'use strict';
  // Le temps qu'il fait : la salle et la rue vue par ses vitres lisent l'horloge du jeu (HongdaeWeather). Voir dehors, soleil et atmosphere dans pieces-volume.js.
  const L=11.5,Z=3.44,C=3.5,AXE=3.69,zDe=u=>AXE-u;
  // Les ouvertures de la façade, en mètres dans la rue : [gauche, droite, bas, haut]. mur : son épaisseur, celle d'une devanture en bois, la même que le creux des vitrines dans relief-grande-rue.cjs.
  const FACADE={porte:[3.08,4.30,0,2.87],loin:[.46,2.96,1.21,2.99],pres:[4.41,6.95,.78,2.99],mur:.14};
  // [X, z, hauteur, force] : la même liste sert au dessin du soir (Tests/decors-cafe.cjs), aux personnes et aux reflets du sol.
  const LAMPES=[[.95,2.3,2.22,.8],[1.95,2.35,2.2,1],[3.5,2.2,2.2,1],[4.85,2.35,2.2,1],[6.4,2.5,2.2,.9],[8.15,1.65,2.34,.75],[9.05,1.65,2.34,.75],[9.95,1.65,2.34,.75]];
  const APPLIQUES=[[2.72,1.62],[4.18,1.62],[7.2,1.62]];
  // La porte automatique. haut : le bas du coffre qui cache le moteur. rail : sa distance au mur. battant : la largeur d'un battant. course : de combien il glisse. coffre : [demi-longueur, hauteur, épaisseur].
  const PORTE={haut:2.58,rail:.05,battant:.64,course:.6,coffre:[1.28,.28,.14]};
  const PLAN={L,Z,C,AXE,FACADE,PORTE,LAMPES,APPLIQUES,comptoir:[7.6,10.5,1.3,1.95],banquette:[1.2,4.95],portillon:[10.55,11.42,1.5],tablette:[1.28,3.1],tabourets:[2.55,1.6],table:[1.95,2.4],salon:[6.42,2.5]};
  const key='koreaboo-sakura-training';
  let training=false;try{training=localStorage.getItem(key)==='yes'}catch{}
  const authorize=()=>{training=true;try{localStorage.setItem(key,'yes')}catch{}},hasAccess=()=>training;

  const {min,max,abs,sign,floor,round,exp,sqrt,hypot,PI}=Math,borne=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=borne(v);return v*v*(3-2*v);},mix=(a,b,t)=>a+(b-a)*t;
  const SALLE=['murs','facade','porte','sieges','bar','objets','deco','rue'],DESSINS=[...SALLE,'sol','plafond'].flatMap(n=>[n,n+'-soir']),planches={...window.CafePlanches?.boites};
  const P=KoreaPiece({large:L,fond:Z,plafond:C,dossier:'assets/rooms/cafe/',planches,noms:DESSINS});
  const {METRE,HORIZON,k,pied,vu,monde,pose,pan,trace,plat,face,barre,ombre,socle,eclaire,teinte,boite,rond,reflet,miroite,battant,suspension,lueurAuSol,etendue,fondDe,piedDe,fuite,taille,large}=P;

  // --- Les images ---------------------------------------------------------------------------------------
  const dessin=nom=>Object.assign(new Image(),{chemin:'assets/rooms/'+nom+'.webp'});
  const seated=dessin('sakura-couple-v2'),student=dessin('sakura-student'),visitor=dessin('sakura-visitor'),visitorIdle=dessin('sakura-visitor-idle'),gens=[seated,student,visitor,visitorIdle];
  function resources(){for(const i of gens)if(!i.src)i.src=i.chemin;return [...gens,...DESSINS.map(P.image)];}
  const pret=()=>DESSINS.every(n=>P.images[n]?.naturalWidth);

  // --- Dehors, à travers les vitres ----------------------------------------------------------------------
  // La vraie rue vue de la salle : le trottoir, la chaussée, les cerisiers et les immeubles d'en face, chacun à sa distance. Un peu flous, derrière le verre.
  const EN_FACE=[['ville-2','d-retrait',14],['ville-1','g-brique',15.5],['ville-2','d-mince',19],['ville-1','g-villa',11],['ville-2','d-hotel',18],['ville-1','g-dessin',13.5],['ville-2','d-art',10.6],['ville-1','g-rond',18.5],['ville-2','d-barre',16.5]];
  const CIEL={jour:[[142,196,236],[226,239,244]],or:[[186,150,190],[255,205,160]],soir:[[30,32,72],[92,74,122]]};
  const LAMPADAIRES=[[-3.5,34],[-12.2,31],[-3.5,24],[-12.2,21],[-3.5,14],[-3.5,6.5]];
  let toileRue=null;
  const ouverture=(v,[u0,u1,b,h],X=0)=>[[X,b,zDe(u1)],[X,h,zDe(u1)],[X,h,zDe(u0)],[X,b,zDe(u0)]].map(([x,y,z])=>[vu(x,z,v.eye),pied(y,z)]);
  const chemin=(c,points)=>{points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();};
  function dehors(v){
    const trous=[FACADE.loin,FACADE.porte,FACADE.pres].map(o=>ouverture(v,o)),vus=trous.filter(p=>max(...p.map(q=>q[0]))>v.gauche);if(!vus.length)return;
    const g=max(v.gauche,min(...vus.flat().map(q=>q[0])))-2,d=max(...vus.flat().map(q=>q[0]))+2,y=0,H=1000,s=.5,w=Math.ceil((d-g)*s),h=Math.ceil(H*s);if(w<2)return;
    const q=(toileRue??=document.createElement('canvas').getContext('2d'));if(q.canvas.width<w||q.canvas.height<h){q.canvas.width=max(q.canvas.width,w);q.canvas.height=max(q.canvas.height,h);}
    q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,w+2,h+2);q.setTransform(s,0,0,s,-g*s,-y*s);q.imageSmoothingQuality='medium';
    const l=v.l,hd={ombre:1-v.jour,or:l.gold,gris:l.over},r={...v,c:q,h:hd,gauche:g,droite:d,garde:true,planche:n=>P.moment(n,hd),lueur:P.allumage(l)};
    const [a,b]=[0,1].map(i=>CIEL.jour[i].map((c,j)=>round(mix(mix(mix(c,CIEL.or[i][j],l.gold),CIEL.soir[i][j],hd.ombre),150-60*hd.ombre,.45*l.over*(1-hd.ombre))))),ciel=q.createLinearGradient(0,0,0,390);
    ciel.addColorStop(0,`rgb(${a})`);ciel.addColorStop(1,`rgb(${b})`);q.fillStyle=ciel;q.fillRect(g,0,d-g,H);
    const pierre=P.ton(r,[196,190,186]),route=P.ton(r,[104,106,116]);
    plat(r,-16,16,0,-2,70,pierre);plat(r,-11,6.4,0,-2,70,route);plat(r,-4.72,.16,0,-2,70,P.ton(r,[150,148,150]));plat(r,-7.9,.14,0,-2,70,P.ton(r,[222,186,110]),.7);
    // Mouillé, le sol fonce comme dans la rue, et renvoie le ciel au loin.
    if(l.damp>.02){const eau=q.createLinearGradient(0,pied(0,60),0,pied(0,2));eau.addColorStop(0,P.encre(P.ciel(l),.42*l.damp));eau.addColorStop(1,P.encre(P.ciel(l),.06*l.damp));plat(r,-16,32,0,-2,70,`rgba(20,32,64,${(.42*l.damp).toFixed(3)})`);plat(r,-16,32,0,-2,70,eau);}
    let z=2;const rangee=[];for(const [,nom,t] of EN_FACE){const [,,w,h]=planches.rue[nom],lz=t*w/h;rangee.push([nom,t,z,z+lz]);z+=lz+.5;}
    for(const [nom,t,z0,z1] of rangee.reverse())pan(r,'rue',nom,[-15.4,-15.4],0,z0,z1,t,{ombre:.06});
    for(const [i,[X,q2,t]] of [[-12.6,40,6.4],[-12.6,27,6],[-3.9,30,5.4],[-12.6,17,6.2],[-3.9,20,5.6],[-3.9,11.5,5.4]].entries()){const l=t*1.1;pose(r,'rue','cerisier'+i%2,X-l/2,0,q2,l,{t});}
    if(r.lueur>.02)for(const [X,q2] of LAMPADAIRES){barre(r,[[X,0,q2],[X,4.3,q2]],P.ton(r,[60,48,72]),.09);eclaire(r,X,4.3,q2,1.7,'#ffd2a0',.8*r.lueur);}
    // Les mêmes voiles que dans la rue (streetLight dans weather.js) : la nuit bleue, le soleil doré, le sol mouillé plus sombre.
    const couvre=(mode,encre,a,haut=0)=>{if(a<.006)return;q.globalCompositeOperation=mode;q.globalAlpha=a;q.fillStyle=encre;q.fillRect(g,haut,d-g,H);};
    couvre('multiply','#252a62',l.night*.5+l.over*.085);couvre('soft-light',l.day>.5&&l.gold<.5?'#fff2dc':'#ffb765',l.direct*(.16+.3*l.gold));
    q.globalCompositeOperation='source-over';q.globalAlpha=1;
    if(l.damp>.02){
      // Chaque réverbère s'étire sur la chaussée mouillée en une longue traînée.
      q.globalCompositeOperation='screen';for(const [X,q2] of LAMPADAIRES){const x=vu(X,q2,v.eye),y=pied(0,q2),e=k(q2)*METRE;q.globalAlpha=min(1,.75*l.damp*r.lueur);q.drawImage(P.perle('#ffd2a0'),x-.35*e,y-.3*e,.7*e,4.6*e);}
      q.globalCompositeOperation='source-over';q.globalAlpha=1;
    }
    // La pluie tombe dehors, penchée par le vent ; par beau temps, quelques pétales passent.
    if(!P.calme.matches){
      if(l.wet>.02){q.strokeStyle='rgba(206,224,248,.5)';q.lineWidth=1.6;q.beginPath();const n=round(90*l.wet),pente=.07+.3*l.wind;for(let i=0;i<n;i++){const u=(i*.618034)%1,a=g+(d-g)*((u+v.t*.03*(1+i%3))%1),b=((v.t*(1.5+i%4*.2)+i*.377)%1)*1100-80,t=26+i%5*9;q.moveTo(a,b);q.lineTo(a-t*pente,b+t);}q.stroke();}
      else for(let i=0;i<9;i++){const p=(v.t*(.05+.012*(i%4))*(1+l.wind)+i*.37)%1,a=d-(d-g)*((i*.618+p*(.4+l.wind))%1),b=p*900;q.globalAlpha=.75*Math.sin(p*PI);q.fillStyle=P.ton(r,i%2?[255,196,222]:[255,232,242]);q.beginPath();q.ellipse(a,b,5+i%3,2.6,v.t*1.4+i,0,7);q.fill();}
      q.globalAlpha=1;
    }
    if(l.flash>.002){q.globalAlpha=.55*l.flash;q.fillStyle='#d6e6ff';q.fillRect(g,0,d-g,H);q.globalAlpha=1;}
    const {c}=v;c.save();c.beginPath();for(const p of vus)chemin(c,p);c.clip();c.drawImage(q.canvas,0,0,w,h,g,y,w/s,h/s);c.restore();
  }
  // Le verre : un voile clair le jour, un peu de la salle qui s'y reflète le soir, les gouttes quand il pleut.
  function vitre(v,o,graine,X=-.07){
    const p=ouverture(v,o,X),{c,l}=v;if(max(...p.map(q=>q[0]))<v.gauche)return;
    c.save();c.beginPath();chemin(c,p);c.clip();const [A,B,,D]=p,w=D[0]-A[0],h=A[1]-B[1],t=p[2],g=c.createLinearGradient(A[0],B[1],D[0],A[1]);
    g.addColorStop(0,`rgba(255,250,240,${(.16*v.jour+.03).toFixed(3)})`);g.addColorStop(.42,'rgba(255,250,240,0)');g.addColorStop(.55,`rgba(255,214,170,${(.05+.10*v.h.ombre).toFixed(3)})`);g.addColorStop(1,'rgba(255,240,224,0)');c.fillStyle=g;c.fillRect(A[0],min(B[1],t[1]),w,h+80);
    if(l.wet>.01&&window.HongdaeWeather?.windowRain&&w>8){c.transform(w/140,(t[1]-B[1])/140,0,(h+D[1]-t[1])/2/170,B[0],B[1]);HongdaeWeather.windowRain(c,140,170,v.t,l,graine,.4);}
    c.restore();
  }

  // --- Les murs ------------------------------------------------------------------------------------------
  const BOIS=[126,66,48],SOMBRE=[74,44,42],MIEL=[196,140,92],LAITON=[222,164,100],CUIR=[132,50,66],VELOURS=[196,112,124];
  // L'épaisseur du mur dans une ouverture : le montant du fond, l'appui et le dessous du linteau.
  function embrasure(v,[u0,u1,b,h]){
    const e=FACADE.mur,z0=zDe(u1),z1=zDe(u0);if(vu(0,z1,v.eye)<v.gauche)return;
    // Le montant prend la lumière du dehors : clair au bord de la rue, sombre au bord de la salle.
    const c=v.c.createLinearGradient(vu(-e,z1,v.eye),0,vu(0,z1,v.eye),0);c.addColorStop(0,teinte(v,[214,150,112],1.02));c.addColorStop(.16,teinte(v,[176,108,80]));c.addColorStop(1,teinte(v,BOIS,.9));face(v,-e,b,e,h-b,z1,c);plat(v,-e,e,b,z0,z1,b?teinte(v,BOIS,1.12):teinte(v,[222,206,184]));if(h>P.OEIL)plat(v,-e,e,h,z0,z1,teinte(v,BOIS,.6));
  }
  const MUR_U=[5.3,.25],enPart=z=>(MUR_U[0]-(AXE-z))/(MUR_U[0]-MUR_U[1]);
  const mur=(v,z0,z1)=>pan(v,'facade','dedans',[0,0],0,z0,z1,C,{part:[enPart(z0),enPart(z1)],ombre:.03});
  // seuil : ceux qui sont encore dehors ou dans l'épaisseur du mur. On les voit par la porte, derrière les battants.
  function facade(v,seuil){
    if(v.eye*(1-k(Z))<v.gauche)return;
    dehors(v);
    for(const o of [FACADE.loin,FACADE.porte,FACADE.pres])embrasure(v,o);
    vitre(v,FACADE.loin,31);vitre(v,FACADE.pres,47);
    seuil?.();
    mur(v,zDe(MUR_U[0]),Z);
    coulissante(v);
  }
  function fondEtSol(v){
    const {c}=v;
    etendue(v,'sol',piedDe(Z)-6,4);
    // Le mur du fond se devine dans le parquet ciré.
    c.save();c.beginPath();c.rect(v.gauche,piedDe(Z),v.droite-v.gauche,900);c.clip();
    for(const [nom,X,l] of MURS)reflet(v,'murs',nom,X,Z,l,C,.13);c.restore();
    for(const [nom,X,l] of MURS)pose(v,'murs',nom,X,0,Z,l,{t:C});
    // Le mur du bout, plein, avec la porte de la réserve. Tout près de nous, sa partie nue continue.
    pan(v,'facade','bout',[L,L],0,zDe(3.9),Z,C,{face:-1,part:[.985,0],ombre:.05});
    pan(v,'facade','bout',[L,L],0,zDe(5.3),zDe(3.9),C,{face:-1,part:[.6,.985],ombre:.05});
    pan(v,'bar','etage',[L-.03,L-.03],1.86,.22,1.22,.42,{face:-1,part:[1,0],ombre:.04,net:false});
    pan(v,'bar','prive',[L-.05,L-.05],1.28,2.33,2.76,.13,{face:-1,part:[1,0],ombre:0,net:false});
    etendue(v,'plafond',0,4,C);
    // Les poutres descendent de 16 cm : on en voit le dessous et le côté.
    for(const X of [1.05,2.85,4.65,6.45,8.25,10.05]){
      const l=.17,h=C-.16;plat(v,X,l,h,-1.6,Z,teinte(v,SOMBRE,.92));const a=v.eye<monde(X)?X:v.eye>monde(X+l)?X+l:null;
      if(a!==null)trace(v,[[a,h,-1.6],[a,h,Z],[a,C,Z],[a,C,-1.6]],teinte(v,SOMBRE,1.2));
    }
    socle(v,0,L,Z,.34,.5);
  }
  const MURS=[['fresque',0,5.5],['salon',5.5,2],['bar',7.5,4]];
  // Le soleil entre par la porte et les vitrines : chaque carreau se pose sur le parquet, à sa vraie place.
  function soleil(v){
    const {l,c}=v,f=l.strength*(1-.8*l.over)*v.jour*(1+1.1*l.gold);if(f<.03)return;const a=l.angle||0,r=P.rasant(l),encre=P.encre(P.soleil(l));
    const tache=(z0,z1,h0,h1)=>{for(const [m,q] of [[.05,.05],[.02,.09],[0,.10]])trace(v,[[h0*r-m,0,z0-m+h0*.3*a],[h1*r+m,0,z0-m+h1*.3*a],[h1*r+m,0,z1+m+h1*.3*a],[h0*r-m,0,z1+m+h0*.3*a]],encre,q*f);};
    c.save();c.globalCompositeOperation='screen';tache(zDe(2.9),zDe(.52),1.26,2.94);tache(zDe(6.9),zDe(4.47),.84,2.94);
    // Par la porte, le soleil passe par les deux battants de verre ; ouverte, il entre d'un seul tenant.
    const q=course();if(q>.5)tache(-.6,.6,.02,2.56);else{tache(-.57-q,-.07-q,.17,2.5);tache(.07+q,.57+q,.17,2.5);if(q>.03)tache(-q,q,.02,2.56);}
    c.restore();
  }

  // --- Les meubles ---------------------------------------------------------------------------------------
  // Un meuble : [sa profondeur, ce qui le dessine]. Les personnes se glissent entre eux selon leur propre profondeur.
  const MEUBLES=[],met=(z,f)=>MEUBLES.push([z,f]);
  const sousPieds=(v,X,z,r,f=.4)=>ombre(v,X,z,r,f*.8);
  const table=(v,X,z,r=.34)=>{sousPieds(v,X,z,.3);reflet(v,'sieges','pied',X-.23,z,.46,.72,.12);pose(v,'sieges','pied',X-.23,0,z,.46,{t:.72});rond(v,X,.75,z,r);};
  // Une chaise en bois courbé : deux côtés séparés, l'assise entre eux. dir : vers où regarde celui qui s'y assoit.
  const chaiseFond=(v,X,z,dir)=>{sousPieds(v,X,z,.28);pose(v,'sieges','chaise',X-.24,0,z+.18,.48,{t:.9,miroir:dir<0});const b=X-dir*.215;barre(v,[[b,.875,z+.18],[b-dir*.015,.885,z],[b,.875,z-.18]],teinte(v,[150,92,58]),.032);barre(v,[[b+dir*.02,.66,z+.18],[b+dir*.02,.66,z-.18]],teinte(v,[138,82,52]),.022);rond(v,X+dir*.01,.47,z,.205,{e:.045,encre:CUIR,clair:[170,78,92],bord:[150,92,58]});};
  const chaisePres=(v,X,z,dir)=>{reflet(v,'sieges','chaise',X-.24,z-.18,.48,.9,.11,{miroir:dir<0});pose(v,'sieges','chaise',X-.24,0,z-.18,.48,{t:.9,miroir:dir<0});};
  const chaise=(X,z,dir)=>{met(z+.2,v=>chaiseFond(v,X,z,dir));met(z-.2,v=>chaisePres(v,X,z,dir));};
  const tabouret=(X,z)=>met(z-.02,v=>{sousPieds(v,X,z,.24);reflet(v,'sieges','tabouret',X-.19,z,.38,.72,.1);pose(v,'sieges','tabouret',X-.19,0,z,.38,{t:.72});rond(v,X,.73,z,.185,{e:.06,encre:CUIR,clair:[176,84,98],bord:LAITON});});
  // Un fauteuil de velours : le côté du fond, le dossier et l'assise, puis le côté proche.
  const fauteuil=(X,z,dir)=>{
    met(z+.34,v=>{sousPieds(v,X,z,.5,.5);pose(v,'sieges','fauteuil',X-.39,0,z+.33,.78,{t:.82,miroir:dir<0});
      const b=X-dir*.24;pan(v,'sieges','fauteuil-dos',[b,b],.36,z-.3,z+.32,.44,{face:dir,part:dir>0?[0,1]:[1,0],ombre:.06});
      const a=min(X-dir*.24,X+dir*.33);plat(v,a,.57,.43,z-.3,z+.32,teinte(v,VELOURS,1.02));barre(v,[[X+dir*.33,.42,z-.3],[X+dir*.33,.42,z+.32]],teinte(v,VELOURS,.84),.05);});
    met(z-.34,v=>{reflet(v,'sieges','fauteuil',X-.39,z-.34,.78,.82,.12,{miroir:dir<0});for(const [d,f] of [[-.27,1],[-.34,0]]){pose(v,'sieges','fauteuil',X-.39,0,z+d,.78,{t:.82,miroir:dir<0});if(f)continue;}});
  };
  const sur=(v,atlas,nom,X,h,z,l,o)=>pose(v,atlas,nom,X-l/2,h,z,l,o);

  // La vitrine sur la rue : une tablette le long du verre, deux tabourets tournés vers la rue.
  met(3.3,v=>{
    // Elle commence là où s'arrête le battant ouvert.
    const [a,b]=PLAN.tablette;for(const z of [b-.3,a+.16])pose(v,'sieges','console',0,.62,z,.31,{t:.38});
    boite(v,{X:0,l:.42,h:1,t:.05,z:a,p:b-a,dessus:MIEL,flanc:[150,96,62],filet:LAITON});
    sur(v,'objets','bougie',.2,1.05,2.8,.12);eclaire(v,.2,1.12,2.8,.4,'#ffb86c',.5*v.lampes);sur(v,'deco','plante',.2,1.05,2.06,.3);sur(v,'deco','carte',.2,1.05,1.42,.11);
  });
  for(const z of PLAN.tabourets)tabouret(.8,z);
  // La banquette de cuir sous la fresque.
  met(2.9,v=>{
    const [a,b]=PLAN.banquette,l=b-a;reflet(v,'sieges','assise',a,2.86,l,.45,.16);socle(v,a,l,2.86,.4,.4);
    boite(v,{X:a,l,h:.45,t:.62,z:3.26,p:.16,devant:['sieges','dossier'],flanc:[106,40,54],dessus:[126,80,58]});
    boite(v,{X:a,l,h:0,t:.45,z:2.86,p:.42,devant:['sieges','assise'],flanc:[92,40,46],dessus:[150,62,78]});
    // L'ombre du dossier au fond de l'assise.
    plat(v,a,l,.451,3.1,3.26,'#2a1220',.28);
    pose(v,'sieges','coussin',a+.34,.46,3.12,.36);pose(v,'sieges','coussin',a+2.62,.46,3.12,.36,{miroir:true});
  });
  // La table de Hana, sous les cerisiers peints. Elle s'assoit à droite, tournée vers la rue.
  const TABLE=PLAN.table;chaise(TABLE[0]-.56,TABLE[1],1);chaise(TABLE[0]+.56,TABLE[1],-1);
  met(TABLE[1]-.02,v=>{table(v,...TABLE);sur(v,'deco','fleurs',TABLE[0]-.02,.755,TABLE[1]+.12,.15);sur(v,'deco','carte',TABLE[0]-.2,.755,TABLE[1]+.02,.1);});
  // Le salon : deux fauteuils qui se font face, une table basse, des tableaux, un grand bouquet.
  const SALON=PLAN.salon;fauteuil(SALON[0]-.7,SALON[1],1);fauteuil(SALON[0]+.7,SALON[1],-1);
  met(SALON[1],v=>{const [X,z]=SALON;sousPieds(v,X,z,.24);reflet(v,'sieges','pied-bas',X-.2,z,.4,.5,.12);pose(v,'sieges','pied-bas',X-.2,0,z,.4,{t:.5});rond(v,X,.52,z,.27,{encre:[164,104,70]});sur(v,'objets','bougie',X+.06,.525,z+.04,.11);eclaire(v,X+.06,.6,z,.42,'#ffb86c',.5*v.lampes);});
  met(3.36,v=>{
    for(const [nom,X,h,l] of [['tableau2',5.74,1.5,.44],['tableau3',6.34,1.6,.66]]){const box=planches.deco?.[nom];if(box)boite(v,{X,l,h,t:l*box[3]/box[2],z:3.4,p:.04,devant:['deco',nom],flanc:[120,78,48]});}
  });
  met(3.0,v=>{sousPieds(v,7.28,2.95,.3,.5);boite(v,{X:7.06,l:.44,h:0,t:.46,z:2.78,p:.42,flanc:[104,60,48],dessus:[150,96,66],filet:LAITON});sur(v,'deco','cerisier',7.28,.46,2.96,.82);});
  met(3.05,v=>{sousPieds(v,5.18,3.05,.26);sur(v,'deco','plante',5.2,0,3.05,.44);});
  // Un poteau de bois à chaque changement de mur.
  met(3.35,v=>{for(const X of [5.41,7.42])boite(v,{X,l:.17,h:0,t:C,z:3.3,p:.14,devant:['bar','poteau'],flanc:SOMBRE});});
  // Les appliques : le globe avance sur le mur et l'éclaire.
  met(3.34,v=>{for(const [X,h] of APPLIQUES){eclaire(v,X,h+.2,3.43,.95,'#ffc58a',.42*v.lampes);sur(v,'deco','applique',X,h,3.33,.17);eclaire(v,X,h+.2,3.33,.3,'#fff0d2',.7*v.lampes);}});

  // Le bar. Contre le mur : le meuble, la machine, les moulins, les étagères. Devant : la vitrine à gâteaux et le comptoir. Yuna travaille entre les deux.
  met(3.2,v=>{
    boite(v,{X:7.68,l:1.06,h:1.98,t:.61,z:3.38,p:.05,devant:['bar','menu'],flanc:[110,70,44]});
    for(const [h,rang] of [[1.98,1],[1.56,0]]){
      boite(v,{X:8.88,l:1.72,h,t:.034,z:3.16,p:.28,flanc:SOMBRE,dessus:[112,68,52],dessous:[58,34,34]});
      if(rang){pose(v,'objets','bocaux',8.96,h+.034,3.28,1.02);pose(v,'objets','verres',10.03,h+.034,3.28,.5);}
      else{pose(v,'objets','tasses',8.96,h+.034,3.28,.82);pose(v,'objets','assiettes',9.94,h+.034,3.28,.5);}
    }
    for(const [nom,X,h,l] of [['lierre1',7.52,2.72,.72],['lierre2',8.52,2.52,.42],['lierre1',9.0,2.78,.66],['lierre2',10.34,2.34,.46],['lierre1',10.72,2.72,.7]])pose(v,'deco',nom,X,h,3.3,l);
  });
  met(2.88,v=>{
    boite(v,{X:7.6,l:3,h:0,t:.92,z:2.84,p:.58,devant:['bar','fond'],flanc:[108,62,48],dessus:[206,176,150]});
    pose(v,'objets','sirops',8.05,.92,3.06,.31);pose(v,'objets','moulin',9.42,.92,3.06,.2);pose(v,'objets','moulin',9.18,.92,3.12,.2);
    boite(v,{X:9.68,l:.84,h:.92,t:.42,z:2.92,p:.44,flanc:[138,142,150],dessus:[188,190,196]});pose(v,'objets','machine',9.67,.92,2.91,.86);
    pose(v,'objets','pichet',8.62,.92,2.98,.14);eclaire(v,10.1,1.2,2.9,.6,'#ffd6a4',.22*v.lampes);
  });
  // Le comptoir et son plateau de bois.
  const comptoir=v=>{const [X,z,p]=[8.75,1.3,.65];boite(v,{X,l:1.75,h:0,t:1.05,z,p,devant:['bar','comptoir'],cote:['bar','cote']});boite(v,{X:X-.03,l:1.83,h:1.05,t:.045,z:z-.06,p:p+.1,flanc:[182,128,84],dessus:[204,152,106],filet:LAITON});};
  met(1.36,v=>{
    const [X,l,z,p]=[7.6,1.15,1.3,.65],{c}=v,gauche=v.eye<monde(X+l);
    // La vitrine à gâteaux : le bas en bois, puis une vraie boîte de verre avec ses trois étages.
    socle(v,X,2.9,z,.5,.55);reflet(v,'bar','gateaux-bas',X,z,l,.42,.2);reflet(v,'bar','comptoir',X+l,z,1.75,1.05,.2);
    // Le plus proche de l'œil se peint en dernier : l'un cache toujours le flanc de l'autre.
    if(gauche)comptoir(v);
    boite(v,{X,l,h:0,t:.42,z,p,devant:['bar','gateaux-bas'],cote:['bar','cote'],dessus:[236,206,170]});
    const chaud=c.createLinearGradient(0,pied(1.3,z+p),0,pied(.42,z+p));chaud.addColorStop(0,teinte(v,[255,226,186]));chaud.addColorStop(1,teinte(v,[196,140,108]));
    face(v,X+.02,.42,l-.04,.86,z+p-.02,chaud);
    for(const [h,nom] of [[.43,'croissants'],[.73,'tartes'],[1.01,'fraisiers']]){
      if(h>.5)plat(v,X+.03,l-.06,h-.01,z+.03,z+p-.03,'#ffefd8',.38);
      pose(v,'objets',nom,X+.12,h,z+.45,1,{miroir:true});pose(v,'objets',nom,X+.07,h,z+.2,1.02);
    }
    eclaire(v,X+l/2,.95,z+.3,.95,'#ffd9a0',.34*v.lampes);
    for(const a of [X,X+l])trace(v,[[a,.42,z],[a,.42,z+p],[a,1.3,z+p],[a,1.3,z]],'#fff4e4',.12);
    for(const a of [X+.01,X+l-.01])barre(v,[[a,1.29,z],[a,1.29,z+p],[a,.43,z+p]],teinte(v,LAITON),.018);
    plat(v,X,l,1.3,z,z+p,teinte(v,[232,206,176]),.62);
    pose(v,'bar','gateaux-haut',X,.42,z,l,{t:.88});
    const g=c.createLinearGradient(vu(X,z,v.eye),0,vu(X+l,z,v.eye),0);g.addColorStop(0,'#ffffff30');g.addColorStop(.22,'#ffffff08');g.addColorStop(.6,'#ffffff00');g.addColorStop(.8,'#ffffff1c');g.addColorStop(1,'#ffffff05');face(v,X,.42,l,.88,z,g);
    pose(v,'objets','cloche1',X+.16,1.3,z+.32,.3);pose(v,'objets','cloche2',X+.66,1.3,z+.32,.3);
    if(!gauche)comptoir(v);
    sur(v,'objets','plateau',8.98,1.095,z+.16,.44);sur(v,'objets','pailles',9.26,1.095,z+.36,.12);sur(v,'objets','caisse',9.5,1.095,z+.34,.36);sur(v,'objets','vase',10.31,1.095,z+.34,.28);
    sur(v,'objets','bougie',10.42,1.095,z+.1,.11);eclaire(v,10.42,1.17,z+.1,.42,'#ffb86c',.5*v.lampes);
  });
  // Le portillon du personnel : il s'ouvre quand Hana passe derrière le comptoir.
  met(1.5,v=>{const [a,b,z]=PLAN.portillon,q=ease(portillon.ouvert)*1.5;battant(v,'bar','portillon',[b,z],b-a,.1,.88,[-Math.cos(q),Math.sin(q)],{tranche:[92,54,42]});barre(v,[[b+.03,.05,z],[b+.03,1.04,z]],teinte(v,LAITON),.03);});
  for(const [X,z,h] of LAMPES)met(z,v=>suspension(v,'deco',z<2?'globe':'dome',{X,h,z,l:z<2?.22:.44,rayon:z<2?.7:1.05,balance:.006}));
  MEUBLES.sort((a,b)=>b[0]-a[0]);

  // --- La porte -------------------------------------------------------------------------------------------
  // Une porte automatique, comme à l'entrée des petits cafés de Séoul : un capteur voit qui approche, les deux battants glissent, puis se referment tout seuls.
  // C'est la même porte dans la rue et dans la salle : ouverte quand Hana entre, elle se referme derrière elle. Rien ne tourne, elle ne touche donc jamais personne.
  const porte={ouvert:0,tient:0},portillon={ouvert:0};
  const course=()=>PORTE.course*ease(porte.ouvert);
  // present : quelqu'un est devant le capteur, d'un côté ou de l'autre. x : où entendre la porte.
  function coulisse(dt,present,x,calme){
    porte.tient=present?.7:max(0,porte.tient-dt);const va=porte.tient>0;
    if(va&&porte.ouvert<=0)window.HongdaeAudio?.door?.('cafe',x);
    porte.ouvert=calme?+va:borne(porte.ouvert+(va?dt/.62:-dt/1.05));
  }
  function paillasson(v){
    if(monde(1.4)<v.gauche)return;
    plat(v,.14,.92,.006,-.52,.52,teinte(v,[96,42,56]));plat(v,.2,.8,.008,-.46,.46,teinte(v,[128,62,76]));
  }
  // Deux bandes claires en biais sur le verre de chaque battant : on voit que la porte est fermée, et elles glissent avec lui.
  function eclatVerre(v,z0,z1){
    const p=(a,h)=>[vu(PORTE.rail,z0+(z1-z0)*a,v.eye),pied(h,z0+(z1-z0)*a)],{c}=v,f=.10+.12*v.jour;if(p(1,1)[0]<v.gauche)return;
    for(const [h,t,j] of [[1.32,.5,1],[1.02,.16,.8]]){c.fillStyle=`rgba(240,244,248,${(f*j).toFixed(3)})`;c.beginPath();chemin(c,[p(0,h),p(0,h+t),p(1,h+t+.52),p(1,h+.52)]);c.fill();}
  }
  function coulissante(v){
    if(monde(1.4)<v.gauche)return;
    const {haut:H,rail:R,battant:l,coffre:[b,t,p]}=PORTE,q=course(),w={...v,garde:false};
    barre(v,[[R,.004,-b],[R,.004,b]],teinte(v,LAITON,.86),.016);
    for(const [z0,z1,g] of [[q,q+l,59],[-l-q,-q,67]]){
      pan(w,'porte','battant',[R,R],.02,z0,z1,H-.02,{ombre:.03});
      // La tranche du battant, puis ce qui est collé sur son verre.
      face(v,R-.045,.02,.045,H-.02,z0,teinte(v,BOIS,.82));
      pan(w,'porte','branche',[R,R],.98,z0+.075,z1-.075,.26,{ombre:0,part:g>60?[0,1]:[1,0]});
      const m=g>60?z1-.2:z0+.2;pan(w,'porte','plaque',[R,R],1.42,m-.085,m+.085,.17,{ombre:0});
      vitre(v,[AXE-z1+.07,AXE-z0-.07,.17,2.5],g,R);eclatVerre(v,z0+.07,z1-.07);
    }
    // Le coffre du moteur et son œil : vert quand la porte s'ouvre.
    plat(v,0,p,H,-b,b,teinte(v,BOIS,.5));pan(v,'porte','coffre',[p,p],H,-b,b,t,{ombre:.03});face(v,0,H,p,t,-b,teinte(v,BOIS,.8));
    eclaire(v,p,H+.13,0,.07,porte.tient>0?'#8dffb0':'#ff7a5c',.9);
  }

  // --- Où l'on marche --------------------------------------------------------------------------------------
  const DEVANT=1.12,PRES=-.95;
  const behind=(x,foot)=>{const X=x/METRE,z=fondDe(foot);return z>1.98&&X>7.6&&X<10.55;},inPassage=(x,foot)=>{const X=x/METRE,z=fondDe(foot);return X>=10.55&&z>DEVANT+.02;};
  // De l'air autour des meubles : rien ne se traverse, et rien n'arrête Hana d'un coup.
  function libre(X,z){
    if(z<PRES-.001||X>11.2)return false;
    if(X<.3)return false;
    if(z<=DEVANT)return true;
    if(!training)return false;
    if(X>=10.66&&X<=11.2)return z<=2.68;
    return X>=7.85&&X<10.66&&z>=2.12&&z<=2.68;
  }
  function move(x,foot,nx,nfoot){
    let X=x/METRE,z=fondDe(foot);const X1=nx/METRE,z1=borne(fondDe(nfoot),PRES,training?2.68:DEVANT);
    const va=(a,b,c,d)=>{const n=max(1,Math.ceil(hypot(c-a,d-b)/.03));for(let i=1;i<=n;i++)if(!libre(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true;};
    if(va(X,z,X1,z))X=X1;if(va(X,z,X,z1))z=z1;
    return {x:X*METRE,foot:piedDe(z)};
  }

  // --- Le client de passage --------------------------------------------------------------------------------
  // Il passe par la vraie porte, choisit une pâtisserie, commande, attend, puis repart par où il est venu. Tout est en mètres : son pas suit la distance parcourue.
  const STAFF=[9.05,2.34],ROUTE=[
    {X:-1.1,z:0},{X:1.5,z:.12},{X:7.55,z:.62,wait:4.5,mode:'browse'},{X:8.42,z:.62,wait:5,mode:'order'},{X:8.42,z:.62,wait:7,mode:'collect'},
    {X:1.5,z:-.18},{X:-1.1,z:0,wait:8,mode:'outside'},{X:-1.1,z:0}
  ],VITE=TAILLE_PAS();
  function TAILLE_PAS(){return P.TAILLE*.73;}
  let clock=0,s;
  const neuf=()=>{s={index:0,X:-1.1,z:0,distance:0,dir:1,ecart:0,mode:'walk',opacity:0};};
  // entre : Hana arrive de la rue. La porte est encore ouverte, elle se referme derrière elle.
  function reset(entre=false){clock=0;porte.ouvert=entre?1:0;porte.tient=entre?.3:0;portillon.ouvert=0;neuf();
    // Un client est déjà là, devant les gâteaux : personne n'entre dans le dos de Hana.
    if(entre)Object.assign(s,{index:1,X:ROUTE[2].X,z:ROUTE[2].z,opacity:1,timer:1.5,mode:'browse'});}
  reset();
  const gene=(X,z,hX,hZ)=>hZ<DEVANT+.1&&abs(hZ-z)<1.2&&abs(X-hX)<.72;
  function placeLibre(voulu,X,hX){const cote=X<hX?-1:1,tient=p=>p>6.4&&p<10.9;for(const c of [cote,-cote])if(tient(hX+c*1.06))return hX+c*1.06;return voulu;}
  // Hana le contourne d'elle-même, d'un léger pas de côté, sans que rien ne bloque jamais son chemin. Rend une vitesse sur l'image, vers le bas si elle est positive.
  function contourne(x,foot,vx){
    const z=fondDe(foot),dx=s.X-x/METRE,dz=z-(s.z+s.ecart);
    if(!vx||s.opacity<.5||dx*vx<=0||abs(dx)>1.25||abs(dz)>.42)return 0;
    // Devant lui s'il y a la place, derrière lui sinon.
    const vers=dz<0&&z>PRES+.12?-1:dz>=0&&z<DEVANT-.06?1:z>0?-1:1;
    return -vers*.95*METRE*fuite(foot);
  }
  function tick(dt,x,foot,calme){
    if(dt<=0)return;
    const hX=x/METRE,hZ=fondDe(foot),son=window.HongdaeAudio;
    // Le capteur voit Hana ou le client, à un bon mètre de la porte. barre : Hana est dans l'ouverture, il lui laisse la place.
    const barre=hX<1.2&&abs(hZ)<.55;
    coulisse(dt,hX<1.3&&abs(hZ)<1||!calme&&s.X>-1.09&&s.X<1.36,.2*METRE,calme);
    portillon.ouvert=borne(portillon.ouvert+(hX>10.3&&hZ>.75&&hZ<2.5&&training?dt/.32:-dt/.5));
    if(calme)return;
    // L'étudiante tape par à-coups, comme ses mains le montrent.
    if(clock%16<10&&floor(clock/1.35)!==floor((clock+dt)/1.35))son?.joue?.('portable',{x:ETUDIANTE.X*METRE});
    clock+=dt;const cible=ROUTE[s.index+1];s.tour=max(0,(s.tour||0)-dt);
    if(!cible){neuf();return;}
    // Hana est-elle posée quelque part, ou seulement de passage ? Il ne s'écarte que si elle s'arrête près de lui.
    const elan=s.hana===undefined?0:(hX-s.hana)/dt;s.hana=hX;s.calme=abs(elan)<.25?(s.calme||0)+dt:0;
    const debout=['browse','order','collect'].includes(cible.mode);
    // Quand Hana va vers Yuna ou lui parle, il attend son tour devant la vitrine. Trop longtemps, il repart.
    const attend=cible.mode==='order'&&!s.parti&&hZ<DEVANT+.1&&abs(hX-STAFF[0])<2.6;
    if(attend&&(s.attente=(s.attente||0)+dt)>18){s.index=ROUTE.findIndex(r=>r.mode==='outside')-2;s.but=null;return;}
    let ou=s.but??(attend?s.X:cible.X);
    if((debout||attend)&&s.calme>.25&&gene(ou,s.z+s.ecart,hX,hZ))s.but=ou=placeLibre(ou,s.X,hX);
    const dx=ou-s.X,dz=attend?0:cible.z-s.z,reste=hypot(dx,dz);
    if(reste<.013||(s.mode!=='walk'&&reste<.06)){
      if(!cible.wait){s.index++;s.but=null;s.parti=false;return;}
      if(cible.mode==='collect'&&!(s.timer>0))son?.metier?.('cafe',STAFF[0]*METRE,'service');
      s.mode=attend?'browse':cible.mode;s.vitesse=0;s.opacity=cible.mode==='outside'?0:1;
      // Il se tourne vers le comptoir, de quelque côté qu'il soit.
      const cote=s.X>STAFF[0]+.1?-1:1;if(debout&&s.dir!==cote){s.dir=cote;s.tour=.28;}
      if(attend)return;
      s.timer=(s.timer||0)+dt;
      if(s.timer>=cible.wait){s.index++;s.timer=0;s.parti=false;if(cible.mode!=='order')s.but=null;if(s.index>=ROUTE.length-1)neuf();}
      return;
    }
    if(!attend)s.parti=true;
    // Au seuil, il attend que Hana soit passée.
    if(dx<0&&s.X<1.75&&s.X>1.3&&barre){s.mode='browse';s.vitesse=0;return;}
    // Dehors, il laisse la place à Hana si elle est juste derrière la porte.
    if(s.index===0&&s.X<-.7&&barre)return;
    const z=s.z+s.ecart,file=abs(s.z-hZ)<.68,devant=sign(dx)*(hX-s.X)>0&&abs(hX-s.X)<.92;
    // Il choisit une ligne libre à côté d'elle, en douceur. Dans la porte, il reste au milieu.
    s.ecart=mix(s.ecart,file&&devant&&s.X>1.5?(s.z>=hZ?.5:-.5):0,1-exp(-dt*5));s.ecart=borne(s.z+s.ecart,PRES+.05,DEVANT-.02)-s.z;
    // Il accélère et ralentit sur un pas. Il ne marche jamais collé à elle : s'ils vont du même côté, il la laisse partir devant.
    const halte=cible.wait||s.index+2>=ROUTE.length,ensemble=abs(hX-s.X)<.95&&abs(hZ-z)<1.2&&abs(elan)>.25&&elan*dx>0,allure=VITE*(ensemble?.22:file&&devant?.76:1);
    s.vitesse=min((s.vitesse||0)+allure/.35*dt,allure,halte?allure*.14+sqrt(2*allure/.42*reste):allure);
    const pas=min(reste,s.vitesse*dt);s.X+=dx/reste*pas;s.z+=dz/reste*pas;s.distance+=pas;s.mode='walk';
    if(s.X>-.4)son?.marcheur?.('visiteur',2*PI*s.distance/(P.TAILLE*.98),s.X*METRE);
    const sens=dx>=0?1:-1;if(abs(dx)>.013&&sens!==s.dir){s.dir=sens;s.tour=.28;}
    s.opacity=s.X>-.95?1:0;
  }
  const staffAttention=()=>s.mode==='order'||s.mode==='collect'?{x:s.X*METRE,serving:s.mode==='collect'}:null;

  // --- Les gens ---------------------------------------------------------------------------------------------
  // [x, y, largeur, hauteur] de chaque dessin assis, et sa hauteur en mètres : une personne assise mesure 1,25 m.
  const COUPLE={X:3.5,z:1.98,box:[25,22,1285,1164],h:1.25},ETUDIANTE={X:4.82,z:2.32,box:[40,20,1067,1328],h:1.25};
  const cadres=new WeakMap();
  function bounds(img,cols,rows){
    if(cadres.has(img))return cadres.get(img);if(!img.naturalWidth)return null;
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const p=c.getContext('2d',{willReadFrequently:true});p.drawImage(img,0,0);
    const {data}=p.getImageData(0,0,c.width,c.height),cw=c.width/cols,ch=c.height/rows,out=[];
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const left=round(col*cw),right=round((col+1)*cw),top=round(row*ch),bottom=round((row+1)*ch);let x0=right,y0=bottom,x1=left,y1=top;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)if(data[(y*c.width+x)*4+3]>100){x0=min(x,x0);x1=max(x,x1);y0=min(y,y0);y1=max(y,y1);}
      if(x1<=x0||y1<=y0){out.push(null);continue;}
      // L'axe du corps se prend aux épaules, jamais à une chaussure qui bouge.
      let a=x1,b=x0;for(let y=y0+floor((y1-y0)*.1);y<=y0+floor((y1-y0)*.35);y++)for(let x=x0;x<=x1;x++)if(data[(y*c.width+x)*4+3]>160){a=min(a,x);b=max(b,x);}
      out.push({x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,pivot:b>=a?(a+b)/2-x0:(x1-x0)/2});
    }
    cadres.set(img,out);return out;
  }
  // La lumière reçue à cet endroit de la salle : les lampes proches et le jour qui entre par la façade.
  function lumiere(X,z,v){
    let total=0,place=0;const rvb=[0,0,0],ajoute=(ou,r,force,encre)=>{const d=(ou-X)/r,f=force/(1+d*d)**2;total+=f;place+=ou*f;encre.forEach((c,i)=>rvb[i]+=c*f);},l=v.l;
    for(const [x,q,,f] of LAMPES)ajoute(x,1.05,f*(.62+.5*v.h.ombre)*(1-.5*v.jour)/(1+(q-z)**2*.12),[255,190,122]);
    ajoute(-.4,3.2,1.5*l.direct*(1-.4*l.over),P.soleil(l));ajoute(-.2,4.2,.85*v.jour+.1,P.ciel(l));
    const hex='#'+rvb.map(c=>round(c/total).toString(16).padStart(2,'0')).join('');
    return {origin:vu(place/total,z,v.eye),alpha:.034+.079*total/(1+total),force:total/(1+total),sombre:1,jour:v.jour,color:hex,room:{a:{polish:.15,sill:140},w:large,h:1080,cam:v.eye}};
  }
  function buee(c,x,y,h){
    c.save();c.strokeStyle='#fff0db';c.lineWidth=max(.6,h*.0035);
    for(let i=0;i<2;i++){const p=(clock*.5+i*.5)%1,a=x+h*.009*Math.sin(p*7+i),b=y-h*.067*p;c.globalAlpha=.22*Math.sin(p*PI);c.beginPath();c.moveTo(a,b);c.bezierCurveTo(a+h*.012,b-h*.012,a-h*.009,b-h*.022,a,b-h*.032);c.stroke();}
    c.restore();
  }
  function assis(v,img,o,calme){
    if(!img.naturalWidth)return;const {c}=v,[bx,by,bw,bh]=o.box,e=k(o.z)*METRE,h=o.h*e,w=h*bw/bh,x=vu(o.X,o.z,v.eye),y=piedDe(o.z);if(P.loin(v,x-w/2,x+w/2))return;
    ombre(v,o.X,o.z,w/e*.46,.42);
    miroite(v,img,o.box,x-w/2,y,w,h,.9*e,.13);
    // Assis, ils bougent à peine : leur dessin éclairé est gardé et refait trois fois par seconde, le jeu reste fluide.
    P.repose(v,'cafe-'+(o===ETUDIANTE?'etudiante':'couple'),x,y,h,g=>{g.drawImage(img,bx,by,bw,bh,x-w/2,y-h,w,h);window.KoreaLumiere?.relief(g,img,o.box,x-w/2,y-h,w,h,1,lumiere(o.X,o.z,v),x);},{large:w/h*1.04,haut:1.02,sous:.03,rythme:3,decale:o===ETUDIANTE?.5:0});
    if(calme)return;const g=x-w/2,t=y-h;
    if(o===ETUDIANTE){
      // Elle tape par à-coups, puis elle lit. Seules ses mains bougent.
      if(clock%16<10){const [sx,sy,sw,sh]=[.355,.38,.145,.061],dx=g+w*sx,dy=t+h*sy,dw=w*sw,dh=h*sh;c.save();c.beginPath();c.ellipse(dx+dw/2,dy+dh*.53,dw*.52,dh*.52,0,0,2*PI);c.clip();c.drawImage(img,bx+bw*sx,by+bh*sy,bw*sw,bh*sh,dx,dy+Math.sin(clock*21)*h*.0027,dw,dh);c.restore();}
      buee(c,g+w*.21,t+h*.39,h);
    }else{buee(c,g+w*.41,t+h*.42,h);buee(c,g+w*.61,t+h*.42,h);}
  }
  function client(v){
    const marche=s.mode==='walk',img=marche?visitor:visitorIdle,f=bounds(img,marche?4:3,marche?2:1);if(!f)return;const {c}=v,z=s.z+s.ecart;
    const hauteurs=f.filter(Boolean).map(b=>b.h).sort((a,b)=>a-b),H=taille(piedDe(z)),n=marche?floor((s.distance/(P.TAILLE*.98)%1)*8):s.mode==='order'?((s.timer||0)%2.4<1.3?1:0):s.mode==='collect'&&(s.timer||0)<4.5?2:0,b=f[n]||f.find(Boolean);if(!b)return;
    const x=vu(s.X,z,v.eye),y=piedDe(z),e=H/(hauteurs[floor(hauteurs.length/2)]||1),tour=1-(s.tour||0)/.28,dir=(tour<.5?-s.dir:s.dir)*(1-.4*Math.sin(PI*tour));if(P.loin(v,x-H,x+H))return;
    ombre(v,s.X,z,.32,.4);
    c.save();c.translate(x,y);c.scale(dir,1);miroite(v,img,[b.x,b.y,b.w,b.h],-b.pivot*e,0,b.w*e,b.h*e,H*.6,.16);c.drawImage(img,b.x,b.y,b.w,b.h,-b.pivot*e,-b.h*e,b.w*e,b.h*e);window.KoreaLumiere?.relief(c,img,[b.x,b.y,b.w,b.h],-b.pivot*e,-b.h*e,b.w*e,b.h*e,dir<0?-1:1,lumiere(s.X,z,v),x);c.restore();
  }
  const actors=calme=>[...(!calme&&s.opacity>.02?[{kind:'visitor',x:s.X*METRE,X:s.X,z:s.z+s.ecart,foot:piedDe(s.z+s.ecart),state:s}]:[]),{kind:'couple',X:COUPLE.X,z:COUPLE.z,x:COUPLE.X*METRE,foot:piedDe(COUPLE.z)},{kind:'student',X:ETUDIANTE.X,z:ETUDIANTE.z,x:ETUDIANTE.X*METRE,foot:piedDe(ETUDIANTE.z)}];

  // --- Toute la salle, du plus loin au plus proche -------------------------------------------------------------
  // gens : ceux que le jeu dessine lui-même, Hana et Yuna, [profondeur, dessin]. seul : la salle sans personne.
  function peint(c,{time,camera,view,gens=[],seul=false,calme=false}){
    if(!pret())return null;
    const v=P.regard(c,time,camera,view),suite=[...MEUBLES],ici=(z,f)=>{let i=0;while(i<suite.length&&suite[i][0]>=z)i++;suite.splice(i,0,[z,f]);};
    // Le client qui franchit la porte est d'abord derrière elle, puis devant.
    const dehorsEncore=!seul&&!calme&&s.opacity>.02&&s.X<.09;
    fondEtSol(v);facade(v,dehorsEncore?()=>client(v):null);paillasson(v);soleil(v);
    for(const [X,z,h,f] of LAMPES)lueurAuSol(v,X,h,z,'#ffc58c',f*(.2+.3*v.h.ombre));
    if(!seul){ici(COUPLE.z,()=>assis(v,seated,COUPLE,calme));ici(ETUDIANTE.z,()=>assis(v,student,ETUDIANTE,calme));if(!calme&&s.opacity>.02&&!dehorsEncore)ici(s.z+s.ecart,()=>client(v));for(const [z,f] of gens)ici(z,f);}
    for(const [,f] of suite)f(v);
    // Le fond de la salle est loin des vitrines : le jour y arrive moins.
    if(v.jour>.05){const g=c.createLinearGradient(monde(2),0,monde(L),0);g.addColorStop(0,'rgba(58,30,54,0)');g.addColorStop(1,`rgba(58,30,54,${(.17*v.jour).toFixed(3)})`);c.fillStyle=g;c.fillRect(v.gauche-4,-4,view+16,1100);}
    P.atmosphere(v);
    return v;
  }

  // --- Ce que l'on peut faire ------------------------------------------------------------------------------------
  // Où Hana s'assoit, X et z. approche : le point devant le siège, puis celui où elle quitte l'allée. assise : la hauteur de ses hanches, calculée depuis celle du siège. pieds : posés sur la barre du tabouret.
  const hanches=h=>400-(h+.09)*400/P.TAILLE,seats={
    table:{X:TABLE[0]+.55,z:TABLE[1],dir:-1,assise:hanches(.47),approche:[[TABLE[0]+.6,1.98],[TABLE[0]+.7,1.05]]},
    lounge:{X:SALON[0]+.7,z:SALON[1],dir:-1,assise:hanches(.41),approche:[[SALON[0]+.4,SALON[1]-.02],[SALON[0]+.34,1.05]]},
    'window-seat':{X:.86,z:1.56,dir:-1,monte:.17,assise:hanches(.73),pieds:.28*400/P.TAILLE,approche:[[1.2,1.56],[1.3,1.05]]}};
  const passage={X:10.94,devant:.95,derriere:2.4,dedans:10.2},poste={X:9.94,z:2.4};
  // Où marche Hana pour chaque chose (X), et la place de la chose : [gauche, droite, bas, haut, profondeur].
  const CIBLES={
    exit:{X:.62},npc:{X:STAFF[0],signe:[STAFF[0],1.83,STAFF[1]]},counter:{X:8.95,zone:[7.6,10.5,0,1.3,1.3],signe:[STAFF[0],1.83,STAFF[1]]},table:{X:2.36,zone:[1.34,2.78,0,1.05,2.2],signe:[TABLE[0],1.24,TABLE[1]]},
    'bar-passage':{X:passage.X,zone:[10.62,11.48,0,2.1,1.5],signe:[10.98,1.42,1.5]},lounge:{X:6.72,zone:[5.3,7.52,0,1.05,2.2],signe:[SALON[0],1.2,SALON[1]]},'window-seat':{X:1.3,zone:[.02,1.08,0,1.3,1.6],signe:[.72,1.5,1.7]},practice:{X:poste.X,zone:[9.6,10.6,.9,1.5,2.86],signe:[10.3,1.72,2.86]}};
  const type=t=>t.type==='prop'?t.prop.type:t.type,cible=t=>CIBLES[type(t)].X*METRE;
  function zone(t,eye){
    if(t.type==='exit'){const a=eye*(1-k(zDe(FACADE.porte[1]))),b=eye*(1-k(zDe(FACADE.porte[0])));return [a,Math.max(b,a+90),pied(2.87,0),pied(0,-.3)];}
    const q=CIBLES[type(t)].zone;return q?[vu(q[0],q[4],eye),vu(q[1],q[4],eye),pied(q[3],q[4]),pied(q[2],q[4])]:null;
  }
  const repere=(t,eye)=>{const q=CIBLES[type(t)].signe;return {x:vu(q[0],q[2],eye),y:pied(q[1],q[2])};};
  function atteint(t,x,foot){const q=type(t),der=behind(x,foot)||inPassage(x,foot);return der?q==='npc'||q==='bar-passage'||q==='practice'&&behind(x,foot):q!=='practice';}
  const ecart=(t,x,foot)=>abs(x-cible(t))+(t.type==='exit'?0:abs(fondDe(foot)-(type(t)==='practice'?poste.z:.7))*METRE*.1);
  // Deux flèches peintes au sol montrent l'entrée du personnel.
  function guide(v,x,foot){
    const X=x/METRE;if(abs(X-passage.X)>2.4)return;const der=behind(x,foot)||inPassage(x,foot),{c}=v;
    c.save();c.globalAlpha=training?.8:.45;for(let i=0;i<2;i++){const z=.98+i*.17,d=der?-.06:.06;barre(v,[[passage.X-.13,.004,z-d],[passage.X,.004,z+d],[passage.X+.13,.004,z-d]],'#ecd2ff',.022);}c.restore();
  }
  function coffeeEffect(v,t){
    if(t<1.6||t>6.4)return;const {c}=v,x=vu(poste.X+.35,2.88,v.eye),y=pied(.985,2.88),e=k(2.88)*METRE/216;
    c.save();c.translate(x,y);c.scale(e,e);c.fillStyle='#f5e3cc';c.strokeStyle='#b88f62';c.lineWidth=1.5;
    c.beginPath();c.ellipse(0,0,11,3,0,0,2*PI);c.fill();c.beginPath();c.moveTo(-8,-12);c.lineTo(-6,-2);c.quadraticCurveTo(0,2,6,-2);c.lineTo(8,-12);c.closePath();c.fill();c.stroke();
    c.beginPath();c.ellipse(0,-12,8,2.4,0,0,2*PI);c.fillStyle='#64351e';c.fill();c.strokeStyle='#ead6bc';c.lineWidth=2;c.beginPath();c.arc(8,-7,4,-PI/2,PI/2);c.stroke();
    if(t>2&&t<5){c.strokeStyle='#b56e39';c.beginPath();c.moveTo(0,-25);c.lineTo(Math.sin(t*23)*.8,-13);c.stroke();}
    if(t>=3)buee(c,0,-13,110);c.restore();
  }

  window.KoreaCafe=window.KoreaPieces.cafe={id:'cafe',PLAN,LAMPES,FACADE,ROUTE,MEUBLES,P,large,resources,pret,bornes:view=>P.bornes(view,zDe(FACADE.porte[1])),fondDe,piedDe,fuite,taille,TAILLE:P.TAILLE*METRE,
    haut:()=>piedDe(training?2.68:DEVANT),COUPLE,ETUDIANTE,bas:piedDe(PRES),sortie:CIBLES.exit.X*METRE,entree:[1.5,0],staff:{x:STAFF[0]*METRE,X:STAFF[0],z:STAFF[1],foot:piedDe(STAFF[1])},
    seats,passage,poste,porte,portillon,course,coulisse,authorize,hasAccess,behind,inPassage,libre,move,contourne,tick,reset,actors,staffAttention,lumiere,peint,guide,coffeeEffect,cible,zone,repere,atteint,ecart};
})();
