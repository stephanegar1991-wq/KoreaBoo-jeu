(() => {
  'use strict';
  const signs = [
    {id:'cafe', name:'Sakura Café', ko:'사쿠라 카페', panel:0, rect:[.039,.411,.192,.072], base:'#59443c', ink:'#fff0cd', color:'#ffb994', kind:'steam', icon:'M4 10h14v4a7 7 0 0 1-14 0z M18 11h3a2 2 0 0 1 0 4h-3 M3 22h19 M8 6q-3-3 0-5 M13 6q-3-3 0-5 M20 4l2-2 2 2-2 2z'},
    {id:'fashion', name:'Seoul Style', ko:'서울 스타일', panel:0, rect:[.252,.460,.192,.088], base:'#211c28', ink:'#ead9ff', color:'#eec980', kind:'sweep', icon:'M12 9V7a2 2 0 1 0-2-2 M12 9 2 17v2h20v-2z'},
    {id:'music', name:'Glow Beauty', ko:'글로우 뷰티', panel:0, rect:[.460,.477,.188,.074], base:'#655050', ink:'#fffce5', color:'#ffdb9c', kind:'sparkle', icon:'M4 10h7v12H4z M6 6h3v4H6z M15 8h6v14h-6z M16 8V5l4-3v6 M2 22h21'},
    {id:'restaurant', name:'Kimchi House', ko:'김치 하우스', panel:0, rect:[.815,.357,.153,.093], base:'#472420', ink:'#ffe8ba', color:'#ff9d59', kind:'lantern', icon:'M2 12h20a10 10 0 0 1-20 0z M8 22h8 M8 9q-3-3 0-7 M13 9q-3-3 0-7 M18 9q-3-3 0-7'},
    {id:'market', name:'Seoul Market', ko:'서울 마켓', panel:1, rect:[.058,.355,.148,.083], base:'#17483e', ink:'#f1fff0', color:'#74e1cb', kind:'promo', icon:'M2 10h20l-3 11H5z M6 10l5-7 M18 10l-5-7 M9 13v5 M15 13v5'},
    {id:'karaoke', name:'Moon Karaoke', ko:'문 노래방', panel:1, rect:[.273,.338,.136,.122], base:'#302042', ink:'#f9e3ff', color:'#ff8edb', kind:'notes', icon:'M11 3a7 7 0 1 0 8 9 7 7 0 0 1-8-9z M15 17l-3 5 M16 17l5-5a2 2 0 0 0-3-3l-5 5z'},
    {id:'arcade', name:'Dream Dance Studio', ko:'드림 댄스 스튜디오', panel:1, rect:[.585,.449,.202,.084], base:'#1c2447', ink:'#e1ecff', color:'#81aaff', kind:'rhythm', icon:'M15 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M4 8l8 3 8-4 M12 11l-2 5-6 5 M10 16l7 1 3 5'},
    {id:'photo', name:'Seoul Memories', ko:'서울 메모리즈', panel:1, rect:[.824,.355,.142,.093], base:'#2b455b', ink:'#edf9ff', color:'#b6dafe', kind:'flash', icon:'M2 7h5l2-3h6l2 3h5v14H2z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0z'},
    {id:'stationery', name:'Dream Books', ko:'드림 북스', panel:2, rect:[.068,.339,.244,.109], base:'#303f33', ink:'#fff0ca', color:'#e8bb78', kind:'warm', icon:'M12 6Q6 2 2 5v15q5-3 10 1 5-4 10-1V5q-5-3-10 1z M12 6v15'},
    {id:'flowers', name:'Bloom & Love', ko:'블룸 앤 러브', panel:2, rect:[.741,.337,.215,.111], base:'#495643', ink:'#fff4df', color:'#f6b9c9', kind:'bloom', icon:'M12 16l-4 6 8-1z M12 16V9 M12 16 6 9 M12 16l6-7 M8 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0z M14 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z M20 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0z'}
  ];
  // Keep the mission ids accessible to rooms and quests. Only the current
  // Hongdae tenant contributes to outdoor light, reflections and rain sounds.
  const relocated = {
    stationery: {crop:[44,790],door:441},
    flowers: {crop:[1505,616],door:1838}
  };
  const tenants = [
    {id:'respawn',name:'RESPAWN',ko:'리스폰 PC방',panel:2,rect:[.068,.339,.244,.109],color:'#5aebcf',kind:'rhythm',shop:[154,246,522,318],door:[441,116]},
    {id:'kverse',name:'K-VERSE',ko:'케이벌스',panel:2,rect:[.741,.337,.215,.111],color:'#ffa9dc',kind:'sparkle',shop:[1604,246,461,318],door:[1838,106]}
  ];
  const former = Object.assign(new Image(),{src:'assets/layers/facades-2.webp'});
  for(const tenant of tenants){
    tenant.image=Object.assign(new Image(),{src:'assets/additions/'+tenant.id+'.webp'});
  }
  const storageKey = 'koreaboo-soft-lights';
  let soft = false;
  try { soft = localStorage.getItem(storageKey) === '1'; } catch {}
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const byId = Object.fromEntries(signs.map(sign => [sign.id, sign]));
  for(const id of Object.keys(relocated))Object.defineProperty(byId,id,{enumerable:false});
  for(const tenant of tenants)byId[tenant.id]=tenant;
  const clamp = value => Math.max(0, Math.min(1, value));
  for (const sign of signs) {
    sign.mark = new Path2D(sign.icon);
    sign.letters = new Image();
    sign.letters.src = 'assets/signs/' + sign.id + '.png';
  }

  function plate(sign, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width);
    canvas.height = Math.ceil(height);
    const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#18161e');
    bg.addColorStop(.24, sign.base);
    bg.addColorStop(.84, sign.base);
    bg.addColorStop(1, '#201923');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    if (['steam','warm','lantern'].includes(sign.kind)) {
      ctx.strokeStyle = '#ebc39324';
      for (let i=0;i<8;i++) {
        ctx.beginPath();
        ctx.moveTo(0,i*height/8);
        ctx.quadraticCurveTo(width*.59,i*height/8+Math.sin(i)*13,width,i*height/8+3);
        ctx.stroke();
      }
    } else if (['notes','rhythm','photo'].includes(sign.kind)) {
      ctx.strokeStyle = sign.color + 'a8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(4,4,width-8,height-8,12); ctx.stroke();
    } else if (sign.kind === 'promo') {
      ctx.fillStyle = '#56ceb6';
      ctx.fillRect(0,0,width,5);
      ctx.fillRect(0,height-5,width,5);
    }
    const logoSize = height * .49;
    ctx.save();
    ctx.translate(height * .18, height * .26);
    ctx.scale(logoSize / 24, logoSize / 24);
    ctx.strokeStyle = sign.color;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(sign.mark);
    ctx.restore();
    const cx = width / 2;
    let letters = sign.letters;
    if (letters.naturalWidth) {
      const tint = document.createElement('canvas');
      tint.width = letters.naturalWidth;
      tint.height = letters.naturalHeight;
      const pen = tint.getContext('2d');
      pen.drawImage(letters, 0, 0);
      pen.globalCompositeOperation = 'source-in';
      pen.fillStyle = sign.ink;
      pen.fillRect(0, 0, tint.width, tint.height);
      letters = tint;
      const scale = Math.min(height * .62 / tint.height, (width - height * .83) / tint.width);
      if (['sweep','warm','bloom'].includes(sign.kind)) {
        ctx.shadowColor='#080812'; ctx.shadowOffsetY=3; ctx.shadowBlur=2;
      } else if (sign.id==='music') {
        ctx.shadowColor='#ffbf74';
        ctx.shadowBlur=14;
        ctx.drawImage(tint,cx-tint.width*scale/2,height*.012,tint.width*scale,tint.height*scale);
        ctx.shadowBlur=5;
      } else if (['notes','rhythm'].includes(sign.kind)) {
        ctx.shadowColor=sign.color; ctx.shadowBlur=8;
      }
      ctx.drawImage(tint, cx - tint.width * scale / 2, height * .012, tint.width * scale, tint.height * scale);
      ctx.shadowBlur=0; ctx.shadowOffsetY=0;
    } else {
      ctx.fillStyle = sign.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 ' + Math.floor(height * .4) + 'px "Noto Sans KR", "Malgun Gothic", sans-serif';
      ctx.fillText(sign.ko, cx, height * .39, width - height * .85);
    }
    ctx.fillStyle = sign.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 ' + Math.floor(height * .237) + 'px ' + (['warm','steam','bloom'].includes(sign.kind) ? 'Georgia' : 'system-ui');
    if(sign.id==='music'){
      ctx.shadowColor='#ffd494';
      ctx.shadowBlur=6;
    }
    ctx.fillText(sign.name, cx, height * .79, width - height * .85);
    return canvas;
  }

  function effects(ctx, sign, x, y, w, h, streetHeight, time, index) {
    const strong = sign.kind === 'notes' || sign.kind === 'rhythm';
    const t = time + index * 1.71;
    const wave = .5 + .5 * Math.sin(t * (strong ? 1.18 : .59));
    const low = soft || reduced.matches;
    const gain = low ? .14 : 1;
    const center = x + w * .5;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const spill=ctx.createRadialGradient(center,y+h,0,center,y+h,w*.76);
    spill.addColorStop(0,sign.color+'40');spill.addColorStop(1,sign.color+'00');
    ctx.fillStyle=spill;ctx.globalAlpha=gain*.67;ctx.fillRect(x-w*.27,y-w*.78,w*1.54,w*1.7);
    ctx.globalAlpha=1;
    const reflection = ctx.createRadialGradient(center, 0, 2, center, 0, w * .62);
    reflection.addColorStop(0, sign.color + Math.round((strong ? 81 : 45) * gain * (.65 + wave * .35)).toString(16).padStart(2,'0'));
    reflection.addColorStop(1, sign.color + '00');
    ctx.save();
    ctx.translate(0, streetHeight * .868);
    ctx.scale(1, .30);
    ctx.fillStyle = reflection;
    ctx.fillRect(x - w * .15, -100, w * 1.3, w * .62 + 100);
    ctx.restore();
    const glass = ctx.createLinearGradient(0, y + h, 0, streetHeight * .75);
    glass.addColorStop(0, sign.color + '00');
    glass.addColorStop(.24, sign.color + Math.round((13 + wave * 13) * gain).toString(16).padStart(2,'0'));
    glass.addColorStop(1, sign.color + '00');
    ctx.fillStyle = glass;
    ctx.fillRect(x + w * .10, y + h, w * .80, streetHeight * .75 - y - h);
    if (low) { ctx.restore(); return; }
    ctx.strokeStyle = sign.color;
    ctx.fillStyle = sign.color;
    ctx.lineWidth = 2;
    if (sign.kind === 'sweep') {
      // Light only the hanger emblem. A full-height scan used to leave
      // an opaque-looking gold bar sweeping over the shop name.
      ctx.save();
      const emblemX=x+h*.425, emblemY=y+h*.50;
      const sheen=ctx.createRadialGradient(emblemX,emblemY,1,emblemX,emblemY,h*.28);
      sheen.addColorStop(0,'#ffe5ae28');
      sheen.addColorStop(1,'#ffe5ae00');
      ctx.globalAlpha=.35+.45*wave;
      ctx.fillStyle=sheen;ctx.fillRect(emblemX-h*.3,emblemY-h*.3,h*.6,h*.6);
      ctx.restore();
    } else if (sign.kind === 'steam' || sign.kind === 'lantern') {
      for (let i = 0; i < 3; i++) {
        const p = (t * .36 + i / 3) % 1;
        const sx = x + h * (.34 + i * .1);
        const sy = y + h * .32 - p * 29;
        ctx.globalAlpha = Math.sin(p * Math.PI) * .44;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 8);
        ctx.bezierCurveTo(sx + 8, sy + 3, sx - 7, sy, sx + 2, sy - 7);
        ctx.stroke();
      }
    } else if (strong) {
      for (let i = 0; i < 9; i++) {
        ctx.globalAlpha = .25 + .65 * (.5 + .5 * Math.sin(t * 2 + i * .72));
        const dx = x + w * (.12 + i * .095);
        ctx.fillRect(dx, y + h - 9, w * .045, 3);
      }
      if (sign.kind === 'notes') {
        ctx.font = '24px system-ui';
        ctx.globalAlpha = .4 + wave * .35;
        ctx.fillText('♪', x + w - 24, y + 28 - wave * 9);
      }
    } else if (['sparkle','bloom','flash','promo'].includes(sign.kind)) {
      const period = sign.kind === 'flash' ? 8 : 4.5;
      const glint = Math.sin(Math.PI * (t % period) / period) ** (sign.kind === 'flash' ? 18 : 5);
      ctx.globalAlpha = glint * .78;
      const sx = x + w - 18;
      const sy = y + h * .26;
      if (sign.kind === 'promo') {
        ctx.fillRect(sx - 18, y + h - 14, 24, 5);
      } else {
        ctx.beginPath();
        ctx.moveTo(sx-8, sy); ctx.lineTo(sx+8, sy);
        ctx.moveTo(sx, sy-8); ctx.lineTo(sx, sy+8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function bookBracket(ctx,sign,x,y){
    ctx.save();
    ctx.translate(x,y);ctx.scale(.72,.72);
    ctx.strokeStyle='#222630';ctx.lineWidth=10;ctx.lineJoin='round';
    const arm=new Path2D('M-8 -25V51M-8 0H118M-8 38L39 0M28 0V30M96 0V30');
    ctx.stroke(arm);
    ctx.strokeStyle='#b29569';ctx.lineWidth=2;ctx.stroke(arm);
    ctx.translate(62,88);
    ctx.transform(.93,-.1,0,1,0,0);
    const burnish=ctx.createLinearGradient(-53,-56,42,62);
    burnish.addColorStop(0,'#526658');
    burnish.addColorStop(.52,'#233c36');
    burnish.addColorStop(1,'#182621');
    ctx.fillStyle=burnish;
    ctx.strokeStyle='#302723';ctx.lineWidth=10;
    ctx.beginPath();ctx.roundRect(-53,-60,106,120,21);ctx.stroke();ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle='#e9cb8d';ctx.stroke();
    ctx.save();ctx.translate(-30,-45);ctx.scale(2.5,2.5);
    ctx.lineWidth=1.5;ctx.stroke(sign.mark);ctx.restore();
    ctx.fillStyle='#ffedbd';ctx.font='bold 23px Georgia';ctx.textAlign='center';
    ctx.fillText('BOOKS',0,40);
    ctx.restore();
  }

  function board(ctx,sign,index,left,width,height,time){
      const [rx, ry, rw, rh] = sign.rect;
      const x = left + rx * width, y = ry * height, w = rw * width, h = rh * height;
      const loaded = !!sign.letters.naturalWidth;
      if (!sign.plate || sign.loaded !== loaded) {
        sign.plate = plate(sign, w, h);
        sign.loaded = loaded;
      }
      ctx.save();

      if (!soft && !reduced.matches) {
        ctx.shadowColor = sign.color + '63';
        ctx.shadowBlur = 4 + 5 * (.5 + .5 * Math.sin(time * .65 + index * 2));
      }
      ctx.drawImage(sign.plate, x, y, w, h);
      ctx.restore();
      effects(ctx, sign, x, y, w, h, height, time, index);
      if(sign.id==='stationery')bookBracket(ctx,sign,x+w-5,y+22);
  }

  // Draw only the moved building, preserving the original art, signage,
  // animated highlights and projecting book sign. Coordinates track the door.
  // Tint just the blooms in the eastern planter. Leave the leaves, stone,
  // glazing unchanged, and reuse the result at night.
  function bookPlanter(source){
    const tile=document.createElement('canvas');
    tile.width=156;tile.height=131;
    const p=tile.getContext('2d');
    p.drawImage(source,678,435,156,131,0,0,156,131);
    if(location.protocol!=='file:'){
      const pixels=p.getImageData(0,0,156,131),a=pixels.data;
      for(let i=0;i<a.length;i+=4){
        const r=a[i],g=a[i+1],b=a[i+2];
        const mix=Math.min(1,Math.max(0,Math.min(r-g,b-g)/44))*Math.min(1,r/165);
        a[i]-=mix*(r-g)*.85;a[i+1]+=mix*(b-g)*.35;a[i+2]+=mix*18;
      }
      p.putImageData(pixels,0,0);
    }
    return tile;
  }
  function moved(ctx,id,centerX,groundY,width,light,eye,view){
    const time=light.time;
    const building=relocated[id];
    if(!building || !former.naturalWidth)return;
    const source=window.KoreaDreamsAtmosphere?.movedArt?.()||former;
    const [left,w]=building.crop,scale=width/w;
    ctx.save();
    ctx.translate(centerX,groundY);
    ctx.scale(scale,scale);
    ctx.translate(-building.door,-564);
    ctx.drawImage(source,left,0,w,582,left,0,w,582);
    if(id==='stationery'){
      if(!building.planter||building.source!==source)building.planter=bookPlanter(source);
      ctx.drawImage(building.planter,678,435);
    }
    // Shade the masonry only, preserving the transparency of the roofline.
    if(!building.shade||building.source!==source){
      const tile=document.createElement('canvas');tile.width=w;tile.height=582;
      const p=tile.getContext('2d');p.drawImage(source,left,0,w,582,0,0,w,582);
      if(building.planter)p.drawImage(building.planter,678-left,435);
      p.globalCompositeOperation='source-atop';
      const tint=p.createLinearGradient(0,0,0,582);
      for(const [a,alpha] of [[0,.66],[.35,.49],[.6,.37],[.76,.11],[1,.54]])tint.addColorStop(a,'rgba(22,25,53,'+alpha+')');
      p.fillStyle=tint;p.fillRect(0,0,w,582);building.shade=tile;building.source=source;
    }
    ctx.save();ctx.globalAlpha=light.night*.90+light.over*.09;
    ctx.drawImage(building.shade,left,0);ctx.restore();
    StreetGlass.relocated(ctx,id,building.door+(eye-centerX-view/2)/scale,view/scale,light,source);
    board(ctx,byId[id],signs.indexOf(byId[id]),0,2172,724,time);
    ctx.restore();
  }

  // Keep the doorway scale independent of the width of the display cases.
  // Keep the surrounding masonry and roof on the shared façade layer.
  function tenantFront(ctx, shop, time, eye, light){
    const [x,y,w,h]=shop.shop,[cx,door]=shop.door;
    if(!shop.graded){
      const tile=document.createElement('canvas'),source=shop.image;
      tile.width=source.naturalWidth;tile.height=source.naturalHeight;
      const p=tile.getContext('2d');
      p.filter=shop.id==='kverse'?'saturate(.59) brightness(.90) contrast(1.05)':'saturate(.76) brightness(.96) contrast(1.04)';
      p.drawImage(source,0,0);shop.graded=tile;
    }
    const image=shop.graded, iw=image.width;
    const top=335, l=cx-door/2, r=cx+door/2;
    ctx.drawImage(image,0,0,iw,252,x,y,w,top-y+1);
    // Keep the frame still. Move only the merchandise inside the cutouts.
    const panel=(a,b,u,v,pan)=>ctx.drawImage(image,a+10-pan,251,b-a-20,636,u,top,v-u,y+h-top);
    panel(0,296,x,l+1,0);
    panel(590,iw,r-1,x+w,0);
    panel(296,590,l,r,0);
    StreetGlass.tenantDepth(ctx,shop.id,eye,light,(c,dx)=>{
      c.translate(-dx,0);
      panel(0,296,x,l+1,Math.max(-9,Math.min(9,dx*276/(l-x))));
      panel(590,iw,r-1,x+w,Math.max(-9,Math.min(9,dx*(iw-610)/(x+w-r))));
    });
    const dark=shop.id==='respawn',edge=x+w,floor=y+h;
    ctx.save();
    const metal=ctx.createLinearGradient(0,top-5,0,top+9);
    for(const [p,col] of [[0,'#27202b'],[.25,dark?'#87989a':'#b69483'],[.39,'#433839'],[.74,'#241e29'],[1,'#141520']])metal.addColorStop(p,col);
    ctx.fillStyle=metal;ctx.fillRect(x-5,top-5,w+10,13);
    const shadow=ctx.createLinearGradient(0,top+8,0,top+54);
    shadow.addColorStop(0,'#100d1cb0');shadow.addColorStop(1,'#17102100');
    ctx.fillStyle=shadow;ctx.fillRect(x,top+8,w,46);
    for(const [u,dir] of [[x,1],[l,-1],[r,1],[edge,-1]]){
      const bevel=ctx.createLinearGradient(u,0,u+dir*11,0);
      for(const [p,col] of [[0,'#191722'],[.3,dark?'#786c65':'#987663'],[.48,'#d7c7a6'],[.6,'#423439'],[1,'#0f1020cc']])bevel.addColorStop(p,col);
      ctx.fillStyle=bevel;ctx.fillRect(u,top+7,dir*11,floor-top-7);
    }
    for(const [a,b] of [[x,l],[r,edge]]){
      ctx.fillStyle='#191920aa';ctx.fillRect(a,floor-12,b-a,12);
      ctx.fillStyle='#cfbba470';ctx.fillRect(a,floor-12,b-a,1.5);
      const led=ctx.createRadialGradient((a+b)/2,top+9,1,(a+b)/2,top+9,62);
      led.addColorStop(0,dark?'#c5ecff86':'#ffe6ad7a');led.addColorStop(1,'#fff6dd00');
      ctx.fillStyle=led;ctx.fillRect(a,top+7,b-a,65);
      ctx.fillStyle='#ffefd7';ctx.fillRect((a+b)/2-8,top+6,16,2);
    }
    ctx.fillStyle='#38313a';ctx.fillRect(l-4,floor-4,door+8,8);
    ctx.fillStyle='#bcb09d';ctx.fillRect(l-4,floor-4,door+8,2);
    ctx.fillStyle='#20152273';ctx.fillRect(x,floor,w,3);
    const glow=ctx.createLinearGradient(0,floor,0,floor+31);
    glow.addColorStop(0,shop.color+'58');glow.addColorStop(1,shop.color+'00');
    ctx.globalAlpha=.22+.47*light.night;ctx.fillStyle=glow;ctx.fillRect(l,floor,door,31);
    ctx.restore();
    effects(ctx,shop,x,y,w,top-y,724,time,8+tenants.indexOf(shop));
  }

  function draw(ctx, panel, left, width, height, time, camera, viewWidth) {
    if(panel===2){
      ctx.save();
      ctx.translate(left,0);
      ctx.scale(width/2172,height/724);
      for(const shop of tenants){
        const [x,y,w,h]=shop.shop;
        if(!shop.image.naturalWidth||left+x*width/2172>camera+viewWidth+80||left+(x+w)*width/2172<camera-80)continue;
        tenantFront(ctx,shop,time,(camera+viewWidth*.5-left)*2172/width,HongdaeWeather.evening(time));
      }
      StreetGlass.tenants(ctx,(camera-left)*2172/width,viewWidth*2172/width,HongdaeWeather.evening(time));
      ctx.restore();
      return;
    }
    signs.forEach((sign, index) => {
      if (panel !== sign.panel) return;
      const x=left+sign.rect[0]*width,w=sign.rect[2]*width;
      if (x + w * 1.2 < camera || x - w * .2 > camera + viewWidth) return;
      board(ctx,sign,index,left,width,height,time);
    });
  }

  function toggle() {
    soft = !soft;
    try { localStorage.setItem(storageKey, soft ? '1' : '0'); } catch {}
    return soft;
  }
  window.KoreaSigns = {draw,moved,byId,toggle,isSoft:()=>soft,
    images:[...signs.map(sign=>sign.letters),former,...tenants.map(shop=>shop.image)]};
})();
