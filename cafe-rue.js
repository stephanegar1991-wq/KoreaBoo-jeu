// Le Sakura Café vu de la rue : exactement la salle de cafe.js, avec les mêmes meubles aux mêmes places, regardée par ses vitrines et sa porte.
// Dans la salle, X est la distance depuis la façade et z la profondeur. Vue de la rue, la salle tourne d'un quart de tour : X devient la profondeur, z la place le long de la façade.
//   place(z) : où se trouve ce point dans la rue. recule(X) : sa distance derrière la façade, mur compris.
// Tout suit la règle de la grande rue (grande-rue.js) : rien n'est peint à plat, chaque chose est à sa vraie distance.
// Les dessins sont dans assets/rooms/cafe/vitrine.webp, préparés par Tests/decors-cafe.cjs.
(() => {
  'use strict';
  const {min,max,abs,round,ceil,sin,cos,PI}=Math,A='cafe-salle';
  const BOIS=[126,66,48],SOMBRE=[74,44,42],MIEL=[196,140,92],LAITON=[222,164,100],CUIR=[132,50,66],VELOURS=[196,112,124],PARQUET=[150,96,84],ENDUIT=[176,126,131];
  // Le côté de la salle qui n'est pas montré à l'intérieur : le mur de droite, la table de la vitrine et l'escalier de la terrasse, en mètres depuis le bord gauche de la façade.
  const DROITE=7.1,TABLE=[5.66,1.45],ESCALIER={u:5.95,X:2.3,marches:20,haut:.175,long:.27};
  let G,C,P,B;
  function relie(){
    if(G)return true;if(!window.KoreaGrandeRue||!window.KoreaCafe)return false;
    G=KoreaGrandeRue.moteur;C=KoreaCafe;P=C.PLAN;B=KoreaGrandeRue.BATIMENTS.find(b=>b.id==='cafe');return true;
  }
  const place=z=>B.X+P.AXE-z,recule=X=>X+P.FACADE.mur;
  const teinte=(v,rvb,f=1)=>{const n=v.h.ombre,o=v.h.or*.36,S=KoreaPiece.SOIR;return 'rgb('+rvb.map((c,i)=>round(min(255,c*f*(1-n*(1-S[i]))*(1-o*[0,.31,.45][i])))).join()+')';};
  // Un dessin posé face à la rue, son milieu à la place z.
  const sur=(v,nom,X,z,h,l,o)=>G.pose(v,A,nom,place(z)-l/2,h,recule(X),l,o);
  // Un dessin sur un pan qui s'enfonce, tourné vers la porte (les murs et les meubles de gauche).
  const flanc=(v,nom,z,X0,X1,h,t,o)=>G.pan(v,A,nom,[place(z),place(z)],h,recule(X0),recule(X1),t,{ombre:.06,...o});
  function rond(v,X,z,h,r,encre=[190,124,80]){
    const {c}=v,q=recule(X),x=G.vu(place(z),q,v.eye),R=r*G.k(q)*G.METRE,y=G.pied(h,q),e=abs(G.pied(h,q-r)-G.pied(h,q+r))/2;if(G.loin(v,x-R,x+R))return;
    c.fillStyle=teinte(v,encre,.5);c.beginPath();c.ellipse(x,y+max(1,.032*G.k(q)*G.METRE),R,max(.6,e),0,0,7);c.fill();
    c.fillStyle=teinte(v,encre,1.08);c.beginPath();c.ellipse(x,y,R,max(.6,e),0,0,7);c.fill();c.strokeStyle=teinte(v,LAITON);c.lineWidth=1;c.stroke();
  }
  // Une chaise en bois courbé vue de face ou de dos : quatre pieds, l'assise ronde et l'arceau du dossier. dos : le dossier est de notre côté.
  function chaise(v,X,z,dos){
    const p=place(z),n=teinte(v,[138,82,52]),arceau=X0=>{const q=recule(X0),l=[];for(let i=0;i<=10;i++){const a=PI*i/10;l.push([p-.19*cos(a),.62+.28*sin(a),q]);}G.barre(v,[[p-.19,0,q],...l,[p+.19,0,q]],n,.032);G.barre(v,l.map(([a,h,b])=>[p+(a-p)*.62,.58+(h-.62)*.72,b]),n,.022);};
    if(!dos)arceau(X+.2);for(const s of [-1,1])G.barre(v,[[p+s*.17,0,recule(X-.18)],[p+s*.15,.45,recule(X-.16)]],n,.032);
    rond(v,X,z,.47,.2,CUIR);if(dos)arceau(X-.2);
  }
  const table=(v,X,z,r=.34)=>{G.ombre(v,place(z),recule(X),.3,.3);sur(v,'pied',X,z,0,.46,{t:.72});rond(v,X,z,.75,r);};
  const lampe=(v,nom,X,z,h,l)=>{const q=recule(X),n=v.h.ombre;G.barre(v,[[place(z),P.C,q],[place(z),h+l*.7,q]],teinte(v,[52,36,38]),.012);sur(v,nom,X,z,h,l);G.eclaire(v,place(z),h+.02,q,l>.3?1:.6,'#ffc98a',.5+.16*n);G.eclaire(v,place(z),h+.03,q,.22,'#fff0d2',.7+.1*n);};

  // --- La salle vide : le sol, le plafond et les murs --------------------------------------------------------
  function coque(v){
    const {c}=v,a=place(P.Z),b=B.X+DROITE,z0=P.FACADE.mur,z1=recule(P.L),n=v.h.ombre;
    const sol=c.createLinearGradient(0,G.pied(0,z1),0,G.pied(0,z0));sol.addColorStop(0,teinte(v,PARQUET,.78));sol.addColorStop(1,teinte(v,PARQUET,1.08));G.plat(v,a,b-a,0,z0,z1,sol);
    // Les lames du parquet s'enfoncent dans la salle, comme à l'intérieur.
    c.strokeStyle='rgba(44,20,28,.3)';c.lineWidth=.8;c.beginPath();for(let X=a+.12;X<b;X+=.23){c.moveTo(G.vu(X,z0,v.eye),G.pied(0,z0));c.lineTo(G.vu(X,z1,v.eye),G.pied(0,z1));}c.stroke();
    const haut=c.createLinearGradient(0,G.pied(P.C,z0),0,G.pied(P.C,z1));haut.addColorStop(0,teinte(v,ENDUIT,.62));haut.addColorStop(1,teinte(v,ENDUIT,.9));G.plat(v,a,b-a,P.C,z0,z1,haut);
    // Le mur du bout, plein, avec la porte de la réserve et le panneau de l'escalier.
    G.pose(v,A,'bout',a,0,z1,3.65,{t:P.C});for(const u of [3.9,5.3,6.7])G.pose(v,A,'bout',B.X+u-.01,0,z1,1.41,{t:P.C,part:[.6,.985]});
    G.pose(v,A,'etage',place(1.22),1.86,z1-.03,1,{t:.42});G.pose(v,A,'prive',place(2.76),1.28,z1-.05,.43,{t:.13});
    for(const [nom,X,l] of [['fresque',0,5.5],['salon',5.5,2],['mur-bar',7.5,4]])flanc(v,nom,P.Z,X,X+l,0,P.C,{ombre:.04});
    for(let X=0;X<P.L;X+=2)flanc(v,'salon',P.AXE-DROITE,X,min(P.L,X+2),0,P.C,{face:-1,ombre:.1,part:X+2>P.L?[0,.75]:[0,1]});
    // Les poutres.
    for(const X of [10.05,8.25,6.45,4.65,2.85,1.05]){const q=recule(X);G.face(v,a,P.C-.16,b-a,.17,q,teinte(v,SOMBRE,1.1));G.plat(v,a,b-a,P.C-.16,q,q+.17,teinte(v,SOMBRE,.7));}
    // Les lampes se devinent dans le bois ciré.
    c.save();c.beginPath();c.moveTo(G.vu(a,z1,v.eye),G.pied(0,z1));c.lineTo(G.vu(b,z1,v.eye),G.pied(0,z1));c.lineTo(G.vu(b,z0,v.eye),G.pied(0,z0));c.lineTo(G.vu(a,z0,v.eye),G.pied(0,z0));c.clip();
    for(const [X,z,h,f] of P.LAMPES)G.eclaire(v,place(z),-h*.5,recule(X),1,'#ffc58c',f*(.16+.24*n));c.restore();
  }
  // --- Les meubles, chacun avec sa distance -------------------------------------------------------------------
  const MEUBLES=[],met=(X,f)=>MEUBLES.push([X,f]);
  function meuble(){
    if(MEUBLES.length)return;
    const [b0,b1,cz,cp]=P.comptoir,vitrine=b0+1.15;
    // Le bar : le meuble du fond, les étagères, la machine, puis le comptoir et la vitrine à gâteaux, dont on voit le bout.
    met(10.4,v=>{for(const h of [1.98,1.56]){const X=place(3.16);G.plat(v,place(3.44),.28,h,recule(8.88),recule(10.6),teinte(v,[112,68,52]));G.trace(v,[[X,h,recule(8.88)],[X,h,recule(10.6)],[X,h+.034,recule(10.6)],[X,h+.034,recule(8.88)]],teinte(v,SOMBRE,1.2));flanc(v,h>1.8?'bocaux':'tasses',3.28,8.96,9.98,h+.034,h>1.8?.2:.14,{face:1,ombre:0});G.face(v,place(3.44),h,.28,.034,recule(8.88),teinte(v,SOMBRE));}
      flanc(v,'menu',3.38,7.68,8.74,1.98,.61,{ombre:0});});
    // La machine à café se voit de profil : le corps, la tête qui avance au-dessus du bac, la poignée et les tasses au chaud sur le dessus.
    met(9.68,v=>{
      const x=place(3.36),q=recule(9.68),b=(u,h,l,t,encre,f)=>G.face(v,x+u,h,l,t,q,teinte(v,encre,f));
      b(0,.92,.44,.07,[78,66,70]);b(0,.985,.44,.012,[206,184,166]);b(0,.99,.25,.24,[132,118,120]);b(.2,.99,.05,.24,[104,90,94]);
      b(.31,1.1,.05,.12,[62,50,54]);b(.24,1.115,.14,.025,[52,34,34]);b(0,1.21,.44,.13,[158,142,142]);b(0,1.21,.44,.018,[96,82,86]);b(0,1.322,.44,.018,[226,204,184]);
      for(const u of [.05,.16,.27])b(u,1.34,.08,.06,[238,220,204]);
      flanc(v,'machine',2.91,9.68,10.54,.92,.53,{ombre:.05});
    });
    met(b0+.02,v=>{flanc(v,'fond',2.84,b0,b0+3,0,.92,{ombre:.08});G.plat(v,place(3.42),.58,.92,recule(b0),recule(b0+3),teinte(v,[206,176,150]));G.face(v,place(3.42),0,.58,.92,recule(b0),teinte(v,[108,62,48]));sur(v,'moulin',b0+.3,3.1,.92,.2);sur(v,'sirops',b0+.12,3.12,.92,.3);});
    met(vitrine,v=>{flanc(v,'comptoir',cz,vitrine,b1,0,1.05,{ombre:.08});G.plat(v,place(cp+.04),.75,1.095,recule(vitrine),recule(b1),teinte(v,[204,152,106]));sur(v,'vase',10.31,cz+.34,1.095,.28);sur(v,'caisse',9.5,cz+.34,1.095,.36);});
    met(b0,v=>{
      const l=cp-cz,g=place(cp),q=recule(b0),{c}=v;flanc(v,'gateaux-bas',cz,b0,vitrine,0,.42,{ombre:.08});
      const chaud=c.createLinearGradient(0,G.pied(1.3,q),0,G.pied(.42,q));chaud.addColorStop(0,teinte(v,[255,226,186]));chaud.addColorStop(1,teinte(v,[206,150,116]));
      for(const [h,nom] of [[.43,'croissants'],[.73,'tartes'],[1.01,'fraisiers']])flanc(v,nom,cz+.08,b0+.05,vitrine-.05,h,.18,{ombre:0});
      G.face(v,g+.02,.42,l-.04,.86,q+.3,chaud);for(const [h,nom] of [[.43,'croissants'],[.73,'tartes'],[1.01,'fraisiers']]){if(h>.5)G.face(v,g+.02,h-.02,l-.04,.02,q+.06,'#ffefd8',.6);G.pose(v,A,nom,g+.04,h,q+.12,l-.08,{t:.17,part:[.02,.6]});}
      G.pose(v,A,'gateaux-bas',g,0,q,l,{t:.42,part:[0,.56]});flanc(v,'gateaux-haut',cz,b0,vitrine,.42,.88,{ombre:0});
      const fer=teinte(v,LAITON);G.plat(v,g,l,1.3,q,recule(vitrine),teinte(v,[232,206,176]),.62);G.barre(v,[[g,.42,q],[g,1.3,q],[g+l,1.3,q],[g+l,.42,q],[g,.42,q]],fer,.022);
      G.eclaire(v,g+l/2,.95,q,.8,'#ffd9a0',.2+.2*v.h.ombre);sur(v,'cloche1',b0+.3,cz+.34,1.3,.3);
    });
    // Un client choisit son gâteau devant la vitrine : le même que dans la salle.
    met(7.55,v=>{G.ombre(v,place(.62),recule(7.55),.3,.3);const [,,l,h]=G_BOITES().client;sur(v,'client',7.55,.62,0,1.65*l/h,{miroir:true});});
    // Le salon : deux fauteuils, leur table basse, le grand bouquet, les tableaux.
    const [sX,sz]=P.salon,velours=(v,X)=>{G.ombre(v,place(sz),recule(X),.42,.3);sur(v,'fauteuil-dos',X,sz,.08,.7,{t:.72});};
    met(7.28,v=>{G.face(v,place(3.2),0,.44,.46,recule(7.2),teinte(v,[104,60,48]));sur(v,'cerisier',7.28,2.96,.46,.82);});
    met(sX+.7,v=>velours(v,sX+.7));met(sX,v=>{sur(v,'pied-bas',sX,sz,0,.4,{t:.5});rond(v,sX,sz,.52,.27,[164,104,70]);});met(sX-.7,v=>velours(v,sX-.7));
    met(6.3,v=>{flanc(v,'tableau2',3.4,5.74,6.18,1.5,.54,{ombre:0});flanc(v,'tableau3',3.4,6.34,7,1.6,.46,{ombre:0});});
    met(5.2,v=>sur(v,'plante',5.2,3.05,0,.44));
    for(const X of [7.42,5.41])met(X+.02,v=>{const q=recule(X);flanc(v,'poteau',3.3,X,X+.17,0,P.C,{ombre:.1});G.face(v,place(3.44),0,.14,P.C,q,teinte(v,SOMBRE));});
    for(const [X,z,l] of [[8.52,3.3,.42],[7.52,3.3,.72],[10.4,3.3,.5]])met(X,v=>sur(v,l>.6?'lierre1':'lierre2',X,z-.16,l>.6?2.72:2.4,l));
    for(const [X,h] of P.APPLIQUES)met(X,v=>{G.eclaire(v,place(3.38),h+.2,recule(X),.7,'#ffc58a',.22+.24*v.h.ombre);sur(v,'applique',X,3.36,h,.17);});
    // La banquette sous la fresque, et ceux qui sont assis.
    const [k0,k1]=P.banquette;met(k0+.01,v=>{flanc(v,'dossier',3.26,k0,k1,.45,.62,{ombre:.1});G.plat(v,place(3.28),.42,.45,recule(k0),recule(k1),teinte(v,[150,62,78]));flanc(v,'assise',2.86,k0,k1,0,.45,{ombre:.08});G.face(v,place(3.42),.45,.16,.62,recule(k0),teinte(v,[106,40,54]));G.face(v,place(3.28),0,.42,.45,recule(k0),teinte(v,[104,44,52]));});
    const E=C.ETUDIANTE,K=C.COUPLE,assis=(v,nom,X,z)=>{const [,,w,h]=G_BOITES()[nom];G.ombre(v,place(z),recule(X),.34,.3);sur(v,nom,X,z,0,1.25*w/h);};
    met(E.X,v=>assis(v,'etudiante',E.X,E.z));met(K.X+.52,v=>assis(v,'femme',K.X+.52,K.z));met(K.X,v=>{table(v,K.X,K.z,.32);sur(v,'cloche2',K.X,K.z,.75,.14);});met(K.X-.52,v=>assis(v,'homme',K.X-.52,K.z));
    // La table de Hana, libre.
    const [tX,tz]=P.table;met(tX+.56,v=>chaise(v,tX+.56,tz,false));met(tX,v=>{table(v,tX,tz);sur(v,'fleurs',tX,tz,.755,.15);});met(tX-.56,v=>chaise(v,tX-.56,tz,true));
    // La tablette de la vitrine et ses tabourets.
    for(const z of P.tabourets)met(.8,v=>{sur(v,'tabouret',.8,z,0,.38,{t:.72});rond(v,.8,z,.73,.185,CUIR);});
    met(.2,v=>{const [a,b]=P.tablette;G.plat(v,place(b),b-a,1.05,recule(0),recule(.42),teinte(v,MIEL));sur(v,'plante',.2,2.06,1.05,.3);sur(v,'bougie',.2,2.8,1.05,.12);G.eclaire(v,place(2.8),1.13,recule(.2),.4,'#ffb86c',.3*(.4+v.h.ombre));});
    for(const [X,z,h] of P.LAMPES)met(X,v=>lampe(v,z<2?'globe':'dome',X,z,h,z<2?.22:.44));
    // À droite : l'escalier qui monte à la terrasse, marche après marche, puis la table de la vitrine.
    const S=ESCALIER,s0=B.X+S.u,s1=B.X+DROITE;
    met(S.X+.01,v=>{
      const pas=S.long,q=i=>recule(S.X+i*pas),fin=S.marches;
      // Le vide au-dessus de l'escalier, puis le côté de bois.
      G.plat(v,s0,s1-s0,P.C-.002,q(9),q(fin),teinte(v,[62,40,50]));
      if(v.eye<G.monde(s0))G.trace(v,[[s0,0,q(0)],[s0,P.C,q(fin)],[s0,0,q(fin)]],teinte(v,BOIS,.86));
      for(let i=fin-1;i>=0;i--){const h=i*S.haut;if(h+S.haut<G.OEIL)G.plat(v,s0,s1-s0,h+S.haut,q(i),q(i+1),teinte(v,MIEL,.94));G.face(v,s0,h,s1-s0,S.haut,q(i),teinte(v,i%2?[150,92,64]:[142,86,60]));G.face(v,s0,h+S.haut-.03,s1-s0,.03,q(i)-.02,teinte(v,MIEL,1.05));}
      const fer=teinte(v,LAITON,.9);for(let i=0;i<=12;i+=3)G.barre(v,[[s0+.04,i*S.haut,q(i)],[s0+.04,i*S.haut+.92,q(i)]],fer,.03);G.barre(v,[[s0+.04,.92,q(0)],[s0+.04,12*S.haut+.92,q(12)]],fer,.045);
    });
    met(11.3,v=>{G.ombre(v,B.X+4.62,recule(11.3),.26,.3);G.pose(v,A,'plante',B.X+4.32,0,recule(11.3),.6);});
    const [u,X]=TABLE,z=P.AXE-u;
    met(X+.02,v=>{for(const s of [-1,1]){G.ombre(v,place(z)+s*.56,recule(X),.26,.3);G.pose(v,A,'chaise',place(z)+s*.56-.24,0,recule(X),.48,{t:.9,miroir:s>0});rond(v,X,z-s*.55,.47,.2,CUIR);}});
    met(X,v=>{table(v,X,z);sur(v,'fleurs',X,z,.755,.15);});met(X-.01,v=>lampe(v,'dome',X,z,2.4,.44));
    MEUBLES.sort((a,b)=>b[0]-a[0]);
  }
  const G_BOITES=()=>KoreaGrandeRue.planches[A];

  // --- La porte automatique, vue de la rue ----------------------------------------------------------------------
  // Les battants glissent derrière le mur : ouverts, on les voit à travers les vitrines, comme dans la vraie vie.
  function porte(v){
    const {haut:H,rail:R,battant:l,coffre:[b,t]}=P.PORTE,q=C.course(),z=recule(R),e=G.k(z)*G.METRE,{c}=v;
    for(const [z0,z1,sens] of [[q,q+l,0],[-l-q,-q,1]]){
      const X=place(z1);G.pose(v,A,'battant',X,.02,z,l,{t:H-.02,miroir:!!sens});
      G.pose(v,A,'branche',X+.075,.98,z-.002,l-.15,{t:.26,miroir:!sens});
      G.pose(v,A,'plaque',(sens?X+.2:X+l-.2)-.085,1.42,z-.002,.17,{t:.17});
      // Le reflet de la rue sur le verre : il glisse avec le battant.
      const x=G.vu(X+.07,z,v.eye),y=G.pied(2.5,z),w=(l-.14)*e,h=2.33*e,g=c.createLinearGradient(x-w*.2,y,x+w*1.3,y+h*.55),j=1-v.h.ombre;
      for(const [at,f] of [[0,.05+.05*j],[.36,.02],[.42,.10+.10*j],[.5,.04+.05*j],[.52,0],[1,.03]])g.addColorStop(at,`rgba(214,232,244,${f.toFixed(3)})`);c.fillStyle=g;c.fillRect(x,y,w,h);
    }
    G.pose(v,A,'coffre',place(b),H,P.FACADE.mur,2*b,{t});G.eclaire(v,place(0),H+.13,P.FACADE.mur-.01,.07,C.porte.tient>0?'#8dffb0':'#ff7a5c',.9);
    // Le rail de laiton dans le seuil.
    const [u0,u1]=P.FACADE.porte;G.plat(v,B.X+u0,u1-u0,.004,0,P.FACADE.mur+.12,teinte(v,[150,120,96]));
  }

  // --- Tout ce que l'on voit par les ouvertures --------------------------------------------------------------------
  // La salle garde son dessin tant que l'œil et la lumière ne changent pas.
  const garde={eye:NaN,cle:''};
  function peint(v){
    if(!relie()||!KoreaGrandeRue.planches[A])return;meuble();
    const [,d]=P.FACADE.pres,g=P.FACADE.loin[0],x0=G.vu(B.X+g-.04,0,v.eye)-1,x1=G.vu(B.X+d+.04,0,v.eye)+1,y0=G.pied(3.03,0),y1=G.pied(0,0);if(G.loin(v,x0,x1))return;
    const {c}=v,S=c.getTransform().a,w=ceil((x1-x0)*S),h=ceil((y1-y0)*S),cle=[w,h,v.h.ombre,v.h.or].map(a=>round(a*40)).join();
    const p=garde.c??=document.createElement('canvas').getContext('2d');
    if(garde.cle!==cle||!(abs(garde.eye-v.eye)<.35)){
      if(p.canvas.width!==w||p.canvas.height!==h){p.canvas.width=w;p.canvas.height=h;}else{p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,w,h);}
      p.imageSmoothingQuality=c.imageSmoothingQuality;p.setTransform(S,0,0,S,-x0*S,-y0*S);const r={...v,c:p};
      coque(r);for(const [,f] of MEUBLES)f(r);
      // Le jour, une salle vue de dehors paraît plus sombre que la rue.
      const j=1-v.h.ombre,o=p.createLinearGradient(0,y0,0,y1);o.addColorStop(0,`rgba(44,16,30,${(.12+.26*j).toFixed(3)})`);o.addColorStop(.5,`rgba(44,16,30,${(.02+.2*j).toFixed(3)})`);o.addColorStop(1,`rgba(44,16,30,${(.06+.2*j).toFixed(3)})`);p.fillStyle=o;p.fillRect(x0,y0,x1-x0,y1-y0);
      garde.cle=cle;garde.eye=v.eye;garde.x=x0;
    }
    c.drawImage(p.canvas,x0,y0,w/S,h/S);porte(v);
  }
  // Où est la porte dans la rue, et le capteur : il voit Hana à un mètre de part et d'autre.
  const milieu=()=>relie()?G.monde(place(0)):0;
  window.KoreaCafeRue={peint,place:z=>relie()?place(z):0,recule:X=>relie()?recule(X):0,milieu,MEUBLES,DROITE,TABLE,ESCALIER,
    devant:x=>relie()&&abs(x-milieu())<G.METRE*1.05,relie,meuble};
})();
