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
  // Les vitres de la grande rue, relevées sur les façades de Codex, en points de leur planche (110 par mètre, voir Tests/relief-grande-rue.cjs).
  // milieu, base : le milieu du mur et la ligne du sol sur la planche. centre : le milieu du bâtiment dans la rue. recul : la profondeur du cadre, en mètres.
  // Chaque lot de vitres suit la règle de grande-rue.js : au fond de son cadre, il est un peu plus petit et glisse un peu moins vite.
  const POINT=60.5732/110,RECUL=16.17,portes={},FEUILLES={cafe:1,photo:1,restaurant:0};
  function facade(i,mur,tone,[centre,milieu,base,recul],lots,porte,boules){
    const X=x=>centre+(x-milieu)*POINT,Y=y=>565-(base-y)*POINT,R=([x,y,r,b,a],e=.5)=>[X(x)-e,Y(y)-e,X(r)+e,Y(b)+e,...a?[a*POINT]:[]];
    for(const [n,panes] of lots.entries()){
      const pane=bay(main[i],tone,panes.map(p=>R(p)));Object.assign(pane,{mur,recul,k:RECUL/(RECUL+recul)});
      if(n||!porte)continue;
      const [x,y,r,b]=R(porte[0],0),mask=new Path2D();mask.rect(x,y,r-x,b-y);pane.door={id:mur,x,y,w:r-x,h:b-y,mask};
      // La même porte dans la rue : son milieu, son haut et sa taille au ras du mur, k la place de son cadre, et le nombre de battants.
      {const u=3240/2172;portes[mur]={x:i*3240+(x+r)/2*u,y:y*u,w:(r-x)*u,h:(b-y)*u,k:pane.k,feuilles:FEUILLES[mur]??2};}
      // Les poignées sont posées sur la porte : quand elle s'ouvre, elles restent pleines.
      if(porte[1]){pane.poignees=new Path2D();pane.poignees.rect(pane.x-1,pane.y-1,pane.w+2,pane.h+2);for(const q of porte[1]){const [u,v,s,t]=R(q,.6);pane.poignees.rect(u,v,s-u,t-v);}}
      if(boules)pane.lamps=boules.map(([x,y,a])=>[X(x),Y(y),a,a*1.06]);
    }
  }
  const carreaux=(xs,ys)=>xs.flatMap(([x,r])=>ys.map(([y,b])=>[x,y,r,b]));
  facade(0,'cafe',1,[292.3,512.25,1440,.14],[[[159,1111,434,1307],[593,1111,872,1354],...carreaux([[469,511],[517,559]],[[1139,1186],[1192,1239],[1245,1292],[1298,1345]])],
    [...carreaux([[267,308],[315,352],[358,395],[401,443]],[[730,777],[784,828]]),[315,676,352,722],[358,676,395,722],[401,683,443,722,18],[267,685,308,722,18]]],[[447,1121,581,1437],[[454,1263,463,1324]]]);
  facade(0,'fashion',0,[757.5,768.3,980,.14],[[[432,674,679,957],[851,674,1100,957],[700,683,760,966],[770,683,830,966]],[[455,309,603,573],[613,309,761,573],[771,309,919,573],[929,309,1077,573]]],[[691,673,838,975],[[750,784,754,897],[775,784,779,897]]]);
  facade(0,'music',.64,[1204.65,768.15,980,.14],[[[449,691,672,938],[863,691,1083,938],[695,698,756,936],[778,698,837,936]],...[455,678,902].map(x=>[[x+6,312,x+173,570,82]])],[[683,686,853,947],[[751,781,761,860],[773,781,783,860]]]);
  facade(0,'restaurant',1,[1922.6,767.45,980,.2],[[[524,590,856,798],[870,611,970,973]]],[[870,611,970,973]]);
  facade(1,'market',.17,[282.55,767.9,980,.16],[[[480,622,715,956],[900,622,1073,956],[727,670,795,950],[816,670,884,950]]],[[718,655,893,956],[[796,779,802,836],[809,779,815,836]]]);
  facade(1,'karaoke',0,[725,768.3,980,.18],[[[625,584,673,629],[681,584,903,629],[911,584,961,629],[626,631,673,937],[911,631,960,937],[681,642,784,937],[801,642,903,937]]],[[674,634,911,952],[[776,761,783,852],[801,761,808,852]]]);
  facade(1,'arcade',0,[1489.85,767.85,980,.14],[[[414,662,681,956],[859,662,1127,956],[701,669,766,968],[774,669,840,968]],[...[[457,502],[511,623],[632,743],[752,862],[871,984]].map(([x,r])=>[x,292,r,545]),[993,300,1123,545]]],[[699,664,842,974],[[753,765,758,901],[780,765,785,901]]]);
  facade(1,'photo',.38,[1950,768.05,980,.16],[[[496,615,698,959],[826,615,1027,959],[714,649,812,949]]],[[702,640,823,956],[[706,755,720,842]]]);
  facade(2,'respawn',.45,[415,767.85,1000,.14],[[[305,600,705,888],[712,600,920,665],[926,600,1232,888],[717,687,800,966],[832,687,915,966]]],[[711,678,921,985],[[795,781,810,864],[826,781,841,864]]]);
  facade(2,'kverse',.45,[1835,768.05,1000,.14],[[[359,600,673,888],[684,600,864,666],[875,600,1176,888],[693,690,758,967],[790,690,855,967]]],[[688,680,860,985],[[754,781,767,864],[781,781,794,864]]]);
  // Le bout du couloir du Moon After Dark, ouvert sur la salle. Il n'y a aucune vitre.
  const arch=bay(club,0,[[(110.428*90.35-9720)/1.49171+2.72*60.5732,390,(110.428*90.35-9720)/1.49171+4.76*60.5732,566]]);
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
    if(bays.panneau===0)return x<540?finishes.cafe:x<990?finishes.fashion:x<1500?finishes.beauty:finishes.kitchen;
    if(bays.panneau===1)return x<550?finishes.market:x<1000?finishes.karaoke:x<1720?finishes.studio:finishes.photo;
    if(bays.panneau===2)return x<900?finishes.studio:finishes.beauty;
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
  // Au fond de son cadre, tout se dessine comme au ras du mur, réduit autour du point que l'on regarde.
  function enRetrait(c,pane,eye){if(pane.k){c.translate(eye*(1-pane.k),FacadeDepth.horizon*(1-pane.k));c.scale(pane.k,pane.k);}}
  // Les vitres d'un seul bâtiment de la grande rue, ou toutes celles d'un tiers de rue.
  const lotsDe=new Map();
  function vitresDe(i,mur){const cle=i+(mur||'');let l=lotsDe.get(cle);if(!l){l=mur?main[i].filter(p=>p.mur===mur):main[i].slice();l.panneau=i;lotsDe.set(cle,l);}return l;}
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
      if(pane.mur==='restaurant'||r<cam-30||x>cam+view+30)continue;
      c.save();enRetrait(c,pane,eye);clipPane(c,pane);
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
      if(bays.panneau===0&&y>345){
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
        if(residential)continue;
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
  // vitrines : le rectangle de chaque vitrine de la grande rue, dans le dessin des façades.
  window.StreetGlass={portes,vitrines:Object.fromEntries(main.flat().filter(p=>p.door).map(p=>[p.mur,[p.x,p.y,p.r,p.y+p.h]])),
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
    club(c,left,cam,view,light){
      c.save();c.translate(left,0);c.scale(3240/2172,1080/724);
      FacadeDepth.facade(c,'club',arch,(cam+view*.5-left)*2172/3240,light,null);
      c.restore();
    },
    // mur : un seul bâtiment. La pièce est vue au fond du cadre de sa vitrine.
    depth(c,index,left,width,height,cam,view,light,art,mur){
      const k=width/2172,eye=(cam+view*.5-left)/k;
      c.save();c.translate(left,0);c.scale(k,height/724);
      for(const pane of vitresDe(index,mur)){
        if(!pane.door||Math.abs(eye-pane.x-pane.w*.5)>pane.w*.5+view*.5/k+30)continue;
        c.save();enRetrait(c,pane,eye);pane.projected=FacadeDepth.facade(c,pane.door.id,pane,eye,light,art);c.restore();
      }
      c.restore();
    },
    passage(c,cam,view,light,source){paint(c,passage,source,cam,view,light,true)},
    // La nuit, une chambre est-elle allumée ? De 0 à 1.
    allumee(room,{late=0}){return occupancy[room]*(1-late)+lateOccupancy[room]*late;},
    behind(c,name,draw){
      c.save();clipPane(c,rooms[name]);draw();c.restore();
    },
    shops(c,index,left,width,height,cam,view,light,source,mur){
      const scale=width/2172;
      c.save();c.translate(left,0);c.scale(scale,height/724);
      paint(c,vitresDe(index,mur),source,(cam-left)/scale,view/scale,light);c.restore();
    },
    homes(c,cam,view,light,source){paint(c,homes,source,cam,view,light,true)}
  };
})();
