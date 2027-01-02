/* Animation de couches extraites des panoramas : aucun effet sur les collisions. */
(() => {
  'use strict';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const asset = name => {
    const image = new Image();
    image.src = 'assets/layers/' + name + '.webp';
    return image;
  };
  const layout=window.KoreaStreetLife.roadLayout;
  const pavement = asset('pavement');
  // Le trottoir, déjà en perspective exacte : voir Tests/decors-trottoir.cjs.
  const trottoir = asset('trottoir');
  const lamp = asset('lamp');
  const bench = asset('bench');
  const cloud = asset('cloud');
  // Les mêmes, en plein jour. Les façades, le quartier du fond et les arbres sont dans grande-rue.js.
  const plein={};
  for(const nom of ['pavement','trottoir','lamp','cours'])plein[nom]=asset(nom+'-jour');
  const {jour,fondu}=window.KoreaLumiere;
  const ready = image => image.complete && image.naturalWidth > 0;
  const gardens = [.728, .504, .523];
  const clamp = value => Math.max(0, Math.min(1, value));
  function surface(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w)); canvas.height = Math.max(1, Math.round(h));
    return canvas;
  }
  function repeatStrip(ctx, image, offset, y, tileWidth, tileHeight, viewWidth, bord=.5) {
    const first = Math.floor(offset / tileWidth);
    const last = Math.ceil((offset + viewWidth) / tileWidth);
    for (let index = first; index < last; index++) {
      const x = index * tileWidth - offset;
      ctx.save();
      ctx.translate(x + (index % 2 ? tileWidth : 0), y);
      if (index % 2) ctx.scale(-1, 1);
      // Chaque morceau déborde des deux côtés : aucun raccord ne laisse de fente.
      ctx.drawImage(image, -bord, 0, tileWidth + 2*bord, tileHeight);
      ctx.restore();
    }
  }

  function anchored(ctx, image, x, foot, height, anchorX, anchorY) {
    const width = height * (image.naturalWidth||image.width) / (image.naturalHeight||image.height);
    ctx.drawImage(image, x - width * anchorX, foot - height * anchorY, width, height);
  }

  // Neutral slate paving and natural material colours. Grade the painted
  // layers once, before the shop lights, petals and people are composited.
  const surfaces=new WeakMap();
  function grade(image,kind){
    if(!ready(image))return image;
    if(surfaces.has(image))return surfaces.get(image);
    const layer=surface(image.naturalWidth,image.naturalHeight);
    const g=layer.getContext('2d');
    const sky=kind==='sky',stone=kind==='stone';
    g.filter=sky?'saturate(.88) blur(1.4px)':stone?'saturate(.86)':'saturate(.73) blur(2px)';
    g.drawImage(image,0,0);
    g.filter='none';
    const wash=g.createLinearGradient(0,0,0,layer.height);
    if(sky){
      wash.addColorStop(0,'#1c527b');wash.addColorStop(.33,'#3682ae');
      wash.addColorStop(.48,'#629cb8');wash.addColorStop(.58,'#efa37a');
      wash.addColorStop(.68,'#ffc980');wash.addColorStop(.87,'#4e7190');
    }else if(stone){
      wash.addColorStop(0,'#7c847e');wash.addColorStop(.28,'#637889');wash.addColorStop(1,'#344e5f');
    }else{
      wash.addColorStop(0,'#7195a5');wash.addColorStop(.68,'#86827a');wash.addColorStop(1,'#ac8966');
    }
    g.globalCompositeOperation='color';
    g.globalAlpha=sky ? .73 : stone ? .83 : .39;
    g.fillStyle=wash;g.fillRect(0,0,layer.width,layer.height);
    g.globalCompositeOperation='destination-in';g.globalAlpha=1;
    g.drawImage(image,0,0);
    surfaces.set(image,layer);
    return layer;
  }

  // Ce qui cache ou laisse passer la lumière des lampes, la nuit : le sol, les cimes, puis les bâtiments.
  const foliage=[];
  // Distant traffic crosses behind rooftops. Extend the path past both sides
  // even when a narrow portrait camera follows the player to the end of town.
  function aircraft(ctx,t,camera,view,light){
    if(motion.matches)return;
    const lap=Math.floor(t/102),age=t%102-19-random(lap+84)*9;
    const duration=29+random(lap+31)*9;
    if(age<0||age>duration)return;
    const dir=lap%2?-1:1,progress=age/duration;
    const x=view/2+dir*(progress-.5)*(view+660)-.014*(camera-4400);
    if(!visible(x,195,0,view))return;
    const y=-66-random(lap+19)*26-(progress-.5)*53;
    const size=.68+.24*random(lap+34);
    const night=light.night;
    ctx.save();ctx.translate(x,y);ctx.scale(size*dir,size);ctx.rotate(-.05);
    ctx.globalAlpha=(.84-.26*night)*(1-light.wet*.67);
    const trail=ctx.createLinearGradient(-192,0,-12,0);
    trail.addColorStop(0,'#ffecdb00');trail.addColorStop(1,'#ffede076');
    ctx.fillStyle=trail;
    ctx.beginPath();ctx.moveTo(-190,-2);ctx.lineTo(-16,-1);ctx.lineTo(-16,1);ctx.lineTo(-190,4);ctx.fill();
    ctx.fillStyle='#455264';ctx.beginPath();
    ctx.moveTo(-27,-1);ctx.lineTo(-31,-10);ctx.lineTo(-27,-10);
    ctx.lineTo(-19,-3);ctx.lineTo(-6,-3);ctx.lineTo(-14,-11);ctx.lineTo(-10,-11);
    ctx.lineTo(6,-3);ctx.lineTo(20,-3);ctx.quadraticCurveTo(27,-3,31,2);
    ctx.quadraticCurveTo(25,5,4,4);ctx.lineTo(-14,14);ctx.lineTo(-18,14);
    ctx.lineTo(-9,4);ctx.lineTo(-24,2);ctx.lineTo(-32,3);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ffe2be';ctx.fillRect(-18,-3,40,1.8);
    ctx.globalAlpha=1-light.wet*.62;
    glow(ctx,26,0,7,5,'#fff2cb',.44+.5*night);
    ctx.fillStyle='#fff4c9';ctx.fillRect(25,0,3,2);
    if(!window.KoreaSigns.isSoft()&&age%1.85<.19){
      glow(ctx,-15,12,8,7,'#ff7041',.84);
      ctx.fillStyle='#ffae8b';ctx.fillRect(-17,11,4,3);
    }
    ctx.restore();
  }

  function flock(ctx,t,camera,view,light){
    if(motion.matches||light.skyFlight>.99)return;
    const cycle=Math.floor(t/51),elapsed=t%51-3-random(cycle+10)*6;
    if(elapsed<0||elapsed>16)return;
    const dir=cycle%2?-1:1;
    const center=view/2+dir*((elapsed-8)*(view+2020)/16)-.061*(camera-4400);
    // The flock climbs out of sight when the sky darkens.
    const climb=212*light.skyFlight;
    ctx.save();ctx.translate(0,-climb);ctx.fillStyle='#374254';
    const count=3+Math.floor(random(cycle+13)*4);
    for(let i=0;i<count;i++){
      const k=cycle*7+i,phase=t*(15+random(k)*5)+k*11;
      const gliding=clamp(1.7*sin(.98*t+k)+.65);
      const wing=5+gliding*10*sin(phase);
      const rank=Math.ceil(i/2),side=i%2?1:-1;
      const y=-66+rank*side*15+sin(elapsed*.59+k*.16)*14+sin(t*1.6+k)*4;
      ctx.save();ctx.translate(center-dir*(rank*58+random(k)*22),y);
      const size=.58+.42*random(k+17);ctx.scale(dir*size,size);
      ctx.rotate(.1*cos(elapsed+k));
      ctx.beginPath();ctx.moveTo(-12,-wing);ctx.quadraticCurveTo(-3,-wing*.42,0,-1);
      ctx.quadraticCurveTo(6,-wing*.77,15,-wing*.88);ctx.quadraticCurveTo(7,1-wing*.55,2,2);
      ctx.lineTo(-5,3);ctx.quadraticCurveTo(-3,0,-12,-wing);ctx.fill();ctx.restore();
    }
    ctx.restore();
  }

  const flagSprite = asset('hongdae-flag');

  function drawFlag(ctx, pole, height, time, index) {
    if (!ready(flagSprite)) return;
    const sw=flagSprite.naturalWidth, sh=flagSprite.naturalHeight;
    const w = height * .085, h = w * sh / sw;
    const x=pole+5, y=height*.205;
    // Extend the existing bronze post above the bracket. Even at full
    // flutter the hem stays above the crossbar and the hanging globe.
    ctx.save();
    const stem=ctx.createLinearGradient(pole-5,0,pole+5,0);
    stem.addColorStop(0,'#1c1425');stem.addColorStop(.4,'#9b6e61');stem.addColorStop(1,'#291c2b');
    ctx.fillStyle=stem;ctx.fillRect(pole-5,y-9,10,height*.302-y+9);
    ctx.beginPath();ctx.arc(pole,y-11,6,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ab8158';ctx.fillRect(pole-6,y+h-5,13,3);
    ctx.restore();
    ctx.fillStyle = '#53434b';
    ctx.fillRect(x - 6, y - 4, w * .32, 4);
    ctx.fillStyle = '#b28a58';
    ctx.fillRect(x - 7, y - 7, 7, 13);
    const columns = 24;
    for (let col = 0; col < columns; col++) {
      const u = col / columns;
      const gust = .7 + .3 * Math.sin(time * .57 + index * 2.4);
      const wave = motion.matches ? 0 : Math.sin(time * 2.1 - u * 6 + index * 1.83) * u * gust;
      const shift = wave * h * .09;
      ctx.drawImage(flagSprite, u * sw, 0, sw / columns, sh, x + u * w, y + shift, w / columns + .65, h);
      if (wave < 0) {
        ctx.fillStyle = 'rgba(27,30,39,' + (-wave * .12) + ')';
        ctx.fillRect(x + u * w, y + shift, w / columns + .65, h);
      }
    }
  }

  // Coordinates use the original 1080-unit stage. The extra space above the
  // roofs belongs to the camera, so doors and character scale stay aligned.
  const art = {};
  for (const name of ['seoul','buildings','courtyards','flora','massif','objects']) {
    art[name] = Object.assign(new Image(), {src:'assets/dusk/'+name+'.webp'});
  }
  const tau = Math.PI * 2;
  const {sin,cos} = Math;
  const random = i => (sin(i*71.37+3)*16783.21 % 1 + 1) % 1;
  const visible = (x,r,camera,view) => x+r>=camera && x-r<=camera+view;
  function glow(ctx,x,y,w,h,color,amount) {
    if(amount<=.002) return;
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    ctx.globalCompositeOperation='screen';
    ctx.globalAlpha*=amount;
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.42,color+'73');g.addColorStop(1,color+'00');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }

  const weather=window.HongdaeWeather,evening=weather.evening;
  function shower(ctx,t,camera,view,h,light){
    const {wet,morning,day}=light;
    ctx.save();ctx.translate(camera,0);
    if(day+morning>0){
      const mist=ctx.createLinearGradient(0,-180,0,h);
      mist.addColorStop(0,'#dbf6ff05');mist.addColorStop(.58,'#ffe9c83a');mist.addColorStop(1,'#bccdd400');
      ctx.globalAlpha=.24*morning+.22*day;ctx.fillStyle=mist;ctx.fillRect(0,-180,view,h+180);
    }
    if(wet>0){
      ctx.globalAlpha=wet;ctx.fillStyle='#15394b32';ctx.fillRect(0,-180,view,h+180);
      if(!motion.matches){
        ctx.save();ctx.translate(-camera,0);weather.drops(ctx,camera,view,light,1);
        weather.drops(ctx,camera,view,light,2);
        weather.rainLight(ctx,camera,view,light);ctx.restore();
        ctx.strokeStyle='#cbe9ff';ctx.lineWidth=1.35;
        for(let i=0;i<48;i++){
          const p=(t*1.71+random(i)*6)%1;
          const x=(random(i+413)*view+view-camera%view)%view;
          const y=880+random(i+33)*(h-880);
          ctx.globalAlpha=(1-p)*wet*.5;
          ctx.beginPath();ctx.ellipse(x,y,2+22*p,1+3*p,0,0,tau);ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Sample below the texture's baked-in curb for both lanes, so the middle of
  // the road has no duplicate sidewalk. The sidewalk itself is drawn by dallage.
  const streetSurfaces=new Map();
  function paintedSurface(ctx,camera,view,part){
    const sol=texture=>{
      if(streetSurfaces.has(texture))return streetSurfaces.get(texture);
      const w=1152,streetSurface=surface(w,layout.bottom-front);
      const pen=streetSurface.getContext('2d');
      const kerbHeight=layout.kerb-front,roadY=layout.asphalt-front-6;
      pen.fillStyle='#8d8884';pen.fillRect(0,0,w,kerbHeight);
      // La chaussée est en asphalte : on garde les couleurs du dessin, sans ses dalles, et le grain vient par-dessus.
      const teinte=surface(6,24),q=teinte.getContext('2d');q.imageSmoothingQuality='high';
      q.drawImage(texture,0,texture.height*.24,texture.width,texture.height*.76,0,0,6,24);
      pen.imageSmoothingQuality='high';pen.drawImage(teinte,0,.5,6,23,0,roadY,w,streetSurface.height-roadY);
      for(const row of [layout.far,layout.near]){
        const center=row.center-front;
        for(const offset of [-.26,.26]){
          const y=center+offset*row.depth;
          const track=pen.createLinearGradient(0,y-18,0,y+18);
          track.addColorStop(0,'#1a263700');track.addColorStop(.5,'#13213742');track.addColorStop(1,'#1a263700');
          pen.fillStyle=track;pen.fillRect(0,y-18,w,36);
        }
      }
      for(let i=0;i<15000;i++){
        pen.fillStyle=i%3?'#10193024':'#d7cbae2b';
        pen.fillRect(random(i)*w,roadY+random(i+830)*(streetSurface.height-roadY),1+random(i+51)*3,1);
      }
      streetSurfaces.set(texture,streetSurface);return streetSurface;
    };
    ctx.save();ctx.translate(camera,0);
    const soir=sol(grade(pavement,'stone')),dalles=ready(plein.pavement)?fondu(soir,sol(plein.pavement),part):soir;
    repeatStrip(ctx,dalles,camera,front,dalles.width,dalles.height,view,2);
    ctx.restore();
    dallage(ctx,camera,view,part);
  }
  // Un seul sol, du fond des ruelles à la bordure : un seul dessin, les mêmes dalles de 1,20 m sur 0,80 m, et des joints qui partent
  // tous vers le même point, à hauteur des yeux, en face du joueur. Le dessin se répète tous les 4,8 mètres.
  // Dans les ruelles, tout le sol suit la règle des passants et des objets (1 à la façade, moins au loin). Devant les façades, chaque
  // rangée de dalles avance avec la rue : rien ne glisse sous les murs, les bancs ou les pieds. Seuls les joints s'inclinent quand on avance.
  const LIGNE=907,FOND=728,RECUL=12,RANG=.8,MOTIF=4.8*1080*.186/1.65,rapproche=y=>(y-eye)/(LIGNE-eye);
  const plat=surface(1,1);plat.getContext('2d').fillRect(0,0,1,1);
  let rangees=null;
  function rangs(){
    if(rangees)return rangees;
    const loin=RECUL/rapproche(front)-RECUL,bord=i=>eye+(LIGNE-eye)*RECUL/(RECUL+loin-i*RANG);rangees=[];
    for(let i=0;bord(i)<layout.kerb;i++){
      const a=bord(i),b=Math.min(layout.kerb,bord(i+1));
      // Un point de plus en haut : deux rangées voisines ne laissent jamais de fente.
      rangees.push({haut:Math.floor(a+.001)-1,bas:Math.ceil(b),recul:(a+b)/2-eye});
    }
    return rangees;
  }
  function dalles(ctx,img,centre,haut,bas,recul){
    const w=img.naturalWidth||img.width,pas=MOTIF*recul/(LIGNE-eye),r=centre-Math.round(centre/pas)*pas;
    ctx.save();ctx.transform(1,0,-r/recul,1,centre+r*eye/recul,0);
    ctx.drawImage(img,0,haut-FOND,w,bas-haut,-w/2,haut,w,bas-haut);ctx.restore();
  }
  const pierres=part=>fondu(trottoir,plein.trottoir,part);
  function dallage(ctx,camera,view,part){
    const img=pierres(part);for(const r of rangs())dalles(ctx,img,camera+view/2,r.haut,r.bas,r.recul);
  }

  function curb(ctx,camera,view,h,light){
    const y=layout.kerb,bottom=layout.bottom;
    ctx.save();
    const road=ctx.createLinearGradient(0,y,0,bottom);
    road.addColorStop(0,'#0e20339a');road.addColorStop(.55,'#1a2c4391');road.addColorStop(1,'#10213380');
    // De jour, la chaussée est un gris clair d'asphalte sec ; le soir, elle redevient bleu nuit.
    const part=jour(light);
    ctx.globalAlpha=1-.66*part;ctx.fillStyle=road;ctx.fillRect(camera,y,view,bottom-y);ctx.globalAlpha=1-.5*part;
    const stone=ctx.createLinearGradient(0,y-4,0,y+17);
    stone.addColorStop(0,'#b3b0a896');stone.addColorStop(.21,'#cec9b2b0');
    stone.addColorStop(.28,'#535764cc');stone.addColorStop(.8,'#393c4ce8');stone.addColorStop(1,'#15203098');
    ctx.fillStyle=stone;ctx.fillRect(camera,y-4,view,21);ctx.globalAlpha=1;
    // Les pierres de la bordure font 1,2 m, comme les dalles.
    const pierre=MOTIF/4*rapproche(y);
    for(let i=Math.floor(camera/pierre)-1;i*pierre<camera+view+pierre;i++){
      const x=i*pierre;
      ctx.fillStyle='#101e2d7a';ctx.fillRect(x,y-3,2,17);
      if(i%10===7){
        ctx.fillStyle='#141e2bd9';ctx.fillRect(x+5,y+18,75,14);
        ctx.fillStyle='#787777';for(let j=0;j<10;j++)ctx.fillRect(x+9+7*j,y+19,2.2,12);
      }
    }
    // Painted road markings stay anchored to the ground during camera motion.
    ctx.fillStyle='#d5ccaf72';
    ctx.fillRect(camera,layout.asphalt+9,view,2.7);
    ctx.fillRect(camera,layout.near.bottom-6,view,3.8);
    const line=layout.near.top;
    for(let i=Math.floor(camera/420);i*420<camera+view;i++){
      const x=i*420;
      if(x<window.HongdaeDistrict.crossing+173&&x+252>window.HongdaeDistrict.crossing-173)continue;
      ctx.fillStyle='#271f246b';ctx.fillRect(x,line-1,252,6);
      ctx.fillStyle='#ecba66bd';ctx.fillRect(x,line-2,252,5);
      ctx.fillStyle='#ffe1a385';ctx.fillRect(x,line-2,252,1.2);
      for(let j=0;j<26;j++){
        ctx.fillStyle='#35404b75';
        ctx.fillRect(x+random(i*87+j)*247,line-2+random(i*19+j)*4,1+random(j)*4,1.4);
      }
    }
    ctx.restore();
  }
  // Une seule règle pour tout ce qui est derrière les façades, la même que dans grande-rue.js : un point du sol à la taille s est à eye + s * (front - eye),
  // et il avance s fois moins vite que la rue. front : le pied des façades.
  const eye = 660, front = 843;
  function courtyard(ctx,camera,view,light){
    // The same slabs as the sidewalk, from the same drawing: one floor, one vanishing point.
    const part=jour(light),center=view/2;
    dalles(ctx,pierres(part),camera+center,FOND,front,front-eye);
    ctx.save();ctx.translate(camera,0);
    const haut=728,shadeFloor=ctx.createLinearGradient(0,haut,0,front);
    shadeFloor.addColorStop(0,'#0e233090');
    shadeFloor.addColorStop(.14,'#25384660');
    shadeFloor.addColorStop(.67,'#32454a29');
    shadeFloor.addColorStop(1,'#67405c00');
    ctx.globalAlpha=1-.62*part;ctx.fillStyle=shadeFloor;ctx.fillRect(0,haut,view,front-haut);
    ctx.restore();
  }
  // Le ciel, seul. La ville est dans grande-rue.js.
  // calme : sans les oiseaux ni l'avion, qui ne s'arrêtent jamais.
  function ciel(ctx,t,h,camera,view,light,calme=false) {
    const {night}=light;
    ctx.save();ctx.translate(camera,0);
    // Keep the Namsan summit unique for the entire walk.
    ctx.drawImage(grade(art.seoul,'sky'),-camera*.112,-h*.51,Math.max(3.33*h,view+((3.4+window.HongdaeDistrict.extra)*3*h-view)*.112+6),1.11*h);
    // Le jour, le même ciel que dans les autres quartiers : Hana passe de l'un à l'autre, à pied ou en bus. Il descend alors jusqu'au pied
    // des façades, et l'orange du matin reste près de l'horizon, sans griser le bleu.
    const clair=jour(light)*(1-light.over)*(1-light.gold);
    if(clair>.01){
      ctx.globalAlpha=clair;ctx.fillStyle=window.KoreaParc.azur(ctx,-layout.sky,eye);ctx.fillRect(0,-h*.51,view,h*.51+front);ctx.globalAlpha=1;
    }
    weather.sky(ctx,camera,view,t,light,cloud,{haut:-170,bas:415+(front-415)*clair});
    if(!calme){aircraft(ctx,t,camera,view,light);flock(ctx,t,camera,view,light);}
    const haze=ctx.createLinearGradient(0,55,0,580);
    haze.addColorStop(0,'#b0d1db00');haze.addColorStop(1,'#869ebd91');
    ctx.globalAlpha=(1-.78*night)*(1-.85*clair);
    ctx.fillStyle=haze;ctx.fillRect(0,55,view,525);ctx.globalAlpha=1;
    const distance=ctx.createLinearGradient(0,15,0,690);
    distance.addColorStop(0,'rgba(11,37,54,'+(.04*(1-night))+')');
    distance.addColorStop(.52,'rgba(9,19,59,'+(.04+night*.18)+')');
    distance.addColorStop(1,'rgba(16,25,60,'+(.04+night*.07)+')');
    ctx.fillStyle=distance;ctx.fillRect(0,-225,view,1075);
    ctx.restore();
  }
  const objects=[
    [31,4,479,329],[549,4,473,329],[1149,0,281,333],
    [72,414,398,200],[625,340,288,330],[1101,364,355,295],
    [151,678,223,341],[516,680,494,341],[1042,713,477,291]
  ];
  // Remove residual white backing once, in atlas space. A wheel has both
  // dark spokes and a light frame: alpha alone cannot separate them.
  let streetObjects;
  function cutObjects(){
    if(streetObjects)return streetObjects;
    const src=art.objects,out=surface(src.naturalWidth,src.naturalHeight);
    const c=out.getContext('2d');
    c.drawImage(src,0,0);
    const im=c.getImageData(0,0,out.width,out.height),d=im.data;
    const ramp=x=>{const t=clamp(x);return t*t*(3-2*t)};
    for(const [id,[left,top,w,h]] of objects.entries()){
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=((top+y)*out.width+left+x)*4,a=d[i+3];
        if(!a)continue;
        const r=d[i],g=d[i+1],b=d[i+2];
        const white=Math.min(r,g,b);
        let coverage=ramp((a-183)/62);
        if(id===1){
          const wheel=(x-106)**2+(y-227)**2<75**2||(x-377)**2+(y-222)**2<79**2;
          const pigment=Math.max(ramp((202-white)/51),ramp((r-b-18)/34));
          coverage=wheel?pigment*ramp((a-142)/66):ramp((a-210)/37)*Math.max(pigment,ramp((a-241)/9));
          if(wheel&&coverage<.98){
            d[i]=r*.55;d[i+1]=g*.54;d[i+2]=b*.57;
          }
        }else if(id===0||id===4||id===8){
          coverage*=Math.max(ramp((207-white)/43),ramp((a-227)/23));
        }
        d[i+3]=255*coverage;
      }
    }
    c.putImageData(im,0,0);
    return streetObjects=out;
  }
  function prop(ctx,id,x,y,height){
    const crop=objects[id],w=height*crop[2]/crop[3];
    if(y>780) {
      shade(ctx,x,y-2,w*.56,6,.58);
      if(id<2)for(const dx of [-.29,.29])shade(ctx,x+w*dx,y-3,w*.11,3.8,.85);
    }
    ctx.drawImage(cutObjects(),...crop,x-w/2,y-height,w,height);
  }
  function shade(ctx,x,y,r,h,alpha) {
    ctx.save();ctx.translate(x,y);ctx.scale(r,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(24,12,43,'+alpha+')');g.addColorStop(1,'#23173500');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  // Les stands, les tables et les vélos des ruelles. Leur place et leur taille en mètres sont dans grande-rue.js.
  const courtArt={
    cart:[6,90,485,455],terrace:[534,54,465,491],books:[1036,84,493,448],
    bed:[5,606,503,339],rail:[527,679,480,262],bikes:[1027,663,508,287]
  };
  function fixture(ctx,kind,x,y,h,t,light){
    const dusk=clamp(1-light.day*.76-light.morning*.45);
    if(kind==='lamp'){
      if(!ready(lamp))return;
      shade(ctx,x,y,43,6,.58);
      anchored(ctx,fondu(lamp,plein.lamp,jour(light)),x,y,h,.40,.977);
      glow(ctx,x+h*.107,y-h*.85,h*.21,h*.24,'#ffb45c',dusk*.68);
      glow(ctx,x+h*.11,y,81,12,'#ffc079',dusk*.44);
      return;
    }
    const crop=courtArt[kind],w=h*crop[2]/crop[3];
    const warm=kind==='cart'||kind==='books'||kind==='terrace';
    shade(ctx,x+6,y-2,w*.78,h*.09,.5);
    shade(ctx,x,y,w*.55,5,.79);
    if(warm){
      if(light.damp>.02){
        ctx.save();ctx.translate(x,y);ctx.scale(1,-.28);
        ctx.globalAlpha=.16*light.damp;
        ctx.drawImage(art.courtyards,...crop,-w/2,-h,w,h);ctx.restore();
      }
      glow(ctx,x,y,w*.79,21,'#ffad4d',dusk*.42);
    }
    if(kind==='cart'){
      // Keep the vendor behind the counter, lower body occluded by the cart.
      ctx.save();ctx.beginPath();ctx.rect(x-w*.37,y-h*.78,w*.73,h*.34);ctx.clip();
      const beat=t%13,serve=beat>4&&beat<6.2,lean=beat>6.2&&beat<7.7;
      const frame=lean?4:serve?3:0;
      window.KoreaStreetLife.figure(ctx,'service',frame,x+w*.018,y-h*.011,
        h*(lean ? .618 : .691),-1,.018*sin(t*2.7),0,null,false);
      ctx.restore();
    }
    ctx.drawImage(fondu(art.courtyards,plein.cours,jour(light)),...crop,x-w/2,y-h,w,h);
    if(!warm)return;
    const lamps=kind==='cart'?[-.19,.2]:kind==='terrace'?[.04]:[.033];
    const v=kind==='cart' ? .728 : kind==='terrace' ? .42 : .67;
    for(const u of lamps){
      const lampX=x+u*w,lampY=y-h*v;
      glow(ctx,lampX,lampY,28,30,'#ff9b37',dusk*(.53+.026*sin(t*4+y)));
      glow(ctx,lampX,y+6,10,19,'#ffb654',dusk*(.21+light.wet*.2));
    }
    if(kind==='cart'&&!motion.matches&&!window.KoreaSigns.isSoft()){
      ctx.save();ctx.strokeStyle='#fff4dc';ctx.lineWidth=1.8;
      for(let i=0;i<4;i++){
        const p=(t*.46+i*.25)%1,dx=x-w*.23+i*3,dy=y-h*(.52+p*.21);
        ctx.globalAlpha=.41*sin(p*Math.PI);ctx.beginPath();
        ctx.moveTo(dx,dy);ctx.bezierCurveTo(dx+5,dy-8,dx-6,dy-14,dx+sin(t+i)*4,dy-21);ctx.stroke();
      }
      ctx.restore();
    }
  }

  // A low-resolution reflection buffer samples the frame before people and UI.
  const wet=surface(800,206),water=wet.getContext('2d');
  function rain(ctx,camera,view,h,t,light,soft) {
    ctx.save();ctx.translate(camera,0);
    const start=h*.793;
    const bottom=ctx.getTransform().transformPoint({x:0,y:start}).y;
    const top=ctx.getTransform().transformPoint({x:0,y:h*.24}).y;
    water.drawImage(ctx.canvas,0,top,ctx.canvas.width,bottom-top,0,0,wet.width,wet.height);
    ctx.save();ctx.translate(0,start);
    ctx.globalCompositeOperation='source-over';
    const strength=(soft?.58:1)*light.damp*(.83-light.night*.11);
    ctx.beginPath();ctx.rect(0,0,view,layout.kerb-3-start);
    ctx.rect(0,layout.asphalt-start,view,layout.bottom-layout.asphalt);ctx.clip();
    const rows=ctx.canvas.width<900 ? 44 : 74,span=layout.bottom-start;
    for(let i=0;i<rows;i++){
      const depth=i/rows;
      const dx=light.wet*3*sin(i*.5+t*2)+(random(i)-.5)*depth*26;
      // Sur le trottoir, le reflet naît peu à peu et laisse voir les dalles : aucune ligne ne sépare le sol sec du sol mouillé.
      const pose=start+(depth+.5/rows)*span<layout.kerb?.62*clamp(depth*span/46):1;
      ctx.globalAlpha=strength*pose*(.35+random(i+31)*.65)*(1-depth*.48);
      ctx.drawImage(wet,0,205-(i+1)*204/rows,wet.width,204/rows,dx,depth*span,view,span/rows+.25);
    }
    ctx.restore();
    ctx.globalAlpha=light.damp;
    // Reflections break along paving joints, with small rings under awnings.
    for(let i=-1;i<9;i++){
      const x=i*view*.14-(camera%(view*.14));
      const n=i+Math.floor(camera/(view*.14));
      const v=layout.asphalt+random(n+83)*(layout.bottom-layout.asphalt-18);
      ctx.fillStyle='#ffeccf52';
      for(let k=0;k<8;k++)ctx.fillRect(x+random(n*8+k)*150,v+random(n*7+k)*13,3+random(k+n)*28,1.3);
    }
    ctx.save();ctx.globalAlpha=1;ctx.translate(-camera,0);weather.puddles(ctx,camera,view,light,wet,start);weather.neonRoad(ctx,camera,view,light);ctx.restore();
    if(!motion.matches&&!soft&&light.wet>.04)for(const pos of [.078,.206,.858,.954,1.064,1.20,1.87,2.095,2.29,2.91,3.094,3.254]){
      const x=pos*h*3-camera;
      if(x<0||x>view) continue;
      const p=(t*.44+pos*87)%1, y=h*.827;
      ctx.strokeStyle='#ffebef';ctx.lineWidth=1.8;
      if(p<.29){
        const sy=h*.505+(y-h*.505)*(p/.29)**2;
        ctx.globalAlpha=.6;ctx.fillRect(x,sy,2,9);
      }else{
        const q=(p-.29)/.71;
        ctx.globalAlpha=.61*(1-q)**2;
        ctx.beginPath();ctx.ellipse(x,y,5+55*q,2+9*q,0,0,tau);ctx.stroke();
      }
    }
    ctx.restore();
  }

  let branches,flowers;
  function softBranches(){
    if(!branches){
      branches=surface(art.flora.naturalWidth,art.flora.naturalHeight);
      const p=branches.getContext('2d');
      p.filter='blur(2.7px)';p.drawImage(art.flora,0,0);
    }
    return branches;
  }
  function breeze(ctx,camera,view,h,t,soft){
    if(!flowers){
      flowers=surface(786,370);
      const pen=flowers.getContext('2d');
      pen.filter='blur(5px) brightness(.77)';
      pen.drawImage(art.massif,0,0,786,370);
      pen.filter='none';pen.globalCompositeOperation='destination-in';
      const edge=pen.createLinearGradient(0,0,786,0);
      edge.addColorStop(0,'#0000');edge.addColorStop(.13,'#000');edge.addColorStop(.83,'#000');edge.addColorStop(1,'#0000');
      pen.fillStyle=edge;pen.fillRect(0,0,786,370);
    }
    const shift=camera*1.22;
    ctx.save();ctx.translate(camera,0);
    for(const [pos,size,side] of [[-60,780,1],[2580,670,-1],[4680,830,1],[7050,690,-1],[9730,740,1],[12510,885,-1],[15160,748,1],[17040,830,-1]]){
      const x=pos-shift;
      if(x+size<0||x-size>view)continue;
      ctx.save();ctx.translate(x,-layout.sky);ctx.scale(side,1);
      const sway=motion.matches?0:sin(t*.72+pos)*.014;
      // The bough enters from above. Its cut edge must remain outside the frame.
      ctx.rotate(.235+sway);
      ctx.drawImage(softBranches(),6,606,737,315,0,-size*.318,size,size*.428);
      ctx.restore();
    }
    for(let i=0;i<17;i++){
      const x=i*1120-shift+random(i)*380;
      if(!visible(x,420,0,view))continue;
      const w=540+random(i)*260;
      ctx.save();ctx.translate(x,h-88-random(i+20)*58);
      ctx.scale(i%2?-1:1,1);
      ctx.drawImage(flowers,-w/2,0,w,w*.47);ctx.restore();
      if(!soft)for(let k=0;k<5;k++)glow(ctx,x+cos(k*9)*154,h-35+sin(k*71+t*.43)*34,10,10,'#ffdb90',.4+.3*sin(t*.71+k));
    }
    ctx.restore();
  }
  function finish(ctx,time,h,camera,view) {
    if(!ready(art.flora)||!ready(art.massif))return;
    const t=motion.matches?0:time,soft=window.KoreaSigns.isSoft();
    const {gold,night,day,over}=evening(t);
    // Les façades ont leur dessin de plein jour. Un gain léger et un peu chaud réunit
    // le décor, les voitures et les passants sous le même soleil.
    const midi=.3*day*(1-gold)*(1-.8*over);
    if(midi>.01){
      const ton=[52,48,40].map(v=>Math.round(v*midi)).join(',');
      ctx.save();ctx.globalCompositeOperation='color-dodge';ctx.fillStyle='rgb('+ton+')';
      ctx.fillRect(camera-2,-240,view+4,layout.bottom+260);ctx.restore();
    }
    weather.sunbeams(ctx,camera,view,evening(t));
    breeze(ctx,camera,view,layout.bottom,t,soft);
    shower(ctx,t,camera,view,layout.bottom,evening(t));
    // Warm halos remain visible against the colder shadows in the evening.
    if(night && !soft){
      for(const sign of Object.values(window.KoreaSigns.byId)){
        const [u,v,w,r]=sign.rect;
        const x=(sign.panel+u+w/2)*3*h;
        if(!visible(x,600,camera,view))continue;
        glow(ctx,x,(v+r/2)*h,w*h*1.52,h*.086,sign.color,night*(sign.id==='kverse'?.075:.11));
        glow(ctx,x,h*.818,w*h*1.2,h*.042,sign.color,night*.095);
      }
    }
    ctx.save();
    // Un voile invisible coûte autant qu'un voile que l'on voit : on ne le pose que s'il sert.
    for(const [rvb,a] of [['192,225,255',evening(t).flash*.127],['255,192,103',gold*.033]])if(a>.002){ctx.fillStyle='rgba('+rvb+','+a+')';ctx.fillRect(camera,-220,view,layout.bottom+220);}
    // A wide, transparent centre keeps lights clear even in portrait.
    const {d:scaleY,f:offsetY}=ctx.getTransform();
    const halfHeight=ctx.canvas.height/(2*scaleY);
    ctx.translate(camera+view*.5,halfHeight-offsetY/scaleY);
    ctx.scale(view*.5,halfHeight);
    const vignette=ctx.createRadialGradient(0,0,.68,0,0,1.42);
    vignette.addColorStop(0,'#0e051c00');vignette.addColorStop(1,'#10082191');
    ctx.globalCompositeOperation='multiply';ctx.globalAlpha=1-.62*jour(evening(t));
    ctx.fillStyle=vignette;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }

  function streetLamp(ctx,x,h,t,light,soft,flagIndex){
    shade(ctx,x,h*.818,90,12,.54);
    weather.groundShadow(ctx,'lamp',lamp,[0,0,lamp.naturalWidth,lamp.naturalHeight],x,h*.819,h*.56*lamp.naturalWidth/lamp.naturalHeight,h*.56,.4,light);
    anchored(ctx,fondu(lamp,plein.lamp,jour(light)),x,h*.819,h*.56,.40,.977);
    if(flagIndex!==null)drawFlag(ctx,x,h,t,flagIndex);
  }

  // Une cime ronde, aux bords doux : la lumière des lampes la traverse un peu.
  let rond=null;
  function boule(){
    if(rond)return rond;rond=surface(64,64);const p=rond.getContext('2d'),g=p.createRadialGradient(32,32,18,32,32,32);
    g.addColorStop(0,'#000');g.addColorStop(1,'#0000');p.fillStyle=g;p.fillRect(0,0,64,64);return rond;
  }
  const fondSol=part=>'rgb('+[[52,150],[54,148],[70,150]].map(([soir,midi])=>Math.round(soir+(midi-soir)*part)).join()+')';
  // Two lamp posts per shop panel. The fifth flag is by the station.
  const panelFlags=[[0,null],[null,1],[2,3]];
  function drawScenery(ctx, time, width, height, camera, viewWidth) {
    if (!ready(pavement) || !ready(trottoir) || !Object.values(plein).every(ready) || !Object.values(art).every(ready) || !KoreaGrandeRue.pret()) return false;
    const t=motion.matches?0:time, light=evening(t), soft=window.KoreaSigns.isSoft();
    const h=height;
    foliage.length=0;
    // Le sol n'est pas une lampe : la nuit, il ne rayonne jamais, ni dans les ruelles ni devant.
    foliage.push({sol:true,mode:'source-over',args:[plat,camera,FOND,viewWidth,layout.kerb-FOND]});
    window.HongdaeDistrict.ouvre(light);
    const parCalques=!!window.KoreaCalques?.actif;
    // Du plus loin au plus proche : la ville, le sol, le quartier et sa ruelle, les murs de côté, ce qui est posé entre eux, puis les onze bâtiments.
    const v=KoreaGrandeRue.regard(ctx,t,camera,viewWidth);
    Object.assign(v,{ciel:grade(art.buildings,'brick'),pluie:light,ciel0:w=>ciel(w.c,t,h,w.camera,w.view,light,parCalques),
      objet:(kind,x,y,size,c=ctx)=>fixture(c,kind,x,y,size,t,light),shade,glow,
      cime:(x,y,rx,ry)=>foliage.push({mode:'source-over',args:[boule(),x-rx,y-ry,2*rx,2*ry]}),
      sol(){
        // Entre la dernière rangée et le bout du sol, la pierre continue dans l'ombre.
        if(parCalques){ctx.save();ctx.translate(camera,0);aircraft(ctx,t,camera,viewWidth,light);flock(ctx,t,camera,viewWidth,light);ctx.restore();}
        ctx.fillStyle=fondSol(jour(light));ctx.fillRect(camera,FOND-26,viewWidth,28);
        courtyard(ctx,camera,viewWidth,light);
        paintedSurface(ctx,camera,viewWidth,jour(light));
        // Sous la pluie, la pierre fonce partout pareil, du fond des ruelles à la bordure, sans toucher aux objets posés dessus.
        if(light.damp>.01){
          ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.52*light.damp;ctx.fillStyle='#182a4a';
          ctx.fillRect(camera,FOND,viewWidth,layout.kerb-FOND);ctx.restore();
        }
      }});
    KoreaGrandeRue.fond(v);
    weather.drops(ctx,camera,viewWidth,light,0);
    const pans=[0,1,2].map(index=>({index,left:index*width,garden:(index+gardens[index])*width})).filter(({left})=>left<=camera+viewWidth+h&&left+width+h*1.35>=camera);
    KoreaGrandeRue.moteur.calque(v,'gr-petales',{k:1,ecart:0,repos:4,de:h*.7,a:h*.93},({c:ctx,camera,view:viewWidth})=>{for (const {index,left,garden} of pans) {
      if(visible(garden,680,camera,viewWidth)) {
        shade(ctx,garden,h*.795,364,42,.61);
        for(let i=0;i<22;i++){
          const dx=(random(i+16)-.5)*720;
          shade(ctx,garden+dx,h*(.797+random(i+51)*.066),35+random(i)*62,6+random(i+3)*11,.28);
        }
        for(let i=0;i<118;i++){
          const x=garden+(random(i)-.5)*720, y=h*.797+random(i+43)**3*117;
          ctx.fillStyle=i%2?'#ffbad4b8':'#ffe0cec2';
          ctx.beginPath();ctx.ellipse(x,y,2+random(i+148)*6,2,random(i)*1.6-.8,0,tau);ctx.fill();
        }
      }
      for(const sign of Object.values(window.KoreaSigns.byId)){
        if(sign.panel!==index)continue;
        const x=left+(sign.rect[0]+sign.rect[2]*.5)*width;
        if(!visible(x,600,camera,viewWidth))continue;
        shade(ctx,x,h*.792,sign.rect[2]*width*.82,40,.75);
        glow(ctx,x,h*.807,sign.rect[2]*width*.52,76,sign.color,soft ? .055 : .13+.14*light.night);
      }
    }});
    KoreaGrandeRue.ruelles(v);
    const lampes=(index,left)=>[index===1?.003:.023,gardens[index]+(index===2 ? .145 : .061)].map(pos=>left+pos*width);
    const masse=b=>[KoreaGrandeRue.contour(b),...KoreaGrandeRue.place(b)];
    // Le trait de lune suit le haut du mur : les plantes et les stores passent devant lui.
    const murs=(w,quoi)=>{for(const b of KoreaGrandeRue.visibles(w)){w.lune=()=>weather.roof(w.c,'toit-'+b.id,...masse(b),light);KoreaGrandeRue[quoi](w,b,parCalques);}};
    // Sur téléphone, les salles et leurs portes sont posées à chaque image derrière les vitres ; les façades et les lampadaires ont leur calque.
    if(parCalques){
      murs(v,'dedans');
      KoreaGrandeRue.moteur.calque(v,'gr-facades',{k:1,ecart:.05,repos:.09,a:h*.86},w=>{
        murs(w,'devant');
        for(const {index,left} of pans)for(const [j,x] of lampes(index,left).entries())if(visible(x,190,w.camera,w.view))streetLamp(w.c,x,h,t,light,soft,panelFlags[index][j]);
      });
    }else murs(v,'batiment');
    for(const b of KoreaGrandeRue.visibles(v))foliage.push({mode:'destination-out',args:masse(b)});
    for (const {index,left,garden} of pans) {
      window.KoreaStreetLife.drawShopLife(ctx,index,left,width,h,t,camera,viewWidth);
      if(ready(bench)&&visible(garden,320,camera,viewWidth))
        window.KoreaStreetLife.enqueue(h*.798,()=>{
          const bh=h*.143,bw=bh*bench.naturalWidth/bench.naturalHeight;
          // The two right-hand planters occupied the plinths. Keep each
          // bench at its original scale, including the legs and left pot.
          const keep=index<2?.777:1;
          ctx.drawImage(bench,0,0,bench.naturalWidth*keep,bench.naturalHeight,
            garden-bw*.5,h*.798-bh*.82,bw*keep,bh);
        });
      if(ready(lamp))for(const [j,x] of lampes(index,left).entries()){
        // Register the pool before culling the post so the light can still
        // travel across the rear of a bus entering the frame.
        weather.streetLamp(x+69,light);
        if(parCalques||!visible(x,190,camera,viewWidth))continue;
        streetLamp(ctx,x,h,t,light,soft,panelFlags[index][j]);
      }
    }
    window.KoreaStreetLife.drawNightclub(ctx,3*width,width,h,t,camera,viewWidth);
    if(camera+viewWidth>13150)shade(ctx,13641,852,300,30,.62);
    if(ready(lamp)){
      weather.streetLamp(13074,light);
      if(visible(13005,190,camera,viewWidth))streetLamp(ctx,13005,h,t,light,soft,4);
    }
    window.HongdaeDistrict.activities(ctx,t,camera,viewWidth,light,shade,glow);
    window.HongdaeBlock.draw(ctx,t,camera,viewWidth,light,shade);
    weather.streetLight(ctx,camera,viewWidth,light,foliage);
    const {calque}=KoreaGrandeRue.moteur,D=window.HongdaeDistrict;
    calque(v,'gr-bordure',{k:1,ecart:0,repos:3,de:layout.kerb-6,a:layout.bottom+2},w=>curb(w.c,w.camera,w.view,h,light));
    if(light.damp>.01)rain(ctx,camera,viewWidth,h,t,light,soft);
    calque(v,'gr-chaussee',{k:1,ecart:0,repos:light.damp>.01?.1:.16,de:812,a:layout.bottom+2},w=>D.marquage(w.c,w.camera,w.view,t,light,shade));
    D.poteaux(ctx,camera,viewWidth,light);
    return true;
  }
  function drawPetals(ctx, time, worldW, height, camera, viewW) {
    if (motion.matches) return;
    ctx.save();
    // Plusieurs plans, turbulences lentes et rotation sur l'axe du pétale.
    const l=evening(time);
    for (let i=0;i<96*(1-l.wet*.9)+115*l.gust;i++) {
      const near=i%5===0, speed=near?51:25+i%17;
      const y=(time*speed+i*137)%(height+300)-215;
      const x=((i*733+time*(near?39:23)+l.gust*190+Math.sin(time*.8+i)*45+Math.sin(time*.23+i)*65)%(worldW+160))-80;
      if (x<camera-30 || x>camera+viewW+30) continue;
      const size=near?15:6+i%5;
      ctx.save(); ctx.translate(x,y); ctx.rotate(time*.6+i);
      ctx.globalAlpha=Math.min(near?.9:.7,clamp((height-y)/100));
      ctx.fillStyle=i%3?'#ffc2e1':'#fff0f8';
      ctx.beginPath(); ctx.ellipse(0,0,size,Math.max(1,Math.abs(Math.cos(time*1.4+i))*size*.48),0,0,Math.PI*2); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  window.KoreaDreamsAtmosphere = {echauffe:()=>[{pret:()=>ready(art.objects),fait:cutObjects}],nuage:cloud,floristBike:(ctx,x,y,h)=>{if(ready(art.objects))prop(ctx,1,x,y,h)},evening,drawScenery, drawPetals, skyline:()=>grade(art.buildings,'brick'), finish, images:[...window.HongdaeDistrict.images,...Object.values(art),...Object.values(plein),pavement,trottoir,lamp,bench,cloud,flagSprite]};
})();
