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
    photo:new Path2D('M1941 376H1943V386A8 8 0 1 1 1941 386Z')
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
      // Les deux plantes, au plus près des feuilles : aucun morceau de l'ancienne vitre autour.
      [0,'M1736 474L1740 476L1746 473.5L1748 475L1746 478L1752 481L1755.5 484L1752.5 487L1757 489L1763 487.5L1768 492.5L1763 494L1764 500L1761 503L1768 503.5L1774 505.5L1771 508L1775 512L1770 513L1771 517L1767 521L1762 520.5L1760 523L1765 527L1764 531L1767 532L1769 537L1768 544L1766 548L1769.5 550V569H1736Z'
        +'M2062.5 530L2062 521L2058.5 515L2056 517L2055.5 513.5L2051 514.5L2047.5 516.5L2050 511.5L2054 508.5L2057.5 507.5L2053 502L2050 500.5L2046.5 499.5L2048 496L2053 495L2050 492L2054 490.5L2058 491.5L2056.5 486L2052 482.5L2054.5 480L2060 479.5L2062 478L2060.5 473L2060 467L2063 468L2066.5 475L2067.5 466L2069 460L2070.5 460.5L2070.5 468L2071 474L2075 469L2079.5 466.5L2077 471.5L2073.5 478L2078 478L2083.5 477L2083 483L2078 485L2077 489L2081.5 490L2083 493L2078.5 494.5L2082.5 499L2078 501.5L2075.5 503.5L2080 505.5L2083.5 511L2078 511.5L2079.5 514.5L2074 514.5L2071.5 519L2071 530Z'
        +'M2055.3 529H2080L2078.6 545L2076.4 565H2058.8L2056.6 545Z']
    ]],
    gosiwon:[126,550,[]],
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
    restaurant:[330,540,[
      [.28,'M1824 466V439L1831 426L1848 434L1862 450H1880V428L1890 426L1897 432H1960L1967 468Z'],
      [0,'M1785 370H2038V376H1785Z M1785 455H1814V489H1785Z M1821 466H1977V467H1821Z M2004 478H2036V537H2006Z']
    ]],
    karaoke:[330,550,[[0,'M648 415L657 414L671 443V528L657 525Z M805 417H830V464H804Z']]],
    arcade:[305,564,[
      [.32,'M1342 512L1375 502H1412V524L1390 537H1342Z M1564 504H1606L1631 512L1630 535H1581L1564 524Z'],
      [.115,'M1305 514L1312 509L1296 480L1304 478L1296 435L1314 452L1322 430L1331 451L1340 444L1336 464L1346 462L1324 501V512H1330V545H1305Z M1658 506L1644 452L1669 444L1682 462L1670 507L1680 508V544H1656Z'],
      [0,'M1293 478H1308L1310 550H1293Z']
    ]],
    photo:[322,554,[
      [.115,'M1988 549V478H1993L1998 456H2029L2026 475L2034 476V460L2040 457L2050 460L2047 477H2062L2059 461L2065 459L2071 462L2069 478L2082 483V549Z'],
      [0,'M1801 473L1807 473L1808 481L1814 482L1813 488L1817 493V501L1821 506L1814 525V549H1801Z']
    ]],
    respawn:[279,554,[
      [.36,'M253 412L350 428L381 434V471H253Z M502 435L590 436V467L561 476V502H501Z'],
      [.10,'M158 504V422H260V464H382V505Z M580 504V462H664V504Z']
    ]],
    kverse:[293,554,[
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
  // --- Les boutiques de Hongdae : de vraies pièces, avec un mur au fond -------------------------------
  // Une seule règle, la même que pour la rue. Tout ce qui s'éloigne va vers l'horizon H, en face de l'œil.
  // r : la taille du mur du fond, comparée à la façade (1 = contre la vitre). Plus r est petit, plus la pièce est profonde.
  // oeil et pied : l'horizon et le bas du mur, dans le dessin de la pièce (540 x 180). de, a : la partie du mur visible de la rue ;
  // la porte vitrée de la pièce, à gauche, n'en fait jamais partie. mur : une colonne de mur nu, qui sert à peindre les côtés (ton : plus sombre).
  // SOL : le pied des façades. Le sol des boutiques est au niveau du trottoir ; le seuil et les soubassements en cachent le bord.
  const H=660*724/1080,SOL=565;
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
  function chambre(pane,room,eye){
    const {x,w}=pane,b=room.boite,cx=x+w*.5,sol=SOL,f=(sol-H)/(b.pied-b.oeil),s=f*b.r;
    const ecart=quiet.matches?0:clamp(eye-cx,-760,760);
    return {f,s,base:cx-room.focus*s,top:H-b.oeil*s,floor:sol,width:540*s,height:180*s,seam:H+(sol-H)*b.r,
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
    const {shop}=room,b=room.boite,id=shop.id,image=shop.custom?Venues.vue(shop,light):ShopInteriors.vue(id,light);
    const W=image.naturalWidth||image.width,G=(image.naturalHeight||image.height)-4,k=G/180,jour=KoreaLumiere.jour(light);
    const p=palette(id,image,shop.custom?0:Math.round(jour*20),b);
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
    if(id==='club')return lobby(c,art,room,pane,v,light);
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
    c.save();c.setTransform(m);plate(c,room,v,light,pane);c.restore();
    return true;
  }
  return {bind,resources,facade,opening,project,boites,horizon:H,sol:SOL,fronts};
})();
