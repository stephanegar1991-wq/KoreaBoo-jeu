// Sodam Residence : le couloir et la chambre 104 de Hana, d'après les décors de Nadia.
// Tout est vu de face et posé en couches : le parc, le fond des renfoncements, le mur du couloir, les gens, puis la lumière.
// Unité : 1/180 de la hauteur de l'écran, comme dans room-depth.js. Les plans cotés sont dans Tests/maquettes-sodam.cjs.
(() => {
  'use strict';
  const calme=matchMedia('(prefers-reduced-motion: reduce)'),{sin,min,max,abs,round,ceil}=Math;
  const borne=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
  const images=new Map(),image=(nom,dossier='rooms/sodam/')=>{if(!images.has(nom))images.set(nom,Object.assign(new Image(),{src:'assets/'+dossier+nom+'.webp'}));return images.get(nom);};

  // oeil : la hauteur des yeux (1,50 m) à l'écran. metre : un mètre sur le mur du fond. recul : la distance de la caméra à ce mur.
  // etage : 0 au rez-de-chaussée. Le parc descend de 2,80 m à chaque étage, l'horizon reste à hauteur des yeux.
  const lieux={
    gosiwon:{large:796,oeil:59.8,metre:48.5,recul:7,etage:0,sortie:29,
      couches:['mur','accueil','escalier','cuisine','repas','buanderie','comptoir'],
      // Chaque renfoncement : son ouverture, puis la place de son dessin, plus large, qui glisse derrière.
      fonds:[
        {nom:'accueil',vide:[65,29.5,187,132.8],pose:[55,20,142,120],marge:9.5},
        {nom:'escalier',vide:[470,39,504,127],pose:[455,20,64,120],marge:9},
        {nom:'cuisine',vide:[521,29.5,675,132.8],pose:[511,20,174,120],marge:9.5,vitre:[623,38.5,670,82],ancre:.585,devant:{nom:'repas',pose:[613,26,67,110]}},
        {nom:'buanderie',vide:[687,29.5,787,132.8],pose:[677,20,120,120],marge:9.5}],
      comptoir:[61,54,106,84],
      // Plafonniers, appliques, petits spots, suspension, lampe du comptoir : place, portée, couleur, force.
      lampes:[...[68,200,332,464,596,728].map(x=>[x,8,74,'#ffe2b4',1]),
        [280,46,30,'#ffc477',.8],[372,46,30,'#ffc477',.8],
        [120,38,50,'#ffdba6',.62],[487,34,34,'#ffd296',.5],[562,40,46,'#ffdfae',.55],[646,60,38,'#ffcf8c',.85],[738,38,46,'#ffe6c2',.6],
        [81.6,75.6,20,'#ffcd86',.6]],
      // Le verre de chaque lampe, qui brille vraiment : place, taille, puis le renfoncement qu'il suit quand il glisse.
      verres:[...[68,200,332,464,596,728].map(x=>[x,6.4,9.8,2.7]),[81.6,75.6,3.6,3.6],[646.5,59.4,7.6,1.5,2,.55],
        ...[[0,85,120,158],[2,536,562,602],[3,705,738,772]].flatMap(([n,...xs])=>xs.map(x=>[x,32.4,3.3,1.1,n,1]))],
      reflets:[68,200,332,464,596,728],sol:134,
      jour:[.92,.93,.96],gris:[.78,.80,.87],or:[.86,.76,.69],nuit:[.585,.55,.60],allume:[.12,.62]},
    chambre:{large:452,oeil:68,metre:54.5,recul:7,etage:0,sortie:40,couches:['chambre'],fonds:[],
      vitre:[214,35,292,93],ancre:.45,
      lampes:[[226,9,150,'#ffe0b0',.74],[153,94,42,'#ffc374',1],[304.5,48,48,'#ffc77e',.95],[322,101,30,'#ffc070',.9],[362,46,34,'#fff0d8',.55]],
      verres:[[226.3,7.7,18.6,4.6],[305.2,48.6,3.9,6.6],[318.8,99.5,3.2,6.6]],
      reflets:[226],sol:152,
      jour:[.93,.945,.98],gris:[.72,.76,.86],or:[.86,.75,.68],nuit:[.54,.51,.62],allume:[.04,.66]}
  };

  // --- Le parc, derrière la résidence -------------------------------------------------------
  // L'allée et les bancs sont à 22 m du mur : 94 points du dessin y font un mètre, et le regard passe à 62 % de sa hauteur.
  const PARC={metres:23.1,horizon:.62,loin:22,pres:1.6,lanternes:[.0764,.3614,.64,.9245].map(u=>[u,.479])};
  // Une branche de cerisier tout près de la vitre, prise dans le feuillage de la rue.
  let brin;
  function branche(){
    const f=image('feuillage-printemps','residential/');if(brin||!f.naturalWidth)return brin;
    const k=f.naturalWidth/1254;brin=document.createElement('canvas');brin.width=420;brin.height=round(420*514/619);
    brin.getContext('2d').drawImage(f,0,0,619*k,514*k,0,0,brin.width,brin.height);return brin;
  }
  function parc(c,lieu,[x,y,X,Y],ancre,centre,l,t){
    const {oeil,metre,recul,etage}=lieu,milieu=(x+X)/2,ecart=calme.matches?0:centre-milieu;
    // Une chose à d mètres derrière le mur est vue recul/(recul+d) fois plus petite et suit la caméra d'autant.
    const vu=d=>{const k=recul/(recul+d);return {m:metre*k,dx:ecart*(1-k),sol:oeil+(1.5+2.8*etage)*metre*k};};
    const loin=vu(PARC.loin),pres=vu(PARC.pres),fond=image('parc');
    c.save();c.beginPath();c.rect(x,y,X-x,Y-y);c.clip();
    c.fillStyle='#a9d2f5';c.fillRect(x,y,X-x,Y-y);
    if(fond.naturalWidth){
      const w=PARC.metres*loin.m,h=w*fond.naturalHeight/fond.naturalWidth,haut=oeil+2.8*etage*loin.m-h*PARC.horizon,gauche=milieu-w*ancre+loin.dx;
      // Au bout du dessin, le parc continue en miroir : on n'en voit jamais la fin.
      const de=Math.floor((x-gauche)/w),a=Math.floor((X-gauche)/w);
      for(let n=de;n<=a;n++){c.save();c.translate(gauche+n*w,haut);if(n%2){c.translate(w,0);c.scale(-1,1);}c.drawImage(fond,0,0,w,h);c.restore();}
      c.save();c.globalCompositeOperation='multiply';
      const teinte=(couleur,force)=>{if(force>.005){c.globalAlpha=min(1,force);c.fillStyle=couleur;c.fillRect(x,y,X-x,Y-y);}};
      teinte('#ffd9b8',.55*l.morning);teinte('#ff9f63',.62*l.gold);teinte('#8d9db2',.62*l.over);teinte('#2a3568',.84*l.night);
      c.restore();
      if(l.night>.02)for(let n=de;n<=a;n++)for(const [u,v] of PARC.lanternes){
        const s=gauche+(n+(n%2?1-u:u))*w,b=haut+v*h,m=loin.m;if(s<x-30||s>X+30)continue;
        HongdaeWeather.halo(c,s,b,3.6*m,3.1*m,'#ffb457',.66*l.night);HongdaeWeather.halo(c,s,b,.5*m,.6*m,'#fff0c4',l.night);
        c.save();c.globalCompositeOperation='screen';c.globalAlpha=.9*l.night;c.fillStyle='#ffe3a6';c.beginPath();c.ellipse(s,b,.13*m,.2*m,0,0,7);c.fill();c.restore();
        HongdaeWeather.halo(c,s,b+2.6*m,3.4*m,.8*m,'#ffbd6b',.62*l.night);
      }
    }
    if(!etage){
      const dessin=branche(),vent=calme.matches?0:sin(t*.9)*(.25+l.wind),nuit=min(.86,.80*l.night+.25*l.over);
      if(dessin){
        const w=.95*pres.m,h=w*dessin.height/dessin.width;
        c.save();c.translate(X+3+pres.dx*.9,y+4);c.rotate(vent*.012);c.scale(-1,1);c.drawImage(dessin,0,0,w,h);c.restore();
      }
      // Le soir, la branche toute proche prend aussi la couleur de la nuit.
      if(nuit>.01){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=nuit*.42;c.fillStyle='#6a70a4';c.fillRect(x,y,X-x,Y-y);c.restore();}
    }
    // La vitre : la pluie dehors, le reflet chaud de la pièce la nuit, un éclat de ciel le jour.
    if(l.wet>.01){c.save();c.translate(x,y);c.scale(.2,.2);HongdaeWeather.windowRain(c,(X-x)/.2,(Y-y)/.2,t,l,x,.7);c.restore();}
    c.globalCompositeOperation='screen';
    const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,'#fff0d600');g.addColorStop(.36,'#fff0d6');g.addColorStop(.44,'#fff0d633');g.addColorStop(.47,'#fff0d6aa');g.addColorStop(.52,'#fff0d600');
    c.globalAlpha=.05+.07*l.night+.05*l.direct;c.fillStyle=g;c.fillRect(x,y,X-x,Y-y);
    if(l.flash>.002){c.globalAlpha=.6*l.flash;c.fillStyle='#d6ecff';c.fillRect(x,y,X-x,Y-y);}
    c.restore();
  }

  // --- La pièce --------------------------------------------------------------------------------
  // Ombre au bord d'une ouverture : le mur du couloir passe devant le renfoncement.
  function creux(c,[x,y,X,Y]){
    c.save();c.globalCompositeOperation='multiply';
    const bord=(a,b,A,B,w,h)=>{const g=c.createLinearGradient(a,b,A,B);g.addColorStop(0,'#3a2531');g.addColorStop(1,'#ffffff');c.globalAlpha=.5;c.fillStyle=g;c.fillRect(min(a,A),min(b,B),w,h);};
    bord(x,0,x+7,0,7,Y);bord(X,0,X-7,0,7,Y);
    c.restore();
    c.save();const h=c.createLinearGradient(0,y,0,y+9);h.addColorStop(0,'#2c1a2466');h.addColorStop(1,'#2c1a2400');c.fillStyle=h;c.fillRect(x,y,X-x,9);c.restore();
  }
  const glisse=(f,centre)=>calme.matches?0:borne((centre-(f.vide[0]+f.vide[2])/2)*.036,-f.marge,f.marge);
  function peint(c,shop,w,h,t,l,cam,vue,lens){
    const lieu=lieux[shop.id],e=h/180,g=cam/e,d=(cam+vue)/e,centre=(g+d)/2;
    c.save();c.imageSmoothingQuality='high';
    c.save();c.scale(e,e);
    // Sur un écran plus large que la chambre, la coupe du mur reste sombre de chaque côté.
    if(g<0||d>lieu.large){c.fillStyle='#1c141b';c.fillRect(g,0,d-g,180);}
    if(lieu.vitre)parc(c,lieu,lieu.vitre,lieu.ancre,centre,l,t);
    for(const f of lieu.fonds){
      if(f.vide[2]<g||f.vide[0]>d)continue;
      const dx=glisse(f,centre),[x,y,L,H]=f.pose,[a,b,A,B]=f.vide;
      c.save();c.beginPath();c.rect(a-.4,b-.4,A-a+.8,B-b+.8);c.clip();
      if(f.vitre){const [p,q,P,Q]=f.vitre;parc(c,lieu,[p+dx,q,P+dx,Q],f.ancre,centre,l,t);}
      c.drawImage(image(f.nom),x+dx,y,L,H);
      if(f.devant){const [p,q,P,Q]=f.devant.pose;c.drawImage(image(f.devant.nom),p+dx*.55,q,P,Q);}
      creux(c,f.vide);c.restore();
    }
    c.restore();
    RoomDepth.plate(c,image(shop.id==='chambre'?'chambre':'mur'),w,h,lens);
    // Les reflets du parquet sont peints dans le dessin : le soir, ils brillent un peu plus.
    c.scale(e,e);
    const force=lieu.allume[0]+(lieu.allume[1]-lieu.allume[0])*l.night+.12*l.over;
    c.save();c.beginPath();c.rect(g,lieu.sol,d-g,180-lieu.sol);c.clip();
    for(const x of lieu.reflets)if(x>g-20&&x<d+20){
      const X=lens?lens.project(x*e,160*e)/e:x;
      HongdaeWeather.halo(c,X,lieu.sol+15,26,24,'#ffc27c',.24*force);
    }
    c.restore();c.restore();
  }
  // Le comptoir et ses objets passent devant la personne qui tient l'accueil.
  function devant(c,shop,w,h){
    const pose=lieux[shop.id].comptoir;if(!pose)return;
    const e=h/180,[x,y,L,H]=pose;c.drawImage(image('comptoir'),x*e,y*e,L*e,H*e);
  }

  // --- La lumière --------------------------------------------------------------------------------
  // Une carte de lumière multiplie toute l'image, personnages compris : la pièce vit au rythme du ciel et des lampes.
  const carte=document.createElement('canvas'),p=carte.getContext('2d'),soleil=document.createElement('canvas'),s=soleil.getContext('2d');
  const rgb=v=>'rgb('+v.map(x=>round(255*borne(x,0,1))).join(',')+')',composantes=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  // Ce que donnent le ciel et les lampes à cette heure. Sans affichage, pour pouvoir être vérifié.
  function humeur(id,l){
    const lieu=lieux[id];let a=lieu.jour;
    const vers=(b,k)=>{a=a.map((v,i)=>mix(v,b[i],borne(k,0,1)));};
    vers(lieu.or,.9*l.gold);vers(lieu.gris,l.over*.9);vers(lieu.nuit,l.night);
    if(l.flash)vers([.95,.97,1],.5*l.flash);
    return {ambiance:a,lampes:min(.78,lieu.allume[0]+(lieu.allume[1]-lieu.allume[0])*l.night+.16*l.over+.12*l.gold)};
  }
  function ambiance(c,shop,w,h,t,l,cam,vue){
    const lieu=lieux[shop.id],e=h/180,g=cam/e,large=vue/e,{ambiance:a,lampes}=humeur(shop.id,l),doux=KoreaSigns.isSoft()?.8:1;
    const W=ceil(large/2)+1,H=91;if(carte.width!==W||carte.height!==H){carte.width=W;carte.height=H;}
    p.setTransform(1,0,0,1,0,0);p.globalCompositeOperation='source-over';p.globalAlpha=1;p.fillStyle=rgb(a);p.fillRect(0,0,W,H);
    p.setTransform(.5,0,0,.5,-g*.5,0);p.globalCompositeOperation='lighter';
    const tache=(x,y,rx,ry,couleur,force)=>{
      if(force<.004||x+rx<g||x-rx>g+large)return;
      p.save();p.translate(x,y);p.scale(rx,ry);const q=p.createRadialGradient(0,0,0,0,0,1),v=composantes(couleur).map(k=>round(255*k)).join(',');
      for(const [u,k] of [[0,1],[.3,.72],[.62,.28],[1,0]])q.addColorStop(u,'rgba('+v+','+k+')');
      p.globalAlpha=min(1,force);p.fillStyle=q;p.fillRect(-1,-1,2,2);p.restore();
    };
    for(const [x,y,r,couleur,k] of lieu.lampes){tache(x,y+r*.35,r,r*1.15,couleur,lampes*k);if(y<20)tache(x,158,r*.8,26,couleur,lampes*k*.55);}
    // Le jour entre par la fenêtre, puis tombe sur le lit, la table et le parquet. Le soleil tourne : la tache aussi.
    const vitres=[...(lieu.vitre?[[lieu.vitre,1,122,174]]:[]),...lieu.fonds.filter(f=>f.vitre).map(f=>{const dx=glisse(f,g+large/2),[x,y,X,Y]=f.vitre;return [[x+dx,y,X+dx,Y],.6,121,156];})];
    const taches=vitres.filter(([[x,,X]])=>l.direct>.01&&X+90>g&&x-90<g+large);
    if(taches.length){
      if(soleil.width!==W||soleil.height!==H){soleil.width=W;soleil.height=H;}
      s.setTransform(1,0,0,1,0,0);s.globalAlpha=1;s.fillStyle='#000';s.fillRect(0,0,W,H);s.setTransform(.5,0,0,.5,-g*.5,0);
      for(const [[x,,X],k,b,B] of taches){
        const m=(x+X)/2,dx=46*l.angle,q=s.createLinearGradient(0,b,0,B),v=composantes(l.gold>.35?'#ff9a55':'#ffe2ae').map(c=>round(255*c*.34*k*l.direct));
        for(const [u,f] of [[0,0],[.16,1],[.7,.8],[1,0]])q.addColorStop(u,'rgb('+v.map(c=>round(c*f)).join(',')+')');
        s.fillStyle=q;for(const [a,A] of [[x+3,m-1.5],[m+1.5,X-3]]){s.beginPath();s.moveTo(a+dx*.6,b);s.lineTo(A+dx*.6,b);s.lineTo(A+dx*1.4+(A-m)*.22,B);s.lineTo(a+dx*1.4+(a-m)*.22,B);s.closePath();s.fill();}
      }
    }
    for(const [[x,y,X,Y],k] of vitres){
      const m=(x+X)/2,L=X-x,ciel=.42*(1-l.night)*(1-.35*l.over)+.5*l.flash;
      tache(m,(y+Y)/2+8,L*1.5,92,l.gold>.4?'#ffc48e':'#e9f1ff',k*ciel);
      tache(m,(y+Y)/2,L*.9,50,'#6d86d8',k*.20*l.night);
    }
    c.save();c.scale(e,e);c.imageSmoothingEnabled=true;c.globalCompositeOperation='multiply';
    c.drawImage(carte,0,0,W,H,g,0,W*2,H*2);
    c.globalCompositeOperation='source-over';
    // Le soleil éclaircit ce qu'il touche au lieu de le blanchir : le bois reste du bois, la couverture reste noire.
    if(taches.length){c.globalCompositeOperation='color-dodge';c.drawImage(soleil,0,60,W,H-60,g,120,W*2,(H-60)*2);}
    // Une lampe allumée est la chose la plus claire de la pièce : son verre reprend sa lumière après la carte.
    c.globalCompositeOperation='screen';
    for(const [X,y,rx,ry,n,part] of lieu.verres){
      const x=X+(part?glisse(lieu.fonds[n],g+large/2)*part:0);if(x+rx<g||x-rx>g+large)continue;
      c.save();c.translate(x,y);c.scale(rx,ry);const q=c.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'#fff1cf');q.addColorStop(.8,'#ffdfa6');q.addColorStop(1,'#ffcf8600');
      c.globalAlpha=min(1,.12+1.15*lampes)*doux;c.fillStyle=q;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore();
    }
    c.globalCompositeOperation='source-over';
    // L'éclat des ampoules, par-dessus tout le reste.
    for(const [x,y,r,couleur,k] of lieu.lampes){
      if(x+r<g||x-r>g+large)continue;
      const f=(.10+.62*lampes)*k*doux;HongdaeWeather.halo(c,x,y,r*.34,r*.30,couleur,f);HongdaeWeather.halo(c,x,y+4,r*.95,r*.8,couleur,f*.26);
    }
    if(lieu.vitre&&l.direct>.01){const [x,y,X]=lieu.vitre;HongdaeWeather.shaft(c,(x+X)/2,y+6,46*l.angle,128,(X-x)*.95,l.gold>.35?'#ffb36b':'#fff0cf',.13*l.direct*doux);}
    c.restore();
  }

  const est=id=>Object.hasOwn(lieux,id);
  const ressources=id=>est(id)?[...lieux[id].couches.map(n=>image(n)),image('parc'),image('feuillage-printemps','residential/')]:[];
  // Hana passe de l'un à l'autre par la porte 104, sans repasser par la rue.
  const chambre={id:'chambre',name:'Chambre 104',ko:'104호',street:'residential',custom:true,parent:'gosiwon',spots:[0,0,0,-10],get image(){return image('chambre');},
    room:{npc:null,props:[
      {name:'Choisir une tenue',verbe:'S’habiller',type:'armoire',spot:110/452,marker:.42},
      {name:'Ouvrir le journal',verbe:'Ouvrir',type:'bureau',spot:174/452,marker:.52},
      {name:'Se reposer',verbe:'Se reposer',type:'lit',spot:262/452,marker:.57}]}};
  window.KoreaSodam={est,lieux,peint,devant,ambiance,humeur,ressources,chambre,parc:PARC,porte:418,rapport:id=>lieux[id]?.large/180};
})();
