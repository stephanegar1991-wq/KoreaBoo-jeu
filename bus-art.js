// Line 01. Local origin is the centre of the front door, on the road.
// Keep the existing shelters and their bilingual signage.
(() => {
  'use strict';
  const unit=t=>Math.max(0,Math.min(1,t));
  const tau=Math.PI*2;
  const metal=['#434655','#f2e7d4','#a3acb2','#535967','#bfc9c9'];
  // Stroke lettering on the LED boards also works on systems with no Hangul fonts.
  const hangul={
    '주':'M3 2H17M10 2Q10 7 3 9M10 3Q10 7 17 9M1 12H19M10 12V19',
    '택':'M9 3H2V11H9M2 7H9M13 1V12M13 7H18M18 1V12M3 14H17V19',
    '가':'M1 4H10Q10 12 2 17M15 1V19M15 9H19',
    '홍':'M7 1H13M3 4H17M14 8A4 2.4 0 1 1 6 8A4 2.4 0 1 1 14 8M10 11V13M1 13H19M15 17A5 2 0 1 1 5 17A5 2 0 1 1 15 17',
    '대':'M8 4H2V16H9M12 1V19M12 9H18M18 1V19',
    '서':'M7 3Q7 12 1 16M6.5 9L12 16M11 8H17M17 1V19',
    '울':'M15 4A5 2.7 0 1 1 5 4A5 2.7 0 1 1 15 4M1 9H19M10 9V12M4 12H16V15H4V19H17'
  };
  function brush(c){
    function paint(fill,edge,w){
      if(fill){c.fillStyle=fill;c.fill()}
      if(edge){c.strokeStyle=edge;c.lineWidth=w||1;c.stroke()}
    }
    function box(x,y,w,h,fill,r=0,edge,s){
      c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,edge,s);
    }
    function path(d,fill,edge,w){
      const shape=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(shape)}
      if(edge){c.strokeStyle=edge;c.lineWidth=w||1;c.stroke(shape)}
    }
    function oval(x,y,rx,ry,fill,edge,w){
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);paint(fill,edge,w)
    }
    function grad(x,y,u,v,...colors){
      const g=c.createLinearGradient(x,y,u,v);
      colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g;
    }
    const vertical=(y,h,...colors)=>grad(0,y,0,y+h,...colors);
    function light(x,y,w,h,color,amount){
      if(amount<=0)return;
      c.save();c.globalAlpha*=unit(amount);c.globalCompositeOperation='screen';
      c.translate(x,y);c.scale(w,h);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color);g.addColorStop(.28,color+'88');g.addColorStop(1,color+'00');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    function text(t,x,y,size,ink,maxWidth,font='Nunito, sans-serif',weight='800'){
      if(hangul[t[0]]){
        c.save();c.translate(x,y);
        const scale=Math.min(size/21,maxWidth/(t.length*23));
        c.scale(scale,scale);c.translate(1.5-t.length*11.5,-10);
        for(const letter of t){path(hangul[letter],null,ink,1.9);c.translate(23,0)}
        c.restore();return
      }
      c.fillStyle=ink;c.font=weight+' '+size+'px '+font;
      c.textBaseline='middle';c.textAlign='center';c.fillText(t,x,y,maxWidth);
    }
    return {box,path,oval,grad,vertical,light,text}
  }
  function stop(c,x,y,night=0,main=false){
    c.save();c.translate(x,y);c.lineJoin='round';
    const {box,path,oval,grad,vertical,light,text}=brush(c);
    oval(-3,-1,147,10,'#150c1938');
    // Bronze framing, wired glass, tiled footings, maple slats.
    box(-110,-218,220,204,vertical(-218,204,'#313b4d87','#7396a036','#4a686378'),2,'#345256',3);
    path('M-100 -216h41l-50 128v-104zM-47 -216h10l-72 182v-22zM67 -216h21L13 -18H-11z','#f8f2d941');
    for(const i of [-93,-69,-45,-21,3,27,51,75,99])oval(i,-108,2.4,2.4,'#ffe5aca3');
    for(const i of [-109,34,106,131]){
      const top=i===131?-242:-222;
      box(i-5,top,10,-top,grad(i-5,0,i+5,0,'#1c3238','#71807d','#364546','#182932'),2,'#253038');
      box(i-8,-9,16,10,vertical(-9,10,'#6f736b','#424043'),2);
    }
    box(-126,-254,250,37,vertical(-254,37,'#43655d','#213e42','#162934'),7,'#16242b',2);
    box(-119,-251,236,2,'#f1cb85');
    text(main?'홍대':'주택가',-57,-234,17,'#fff8df',91);
    text(main?'HONGDAE':'RESIDENTIAL',44,-234,13,'#ffe4ae',106);
    box(-103,-218,202,4,'#fff0b7',2);
    light(-4,-208,144,61,'#ffe6ad',.12+.55*night);
    box(42,-173,56,94,'#263033',3);
    box(45,-170,50,87,'#e1decb',1);
    box(45,-170,50,18,'#284f94',1);
    text('01',70,-160,15,'#ffecbd',44);
    text(main?'주택가':'홍대',70,-140,12,'#42382e',43);
    text(main?'RESID.':'HONGDAE',70,-128,8,'#243246',46);
    for(let i=0;i<5;i++)box(50,-118+i*6,39-i%2*13,1.8,'#778581');
    // Dans la grande rue, on s'assoit sur le banc rouge de la place, posé sous l'abri : il n'en faut pas un deuxième.
    if(!main){
      for(const i of [-78,5])box(i,-62,9,62,grad(i,0,i+9,0,...metal),2);
      for(let i=0;i<3;i++)box(-94,-86+i*12,124,10,vertical(-86+i*12,10,'#e0b07c','#995734','#573326'),2,'#553b2f');
      box(-96,-49,128,10,vertical(-49,10,'#f7cf91','#975433','#422d26'),2,'#453532');
    }
    box(113,-244,38,61,'#fff0c8',8,'#283840',3);
    box(116,-241,32,34,'#245896',5);
    text('01',132,-225,19,'#fff8e6',28);
    text('BUS',132,-195,11,'#1d3345',29);
    light(132,-224,36,46,'#76a6ff',night*.34);
    c.restore()
  }

  // Nadia Hellali — Seoul Blue, 01. The positive X axis is towards the back.
  // Source coordinates are those of the left side, including its mirror.
  const images=['bus01-gauche','bus01-droite','voyageurs-atlas'].map(name=>
    Object.assign(new Image(),{src:'assets/bus01/'+name+'.webp'}));
  const [chassis,doors,atlas]=images;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const eased=x=>unit(x)**2*(3-2*unit(x));
  const glazing=new Path2D();
  for(const [x,w] of [[184,60],[254,92],[384,186],[594,211],[829,238],[1091,231],[1346,236],[1606,226],[1855,225]])
    glazing.roundRect(x,x<360?235:231,w,x<360?169:173,5);
  const fittings=new Path2D();
  for(const x of [492,678,875,1009,1153,1280,1687,1964]){
    fittings.addPath(new Path2D('M'+(x-4)+' 238h8v36l11 18q0 6 -5 6h-20q-6 0 -5 -6l11 -18z m4 41l-8 13h16z'));
  }
  for(const x of [788,1142,1540,1802])fittings.rect(x-3.5,238,7,164);
  for(const x of [524,734,948,1207,1373,1522,1764,1944])
    fittings.addPath(new Path2D('M'+x+' 406l16 -50q2 -11 11 -11h19q14 0 9 14l-13 47Z'));
  const ledCache=new Map();
  function display(c,home,night){
    if(!ledCache.has(home)){
      const board=document.createElement('canvas');board.width=370;board.height=52;
      const p=board.getContext('2d'),{text}=brush(p);
      p.lineCap=p.lineJoin='round';
      p.shadowColor='#ff99369a';p.shadowBlur=5;
      text('01',34,27,45,'#ffdb77',64);
      text(home?'홍대':'주택가',home?132:139,26,38,'#ffcc6b',133);
      if(home)text('HONGDAE',274,27,27,'#ffd989',174);
      else{
        text('RUE',289,13,20,'#ffd989',136);
        text('RÉSIDENTIELLE',289,37,20,'#ffd989',155);
      }
      ledCache.set(home,board);
    }
    c.drawImage(ledCache.get(home),370,152);
    if(night>.01)brush(c).light(547,177,223,56,'#ffa446',.11*night);
  }
  const sprites=[
    {name:"telephone",poses:[[160,2,204,200],[521,2,174,200],[861,3,185,199],[1203,2,216,200]]},
    {name:"debout",poses:[[148,206,244,210],[496,206,256,210],[853,206,238,210],[1209,206,217,210]]},
    {name:"lunettes",poses:[[160,420,204,200],[510,419,202,201],[880,423,199,197],[1224,419,201,201]]},
    {name:"lecture",poses:[[148,624,226,208],[503,624,216,208],[818,622,237,210],[1218,624,213,208]]},
    {name:"chauffeur",poses:[[119,839,247,183],[464,839,248,183],[809,838,248,184],[1204,839,249,183]]}
  ];
  // Anchors within each measured crop. Stabilise hips, the hand gripping
  // the overhead strap and the driver's shoulder as the pose changes.
  const pins=[[152,120,133,156],[36,23,42,38],[146,146,147,141],[140,137,139,122],[184,184,184,186]];
  function rider(c,role,x,base,s,pose,tilt,breath=0,target=null){
    const row=sprites[role].poses;
    const frame=target===null?Math.floor(pose):0,u=pose-frame;
    c.save();c.translate(x,base+breath);c.rotate(tilt);c.scale(s,s);
    const alpha=c.globalAlpha;
    function put(i,a){
      if(a<=0)return;
      const box=row[i%4];
      c.globalAlpha=alpha*a;
      c.drawImage(atlas,...box,-pins[role][i%4],role===1?0:-box[3],box[2],box[3]);
    }
    put(frame,1-u*u);put(target??frame+1,u);
    c.restore();
  }
  function cycle(t,period){
    const p=t*4/period,step=Math.floor(p);
    return step%4+eased((p-step-.86)/.14);
  }
  const floorMask=new Path2D('M76 494L107 172Q116 92 250 92H2075Q2150 92 2154 162L2166 592Q2010 626 1780 627H190Z');
  function cabin(c,b,t,night,rain){
    const {open,manifest,boarder,passenger,sway}=b;
    c.save();c.clip(glazing);
    // Only the upper panes of the opposite doors can be seen through
    // this side. The two illustrations have different wheelbases.
    for(const [x,sx,width] of [[340,1756,153],[1220,869,215]]){
      const half=width*.5;
      c.save();c.beginPath();c.rect(x-half,248,width,156);c.clip();
      c.globalAlpha=.31;
      for(const i of [0,1])c.drawImage(doors,sx+i*half,249,half,155,
        x+(i-1)*half+(i?1:-1)*open*(half-4),248,half,156);
      c.restore();
      if(open>.001)brush(c).light(x,286,width*.59,175,'#ffe9b6',.22*open);
    }
    // Far aisle, seats, near strap and seatbacks in that order.
    c.save();c.imageSmoothingQuality='high';
    if(boarder)boarder(c);
    if(passenger)passenger(c);
    c.restore();
    const drift=still.matches?0:sway;
    if(manifest.phone)rider(c,0,manifest.phone,422,.622,cycle(t+2.2,15),.026*drift+.014*Math.sin(t*1.6),1.3*Math.sin(t*1.9));
    if(manifest.glasses)rider(c,2,manifest.glasses,424,.65,cycle(t+7,23),.019*drift+.013*Math.sin(t*1.3+1),1.2*Math.sin(t*1.71+3));
    if(manifest.reader)rider(c,3,1906,439,.71,cycle(t+1,19),.02*drift+.008*Math.cos(t*1.9),Math.sin(t*1.96+2));
    if(manifest.standing){
      const pose=still.matches?0:cycle(t+3,17);
      rider(c,1,1437,236,.837,pose,-.064*drift+.017*Math.sin(t*1.9));
    }
    // Rotate around the grip. Keep the driver's hands at the wheel when
    // moving, reaching for the door controls only while stopped.
    const mirror=eased((b.t-3.1)/.4)-eased((b.t-4.23)/.44);
    const adjust=eased((b.t-14.4)/.55)-eased((b.t-15.67)/.47);
    const action=still.matches?0:b.control+mirror+adjust;
    rider(c,4,308,406,.704,action,.014*drift,.75*Math.sin(t*1.67),b.control?3:mirror?2:1);
    c.save();c.clip(fittings,'evenodd');c.drawImage(chassis,0,0);c.restore();
    // Keep the side window divider, rim and glass in front of the driver.
    c.drawImage(chassis,181,383,65,21,181,383,65,21);
    c.save();c.clip(new Path2D('M195 354Q192 348 204 353L265 382Q283 392 268 395L234 380Z'));
    c.drawImage(chassis,0,0);c.restore();
    const sky=1-.76*night-.15*rain;
    const {vertical,light}=brush(c);
    c.fillStyle=vertical(229,178,'#8195ae39','#273a5938','#13243e5a');
    c.fillRect(180,229,1910,178);
    c.globalCompositeOperation='screen';
    c.globalAlpha=.12+.34*night+.06*rain;
    c.fillStyle=vertical(230,178,'#fff0c1c9','#ffe0c84f','#fbd5c00a');
    c.fillRect(180,229,1910,178);
    c.globalAlpha=1;
    for(const at of [492,884,1310,1660,1930])light(at,236,230,62,'#ffefd2',.08+.23*night);
    c.globalAlpha=.03+.095*sky;
    c.fillStyle='#cee7fc';
    for(let i=0;i<5;i++){
      const left=249+419*i+68*Math.sin(b.travel*.0013+i*.8);
      c.save();c.translate(left,232);c.transform(1,0,-.52,1,0,0);
      c.fillRect(0,0,61,173);c.fillRect(74,0,9,173);c.restore();
    }
    c.restore();
  }
  function draw(c,b){
    if(images.some(img=>!img.naturalWidth))return; // launch/retry owns the loading screen
    const {x,y,travel,speed,climate,blink}=b;
    const night=unit(b.night),wet=unit(b.wet),s=b.scale*981/2152;
    const weather=window.HongdaeWeather,lightLevel=.09+.65*night+.18*wet;
    const t=still.matches?0:b.clock;
    const {oval,grad,light,path}=brush(c);
    c.save();c.translate(x,y);c.scale(s,s);c.translate(-340,-688);
    const center=x+(1116-340)*s;
    if(weather?.lighting&&window.HongdaeDistrict?.illumination){
      const beam=weather.lighting(climate,center,window.HongdaeDistrict.illumination(center,true,744*s));
      c.save();c.globalAlpha*=beam.amount;
      oval(1116+190*beam.direction,688+62*beam.elevation,1070,31+128*Math.abs(beam.elevation),'#14192b4b');
      c.restore();
    }
    oval(1116,671,1080,47,'#130e2459');oval(1120,664,1019,39,'#10142794');
    if(wet>.01){
      c.save();c.translate(0,697);c.scale(1,-.28);
      c.globalAlpha=wet*.19;c.drawImage(chassis,0,166,2206,522,0,0,2206,522);
      c.restore();
      for(const [at,col] of [[88,'#fff2c7'],[475,'#ffb24c'],[1450,'#5295d4'],[2134,'#ff5246']]){
        light(at,712,144,65,col,wet*lightLevel*.71);
      }
    }
    c.save();c.globalCompositeOperation='screen';c.globalAlpha*=lightLevel;
    path('M76 522L-1000 651V760L-413 725L83 554Z',grad(81,0,-1000,0,'#fff4c79a','#fff2c331','#ffeeaa00'));
    c.restore();
    light(-278,688,645,64,'#ffe9ab',lightLevel*.78);
    light(2165,685,246,52,'#ff593f',lightLevel*.56);
    for(const hub of [634,1652])oval(hub,687,135,17,'#0e111cb5');
    c.drawImage(chassis,0,0);
    for(const hub of [634,1652]){
      c.save();c.translate(hub,587);c.beginPath();c.arc(0,0,59,0,tau);c.clip();
      c.rotate(-travel/(101*s));c.drawImage(chassis,hub-61,526,122,122,-61,-61,122,122);c.restore();
    }
    c.save();c.clip(floorMask);
    c.fillStyle='#151a34';c.globalAlpha=.19*night+.08*wet;c.fillRect(55,90,2120,545);
    c.restore();
    cabin(c,b,t,night,wet);
    if(weather?.sheen){
      c.save();c.clip(floorMask);c.globalCompositeOperation='screen';
      weather.sheen(c,x-275*s,x+1825*s,65,90,2100,543);c.restore();
    }
    display(c,b.to==='street',night);
    light(99,532,167,122,'#fff5cf',lightLevel);
    light(109,585,49,42,'#fff6d8',lightLevel*.83);
    light(2151,429,91,143,'#ff342c',lightLevel+.26*b.braking);
    if(blink)for(const [a,d] of [[479,555],[806,595],[1439,595],[1812,595],[2114,560]]){
      oval(a,d,11,4,'#ffde84');light(a,d,50,37,'#ff952e',.52+.22*night);
    }
    c.restore();
  }
  window.BusArt={draw,stop,images};
})();
