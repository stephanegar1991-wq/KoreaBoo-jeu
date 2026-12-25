// A single projection for the entire shop, in the coordinates of the
// street painting. Glass, reflections and the street are separate passes.
window.FacadeDepth=(()=>{
  'use strict';
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const rooms=new Map(),views=new Map();
  // Street furniture and pendants crossing an entrance. Their outlines
  // have to be cut from both the captured leaf and the moving aperture.
  const outside={
    restaurant:new Path2D('M2006 479H2042V500H2023V533H2019V499H2009Z M2000 517H2019V525H2000Z M2001 524H2004V557H2001Z M2014 524H2018V557H2014Z'),
    photo:new Path2D('M1941 376H1943V386A8 8 0 1 1 1941 386Z'),
    flowers:new Path2D('M1772 445L1795 455L1803 479L1793 532H1772Z M1890 448L1907 433V534H1893L1901 477Z')
  };
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  // Horizontal framing in the 540 x 180 interior survey, street sill,
  // then silhouettes in front of the room (depth as a fraction of the
  // back wall's displacement, path in the facade artist's coordinates).
  const fronts={
    furniture:[296,580,[
      [.17,'M114 458H139V451H153L147 496H134V526L162 531V551H116Z M162 505Q164 495 208 497L218 518L241 518L245 551H168Z'],
      [.08,'M327 458H406V518H327Z'],
      [0,'M189 420H198V444H189Z M357 420H360V445H357Z M266 494H274V516H266Z']
    ]],
    apartments:[305,580,[
      [0,'M581 460L602 454L617 468L620 567H584Z M719 452L728 464L746 451V560H718Z M626 499H646V530H626Z M684 494H691V521H684Z']
    ]],
    realty:[184,566,[
      [0,'M1097 519L1117 511L1119 521L1162 522L1162 536H1097Z M1171 468H1206V518H1171Z']
    ]],
    'local-market':[298,578,[
      [.18,'M1347 487L1353 475L1409 474L1411 495V570H1347Z'],
      [0,'M1274 464H1337V558H1274Z M1528 460H1599V558H1528Z'],
      [0,'M1280 500L1323 504L1338 528V551H1280Z M1346 552H1359V578H1346Z M1581 525H1594V569H1581Z M1601 502L1626 477L1637 493V571H1601Z']
    ]],
    gym:[301,580,[
      [.14,'M1776 511L1780 502H1842V532H1776Z M1775 520H1779V565H1775Z M1839 520H1844V565H1839Z'],
      [0,'M1736 466L1760 470L1782 492L1770 543L1765 569H1736Z M2046 532L2040 488L2065 463L2081 482V564H2056Z']
    ]],
    gosiwon:[132,550,[]],
    pets:[218,574,[
      [.16,'M3270 482H3287V466H3300V519H3315V552H3278V518H3285V493H3270Z'],
      [0,'M3083 482H3219V548H3083Z M3090 480L3118 490L3118 558H3085Z M3101 545H3325V552H3101Z']
    ]],
    'local-restaurant':[285,580,[
      [0,'M3575 385L3601 388L3592 478L3608 476L3610 534H3575Z M3580 485H3690V530H3580Z M3810 485H3920V537H3810Z M3643 390H3646V429H3643Z M3857 390H3860V429H3857Z']
    ]],
    club:[302,1101,[]],
    cafe:[331,562,[
      [0,'M99 385H141L119 405L108 461L119 485H99Z M453 385H488V485L474 453Z M113 465L248 466V494H113Z'],
      [.12,'M123 462L126 446H140L142 462L156 457H170V480H124Z M347 515V442Q347 435 355 435H462L470 446V517Z'],
      [0,'M103 460L139 504V518H99Z M460 481L489 457V514H454Z']
    ]],
    music:[300,552,[
      [.24,'M1037 501L1049 492L1057 478L1035 458L1040 440L1059 448L1065 432L1089 448L1094 471L1075 479L1073 491L1131 491L1135 498V532Q1086 548 1038 532Z M1256 492L1269 487L1270 474L1257 459L1262 440L1276 437L1290 432L1314 444L1306 461L1291 476L1287 487L1295 489V529Q1274 537 1256 528Z'],
      [.14,'M1301 496L1330 470H1365L1362 496L1377 501V539L1340 541L1301 530Z'],
      [0,'M1340 522L1356 512L1373 515L1386 513V548H1345Z']
    ]],
    restaurant:[368,540,[
      [.28,'M1824 466V439L1831 426L1848 434L1862 450H1880V428L1890 426L1897 432H1960L1967 468Z'],
      [0,'M1785 370H2038V376H1785Z M1785 455H1814V489H1785Z M1821 466H1977V467H1821Z M2004 478H2036V537H2006Z']
    ]],
    karaoke:[393,550,[[0,'M648 415L657 414L671 443V528L657 525Z M805 417H830V464H804Z']]],
    arcade:[305,564,[
      [.32,'M1342 512L1375 502H1412V524L1390 537H1342Z M1564 504H1606L1631 512L1630 535H1581L1564 524Z'],
      [.115,'M1305 514L1312 509L1296 480L1304 478L1296 435L1314 452L1322 430L1331 451L1340 444L1336 464L1346 462L1324 501V512H1330V545H1305Z M1658 506L1644 452L1669 444L1682 462L1670 507L1680 508V544H1656Z'],
      [0,'M1293 478H1308L1310 550H1293Z']
    ]],
    photo:[322,554,[
      [.115,'M1988 549V478H1993L1998 456H2029L2026 475L2034 476V460L2040 457L2050 460L2047 477H2062L2059 461L2065 459L2071 462L2069 478L2082 483V549Z'],
      [0,'M1801 473L1807 473L1808 481L1814 482L1813 488L1817 493V501L1821 506L1814 525V549H1801Z']
    ]],
    stationery:[291,554,[
      [.12,'M199 502L210 391H262L257 492L272 449H346L361 459V507H200Z M509 507V428L548 420L566 430L590 423L601 448L603 407L652 401L660 507Z'],
      [0,'M203 500H371V509H198Z M506 503H665V507H506Z']
    ]],
    flowers:[300,554,[
      [.23,'M1910 378L1944 374L1960 379V431H1910Z M2007 372H2034V433H2007Z'],
      [0,'M1630 395L1662 374L1677 395L1693 390L1708 406L1715 398L1731 423L1754 408L1780 417V452H1631Z M1901 440L1940 422L1959 439L2007 436L2025 434L2048 439V465H1901Z']
    ]],
    respawn:[305,554,[
      [.36,'M253 412L350 428L381 434V471H253Z M502 435L590 436V467L561 476V502H501Z'],
      [.10,'M158 504V422H260V464H382V505Z M580 504V462H664V504Z']
    ]],
    kverse:[305,554,[
      [.35,'M1616 369H1781V425H1616Z M1897 370H2058V423H1897Z'],
      [.085,'M1610 507V428L1777 429V510Z M1893 506V441L1906 434L1922 441L1938 429L1954 440L1972 425L1988 437L2011 426L2030 441L2059 436V508Z']
    ]],
    fashion:[296,561,[
      [.14,'M574 465Q577 447 594 453L594 445L583 437L578 410L594 417L599 401L607 415L626 402L633 421L616 441L610 454L626 470L607 497L608 515L610 544L582 549L581 516L590 510L589 495L576 484Z M900 455L906 432L912 437L918 416L930 431L941 425V491L926 500L928 511L934 515L931 549L907 550L906 514L916 511L916 503L904 485Z'],
      [.22,'M615 487L617 449L626 443L628 435L632 435L633 444L642 449L645 483L640 486L647 535L633 535L635 546H621L624 535L614 535L620 488Z M648 489L648 445L659 440L661 432L665 432L667 440L678 445V492H674L674 540L678 546H650L653 540L653 492Z M680 486L683 450L691 447L692 439L696 439L698 447L706 450L708 491L705 493L706 521L696 523L696 541L702 545H686L692 541V523H682L684 492Z'],
      [.29,'M805 492L806 449L813 445L815 438H819L820 445L829 448L832 489L829 492L830 525H819V540L825 545H808L812 540V526H805Z M830 446L851 440L871 439L878 433H887L899 440L905 487L900 492L900 511L900 530H887L888 540L894 546H875L880 541V530L870 529L867 507L855 478L835 484Z'],
      [.095,'M824 549V515H827V496L833 494L834 478L841 477L845 494L856 496V514H865V549Z'],
      [0,'M570 549H714V552H570Z M799 549H942V552H799Z']
    ]],
    market:[290,558,[
      [0,'M121 372H252V375H121Z M211 370H215V390H211Z M386 370H390V390H386Z M124 450H151L154 456V488H124Z'],
      [.15,'M124 387L206 409V474H181L178 547H123Z M407 423L448 406V469H407Z'],
      [.09,'M360 469V458L370 457V439L395 438V457L408 457V445H417V456H446V471Z']
    ]]
  };
  function bind(venues,images){
    for(const [id,def] of Object.entries(fronts)){
      const i=venues.findIndex(v=>v.id===id);
      if(i<0)continue;
      const shop=venues[i];
      rooms.set(id,{shop,image:shop.custom?null:images[i>>1],row:shop.custom?0:i%2,
        focus:def[0],sill:def[1],layers:def[2].map(([z,path])=>[z,new Path2D(path)])});
    }
  }
  // Use the room images already owned by the game and its loading screen.
  // Decode the residential group only when that street is requested.
  function resources(street){
    const images=[];
    for(const entry of rooms.values()){
      if(entry.shop.custom&&(entry.shop.street||'street')===street){
        entry.image=Venues.load(entry.shop);images.push(entry.image);
      }
    }
    return images;
  }
  // The wall and furniture are parallel to the street. A positive camera
  // move uncovers the left of the room. Keep one scale for both axes.
  function project(pane,room,eye){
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
  function plate(c,room,v,light){
    const {image,row,shop}=room;
    const {base,top,floor,width,height,seam,shift}=v;
    const h=image.naturalHeight/(shop.custom?1:2),w=image.naturalWidth;
    const paint=()=>c.drawImage(image,0,h*row+2,w,h-4,base+shift,top,width,height);
    paint();
    // The daylight behind equipment is part of the room illustration.
    // Darken the distant sky only, using the same occlusion as inside.
    if(shop.custom&&room.sky===undefined)room.sky=Venues.previewMask(shop);
    if(room.sky){
      c.save();c.globalCompositeOperation='multiply';
      c.globalAlpha=Math.min(.97,.92*light.night+.30*light.over)*(1-.42*light.flash);
      c.drawImage(room.sky,base+shift,top,width,height);c.restore();
    }else if(!shop.custom){
      ShopInteriors.backlight(c,shop.id,base+shift,top,width,height,light);
    }
    // The drift goes to zero at the street threshold. Reproject only the
    // bare floor so vertical edges of tables and shelves remain upright.
    if(Math.abs(shift)>.001){
      c.save();c.beginPath();c.rect(base,seam,width,floor-seam);c.clip();
      const slope=-shift/(floor-seam);
      c.transform(1,0,slope,1,-slope*seam,0);paint();c.restore();
    }
  }
  // Use the four planes of the painted vestibule. Both jambs, the
  // lintel and the threshold are fixed. Every plane meets the same
  // moving rear arch, behind which the actual club is visible.
  const lobbyPieces=[
    new Path2D('M490 836L563 948V1102L490 1209Z'),
    new Path2D('M763 836L698 948V1102L763 1209Z'),
    new Path2D('M490 836H763L698 948H563Z'),
    new Path2D('M490 1209H763L698 1102H563Z')
  ];
  function lobby(c,art,room,pane,v,light){
    const dx=v.shift*.64;
    c.save();
    c.beginPath();c.rect(490,836,273,373);c.clip();
    // Underpaint the joins so subpixel coverage of a diagonal never
    // exposes a line of the unmoving counter from the source image.
    c.drawImage(art,563,948,135,154,562+dx,947,137,156);
    for(let i=0;i<4;i++){
      c.save();
      if(i<2){
        const k=dx/(i===0?73:-65);
        c.transform(1+k,0,0,1,-k*(i===0?490:763),0);
      }else{
        const k=dx/(i===2?112:-107);
        c.transform(1,0,k,1,-k*(i===2?836:1209),0);
      }
      c.clip(lobbyPieces[i]);
      c.drawImage(art,489,835,275,375,489,835,275,375);
      c.restore();
    }
    c.save();c.translate(dx,0);c.clip(pane.path);
    plate(c,room,{...v,shift:v.shift-dx},light);
    const recess=c.createLinearGradient(566,0,695,0);
    for(const [p,col] of [[0,'#1c1027e8'],[.16,'#3715283d'],[.5,'#2419331c'],[.84,'#3715283d'],[1,'#1c1027ed']])
      recess.addColorStop(p,col);
    c.fillStyle=recess;c.fillRect(566,953,129,147);
    c.restore();
    // Let the violet spill from the dance floor fade into the warm
    // reflected lines of the passage, with its origin on the inner sill.
    c.save();c.translate(630+dx,1100);c.scale(1,.75);
    const spill=c.createRadialGradient(0,0,3,0,0,106);
    spill.addColorStop(0,'#742b72a6');spill.addColorStop(.59,'#952b783c');spill.addColorStop(1,'#75225e00');
    c.fillStyle=spill;c.fillRect(-106,-32,212,138);c.restore();
    const falloff=c.createLinearGradient(0,836,0,1209);
    falloff.addColorStop(0,'#24151dae');falloff.addColorStop(.35,'#2011244a');
    falloff.addColorStop(.79,'#29162253');falloff.addColorStop(1,'#21152a00');
    c.globalAlpha=1-.6*light.night;c.fillStyle=falloff;c.fillRect(490,836,273,373);
    c.restore();
    return true;
  }
  // The lens, lamp, cameras and counter are from the same studio as the
  // booths. The back wall is seen behind them, through all three openings.
  const cabinet=new Path2D('M154 818V712H178V692L182 685V673L150 669Q151 648 171 638L199 636Q218 640 224 666L207 668L216 684L232 676L248 692L253 667L273 677L286 696V685H293V677H305V685H323V705H328V674H354V706H410V718H406V818Z');
  function studioDisplay(c,room,v){
    c.save();c.translate(1808+.18*v.shift,540);
    c.scale(.396,.396);c.translate(-154,-818);
    const contact=c.createLinearGradient(0,818,0,833);
    contact.addColorStop(0,'#321a1bba');contact.addColorStop(1,'#2c142000');
    c.fillStyle=contact;c.fillRect(154,818,253,15);
    c.clip(cabinet);
    c.drawImage(room.image,0,0,1536,1024);c.restore();
  }
  function facade(c,id,pane,eye,light,art){
    const room=rooms.get(id);
    if(!room?.image?.naturalWidth)return false;
    const v=project(pane,room,eye);
    const {x,y,w,h}=pane;
    const m=c.getTransform();
    views.set(id,{v,room,m,pane,light});
    if(id==='club')return lobby(c,art,room,pane,v,light);
    c.save();c.clip(pane.path);
    if(pane.front)c.clip(pane.front,'evenodd');
    if(pane.hardware)c.clip(pane.hardware,'evenodd');
    plate(c,room,v,light);
    // Occlusion at the recess, kept behind the illuminated merchandise.
    const shade=c.createLinearGradient(0,y,0,y+h);
    shade.addColorStop(0,'#1b132675');shade.addColorStop(.24,'#21152a20');
    shade.addColorStop(.72,'#26172a12');shade.addColorStop(1,'#22171f48');
    c.globalAlpha=1-.30*light.night;
    c.fillStyle=shade;c.fillRect(x,y,w,h);c.globalAlpha=1;
    if(id==='photo')studioDisplay(c,room,v);
    for(const [z,mask] of room.layers){
      c.save();c.translate(z*v.shift,0);c.clip(mask);
      if(typeof art==='function')art(c,z*v.shift);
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
      if(outside[id]){
        const aperture=new Path2D();
        aperture.rect(pane.x-100,pane.y-100,pane.w+200,pane.h+200);
        aperture.addPath(outside[id]);
        c.setTransform(m);c.clip(aperture,'evenodd');c.setTransform(t);
        leaf.save();leaf.clip(outside[id]);
        leaf.resetTransform();leaf.clearRect(0,0,leaf.canvas.width,leaf.canvas.height);
        leaf.restore();
      }
      leaf.clip(pane.path);
      if(pane.front&&id==='karaoke')leaf.clip(pane.front,'evenodd');
      if(pane.hardware)leaf.clip(pane.hardware,'evenodd');
      leaf.resetTransform();const {width,height}=leaf.canvas;
      leaf.clearRect(0,0,width,height);
      const g=leaf.createLinearGradient(0,0,width,height*.65);
      g.addColorStop(0,'#1c203539');g.addColorStop(.4,'#a8c9de13');
      g.addColorStop(.47,'#d7e6ec32');g.addColorStop(.5,'#abcad114');g.addColorStop(1,'#36243a27');
      leaf.fillStyle=g;leaf.fillRect(0,0,width,height);leaf.restore();
    }
    c.save();c.setTransform(m);plate(c,room,v,light);c.restore();
    return true;
  }
  return {bind,resources,facade,opening};
})();
