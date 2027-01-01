// Le ciel de tous les quartiers, la part d'ombre du soir, et les planches communes : arbres, haie et grande ville au loin.
// Le Playground et la Rue industrielle s'en servent encore. Le parc de la rue résidentielle, lui, est construit en volume dans parc-calme.js.
// Une seule règle place tout dans cette rue : une chose posée à « y » sur le sol a la taille et la vitesse f=(y-HORIZON)/107. Au pied des façades, f vaut 1.
// Les places (X) sont données dans le plan des façades, en points du dessin de la rue : 60,573 points font un mètre.
(() => {
  'use strict';
  const {min,round}=Math;
  const HORIZON=473,PIED=580,METRE=60.573,AXE=4255;
  const f=y=>(y-HORIZON)/(PIED-HORIZON),sol=k=>HORIZON+k*(PIED-HORIZON);
  // Où une chose placée à X, à la profondeur k, apparaît quand le regard est au-dessus de « eye ».
  const vu=(X,k,eye)=>eye+k*(X-eye);
  // Le contraire : quelle partie du parc se voit entre deux bords de l'écran.
  const portee=(k,eye,left,right)=>[eye+(left-eye)/k,eye+(right-eye)/k];
  // Dessiner quelqu'un comme s'il était devant les façades (pieds à 580) : il se retrouve à sa place dans le parc.
  const dans=(c,k,eye)=>{c.translate(eye*(1-k),HORIZON*(1-k));c.scale(k,k);};

  // --- Les dessins --------------------------------------------------------------------------
  // [x, y, largeur, hauteur, axe du pied] dans chaque planche, donnés par Tests/decors-parc.cjs.
  const planches={
    arbres:{ginkgo0:[0,0,443,927,206],ginkgo1:[449,0,449,920,225],ginkgo2:[904,0,443,917,202],cerisier0:[0,933,468,434,238],cerisier1:[474,933,499,434,236],rond0:[979,933,242,275,121],rond1:[1227,933,335,275,154]},
    bandes:{colline:[0,0,1303,96,0],lointain:[0,102,1347,248,0],rideau:[0,356,1911,352,0],haie:[0,714,1347,149,0],ruisseau:[0,869,1564,101,0],rails:[0,976,1694,156,0]},
    ville:{quartier:[0,0,1955,289,0],tours:[0,295,1955,221,0]},'ville-soir':{}
  };
  const images={};
  const resources=()=>Object.keys(planches).map(nom=>{images[nom]??=new Image();if(!images[nom].src)images[nom].src='assets/residential/parc/'+nom+'.webp';return images[nom];});
  const pret=()=>Object.keys(planches).every(nom=>images[nom]?.naturalWidth);
  const toile=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');};
  // Le soir de chaque planche, préparé une fois. Les fenêtres de la ville restent claires.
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
    return nuits[nom]=c.canvas;
  }
  // L'image du moment : le jour, l'ombre qui monte, l'or du couchant et le gris de la pluie sur une seule toile,
  // refaite seulement quand la lumière change. « ombre » est la même que pour les maisons.
  const moments={};
  function moment(nom,{ombre=0,or=0,gris=0}){
    const cle=[ombre,or,gris].map(v=>round(v*28)).join();
    const src=images[nom],m=moments[nom]??={c:null,cle:''};
    // Une seule planche change de lumière par image (lumiere.js) : en attendant son tour, elle garde celle d'avant.
    if(!KoreaLumiere.refait(m,m.cle!==cle,'planche',1,[src]))return m.cle==='0,0,0'?src:m.c.canvas;
    m.cle=cle;if(cle==='0,0,0')return src;
    m.c??=toile(src.naturalWidth,src.naturalHeight);
    const {c}=m,{width:w,height:h}=c.canvas,pose=(mode,alpha,quoi)=>{c.globalCompositeOperation=mode;c.globalAlpha=alpha;if(typeof quoi==='string'){c.fillStyle=quoi;c.fillRect(0,0,w,h);}else c.drawImage(KoreaLumiere.lue(quoi),0,0);};
    pose('copy',1,src);if(ombre>0)pose('source-over',ombre,nuit(nom));
    if(or>0)pose('multiply',.40*or,'#ffab86');
    if(gris>0)pose('source-over',.13*gris*(1-ombre),'#39405e');
    pose('destination-in',1,src);
    return c.canvas;
  }

  // --- Le ciel ------------------------------------------------------------------------------
  // Le même que dans la grande rue : soleil, lune, étoiles et nuages. Ici, il descend jusqu'aux arbres.
  // azur : le bleu du jour, le même pour tous les quartiers, grande rue comprise (street-atmosphere.js).
  function azur(ctx,haut,bas){
    const g=ctx.createLinearGradient(0,haut,0,bas);
    for(const [at,ink] of [[0,'#86bdf0'],[.45,'#b3d8f8'],[.8,'#dcedfa'],[1,'#eef5f6']])g.addColorStop(at,ink);
    return g;
  }
  function ciel(ctx,camera,view,l,bas){
    const m=ctx.getTransform(),haut=-m.f/m.d;
    ctx.save();ctx.translate(camera,0);
    ctx.fillStyle=azur(ctx,haut,bas);ctx.fillRect(-2,haut-4,view+4,bas-haut+70);
    HongdaeWeather.sky(ctx,camera*.2,view,l.time,l,KoreaDreamsAtmosphere.nuage,{haut,bas});
    ctx.restore();
  }

  // La part d'ombre, la même pour les maisons, le parc et les fenêtres de Sodam.
  const penombre=({night,day,morning,over})=>night+(1-night)*(.36*(1-day)*(1-.5*morning)+.21*over);
  window.KoreaParc={HORIZON,PIED,METRE,AXE,planches,f,sol,vu,portee,resources,pret,dans,azur,ciel,moment,penombre};
})();
