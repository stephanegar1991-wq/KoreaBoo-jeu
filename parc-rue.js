// Le parc derrière la rue résidentielle, inspiré de l'ancienne voie ferrée de Yeonnam-dong.
// Une seule règle place tout : une chose posée à « y » sur le sol a la taille et la vitesse f=(y-HORIZON)/107.
// Au pied des façades, f vaut 1. Plus loin, tout est plus petit, plus haut sur l'image, et bouge moins vite.
// Les places (X) sont données dans le plan des façades, en pixels du décor : 71,5 pixels font un mètre.
(() => {
  'use strict';
  const {sin,cos,min,max,abs,floor,ceil,round,PI}=Math;
  const HORIZON=473,PIED=580,METRE=71.5,m=v=>v*METRE;
  const f=y=>(y-HORIZON)/(PIED-HORIZON),sol=k=>HORIZON+k*(PIED-HORIZON);
  // Où une chose placée à X, à la profondeur k, apparaît quand le regard est au-dessus de « eye ».
  const vu=(X,k,eye)=>eye+k*(X-eye);
  // Le contraire : quelle partie du parc se voit entre deux bords de l'écran.
  const portee=(k,eye,left,right)=>[eye+(left-eye)/k,eye+(right-eye)/k];
  // Dessiner quelqu'un comme s'il était devant les façades (pieds à 580) : il se retrouve à sa place dans le parc.
  const dans=(c,k,eye)=>{c.translate(eye*(1-k),HORIZON*(1-k));c.scale(k,k);};

  // L'allée part du trottoir, entre Bloom & Love et Paw Prints, et file jusqu'au fond du parc.
  const AXE=4255,ALLEE=130;
  // Chaque plan : sa profondeur, le bas du dessin, et combien de pixels de la rue fait un pixel du dessin d'origine.
  const plans={
    colline:{k:.012,bas:500,s:.34,decale:860},tours:{k:.024,bas:477,s:.55,decale:1000},quartier:{k:.0625,bas:481,s:.60,decale:900},immeubles:{k:.15,bas:489,s:.306},bordure:{k:.165,bas:494,s:.135,decale:420,trou:m(1.05)},lointain:{k:.18,bas:493,s:.27,decale:300,trou:m(4.3)},
    rideau:{k:.26,bas:502,s:.42,trou:m(4.1)},ronds:{k:.29,bas:504},cerisiers:{k:.31,bas:506},
    haie:{k:.35,bas:517,s:.25,trou:m(1.75)},mobilier:{k:.375,bas:513},promeneurs:{k:.385,bas:514.2},ginkgos:{k:.44,bas:520},
    ruisseau:{k:.50,bas:533.5,s:.33,decale:760},rails:{k:.75,bas:593,s:.33,decale:560},lisiere:{k:1,bas:581,s:.40}
  };
  // Le hasard est toujours le même : le parc ne change pas d'une visite à l'autre.
  const hasard=(n,graine=1)=>{const v=sin(n*127.1+graine*311.7)*43758.5453;return v-floor(v);};
  // Des arbres de part et d'autre de l'allée, puis à intervalles réguliers jusqu'au bout de la rue.
  function alignement(premier,pas,ecart,graine,de=-3600,a=9900){
    const l=[];
    for(const cote of [-1,1])for(let i=0;;i++){
      const X=AXE+cote*(premier+i*pas+(i?ecart*(hasard(i,graine+cote)*2-1):0));
      if(X<de||X>a)break;l.push({X,i,cote,n:hasard(i,graine*3+cote)});
    }
    return l.sort((p,q)=>p.X-q.X);
  }
  const ginkgos=alignement(m(5.1),m(8.1),m(.7),1).map(o=>({...o,id:'ginkgo'+floor(o.n*2.999),haut:m(13.6+1.8*hasard(o.X,4)),miroir:hasard(o.X,5)>.5}));
  const cerisiers=alignement(m(7.4),m(11.2),m(1.3),2).map(o=>({...o,id:'cerisier'+floor(o.n*1.999),haut:m(6.8+1.3*hasard(o.X,6)),miroir:hasard(o.X,7)>.5}));
  const ronds=alignement(m(4.3),m(8.7),m(1.6),3).map(o=>({...o,id:'rond'+floor(o.n*1.999),haut:m(5+1.4*hasard(o.X,8)),miroir:hasard(o.X,9)>.5}));
  const lampes=alignement(m(3.5),m(10.4),0,4),bancs=alignement(m(8.7),m(10.4),0,5).filter(o=>o.i%2===0||o.i%3===0);
  const immeubles=alignement(m(10.4),m(11.8),m(.9),6).map((o,i)=>({...o,id:(i*5+2)%6,miroir:false}));

  // --- Les dessins --------------------------------------------------------------------------
  // [x, y, largeur, hauteur, axe du pied] dans chaque planche, donnés par Tests/decors-parc.cjs.
  const planches={
    arbres:{ginkgo0:[0,0,443,927,206],ginkgo1:[449,0,449,920,225],ginkgo2:[904,0,443,917,202],cerisier0:[0,933,468,434,238],cerisier1:[474,933,499,434,236],rond0:[979,933,242,275,121],rond1:[1227,933,335,275,154]},
    bandes:{colline:[0,0,1303,96,0],lointain:[0,102,1347,248,0],rideau:[0,356,1911,352,0],haie:[0,714,1347,149,0],ruisseau:[0,869,1564,101,0],rails:[0,976,1694,156,0]},
    objets:{eteint:[0,0,105,480,52],allume:[111,0,105,480,52],banc:[222,0,298,174,149],azalee:[526,0,176,129,113],hortensia:[0,486,176,130,73],iris:[182,486,176,142,90],allee:[0,634,468,206,234]},
    immeubles:{b0:[0,0,196,309,98],b1:[202,0,186,184,93],b2:[394,0,202,381,101],b3:[602,0,196,229,98],b4:[804,0,200,180,100],b5:[1010,0,180,273,90]},
    'immeubles-soir':{},ville:{quartier:[0,0,1955,289,0],tours:[0,295,1955,221,0]},'ville-soir':{}
  };
  const images={};
  const resources=()=>Object.keys(planches).map(nom=>{images[nom]??=new Image();if(!images[nom].src)images[nom].src='assets/residential/parc/'+nom+'.webp';return images[nom];});
  const pret=()=>Object.keys(planches).every(nom=>images[nom]?.naturalWidth);
  const toile=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');};
  // Le soir de chaque planche, préparé une fois. Le verre du lampadaire allumé reste clair, les fenêtres des immeubles aussi.
  const nuits={};
  const teintes={colline:'#33406c',lointain:'#38456f',rideau:'#3a4874',haie:'#43507c',ruisseau:'#465384',rails:'#46537c'};
  function nuit(nom){
    if(nuits[nom])return nuits[nom];
    if(images[nom+'-soir'])return nuits[nom]=images[nom+'-soir'];
    const src=images[nom],c=toile(src.naturalWidth,src.naturalHeight);
    const teint=(x,y,l,t,ink)=>{c.fillStyle=ink;c.fillRect(x-1,y-1,l+2,t+2);};
    c.drawImage(src,0,0);
    c.globalCompositeOperation='multiply';
    for(const [id,[x,y,l,t]] of Object.entries(planches[nom])){
      if(nom!=='arbres'){teint(x,y,l,t,teintes[id]||'#4b5880');continue;}
      // Le bas des couronnes reçoit la lumière des lampadaires, la cime celle du ciel.
      const g=c.createLinearGradient(0,y,0,y+t);for(const [at,ink] of [[0,'#3a4776'],[.45,'#43507e'],[.66,'#6d6a78'],[1,'#5b5a72']])g.addColorStop(at,ink);
      teint(x,y,l,t,g);
    }
    c.globalCompositeOperation='destination-in';c.drawImage(src,0,0);c.globalCompositeOperation='source-over';
    if(nom==='objets'){
      const [x,y,l,t]=planches.objets.allume;c.save();c.beginPath();
      for(const [u,v] of [[13,65],[92,65],[80,128],[25,128]])c.lineTo(x+u,y+v);
      c.clip();c.drawImage(src,x,y,l,t,x,y,l,t);c.restore();
    }
    return nuits[nom]=c.canvas;
  }
  // L'image du moment : le jour, l'ombre qui monte, l'or du couchant et le gris de la pluie sur une seule toile,
  // refaite seulement quand la lumière change. « ombre » est la même que pour les maisons.
  const moments={};
  function moment(nom,{ombre=0,or=0,gris=0}){
    const cle=[ombre,or,gris].map(v=>round(v*28)).join();
    if(cle==='0,0,0')return images[nom];
    const src=images[nom],m=moments[nom]??={c:toile(src.naturalWidth,src.naturalHeight),cle:''};
    if(m.cle===cle)return m.c.canvas;
    const {c}=m,{width:w,height:h}=c.canvas,pose=(mode,alpha,quoi)=>{c.globalCompositeOperation=mode;c.globalAlpha=alpha;if(typeof quoi==='string'){c.fillStyle=quoi;c.fillRect(0,0,w,h);}else c.drawImage(quoi,0,0);};
    pose('copy',1,src);if(ombre>0)pose('source-over',ombre,nuit(nom));
    if(or>0)pose('multiply',.40*or,'#ffab86');
    if(gris>0)pose('source-over',.13*gris*(1-ombre),'#39405e');
    pose('destination-in',1,src);
    m.cle=cle;return c.canvas;
  }

  // --- La mise en place ---------------------------------------------------------------------
  const vent=(x,t,l)=>{const a=t-x*.0017;return (.53+.62*l.wind+.38*l.gust)*(.75*sin(1.43*a)+.35*sin(2.07*a+.3)+.19*sin(3.67*a+1));};
  function pose(c,image,[x,y,w,h,axe],X,bas,haut,miroir=false,penche=0){
    const s=haut/h;c.save();c.translate(X,bas);if(penche)c.transform(1,0,-penche/haut,1,0,0);if(miroir)c.scale(-1,1);
    c.drawImage(image,x,y,w,h,-axe*s,-haut,w*s,haut);c.restore();
  }
  // Une bande se répète sur toute la longueur du parc. « rang » : la partie du dessin à montrer, de haut en bas.
  function bande(c,image,id,plan,eye,left,right,rang=[0,1]){
    const box=planches.bandes[id]||planches.ville[id];if(!box)return;
    const [x,y,w,h]=box,large=2172*plan.s,e=large/w,haut=h*e,depart=eye*(1-plan.k)+AXE*plan.k-(plan.decale||0)*plan.s;
    const y0=plan.bas-haut+haut*rang[0],t=haut*(rang[1]-rang[0]);
    for(let i=floor((left-depart)/large);depart+i*large<right;i++)
      c.drawImage(image,x,y+h*rang[0],w,h*(rang[1]-rang[0]),depart+i*large-.35,y0,large+.7,t);
  }
  // Sauf devant l'allée : la vue y reste ouverte jusqu'au fond. Le bord de l'ouverture est arrondi comme un feuillage
  // et s'écarte vers le haut : on ne voit jamais une coupure droite.
  function ouverture(plan){
    if(plan.bord)return plan.bord;
    const p=plan.bord=new Path2D(),r=m(.5)*plan.k,pied=sol(plan.k)+m(.3)*plan.k,n=ceil((pied+60)/r);
    for(const cote of [-1,1]){
      for(let i=0;i<n;i++){
        const y=pied-i*r,x=plan.trou*plan.k+min(i*r*.30,m(2.2)*plan.k)+r*(.9*hasard(i,plan.k*90+cote)),h=r+.6;
        p.rect(cote<0?-9000:x,y-r,9000-x,h);const d=r*(.55+.4*hasard(i,plan.k*70-cote));p.moveTo(cote*x+d,y-r/2);p.arc(cote*x,y-r/2,d,0,2*PI);
      }
      p.rect(cote<0?-9000:plan.trou*plan.k,pied-.5,9000-plan.trou*plan.k,200);
    }
    return p;
  }
  function troue(c,plan,eye,left,right,dessine){
    const x=vu(AXE,plan.k,eye),large=(plan.trou+m(3))*plan.k;
    if(x+large<left||x-large>right)return dessine();
    c.save();c.translate(x,0);c.clip(ouverture(plan));c.translate(-x,0);dessine();c.restore();
  }
  // De part et d'autre de l'allée, la pelouse : des touffes d'herbe de plus en plus fines vers le fond.
  function pelouse(c,bandes,eye,left,right){
    const r=planches.bandes.rails,demi=m(5.2),h=r[3]*.205;
    for(let k=.172,i=0;k<.47;k*=1.075,i++){
      const a=vu(AXE-demi,k,eye),large=2*demi*k;if(a>right||a+large<left)continue;
      const e=2172*.40*k*1.15/r[2],w=min(r[2],large/e);
      c.drawImage(bandes,r[0]+(r[2]-w)*hasard(i,12),r[1],w,h,a,sol(k)+1.2-h*e,large,h*e);
    }
  }
  // L'allée est à plat : son dessin se couche vers le point de fuite. Trois morceaux semblables se suivent jusqu'à l'horizon.
  function allee(c,image,eye,morceaux){
    const [x,y,w,h]=planches.objets.allee,haut=f(507.6),t=PIED-507.6;
    for(const n of morceaux){
      const r=haut**n;c.save();c.translate(eye,HORIZON);c.scale(r,r);c.translate(AXE-eye,PIED-HORIZON);
      c.transform(ALLEE/w,0,(AXE-eye)/(PIED-HORIZON)*t/h,t/h,0,0);c.drawImage(image,x,y,w,h,-w/2,-h,w,h+.6);c.restore();
    }
  }
  function ombre(c,x,y,rx,ry,force){c.save();c.globalAlpha*=force;c.fillStyle='#1c2417';c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.restore();}

  // --- Le ciel ------------------------------------------------------------------------------
  // Le même que dans la grande rue : soleil, lune, étoiles et nuages. Ici, il descend jusqu'aux arbres.
  function ciel(ctx,camera,view,l,bas){
    const m=ctx.getTransform(),haut=-m.f/m.d;
    ctx.save();ctx.translate(camera,0);
    const g=ctx.createLinearGradient(0,haut,0,bas);
    for(const [at,ink] of [[0,'#86bdf0'],[.45,'#b3d8f8'],[.8,'#dcedfa'],[1,'#eef5f6']])g.addColorStop(at,ink);
    ctx.fillStyle=g;ctx.fillRect(-2,haut-4,view+4,bas-haut+70);
    HongdaeWeather.sky(ctx,camera*.2,view,l.time,l,KoreaDreamsAtmosphere.nuage,{haut,bas});
    ctx.restore();
  }

  // --- Les fils -----------------------------------------------------------------------------
  // Du poteau de l'entrée à celui du hanok, ils passent derrière les maisons et s'y accrochent là où on ne les voit pas.
  const appuis=[[-420,84],[41,108],[650,122],[1905,132],[2320,116],[4660,142],[5780,60],[6500,96]];
  function fils(c,left,right){
    c.save();c.lineCap='round';
    for(let i=1;i<appuis.length;i++){
      const [a,p]=appuis[i-1],[b,q]=appuis[i];if(b<left||a>right)continue;
      for(let j=0;j<3;j++){
        c.lineWidth=j?1:1.35;c.strokeStyle=j?'#382e2ca6':'#372c2acc';c.beginPath();c.moveTo(a,p+j*8);
        c.quadraticCurveTo((a+b)/2,(p+q)/2+j*8+(b-a)*(.030+.004*j),b,q+j*8);c.stroke();
      }
    }
    c.restore();
  }
  const allumage=l=>min(1,l.night*1.5+.75*l.gold+.55*l.over);
  function lampadaire(c,objets,x,pied,haut,lueur){
    pose(c,objets,planches.objets.eteint,x,pied,haut);
    if(lueur>.01){c.save();c.globalAlpha*=lueur;pose(c,objets,planches.objets.allume,x,pied,haut);c.restore();}
  }

  // L'air au ras des toits : il éclaircit le pied des immeubles lointains, plus encore le matin et sous la pluie.
  function brume(c,l,sombre,left,right,force){
    const g=c.createLinearGradient(0,372,0,486),clair=[226,238,243],soir=[96,96,146],or=[255,190,140],n=[0,1,2].map(i=>round((clair[i]+(soir[i]-clair[i])*sombre)*(1-.5*l.gold)+or[i]*.5*l.gold)).join(',');
    const a=force*(1+.5*l.morning+.45*l.wet)*(1-.35*sombre);g.addColorStop(0,`rgba(${n},0)`);g.addColorStop(1,`rgba(${n},${min(.8,a).toFixed(3)})`);
    c.fillStyle=g;c.fillRect(left-2,372,right-left+4,116);
  }

  // --- Le parc ------------------------------------------------------------------------------
  // « c » est dans les pixels du décor. « gens » : la vie du parc, dessinée à sa place, entre les lampadaires et les grands arbres.
  function peint(c,l,eye,left,right,{calme=false,ombre:sombre=0,gens}={}){
    if(!pret())return false;
    const t=calme?0:l.time,A=planches.arbres,O=planches.objets,h={ombre:sombre,or:l.gold,gris:l.over};
    // Les lampadaires s'allument au couchant et quand le ciel se couvre.
    const lueur=allumage(l),arbres=moment('arbres',h),bandes=moment('bandes',h),objets=moment('objets',h);
    const chaque=(liste,k,marge,trace)=>{const [a,b]=portee(k,eye,left,right),g=marge/k;for(const o of liste)if(o.X>a-g&&o.X<b+g)trace(o,vu(o.X,k,eye));};
    const plante=(liste,plan,force)=>chaque(liste,plan.k,240,(o,x)=>pose(c,arbres,A[o.id],x,plan.bas,o.haut*plan.k,o.miroir,calme?0:force*vent(o.X,t,l)));
    // Le fond : la colline, les grandes résidences, les toits du quartier, les petits immeubles, puis le rideau de verdure.
    // Rien ne cache la ville au bout de l'allée : c'est Séoul qui continue.
    bande(c,bandes,'colline',plans.colline,eye,left,right);
    const seoul=moment('ville',h);
    bande(c,seoul,'tours',plans.tours,eye,left,right);brume(c,l,sombre,left,right,.42);
    bande(c,seoul,'quartier',plans.quartier,eye,left,right);brume(c,l,sombre,left,right,.26);
    const herbe=c.createLinearGradient(0,HORIZON,0,540),dore=[1,.87,.81];
    const mele=(a,b)=>'rgb('+[0,1,2].map(i=>round((a[i]+(b[i]-a[i])*sombre)*(1-l.gold*(1-dore[i])))).join(',')+')';
    herbe.addColorStop(0,mele([170,198,150],[44,58,88]));herbe.addColorStop(.3,mele([142,180,98],[42,58,78]));herbe.addColorStop(1,mele([104,146,62],[40,54,66]));
    c.fillStyle=herbe;c.fillRect(left-2,HORIZON+2,right-left+4,PIED-HORIZON+2);
    if(planches.immeubles.b0){
      const sur=moment('immeubles',h),p=plans.immeubles;
      chaque(immeubles,p.k,150,(o,x)=>{const b=planches.immeubles['b'+o.id];pose(c,sur,b,x,p.bas,b[3]*p.s/.62);});
    }
    // Une haie ferme le parc avant la rue d'en face. L'allée la traverse.
    troue(c,plans.bordure,eye,left,right,()=>bande(c,bandes,'haie',plans.bordure,eye,left,right,[0,.868]));
    troue(c,plans.lointain,eye,left,right,()=>bande(c,bandes,'lointain',plans.lointain,eye,left,right));
    troue(c,plans.rideau,eye,left,right,()=>bande(c,bandes,'rideau',plans.rideau,eye,left,right));
    pelouse(c,bandes,eye,left,right);
    allee(c,objets,eye,[2,1]);
    plante(ronds,plans.ronds,1.2);
    plante(cerisiers,plans.cerisiers,1.9);
    // La haie s'ouvre devant l'allée. Les dalles de la promenade, elles, continuent d'un bout à l'autre.
    bande(c,bandes,'haie',plans.haie,eye,left,right,[.868,1]);
    troue(c,plans.haie,eye,left,right,()=>bande(c,bandes,'haie',plans.haie,eye,left,right));
    for(const [cote,id,dx,haut] of [[-1,'hortensia',1.95,.98],[1,'azalee',1.95,.92],[-1,'azalee',3,1.0],[1,'hortensia',3.1,1.06]])
      pose(c,objets,O[id],vu(AXE+cote*m(dx),plans.haie.k,eye),510.5,m(haut)*plans.haie.k,cote<0);
    allee(c,objets,eye,[0]);
    // Le mobilier de la promenade.
    const p=plans.mobilier;
    chaque(bancs,p.k,40,(o,x)=>{ombre(c,x,p.bas-.4,24,1.7,.26);pose(c,objets,O.banc,x,p.bas,m(.98)*p.k);});
    chaque(lampes,p.k,60,(o,x)=>{
      const haut=m(3.9)*p.k;ombre(c,x,p.bas,7,1.6,.3);lampadaire(c,objets,x,p.bas,haut,lueur);
      if(lueur>.03){const y=p.bas-haut*.795;HongdaeWeather.halo(c,x,y,46,46,'#ffc47a',.62*lueur);HongdaeWeather.halo(c,x,p.bas-1,62,9,'#ffc98a',.5*lueur);HongdaeWeather.halo(c,x,y-14,110,96,'#ffb866',.17*lueur);}
    });
    gens?.(c,eye,left,right);
    plante(ginkgos,plans.ginkgos,3.1);
    // Le ruisseau, la voie ferrée et l'herbe, jusqu'au trottoir. L'allée passe dessus.
    c.save();c.beginPath();c.rect(left-2,-60,right-left+4,PIED+62);c.clip();
    bande(c,bandes,'ruisseau',plans.ruisseau,eye,left,right);
    bande(c,bandes,'rails',plans.rails,eye,left,right);
    traversee(c,objets,eye);
    c.restore();
    if(lueur>.03){
      // L'eau garde un peu de la lumière des lampadaires.
      chaque(lampes,plans.ruisseau.k,60,(o,x)=>HongdaeWeather.halo(c,x,524,30,3.2,'#ffc98a',.42*lueur));
    }
    c.save();c.beginPath();c.rect(left-2,540,AXE-ALLEE*.5-left+2,42);c.rect(AXE+ALLEE*.5,540,right-AXE-ALLEE*.5+2,42);c.clip();
    const r=planches.bandes.rails;if(r){const s=plans.lisiere.s,large=2172*s,h=r[3]*.205,e=large/r[2];
      for(let i=floor(left/large);i*large<right;i++)c.drawImage(bandes,r[0],r[1],r[2],h,i*large-.35,PIED+1-h*e,large+.7,h*e);}
    c.restore();
    fils(c,left,right);
    return true;
  }
  // Devant la promenade, l'allée repasse au-dessus du ruisseau et des rails : une passerelle, puis des planches.
  function traversee(c,objets,eye){
    c.save();c.beginPath();c.rect(-1e5,517,2e5,70);c.clip();allee(c,objets,eye,[0]);c.restore();
  }
  // À l'entrée du parc, au bord du trottoir : deux lampadaires, le banc du couple et deux jardinières face à face.
  // Celle de gauche est peinte avec la rue ; celle de droite est son reflet, contre le mur de Paw Prints.
  const entree={lampes:[4040,4363],banc:4146,jardiniere:4444};
  // Le muret fleuri de Dream Books continue jusqu'à Sodam : le même dessin, vu dans l'autre sens.
  // Un hortensia planté devant évite de reconnaître le reflet.
  function muret(c,l,left,right,sombre,passage){
    const x=2582.6,w=78;if(!passage.day||right<x-w||left>x)return;
    c.save();c.translate(x,0);c.scale(-1,1);
    for(const [image,force] of [[passage.day,1],[passage.night,sombre]])if(image&&force>0){c.globalAlpha=force;c.drawImage(image,passage.recul,430,w,151,0,430,w,151);}
    c.restore();
    if(pret())pose(c,moment('objets',{ombre:sombre,or:l.gold,gris:l.over}),planches.objets.hortensia,x-39,533,56);
  }
  function seuil(c,l,left,right,sombre,rue){
    if(!pret()||right<AXE-420||left>AXE+420)return;
    const objets=moment('objets',{ombre:sombre,or:l.gold,gris:l.over}),lueur=allumage(l);
    for(const x of entree.lampes)lampadaire(c,objets,x,575,241,lueur);
    ombre(c,entree.banc,578,54,3,.34);pose(c,objets,planches.objets.banc,entree.banc,579,m(.9));
    c.save();c.translate(entree.jardiniere,0);c.scale(-1,1);
    c.drawImage(rue.day,881,430,132,151,0,430,132,151);
    if(sombre>0&&rue.night){c.globalAlpha=sombre;c.drawImage(rue.night,881,430,132,151,0,430,132,151);}
    c.restore();
  }
  // La part d'ombre, la même pour les maisons, le parc et les fenêtres de Sodam.
  const penombre=({night,day,morning,over})=>night+(1-night)*(.36*(1-day)*(1-.5*morning)+.21*over);
  window.KoreaParc={HORIZON,PIED,METRE,AXE,ALLEE,plans,planches,f,sol,vu,portee,ginkgos,cerisiers,ronds,lampes,bancs,immeubles,entree,appuis,resources,pret,dans,ciel,peint,muret,seuil,moment,penombre};
})();
