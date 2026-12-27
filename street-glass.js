// Street-facing glazing. All masks are measured on the original art, before
// camera projection. One continuous reflection spans the divided lights of a bay.
(() => {
  'use strict';
  const main=[[],[],[]],homes=[],club=[];
  // Each rectangle is [left, top, right, bottom, optional arch radius].
  // Longer lists contain the vertices of a polygon around foreground objects.
  function grid(xs,ys){
    return xs.flatMap(([x,r])=>ys.map(([y,b])=>[x,y,r,b]));
  }
  function bay(list,tone,shapes,offset=0,ratio=1,dy=0){
    const path=new Path2D();
    let x=Infinity,y=Infinity,r=-Infinity,b=-Infinity;
    for(const shape of shapes){
      const pts=shape.map((v,i)=>v*ratio+(shape.length===5&&i===4?0:i%2?dy:offset));
      for(let j=0;j+1<pts.length;j+=2){
        x=Math.min(x,pts[j]);r=Math.max(r,pts[j]);
        y=Math.min(y,pts[j+1]);b=Math.max(b,pts[j+1]);
      }
      const [a,t,end,base,rad]=pts;
      if(shape.length===4)path.rect(a,t,end-a,base-t);
      else if(shape.length===5)path.roundRect(a,t,end-a,base-t,[rad,rad,0,0]);
      else{
        path.moveTo(a,t);
        for(let i=2;i<pts.length;i+=2)path.lineTo(pts[i],pts[i+1]);
        path.closePath();
      }
    }
    const pane={path,x,y,r,w:r-x,h:b-y,tone};
    list.push(pane);
    return pane;
  }
  // Openings in the glazing mask (pendant lanterns, handles, and plants).
  function preserve(list,...details){
    const pane=list[list.length-1];
    const front=pane.front=new Path2D();
    front.rect(pane.x-1,pane.y-1,pane.w+2,pane.h+2);
    for(const [x,y,a,b] of details){
      front.moveTo(x+a,y);front.ellipse(x,y,a,b,0,0,Math.PI*2);front.closePath();
    }
  }
  function pendants(list,...details){
    preserve(list,...details);
    list[list.length-1].lamps=details;
  }
  const shop=(i,t,...panes)=>bay(main[i],t,panes);
  // Sakura Café, fashion, cosmetics, and the inset counter at Kimchi House.
  shop(0,1,[155,142,255,170,47],[155,174,180,228],[185,174,205,228],[209,174,228,228],[232,174,255,228]);
  shop(0,1,[309,183,326,211],[330,183,350,211],[354,183,372,211],[376,183,387,211]);
  shop(0,1,[101,387,246,387,246,488,120,488,101,472],[266,400,293,437],[295,400,320,437],
    [266,440,293,512],[295,440,320,512],[340,387,487,387,487,472,456,486,456,514,340,514]);
  shop(0,0,...grid([[584,661],[665,753],[757,843],[848,928]],[[194,338]]));
  shop(0,0,[571,394,709,551],[719,400,754,557],[757,400,792,557],[803,394,940,551]);
  for(const x of [1034,1157,1279]){
    shop(0,.64,[x,197,x+94,243,46],...grid([[x,x+26],[x+28,x+66],[x+68,x+94]],[[246,338]]));
  }
  shop(0,.64,[1027,404,1153,544],[1163,409,1199,540],[1208,409,1244,540],[1255,404,1380,544]);
  shop(0,1,[1788,371,1814,371,1814,483,1788,475],[1824,371,1969,467],
    [1981,371,2030,371,2030,479,2008,481,2008,498,2022,501,2022,530,1981,530]);
  pendants(main[0],...[1810,1841,1867,1893,1922,1952,2021].map(cx=>[cx,388,13.2,15]));
  // The display racks, hanging board and plants sit in front of these panes.
  shop(1,.17,[126,371,251,371,251,474,182,474,178,546,155,546,155,485,126,485],
    [259,394,299,547],[309,394,347,547],[359,371,447,371,447,470,359,470]);
  pendants(main[1],[213,396,7.6,8.2],[388,396,7.6,8.2]);
  shop(1,0,[649,350,669,368],[675,350,800,368],[807,350,828,368],
    [650,375,670,375,670,540,661,540,666,468,650,415],
    [681,383,732,536],[745,383,795,536],[806,375,828,375,828,410,806,474]);
  preserve(main[1],[731,467,2.4,29],[746,467,2.4,29]);
  shop(1,0,...grid([[1318,1344],[1348,1410],[1414,1477],[1481,1542],[1546,1609],[1613,1685]],[[186,324]]));
  shop(1,0,[1294,388,1442,551],[1453,394,1489,557],[1492,394,1529,557],[1540,388,1687,551]);
  shop(1,.38,[1803,367,1908,367,1908,548,1808,548,1803,474],
    [1920,381,1974,546],[1985,367,2089,550]);
  pendants(main[1],...[1837,1881,1942,2006,2035,2061].map(cx=>[cx,cx===1942?394:380,7.6,8.6]));
  // Upstairs windows above RESPAWN and K-VERSE. The two shops below are listed as tenants.
  shop(2,.97,...grid([[258,281],[285,307],[367,405],[412,451],[534,571],[578,618]],[[137,158],[162,183]]));
  shop(2,.8,...grid([[1704,1737],[1745,1781],[1938,1972],[1979,2013]],[[140,160],[164,187]]));
  // Open arch at the far end of the Moon lobby, in moon.webp pixels.
  // There is no pane of glass across the entrance or on the upper wall.
  const arch=bay(club,0,[[566,953,695,1100,64]]);
  // Inside edge of the door stiles, in facade coordinates. Keep the
  // outer frame, kick plates, handles and planters in front of this layer.
  function doorway(panel,id,x,y,r,b,exclude=[]){
    const pane=main[panel].find(p=>p.x<=x&&p.r>=r&&p.y<=y&&p.y+p.h>=b);
    const mask=new Path2D();mask.rect(x,y,r-x,b-y);
    for(const [u,v,w,h] of exclude)mask.rect(u,v,w,h);
    pane.door={id,x,y,w:r-x,h:b-y,mask};
    if(exclude.length){
      pane.hardware=new Path2D();pane.hardware.rect(pane.x-1,pane.y-1,pane.w+2,pane.h+2);
      for(const rect of exclude)pane.hardware.rect(...rect);
    }
  }
  doorway(0,'cafe',266,400,320,512);
  doorway(0,'fashion',719,400,792,557,[[739,449,4,43],[769,449,4,43]]);
  doorway(0,'music',1163,409,1244,540);
  doorway(0,'restaurant',1981,404,2030,530);
  doorway(1,'market',259,394,347,547);
  doorway(1,'karaoke',681,383,795,536);
  doorway(1,'arcade',1453,394,1529,557,[[1478,451,4,62],[1502,451,4,62]]);
  doorway(1,'photo',1920,381,1974,546,[[1971,451,3,33]]);

  const tenants=[];
  for(const [x,a,b,r] of [[154,383,499,676],[1604,1785,1891,2065]]){
    const pane=bay(tenants,.45,[[x+9,349,a-6,500],[a+6,361,(a+b)/2-3,548],
      [(a+b)/2+3,361,b-6,548],[b+6,349,r-9,500]]);
    pane.hardware=new Path2D();pane.hardware.rect(x,335,r-x,220);
    const mid=(a+b)/2;
    for(const dx of [-9,4])pane.hardware.rect(mid+dx,440,5,50);
  }
  // Dream Books et Bloom & Love, mesurés sur passage-printemps.webp. Le chariot de livres et la plante restent dehors.
  const passage=[],vitre=(t,...panes)=>bay(passage,t,panes,ResidentialBlocks.passage.origine);
  vitre(.6,...grid([[156,197],[204,245],[251,292]],[[213,286]])).room=2;
  vitre(.6,...grid([[419,459],[466,506],[514,554]],[[213,286]])).room=3;
  vitre(.9,[132,405,184,500],[192,405,240,405,240,508,213,508,213,500,192,500],[247,405,298,508]);
  vitre(.9,[323,411,389,521]);
  vitre(.9,[412,405,467,508],[474,405,526,508],[534,405,588,405,588,496,556,506,534,508]);
  vitre(.6,...grid([[942,983],[990,1031],[1039,1079]],[[200,262]])).room=5;
  vitre(.6,...grid([[1202,1243],[1251,1290],[1298,1338]],[[200,262]])).room=4;
  vitre(.9,[917,405,969,507],[977,405,1028,507],[1037,405,1088,507]);
  vitre(.9,[1117,411,1183,549]);
  vitre(.9,[1211,405,1274,507],[1282,405,1345,507]);
  // The two residential inserts retain their own source grids.
  const [west,east]=ResidentialBlocks.inserts;
  const home=(t,...panes)=>bay(homes,t,panes);
  const block=(p,t,...panes)=>bay(homes,t,panes,p.cut+(p===east?west.width:0),p.ratio,p.top);
  // Use one physical aperture for people, reflected sky and rain. Cutouts
  // are in panorama pixels, so foreground props stay fixed as the camera moves.
  const rooms={};
  function clipPane(c,pane){
    c.clip(pane.path);
    if(pane.front)c.clip(pane.front,'evenodd');
    if(pane.hardware)c.clip(pane.hardware,'evenodd');
  }
  function outside(d){
    const pane=homes[homes.length-1];
    if(!pane.front)preserve(homes);
    pane.front.addPath(new Path2D(d));
  }
  home(1,...grid([[164,213],[219,243],[246,270],[273,297],[300,324],[328,352],[355,381]],[[229,253],[257,289],[293,319]]));
  outside('M155 225H189L184 232L171 234L169 252L155 248Z');
  rooms.ongi=home(1,[178,420,249,420,249,553,138,553,134,541,126,532,118,529,118,453,178,453],
    ...grid([[268,288],[291,311]],[[438,467],[470,496],[500,529]]),...grid([[329,405]],[[422,455],[459,482],[486,511]]));
  pendants(homes,[195,442,16.3,12.5],[358,445,16.7,15.2]);
  rooms.flatWest=home(.6,...grid([[493,518],[522,547.5],[552,576],[580,605]],[[138,178],[182,213],[252,299]]));
  outside('M493 123H502V146L496 160L493 152Z M493 299V285L504 280L521 288L527 299Z M551 299L569 288L590 286L605 281V299Z');
  rooms.flatEast=home(.6,...grid([[669,692],[695,717],[721,742],[746,763]],[[138,173],[252,299],[303,335]]));
  outside('M670 172L684 155L698 160L706 154L719 172Z M736 173L747 165L752 161L765 159V173Z M747 335V308L750 284L764 269V335Z');
  home(.42,...grid([[807,829],[833,853]],[[106,149],[154,180],[218,260],[265,293],[332,377],[382,415]]));
  rooms.lobby=home(.75,[587,406,622,429],[628,406,719,429],[725,406,746,429],
    [587,435,621,435,621,470,587,457],[627,435,679,569],[685,435,719,569],[724,435,746,435,746,463,724,487]);
  outside('M621 469L626 460L635 472L630 493L624 505Z M720 480L730 472L743 456L749 457V496H720Z');
  block(west,.76,...grid([[110,167],[174,207],[212,243],[251,285],[289,318],[325,367]],[[256,288],[294,336],[341,373]]));
  outside('M970 322V295L984 288L998 285L1001 294L1012 291L1027 303L1037 322Z M1168 320L1176 302L1171 289L1185 274L1196 275V320Z');
  // The estate listings are mounted on the street side.
  rooms.realty=block(west,.65,[109,484,176,518],[181,484,249,518],[264,485,331,504],[265,520,330,623],[346,484,367,548]);
  block(west,.79,...grid([[509,537],[540,615],[621,678],[686,768],[775,819],[824,872]],[[233,316]]));
  rooms.market=block(west,.14,...grid([[470,535],[543,624],[635,767],[777,838],[846,883]],[[491,515]]),
    [470,519,535,519,535,600,470,587],[543,519,624,669],[638,529,695,669],[707,529,764,669],
    [777,519,838,669],[846,519,883,519,883,586,846,612]);
  outside('M1280 520L1291 515L1295 510L1304 516L1322 505L1338 518V535H1280Z M1580 518L1603 496L1620 495V537L1580 537Z');
  rooms.gym=block(west,0,...grid([[1056,1119],[1126,1195],[1202,1269],[1276,1340],[1348,1408]],[[174,248],[255,361],[369,394]]));
  rooms.cardio=block(west,0,[1003,473,1044,473,1044,595,1003,571],[1052,473,1130,666],[1139,473,1267,500],
    [1144,515,1197,666],[1215,515,1267,666],[1280,473,1341,666],[1348,473,1408,473,1408,559,1380,579,1376,666,1348,666]);
  outside('M1732 507V471L1750 476L1758 484L1772 492L1770 511Z M1902 481H1908V530H1902Z M1915 481H1921V530H1915Z');
  for(const y of [142,264,368])for(const x of [1527,1654,1779]){
    block(west,.88,...grid([[x,x+34],[x+40,x+75]],[[y,y+29],[y+34,y+56]]));
    const i=([142,264,368].indexOf(y)*3)+[1527,1654,1779].indexOf(x);
    homes[homes.length-1].room=i;
  }
  rooms.gosiwon=block(west,.88,...grid([[1637,1687],[1698,1748]],[[503,519],[533,569],[578,624]]));
  outside('M2285 463H2304V483H2285Z M2314 463H2318V499H2314Z M2334 463H2338V499H2334Z M2303 434H2348V439H2303Z');
  block(east,.73,...grid([[123,186],[195,284],[293,351],[362,424]],[[216,298],[305,341],[434,502]]));
  block(east,.73,...grid([[505,554],[563,624]],[[234,296],[437,506]]));
  rooms.pets=block(east,.66,[123,630,193,630,193,810,146,810,123,773],
    ...grid([[202,330],[342,452]],[[630,710],[718,810]]),...grid([[480,504],[510,530],[537,558]],[[650,688],[695,735],[742,785]]));
  outside('M3082 561V509L3096 513L3107 528L3115 548L3107 561Z');
  for(const x of [877,1158])block(east,1,...grid([[x,x+50],[x+61,x+121],[x+132,x+180]],[[285,405]]));
  rooms.table=block(east,1,...grid([[847,898],[904,997],[1163,1220],[1226,1287],[1294,1350]],[[586,626],[634,716]]),
    [847,723,898,723,898,787,876,787,873,744,847,735],[904,723,997,787],
    [1163,723,1220,787],[1226,723,1287,723,1287,763,1272,767,1267,787,1226,787],
    [1294,723,1350,723,1350,742,1326,741,1310,760,1294,761],
    [1019,587,1077,616],[1085,587,1140,616],...grid(Array.from({length:10},(_,i)=>[1032+i*10.15,1039+i*10.15]),[[647,833]]));
  pendants(homes,...[942,1258].map(x=>[west.width+east.cut+x*east.ratio,east.top+651*east.ratio,16,10.5]));
  outside('M3580 535V482L3586 475L3592 470L3601 475L3614 469L3617 480L3604 495L3600 535Z M3851 534L3853 519L3873 509L3884 517L3890 504L3903 493L3927 480V534Z');
  const houses=(...panes)=>bay(homes,.92,panes,west.width+east.width);
  rooms.villa=houses(...grid([[1369,1400],[1405,1433],[1437,1467]],[[184,248]]),[1552,199,1582,248],[1587,199,1618,248]);
  houses(...grid([[1536,1559],[1563,1584],[1588,1611],[1615,1641]],[[360,397],[401,439]]));
  houses(...grid([[1389,1397],[1404,1460],[1465,1476]],[[361,378]]),[1414,394,1424,453],[1433,394,1450,453]);
  rooms.hanok=houses([2057,241,2072,308],[2076,241,2091,308]);
  const businesses=[
    ['furniture',rooms.ongi],['apartments',rooms.lobby],['realty',rooms.realty],
    ['local-market',rooms.market],['gym',rooms.cardio],['gosiwon',rooms.gosiwon],
    ['pets',rooms.pets],['local-restaurant',rooms.table]
  ];

  // Sample the actual opposite block, never the canvas with people on it.
  // Fold the strip at each end so the moving reflection has no wrap seam.
  const mirrors=new WeakMap();
  function reflection(source,residential){
    if(mirrors.has(source))return mirrors.get(source);
    const tile=document.createElement('canvas');
    tile.width=1086;tile.height=320;
    const g=tile.getContext('2d');
    g.translate(tile.width,0);g.scale(-1,1);
    // The distant skyline has already been softened in the scenery pass.
    g.filter=residential?'contrast(1.22) blur(.65px)':'contrast(1.24) saturate(1.12)';
    // Les maisons sont découpées : dans la vitre, on voit aussi le ciel et la verdure entre elles.
    if(residential){
      const fond=g.createLinearGradient(0,0,0,tile.height);
      for(const [at,ink] of [[0,'#a9d0fd'],[.42,'#cfe6f8'],[.56,'#8fb878'],[1,'#5f8a4c']])fond.addColorStop(at,ink);
      g.fillStyle=fond;g.fillRect(0,0,tile.width,tile.height);
    }
    g.drawImage(source,0,0,2172,residential?588:710,0,0,tile.width,tile.height);
    mirrors.set(source,tile);
    return tile;
  }
  function reflect(c,tile,x,y,w,h,eye){
    // One projection in facade space shared by upper panes, doors and displays.
    const span=tile.width,scale=.51;
    const u=x*scale+eye*.12,v=Math.min(tile.height-h*scale,Math.max(0,(y-90)*.44));
    const i=Math.floor(u/span),start=u-i*span,sw=w*scale,sh=h*scale;
    const first=Math.min(sw,span-start);
    function slice(index,s,len,dx){
      const flip=index%2!==0;
      if(flip){c.save();c.translate(dx*2+len/scale,0);c.scale(-1,1)}
      c.drawImage(tile,flip?span-s-len:s,v,len,sh,dx,0,len/scale,h);
      if(flip)c.restore();
    }
    slice(i,start,first,0);
    if(first<sw)slice(i+1,0,sw-first,first/scale);
  }
  const stop=(g,...colors)=>colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  // Absorption tint, lamp hue, daylight and night transmission. Most of the
  // incident light passes through. No white or grey base coat on top of it.
  const finishes={
    cafe:['#804636','#ffbf7d',.94,.97],
    fashion:['#294f62','#ffe0ba',.92,.97],
    beauty:['#85504a','#ffe1b9',.93,.97],
    kitchen:['#773619','#ffac54',.95,.98],
    market:['#226863','#ecfbff',.96,.98],
    karaoke:['#43275d','#d1adff',.91,.96],
    studio:['#215074','#b2d8ff',.93,.97],
    photo:['#384575','#ffe3cc',.94,.97],
    books:['#57552c','#ffc677',.94,.98],
    florist:['#1b654e','#ffd796',.95,.98],
    flat:['#324e5e','#ffc687',.86,.94],
    lodging:['#583b33','#ffcf90',.87,.95],
    hall:['#285559','#ffe6c4',.92,.97]
  };
  function material(bays,x,y){
    if(bays===passage)return y<330?finishes.flat:x<ResidentialBlocks.passage.origine+750?finishes.books:finishes.florist;
    if(bays===tenants)return x<900?finishes.studio:finishes.beauty;
    if(bays===main[0])return x<540?finishes.cafe:x<990?finishes.fashion:x<1500?finishes.beauty:finishes.kitchen;
    if(bays===main[1])return x<550?finishes.market:x<1000?finishes.karaoke:x<1720?finishes.studio:finishes.photo;
    if(bays===main[2])return x<900?finishes.books:finishes.florist;
    if(bays===homes){
      if(x<450)return finishes.cafe;
      if(x<881)return y<400?finishes.flat:finishes.hall;
      if(x<1280)return y<400?finishes.flat:finishes.beauty;
      if(x<1700)return y<400?finishes.flat:finishes.market;
      if(x<2120)return finishes.studio;
      if(x<2600)return finishes.lodging;
      if(x<3500)return y<400?finishes.flat:finishes.florist;
      if(x<4005)return y<390?finishes.flat:finishes.kitchen;
    }
    return finishes.flat;
  }
  const occupancy=[1,.21,.76,.35,.92,.16,.99,.43,.85];
  const lateOccupancy=[.15,.88,.13,.06,.22,.71,.55,.18,.1];
  function paint(c,bays,source,cam,view,light,residential=false){
    const {night,wet,gold,over,late=0,angle=0,direct=0}=light;
    const sky=reflection(source,residential);
    // En plein jour, les lampes des vitrines sont éteintes : elles ne rayonnent plus sur la vitre.
    const daylight=1-night,eye=cam+view*.5,eteint=residential||!window.KoreaLumiere?1:1-.92*KoreaLumiere.jour({gold,over,night});
    const clear=daylight*(1-.65*over);
    const sun=gold*(1-over);
    const glint='rgb('+[184+71*sun+41*over,222-26*sun,245-109*sun].map(Math.round).join(',')+')';
    for(const pane of bays){
      const {path,lamps,door,room,x,y,r,w,h}=pane;
      if(r<cam||x>cam+view)continue;
      c.save();clipPane(c,pane);
      if(door&&!pane.projected){
        c.save();c.clip(door.mask,'evenodd');c.translate(door.x,door.y);
        ShopInteriors.threshold(c,door.id,door.w,door.h,light,cam+view*.5-door.x-door.w*.5);c.restore();
      }
      c.translate(x,y);
      const tall=h>90,high=y<350;
      const lit=room===undefined?1:occupancy[room]*(1-late)+lateOccupancy[room]*late;
      const [ink,bulb,open,after]=material(bays,x,y);
      const sight=(eye-x-w*.5)/Math.max(view*.5,w);
      const graze=Math.min(1,sight*sight);
      // Absorb a small amount of transmitted light without lifting blacks.
      // Keep recess shadows near the lintel and sill, away from eye level.
      c.globalCompositeOperation='multiply';
      c.globalAlpha=1-(open*daylight+after*night)+.024*graze;
      c.fillStyle=ink;c.fillRect(0,0,w,h);
      const reveal=c.createLinearGradient(0,0,0,h);
      reveal.addColorStop(0,'#1c102432');reveal.addColorStop(.14,'#21182100');
      reveal.addColorStop(.84,'#21182100');reveal.addColorStop(1,'#150f201e');
      c.globalAlpha=1;c.fillStyle=reveal;c.fillRect(0,0,w,h);

      // At night it is the room that gets brighter, not the surface of
      // the glass. Existing painted lamps and occupants keep their contrast.
      if(night+gold>0){
        c.globalCompositeOperation='soft-light';
        c.globalAlpha=(residential?.13:.24)*night*lit+.055*gold;
        c.fillStyle=bulb;c.fillRect(0,0,w,h);
      }
      c.globalCompositeOperation='source-over';
      c.globalAlpha=(.067+.043*graze+(high?.026:0))*clear+.014*night+.013*wet;
      reflect(c,sky,x,y,w,h,eye);

      // Narrow sky highlights drift with the viewing angle. Rain scatters
      // their light into individual beads rather than a second sky wash.
      c.globalCompositeOperation='screen';
      const p=w*(.27+.46*((x*.023)%1))-(eye-x-w*.5)*.084+angle*h*.16;
      const ray=c.createLinearGradient(p-h*.48,0,p+h*.4,h*.3);
      ray.addColorStop(0,'transparent');ray.addColorStop(.39,'transparent');
      ray.addColorStop(.50,glint);ray.addColorStop(.512,'transparent');
      ray.addColorStop(.54,'transparent');ray.addColorStop(.545,glint);
      ray.addColorStop(.56,'transparent');ray.addColorStop(1,'transparent');
      c.globalAlpha=(.043*clear+.076*direct+.026*graze*daylight+.012*night)*(1-.56*wet);
      c.fillStyle=ray;c.fillRect(0,0,w,h);
      // Painted pendants and display shelves behind the glass receive
      // local light even when the street is in direct sunlight.
      if(bays===main[0]&&y>345){
        const centres=x<540?[[85,28,42],[344,69,55]]:x<990?[[64,38,47],[299,33,45]]:
          x<1500?[[72,60,54],[295,55,55]]:[[126,58,47]];
        for(const [cx,cy,radius] of centres){
          const pool=c.createRadialGradient(cx,cy,1,cx,cy,radius);
          stop(pool,bulb,bulb+'70',bulb+'00');
          c.globalAlpha=(.085+.065*night)*eteint;c.fillStyle=pool;c.fillRect(cx-radius,cy-radius,2*radius,2*radius);
        }
      }
      if(lamps)for(const [lx,ly,rx,ry] of lamps){
        const cx=lx-x,cy=ly-y;
        const pool=c.createRadialGradient(cx,cy,rx*.74,cx,cy,rx*3.1);
        stop(pool,'#ffd582','#ffb9564c','#ffa24000');
        c.globalAlpha=(.17+.23*night)*eteint;c.fillStyle=pool;
        c.fillRect(cx-4*rx,cy-4*rx,8*rx,8*rx);
        if(residential||(bays===main[1]&&door?.id!=='photo'))continue;
        c.globalCompositeOperation='source-over';c.globalAlpha=.78;
        c.fillStyle='#37241e';c.fillRect(cx-.74,0,1.48,cy-ry+1);
        c.fillRect(cx-2.2,cy-ry-2,4.4,3);
        c.globalCompositeOperation='screen';
      }
      c.globalCompositeOperation='source-over';
      c.translate(-x,-y);
      c.globalAlpha=residential?.10:.32;c.lineWidth=tall?4:2;c.strokeStyle='#14232b';c.stroke(path);
      c.translate(.8,1.2);c.lineWidth=.85;c.globalAlpha=(residential?.11:.19)*(.52+.48*clear);c.strokeStyle=glint;c.stroke(path);
      if(wet>.01&&tall){
        c.translate(x-.8,y-1.2);
        HongdaeWeather.windowRain(c,w,h,light.time,light,Math.round(x+y),.43);
      }
      c.restore();
    }
  }
  // Back-street lots move as a single parallax layer. Bake their smaller
  // windows once, ahead of the existing shadow and light passes.
  const lots=[];
  // Leave the laundry, vines, and flower boxes on the outside of the rail.
  bay(lots,.7,[[151,265,186,289],[195,265,235,298],[242,265,283,320],[290,265,324,314]]);
  bay(lots,.7,[[151,439,187,492],[195,439,226,447],[195,449,227,449,227,471,195,477]]);
  bay(lots,.7,grid([[151,187],[195,235],[242,270],[276,293]],[[612,661]]));
  bay(lots,.7,[[120,822,217,882],[225,822,306,894],[323,831,364,911],[381,822,421,892]]);
  for(const y of [257,415,578])bay(lots,.18,grid([[571,608],[615,630],[636,782],[791,817]],[[y,y+112]]));
  bay(lots,.35,grid([[570,624],[631,769],[782,837],[851,913],[921,947]],[[791,808],[815,966]]));
  for(const [x,y] of [[1135,249],[1100,416],[1148,578]])
    bay(lots,.74,grid([[x,x+31],[x+36,x+86],[x+92,x+104]],[[y,y+82]]));
  bay(lots,.22,[[1211,793,1265,923],[1273,830,1316,966],[1326,830,1368,966],[1378,793,1410,927]]);
  const distant=[];
  window.StreetGlass={
    residentialDepth(c,cam,view,light,strips,shade){
      for(const [id,pane] of businesses){
        if(pane.x>cam+view||pane.r<cam)continue;
        const strip=strips.find(s=>s.left<=pane.x&&s.left+s.w>=pane.r);
        if(!strip?.panel.day)continue;
        const {panel,left,x}=strip;
        FacadeDepth.facade(c,id,pane,cam+view*.5,light,p=>{
          p.drawImage(panel.day,left-x,0);
          if(shade>0&&panel.night){
            p.globalAlpha=shade;p.drawImage(panel.night,left-x,0);
          }
        });
      }
    },
    clubDepth(c,x,top,size,cam,view,light,art){
      const left=x-size*.5,k=size/1254;
      c.save();c.translate(left,top);c.scale(k,k);
      FacadeDepth.facade(c,'club',arch,(cam+view*.5-left)/k,light,art);
      c.restore();
    },
    depth(c,index,left,width,height,cam,view,light,art){
      const k=width/2172,eye=(cam+view*.5-left)/k;
      c.save();c.translate(left,0);c.scale(k,height/724);
      for(const pane of main[index]){
        if(!pane.door||Math.abs(eye-pane.x-pane.w*.5)>pane.w*.5+view*.5/k)continue;
        pane.projected=FacadeDepth.facade(c,pane.door.id,pane,eye,light,art);
      }
      c.restore();
    },
    // These painted displays already have diffuse highlights baked in.
    // Restore separation of light and dark on the cached layer, before any
    // animated shoppers, without grading the masonry or door hardware.
    displays(c,index){
      if(index===2)return;
      const {width:w,height:h}=c.canvas;
      c.save();c.scale(w/2172,h/724);
      const mask=new Path2D();
      for(const pane of main[index]){
        if(pane.front||index===1&&pane.x<1200)continue;
        mask.addPath(pane.path);
      }
      c.clip(mask);
      c.globalCompositeOperation='overlay';c.globalAlpha=.31;
      c.drawImage(c.canvas,0,0,2172,724);
      c.globalCompositeOperation='multiply';c.globalAlpha=.081;
      c.fillStyle='#2d1f24';c.fillRect(0,0,2172,724);
      c.restore();
    },
    tenants(c,cam,view,light){
      paint(c,tenants,KoreaDreamsAtmosphere.skyline(),cam,view,light);
    },
    tenantDepth(c,id,eye,light,art){
      FacadeDepth.facade(c,id,tenants[id==='respawn'?0:1],eye,light,art);
    },
    passage(c,cam,view,light,source){paint(c,passage,source,cam,view,light,true)},
    // La nuit, une chambre est-elle allumée ? De 0 à 1.
    allumee(room,{late=0}){return occupancy[room]*(1-late)+lateOccupancy[room]*late;},
    behind(c,name,draw){
      c.save();clipPane(c,rooms[name]);draw();c.restore();
    },
    distant(source,night=0){
      if(!distant[night]){
        const back=document.createElement('canvas');
        back.width=source.naturalWidth;back.height=source.naturalHeight;
        const c=back.getContext('2d');c.drawImage(source,0,0);
        paint(c,lots,window.KoreaDreamsAtmosphere.skyline(),0,back.width,{night,wet:0,gold:0,over:0});
        // A rehearsal studio on the rear street is not a second K-VERSE.
        // Match the existing stone sign band and keep its lamps untouched.
        c.save();
        c.drawImage(source,610,732,53,48,671,732,150,48);
        c.textAlign='center';c.textBaseline='middle';c.font='600 25px system-ui, sans-serif';
        c.fillStyle='#b9daef';c.fillText('STUDIO',746,757,142);
        c.restore();
        distant[night]=back;
      }
      return distant[night];
    },
    shops(c,index,left,width,height,cam,view,light,source){
      const scale=width/2172;
      c.save();c.translate(left,0);c.scale(scale,height/724);
      paint(c,main[index],source,(cam-left)/scale,view/scale,light);c.restore();
    },
    homes(c,cam,view,light,source){paint(c,homes,source,cam,view,light,true)}
  };
})();
