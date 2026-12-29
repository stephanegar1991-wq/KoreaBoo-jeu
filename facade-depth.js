// A single projection for the entire shop, in the coordinates of the
// street painting. Glass, reflections and the street are separate passes.
window.FacadeDepth=(()=>{
  'use strict';
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const rooms=new Map(),views=new Map();
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  // Horizontal framing in the 540 x 180 interior survey, street sill,
  // then silhouettes in front of the room (depth as a fraction of the
  // back wall's displacement, path in the facade artist's coordinates).
  const fronts={
    // La rue résidentielle : la partie de la pièce que l'on voit en face de sa vitrine.
    furniture:[296,580,[]],apartments:[176,580,[]],realty:[345,580,[]],'local-market':[298,580,[]],gym:[301,580,[]],gosiwon:[126,549,[]],
    stationery:[300,580,[]],flowers:[290,580,[]],pets:[300,580,[]],'local-restaurant':[268,580,[]],
    // La salle du Moon After Dark, au bout de son couloir (grande-rue.js). Les autres boutiques de Hongdae ont leurs objets en vrai volume : aucun découpage ici.
    club:[302,565,[]],
    cafe:[331,562,[]],
    music:[300,552,[]],
    restaurant:[330,540,[]],
    karaoke:[330,550,[]],
    arcade:[305,564,[]],
    photo:[322,554,[]],
    respawn:[279,554,[]],
    kverse:[293,554,[]],
    fashion:[296,561,[]],
    market:[290,558,[]]
  };
  // --- Les boutiques de Hongdae : de vraies pièces, avec un mur au fond -------------------------------
  // Une seule règle, la même que pour la rue. Tout ce qui s'éloigne va vers l'horizon H, en face de l'œil.
  // r : la taille du mur du fond, comparée à la façade (1 = contre la vitre). Plus r est petit, plus la pièce est profonde.
  // oeil et pied : l'horizon et le bas du mur, dans le dessin de la pièce (540 x 180). de, a : la partie du mur visible de la rue ;
  // la porte vitrée de la pièce, à gauche, n'en fait jamais partie. mur : une colonne de mur nu, qui sert à peindre les côtés (ton : plus sombre).
  // SOL : le pied des façades. Le sol des boutiques est au niveau du trottoir ; le seuil et les soubassements en cachent le bord.
  const HAUTEUR=660*724/1080,H=HAUTEUR,SOL=565;
  const boites={
    cafe:{r:.61,oeil:50.7,pied:123.5,de:51,a:539,mur:54,bois:true},
    fashion:{r:.58,oeil:51.5,pied:112.9,de:54,a:539,mur:56,bois:true},
    music:{r:.56,oeil:49.1,pied:121.9,de:52,a:539,mur:54},
    restaurant:{r:.55,oeil:49.9,pied:116.2,de:50,a:536,mur:50,ton:.74},
    market:{r:.60,oeil:46.6,pied:118.6,de:53,a:539,mur:54},
    karaoke:{r:.54,oeil:52.4,pied:105.5,de:53,a:523,mur:54},
    arcade:{r:.62,oeil:49.9,pied:121.9,de:45,a:538,mur:526,bois:true},
    photo:{r:.55,oeil:51.5,pied:109.6,de:43,a:539,mur:258,bois:true},
    respawn:{r:.67,oeil:55.6,pied:139,de:46,a:512,mur:48},
    kverse:{r:.67,oeil:58.5,pied:145,de:47,a:538,mur:50}
  };
  // La rue résidentielle a son propre horizon et son propre pied de façade. L'entrée de Sodam est en haut de trois marches.
  const CALME={H:473,sol:580};
  Object.assign(boites,{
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
  });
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
      rooms.set(id,{shop,image:shop.custom?null:images[i>>1],row:shop.custom?0:i%2,
        boite:boites[id],focus:def[0],sill:def[1],layers:def[2].map(([z,path])=>[z,new Path2D(path)])});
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
  // The wall and furniture are parallel to the street. A positive camera
  // move uncovers the left of the room. Keep one scale for both axes.
  function project(pane,room,eye){
    if(room.boite)return chambre(pane,room,eye);
    const {x,y,w}=pane,cx=x+w*.5;
    const floor=room.sill,bottom=floor-y;
    const tunnel=room.shop.id==='club';
    const maxShift=tunnel?42:Math.min(w*.116,bottom*.245);
    const shift=quiet.matches?0:maxShift*Math.tanh((eye-cx)/(tunnel?278:bottom*1.52));
    // Reserve lateral bleed at both extremities. The side exit of the
    // playable panorama is off-camera, not another door in the shop window.
    const s=Math.max((bottom+(room.shop.id==='photo'?22:2))/180,(w+2*maxShift+4)/471);
    const focus=clamp(room.focus,65+(w*.5+maxShift+1)/s,538-(w*.5+maxShift+1)/s);
    const top=floor-180*s;
    const seam=top+(room.shop.id==='photo'?108:RoomDepth.seam(room.shop.id)*180)*s;
    return {base:cx-focus*s,top,floor,width:540*s,height:180*s,seam,shift};
  }
  function plate(c,room,v,light,pane){
    if(room.boite)return boite(c,room,pane,v,light);
    // Les boutiques de la grande rue suivent l'heure ; leur vue tient déjà dans une seule image.
    const {shop}=room,image=shop.custom?Venues.vue(shop,light):ShopInteriors.vue(shop.id,light),row=0;
    const {base,top,floor,width,height,seam,shift}=v;
    const h=image.naturalHeight||image.height,w=image.naturalWidth||image.width;
    const paint=()=>c.drawImage(image,0,h*row+2,w,h-4,base+shift,top,width,height);
    paint();
    // The daylight behind equipment is part of the room illustration.
    // Darken the distant sky only, using the same occlusion as inside.
    if(shop.custom&&room.sky===undefined)room.sky=Venues.previewMask(shop);
    if(room.sky){
      c.save();c.globalCompositeOperation='multiply';
      c.globalAlpha=Math.min(.97,(shop.nuit?0:.92*light.night)+.30*light.over*(1-light.night))*(1-.42*light.flash);
      c.drawImage(room.sky,base+shift,top,width,height);c.restore();
    }else if(!shop.custom){
      ShopInteriors.backlight(c,shop.id,base+shift,top,width,height,light);
    }
    // L'écran du Core Fit montre le même exercice, vu de la rue ou de la salle : même horloge des deux côtés.
    if(shop.id==='gym'&&window.KoreaCoach){
      c.save();c.translate(base+shift,top);KoreaCoach.peint(c,width,height,light.time||0,quiet.matches);c.restore();
    }
    // The drift goes to zero at the street threshold. Reproject only the
    // bare floor so vertical edges of tables and shelves remain upright.
    if(Math.abs(shift)>.001){
      c.save();c.beginPath();c.rect(base,seam,width,floor-seam);c.clip();
      const slope=-shift/(floor-seam);
      c.transform(1,0,slope,1,-slope*seam,0);paint();c.restore();
    }
  }
  // The lens, lamp, cameras and counter are from the same studio as the
  // booths. The back wall is seen behind them, through all three openings.
  const cabinet=new Path2D('M154 818V712H178V692L182 685V673L150 669Q151 648 171 638L199 636Q218 640 224 666L207 668L216 684L232 676L248 692L253 667L273 677L286 696V685H293V677H305V685H323V705H328V674H354V706H410V718H406V818Z');
  function studioDisplay(c,room,v,light){
    // Le meuble est tout près de la vitrine : il a la taille d'un vrai meuble d'un mètre, et ne dépasse pas devant la porte.
    c.save();c.beginPath();c.rect(1800,300,110,260);c.clip();
    c.translate(1805+.18*doux(v.shift),548);
    c.scale(.56,.56);c.translate(-154,-818);
    const contact=c.createLinearGradient(0,818,0,833);
    contact.addColorStop(0,'#321a1bba');contact.addColorStop(1,'#2c142000');
    c.fillStyle=contact;c.fillRect(154,818,253,15);
    c.clip(cabinet);
    c.drawImage(ShopInteriors.vue('photo',light),0,512,1536,512);c.restore();
  }
  // Ce qui est posé contre la vitre bouge à peine, et ne montre jamais son bord coupé.
  const doux=x=>46*Math.tanh(x/46);
  function facade(c,id,pane,eye,light,art){
    const room=rooms.get(id);
    if(!room?.image?.naturalWidth)return false;
    const v=project(pane,room,eye);
    const {x,y,w,h}=pane;
    const m=c.getTransform();
    views.set(id,{v,room,m,pane,light});
    c.save();c.clip(pane.path);
    if(pane.front)c.clip(pane.front,'evenodd');
    if(pane.hardware)c.clip(pane.hardware,'evenodd');
    plate(c,room,v,light,pane);
    // Occlusion at the recess, kept behind the illuminated merchandise.
    const shade=c.createLinearGradient(0,y,0,y+h);
    shade.addColorStop(0,'#1b132675');shade.addColorStop(.24,'#21152a20');
    shade.addColorStop(.72,'#26172a12');shade.addColorStop(1,'#22171f48');
    c.globalAlpha=1-.30*light.night;
    c.fillStyle=shade;c.fillRect(x,y,w,h);c.globalAlpha=1;
    if(id==='photo')studioDisplay(c,room,v,light);
    const pres=room.boite?doux(v.shift):v.shift;
    for(const [z,mask] of room.layers){
      c.save();c.translate(z*pres,0);c.clip(mask);
      if(typeof art==='function')art(c,z*pres);
      else if(art){
        if(z)c.clip(pane.path);
        c.drawImage(art,0,0,2172,724);
      }
      c.restore();
    }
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
    c.save();c.setTransform(m);plate(c,room,v,light,pane);c.restore();
    return true;
  }
  return {bind,resources,facade,opening,project,boites,horizon:H,sol:SOL,fronts};
})();
