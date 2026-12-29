// La grande rue de Hongdae en volume : onze bâtiments, leurs murs de côté, les ruelles entre eux et le quartier derrière.
// Tout est en mètres. X part du bout gauche de la rue, h du sol, et z du mur des façades : z>0 s'enfonce dans la ruelle, z<0 avance sur le trottoir.
// Une seule règle, celle de metres.js, réglée ici pour que le mur des façades avance exactement avec la rue : k=16,17/(16,17+z).
// BATIMENTS est le plan. Les dessins de Codex sont dans 06_Contributions/Decors/Grande-rue/Pieces, découpés par Tests/decors-grande-rue.cjs.
// Le relief de chaque façade est mesuré dans Tests/relief-grande-rue.cjs et affiché par relief.js. Le quartier du fond passe par ville-relief.js, les arbres par arbres-relief.js.
// Les boutiques du rez-de-chaussée restent celles de facade-depth.js, leurs vitres celles de street-glass.js et leurs noms ceux de shop-signs.js.
window.KoreaGrandeRue=(() => {
  'use strict';
  const {min,max,abs,floor,round,sin,PI}=Math;
  const D=window.GrandeRuePlanches||{boites:{},mesures:{},reliefs:{}},I=window.IndustriellePlanches||{boites:{},mesures:{}};
  const M=90.35,PANNEAU=3240;
  // Ces planches viennent de la Rue industrielle : les murs de côté des immeubles du fond, leurs pièces, leurs meubles et les poteaux.
  const PARTAGE=['cotes','salles-ville','meubles-ville','mobilier'],AILLEURS=Object.fromEntries(PARTAGE.flatMap(n=>[n,n+'-soir']).map(n=>[n,'assets/industrielle/'+n]));
  const planches={...D.boites,...Object.fromEntries(PARTAGE.map(n=>[n,I.boites[n]]))},mesures={...I.mesures,...D.mesures},reliefs=D.reliefs;
  const FACADES=['facades-a','facades-b','facades-c'],DOUBLES=[...FACADES,'flancs','ville-1','ville-2','ville-loin'].filter(n=>planches[n]);
  const SIMPLES=['auvents','pots','lierre','mode','beaute','cuisine','dehors','jeux','club','toits','salles','arbres'].filter(n=>planches[n]);
  const NOMS=[...DOUBLES.flatMap(n=>[n,n+'-soir']),...SIMPLES,...PARTAGE,'cotes-soir'];
  const moteur=KoreaMetres({large:0,dossier:'assets/grande-rue/',planches,noms:NOMS,ailleurs:AILLEURS,regle:{horizon:660,ligne:842.8,recul:16.17,metre:M,oeil:2.0235},lampe:{haut:4.2,mat:.5,tete:0,tetes:[-.42,.42],ampoule:3.46,verre:[.5,.168,.5,.045]},
    encres:{salles:'#ffffff','salles-ville':'#ffffff','meubles-ville':'#ffffff',auvents:'#b4a6ac',pots:'#a4949e',lierre:{ros:'#a08a98',touffe:'#a08a98',lierre:'#76827c',guirlande:'#857f86'},mode:'#d8ccd8',beaute:'#e0d2d2',cuisine:'#e2d2cc',dehors:{lanterne:'#ffffff',globe:'#ffffff',applique:'#ffffff',anneau:'#ffffff',chevalet:'#e8dce4',clim:'#8e8f9e','':'#a298ac'},jeux:'#e4dcec',club:'#c8bcd0',toits:'#74789e',arbres:{rose:'#a184a0',vert:'#6f7a74',tronc:'#7c7288'},mobilier:'#74789e'},
    penombre:l=>1-KoreaLumiere.jour(l)});
  const {HORIZON,k,pied,vu,images,image,regard,loin,pose,pan,face,barre,ombre,ombrage,socle,eclaire,ton,vent,borne,calme,hasard,toile,repose,perime,monde}=moteur;
  const relief=KoreaRelief(moteur,reliefs,planches,{teinteNuit:[.56,.53,.64]});
  const pret=()=>NOMS.every(n=>images[n]?.naturalWidth);

  // --- Le plan des onze bâtiments ----------------------------------------------------------------------
  // X : le bord gauche. l : la largeur. H : le haut du mur, au-dessus duquel on voit derrière. p : la profondeur du bâtiment.
  // bords : où s'arrête vraiment le mur dessiné, à gauche et à droite ; le mur de côté part de là, sans fente. gauche, droite : la hauteur de ses deux murs de côté. panneau : le tiers de rue où se trouvent sa boutique et son enseigne. avance : de combien l'enseigne avance.
  const P=12;
  const BATIMENTS=[
    {id:'cafe',mur:'f-cafe',atlas:'facades-a',panneau:0,X:1.151,l:7.35,H:4.72,cote:'c-cafe',avance:.1,bords:[.09,.09]},
    {id:'fashion',mur:'f-style',atlas:'facades-a',panneau:0,X:9.076,l:6.86,H:6.88,cote:'c-style',avance:.1,bords:[.17,.22]},
    {id:'music',mur:'f-glow',atlas:'facades-a',panneau:0,X:16.424,l:6.93,H:6.6,cote:'c-glow',avance:.12,bords:[.12,.18]},
    {id:'restaurant',mur:'f-kimchi',atlas:'facades-a',panneau:0,X:28.647,l:6.19,H:5.02,cote:'c-kimchi',avance:.1},
    {id:'market',mur:'f-market',atlas:'facades-b',panneau:1,X:36.936,l:7.18,H:5.56,cote:'c-market',avance:.18},
    {id:'karaoke',mur:'f-karaoke',atlas:'facades-b',panneau:1,X:45.101,l:5.46,H:5.56,cote:'c-market',avance:.12},
    {id:'arcade',mur:'f-dance',atlas:'facades-b',panneau:1,X:56.823,l:7.27,H:6.3,gauche:7.94,droite:6.3,cote:'c-dance',echelle:[1,.82],avance:.12,bords:[.07,.05]},
    {id:'photo',mur:'f-memories',atlas:'facades-b',panneau:1,X:65.001,l:6.11,H:5.56,cote:'c-market',avance:.18},
    {id:'respawn',mur:'f-respawn',atlas:'facades-c',panneau:2,X:73.538,l:10.07,H:5.5,cote:'c-respawn',avance:.24},
    {id:'kverse',mur:'f-kverse',atlas:'facades-c',panneau:2,X:97.563,l:8.91,H:5.5,cote:'c-respawn',avance:.24},
    {id:'club',mur:'f-club',atlas:'facades-c',panneau:3,X:110.428,l:7.5,H:6.4,gauche:7.6,droite:6.4,cote:'c-club',avance:.36}
  ];
  for(const b of BATIMENTS)b.bords??=[0,0];
  const lieu=Object.fromEntries(BATIMENTS.map(b=>[b.id,b]));

  // --- Le quartier derrière la rue --------------------------------------------------------------------------
  // Une vraie ruelle passe derrière les boutiques (z de 12 à 21), puis viennent trois rangées d'immeubles : les commerces, les tours du quartier, la ville au loin.
  const RUE={h:0,bord:P+.3,gens:[15.1,17.6],lampes:19.4,facades:21.5};
  const RUELLE={
    'g-maison':{cotes:['cote-6','cote-6'],gouttiere:5.25,faitage:7.9,retrait:.3,toit:[['toit-cheminee',5.1,2.6]]},
    'g-rond':{cotes:['cote-4','cote-4'],grille:true,toit:[['toit-sortie',.9,2.4],['toit-antenne',4.4,1.4],['toit-clims',3.6,4.2]]},
    'g-villa':{cotes:['cote-1','cote-1'],grille:true,toit:[['toit-bleu',6.6,1.8],['toit-etendage',2.6,1.3],['toit-jarres',.6,1.1]]},
    'g-enseignes':{cotes:['cote-4','cote-4'],toit:[['toit-acier',1,2],['toit-clims',4.4,1.5],['toit-turbine',3.4,1]]},
    'g-tarot':{cotes:['cote-6','cote-6'],toit:[['toit-turbine',3.2,1.1],['toit-cheminee',.7,1.4]]},
    'g-verre':{cotes:['cote-3','cote-3'],grille:true,toit:[['toit-sortie',.5,3],['toit-turbine',5,1.6]]},
    'g-cube':{cotes:['cote-3','cote-3'],grille:true,toit:[['toit-terrasse',1.2,1.2],['toit-terrasse',4.8,2.6]]},
    'g-brique':{cotes:['cote-2','cote-2'],toit:[['toit-bleu',.6,1.2],['toit-antenne',3,2.4]]},
    'g-dessin':{cotes:['cote-6','cote-6'],toit:[['toit-chambre',.8,2],['toit-jarres',3.9,1]]},
    'g-bureaux':{cotes:['cote-2','cote-2'],toit:[['toit-sortie',5,2.4],['toit-clims',1.2,1.4]]}
  };
  const DERRIERE={
    'd-barre':{cotes:['cote-3','cote-3'],toit:[['toit-sortie',6,2],['toit-antenne',2,1.5],['toit-bleu',10.5,2.4]]},'d-mince':{cotes:['cote-3','cote-3'],toit:[['toit-clims',1.6,1.6]]},
    'd-bowling':{cotes:['cote-2','cote-2'],toit:[['toit-acier',6.4,1.8],['toit-clims',1.4,1.4]]},'d-gosiwon':{cotes:['cote-4','cote-4'],toit:[['toit-bleu',1,1.4],['toit-antenne',4,1.8]]},
    'd-hotel':{cotes:['cote-2','cote-6'],toit:[['toit-acier',3,1.6]]},'d-art':{cotes:['cote-6','cote-6'],toit:[['toit-turbine',2,1],['toit-turbine',3,1],['toit-turbine',4,1]]},
    'd-retrait':{cotes:['cote-3','cote-3'],toit:[['toit-antenne',2,1.4]]},'d-cinema':{cotes:['cote-1','cote-1'],toit:[['toit-acier',1.6,2],['toit-sortie',5.4,2.2]]}
  };
  const SUITE=['g-maison','g-rond','g-villa','g-enseignes','g-tarot','g-verre','g-cube','g-brique','g-dessin','g-bureaux'].filter(n=>mesures[n]),VIDES=[.6,.5,.7,.5,.6,.5,.8,.5,.6,.7];
  const LOINTAINS=['d-barre','d-mince','d-bowling','d-gosiwon','d-hotel','d-art','d-retrait','d-cinema'].filter(n=>mesures[n]),VILLE=['loin-1','loin-2','loin-3','loin-4'].filter(n=>mesures[n]);
  const rangs=({aligne})=>{
    const serre=(l,a,b)=>l.filter(o=>o.X<b&&o.X+o.l>a);
    return [
      {atlas:'ville-loin',z:92,bas:-1,voile:.16,liste:VILLE.length?serre(aligne(VILLE,[3,8,-2,6,10],20,290),-125,290):[]},
      {atlas:'ville-2',z:44,p:5.4,bas:0,voile:.14,plan:DERRIERE,liste:LOINTAINS.length?serre(aligne(LOINTAINS,[3.4,2.2,4.6,1.8,5.4,2.6,3.8,2.4],2,235),-62,235):[]},
      {atlas:'ville-1',z:RUE.facades,p:5.4,bas:0,voile:.05,plan:RUELLE,avant:v=>v.sol?.(),liste:SUITE.length?serre(aligne(SUITE,VIDES,22.4,196),-34,196):[]}
    ];
  };
  // Les passants de la ruelle marchent à leur vraie vitesse, sur deux files. Le soir, ils sont plus nombreux ; très tard, il en reste deux.
  const tard=l=>l.night>.5&&l.sunPath<.2,vivant=l=>!tard(l),soir=l=>l.night+l.gold>.45&&vivant(l),sec=l=>l.wet<.25&&vivant(l);
  const QUI=['coat','denim','lilac','tan','sage','olive','rose','coal'],LONG=206;
  const GENS=Array.from({length:32},(_,i)=>({id:'gr-h'+i,n:i+1,qui:QUI[(i*3+(i>>3))%8],dir:i%2?-1:1,z:RUE.gens[i%2],v:1.08+.16*hasard(i,31),de:(i*.618+.04)%1,taille:1.63+.15*hasard(i,32),haut:0,pause:6,long:LONG,milieu:80,quand:i<2?()=>true:i%4===2?soir:i%4===3?sec:vivant}));
  const tous=(a,b,pas,cale=0)=>Array.from({length:floor((b-a)/pas)+1},(_,i)=>+(a+i*pas+cale*(hasard(i,33)-.5)).toFixed(2));
  // Les enseignes et les lampes du fond teintent l'air le soir : [part de la largeur, hauteur, couleur, rayon].
  const HALOS={'g-maison':[[.5,4,'#ffb860',2.2],[.5,1.7,'#ffc070',2.4]],'g-rond':[[.5,2,'#ffc070',2.4]],'g-villa':[[.68,1.8,'#ffb860',2.4]],'g-enseignes':[[.5,10,'#ff5a4a',2.4],[.5,6.6,'#ffd050',2.4],[.5,3.6,'#ff6ab8',2.4],[.5,1.6,'#ffe0b0',2.4]],
    'g-tarot':[[.62,1.6,'#ffb050',1.6]],'g-verre':[[.5,2,'#ffc070',2.6]],'g-cube':[[.6,1.8,'#ffc88a',2.6],[.6,5.8,'#ffc88a',2.4]],'g-brique':[[.85,7,'#ff5a4a',2.8],[.5,1.7,'#e070ff',2]],'g-dessin':[[.5,1.9,'#6a8cff',2.8]],'g-bureaux':[[.5,1.8,'#ffb860',2.8]],
    'd-bowling':[[.5,10,'#ff5a50',3]],'d-hotel':[[.5,18,'#ff5050',3]],'d-cinema':[[.5,9,'#ffb040',3.4]],'d-art':[[.5,6,'#ffc070',3.6]]};
  const ville=KoreaVille(moteur,relief,{boites:planches,mesures,ZF:0,H:0,axe:26,maisons:BATIMENTS.map(b=>[b.X+.05,b.X+b.l-.05,b.H]),plan:{rue:RUE,rangs,halos:HALOS,gens:GENS,chambres:{},lampes:[],poteaux:tous(-26,180,24,2)}});

  // --- Les morceaux d'un bâtiment ------------------------------------------------------------------------------
  // Tout ce qui est au plan z se dessine comme la façade, réduit ou agrandi autour du point que l'on regarde.
  function auPlan(v,z,dessine){const {c}=v,q=k(z);c.save();c.translate(v.eye*(1-q),HORIZON*(1-q));c.scale(q,q);dessine(c);c.restore();}
  // Un mur dessiné par Codex, avec tous ses objets. Les objets peuvent dépasser un peu du mur : corniche, toit, enseigne.
  const DEBORD=.5;
  // Un mur de face garde son dessin tant que l'œil n'a pas avancé de PAS : d'ici là, son relief glisserait de moins d'un quart de point. Il reste pourtant à sa place exacte à chaque image, et le jeu reste fluide.
  const figes=new Map(),PAS=14,BORD=26;
  function mur(v,atlas,nom,X,z,bas,l,haut){if(mesures[nom])fige(v,nom,X-DEBORD,z,bas,l+2*DEBORD,haut,w=>peintMur(w,atlas,nom,X,z,bas,l,haut));}
  // peint(w) : comme s'il peignait la rue. rythme : combien de dessins par seconde, pour ce qui bouge un peu.
  function fige(v,nom,X,z,bas,l,haut,peint,rythme=0){
    const e=k(z)*M,x=vu(X,z,v.eye)-BORD,y=pied(bas+haut,z)-BORD,L=l*e+2*BORD,T=haut*e+2*BORD;if(loin(v,x,x+L))return;
    const {c}=v,a=c.getTransform().a,S=Math.ceil(min(a*1.5,max(a*1.1,1.5))*8)/8,w=Math.ceil(L*S),h=Math.ceil(T*S),q=figes.get(nom)||{c:document.createElement('canvas').getContext('2d'),eye:1e9,jour:''},g=q.c,jour=[v.h.ombre,v.h.or,v.h.gris,rythme&&v.lueur].map(a=>round(a*28)).join()+(rythme?floor(v.t*rythme+X):'');figes.set(nom,q);
    if(q.jour!==jour||g.canvas.width!==w||g.canvas.height!==h||perime(v,q,'mur',PAS,5)){
      if(g.canvas.width!==w||g.canvas.height!==h){g.canvas.width=w;g.canvas.height=h;}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);}
      g.imageSmoothingQuality=c.imageSmoothingQuality;g.setTransform(S,0,0,S,-x*S,-y*S);q.eye=v.eye;q.jour=jour;peint({...v,c:g,gauche:-1e9,droite:1e9});
    }
    c.drawImage(g.canvas,x,y,w/S,h/S);
  }
  function peintMur(v,atlas,nom,X,z,bas,l,haut){
    const m=mesures[nom];
    const F=relief.cadre({A:[X-DEBORD,z],B:[X+l+DEBORD,z],x:[-DEBORD,l+DEBORD],h:[0,haut],bas,dessin:m});
    relief.mur(v,F,atlas,nom,()=>pose(v,atlas,nom,X+m[0],bas+m[1],z,m[2],{t:m[3]}));
  }
  // Un mur de côté, de z0 à z1. Le dessin fait 12 m sur 8 : on en montre le bas, ou ce qui commence à la hauteur « de ».
  // ECHELLE : la taille du dessin, pour que chaque porte ait la hauteur d'une vraie porte. Au bout, le même mur nu continue jusqu'à la ruelle.
  const ECHELLE={'c-cafe':.8,'c-style':.9,'c-glow':.89,'c-kimchi':.8,'c-market':.76,'c-respawn':.72};
  function flanc(v,nom,X,s,z0,z1,h,t,{entre,de=h,ombre=.12,e=ECHELLE[nom]||1}={}){
    const L=P*e,fin=min(z1,L),u0=z0/L,u1=fin/L,rang=[max(0,1-(de+t)/8/e),max(.05,1-de/8/e)];
    if(z1>L+.05)pan(v,'flancs',nom,[X,X],h,L-.02,z1,t,{face:s,part:s<0?[0,.13]:[1,.87],rang,entre,ombre});
    const F=relief.cadre({A:s>0?[X,z0]:[X,fin],B:s>0?[X,fin]:[X,z0],x:s>0?[z0/e,fin/e]:[P-fin/e,P-z0/e],h:[de/e,(de+t)/e],bas:h,haut:t,dessin:[0,0,P,8],
      cache:entre&&(o=>{const a=F.P(o.r[0],0),b=F.P(o.r[0]+o.r[2],0),x=vu(...a,v.eye),y=vu(...b,v.eye);return max(x,y)<entre[0]-20||min(x,y)>entre[1]+20;})});
    relief.mur(v,F,'flancs',nom,()=>pan(v,'flancs',nom,[X,X],h,z0,fin,t,{face:s,part:s<0?[1-u0,1-u1]:[u0,u1],rang,entre,ombre}));
  }
  // Ce qui est accroché aux murs de côté : [côté, z, hauteur]. Une gouttière descend près de l'angle, une lampe éclaire chaque porte de service.
  const CLIMS={music:[[1,5.8,2.5]],restaurant:[[-1,4.4,2.5],[1,4.4,2.5]],market:[[-1,2,2.75]],karaoke:[[1,1.9,2.75],[1,6.6,2.75]],arcade:[[-1,5.6,2.4]],photo:[[1,1.8,2.75]],respawn:[[-1,3.7,2.3],[1,2.2,2.1],[1,3.5,2.1]],kverse:[[-1,3.6,2.3],[1,3.4,2.2]],club:[[1,2.35,2.6],[1,8.6,2.6]]};
  const PORTES={'c-kimchi':8.94,'c-market':6,'c-respawn':9.57},GOUTTIERES={'c-market':.5,'c-respawn':.6,'c-glow':1.1,'c-kimchi':.5};
  if(planches.dehors?.clim)reliefs['clim@']=[{t:'b',r:[0,0,.85,.72],s:planches.dehors.clim,d:.34,e:[204,198,186],co:[.14,.71]}];
  function accroche(v,b,s,X,H){
    const u=PORTES[b.cote],e=ECHELLE[b.cote]||1,g=GOUTTIERES[b.cote],n=v.lueur,choses=[];
    if(g)choses.push([g,()=>{const Y=X+s*.08,fer=ton(v,b.cote==='c-glow'?[206,194,178]:[96,90,96]);for(const h of [.5,2.3,4.1])if(h<H)barre(v,[[X,h,g],[Y,h,g]],ton(v,[70,64,70]),.05);for(const [d,e,l] of [[0,ton(v,[40,34,44]),.135],[0,fer,.1],[.022,ton(v,b.cote==='c-glow'?[244,236,222]:[150,142,148]),.026]])barre(v,[[Y+d,.06,g],[Y+d,H-.12,g]],e,l);}]);
    if(u){const z=s>0?u*e:P-(P-(P-u*e)),h=2.62;choses.push([z,()=>{const Y=X+s*.16;barre(v,[[X,h,z],[Y,h+.04,z]],ton(v,[60,54,60]),.035);eclaire(v,Y,h-.06,z,1.25,'#ffc47a',.62*n);const {c}=v,x=vu(Y,z,v.eye),y=pied(h-.05,z),r=.075*k(z)*M;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=n>.3?'#fff0c8':ton(v,[232,226,214]);c.fill();c.strokeStyle='#15111a88';c.lineWidth=.8;c.stroke();}]);}
    for(const [q,z,h] of CLIMS[b.id]||[])if(q===s&&reliefs['clim@'])choses.push([z,()=>relief.mur(v,relief.cadre({A:s>0?[X,z-.42]:[X,z+.43],B:s>0?[X,z+.43]:[X,z-.42],x:[0,.85],h:[0,1],bas:h}),'dehors','clim@',()=>{},'objets')]);
    for(const [,peint] of choses.sort((a,b)=>b[0]-a[0]))peint();
  }
  // Tout le volume d'un bâtiment, de la façade au bout de ses murs : quand la façade est sortie de l'écran, le bout du mur se voit encore.
  const volume=(v,b)=>[min(vu(b.X-1,0,v.eye),vu(b.X-1,P+.5,v.eye))-40,max(vu(b.X+b.l+1,0,v.eye),vu(b.X+b.l+1,P+.5,v.eye))+40];
  function flancs(v){
    for(const [i,b] of BATIMENTS.entries()){
      if(loin(v,...volume(v,b)))continue;
      for(const [s,voisin] of [[-1,BATIMENTS[i-1]],[1,BATIMENTS[i+1]]]){
        const X=s<0?b.X+.02+b.bords[0]:b.X+b.l-.02-b.bords[1],h=(s<0?b.gauche:b.droite)||b.H;
        // Entre deux façades, on ne voit le côté que dans la fente. S'il dépasse du voisin, on le voit aussi au-dessus de son toit.
        const bord=voisin&&vu(s<0?voisin.X+voisin.l:voisin.X,0,v.eye),libre=!voisin||h>voisin.H+.25;
        // La fente entre deux murs trop proches ne reçoit rien : il n'y a pas la place.
        const passage=voisin?abs(s<0?b.X-voisin.X-voisin.l:voisin.X-b.X-b.l):99;
        flanc(v,b.cote,X,s,0,P,0,h,{e:b.echelle?.[s<0?0:1],entre:libre?undefined:s<0?[bord-2,vu(X,0,v.eye)+2]:[vu(X,0,v.eye)-2,bord+2]});
        // Ce qui avance du mur se découvre avant le mur lui-même : la façade, peinte ensuite, cache ce qu'il faut.
        if(passage>1.4&&(v.eye-monde(X))*s>-3.2*M)accroche(v,b,s,X,h);
      }
    }
  }
  // Une pièce derrière une fenêtre de l'étage : la même façon de faire que dans la Rue industrielle.
  const interieur=(v,b,z,bas,q)=>ville.chambre(v,{z},b.etage??={X:b.X,bas:0,l:b.l},{...q,...bas?{}:{}});

  // --- Ce qui est en retrait : la terrasse du café, les étages de Respawn et de K-Verse ---------------------------
  const RETRAIT=2.2;
  function etage(v,b,nom,dx,l,piece){
    const X=b.X+dx,bas=5.25,h=mesures[nom]?.[3]||3.2;if(!mesures[nom])return;
    for(const s of [-1,1])flanc(v,b.cote,s<0?X+.02:X+l-.02,s,RETRAIT,P-1,bas,h-.05,{de:4.6,e:1});
    for(const [id,x,z] of b.toit||[]){const m=mesures[id];if(m&&planches.toits)pose(v,'toits',id,X+x,bas+h,RETRAIT+z,m[0]);}
    const o=b.haut??={X,bas,l};for(const q of piece||[])ville.chambre(v,{z:RETRAIT+.14},o,q);
    mur(v,'facades-c',nom,X,RETRAIT,bas,l,h+.3);
  }
  // Un garde-corps de fer au bord de la terrasse, posé derrière la corniche.
  function rampe(v,X0,X1,h,z,haut=.62,pas=1.45){
    const fer=ton(v,[52,46,56]),n=max(1,round((X1-X0)/pas));if(loin(v,vu(X0,z,v.eye),vu(X1,z,v.eye)))return;
    for(let i=0;i<=n;i++){const X=X0+(X1-X0)*i/n;barre(v,[[X,h-.4,z],[X,h+haut,z]],fer,.045);}
    for(const [q,e] of [[1,.055],[.62,.024],[.3,.024]])barre(v,[[X0,h+haut*q,z],[X1,h+haut*q,z]],fer,e);
  }

  // Une guirlande d'ampoules, de poteau en poteau, le long du garde-corps.
  function ampoules(v,X0,X1,h,z){
    const {c}=v,n=max(1,round((X1-X0)/2.4)),pt=(i,u)=>[X0+(X1-X0)*(i+u)/n,h-4*u*(1-u)*(.24+(calme.matches?0:.012*sin(v.t*.8+i))),z],fil=ton(v,[52,44,56]);if(loin(v,vu(X0,z,v.eye),vu(X1,z,v.eye)))return;
    for(let i=0;i<=n;i++){const X=X0+(X1-X0)*i/n;barre(v,[[X,h-1,z],[X,h+.03,z]],fil,.04);}
    for(let i=0;i<n;i++){barre(v,Array.from({length:9},(_,j)=>pt(i,j/8)),fil,.018);for(const u of [.14,.38,.62,.86]){const [X,H]=pt(i,u),x=vu(X,z,v.eye),y=pied(H,z)+5;v.glow(c,x,y,13,14,'#ffb765',.5-.4*v.l.day+.3*v.l.night);c.beginPath();c.ellipse(x,y,2.9,3.6,0,0,7);c.fillStyle=v.l.day>.6?'#fff0cf':'#fff2c6';c.fill();}}
  }
  // La guirlande bouge d'un point ou deux : tout le bord du toit garde son dessin un court instant.
  function toitplat(v,b,h){fige(v,'toit-'+b.id,b.X,.5,h-.5,b.l,2.3,w=>{rampe(w,b.X+.25,b.X+b.l-.25,h,.4,.6,1.5);ampoules(w,b.X+.3,b.X+b.l-.3,h+1.55,.7);},calme.matches?0:5);}
  const DERNIER={
    cafe(v,b){
      // Derrière le toit de la tour : ses deux murs. À droite, la terrasse et le mur du salon de thé.
      const T=[.336,3.52],Z=4.4,X=b.X;
      flanc(v,'c-cafe',X+T[0],-1,.02,Z,4.4,2.55,{de:4.6,e:1});
      const m=mesures['e-cafe'];
      if(m){flanc(v,'c-cafe',X+7.32,1,3.2,P-1,4.35,m[3]-.05,{de:4.6,e:1});const o=b.haut??={X:X+3.72,bas:4.35,l:3.6};for(const q of b.salon||[])ville.chambre(v,{z:3.34},o,q);mur(v,'facades-c','e-cafe',X+3.72,3.2,4.35,3.6,m[3]+.2);}
      flanc(v,'c-cafe',X+T[1],1,.02,Z,4.4,3.7,{de:4.1,e:1});
      terrasse(v,b);
      rampe(v,X+3.7,X+7.2,4.75,.3,.55,1.2);
    },
    respawn(v,b){etage(v,b,'e-respawn',.93,8.2,b.pieces);rampe(v,b.X+.25,b.X+b.l-.25,5.53,.35);},
    kverse(v,b){etage(v,b,'e-kverse',.95,7,b.pieces);rampe(v,b.X+.25,b.X+b.l-.25,5.53,.35);},
    // Sur les toits plats, une terrasse avec son garde-corps et sa guirlande.
    fashion(v,b){rampe(v,b.X+.2,b.X+b.l-.2,6.9,.4,.6,1.6);},
    market(v,b){toitplat(v,b,5.58);},karaoke(v,b){toitplat(v,b,5.58);},photo(v,b){toitplat(v,b,5.58);},
    arcade(v,b){flanc(v,'c-dance',b.X+7.2,1,1.3,P,6.2,1.1,{de:4.6,e:1});},
    restaurant(v,b){
      // Le bout du toit de tuiles : une pente devant, une pente derrière.
      for(const s of [-1,1]){const X=s<0?b.X:b.X+b.l;if(!relief.voit(v,[X,1],5.2,s,0,0))continue;const l=[[5,-.38],[5.62,1.15],[5.62,2.2],[5,3.63]],n=[74,80,94];
        // Le pignon de planches, puis la tranche du toit et ses tuiles rondes, un peu devant lui.
        relief.quad(v,l.map(([h,z])=>[X,h,z]),ton(v,[92,62,50]),.5);for(const h of [5.14,5.28,5.42])barre(v,[[X,h,-.35+(h-5)*2.42],[X,h,3.6-(h-5)*2.26]],ton(v,[62,42,38]),.02);
        const Y=X+s*.12,bord=l.map(([h,z])=>[Y,h+.05,z]);relief.quad(v,[...bord,...l.map(([h,z])=>[Y,h-.09,z]).reverse()],ton(v,n),.8);barre(v,bord,ton(v,[118,126,142]),.03);
        for(let i=0;i<3;i++)for(let j=0;j<(i===1?4:6);j++){const q=(j+.5)/(i===1?4:6),h=l[i][0]+(l[i+1][0]-l[i][0])*q,z=l[i][1]+(l[i+1][1]-l[i][1])*q,{c}=v,r=.05*k(z)*M;c.beginPath();c.ellipse(vu(Y,z,v.eye),pied(h-.02,z),r*.7,r,0,0,7);c.fillStyle=ton(v,[52,56,68]);c.fill();}}
    }
  };
  lieu.cafe.salon=[{salle:'salon',part:.1,vue:[.4,0,2.9,2.25],de:.2,a:3.5,bas:0,haut:2.45,p:3,cote:[168,112,64],plafond:[126,82,50],quoi:[['l-cafe',1.1,1.1],['l-cafe',2.6,1.3]]}];
  lieu.respawn.pieces=[{salle:'pc-bang',vue:[.45,.8,7.3,1.75],de:.3,a:7.9,bas:0,haut:2.65,p:4.4,cote:[52,46,104],plafond:[34,32,72],tubes:[1,3.4,5.8].flatMap(x=>[[x,1.2,1.3,'#79a6ff'],[x+.4,2.9,1.3,'#9a7bff']]),quoi:[['v-postes',1.9,1.3],['v-postes',5.8,1.3]]}];
  lieu.respawn.toit=[['toit-sortie',.8,3.4],['toit-antenne',5.9,2.2]];
  lieu.kverse.pieces=[{salle:'danse',vue:[.4,.8,6.2,1.65],de:.3,a:6.7,bas:0,haut:2.6,p:4.4,cote:[132,44,158],plafond:[74,26,104],spots:[1.2,2.8,4.4,6].flatMap(x=>[[x,1.2],[x,2.8]])}];
  lieu.kverse.toit=[['toit-clims',.7,2],['toit-bleu',4.6,2.6]];
  // Les pièces de l'étage, au-dessus des boutiques. vue : ce que laissent voir les vitres.
  const ETAGES={
    cafe:[.16,{salle:'bar-v',part:.3,vue:[1.36,5.5,1.75,1.5],de:.5,a:3.45,bas:4.75,haut:7.2,p:3,cote:[168,112,64],plafond:[126,82,50],quoi:[['l-cafe',1.7,.9],['l-cafe',2.8,1.2]]}],
    fashion:[.16,{salle:'salon',vue:[.55,3.68,5.75,2.45],de:.3,a:6.6,bas:3.35,haut:6.25,p:3.6,cote:[176,150,132],plafond:[150,130,120],spots:[1.2,2.6,4,5.4].flatMap(x=>[[x,1],[x,2.4]])}],
    music:[.16,{salle:'ongles',vue:[.6,3.68,5.75,2.45],de:.3,a:6.6,bas:3.35,haut:6.3,p:3.4,cote:[206,150,150],plafond:[186,150,140],quoi:[['l-papier',1.5,1.2],['l-papier',3.45,1.2],['l-papier',5.4,1.2]]}],
    arcade:[.16,{salle:'danse',vue:[.78,3.92,6.1,2.4],de:.4,a:7.1,bas:3.6,haut:6.4,p:4.4,cote:[84,70,150],plafond:[48,42,92],spots:[1.4,3,4.6,6.2].flatMap(x=>[[x,1.3],[x,3]])}],
    club:[.2,{salle:'billard',vue:[1.02,4.28,5.8,2.05],de:.6,a:7.2,bas:3.9,haut:6.5,p:4.6,cote:[96,40,112],plafond:[52,26,66],quoi:[['l-papier',2,1.3],['l-papier',5.6,1.3]]}]
  };
  // Les fonds dessinés pour cette rue remplacent les précédents dès qu'ils sont là.
  for(const [id,salle] of [['fashion','mur-style'],['music','mur-glow'],['arcade','mur-dance'],['cafe','mur-cafe'],['club','mur-club']])if(mesures[salle])Object.assign(ETAGES[id][1],{salle,atlas:'salles',part:id==='cafe'?.25:undefined});
  if(mesures['mur-the'])Object.assign(lieu.kverse.pieces[0],{salle:'mur-the',atlas:'salles',cote:[176,140,104],plafond:[140,104,76]});

  // --- Le couloir du Moon After Dark : une vraie pièce, avec ses arches de néon et la salle au bout ------------------
  const COULOIR={a:2.72,b:4.76,haut:2.72,z0:.3,z1:5.2};
  function couloir(v,b){
    const {c}=v,{a,b:d,haut,z0,z1}=COULOIR,A=b.X+a,B=b.X+d,x0=vu(b.X+2.827,0,v.eye),x1=vu(b.X+4.645,0,v.eye);if(loin(v,x0,x1))return;
    c.save();c.beginPath();c.rect(x0-1,pied(2.62,0)-1,x1-x0+2,pied(0,0)-pied(2.62,0)+2);c.clip();
    face(v,A,0,B-A,haut,z1,'#1c0f2c');auPlan(v,z1,c=>StreetGlass.club(c,(b.panneau)*PANNEAU,v.camera,v.view,v.l));
    const y=(h,z)=>pied(h,z),fond=(h,f)=>{const g=c.createLinearGradient(0,y(h,z0),0,y(h,z1));g.addColorStop(0,f[0]);g.addColorStop(1,f[1]);return g;};
    relief.quad(v,[[A,haut,z0-.4],[B,haut,z0-.4],[B,haut,z1],[A,haut,z1]],fond(haut,['#140b20','#3a1c56']),0);
    relief.quad(v,[[A,0,z0-.6],[B,0,z0-.6],[B,0,z1],[A,0,z1]],fond(0,['#2a1a30','#6a2c74']),0);
    for(const X of [A,B]){const m=vu(X,z0-.4,v.eye),n=vu(X,z1,v.eye);if(abs(m-n)<.4)continue;const g=c.createLinearGradient(m,0,n,0);g.addColorStop(0,'#1a1026');g.addColorStop(1,'#4c2468');relief.quad(v,[[X,0,z0-.4],[X,haut,z0-.4],[X,haut,z1],[X,0,z1]],g,0);}
    // Les deux battants, ouverts contre les murs du couloir.
    if(planches.club?.battant)for(const [X,s] of [[b.X+2.9,1],[b.X+4.57,-1]])pan(v,'club','battant',[X,X],0,.24,1.19,2.55,{face:s,part:s>0?[0,1]:[1,0],ombre:.08});
    // Quatre arches de néon, du fond vers nous. Leur lumière respire lentement, comme la musique.
    const doux=window.KoreaSigns?.isSoft();c.lineJoin='round';
    for(const [i,z] of [4.9,3.7,2.5,1.3].entries()){
      const g=vu(A+.07,z,v.eye),r=vu(B-.07,z,v.eye),t=y(haut-.08,z),s=y(.02,z),encre=i%2?'#45dcff':'#ff62cf',f=doux||calme.matches?.8:.78+.22*sin(v.t*1.5-i*.9);
      const arche=()=>{c.beginPath();c.moveTo(g,s);c.lineTo(g,t+(r-g)*.16);c.quadraticCurveTo(g,t,g+(r-g)*.16,t);c.lineTo(r-(r-g)*.16,t);c.quadraticCurveTo(r,t,r,t+(r-g)*.16);c.lineTo(r,s);c.stroke();};
      c.globalCompositeOperation='screen';c.strokeStyle=encre;for(const [large,force] of [[15,.13],[8,.24]]){c.globalAlpha=force*f;c.lineWidth=large*k(z);arche();}
      c.globalCompositeOperation='source-over';c.globalAlpha=.55+.45*f;c.lineWidth=3.2*k(z);arche();c.globalAlpha=.8;c.strokeStyle='#fff2ff';c.lineWidth=1.1*k(z);arche();c.globalAlpha=1;
      // Le sol ciré renvoie un peu de chaque arche.
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=.2*f;c.fillStyle=encre;c.beginPath();c.ellipse((g+r)/2,s,(r-g)*.45,5*k(z),0,0,7);c.fill();c.restore();
    }
    c.restore();
  }

  // --- Ce qui habille les façades : stores, lierre, fleurs, présentoirs -------------------------------------------------
  // [planche, dessin, u, h, z, taille, option]. u : le milieu, compté depuis le bord gauche du bâtiment. h : le bas. z<0 : devant la façade, z>0 : derrière la vitre ou sur le toit.
  // taille : 1 garde la vraie taille du dessin. option : 1 le retourne. Aucun objet ne cache une porte ni un nom.
  const HABITS={
    cafe:[['lierre','rosier',1.02,4.74,-.05,.94],['pots','bac1',4.35,4.7,.06,.8],['pots','bac2',6.35,4.7,.06,.8],['pots','hortensia1',7.02,0,-.38,.82],['pots','buisson',.2,0,-.34,.84]],
    fashion:[['pots','arbuste',.62,6.5,1.5,.8],['pots','hortensia2',2.1,6.55,1.2,.8],['pots','tropicale',3.6,6.55,1.6,.9],['lierre','guirlande',1.75,6.18,-.23,1],['lierre','lierre2',6.15,4.72,-.24,1],['pots','arbuste',.42,0,-.42,.84],['pots','hortensia3',6.5,0,-.42,.86]],
    music:[['lierre','roses',1.3,6.42,-.16,1],['lierre','roses',5.7,6.42,-.16,1,1],['pots','hortensia1',.36,0,-.62,.82],['pots','hortensia2',6.6,0,-.62,.82],...[.36,2.44,4.49,6.57].map(u=>['dehors','applique',u,4.72,-.14,1])],
    restaurant:[['pots','bambou',5.72,0,-.36,.86],['pots','tropicale',.32,0,-.36,.84],['cuisine','brochettes',1.35,1.65,-.14,.84],['cuisine','beignets',2.4,1.65,-.14,.84],['cuisine','tteokbokki',3.42,1.65,-.14,.84],['cuisine','affiche-pain',5.4,1.12,-.05,.74],['cuisine','lanterne-rouge',.72,2.6,-.5,1],['cuisine','lanterne-creme',3.95,2.6,-.5,1],['cuisine','lanterne-rouge',5.55,2.6,-.5,1]],
    market:[['lierre','lierre1',.55,3.92,-.24,.84],['lierre','lierre2',6.72,3.76,-.24,.84],['lierre','guirlande',2.5,5.04,-.2,.8],['pots','buisson',5.2,5.3,.5,1],['pots','hortensia1',.36,0,-.36,.86],['pots','hortensia2',6.86,0,-.36,.86],['dehors','chips1',2.02,0,-.34,.92],['dehors','chips2',5.6,0,-.34,.92],['dehors','applique',.4,2.35,-.1,1],['dehors','applique',6.86,2.35,-.1,1],['dehors','chevalet',7.62,0,-.5,.95]],
    karaoke:[['lierre','lierre1',.3,4.32,-.26,.66],['lierre','lierre2',5.2,4.2,-.26,.66],['pots','bac3',2.7,5.42,.2,.9],['dehors','parasol2',1.5,5.42,1.75,1],['dehors','terrasse',1.5,5.42,1.55,.95],['dehors','parasol2',4,5.42,1.75,1],['dehors','terrasse',4,5.42,1.55,.95],['pots','bambou',.92,0,-.34,.9],['pots','bambou',5,0,-.34,.9,1]],
    arcade:[['pots','buisson',.42,0,-.36,.95],['pots','bambou',6.86,0,-.36,.95]],
    photo:[['lierre','lierre1',.34,4.22,-.26,.7],['lierre','lierre2',5.76,4.1,-.26,.7],['lierre','touffe',3.1,5.1,-.2,.72],['pots','hortensia3',.36,0,-.36,.86],['pots','hortensia1',5.76,0,-.36,.86],['dehors','applique',.21,2.35,-.1,1],['dehors','applique',5.82,2.35,-.1,1],['dehors','poubelle',6.62,0,-.3,1]],
    respawn:[['lierre','lierre1',.5,3.86,-.3,.9],['lierre','lierre2',9.56,3.7,-.3,.9],['lierre','guirlande',3.1,5.04,-.22,.8],['lierre','touffe',7.4,5.06,-.22,.8],['pots','bac3',2.5,5.48,.1,.9],['pots','bac1',7.7,5.48,.1,.95],['pots','tropicale',.36,0,-.36,.9]],
    kverse:[['lierre','lierre1',.5,3.86,-.3,.9],['lierre','lierre2',8.4,3.7,-.3,.9],['pots','bac2',1.6,5.48,.1,1],['pots','bac1',7.3,5.48,.1,1],['lierre','roses',4.4,5.1,-.22,.72],['dehors','parasol1',4.45,5.45,1.3,.95],['dehors','terrasse',4.45,5.45,1.05,.95],['pots','hortensia2',8.55,0,-.36,.8]],
    club:[['lierre','lierre1',.42,5.86,-.4,.92],['pots','bambou',.3,0,-.36,.95],['pots','bambou',7.2,0,-.36,.95,1],['club','affiche-platine',1.52,.82,-.05,1],['club','affiche-casque',6.02,.82,-.05,1],['club','cone',1.52,2.5,-.3,.9],['club','cone',6.02,2.5,-.3,.9],['club','cylindre',2.5,1.72,-.1,1],['club','cylindre',5.02,1.72,-.1,1],['club','enseigne-club',7.86,3.5,.25,1]]
  };
  // Derrière les vitrines : ce que chaque commerçant met en avant, entre la vitre et sa boutique. Même façon d'écrire que HABITS.
  const ETALAGES={
    cafe:[['beaute','comptoir-cafe',1.72,.5,.8,.94],['beaute','gateaux',5.72,.36,.6,.86],...[.95,2.5,4.95,6.5].map(u=>['beaute',u<3?'abat-jour1':'abat-jour2',u,2.12,.9,1])],
    fashion:[['mode','mannequin1',.92,0,.7,1],['mode','mannequin5',1.58,0,1,1],['mode','cube-mode',2.22,0,.65,.9],['mode','mannequin3',4.62,0,.7,1],['mode','mannequin2',5.3,0,1,1],['mode','mannequin4',5.96,0,.7,1],
      ['mode','mannequin7',1.15,3.36,.7,1],['mode','mannequin8',1.85,3.36,1,1],['mode','portant',5.45,3.36,1.2,1]],
    music:[['beaute','presentoir1',1.56,0,.75,1],['beaute','presentoir2',5.3,0,.75,1.1],['beaute','presentoir2',1.5,3.4,1,1],['beaute','presentoir1',5.42,3.4,1,1],['beaute','lustre',3.46,5.1,1.1,1]],
    restaurant:[['cuisine','hotte',2.3,2.72,1.5,1.05],['cuisine','bocaux',3.45,1.66,.5,.9]],
    photo:[['beaute','rideau1',1.06,.42,.3,1.55],['beaute','rideau2',4.94,.42,.3,1.55]],
    respawn:[['jeux','fanion',1.3,2.05,.45,.95],['jeux','fanion',8.8,2.05,.45,.95],['jeux','boitier',1.7,.96,.5,.85],['jeux','boitier',3.2,.96,.5,.85],['jeux','chips-bas',7.35,.96,.55,.9],['jeux','frigo',8.6,.3,.9,1.05]],
    kverse:[['jeux','affiche1',1.28,1.88,.4,.8],['jeux','affiche2',2.2,1.88,.4,.8],['jeux','affiche3',3.06,1.88,.4,.8],['jeux','albums',2.15,.96,.6,.64],['jeux','peluches',6.3,.96,.6,.72],['jeux','affiche4',7.68,1.88,.4,.8]],
    club:[['club','boule',3.75,5.25,1.6,1],['club','bar-club',5.5,3.94,1.5,1.1],['club','enceinte',1.45,3.94,1.2,1],['club','pupitre',3.5,3.94,2,1]]
  };
  // Ce qui s'allume le soir : [hauteur de la lampe dans le dessin, rayon en mètres, couleur, force].
  const ECLATS={applique:[.5,.75,'#ffc276',.8],'abat-jour1':[.16,.62,'#ffc882',.6],'abat-jour2':[.16,.62,'#ffc882',.6],lustre:[.45,1.1,'#ffd490',.6],'lanterne-rouge':[.6,.7,'#ff7a4c',.75],'lanterne-creme':[.6,.7,'#ffd08a',.75],cone:[.1,1.5,'#ffb45e',.7],cylindre:[.5,.8,'#ffa650',.8],boule:[.4,1.2,'#7ce6ff',.45],'enseigne-club':[.5,1.3,'#4fd8d0',.5],albums:[.5,.9,'#ff9ae6',.3],peluches:[.6,1,'#c79aff',.35],frigo:[.6,1.1,'#8fd0ff',.35]};
  // Les deux ronds de néon rose du karaoké.
  function neons(v,b){
    const {c}=v,doux=window.KoreaSigns?.isSoft()||calme.matches;for(const u of [.93,4.98]){const z=-.09,x=vu(b.X+u,z,v.eye),y=pied(2.3,z),r=.23*M;if(loin(v,x-40,x+40))continue;
      const f=doux?.85:.86+.14*sin(v.t*1.1+u);c.save();c.lineCap='round';c.beginPath();c.arc(x+1.6,y+2.2,r,0,7);c.strokeStyle='rgba(16,10,24,.5)';c.lineWidth=5;c.stroke();
      c.globalCompositeOperation='screen';c.strokeStyle='#ff4fb4';for(const [l,a] of [[20,.1],[11,.2]]){c.globalAlpha=a*f*(.4+.6*v.lueur);c.lineWidth=l;c.beginPath();c.arc(x,y,r,0,7);c.stroke();}
      c.globalCompositeOperation='source-over';c.globalAlpha=1;c.lineWidth=4;c.strokeStyle='#ff6cc0';c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=1.5;c.strokeStyle='#ffe2f4';c.globalAlpha=.55+.45*f;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.restore();}
  }
  // Les stores : [dessin, u du bord gauche, h du bas, largeur, avancée, couleur du dessous].
  const STORES={cafe:['store-cafe',.32,2.78,6.72,1,[214,116,96]],restaurant:['store-kimchi',.44,3.12,5.32,1,[196,150,118]],market:['store-market',.82,3.18,5.55,1.05,[70,112,150]],photo:['store-memories',.46,3.14,5.2,1,[96,128,176]]};
  for(const [id,[nom,u,h,l,d,e]] of Object.entries(STORES)){
    const s=planches.auvents?.[nom],m=mesures[nom];if(!s)continue;const t=m[1],bord=[1,.8,.55,.32,0].map(q=>[h+t*q,u,u+l]);
    reliefs['store@'+id]=[{t:'a',r:[u,h,l,t],s,d,e,pr:[[h+t,.04],[h+t*.36,d-.03],[h,d]],bo:bord}];
  }
  function store(v,b){
    const o=STORES[b.id];if(!o||!reliefs['store@'+b.id])return;const [,u,h,l]=o,{c}=v;
    // L'ombre du store sur le mur, plus douce vers le bas.
    const x0=vu(b.X+u,0,v.eye),x1=vu(b.X+u+l,0,v.eye),y0=pied(h+.3,0),y1=pied(h-.95,0),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(28,18,40,.42)');g.addColorStop(.35,'rgba(28,18,40,.24)');g.addColorStop(1,'rgba(28,18,40,0)');c.fillStyle=g;c.fillRect(x0,y0,x1-x0,y1-y0);
    relief.mur(v,relief.cadre({A:[b.X-DEBORD,0],B:[b.X+b.l+DEBORD,0],x:[-DEBORD,b.l+DEBORD],h:[0,9]}),'auvents','store@'+b.id,()=>{},'objets');
  }
  // Une plante se balance à peine : le lierre depuis son accroche, un pot depuis son bord.
  function habit(v,b,[atlas,id,u,h,z,q=1,miroir],i){
    const m=mesures[id],box=planches[atlas]?.[id];if(!m||!box)return;const {c}=v,e=k(z)*M*q,L=m[0]*e,T=m[1]*e,x=vu(b.X+u,z,v.eye)-L/2,y=pied(h,z);if(loin(v,x-9,x+L+9))return;
    const vif=atlas==='lierre'||atlas==='pots',pend=atlas==='lierre',s=!vif||calme.matches?0:(pend?.016:-.012)*(vent((b.X+u)*M,v.t-i*.21,v.l)+.35*sin(v.t*1.25+i*1.9))*(.45+v.l.wind);
    if(!h)ombre(v,b.X+u,z,m[0]*q*.4,.34);
    c.save();
    // Seule la partie vivante bouge : le pot, posé, ne penche pas.
    const dessine=(y0,y1,s,ancre)=>{const n=y1-y0;c.save();if(s)c.transform(1,0,s,1,-s*ancre,0);if(miroir){c.translate(2*x+L,0);c.scale(-1,1);}c.drawImage(v.planche(atlas),box[0],box[1]+box[3]*y0,box[2],box[3]*n,x,y-T+T*y0,L,T*n);c.restore();};
    if(pend)dessine(0,1,s,y-T);else if(vif&&s){const p=id.startsWith('bac')?.6:.7;dessine(p-.004,1,0,0);dessine(0,p,s,y-T*(1-p));}else dessine(0,1,0,0);
    c.restore();
    const g=ECLATS[id];if(g&&v.lueur>.04)eclaire(v,b.X+u,h+m[1]*q*g[0],z,g[1]*q,g[2],g[3]*v.lueur);
  }
  // devant : ce qui est contre la façade ou sur le trottoir. Sinon, ce qui est derrière elle, sur le toit ou la terrasse.
  function habille(v,b,devant){const l=b.habits??=(HABITS[b.id]||[]).map((o,i)=>[o,i]).sort((a,b)=>b[0][4]-a[0][4]);for(const [o,i] of l)if(devant?o[4]<=.1:o[4]>.1&&o[3]>4)habit(v,b,o,i);}

  // --- Tout un bâtiment, du fond vers nous --------------------------------------------------------------------------
  function batiment(v,b){
    if(loin(v,vu(b.X-1.2,0,v.eye),vu(b.X+b.l+1.2,0,v.eye)))return;
    const {c}=v,left=b.panneau*PANNEAU,vitres=(quoi,...plus)=>StreetGlass[quoi](c,b.panneau,left,PANNEAU,1080,v.camera,v.view,v.l,...plus,b.id);
    // L'ombre du dedans : aucun jour ne passe entre une vitre et son cadre. Elle ne dépasse jamais de la façade.
    face(v,b.X+.06+b.bords[0],.02,b.l-.12-b.bords[0]-b.bords[1],min(b.H,b.id==='cafe'?4.6:9)-.1,0,'#17111a');if(b.id==='cafe')face(v,b.X+1.3,5.4,1.9,1.5,0,'#17111a');
    socle(v,b.X,b.l,0,.4,.9);
    if(b.id==='club')couloir(v,b);
    else vitres('depth',null);
    const e=ETAGES[b.id];if(e)ville.chambre(v,{z:e[0]},b.etage??={X:b.X,bas:0,l:b.l},e[1]);
    vitrine(v,b);
    if(b.id!=='club')vitres('shops',v.ciel);
    mur(v,b.atlas,b.mur,b.X,0,0,b.l,9);
    auPlan(v,-b.avance-.005,c=>KoreaSigns.enseigne(c,b.id,left,PANNEAU,1080,v.t));
    v.lune?.(b);store(v,b);if(b.id==='karaoke')neons(v,b);habille(v,b,true);
  }

  // --- Ce qui est posé entre les bâtiments, sur la place et dans la ruelle de derrière ----------------------------------
  // [X, z, quoi, hauteur en mètres]. Tout reste entre les murs de sa ruelle, et les deux files des passants (z=15,1 et 17,6) restent libres.
  const OBJETS=[
    [24.5,4.6,'bed',.98],[27.35,5.4,'bikes',1.03],[25.7,9.6,'books',2.15],[35.89,4.6,'bikes',1.03],
    [52.1,6.6,'terrace',2.15],[55.75,4.2,'bed',.98],[54.5,9.8,'bikes',1.03],[72.32,3.6,'bed',.95],
    [84.8,3.2,'bed',1],[87,7.7,'cart',2.2],[91.7,9.6,'terrace',2.15],[94.7,6.8,'terrace',2.2],[96.35,3.3,'bed',.98],[89.2,10.6,'bikes',1.03],[107.5,2.5,'bed',.95],
    [118.6,3.4,'bed',1],[124.1,9.9,'bed',1.05],[129.3,6.3,'bed',1],[131.4,8.7,'terrace',2.2],[134.6,9.8,'terrace',2.15],[138.2,7.2,'bikes',1.03],[139.9,10.2,'bed',1],[146.7,5.6,'bed',1.02],[148.6,8.8,'books',2.25],[152.4,9.4,'bed',1],[159.6,6,'bed',1],[163,9.2,'terrace',2.2],
    ...tous(-16,180,8.6,2).map((X,i)=>[X,...[[20.2,'bed',1],[13.1,'cart',2.2],[20.3,'bikes',1.03],[12.9,'bed',1.02],[19.9,'terrace',2.15],[20.1,'books',2.2],[13,'bikes',1.03]][i%7]]),
    ...tous(-12,176,13.4,0).map(X=>[X,19.3,'lamp',4.6])];
  const LARGEUR={cart:1.07,terrace:.95,books:1.1,bed:1.49,rail:1.83,bikes:1.77,lamp:.4};
  function objet(v,[X,z,quoi,haut]){
    const e=k(z)*M,x=vu(X,z,v.eye),r=haut*e*(LARGEUR[quoi]*.6+.2);if(loin(v,x-r,x+r)||z>P&&ville.cache(v,x-r,x+r,pied(haut+.3,z),z))return;
    // Le vendeur bouge à peine : son stand garde son dessin un court instant.
    if(quoi==='cart')repose(v,'gr-stand'+X,x,pied(0,z),haut*e,g=>v.objet(quoi,x,pied(0,z),haut*e,g),{large:2.2,haut:1.25,sous:.3,decale:X*.37,rythme:15});
    else v.objet(quoi,x,pied(0,z),haut*e);
  }
  // Un passant s'arrête au stand, commande, puis repart. Il continue sa route même quand on ne le voit pas.
  const CLIENTS=OBJETS.filter(o=>o[2]==='cart').map(([X,z],i)=>[X,z-.75,i]);
  function client(v,[X,z,i]){
    const vie=KoreaStreetLife,temps=(v.t+13*(6+i*5%12))%156,debut=82,fin=85.5,e=k(z)*M;
    const pas=KoreaDemarche.escale(temps,1.03,1.03*debut,fin-debut,.9)-1.03*debut,P0=X-.36+pas,x=vu(P0,z,v.eye),T=1.68*e;
    if(loin(v,x-70*e/M,x+70*e/M)||z>P&&ville.cache(v,x-40*e/M,x+40*e/M,pied(1.8,z),z))return;
    const attend=temps>=debut+.45&&temps<=fin+.45;
    const peint=g=>vie.marcheur(g,'client-stand'+i,'tan',x,pied(0,z),T,1,null,{sol:P0*e,bouge:!attend,lean:attend?.016:0,muet:true});
    repose(v,'gr-client'+i,x,pied(0,z),T,peint,{decale:i*.43,...z>P?{rythme:9,plein:2}:{}});
  }

  // --- Les arbres --------------------------------------------------------------------------------------------------------
  // Des cerisiers et des arbres au vert tendre : c'est le printemps. Chaque branche est à sa vraie distance, et aucune ne traverse un mur (arbres-relief.js).
  const libre=(a,b)=>({gauche:a+.12,droite:b-.12});
  const ARBRES=[
    {rose:1,tronc:'tronc1',X:-1.35,z:1.1,haut:6.4,bas:2.3,rx:2.3,rz:1.5,n:26,taille:1.3,gauche:-5,droite:1.05,devant:-.7},
    {rose:1,tronc:'tronc2',X:26.1,z:1.7,haut:7.2,bas:2.5,rx:2.45,rz:1.6,n:30,taille:1.3,...libre(23.354,28.647),devant:.2},
    {tronc:'tronc4',X:35.9,z:8.4,haut:5.6,bas:2.2,rx:.95,rz:1.2,n:18,taille:1,...libre(34.837,36.936)},
    {rose:1,tronc:'tronc1',X:53.95,z:1.6,haut:7,bas:2.5,rx:2.9,rz:1.6,n:32,taille:1.35,...libre(50.561,56.823),devant:.15},
    {tronc:'tronc4',X:72.3,z:8.2,haut:5.8,bas:2.3,rx:1.1,rz:1.2,n:18,taille:1.05,...libre(71.111,73.538)},
    {rose:1,tronc:'tronc2',X:90.45,z:1.7,haut:8.3,bas:2.7,rx:3.9,rz:2,n:40,taille:1.55,...libre(83.608,97.563),devant:0},
    {tronc:'tronc3',X:85.6,z:9.2,haut:7,bas:2.6,rx:1.9,rz:1.7,n:24,taille:1.25,...libre(83.608,97.563)},{tronc:'tronc3',X:95.6,z:9.6,haut:7.2,bas:2.6,rx:1.9,rz:1.7,n:24,taille:1.25,miroir:true,...libre(83.608,97.563)},
    {rose:1,tronc:'tronc4',X:107.1,z:9.2,haut:6.4,bas:2.4,rx:1.6,rz:1.5,n:22,taille:1.15,...libre(106.473,110.428)},
    {tronc:'tronc2',X:119.8,z:10,haut:7,bas:2.6,rx:2.1,rz:1.7,n:26,taille:1.3,gauche:118.1},{rose:1,tronc:'tronc1',X:128.3,z:10.4,haut:7,bas:2.6,rx:2.5,rz:1.7,n:28,taille:1.35},{tronc:'tronc3',X:136.4,z:10.6,haut:7.6,bas:2.7,rx:2.1,rz:1.7,n:26,taille:1.3},
    {rose:1,tronc:'tronc2',X:145.2,z:10.4,haut:7,bas:2.6,rx:2.4,rz:1.7,n:28,taille:1.35,miroir:true},{rose:1,tronc:'tronc1',X:151,z:1.2,haut:7.6,bas:2.6,rx:3.6,rz:2,n:38,taille:1.5,devant:-.8},{tronc:'tronc3',X:158.2,z:10.2,haut:7.2,bas:2.6,rx:2.1,rz:1.7,n:26,taille:1.3,miroir:true},{rose:1,tronc:'tronc2',X:166.5,z:9.6,haut:7,bas:2.6,rx:2.4,rz:1.7,n:26,taille:1.3},
    // Dans la ruelle de derrière, un petit arbre tous les treize mètres, entre les lampes.
    ...tous(-18.6,180,13.4,0).map((X,i)=>({rose:i%2,tronc:i%3?'tronc4':'tronc3',X,z:13.4,haut:5.4,bas:2.3,rx:1.5,rz:1,n:16,taille:1.1,devant:12.4,miroir:!!(i%2)}))];
  // Le côté de la tige de chaque branche et sa pente. Celles du bas des cerisiers retombent un peu.
  const BRANCHES={rose:{face:[[0,84],[0,72],[1,18],[-1,8]],bas:[[0,-8],[0,48],[1,18],[-1,8]],sombre:[[0,72],[1,18],[-1,8],[0,48]]},vert:{face:[[0,84],[0,70],[1,14],[-1,6]],bas:[[0,70],[1,14],[-1,6]],sombre:[[0,84],[0,70],[1,14],[-1,6]]}};
  const FORET=planches.arbres?Object.fromEntries(['rose','vert'].map(n=>[n,KoreaArbres(moteur,planches,mesures,'arbres',{branches:BRANCHES[n],prefixe:n+'-'})])):null;
  const PLANTES=FORET?ARBRES.map(({rose,...o},i)=>({foret:FORET[rose?'rose':'vert'],...FORET[rose?'rose':'vert'].plante({graine:i+2,...o}),bas:o.bas,rx:o.rx})):[];
  function arbre(v,o){
    const e=k(o.z)*M,x=vu(o.X,o.z,v.eye),r=(o.rayon+.5)*e;if(loin(v,x-r,x+r)||o.z>P&&ville.cache(v,x-r,x+r,pied(o.haut,o.z),o.z))return;
    const peint=v=>{ombre(v,o.X,o.z,.5,.3);ombrage(v,o.X,max(.6,o.z-.4),o.rx+.7);o.foret.dessine(v,o);};
    // Au fond, les feuilles ne bougent que d'un point : l'arbre garde son dessin un court instant.
    if(o.z>P)fige(v,'arbre'+o.X,o.X-o.rayon-.6,o.z,-.5,2*o.rayon+1.2,o.haut+1,peint,calme.matches?0:10);else peint(v);
    v.cime(x,pied((o.haut+o.bas)/2,o.z),(o.rx+.5)*e,(o.haut-o.bas)/2*e+8);
  }
  // La guirlande tendue entre K-Verse et le Moon After Dark, au-dessus du passage.
  function guirlande(v){
    const {c}=v,z=.7,A=[106.44,5.15],B=[110.46,5.75],pt=u=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-4*u*(1-u)*(1.05+(calme.matches?0:.015*sin(v.t*.72))),z];
    if(loin(v,vu(A[0],z,v.eye),vu(B[0],z,v.eye)))return;
    barre(v,Array.from({length:25},(_,i)=>pt(i/24)),ton(v,[44,36,52]),.034);
    for(let i=1;i<13;i++){const [X,h]=pt(i/13),x=vu(X,z,v.eye),y=pied(h,z);c.fillStyle='#3f3039';c.fillRect(x-2.4,y,4.8,7);v.glow(c,x,y+10,21,24,'#ffaf55',.67-.46*v.l.day+.2*v.l.night);c.beginPath();c.ellipse(x,y+10,3.8,5.2,0,0,7);c.fillStyle='#fff2c6';c.fill();}
  }
  // Les étages en retrait et les toits, du plus éloigné de l'œil au plus proche. Ils passent derrière les façades des voisins, qui sont peintes ensuite.
  function etages(v){
    const l=BATIMENTS.filter(b=>!loin(v,...volume(v,b))).sort((a,b)=>abs(monde(b.X+b.l/2)-v.eye)-abs(monde(a.X+a.l/2)-v.eye));
    for(const b of l){DERNIER[b.id]?.(v,b);habille(v,b,false);}
  }
  // Les murs de côté, puis tout ce qui est entre eux, du plus loin au plus proche.
  function ruelles(v){
    flancs(v);etages(v);
    const file=[...HongdaeDistrict.place(v,v.shade),[.7,()=>guirlande(v)]];
    for(const o of OBJETS)if(o[1]<P)file.push([o[1],()=>objet(v,o)]);
    for(const o of CLIENTS)if(o[1]<P)file.push([o[1],()=>client(v,o)]);
    for(const o of PLANTES)if(o.z<P)file.push([o.z,()=>arbre(v,o)]);
    for(const [,peint] of file.sort((a,b)=>b[0]-a[0]))peint();
  }
  const derriere=v=>[...OBJETS.filter(o=>o[1]>P).map(o=>[o[1],()=>objet(v,o)]),...CLIENTS.filter(o=>o[1]>P).map(o=>[o[1],()=>client(v,o)]),...PLANTES.filter(o=>o.z>P).map(o=>[o.z,()=>arbre(v,o)])];

  // --- Ceux que l'on voit chez les commerçants ------------------------------------------------------------------------------
  // Dans les dessins des façades, l'unité vaut 1/60,57 de mètre : KoreaStreetLife y dessine ceux qui sont derrière une vitre.
  const ART=PANNEAU/2172;
  function vitrine(v,b){auPlan(v,.16,c=>{const left=b.panneau*PANNEAU;c.translate(left,0);c.scale(ART,ART);KoreaStreetLife.vitrine(c,b.id,v.t,(v.eye-left)/ART);});
    for(const [i,o] of (ETALAGES[b.id]||[]).entries())habit(v,b,o,i);}
  function terrasse(v,b){
    const X=b.X+5.45,z=1.5,h=4.35,{c}=v,e=k(z)*ART;
    if(mesures.parasol1)pose(v,'dehors','parasol1',X-mesures.parasol1[0]/2,h,z+.35,mesures.parasol1[0]);
    if(mesures.gueridon)pose(v,'dehors','gueridon',X-mesures.gueridon[0]/2,h,z,mesures.gueridon[0]);
    const x=vu(X,z,v.eye),y=pied(h,z);if(!loin(v,x-90,x+90))repose(v,'gr-balcon',x,y,1.5*k(z)*M,g=>{g.save();g.translate(x,y);g.scale(e,e);KoreaStreetLife.balcon(g,v.t);g.restore();},{large:1.7,haut:1.2,sous:.3,rythme:20});
  }

  // --- Ce que la nuit et la pluie doivent savoir -----------------------------------------------------------------------
  // La silhouette pleine d'un bâtiment, à petite taille : elle cache les feuilles qui sont derrière elle et porte le trait de lune de son toit.
  const S=30,contours=new Map();
  function contour(b){
    let t=contours.get(b.id);if(t)return t;const m=mesures[b.mur],c=toile(round((b.l+2)*S),round(9*S)),pt=(x,h)=>[(x+1)*S,(9-h)*S],img=images[b.atlas],box=planches[b.atlas][b.mur];
    c.drawImage(img,...box,...pt(m[0],m[1]+m[3]),m[2]*S,m[3]*S);c.fillStyle='#000';const [x,y]=pt(.05,min(b.H,b.id==='cafe'?4.7:9)-.1);c.fillRect(x,y,(b.l-.1)*S,(min(b.H,b.id==='cafe'?4.7:9)-.1)*S);if(b.id==='cafe')c.fillRect(...pt(1.3,7),1.9*S,1.6*S);
    contours.set(b.id,t=c.canvas);return t;
  }
  const place=b=>[(b.X-1)*M,pied(9,0),(b.l+2)*M,9*M];

  // Où était l'œil à l'image d'avant.
  let dernier=0;
  // Les façades, puis ce qu'il faut pour la nuit : la silhouette de chaque bâtiment visible.
  const visibles=v=>BATIMENTS.filter(b=>!loin(v,vu(b.X-1.2,0,v.eye),vu(b.X+b.l+1.2,0,v.eye)));
  return {BATIMENTS,lieu,RUE,RUELLE,DERRIERE,SUITE,GENS,ETAGES,COULOIR,moteur,relief,ville,planches,mesures,reliefs,NOMS,M,P,
    images:NOMS.map(image),pret,regard:(c,time,camera,view)=>{const v=regard(c,842.8,time,camera,view);v.garde=true;v.vit=min(14,abs(v.eye-dernier));dernier=v.eye;return v;},OBJETS,ARBRES,PLANTES,LARGEUR,fond:v=>ville.peint(v,derriere(v)),ruelles,batiment,visibles,contour,place,auPlan,mur,flanc,rampe};
})();
