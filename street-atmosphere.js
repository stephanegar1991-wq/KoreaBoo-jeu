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
  const tree = asset('tree');
  const lamp = asset('lamp');
  const bench = asset('bench');
  const cloud = asset('cloud');
  const facades = [0, 1, 2].map(index => asset('facades-' + index));
  // Les mêmes, en plein jour : lampes éteintes, vitres claires, pierre au soleil. « façade-jour » suit la façade du soir au point près.
  const plein={};
  for(const nom of ['facades-0','facades-1','facades-2','pavement','trottoir','lamp','batiments','cours'])plein[nom]=asset(nom+'-jour');
  const {jour,fondu}=window.KoreaLumiere;
  const balancedFacades = new WeakMap();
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

  // Paint values refer to the 2172 x 724 plates, before camera scaling.
  // Some drawings already include magenta light on the masonry and fabric.
  // Rebalance only that spill, conserving texture, window detail and alpha.
  // Entries give the RGB ratios at midtone, exposure, and mix strength.
  const stone=[1.035,1,.965,1,.98],slate=[.89,1.015,1.10,.96,.98],
    chalk=[1.06,1,.90,1.04,1],oak=[1.24,.96,.73,.96,1],
    brick=[1.28,.94,.79,.97,.99],iron=[.95,1,1.065,.91,.99],
    glassBlue=[.86,1.02,1.15,.98,.85],warmGlass=[1.12,.99,.89,1,.75],
    canvasCream=[1.065,1,.87,1.08,1],garnet=[1.41,.87,.74,.85,1],
    turquoise=[.72,1.07,1.06,.92,1],forest=[.71,1.09,.92,.72,1],
    indigo=[.78,1.02,1.26,.83,1],sage=[.88,1.06,.82,.92,1];
  // Protect petals, light tubes and the karaoke board with soft edges.
  // Each ellipse is in artwork space (cx, cy, radius x, radius y).
  const accents=[
    [[101,492,41,33],[490,490,40,31],[109,222,48,62],[135,124,56,30],
     [285,263,60,29],[475,260,48,30],[1779,498,49,32],[2126,496,31,26]],
    [[71,490,36,32],[470,492,36,32],[618,384,32,55],[861,384,32,55],
     [609,519,34,52],[1785,494,35,28],[2120,493,38,33]],
    [[116,477,65,41],[742,480,56,42],[629,201,57,24],
     [1644,197,47,24],[2011,209,46,19],[1640,435,71,65],
     [1725,472,64,69],[1799,465,24,44],[1934,464,38,66],
     [1999,463,67,62],[2080,505,26,34]]
  ];
  function protectRow(mask,panel,y,sx){
    mask.fill(0);
    for(const [cx,cy,rx,ry] of accents[panel]){
      const dy=(y-cy)/ry;
      if(Math.abs(dy)>=1)continue;
      const end=Math.min(mask.length,(cx+rx)/sx);
      for(let j=Math.max(0,Math.floor((cx-rx)/sx));j<end;j++){
        const dx=(j*sx-cx)/rx;
        const t=clamp((1-dx*dx-dy*dy)*1.8);
        mask[j]=Math.max(mask[j],t*t*(3-2*t));
      }
    }
  }
  function finishMaterial(panel,x,y){
    if(panel===0){
      if(x<545){
        // Café: exposed clay brick, wood and a wine-coloured canvas.
        if(y>346&&y<385)return garnet;
        if(y<191&&x>330)return canvasCream;
        if(y<106||y<151&&x>278)return iron;
        if(y<238)return x<286?brick:warmGlass;
        return y>390&&y<492?warmGlass:oak;
      }
      if(x<973)return y<169||y>325&&y<395?iron:glassBlue;
      if(x<1443)return chalk;
      // The restaurant retains its lanterns and red stools.
      if(y<258)return iron;
      if(y<328)return oak;
      if(y<371&&x>1765&&x<2121)return garnet;
      if(y>479&&(x<1819||x>2092))return stone;
      return y>513?garnet:brick;
    }
    if(panel===1){
      if(x<550){
        if(y>324&&y<372&&x>98&&x<461)return canvasCream;
        if(y>370&&y<480&&x>121&&x<444)return warmGlass;
        if(y>490&&x>116&&x<430)return turquoise;
        return x>494?iron:stone;
      }
      if(x<990){
        if(y<174)return indigo;
        // Only the entrance, light tubes and the pavement sign are neon.
        if(y>338&&x>593&&x<885){
          if(x>641&&x<834)return glassBlue;
          return iron;
        }
        return slate;
      }
      if(x<1715)return glassBlue;
      if(y>325&&y<364&&x>1776&&x<2120)return indigo;
      if(y>366&&x>1804&&x<2090)return x<1918?indigo:warmGlass;
      return x<1765?slate:chalk;
    }
    if(x<820){
      if(y<95)return iron;
      if(y>318&&y<365&&x>153&&x<676)return forest;
      if(y>362&&x>170&&x<665)return oak;
      return x>721?slate:chalk;
    }
    if(y<106)return iron;
    if(y<183&&x>1770&&x<1956)return canvasCream;
    if(y>322&&y<366&&x>1600&&x<2063)return sage;
    return x<1555?iron:stone;
  }
  // Une fois les murs débarrassés du violet, le lierre olive paraissait doré, comme en
  // automne. On reconnaît les feuilles (ni très claires, ni orangées comme les lampes) et
  // on leur rend un vert de printemps. Les boutiques redessinées gardent leurs couleurs.
  const pente=(v,de,vers)=>Math.max(0,Math.min(1,(v-de)/(vers-de)));
  function feuille(a,k,r,g,b){
    const haut=Math.max(r,g),ecart=haut-b;
    if(b>=g||ecart<22)return 0;
    const part=pente(g/r,.66,.76)*pente(ecart/haut,.34,.5)*pente(250-haut,0,30);
    if(part<=0)return 0;
    const l=.3*r+.59*g+.11*b,f=part*.86;
    a[k]+=(l*.76-r)*f;a[k+1]+=(Math.min(255,l*1.16)-g)*f;a[k+2]+=(l*.5-b)*f;
    return part;
  }
  function balanceMaterials(pen,panel,w,h){
    if(location.protocol==='file:')return;
    const frame=pen.getImageData(0,0,w,h),a=frame.data;
    const sx=2172/w,sy=724/h,protection=new Float32Array(w);
    const fabric=[0,0,0,0,1],refait=new Uint8Array(w);
    if(!panel)refait.fill(1,0,Math.ceil(w*.251));
    for(const [p,l,r] of shopPanes)if(p===panel)refait.fill(1,Math.floor(l/sx),Math.ceil(r/sx));
    for(let row=0;row<h;row++){
      const y=row*sy;
      protectRow(protection,panel,y,sx);
      for(let j=0,k=row*w*4;j<w;j++,k+=4){
        if(!a[k+3])continue;
        const r=a[k],g=a[k+1],b=a[k+2];
        // Red and blue above green distinguish the spill from warm light
        // and foliage. A gentle shoulder keeps adjacent hues continuous.
        const vert=g>b&&!refait[j]?feuille(a,k,r,g,b):0;
        const cast=Math.min(r-g,(b-g)*.85+Math.min(11,(r-g)*.3));
        if(cast<=0)continue;
        const Y=.239*r+.65*g+.111*b;
        const x=j*sx;
        let m=finishMaterial(panel,x,y);
        // Keep the original value variation in striped canvas.
        if((m===garnet&&x>1700&&y<371)||(m===indigo&&x>1776&&y<364)||m===sage){
          const stripe=clamp(.5+(Y-(m===garnet?166:m===indigo?194:180))/32);
          for(let c=0;c<4;c++)fabric[c]=m[c]+(canvasCream[c]-m[c])*stripe;
          m=fabric;
        }
        const f=Math.min(1,cast/17)*m[4]*(1-protection[j])*(1-vert);
        const shade=Y*(1+(m[3]-1)*Math.min(1,(255-Y)/65));
        const chroma=Math.min(1,(255-shade)/66);
        a[k]+=f*(shade*(1+(m[0]-1)*chroma)-r);
        a[k+1]+=f*(shade*(1+(m[1]-1)*chroma)-g);
        a[k+2]+=f*(shade*(1+(m[2]-1)*chroma)-b);
      }
    }
    pen.putImageData(frame,0,0);
  }
  // The wall lamps are part of the original paint. Continue the stone
  // courses on the cached layer, before either tenant uses the jambs.
  // Each row describes a pier, the exposed span and the intact course below.
  const stoneCourses=[
    [],
    [[70,111,340,407,409,25],[461,498,339,407,409,25],
     [562,593,339,407,409,25],[889,921,339,407,409,25],
     [2104,2133,339,407,409,25]],
    [[114,154,323,409,410,23],[676,721,323,409,410,23],
     [1558,1604,323,394,410,23],[2066,2101,323,409,410,23]]
  ];
  function barePiers(c,panel){
    // Work on a copy so a repeat never samples a previously drawn course.
    const intact=surface(45,23);
    if(panel===2)intact.getContext('2d').drawImage(c.canvas,682,410,38,23,0,0,45,23);
    for(const [x,r,top,bottom,from,step] of stoneCourses[panel]){
      const w=r-x,strip=surface(w,step),pen=strip.getContext('2d');
      // A shared intact pier excludes the flower petals on the other side.
      if(panel===2)pen.drawImage(intact,0,0,w,step);
      else pen.drawImage(c.canvas,x,from,w,step,0,0,w,step);
      c.save();
      c.beginPath();
      if(x===2104){
        c.moveTo(2114,top);c.lineTo(r,top);c.lineTo(r,bottom);
        c.lineTo(x,bottom);c.lineTo(x,363);c.lineTo(2114,354);c.closePath();
      }else c.rect(x,top,w,bottom-top);
      c.clip();
      for(let y=from-step*4;y<bottom;y+=step)c.drawImage(strip,x,y);
      const shade=c.createLinearGradient(0,top,0,bottom);
      shade.addColorStop(0,'#1d13263d');shade.addColorStop(.28,'#30213710');
      shade.addColorStop(1,'#29192300');c.fillStyle=shade;c.fillRect(x,top,w,bottom-top);
      c.restore();
    }
    // The tips of the two outer lanterns extended into the alley.
    if(panel===1){
      c.clearRect(2133,340,9,66);
      c.clearRect(65,345,5,49);
    }
  }
  function balancedFacade(image) {
    if(!balancedFacades.has(image)) {
      const layer=surface(image.naturalWidth,image.naturalHeight);
      const pen=layer.getContext('2d');
      const panel=facades.indexOf(image);
      // Some browsers block canvas readback on local file URLs.
      if(location.protocol==='file:')pen.filter='saturate(.58)';
      pen.drawImage(image,0,0);
      dressShops(pen,panel,layer.width,layer.height);
      pen.filter='none';
      balanceMaterials(pen,panel,layer.width,layer.height);
      barePiers(pen,panel);
      StreetGlass.displays(pen,panel);
      balancedFacades.set(image,layer);
    }
    return balancedFacades.get(image);
  }

  // The original panel remains untouched for the residential florist and
  // bookshop. Only the Hongdae tenant layer loses the former potted stock.
  // Rebuild the narrow exposed masonry from clean parts of the same walls.
  const tenantFacades=new WeakMap();
  function tenantFacade(source){
    if(tenantFacades.has(source))return tenantFacades.get(source);
    const layer=surface(source.width,source.height),c=layer.getContext('2d');
    c.drawImage(source,0,0);
    // Continue the joints down to the sidewalk. The side
    // returns recede towards the alley rather than ending in square slabs.
    for(const [a,b,y] of [[0,154,431],[676,840,436],[1490,1557,465],[1557,1604,386],[2065,2172,426]])c.clearRect(a,y,b-a,584-y);
    function pier(x,r,y,bottom,end,side=false){
      c.save();c.beginPath();c.moveTo(x,y);c.lineTo(r,y);c.lineTo(r,end);c.lineTo(x,bottom);c.closePath();c.clip();
      const w=r-x,h=Math.max(bottom,end)-y;
      const stone=c.createLinearGradient(x,y,x,y+h);
      stone.addColorStop(0,side?'#504952':'#ae9181');
      stone.addColorStop(.42,side?'#48414a':'#93867c');
      stone.addColorStop(1,side?'#312e37':'#574e50');
      c.fillStyle=stone;c.fillRect(x,y,w,h);
      c.globalAlpha=.43;
      for(let j=0;j<h;j+=48)c.drawImage(source,1527,396,21,48,x,y+j,w,48);
      c.globalAlpha=1;
      const edge=c.createLinearGradient(x,0,r,0);
      for(const [p,col] of [[0,'#1c1528a1'],[.1,'#fff2dc2e'],[.54,'#edc3a21a'],[1,'#17111da1']])edge.addColorStop(p,col);
      c.fillStyle=edge;c.fillRect(x,y,w,h);
      for(let j=0;j<10;j++){
        const a=bottom-17-j*23,b=end-17-j*23;
        c.strokeStyle='#322432a0';c.lineWidth=1.2;c.beginPath();c.moveTo(x,a);c.lineTo(r,b);c.stroke();
        c.translate(0,1.3);c.strokeStyle='#fff4d652';c.stroke();c.translate(0,-1.3);
      }
      c.beginPath();c.moveTo(x,bottom-16);c.lineTo(r,end-16);c.lineTo(r,end);c.lineTo(x,bottom);
      c.fillStyle='#25203285';c.fill();c.restore();
    }
    pier(113,154,431,564,564);
    pier(676,721,436,564,564);pier(721,764,436,564,546,true);
    pier(1515,1557,465,550,564,true);pier(1557,1604,386,564,564);
    pier(2065,2102,426,564,564);
    tenantFacades.set(source,layer);return layer;
  }

  // Fixed trunk. Only the crown responds to gusts. Displacement and its
  // slope fall to zero where the flexible shoots meet the main branches.
  const foliage=[];
  function crown(ctx,image,crop,left,top,w,h,time,seed){
    foliage.push({mode:'source-over',args:[image,...crop,left,top,w,h]});
    const [sx,sy,sw,sh]=crop;
    const edge=.465;
    const wind=time*.83+seed*3.1, gust=.52+evening(time).wind+.48*Math.sin(.53*time+seed)**4;
    const offset=u=>motion.matches?0:h*.017*(1-u)**2*gust*
      (Math.sin(wind-.9*u)+.28*Math.sin(wind*2.7+u*3)+.12*Math.sin(wind*4.1-2*u));
    ctx.drawImage(image,sx,sy+sh*edge,sw,sh*(1-edge),left,top+h*edge,w,h*(1-edge));
    const bands=12;
    for(let i=0;i<bands;i++){
      const u=i/bands,dy=edge*h/bands,dx=offset(u);
      ctx.save();
      ctx.transform(1,0,(offset(u+1/bands)-dx)/dy,1,left+dx,top+dy*i);
      ctx.drawImage(image,sx,sy+sh*edge*u,sw,sh*(edge/bands+.55/h),0,0,w,dy+.55);
      ctx.restore();
    }
  }
  function cherryTree(ctx,x,foot,size,time,index){
    crown(ctx,tree,[0,0,tree.naturalWidth,tree.naturalHeight],x-size/2,foot-size*.95,size,size,time,index);
  }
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
  for (const name of ['cafe','seoul','towers','buildings','courtyards','flora','massif','objects','shops']) {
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
      ctx.globalAlpha=Math.min(1,morning+.22*day);ctx.fillStyle=mist;ctx.fillRect(0,-180,view,h+180);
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
  function cables(ctx,camera,view,t){
    ctx.save();
    for(const [x,y,w,drop] of [[450,254,715,48],[1830,305,1080,73],[4350,338,1170,65],[5620,177,1420,87],[7190,246,1860,127]]){
      if(!visible(x+w/2,w/2,camera,view))continue;
      for(let j=0;j<3;j++){
        ctx.strokeStyle=j?'#3434429c':'#262438c2';ctx.lineWidth=j?1.7:3;
        ctx.beginPath();ctx.moveTo(x,y+j*10);
        ctx.quadraticCurveTo(x+w*.54,y+drop*(1.9-j*.19)+sin(t*.6)*1.3,x+w,y+35+j*6);ctx.stroke();
      }
    }
    ctx.restore();
  }
  function distantRail(ctx,camera,view,t) {
    const offset=camera*.48;
    ctx.save();ctx.translate(-offset,115);
    ctx.fillStyle='#50426c';ctx.fillRect(offset,258,view,11);
    for(let i=Math.floor(offset/285);i<=(offset+view)/285;i++){
      ctx.fillRect(i*285,269,14,390);ctx.fillRect(i*285-8,269,30,6);
    }
    const start=(t*141)%6400-800;
    for(let i=0;i<5;i++){
      const x=start+i*127;
      if(!visible(x,135,offset,view))continue;
      ctx.fillStyle='#696281';ctx.beginPath();ctx.roundRect(x,230,125,27,5);ctx.fill();
      ctx.fillStyle='#dac0bf';ctx.fillRect(x+2,231,121,3);
      ctx.fillStyle='#ffa48b';ctx.fillRect(x+1,249,123,3);
      for(let j=0;j<10;j++){
        ctx.fillStyle=j%4?'#ffe5ac':'#c6aec1';ctx.fillRect(x+5+j*12,237,8,9);
      }
      if(i===4)glow(ctx,x+125,249,24,12,'#ffd4a5',.9);
    }
    ctx.restore();
  }
  // One common projection for all the gaps between storefronts. A point on
  // level ground at depth scale s sits at eye + s * (front - eye). The same
  // scale controls how fast its image moves when the camera travels.
  const eye = 660, front = 824, rearScale = .42;
  const rear = eye + rearScale * (front - eye);
  const block = 1920;
  const rearOffset = (camera,view) => (camera+view/2+1120)*rearScale-view/2;
  const groundStart = front;
  function courtyard(ctx,camera,view,light){
    // The same slabs as the sidewalk, from the same drawing: one floor, one vanishing point.
    const part=jour(light),center=view/2;
    dalles(ctx,pierres(part),camera+center,FOND,front,front-eye);
    ctx.save();ctx.translate(camera,0);
    const shadeFloor=ctx.createLinearGradient(0,rear,0,groundStart);
    shadeFloor.addColorStop(0,'#0e2330b5');
    shadeFloor.addColorStop(.14,'#25384671');
    shadeFloor.addColorStop(.67,'#32454a29');
    shadeFloor.addColorStop(1,'#67405c00');
    ctx.globalAlpha=1-.5*part;ctx.fillStyle=shadeFloor;ctx.fillRect(0,rear,view,groundStart-rear);ctx.globalAlpha=1;
    // Pools of light originate at the shop windows, not the camera.
    const off=rearOffset(camera,view);
    for(let i=Math.floor((off-128)/block);i<=(off+view+128)/block;i++){
      for(const u of [.067,.154,.266,.383,.489,.568,.722,.798,.91]){
        const x=i*block+block*u-off;
        if(!visible(x,120,0,view))continue;
        const color=(u===.568||u===.91)?'#8caedb':'#ffb678';
        glow(ctx,x,rear+8,78,12,color,(.27+light.night*.1)*(1-.95*part));
        glow(ctx,x+(x-center)*.075,rear+23,37,29,color,(.14+light.night*.1)*(1-.95*part));
      }
    }
    ctx.restore();
  }
  // De jour, l'air efface les couleurs au loin : les tours pâlissent et leurs fenêtres s'éteignent.
  const brumes=new WeakMap();
  function brume(image){
    if(brumes.has(image)||!ready(image))return brumes.get(image)||image;
    const loin=surface(image.naturalWidth,image.naturalHeight),c=loin.getContext('2d');
    c.filter='saturate(.3) contrast(.7) brightness(1.35) blur(1.2px)';c.drawImage(image,0,0);c.filter='none';
    c.globalCompositeOperation='source-atop';c.globalAlpha=.42;c.fillStyle='#c4dbec';c.fillRect(0,0,loin.width,loin.height);
    brumes.set(image,loin);return loin;
  }
  function horizon(ctx,t,h,camera,view,light) {
    const {night}=light;
    ctx.save();ctx.translate(camera,0);
    // Keep the Namsan summit unique for the entire walk.
    ctx.drawImage(grade(art.seoul,'sky'),-camera*.112,-h*.51,Math.max(3.33*h,view+((3.4+window.HongdaeDistrict.extra)*3*h-view)*.112+6),1.11*h);
    // À midi, le ciel est la plus grande source de lumière : bleu franc en haut, presque blanc vers les toits.
    const clair=jour(light)*(1-light.over)*(1-light.gold);
    if(clair>.01){
      const bleu=ctx.createLinearGradient(0,-h*.3,0,430);
      bleu.addColorStop(0,'#3d95e2');bleu.addColorStop(.42,'#84c9f7');bleu.addColorStop(.72,'#cfeafbb0');bleu.addColorStop(1,'#eef6fb00');
      ctx.globalAlpha=.72*clair;ctx.fillStyle=bleu;ctx.fillRect(0,-h*.51,view,h*.51+430);ctx.globalAlpha=1;
    }
    weather.sky(ctx,camera,view,t,light,cloud);
    aircraft(ctx,t,camera,view,light);
    flock(ctx,t,camera,view,light);
    ctx.globalAlpha=.83;
    repeatStrip(ctx,fondu(art.towers,brume(art.towers),jour(light)),camera*.32+438,-323,3150,1110,view);
    ctx.globalAlpha=.75;
    distantRail(ctx,camera,view,t);
    ctx.globalAlpha=1;
    const haze=ctx.createLinearGradient(0,55,0,580);
    haze.addColorStop(0,'#b0d1db00');haze.addColorStop(1,'#869ebd91');
    ctx.globalAlpha=1-.78*night;
    ctx.fillStyle=haze;ctx.fillRect(0,55,view,525);ctx.globalAlpha=1;
    // The rear doors sit on the back edge of the paving. Crop only the
    // transparent border below the painted plinth (row 712 of the source).
    const off=rearOffset(camera,view);
    const bh=block*712/2172,part=jour(light),fonds=fondu(grade(art.buildings,'brick'),plein.batiments,part);
    for(let i=Math.floor(off/block);i<=(off+view)/block;i++){
      const x=i*block-off;
      ctx.drawImage(fonds,0,0,2172,712,x-3,rear-bh,block+6,bh+1);
      for(const [u,v] of [[.055,.33],[.137,.487],[.705,.335],[.785,.497],[.925,.66]]){
        const lit=clamp((light.phase-.10-random(i*100+u*343)*.64)*8);
        glow(ctx,x+u*block,rear-bh+v*bh,66,45,'#ffb45c',(.06+.48*lit+.05*sin(.19*t+u*94+i))*(1-.95*part));
      }
    }
    const distance=ctx.createLinearGradient(0,15,0,690);
    distance.addColorStop(0,'rgba(11,37,54,'+(.04*(1-night))+')');
    distance.addColorStop(.52,'rgba(9,19,59,'+(.04+night*.18)+')');
    distance.addColorStop(1,'rgba(16,25,60,'+(.04+night*.07)+')');
    ctx.fillStyle=distance;ctx.fillRect(0,-225,view,1075);
    ctx.restore();
  }
  const shopPanes=[
    // panorama, old area to clear, new painting crop, centre, width, height
    [0,545,973,15,719,.348,.198,.666],
    [0,973,1443,730,1441,.554,.200,.642],
    [1,1226,1715,1448,2166,.686,.210,.704]
  ];
  function dressShops(pen,panel,w,h) {
    if(panel===0){
      pen.clearRect(0,0,w*.251,h);
      pen.drawImage(art.cafe,.028*w,.069*h,.214*w,.721*h);
    }
    for(const [p,l,r,x,end,center,width,height] of shopPanes) {
      if(panel!==p) continue;
      pen.clearRect(l*w/2172,0,(r-l)*w/2172,h);
      pen.filter='contrast(1.06) saturate(.95) brightness(.93)';
      pen.drawImage(art.shops,x,0,end-x,710,(center-width/2)*w,(.788-height)*h,width*w,height*h);
    }
  }

  const objects=[
    [31,4,479,329],[549,4,473,329],[1149,0,281,333],
    [72,414,398,200],[625,340,288,330],[1101,364,355,295],
    [151,678,223,341],[516,680,494,341],[1042,713,477,291]
  ];
  // Panel-relative positions, aligned by contact with the pavement or ledge.
  const places=[
    [[4,.245,.799,81],[3,.087,.384,29],[0,.967,.818,147]],
    [[8,.088,.818,92],[5,.233,.80,104],[6,.588,.803,148],[7,.355,.335,61]],
    [[4,.298,.802,81],[2,.365,.798,204],[7,.782,.324,73],
     [6,.987,.805,126]]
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
  function accessories(ctx,panel,left,w,h,t,camera,view) {
    for(const [id,u,v,size] of places[panel]) {
      const x=left+u*w,y=h*v;
      if(!visible(x,160,camera,view))continue;
      if(v<.7) prop(ctx,id,x,y,size);
      else window.KoreaStreetLife.enqueue(y,()=>prop(ctx,id,x,y,size));
    }
    if(panel===0 && visible(left+430,370,camera,view)){
      // Individual bulbs above the first-floor terrace.
      for(const [u,v] of [[.132,.222],[.153,.245],[.178,.26],[.199,.263],[.228,.235]])
        glow(ctx,left+u*w,h*v,20,18,'#ffd891',.29+.08*sin(t*.71+u*177));
    }
  }
  // A single ground plane connects every opening, including the club forecourt.
  // Project world positions with the same horizon and depth as both pedestrian lanes.
  const courtArt={
    cart:[6,90,485,455],terrace:[534,54,465,491],books:[1036,84,493,448],
    bed:[5,606,503,339],rail:[527,679,480,262],bikes:[1027,663,508,287]
  };
  // World x, projected scale, prop, full height in world units. The rows at
  // .49 and .64 are left free for pedestrians. 201 units = one standing adult.
  const fixtures=[
    [-440,.57,'terrace',267],[16,.73,'bed',125],[342,.455,'bikes',125],
    [745,.58,'rail',111],[1000,.76,'bed',134],[1420,.46,'bed',116],
    [1810,.56,'books',279],[2160,.76,'rail',105],[2200,.565,'lamp',416],
    [2400,.46,'bed',135],[2510,.76,'bed',127],[2750,.55,'bikes',137],
    [3200,.455,'bed',134],[3270,.57,'cart',261],[3400,.76,'bed',123],
    [3930,.56,'bikes',135],[4260,.46,'rail',114],
    [4555,.72,'bed',119],[4735,.565,'terrace',274],[5010,.46,'bed',114],
    [5140,.76,'rail',104],[5230,.565,'lamp',408],[5430,.56,'terrace',250],
    [5770,.735,'bed',112],[6090,.455,'bikes',137],
    [6480,.57,'rail',105],[6640,.73,'bed',130],[7180,.47,'bed',113],
    [7530,.735,'rail',105],[7720,.73,'bed',108],[7790,.565,'books',298],
    [8070,.55,'lamp',431],[8160,.46,'bed',118],[8210,.735,'rail',102],
    [8440,.56,'terrace',253],[8595,.75,'bed',126],[8760,.46,'rail',110],
    [8900,.565,'bikes',134],[9180,.735,'bed',132],[9460,.46,'rail',116],
    [9476,.565,'lamp',446],[9570,.77,'bed',121],[9647,.575,'cart',267],
    [10076,.465,'bed',132],[10240,.73,'bikes',124],[10235,.56,'rail',113],
    [10580,.775,'bed',127],[10760,.46,'bed',133],[10820,.565,'bikes',127],
    [11025,.75,'rail',115],[11180,.56,'lamp',424],[11300,.75,'bed',121],
    [11425,.46,'bed',135],[11715,.55,'terrace',271],[11970,.46,'rail',111],
    [12150,.54,'lamp',416],[12490,.72,'bikes',125],[12940,.56,'cart',275],
    [13210,.46,'bed',121],[13550,.72,'rail',112],[13800,.54,'terrace',266],
    [14180,.76,'bed',125],[14550,.46,'bikes',126],[14900,.57,'lamp',410]
  ].sort((a,b)=>a[1]-b[1]);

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

  function middleDistance(ctx,camera,view,h,t,light){
    const center=camera+view/2;
    let next=0;
    for(const lane of [0,1,2]){
      window.HongdaeDistrict.layer(ctx,lane,camera,view,eye,front,t,light,shade,glow);
      const limit=[.49,.64,1][lane];
      while(next<fixtures.length&&fixtures[next][1]<limit){
        const [world,s,kind,size]=fixtures[next++];
        const x=center+(world-center)*s,y=eye+(front-eye)*s;
        if(visible(x,size*s*1.1,camera,view))fixture(ctx,kind,x,y,size*s,t,light);
      }
      if(lane===1){
        // Keep the customer on a continuous path even when the cart is off camera.
        const life=window.KoreaStreetLife;
        for(const [u,s,kind,size] of fixtures){
          if(kind!=='cart')continue;
          const time=(t+13*(6+(Math.floor(u/3100)*5)%12))%156;
          const start=82,finish=85.5;
          // He slows down in front of the cart, orders, then walks on.
          const distance=window.KoreaDemarche.escale(time,126,126*start,finish-start,.9)-126*start;
          const depth=s+.039,foot=eye+(front-eye)*depth;
          const x=center+(u-center)*s+(distance-size*.36)*depth;
          if(!visible(x,71,camera,view))continue;
          const attend=time>=start+.45&&time<=finish+.45;
          life.marcheur(ctx,'client-stand'+u,'tan',x,foot,197*depth,1,null,{sol:u*s+distance*depth,bouge:!attend,lean:attend?.016:0});
        }
      }
      if(lane===2)break;
      window.KoreaStreetLife.backstreet(ctx,t,camera,view,eye,front,h,lane);
    }
  }

  // This string is tied to the front walls, above the pedestrian opening.
  function festoon(ctx,camera,view,t,light){
    const a=9555,b=10072;
    if(!visible((a+b)/2,(b-a)/2,camera,view))return;
    const point=u=>[a+(b-a)*u,248+u*30+4*u*(1-u)*(83+sin(t*.72)*1.3)];
    ctx.save();ctx.strokeStyle='#292033';ctx.lineWidth=3.1;ctx.beginPath();
    ctx.moveTo(...point(0));
    for(let i=1;i<=32;i++)ctx.lineTo(...point(i/32));
    ctx.stroke();
    for(let i=1;i<15;i++){
      const [x,y]=point(i/15);
      ctx.fillStyle='#3f3039';ctx.fillRect(x-2.8,y,5.6,8);
      glow(ctx,x,y+11,23,26,'#ffaf55',.67-.46*light.day+.2*light.night);
      ctx.beginPath();ctx.ellipse(x,y+11,4.1,5.6,0,0,tau);
      ctx.fillStyle=light.day>.75?'#fff0c1':'#fff3c9';ctx.fill();
    }
    ctx.restore();
  }
  function blossoms(ctx,i,x,y,size,t){
    const crop=i===0?[0,0,762,568]:[781,0,755,562];
    const w=size*crop[2]/crop[3];
    crown(ctx,art.flora,crop,x-w*(i===0?.60:.445),y-size,w,size,t,i);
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
    ctx.fillStyle='rgba(192,225,255,'+evening(t).flash*.127+')';ctx.fillRect(camera,-220,view,layout.bottom+220);
    ctx.fillStyle='rgba(255,192,103,'+gold*.033+')';ctx.fillRect(camera,-220,view,layout.bottom+220);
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

  // Only upper-storey lights on the café and the club remain.
  function wallLights(ctx,cam,w,l){
    const on=(.065+.24*l.night+.047*l.over)*(1-.9*jour(l));
    for(const [x,y,base] of [[259,294,432],[10042,454,572],[10590,454,572]]){
      if(x<cam-240||x>cam+w+240)continue;
      weather.fixture(ctx,x,y,base,base===572?'#ff985e':'#ffcc85',62,on,l);
    }
  }

  // Two lamp posts per shop panel. The fifth flag is by the station.
  const panelFlags=[[0,null],[null,1],[2,3]];
  function drawScenery(ctx, time, width, height, camera, viewWidth) {
    if (!ready(pavement) || !ready(trottoir) || !Object.values(plein).every(ready) || !facades.every(ready) || !Object.values(art).every(ready)) return false;
    const t=motion.matches?0:time, light=evening(t), soft=window.KoreaSigns.isSoft();
    const h=height;
    foliage.length=0;
    // Le sol n'est pas une lampe : la nuit, il ne rayonne jamais, ni dans les ruelles ni devant.
    foliage.push({sol:true,mode:'source-over',args:[plat,camera,FOND,viewWidth,layout.kerb-FOND]});
    horizon(ctx,t,h,camera,viewWidth,light);
    courtyard(ctx,camera,viewWidth,light);
    paintedSurface(ctx,camera,viewWidth,jour(light));
    // Sous la pluie, la pierre fonce partout pareil, du fond des ruelles à la bordure, sans toucher aux objets posés dessus.
    if(light.damp>.01){
      ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.52*light.damp;ctx.fillStyle='#182a4a';
      ctx.fillRect(camera,FOND,viewWidth,layout.kerb-FOND);ctx.restore();
    }
    middleDistance(ctx,camera,viewWidth,h,t,light);
    weather.drops(ctx,camera,viewWidth,light,0);
    cables(ctx,camera,viewWidth,t);
    window.HongdaeBlock.gardens(ctx,t,camera,viewWidth,crown,shade,eye,front,light);
    festoon(ctx,camera,viewWidth,t,light);
    for (let index = 0; index < facades.length; index++) {
      const left = index * width;
      if (left > camera + viewWidth + h || left + width + h*1.35 < camera) continue;
      const garden = left + gardens[index] * width;
      const treeSize=h*[.57,.54,.79][index];
      if(visible(garden,680,camera,viewWidth)){
        shade(ctx,garden,h*.795,364,42,.61);
        for(let i=0;i<22;i++){
          const dx=(random(i+16)-.5)*720;
          shade(ctx,garden+dx,h*(.797+random(i+51)*.066),35+random(i)*62,6+random(i+3)*11,.28);
        }
        if(index===1&&ready(tree)){
          weather.groundShadow(ctx,'cherry',tree,[0,0,tree.naturalWidth,tree.naturalHeight],garden,h*.784,treeSize,treeSize,.5,light);
        }else{
          const crop=index===0?[0,0,762,568]:[781,0,755,562];
          weather.groundShadow(ctx,'bloom'+index,art.flora,crop,garden,h*.797,treeSize*crop[2]/crop[3],treeSize,index===0?.60:.445,light);
        }
        if(index===1 && ready(tree)) {
          ctx.save();ctx.globalAlpha=.91;cherryTree(ctx,garden,h*.784,treeSize,t,index);ctx.restore();
        }
        else blossoms(ctx,index,garden,h*.797,treeSize,t);
        for(let i=0;i<118;i++){
          const x=garden+(random(i)-.5)*720, y=h*.797+random(i+43)**3*117;
          ctx.fillStyle=i%2?'#ffbad4b8':'#ffe0cec2';
          ctx.beginPath();ctx.ellipse(x,y,2+random(i+148)*6,2,random(i)*1.6-.8,0,tau);ctx.fill();
        }
      }
      if(index===0&&camera<h*.77)blossoms(ctx,2,-100,h*.799,h*.89,t);
      for(const sign of Object.values(window.KoreaSigns.byId)){
        if(sign.panel!==index)continue;
        const x=left+(sign.rect[0]+sign.rect[2]*.5)*width;
        if(!visible(x,600,camera,viewWidth))continue;
        shade(ctx,x,h*.792,sign.rect[2]*width*.82,40,.75);
        glow(ctx,x,h*.807,sign.rect[2]*width*.52,76,sign.color,soft ? .055 : .13+.14*light.night);
      }
      const original=balancedFacade(facades[index]);
      const painting=fondu(index===2?tenantFacade(original):original,plein['facades-'+index],jour(light));
      ctx.drawImage(painting,left,0,width,h);
      foliage.push({mode:'destination-out',args:[painting,left,0,width,h]});
      weather.roof(ctx,'roof'+index,painting,left,0,width,h,light);
      StreetGlass.depth(ctx,index,left,width,h,camera,viewWidth,light,painting);
      window.KoreaStreetLife.drawShopLife(ctx,index,left,width,h,t,camera,viewWidth);
      StreetGlass.shops(ctx,index,left,width,h,camera,viewWidth,light,grade(art.buildings,'brick'));
      if(ready(bench)&&visible(garden,320,camera,viewWidth))
        window.KoreaStreetLife.enqueue(h*.798,()=>{
          const bh=h*.143,bw=bh*bench.naturalWidth/bench.naturalHeight;
          // The two right-hand planters occupied the plinths. Keep each
          // bench at its original scale, including the legs and left pot.
          const keep=index<2?.777:1;
          ctx.drawImage(bench,0,0,bench.naturalWidth*keep,bench.naturalHeight,
            garden-bw*.5,h*.798-bh*.82,bw*keep,bh);
        });
      window.KoreaSigns.draw(ctx,index,left,width,h,t,camera,viewWidth);
      accessories(ctx,index,left,width,h,t,camera,viewWidth);
      if(ready(lamp))for(const [j,pos] of [index===1?.003:.023,gardens[index]+(index===2 ? .145 : .061)].entries()){
        const x=left+pos*width;
        // Register the pool before culling the post so the light can still
        // travel across the rear of a bus entering the frame.
        weather.streetLamp(x+69,light);
        if(!visible(x,190,camera,viewWidth))continue;
        streetLamp(ctx,x,h,t,light,soft,panelFlags[index][j]);
      }
    }
    window.KoreaStreetLife.drawNightclub(ctx,facades.length*width,width,h,t,camera,viewWidth);
    if(camera+viewWidth>13150&&ready(tree)){
      shade(ctx,13641,842,300,30,.62);
      cherryTree(ctx,13641,838,684,t,1);
    }
    if(ready(lamp)){
      weather.streetLamp(13074,light);
      if(visible(13005,190,camera,viewWidth))streetLamp(ctx,13005,h,t,light,soft,4);
    }
    window.HongdaeDistrict.activities(ctx,t,camera,viewWidth,light,shade,glow);
    window.HongdaeBlock.draw(ctx,t,camera,viewWidth,light,shade);
    weather.streetLight(ctx,camera,viewWidth,light,foliage);
    wallLights(ctx,camera,viewWidth,light);
    curb(ctx,camera,viewWidth,h,light);
    if(light.damp>.01)rain(ctx,camera,viewWidth,h,t,light,soft);
    window.HongdaeDistrict.pavement(ctx,camera,viewWidth,t,light,glow,shade);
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
  window.KoreaDreamsAtmosphere = {nuage:cloud,floristBike:(ctx,x,y,h)=>{if(ready(art.objects))prop(ctx,1,x,y,h)},evening,drawScenery, drawPetals, skyline:()=>grade(art.buildings,'brick'), finish, images:[...window.HongdaeDistrict.images,...Object.values(art),...Object.values(plein),pavement,trottoir,tree,lamp,bench,cloud,flagSprite,...facades]};
})();
