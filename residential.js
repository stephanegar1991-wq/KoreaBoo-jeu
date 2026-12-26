// Outdoor destinations share Hongdae's controls, projection and clock.
(() => {
  'use strict';
  const image=new Image();
  // Coordinates from the approved 2172 × 724 panorama. The walk line
  // runs between the base of the façades (580) and the kerb (629).
  const blocks=window.ResidentialBlocks;
  const originalWidth=2172,W=originalWidth+blocks.addedWidth,H=724;
  const scale=1.57, width=(W+1406)*scale, pathY=610;
  const life=ResidentialLife.create(scale,pathY,W+1406);
  // Composite light on the original paint at native resolution. Dark wood,
  // railings, furniture and the ink lines retain their own contrast.
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const original={width:originalWidth};
  function buffer(h,w){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d');
  }
  function nightLighting(panel,late=false){
    const c=buffer(H,panel.width);
    const ambient=c.createLinearGradient(0,0,0,H);
    for(const [at,color] of [[0,'#252d58'],[.16,'#3d4974'],[.34,'#525e8d'],
      [.64,'#47527c'],[.8,'#455174'],[.87,'#535c86'],[1,'#3a4167']])ambient.addColorStop(at,color);
    c.fillStyle=ambient;c.fillRect(0,0,panel.width,H);

    // All coordinates are on the panorama, never in the camera's frame.
    function within(points,paint){
      c.save();c.beginPath();c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.closePath();c.clip();paint();c.restore();
    }
    function wash(x,y,rx,ry,power,color='#ffcb95',angle=0){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color);g.addColorStop(.28,color+'cb');
      g.addColorStop(.68,color+'48');g.addColorStop(1,color+'00');
      c.globalAlpha=power;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    // Individual panes bounded by the inside edges of each frame. The
    // dimmer edges leave the curtains and reflections readable.
    function glazing(columns,rows,x,y,rx,ry,power,color='#ffe1ad'){
      c.save();c.beginPath();
      for(const [l,r] of columns)for(const [t,b] of rows)c.rect(l,t,r-l,b-t);
      c.clip();wash(x,y,rx,ry,power,color);c.restore();
    }
    function down(x,y,h,spread,power){
      // The recess hides the top of the beam. Spread below it with a
      // soft penumbra rather than a hard triangle across the door.
      within([x-spread,y-1,x+spread,y-1,x+spread,y+h,x-spread,y+h],()=>{
        wash(x,y+3,spread*.31,h*.29,power*.76);
        wash(x,y+h*.28,spread*.56,h*.31,power*.46);
        wash(x,y+h*.51,spread*.94,h*.48,power*.21);
      });
      wash(x,y,8,4,.98,'#fff6d5');
    }
    // Pools lie on the paving, interrupted at the raised kerb.
    function paving(x,y,rx,ry,power,color='#ffc586'){
      within([0,580,W,580,W,629,0,629],()=>wash(x,y,rx,ry,power,color));
    }

    if(panel!==original){
      blocks.lighting(c,panel,{wash,glazing,down,paving,late});
    }else{
    // Furniture shop. Separate the awning, display bays and glazed door.
    wash(273,283,175,84,.18);
    glazing([[165,214],[219,243],[246,270],[273,297],[300,324],[328,352],[355,381]],
      [[229,253],[257,289],[293,319]],286,281,163,103,.92);
    wash(301,282,30,31,.74,'#fff0c2');
    wash(255,361,171,31,.48);
    wash(248,493,235,135,.38);
    within([178,420,249,420,249,553,138,553,134,541,126,532,118,529,118,453,178,453],()=>{
      wash(191,478,130,147,.98,'#fff1c8');
      wash(195,442,22,23,1,'#ffffe5');
    });
    glazing([[268,288],[291,311]],[[438,467],[470,496],[500,529]],
      283,473,62,99,.82);
    glazing([[329,405]],[[422,455],[459,482],[486,511]],358,457,81,108,.98);
    wash(358,445,24,17,1,'#fffce2');
    wash(367,535,64,42,.35);
    wash(131,540,46,49,.33);
    wash(116,431,95,41,.24,'#ffe5b7');
    paving(192,576,165,48,.43);paving(359,576,94,37,.37);

    // Apartment. A few occupied rooms, one dim stairwell, recessed lobby.
    glazing([[493,518],[522,548],[551,576],[580,605]],[[138,178],[182,213]],
      572,176,112,65,late?.05:.54);
    glazing([[670,692],[695,718],[722,741],[745,765]],[[138,173]],705,163,94,48,late?.71:.22);
    const stair=[[807,829],[833,853]];
    glazing(stair,[[106,149],[154,180]],821,162,52,80,.72);
    glazing(stair,[[218,260],[265,293]],834,265,54,76,.32);
    glazing(stair,[[332,377],[382,415]],822,365,45,79,.54);
    glazing([[494,518],[522,548],[552,576],[580,604]],[[252,299]],522,271,102,58,.28);
    wash(709,289,91,74,.15);
    glazing([[669,692],[695,717],[721,742],[746,763]],[[252,299],[303,335]],
      706,288,86,74,late?.09:.94);
    wash(706,291,16,19,late?.12:.9,'#fff5cf');
    within([562,389,797,389,783,405,783,579,570,579,570,404],()=>{
      wash(664,489,170,184,.36);
      for(const x of [606,653,708,753])down(x,394,80,40,.64);
    });
    glazing([[586,621],[627,679],[685,719],[724,746]],[[406,429],[434,569]],
      668,493,146,153,1,'#fff1c3');
    wash(662,479,54,57,.41);
    wash(545,501,43,82,.29);wash(796,505,52,103,.28);
    paving(668,578,150,60,.62);

    // Garden. Preserve the painted luminous glass. Small local scatter and
    // separate pools on the path, leaves, wooden slats and raised planters.
    for(const [x,y,side] of [[70,312,1],[961,383,1],[1284,383,-1]]){
      wash(x,y,39,48,.3);
      wash(x,y,13,18,1,'#ffecb6');
      glazing([[x-8,x+8]],[[y-11,y+10]],x,y,18,22,1,'#ffffe9');
      wash(x+side*24,y+34,49,94,.22,'#ffcb83',-side*.46);
    }
    wash(84,340,36,49,.28);paving(65,595,88,37,.27);
    wash(1167,430,8,10,.88,'#ffebc4');
    wash(1166,469,39,12,.23);
    wash(942,483,74,63,.58,'#ffce87',.19);
    wash(1292,492,77,64,.55,'#ffca90',-.12);
    wash(992,414,49,77,.19,'#ffba63',-.6);
    wash(1257,427,57,79,.21,'#ffd092',.55);
    within([998,577,1010,558,1069,543,1094,508,1142,510,1161,542,1223,557,1239,579],()=>{
      wash(1044,563,105,50,.41);wash(1191,560,94,51,.34);
    });
    for(const [x,side] of [[979,1],[1254,-1]]){
      within([x,504,x+side*71,502,x+side*77,527,x+side*91,534,x+side*10,535],
        ()=>wash(x,501,104,52,.67,'#ffd193'));
      wash(x-side*9,539,49,26,.22);
      paving(x-side*15,579,89,33,.19);
    }

    // Brick villa. The canopy blocks light above the porch lamp.
    glazing([[1369,1400],[1405,1433],[1437,1467]],[[184,248]],
      1423,218,91,60,late?.08:.92);
    wash(1421,214,11,8,late?.06:.95,'#fff9de');
    glazing([[1552,1582],[1587,1618]],[[199,248]],1609,231,53,43,late?.78:.38);
    wash(1585,406,99,81,.16);
    glazing([[1536,1559],[1563,1584],[1588,1611],[1615,1641]],[[360,397],[401,439]],
      1580,402,102,77,.96);
    within([1383,348,1485,348,1480,510,1382,510],()=>{
      wash(1434,392,76,151,.42);down(1434,355,134,74,.91);
    });
    glazing([[1389,1397],[1404,1460],[1465,1476]],[[361,378]],1427,372,59,32,.88);
    glazing([[1414,1424],[1433,1450]],[[394,453]],1433,415,37,62,.68);
    for(const [i,y] of [510,525,539,553,568].entries()){
      within([1392-i*1.6,y,1492+i*1.6,y,1494+i*1.6,y+5,1390-i*1.6,y+5],
        ()=>wash(1436,y,71,14,.46-i*.063));
    }
    wash(1364,475,37,71,.22);paving(1434,577,90,35,.16);

    // House. Glazing behind timber lattice, two lanterns and eave spots.
    glazing([[1869,1912],[1916,1962]],[[242,270],[275,308]],1927,270,82,65,.72);
    glazing([[2020,2052],[2057,2072],[2076,2094]],[[241,308]],2062,282,70,69,.85);
    for(const [x,s] of [[1894,1],[2055,-1]]){
      within([x-22,417,x+22,417,x+28,578,x-27,578],()=>wash(x,448,33,99,.76));
      wash(x,447,8,15,1,'#ffffda');
      wash(x-s*36,487,73,53,.4,'#ffca88',-s*.49);
      wash(x+s*25,480,51,95,.32,'#ffbe74',s*.34);
      paving(x,582,77,44,.34);
    }
    within([1907,411,2035,411,2035,578,1907,578],()=>{
      wash(1970,472,112,139,.37);
      for(const x of [1918,1945,1974,2000,2023])down(x,413,102,33,.56);
    });
    paving(1972,580,105,39,.33);
    }

    // Modulate the painted radiance once, instead of screening a second
    // bright copy over the illustration. Black strokes always stay black.
    c.globalCompositeOperation='multiply';
    c.drawImage(panel.day,0,0);
    return c.canvas;
  }
  // A fixed strip in street coordinates. Broken horizontal glints are
  // narrower on paving, rougher on asphalt. Never cross the vertical kerb.
  function wetLighting(panel){
    const c=buffer(H-578,panel.width);
    let seed=903;
    function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    let reflection='#ffd9a1';
    function streak(x,y,w,h,opacity){
      c.save();c.translate(x,y-578);c.scale(w,h);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,reflection);g.addColorStop(.4,reflection+'91');g.addColorStop(1,reflection+'00');
      c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    const sources=panel===original?[[70,16,.47,47],[192,54,.59,31],[291,10,.23,19],
      [359,32,.59,29],[662,52,.68,40],[961,17,.47,57],[1284,18,.48,55],
      [1434,13,.37,32],[1580,25,.32,19],[1894,13,.48,33],[1973,25,.29,21],[2055,13,.48,33]]:
      panel.pools.map(([x,r,power])=>[panel.at(x),r*.35,power*1.12,26+r*.1,blocks.temperature(panel,x)]);
    for(const [x,r,power,reach,tint] of sources){
      reflection=tint||'#ffcb8c';
      for(const road of [false,true]){
        const top=road?647:580,depth=road?reach:Math.min(46,reach*1.22);
        const strength=power*(road ? .78 : 1);
        c.save();c.beginPath();c.rect(0,top-578,W,road?77:48);c.clip();
        streak(x,top+3,r*1.65,depth*1.1,strength*.34);
        for(let i=0;i<42;i++){
          const d=noise(),w=r*(.38+.86*d);
          const cx=x+(noise()+noise()-1)*w;
          const y=top+d*depth;
          const alpha=strength*(1-d*.8)*(.18+.64*noise());
          streak(cx,y,(road?5:3)+noise()*w*.78,.46+noise()*(road?1.15:1.75),alpha);
        }
        c.restore();
      }
    }
    return c.canvas;
  }
  // Keep the 3 pieces of the original plate at 1:1, including their light
  // and rain maps. Only the visible panels are sampled during scrolling.
  const strips=[];
  let cursor=0,offset=0;
  for(const panel of blocks.inserts){
    strips.push({panel:original,left:cursor+offset,x:cursor,w:panel.cut-cursor});
    strips.push({panel,left:panel.cut+offset,x:0,w:panel.width});
    cursor=panel.cut;offset+=panel.width;
  }
  strips.push({panel:original,left:cursor+offset,x:cursor,w:originalWidth-cursor});
  // With a fractional mobile projection two touching canvas edges may
  // each cover half a device pixel. Paint the base first with a tiny
  // underlap, then the insert at its exact scale and subpixel position.
  const paintOrder=[...strips.filter(s=>s.panel===original),...strips.filter(s=>s.panel!==original)];
  // Deux morceaux voisins se rejoignent sur un pixel entier de l'écran. Un pixel
  // couvert à moitié par chacun dessinait un filet clair la nuit et sous la pluie.
  function cale(ctx,x){
    const {a,e}=ctx.getTransform();
    return a?(Math.round(x*a+e)-e)/a:x;
  }
  function paintStrip(ctx,layer,sy,h,y,dh,camera,view){
    for(const {panel,left,x,w} of paintOrder){
      if(left*scale>camera+view+2||(left+w)*scale<camera-2)continue;
      if(!panel.day){
        const c=buffer(H,panel.width);
        if(panel===original){c.drawImage(image,0,0);lisiere(c,881,90,1);}
        else blocks.paint(c,panel,image,()=>{
          if(panel===blocks.inserts[0])lisiere(c,panel.width,52,-1);
        });
        ResidentialDetails.dress(c,panel,panel===original?image:panel.image);
        if(panel===original){
          // Restore just the old painted stripes using adjacent asphalt at
          // the same depth. Preserve the tactile paving and bevel above it.
          for(const [x,y,w,h] of [[45,650,233,9],[26,663,258,10],[6,679,284,14],[0,699,300,17]]){
            c.drawImage(image,493+x,y,w,h,x,y,w,h);
          }
        }
        panel.day=c.canvas;
      }
      if(layer==='night')panel.night??=nightLighting(panel);
      if(layer==='wet')panel.wet??=wetLighting(panel);
      const l=cale(ctx,left),r=cale(ctx,left+w);
      let a=x,b=x+w;
      if(panel===original){a=Math.max(0,a+l-left);b=Math.min(panel.width,b+r-left-w);}
      ctx.drawImage(panel[layer],a,sy,b-a,h,l,y,r-l,dh);
    }
  }
  // Sous l'image, la chaussée continue avec le reflet de son propre goudron,
  // au lieu d'une ligne étirée qui dessinait des rayures verticales.
  function basDeRoute(ctx,peint){
    ctx.save();ctx.translate(0,1446);ctx.scale(1,-1);peint(660,64,640,83);ctx.restore();
  }
  // Keep only small patches of the second lighting pass. The original
  // panorama is split into three strips, hence the local-to-world offset.
  function rooms(ctx,amount,camera,view){
    if(amount<=0)return;
    for(const {panel,left,x,w} of strips){
      const west=blocks.inserts[0];
      if(panel!==original&&panel!==west)continue;
      if(left*scale>camera+view||(left+w)*scale<camera)continue;
      if(!panel.late){
        const areas=panel===original?[[482,125,298,222],[1358,174,276,88]]:[[1284,110,310,261]];
        const full=nightLighting(panel,true);
        panel.late=areas.map(([sx,sy,sw,sh])=>{
          const c=buffer(sh,sw);c.drawImage(full,sx,sy,sw,sh,0,0,sw,sh);
          return {sx,sy,patch:c.canvas};
        });
        full.width=0;
      }
      for(const {sx,sy,patch} of panel.late){
        if(sx<x||sx>=x+w)continue;
        const dx=left+sx-x;
        if(dx*scale>camera+view||(dx+patch.width)*scale<camera)continue;
        ctx.globalAlpha=amount;ctx.drawImage(patch,dx,sy);
      }
    }
    ctx.globalAlpha=1;
  }
  function scenery(ctx,ground,light,camera,view,post=false){
    const {night,wet,over,damp,gold,day,morning}=light;
    // HongdaeWeather already interpolates clock and manual weather changes.
    const shade=night+(1-night)*(.36*(1-day)*(1-.5*morning)+.21*over);
    ctx.save();ctx.translate(0,ground-pathY*scale);ctx.scale(scale,scale);
    if(post)ctx.clip(lamp);
    if(shade<1)paintStrip(ctx,'day',0,H,0,H,camera,view);
    if(shade>0){
      ctx.globalAlpha=shade;paintStrip(ctx,'night',0,H,0,H,camera,view);ctx.globalAlpha=1;
      if(!post)rooms(ctx,light.late*shade,camera,view);
    }
    if(!post)StreetGlass.residentialDepth(ctx,camera/scale,view/scale,light,strips,shade);
    if(!post&&!quiet.matches)life.breeze(ctx,light,camera,view,shade,strips);
    if(over>0){
      const clouds=ctx.createLinearGradient(0,0,0,325);
      clouds.addColorStop(0,'#201936');clouds.addColorStop(1,'#30284200');
      ctx.globalAlpha=.37*over;ctx.fillStyle=clouds;ctx.fillRect(0,0,W,325);
      ctx.globalAlpha=1;
    }
    if(gold>0){
      const dusk=ctx.createLinearGradient(0,0,0,352);
      dusk.addColorStop(0,'#b069ac');dusk.addColorStop(.52,'#ffa16d');dusk.addColorStop(1,'#ffa76f00');
      ctx.globalAlpha=gold*.39;ctx.globalCompositeOperation='multiply';
      ctx.fillStyle=dusk;ctx.fillRect(0,0,W,352);
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    }
    // Continue the asphalt below the painted strip for tall viewports.
    const suite=layer=>basDeRoute(ctx,(...lignes)=>paintStrip(ctx,layer,...lignes,camera,view));
    suite(shade===1?'night':'day');
    if(shade>0&&shade<1){ctx.globalAlpha=shade;suite('night');ctx.globalAlpha=1;}
    const edge=ctx.createLinearGradient(0,694,0,804);
    edge.addColorStop(0,'#26223400');edge.addColorStop(1,'#272633');
    ctx.fillStyle=edge;ctx.fillRect(0,694,W,169);
    const moisture=.65*damp+.35*wet;
    if(moisture>0){
      ctx.globalAlpha=moisture*.17;ctx.fillStyle='#100e24';
      ctx.fillRect(0,580,W,283);
      ctx.globalAlpha=moisture*(.35+.65*shade);
      ctx.globalCompositeOperation='screen';
      paintStrip(ctx,'wet',0,H-578,578,H-578,camera,view);
    }
    ctx.restore();
  }
  const marker={x:116*scale,dy:(431-pathY)*scale,width:124*scale,height:38*scale};
  function highlightSign(ctx,ground,l){
    const pulse=quiet.matches?.7:.5+.5*Math.sin(l.time*3);
    ctx.save();ctx.translate(marker.x,ground+marker.dy);ctx.scale(scale,scale);
    ctx.globalCompositeOperation='screen';
    ctx.shadowColor='#ffbf5d';ctx.shadowBlur=9;
    ctx.strokeStyle='#ffde9e';ctx.lineWidth=1.6;
    ctx.globalAlpha=.72+.23*pulse;
    ctx.beginPath();ctx.roundRect(-58,-16,117,33,2);ctx.stroke();
    ctx.fillStyle='#ffbf64';ctx.globalAlpha=.085+.065*pulse;ctx.fill();
    ctx.globalAlpha=.84;ctx.shadowBlur=5;ctx.strokeStyle='#fff9da';ctx.lineWidth=2.3;
    ctx.beginPath();ctx.moveTo(-38,.5);ctx.lineTo(-51,.5);
    ctx.moveTo(-45,-5.5);ctx.lineTo(-51,.5);ctx.lineTo(-45,6.5);ctx.stroke();
    ctx.restore();
  }
  // The new section separates Sodam and the park. Keep the approved
  // panorama in native coordinates on both sides of the extension.
  const cut=881+blocks.inserts[0].width, extra=1406;
  // Fond de parc derrière la librairie et la fleuriste, avec le trottoir. L'image est
  // un peu plus large que le passage : ce qui dépasse déborde en fondu sur les arbres
  // des deux voisins, et les fils électriques passent d'un poteau caché à l'autre.
  const arbres=new Image(),parc={width:extra},marge=110,fils=[114,117.5,132.5];
  const plante=(c,x)=>c.drawImage(arbres,x-marge,0,extra+2*marge,580);
  function cables(c,points){
    fils.forEach((y,i)=>{
      c.lineWidth=i?1.05:1.45;c.strokeStyle=i?'#382e2cb8':'#372c2ada';
      c.beginPath();c.moveTo(points[0],y);
      for(let k=1;k<points.length;k++){
        const l=points[k]-points[k-1];
        c.quadraticCurveTo(points[k-1]+l/2,y+l*.03,points[k],y);
      }
      c.stroke();
    });
  }
  function lisiere(c,x,large,vers){
    if(!arbres.naturalWidth)return;
    const p=buffer(528,large),debut=vers>0?0:large;
    plante(p,vers>0?-extra:large);
    if(vers>0)cables(p,[0,large]);
    const fondu=p.createLinearGradient(debut,0,large-debut,0);
    fondu.addColorStop(0,'#000');fondu.addColorStop(.16,'#000');fondu.addColorStop(1,'#0000');
    p.globalCompositeOperation='destination-in';p.fillStyle=fondu;p.fillRect(0,0,large,528);
    c.drawImage(p.canvas,vers>0?x:x-large,0);
  }
  function fondDeParc(){
    if(parc.day||!arbres.naturalWidth)return parc.day;
    const c=buffer(H,extra),step=extra/4;
    plante(c,0);cables(c,[0,355,1150,extra]);
    for(let i=0;i<4;i++){
      c.save();c.translate(step*(i+i%2),0);c.scale(i%2?-1:1,1);
      c.drawImage(image,485,580,step,144,0,580,step+1,144);c.restore();
    }
    return parc.day=c.canvas;
  }
  function neighbourhood(ctx,ground,l,camera,view){
    for(const delta of [0,extra]){
      const a=delta?cut+extra:0,b=delta?W+extra:cut;
      if(a*scale>camera+view||b*scale<camera)continue;
      // Un pixel de plus sous le parc, peint ensuite par-dessus.
      const px=1/(ctx.getTransform().a||1),de=cale(ctx,a*scale)-px,vers=cale(ctx,b*scale)+px;
      ctx.save();ctx.beginPath();ctx.rect(de,-1000,vers-de,4000);ctx.clip();
      ctx.translate(delta*scale,0);scenery(ctx,ground,l,camera-delta*scale,view);
      ctx.restore();
    }
    if(camera>(cut+extra)*scale||camera+view<cut*scale)return;
    ctx.save();ctx.translate(cut*scale,ground-pathY*scale);ctx.scale(scale,scale);
    const debut=cale(ctx,0),fin=cale(ctx,extra);
    ctx.beginPath();ctx.rect(debut,-120,fin-debut,1060);ctx.clip();
    const shade=l.night+(1-l.night)*(.36*(1-l.day)*(1-.5*l.morning)+.21*l.over);
    const fond=fondDeParc();
    if(fond){
      ctx.drawImage(fond,0,0,extra,H,debut,0,fin-debut,H);
      basDeRoute(ctx,(sy,h,y,dh)=>ctx.drawImage(fond,0,sy,extra,h,debut,y,fin-debut,dh));
    }
    for(const [x,w] of [[355,690],[1150,537]]){
      const shadow=ctx.createRadialGradient(x,578,1,x,578,w*.51);
      shadow.addColorStop(0,'#2d1f24a0');shadow.addColorStop(1,'#291d2800');
      ctx.save();ctx.translate(0,578);ctx.scale(1,.052);ctx.translate(0,-578);
      ctx.fillStyle=shadow;ctx.fillRect(x-w,578-w,w*2,w*2);ctx.restore();
    }
    const tone=ctx.createLinearGradient(0,0,0,724);
    for(const [p,col] of [[0,'#252d58'],[.16,'#3d4974'],[.34,'#525e8d'],[.64,'#47527c'],[.8,'#455174'],[.87,'#535c86'],[1,'#3a4167']])tone.addColorStop(p,col);
    ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=shade;
    ctx.fillStyle=tone;ctx.fillRect(-2,0,extra+4,863);ctx.restore();
    for(const [strength,color,h,operation] of [[l.over*.37,'#201936',325,'source-over'],[l.gold*.39,'#ffa16d',352,'multiply']]){
      if(!strength)continue;
      ctx.save();ctx.globalAlpha=strength;ctx.globalCompositeOperation=operation;
      const tint=ctx.createLinearGradient(0,0,0,h);tint.addColorStop(0,operation==='multiply'?'#b069ac':color);
      if(operation==='multiply')tint.addColorStop(.52,color);
      tint.addColorStop(1,operation==='multiply'?'#ffa76f00':'#30284200');
      ctx.fillStyle=tint;ctx.fillRect(-2,0,extra+4,h);ctx.restore();
    }
    const edge=ctx.createLinearGradient(0,694,0,804);
    edge.addColorStop(0,'#26223400');edge.addColorStop(1,'#272633');
    ctx.fillStyle=edge;ctx.fillRect(-2,694,extra+4,169);
    const moisture=.65*l.damp+.35*l.wet;
    ctx.fillStyle='rgba(16,14,36,'+moisture*.17+')';ctx.fillRect(-2,580,extra+4,283);
    const eye=(camera+.5*view)/scale-cut;
    for(const [id,x,w] of [['stationery',355,690],['flowers',1150,537]]){
      if(Math.abs(x-eye)>view/(2*scale)+w*.6)continue;
      KoreaSigns.moved(ctx,id,x,580,w,l,eye,view/scale);
      for(const dx of [-.26,0,.26]){
        const cx=x+w*dx;
        ctx.save();ctx.globalCompositeOperation='screen';
        const g=ctx.createRadialGradient(cx,578,0,cx,578,98);
        g.addColorStop(0,'#ffb57387');g.addColorStop(1,'#ff9b4500');
        ctx.fillStyle=g;ctx.globalAlpha=.075+.29*shade;
        ctx.fillRect(cx-98,480,196,196);
        ctx.globalAlpha=moisture*(.09+.25*shade);
        ctx.fillStyle='#ffbe77';
        for(let i=0;i<32;i++){
          const y=586+4.1*i;if(y>626&&y<647)continue;
          ctx.fillRect(cx+Math.sin(i*37+cx)*31-14,y,16+15*Math.cos(i*13),1.2);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // Isolate only clear sky from the approved panorama. Read a narrow strip
  // once per source, never the active frame or the animated street layers.
  const band=148;
  const unit=v=>Math.min(1,Math.max(0,v));
  function skyMask(panel){
    if(panel.skyMask)return panel.skyMask;
    const c=buffer(band,panel.width);
    c.drawImage(panel.day||image,0,0);
    const im=c.getImageData(0,0,panel.width,band),d=im.data;
    for(let i=0;i<d.length;i+=4){
      const y=Math.floor(i/(4*panel.width));
      d[i+3]*=unit((d[i+2]-178)/38)*unit((d[i+1]-145)/42)*
        unit((d[i+2]-d[i]-9)/29)*unit((band-y)/51);
    }
    c.putImageData(im,0,0);
    return panel.skyMask=c.canvas;
  }
  let skyLayer,skyArt;
  function skyline(ctx,l,camera,view){
    if(location.protocol==='file:'||l.direct+l.night*(1-l.over)<.005)return;
    const start=camera/scale,width=Math.ceil(view/scale)+1;
    if(skyLayer?.canvas.width!==width){skyLayer=buffer(band,width);skyArt=buffer(band,width);}
    const c=skyLayer;
    c.clearRect(0,0,width,band);
    c.save();c.translate(-start,0);
    for(const {panel,left,x,w} of strips){
      const at=left+(left>=cut?extra:0);
      if(!panel.day||at+w<start||at>start+width)continue;
      c.drawImage(skyMask(panel),x,0,w,band,at,0,w,band);
    }
    if(parc.day&&start<cut+extra&&start+width>cut)c.drawImage(skyMask(parc),cut,0);
    c.restore();
    // The mask supplies coverage only, including the fine gaps in branches.
    const art=skyArt;
    art.clearRect(0,0,width,band);
    const {d,f}=ctx.getTransform(),top=-f/d*scale;
    art.save();art.scale(1/scale,1/scale);
    HongdaeWeather.celestial(art,camera,view,l,top);
    art.restore();
    art.save();art.globalCompositeOperation='destination-in';art.drawImage(c.canvas,0,0);art.restore();
    ctx.save();ctx.globalCompositeOperation='screen';
    ctx.drawImage(art.canvas,start,0);ctx.restore();
  }

  // Native coordinates after inserting the bookstore and flower shop.
  // Keep the existing painted panes and reflected highlights intact.
  const amber='#ffbe75',paper='#ffdb9a',cool='#badaff',white='#eaf6ff';
  const fittings=[
    [70,312,610,121,amber],[195,442,579,73,amber],[358,445,579,73,amber],
    ...[606,653,708,753].map(x=>[x,394,578,62,paper]),
    [950,435,580,59,amber],[1212,435,580,59,amber],
    ...[1302,1388,1492,1564,1613].map(x=>[x,410,580,74,white]),
    [1905,418,580,178,cool],[2249,449,580,55,amber],[2403,449,580,55,amber],[2452,464,580,49,paper],
    [4040,383,595,109,amber],[4363,383,595,109,amber],[4428,455,580,55,paper],
    [4834,442,580,68,paper],[4973,429,580,71,amber],[5359,429,580,71,amber],
    ...[5059,5161,5263].map(x=>[x,331,384,45,amber]),
    [5512,355,580,79,paper],[5972,447,580,65,amber],[6133,447,580,65,amber]
  ];
  // Light transmitted by windows. The bookshop and florist have no exterior
  // wall lamps. Their lit displays still cast broad pools on the pavement.
  const shopWindows=[
    [268,123,amber],[670,72,paper],[1074,113,paper],[1460,141,white],
    [1905,124,cool],[2325,48,paper],[2909,179,'#ffe0ab'],[3704,148,'#ffd3b4'],
    [4623,118,'#ffe9c2'],[5164,151,'#ffb467'],[6047,73,amber]
  ];
  function lightStreet(ctx,ground,l,camera,view){
    const weather=HongdaeWeather,start=camera/scale,end=(camera+view)/scale;
    HongdaeDistrict.resetLights(l);
    ctx.save();ctx.translate(0,ground-pathY*scale);ctx.scale(scale,scale);
    skyline(ctx,l,camera,view);
    for(const [x,r,color] of shopWindows)
      HongdaeDistrict.registerLight(x*scale,color,.014+.089*l.night+.014*l.over,147*scale,false,r*scale);
    for(const [x,y,base,r,color] of fittings){
      const flux=(.184*l.night+.045*l.over+.012)*(r>140?.74:1);
      if(x>=start-250&&x<=end+250)weather.fixture(ctx,x,y,base,color,r,flux,l);
      if(base>=580)HongdaeDistrict.registerLight(x*scale,color,flux*.51,(r+64)*scale);
    }
    for(const x of [461,856,1680,2161,2543,3390,4160,4903,5420,5824]){
      if(x<start-590||x>end+590)continue;
      const energy=l.strength*(1-.65*l.over);
      weather.shaft(ctx,x,0,277*l.angle,787,172,'#ffe4a9',energy*(.067+.052*l.gold));
      weather.halo(ctx,x+212*l.angle,604,122,21,'#ffd989',.081*energy);
    }
    if(l.flash>.002)weather.halo(ctx,start+.71*(end-start),0,end-start,755,'#c7e9ff',.37*l.flash);
    ctx.restore();
  }
  function background(ctx,ground,time,camera,view,playerX,available){
    const light=HongdaeWeather.evening(time);
    neighbourhood(ctx,ground,light,camera,view);
    lightStreet(ctx,ground,light,camera,view);
    if(available)highlightSign(ctx,ground,light);
    HongdaeBus.stop(ctx,ground,light);
    // Keep the flower delivery bicycle beside the park, outside doorways,
    // and water the left-hand bouquet immediately next to Bloom & Love.
    ctx.save();ctx.translate(cut*scale,ground-pathY*scale);ctx.scale(scale,scale);
    if((cut+extra+80)*scale>camera-140&&(cut+extra+80)*scale<camera+view+140)
      KoreaDreamsAtmosphere.floristBike(ctx,extra+103,585,71);
    if((cut+966)*scale>camera-140&&(cut+966)*scale<camera+view+140)
      HongdaeWeather.litPose(ctx,962,585,162,134,q=>{
        HongdaeDistrict.florist(q,light.time,962,585,121,quiet.matches,light);
      },(cut+962)*scale);
    ctx.restore();
    life.behind(ctx,ground,light,camera,view,quiet.matches,playerX,image);
    HongdaeWeather.drops(ctx,camera,view,light,0);
    if(quiet.matches)return;
    ctx.save();
    for(let i=0;i<32;i++){
      const age=(time*(.063+i%4*.012)+i*.173)%1;
      const x=(i*349+age*248+32*Math.sin(i+time*1.65))%width;
      if(x<camera-15||x>camera+view+15)continue;
      ctx.save();ctx.translate(x,ground-801+age*799);
      ctx.rotate(i+time*1.4);ctx.globalAlpha=.76*Math.sin(Math.PI*age)*(1-.8*light.night);
      ctx.fillStyle=i%2?'#f3a9c4':'#ffdce8';
      ctx.beginPath();ctx.ellipse(0,0,5,1.8+.9*Math.cos(time*2+i),0,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  // The curb-side post is 9 px nearer the viewer than the walk line.
  // Restore it whenever visible. A passerby can cross behind the post
  // even when Hana is already several shops away.
  const lamp=new Path2D('M35 221H47L50 338L52 494L54 496L52 500L54 511L58 515L55 519L57 598L60 601L58 605L64 609V617Q46 622 29 617V609L35 605L32 601L36 598L35 519L33 515L36 510L38 500L36 496L38 494Z M49 286L61 284L68 279L78 286L87 296L83 300L81 326L73 332L72 341H68L66 332L58 327L55 302L50 301Z');
  function foreground(ctx,time,camera,view,ground=pathY*scale,playerX,span=H*scale,walkLine=.77){
    const light=HongdaeWeather.evening(time);
    if(camera<90*scale)scenery(ctx,ground,light,0,90*scale,true);
    HongdaeWeather.drops(ctx,camera,view,light,1);
    life.front(ctx,ground,light,camera,view,span,quiet.matches,walkLine);
    HongdaeWeather.drops(ctx,camera,view,light,2);
  }
  const crossing=HongdaeDistrict.crossing,arrival=164*scale;
  const residential={title:'Rue résidentielle',local:'주택가',width,image,
    ahead:life.ahead,road:life.road,heightAboveWalk:pathY*scale,
    // The accessible sidewalk ends at the sign, before the lamp plinth (x=64).
    walkStart:90*scale,entryX:38*scale,
    places:[...blocks.places.map(({id,ko,en,x})=>({id,ko,en,x:(x+(x>=cut?extra:0))*scale})),
      {id:'stationery',x:(cut+355)*scale},{id:'flowers',x:(cut+1150)*scale}],
    get resources(){
      if(!arbres.src)arbres.src='assets/residential/parc-printemps.webp';
      return [arbres,...ResidentialDetails.resources(),...life.resources(),...blocks.inserts.map(panel=>{
        if(!panel.image.src)panel.image.src=panel.src;
        return panel.image;
      })];
    },
    src:'assets/residential/rue-printemps.webp',background,foreground};
  window.HongdaeStreets={
    scenes:{residential},
    routes:[
      {from:'street',to:'residential',x:crossing,arrival,radius:206,label:'Traverser — Rue résidentielle'},
      {from:'residential',to:'street',x:94*scale,arrival:crossing,radius:87*scale,marker,
       label:'Retour — Rue principale',shortLabel:'Rue principale'}
    ]
  };
})();
