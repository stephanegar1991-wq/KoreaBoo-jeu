// A single projection for the entire shop, in the coordinates of the
// street painting. Glass, reflections and the street are separate passes.
window.FacadeDepth=(()=>{
  'use strict';
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const rooms=new Map(),views=new Map();
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  // Horizontal framing in the 540 x 180 interior survey, street sill.
  const fronts={
    // La rue résidentielle : la partie de la pièce que l'on voit en face de sa vitrine.
    furniture:[296,580],apartments:[176,580],realty:[345,580],'local-market':[298,580],gym:[301,580],gosiwon:[126,549],
    stationery:[300,580],flowers:[290,580],pets:[300,580],'local-restaurant':[268,580]
  };
  // Les boutiques de Hongdae montrent leur vraie salle, meuble par meuble : vitrine-volume.js.
  // Une seule règle, la même que pour la rue. Tout ce qui s'éloigne va vers l'horizon H, en face de l'œil.
  // r : la taille du mur du fond, comparée à la façade (1 = contre la vitre). Plus r est petit, plus la pièce est profonde.
  // oeil et pied : l'horizon et le bas du mur, dans le dessin de la pièce (540 x 180). de, a : la partie du mur visible de la rue ;
  // la porte vitrée de la pièce, à gauche, n'en fait jamais partie. mur : une colonne de mur nu, qui sert à peindre les côtés (ton : plus sombre).
  // SOL : le pied des façades. Le sol des boutiques est au niveau du trottoir ; le seuil et les soubassements en cachent le bord.
  const HAUTEUR=660*724/1080,H=HAUTEUR,SOL=565;
  // La rue résidentielle a son propre horizon et son propre pied de façade. L'entrée de Sodam est en haut de trois marches.
  const CALME={H:473,sol:580};
  const boites={
    furniture:{...CALME,r:.64,oeil:50,pied:131,de:52,a:539,mur:198,bois:true},
    apartments:{...CALME,r:.62,oeil:50.5,pied:131,de:52,a:258,mur:156,bois:true},
    realty:{...CALME,r:.64,oeil:49,pied:133,de:209,a:538,mur:212,bois:true},
    'local-market':{...CALME,r:.64,oeil:59.7,pied:142.5,de:52,a:539,mur:53},
    gym:{...CALME,r:.62,oeil:58,pied:139.4,de:52,a:539,mur:279},
    gosiwon:{...CALME,sol:549,r:.68,oeil:73.7,pied:133.7,de:56,a:539,mur:208,bois:true},
    stationery:{...CALME,r:.64,oeil:47.5,pied:124,de:50,a:539,mur:52,bois:true},
    flowers:{...CALME,r:.64,oeil:46.4,pied:122.4,de:51,a:539,mur:536},
    pets:{...CALME,r:.66,oeil:42,pied:128.6,de:57,a:539,mur:58,bois:true},
    'local-restaurant':{...CALME,r:.64,oeil:43.7,pied:132,de:62,a:539,mur:174,bois:true}
  };
  function chambre(pane,room,eye){
    const {x,w}=pane,b=room.boite,cx=x+w*.5,h=b.H??H,sol=b.sol??SOL,f=(sol-h)/(b.pied-b.oeil),s=f*b.r;
    const ecart=quiet.matches?0:clamp(eye-cx,-760,760);
    return {f,s,base:cx-room.focus*s,top:h-b.oeil*s,floor:sol,width:540*s,height:180*s,seam:h+(sol-h)*b.r,
      shift:ecart*(1-b.r),oeil:cx+ecart,face:g=>cx+(g-room.focus)*f};
  }
  // Les couleurs viennent du dessin de la pièce, à la même heure : le mur nu ligne par ligne, puis le sol.
  const palettes=new Map(),LARGE=270,HAUT=90,RANGS=45;
  let loupe;
  const encre=(v,k=1)=>'rgb('+v.map(n=>Math.round(clamp(n*k,0,255))).join(',')+')';
  function palette(id,image,heure,b){
    const cle=id+heure;let p=palettes.get(id);
    if(p?.cle===cle)return p;
    const pied=Math.round(b.pied*RANGS/90),bas=Math.ceil(RoomDepth.seam(id)*HAUT)+1;
    p={cle,mur:Array.from({length:pied},()=>[150,132,128]),sol:Array.from({length:HAUT-bas},()=>[128,112,112])};
    try{
      if(!loupe){loupe=document.createElement('canvas');loupe.width=LARGE;loupe.height=HAUT;loupe=loupe.getContext('2d',{willReadFrequently:true});loupe.imageSmoothingQuality='medium';}
      loupe.drawImage(image,0,0,LARGE,HAUT);
      const d=loupe.getImageData(0,0,LARGE,HAUT).data,lis=(x,y)=>[0,1,2].map(i=>d[(y*LARGE+x)*4+i]),milieu=l=>l.sort((m,n)=>m-n)[l.length>>1];
      const u=Math.round(b.mur/2);
      const nu=p.mur.map((_,i)=>lis(u,Math.min(HAUT-1,i)));
      // Une feuille ou une lampe devant le mur ne doit pas y laisser de trait : on garde la couleur la plus fréquente autour.
      p.mur=nu.map((v,i)=>i<3||i>=pied-2?v:[0,1,2].map(k=>milieu(nu.slice(Math.max(3,i-5),Math.min(pied-2,i+6)).map(m=>m[k]))));
      p.sol=p.sol.map((_,i)=>{const rang=[];for(let x=Math.round(b.de/2)+2;x<b.a/2-2;x+=3)rang.push(lis(x,bas+i));return [0,1,2].map(k=>milieu(rang.map(v=>v[k])));});
    }catch{}
    p.bas=bas*2;palettes.set(id,p);return p;
  }
  function boite(c,room,pane,v,light){
    const {shop}=room,b=room.boite,H=b.H??HAUTEUR,id=shop.id,image=shop.custom?Venues.vue(shop,light):ShopInteriors.vue(id,light);
    const W=image.naturalWidth||image.width,G=(image.naturalHeight||image.height)-4,k=G/180,jour=KoreaLumiere.jour(light);
    const p=palette(id,image,shop.custom&&!shop.nuit?0:Math.round(jour*20),b);
    const {s,top,oeil,shift,floor}=v,gauche=pane.x-2,droite=pane.x+pane.w+2,haut=pane.y-2,bas=Math.max(floor,pane.y+pane.h)+2;
    const g=v.base+b.de*s+shift,d=v.base+b.a*s+shift,mur=top+p.bas*s;
    // Le sol : ses couleurs, rang par rang, puis le reflet du fond, qui reste toujours droit.
    const sol=c.createLinearGradient(0,mur,0,top+180*s);
    p.sol.forEach((t,i)=>{if(i%4===0||i===p.sol.length-1)sol.addColorStop(i/(p.sol.length-1),encre(t));});
    c.fillStyle=sol;c.fillRect(gauche,mur-1,droite-gauche,bas-mur+2);
    c.save();c.beginPath();c.rect(gauche,mur,droite-gauche,bas-mur);c.clip();
    c.globalAlpha=b.bois?.15:.21;c.translate(0,2*mur);c.scale(1,-1);
    c.drawImage(image,b.de*W/540,2+(p.bas-52)*k,(b.a-b.de)*W/540,52*k,g,mur-52*s,d-g,52*s);c.restore();
    // Les joints du sol : les uns vont vers l'horizon, les autres sont parallèles à la vitrine.
    const pose=(X,t)=>oeil+(X-oeil)*t,ligne=t=>H+(floor-H)*t,metre=(floor-H)/1.52;
    c.lineWidth=.7;c.strokeStyle='#22151f';c.globalAlpha=b.bois?.12:.2;c.beginPath();
    const pas=metre*(b.bois?1.9:.9),G0=v.face(b.de),D0=v.face(b.a);
    for(let X=G0;X<=D0;X+=pas){c.moveTo(pose(X,b.r),ligne(b.r));c.lineTo(pose(X,1.12),ligne(1.12));}
    for(let z=0;z<(b.bois?20:7);z++){const y=ligne(1/(1+z*(1/b.r-1)/(b.bois?20:7)));if(y>mur)c.moveTo(gauche,y),c.lineTo(droite,y);}
    c.stroke();c.globalAlpha=1;
    // Le plafond, plus sombre en venant vers la rue.
    if(top>haut){
      const ciel=c.createLinearGradient(0,top,0,haut);ciel.addColorStop(0,encre(p.mur[1],.74));ciel.addColorStop(1,encre(p.mur[1],.42));
      c.fillStyle=ciel;c.fillRect(gauche,haut,droite-gauche,top-haut+1);
      const Y=(top-H)/b.r;c.strokeStyle='#120d18';c.globalAlpha=.3;c.beginPath();
      for(let X=G0;X<=D0;X+=metre*1.2){c.moveTo(pose(X,b.r),top);c.lineTo(pose(X,1.3),H+Y*1.3);}
      for(const t of [.8,.92])if(t>b.r){c.moveTo(gauche,H+Y*t);c.lineTo(droite,H+Y*t);}
      c.stroke();c.globalAlpha=1;
    }
    // Le mur du fond et ses meubles, vus de face.
    c.drawImage(image,b.de*W/540,2,(b.a-b.de)*W/540,p.bas*k,g,top,d-g,p.bas*s);
    // L'écran du Core Fit montre le même exercice, vu de la rue ou de la salle : même horloge des deux côtés.
    if(id==='gym'&&window.KoreaCoach){c.save();c.beginPath();c.rect(g,top,d-g,p.bas*s);c.clip();c.translate(v.base+shift,top);KoreaCoach.peint(c,540*s,180*s,light.time||0,quiet.matches);c.restore();}
    // Les murs de côté : le même mur nu, prolongé jusqu'à la façade. Chaque ligne va vers l'horizon.
    for(const [coin,X,sens] of [[g,G0,-1],[d,D0,1]]){
      if(sens<0?coin<=gauche||X>=oeil:coin>=droite||X<=oeil)continue;
      const bout=pose(X,1.25),n=p.mur.length,bord=(i,t)=>H+(i*180/HAUT*(HAUT/RANGS/2)-b.oeil)*v.f*t;
      const plan=(i,j)=>{c.beginPath();c.moveTo(coin,bord(i,b.r));c.lineTo(bout,bord(i,1.25));c.lineTo(bout,bord(j,1.25));c.lineTo(coin,bord(j,b.r));c.closePath();};
      // Chaque bande va jusqu'en bas : la suivante la recouvre, et aucun trait ne reste entre deux bandes.
      for(let i=0;i<n;i++){if(i&&p.mur[i].every((t,q)=>t===p.mur[i-1][q]))continue;c.fillStyle=encre(p.mur[i],.93*(b.ton||1));plan(i,b.pied/2);c.fill();}
      // Des moulures sobres : elles montrent la profondeur du mur, qui sans elles paraît vide.
      c.lineWidth=.9;
      for(const [encreLigne,force,ecart] of [['#20141f',.2,0],['#fff4e2',.2,1.1]]){
        c.strokeStyle=encreLigne;c.globalAlpha=force;c.beginPath();
        for(let q=0;q<3;q++)for(const [y1,y2] of [[.09,.50],[.66,.91]]){
          const [t1,t2]=[q+.12,q+.88].map(z=>1/(1+z/3*(1/b.r-1))),[i1,i2]=[y1,y2].map(y=>y*b.pied/2);
          c.moveTo(pose(X,t1)+ecart,bord(i1,t1)+ecart);c.lineTo(pose(X,t2)+ecart,bord(i1,t2)+ecart);c.lineTo(pose(X,t2)+ecart,bord(i2,t2)+ecart);c.lineTo(pose(X,t1)+ecart,bord(i2,t1)+ecart);c.closePath();
        }
        c.stroke();
      }
      c.globalAlpha=1;
      const ombre=c.createLinearGradient(coin,0,coin+sens*70,0);
      ombre.addColorStop(0,'#1a101e70');ombre.addColorStop(.16,'#1a101e30');ombre.addColorStop(1,'#1a101e00');
      c.fillStyle=ombre;plan(0,b.pied/2);c.fill();
      // L'angle : une ombre douce de chaque côté de l'arête.
      const angle=c.createLinearGradient(coin,0,coin-sens*16,0);
      angle.addColorStop(0,'#1a101e5e');angle.addColorStop(1,'#1a101e00');
      c.fillStyle=angle;c.fillRect(Math.min(coin,coin-sens*16),top,16,mur-top);
    }
    // Le jour entre par la vitrine : il éclaire le sol près de la rue et s'éteint avant le mur.
    if(light.direct>.02){
      const clair=c.createLinearGradient(0,mur,0,floor);clair.addColorStop(0,'#fff3d600');clair.addColorStop(1,'#fff3d6');
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=.2*light.direct;c.fillStyle=clair;c.fillRect(gauche,mur,droite-gauche,bas-mur);c.restore();
    }
  }
  function bind(venues,images){
    for(const [id,def] of Object.entries(fronts)){
      const i=venues.findIndex(v=>v.id===id);
      if(i<0)continue;
      const shop=venues[i];
      rooms.set(id,{shop,image:shop.custom?null:images[0],boite:boites[id],focus:def[0],sill:def[1]});
    }
  }
  // Use the room images already owned by the game and its loading screen.
  // Decode the residential group only when that street is requested.
  function resources(street){
    const images=[];
    for(const entry of rooms.values()){
      if(entry.shop.custom&&(entry.shop.street||'street')===street){
        entry.image=Venues.load(entry.shop);images.push(entry.image);
        if(entry.shop.id==='gym'&&window.KoreaCoach)images.push(...KoreaCoach.resources());
      }
    }
    return images;
  }
  const project=chambre;
  function facade(c,id,pane,eye,light){
    const room=rooms.get(id);
    if(!room?.image?.naturalWidth)return false;
    const v=project(pane,room,eye);
    const {x,y,w,h}=pane;
    const m=c.getTransform();
    views.set(id,{v,room,m,pane,light});
    c.save();c.clip(pane.path);
    if(pane.front)c.clip(pane.front,'evenodd');
    if(pane.hardware)c.clip(pane.hardware,'evenodd');
    boite(c,room,pane,v,light);
    // Occlusion at the recess, kept behind the illuminated merchandise.
    const shade=c.createLinearGradient(0,y,0,y+h);
    shade.addColorStop(0,'#1b132675');shade.addColorStop(.24,'#21152a20');
    shade.addColorStop(.72,'#26172a12');shade.addColorStop(1,'#22171f48');
    c.globalAlpha=1-.30*light.night;
    c.fillStyle=shade;c.fillRect(x,y,w,h);c.globalAlpha=1;
    c.restore();return true;
  }
  // Reuse the closed view in device coordinates while a door swings open.
  // No camera or scale change when switching from a pane to the open jamb.
  function opening(c,id,leaf,w,h){
    const view=views.get(id);
    if(!view)return false;
    const {pane,m,room,v,light}=view;
    // Isolate only the moving glass in the captured leaf. Keep hardware,
    // kick plates and muntins opaque, never turn a second copy of the room.
    if(leaf){
      const t=c.getTransform(),sx=leaf.canvas.width/(w*t.a),sy=leaf.canvas.height/(h*t.d);
      leaf.save();
      leaf.setTransform(m.a*sx,0,0,m.d*sy,(m.e-t.e)*sx,(m.f-t.f)*sy);
      leaf.clip(pane.path);
      if(pane.poignees)leaf.clip(pane.poignees,'evenodd');
      if(pane.hardware)leaf.clip(pane.hardware,'evenodd');
      leaf.resetTransform();const {width,height}=leaf.canvas;
      leaf.clearRect(0,0,width,height);
      const g=leaf.createLinearGradient(0,0,width,height*.65);
      g.addColorStop(0,'#1c203539');g.addColorStop(.4,'#a8c9de13');
      g.addColorStop(.47,'#d7e6ec32');g.addColorStop(.5,'#abcad114');g.addColorStop(1,'#36243a27');
      leaf.fillStyle=g;leaf.fillRect(0,0,width,height);leaf.restore();
    }
    c.save();c.setTransform(m);boite(c,room,pane,v,light);c.restore();
    return true;
  }
  return {bind,resources,facade,opening,project,boites,horizon:H,sol:SOL,fronts};
})();
