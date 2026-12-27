// Chaque boutique a deux dessins, « <nom>-nuit » et « <nom>-jour », dans assets/rooms/boutiques. Les vues depuis
// la rue viennent des planches 3:2 night/rooms et jour/rooms, deux boutiques par planche. Measurements below are in
// 660 x 220 art coordinates. The back wall, lit floor, mirrors and people
// have independent depth and are all driven by the outdoor clock.
(() => {
  'use strict';
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const rooms={
    cafe:{
      sill:151,eye:62,door:[19,34,59,145],hue:'#ffbb73',sky:'#99d4eb',polish:.14,
      windows:[[109,3,423,97]],lights:[[86,52,15],[169,47,37],[270,47,36],[397,47,35],[427,102,40],[563,10,40],[610,10,40]],
      beams:[[109,141],[145,176],[180,207],[212,237],[241,270],[274,296],[300,338],[343,384],[389,421]],
      marks:[86,105,73], steam:[[163,110],[299,110]]
    },
    fashion:{
      sill:138,eye:63,door:[19,35,59,135],hue:'#ffd7aa',sky:'#b8d7f0',polish:.18,
      windows:[[116,1,345,48],[394,1,517,47]],lights:[[189,22,25],[290,22,27],[452,22,26],[555,68,22]],
      beams:[[111,190],[194,249],[262,337],[400,467],[470,515]],
      mirror:[347,11,391,133,21],marks:[67,43,82]
    },
    music:{
      sill:149,eye:60,door:[16,35,55,142],hue:'#ffe0ac',sky:'#cae2ee',polish:.22,
      windows:[[12,12,57,23]],lights:[[136,36,32],[193,36,32],[252,36,32],[483,56,62],[585,85,40]],
      mirror:[312,14,367,146,26],marks:[78,49,92]
    },
    restaurant:{
      sill:142,eye:61,door:[16,40,55,136],hue:'#ffad62',sky:'#b5dbde',polish:.095,
      windows:[[11,20,58,32],[118,35,146,84],[182,35,243,84],[284,35,340,84]],
      lights:[[70,46,16],[118,36,29],[206,36,30],[320,36,29],[474,38,57],[598,38,53]],
      beams:[[116,144],[181,241],[284,340]],marks:[83,87,36],steam:[[142,92],[330,92],[482,85]]
    },
    market:{
      sill:145,eye:57,door:[19,38,56,139],hue:'#fff3d4',sky:'#a6dcde',polish:.12,
      lights:[[28,11,34],[140,11,37],[266,11,37],[390,11,36],[396,87,64],[538,32,28],[587,32,27]],
      marks:[81,61,83]
    },
    karaoke:{
      sill:129,eye:64,door:[18,35,57,123],hue:'#ffba78',sky:'#abbcf5',polish:.19,
      windows:[[117,22,222,70],[281,22,368,70]],lights:[[86,40,21],[253,40,25],[401,40,21],[556,126,56]],
      beams:[[118,219],[282,369]],marks:[87,91,47]
    },
    arcade:{
      sill:149,eye:61,door:[14,55,46,145],hue:'#fdd4a4',sky:'#9dd8fd',polish:.23,
      windows:[[9,16,49,43],[197,47,249,121],[284,47,407,121],[450,47,551,121]],
      lights:[[131,86,20],[165,23,28],[234,23,26],[298,23,26],[347,23,26],[386,23,26],[453,23,28],[523,23,26],[577,23,26]],
      beams:[[199,220],[222,249],[285,308],[311,341],[344,374],[376,406],[450,461],[464,491],[494,523],[526,550]],
      mirror:[139,36,636,147,0],marks:[72,83,106]
    },
    photo:{
      sill:134,eye:63,door:[14,53,45,129],hue:'#ffc994',sky:'#b7d3e2',polish:.14,
      windows:[[10,18,49,40]],lights:[[81,67,26],[101,26,17],[171,26,21],[235,26,20],[300,26,20],[365,26,27],[480,26,27],[548,26,20],[605,26,20]],
      marks:[59,51,98]
    },
    stationery:{
      sill:154,eye:61,door:[11,47,51,149],hue:'#ffc083',sky:'#a9d8e6',polish:.10,
      windows:[[10,16,54,34],[113,18,344,43],[411,17,568,38]],
      lights:[[194,30,31],[318,30,32],[467,30,30],[602,83,27]],
      beams:[[109,159],[164,214],[219,265],[270,342],[413,458],[463,501],[506,568]],marks:[81,69,106]
    },
    flowers:{
      sill:150,eye:60,door:[13,47,51,143],hue:'#ffcf94',sky:'#a5dcda',polish:.09,
      windows:[[10,15,54,33],[128,14,560,39]],lights:[[127,70,25],[205,31,34],[327,31,33],[475,31,32],[620,70,28]],
      beams:[[130,181],[186,244],[249,305],[310,370],[380,432],[439,498],[502,554]],marks:[76,69,92]
    }
  };
  const clamp=x=>Math.min(1,Math.max(0,x));
  const rect=(p,[x,y,r,b])=>p.rect(x,y,r-x,b-y);
  for(const [id,a] of Object.entries(rooms)){
    a.panes=new Path2D();
    a.glass=[a.door,...(a.windows||[])];
    for(const box of a.glass)rect(a.panes,box);
    if(a.mirror){
      const [x,y,r,b,radius]=a.mirror;
      a.silver=new Path2D();
      if(radius)a.silver.roundRect(x,y,r-x,b-y,[radius,radius,0,0]);
      else{
        // Les deux barres du studio, à 1,05 m et 0,80 m du sol, et leurs montants passent devant le miroir.
        for(const [u,v] of [[174.5,266],[269.5,350.5],[353.5,431.5],[435,544]])
          for(const [t,f] of [[36,91.2],[94.4,104.4],[107.6,146]])a.silver.rect(u,t,v-u,f-t);
        // Au-delà des barres, il continue derrière les enceintes, l'ampli et la plante.
        for(const [u,t,v,f] of [[139,36,174.5,66],[544,36,569,91.2],[569,36,606,76],[606,36,636,66]])a.silver.rect(u,t,v-u,f-t);
      }
    }
    // A standard adult at the door is about four fifths of the opening.
    // Measured lintels vary. Fit the scale at the rear walk line, keeping
    // the same perspective ratio all the way to the front of the floor.
    const doorHeight=a.door[3]-a.door[1];
    const lintel=['photo','flowers','stationery','arcade','music','restaurant'].includes(id);
    a.scale=Math.max(.99,Math.min(1.116,(doorHeight+(lintel?21:8))*.805/(a.sill-a.eye)));
  }
  function height(id,foot,h){
    const a=rooms[id];
    return (foot-a.eye*h/220)*a.scale;
  }
  function halo(c,x,y,rx,ry,col,power){
    if(power<.001)return;
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(.38,col+'85');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.globalAlpha=power;c.fillRect(-1,-1,2,2);c.restore();
  }
  // Les deux grands dessins d'une boutique ne se chargent qu'en entrant. Le café a les siens dans sakura-expansion.js.
  const dessins=new Map();
  function dessin(id,heure){
    const nom=id+'-'+heure;
    if(!dessins.has(nom))dessins.set(nom,Object.assign(new Image(),{src:'assets/rooms/boutiques/'+nom+'.webp'}));
    return dessins.get(nom);
  }
  const load=id=>id==='cafe'?rooms.cafe.atlas:dessin(id,'nuit');
  const jours=id=>id==='cafe'?[]:[dessin(id,'jour')];
  const salle=(id,light)=>id==='cafe'?vue(id,light):KoreaLumiere.fondu(dessin(id,'nuit'),dessin(id,'jour'),KoreaLumiere.jour(light),40);
  // La même pièce vue depuis la rue, plus petite, à la même heure.
  const vues=new Map();
  function vue(id,light){
    const {atlas,atlasJour,index}=rooms[id],n=Math.round(KoreaLumiere.jour(light)*20);
    let v=vues.get(id);if(!v)vues.set(id,v={toile:document.createElement('canvas'),n:-1});
    if(v.n!==n&&atlas.naturalWidth&&(!n||atlasJour.naturalWidth)){
      const w=atlas.naturalWidth,h=atlas.naturalHeight/2,c=(v.toile.width=w,v.toile.height=h,v.toile.getContext('2d'));
      c.drawImage(atlas,0,(index%2)*h,w,h,0,0,w,h);
      if(n){c.globalAlpha=n/20;c.drawImage(atlasJour,0,(index%2)*h,w,h,0,0,w,h);}
      v.n=n;
    }
    return v.toile;
  }

  // Project the footprint of each glazing bar onto the polished floor.
  // The footprint widens towards the observer. All bays share one sun.
  function floor(c,a,light,lens,plein){
    const y=a.sill,dy=220-y;
    const {direct,gold,night,angle}=light;
    c.save();
    const ambient=c.createLinearGradient(0,y-3,0,220);
    ambient.addColorStop(0,'#1c102569');ambient.addColorStop(.16,'#2c1f2415');
    ambient.addColorStop(.42,'#17192a0a');ambient.addColorStop(1,'#11192d7b');
    c.globalAlpha=(.69+.19*night)*(1-.6*plein);c.fillStyle=ambient;c.fillRect(0,y-3,660,dy+3);
    if(direct>.01){
      c.globalCompositeOperation='screen';
      const sun=c.createLinearGradient(0,y,0,220);
      sun.addColorStop(0,'#fff6d500');sun.addColorStop(.29,'#fff3ca');
      sun.addColorStop(1,'#ffdea84d');c.fillStyle=sun;
      c.globalAlpha=direct*(.13+.092*gold);
      const project=x=>x+(x-330)*.092+angle*64+(lens?.slope||0)*(1-(lens?.seam||0))*220;
      c.beginPath();
      for(const [x,r] of [[a.door[0],a.door[2]],...a.beams||[]]){
        c.moveTo(x,y);c.lineTo(r,y);c.lineTo(project(r),221);c.lineTo(project(x),221);c.closePath();
      }
      c.fill();
    }
    c.restore();
  }
  function draw(c,id,image,index,w,h,cam,view,light,t,lens){
    const a=rooms[id],base=salle(id,light),plein=KoreaLumiere.jour(light),allume=1-.88*plein;
    const cx=(cam+view*.5)*660/w;
    const {night,over,gold,wet,direct}=light;
    const day=(1-night)*(1-.59*gold-.25*over);
    c.save();c.scale(w/660,h/220);
    RoomDepth.plate(c,base,660,220,lens);
    // Reflected sky and rain sit behind the inner edges of the woodwork.
    c.save();c.clip(a.panes);
    c.globalCompositeOperation='screen';
    const sky=c.createLinearGradient(0,0,0,148);
    sky.addColorStop(0,a.sky);sky.addColorStop(.46,a.sky+'54');sky.addColorStop(1,a.sky+'00');
    c.globalAlpha=.078*day*(1-.64*over);c.fillStyle=sky;c.fillRect(0,0,660,154);
    if(gold>.001){
      c.globalCompositeOperation='soft-light';c.globalAlpha=.23*gold;
      c.fillStyle='#ffae63';c.fillRect(0,0,660,154);
      c.globalCompositeOperation='screen';
    }
    if(wet>.01){
      for(const [x,y,r,b] of a.glass){
        c.save();c.translate(x,y);c.scale(.48,.48);
        HongdaeWeather.windowRain(c,(r-x)/.48,(b-y)/.48,t,light,x,.56);c.restore();
      }
    }
    c.restore();
    // Coloured bounce rather than a single purple wash over every store.
    const exposure=c.createLinearGradient(0,0,0,a.sill);
    exposure.addColorStop(0,'#100e24aa');exposure.addColorStop(.32,'#25264316');
    exposure.addColorStop(.83,'#12183100');exposure.addColorStop(1,'#20122021');
    c.fillStyle=exposure;c.globalAlpha=(.5+.2*night+.11*over)*(1-.72*plein);c.fillRect(0,0,660,a.sill);
    c.globalAlpha=1;floor(c,a,light,lens,plein);
    if(light.flash>.002){
      c.save();c.clip(a.panes);c.globalCompositeOperation='screen';
      c.fillStyle='#cef0ff';c.globalAlpha=.46*light.flash;c.fillRect(0,0,660,154);c.restore();
    }
    for(const [x,y,r] of a.glass){
      const offset=light.angle*59;
      HongdaeWeather.shaft(c,(x+r)/2,y,offset,234-y,Math.min(260,61+r-x),a.sky,
        .15*direct+.15*light.flash+.027*night*(1-over));
    }
    c.globalCompositeOperation='screen';
    for(const [x,y,r] of a.lights){
      if(Math.abs(x-cx)>view*330/w+2*r)continue;
      const strength=KoreaSigns.isSoft()?.56:1;
      HongdaeWeather.shaft(c,x,y,0,a.sill+46-y,r*2.35,a.hue,(.10+.095*night+.045*over)*allume);
      halo(c,x,y,r*1.35,r,a.hue,(.128+.168*night+.047*over)*strength*allume);
      halo(c,x,a.sill+23,r*.43,56,a.hue,(.07+.10*night)*strength*allume);
    }
    halo(c,36,103,112,159,a.sky,.185*day);
    if(id==='market')halo(c,392,83,99,91,'#b7eeff',.23);
    if(id==='karaoke'){
      halo(c,560,71,122,89,'#a880ff',.25+.045*Math.sin(t*.97));
      halo(c,560,163,96,60,'#ba8de8',.22);
    }
    if(id==='arcade')halo(c,353,64,245,114,'#a6d7ff',.18+.1*night);
    if(a.steam)for(const [x,y] of a.steam){
      c.lineWidth=.85;c.strokeStyle='#ffebcc';
      for(let i=0;i<3;i++){
        const f=(t*.36+i/3+x*.05)%1,u=x+2.6*Math.sin(f*5+i),v=y-f*17;
        c.globalAlpha=.28*Math.sin(f*Math.PI);c.beginPath();c.moveTo(u,v);
        c.bezierCurveTo(u+3,v-3,u-3,v-5,u,v-8);c.stroke();
      }
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    // Deep jamb shadows on each side emphasize the viewing recess.
    const side=c.createLinearGradient(0,0,660,0);
    side.addColorStop(0,'#1014275e');side.addColorStop(.09,'#14142900');
    side.addColorStop(.92,'#14142900');side.addColorStop(1,id==='cafe'?'#10142700':'#10142764');
    c.globalAlpha=1-.7*plein;c.fillStyle=side;c.fillRect(0,0,660,220);c.restore();
  }

  // Evaluate overlapping lights in the reference frame of the artwork.
  // Weights drive both colour and direction so crossing a midpoint is smooth.
  function field(a,x,w,h,cam,view,light){
    const grid=a.grid||660,u=x*grid/w;
    let total=0,moment=0,red=0,green=0,blue=0;
    function add(source,radius,flux,hue){
      const dx=(source-u)/radius,weight=flux/(1+dx*dx)**2;
      const color=parseInt(hue.slice(1),16);
      total+=weight;moment+=source*weight;
      red+=(color>>16)*weight;green+=((color>>8)&255)*weight;blue+=(color&255)*weight;
    }
    const lamps=(.68+.34*light.night+.14*light.over)*(1-.62*KoreaLumiere.jour(light));
    for(const [pos,y,r,col] of a.lights)
      add(pos,grid*.068+r*.54,lamps,col||a.hue);
    const daylight=light.direct*(1-.4*light.over);
    for(const [left,y,right] of a.glass){
      const radius=.105*grid+(right-left)*.29;
      add((left+right)*.5-light.angle*grid*.079,radius,1.44*daylight,'#ffe0ab');
      add((left+right)*.5,radius,.29*(1-light.night)+.85*light.flash+.12*light.night*(1-light.over),a.sky);
    }
    const hex=v=>Math.round(v/total).toString(16).padStart(2,'0');
    const origin=moment/total*w/grid;
    // jour et force servent à lumiere.js : la clarté du ciel qui entre, et ce que donnent les lampes ici.
    return {origin,alpha:.034+.079*total/(1+total),force:total/(1+total),sombre:a.sombre||1,
      jour:(1-light.night)*(1-.42*light.gold-.3*light.over)*(a.glass.length?1:.55)+(a.glass.length?0:.25),
      color:'#'+hex(red)+hex(green)+hex(blue),room:{a,w,h,cam:cam+view*.5}};
  }
  function lighting(id,...args){return field(rooms[id],...args);}
  let shadowInk;
  // Sample the exact posed frame once, including jacket, hair and shoe roll.
  // Floor reflections compress downwards and fade in the surface grain.
  function reflect(c,light,image,sx,sy,sw,sh,pivot,x,foot,height,dir,tilt,lift){
    if(light.behindCounter)return;
    const {a,w,h,cam}=light.room;
    const width=sw*height/sh,dx=-pivot*height/sh;
    const draw=()=>c.drawImage(image,sx,sy,sw,sh,dx,-height-lift,width,height);
    if(a.silver){
      const eye=a.eye*h/220;
      const ratio=1/(2*(foot-eye)/(a.sill*h/220-eye)-1);
      const mx=cam+(x-cam)*ratio;
      if(mx+width/2>a.mirror[0]*w/660&&mx-width/2<a.mirror[2]*w/660){
        c.save();c.scale(w/660,h/220);c.clip(a.silver);
        c.scale(660/w,220/h);
        c.translate(mx,eye+(foot-eye)*ratio);c.scale(ratio*dir,ratio);
        c.rotate(tilt);c.globalAlpha*=.48;draw();c.restore();
      }
    }
    c.save();c.translate(x,foot);
    c.transform(dir,0,0,-.43,0,0);
    c.rotate(tilt);
    // The finer reflected detail is strongest at the soles.
    for(let i=0;i<5;i++){
      c.save();c.beginPath();c.rect(dx,-height*(i+1)/5,width,height/5+.3);c.clip();
      c.globalAlpha*=a.polish*(1-i*.20);draw();c.restore();
    }
    c.restore();
    // Project the dressed pose along the floor, fading away from the shoe.
    const delta=Math.tanh((x-light.origin)/(.20*h));
    if(!shadowInk){
      const tile=document.createElement('canvas');tile.width=112;tile.height=160;
      shadowInk=tile.getContext('2d');
      const fade=shadowInk.createLinearGradient(0,0,0,160);
      fade.addColorStop(0,'#271c370e');fade.addColorStop(1,'#21152fef');
      shadowInk.fillStyle=fade;
    }
    const p=shadowInk;
    p.clearRect(0,0,112,160);p.globalCompositeOperation='source-over';
    p.drawImage(image,sx,sy,sw,sh,0,0,112,160);
    p.globalCompositeOperation='source-in';p.fillRect(0,0,112,160);
    c.save();c.translate(x,foot);c.transform(dir,0,-.48*delta,-.204,0,0);
    c.rotate(tilt);c.globalAlpha*=.125+light.alpha*1.57;
    c.drawImage(p.canvas,dx,-height-lift,width,height);c.restore();
    c.save();c.globalCompositeOperation='multiply';
    halo(c,x+height*.09*delta,foot+height*.022,height*.31,height*.047,'#40243b',.36);
    halo(c,x,foot,height*.17,height*.019,'#301a2c',.48);
    c.restore();
  }
  // A deep view through the door uses the same rear wall as the room
  // itself. The shelf in the display window remains on the front plane.
  const sightlines={
    cafe:.644,fashion:.452,music:.692,restaurant:.69,market:.421,
    karaoke:.805,arcade:.531,photo:.57,stationery:.408,flowers:.416
  };
  function bind(shops,images){
    const moitie=images.length/2;
    shops.forEach(({id},index)=>{
      rooms[id].atlas=images[index>>1];rooms[id].atlasJour=images[moitie+(index>>1)];
      rooms[id].index=index;
    });
  }
  function threshold(c,id,w,h,light,offset=0){
    const a=rooms[id];
    if(!a.atlas?.naturalWidth)return;
    const image=vue(id,light),sh=image.height,sw=image.width;
    // At the rear of the space, the floor meets the wall two thirds of
    // the way down the opening. The lens stays level during a pan.
    const aperture=sh*.981,span=aperture*w/h;
    const shift=quiet.matches?0:.092*Math.tanh(offset/360);
    const sx=Math.max(0,Math.min(sw-span,(sightlines[id]-shift)*sw-span/2));
    const sy=3;
    c.drawImage(image,sx,sy,span,aperture,0,0,w,h);
    // Keep the rear floor moving with the shelves. At the threshold the
    // motion must decay to zero, otherwise the tiles slide across the sill.
    if(shift){
      const seam=RoomDepth.seam(id);
      const bottom=Math.max(0,Math.min(sw-span,sx+shift*sw));
      const extra=bottom-sx,lo=Math.min(0,extra),hi=Math.max(0,extra);
      c.save();c.beginPath();c.rect(0,h*seam,w,h*(1-seam));c.clip();
      const shear=-extra*w/span/(h*(1-seam));
      c.transform(1,0,shear,1,-shear*h*seam,0);
      c.drawImage(image,sx+lo,sy,span+hi-lo,aperture,lo*w/span,0,(span+hi-lo)*w/span,h);
      c.restore();
    }
    c.save();
    const shade=c.createLinearGradient(0,0,0,h);
    c.globalCompositeOperation='multiply';
    shade.addColorStop(0,'#1d151e77');shade.addColorStop(.28,'#211d280d');
    shade.addColorStop(.7,'#21182800');shade.addColorStop(1,'#231d3063');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='screen';
    halo(c,w*.5,h*.77,w*.83,h*.44,a.hue,.06+.05*light.night);c.restore();
  }
  // Furniture on the near side of the walking lane. Project from the same
  // eye line as the actors, with the feet of close furniture below the frame.
  const placements={
    cafe:[['table',70,173,135],['plant',597,174,106]],
    fashion:[['plant',44,157,122],['ottoman',550,192,42]],
    music:[['perfume',67,144,148],['plant',607,169,94]],
    restaurant:[['bar',71,175,84],['bar',570,179,81]],
    market:[['aisle',73,174,102],['aisle',589,168,103]],
    karaoke:[['low',88,181,70],['plant',613,156,113]],
    arcade:[['plant',51,151,115],['plant',605,168,106]],
    photo:[['plant',57,163,110],['seat',563,183,71]],
    stationery:[['cards',88,167,122],['plant',605,159,121]],
    flowers:[['bouquet',78,163,109],['plant',595,148,119]]
  };
  // Sample existing shop-specific fixtures in their own local art space.
  // The paths trace the silhouette, excluding the rear wall and floor.
  const fixtures={
    ottoman:[312,108,33,26,'M312 114 Q312 108 328 108 Q345 108 345 114 L344 134H313Z'],
    perfume:[553,62,67,97,'M553 111H560V101H568L568 98H578V88L568 85L566 79L570 72L578 69L582 64L591 65L596 70L603 71L606 81L599 87L591 88L590 99H603V94H610V110H619V159H553Z'],
    bar:[101,83,56,52,'M101 101H121V91H124V88H128V90H132V83H136V89H141V92H146V101H157V104H132V135H125V104H101Z'],
    aisle:[92,78,63,64,'M92 78H155V142H92Z'],
    low:[136,84,62,44,'M136 99H161V87H170V99H196V103H175V128H162V103H136Z'],
    seat:[569,89,75,44,'M569 94Q569 89 576 89H637Q644 89 644 94V133H569Z'],
    cards:[356,86,111,65,'M356 107H362V97H378V107H381V92H385V89H408V107H417V103H447V107H467V151H356Z'],
    bouquet:[168,46,76,93,'M168 101H185L183 80Q165 80 174 70Q174 64 185 66Q191 59 197 66Q204 59 211 66Q217 63 221 68Q231 65 228 74Q232 80 222 80L220 101H244V139H168Z']
  };
  const sprites=new Map();
  function furniture(key,image,index){
    if(sprites.has(key))return sprites.get(key);
    const images=KoreaStreetLife.furnishings;
    const source=images[key]||image;
    if(!source.naturalWidth)return null;
    const crop=fixtures[key],aspect=crop?crop[2]/crop[3]:source.naturalWidth/source.naturalHeight;
    const tile=document.createElement('canvas');
    tile.height=280;tile.width=Math.round(tile.height*aspect);
    const c=tile.getContext('2d');
    c.filter='brightness(.73) saturate(.87)';
    if(crop){
      const [x,y,w,h,mask]=crop;
      c.setTransform(tile.width/w,0,0,tile.height/h,-x*tile.width/w,-y*tile.height/h);
      c.clip(new Path2D(mask));
      c.drawImage(source,0,0,660,220);
    }else c.drawImage(source,0,0,tile.width,tile.height);
    // Blur the completed cut-out, including its alpha edge, just once.
    const soft=document.createElement('canvas');
    soft.width=tile.width+16;soft.height=tile.height+16;
    const pen=soft.getContext('2d');pen.filter='blur(2.4px)';
    pen.drawImage(tile,8,8);
    sprites.set(key,soft);return soft;
  }
  function foreground(c,id,image,index,w,h,cam,view,px,lens){
    const cx=(cam+view*.5)*660/w;
    c.save();c.scale(w/660,h/220);
    for(const [key,x,y,size] of placements[id]){
      const pos=lens.project(x*w/660,(y+size)*h/220)*660/w;
      const tile=furniture(key,image,index);
      if(!tile)continue;
      const width=size*tile.width/tile.height;
      if(Math.abs(pos-cx)>view*330/w+width*.5)continue;
      // Preserve the silhouette when Hana approaches the end of the aisle.
      const distance=Math.abs(px*660/w-pos);
      c.globalAlpha=.23+.77*clamp((distance-width*.38)/42);
      c.drawImage(tile,pos-width/2,y,width,size);
    }
    c.restore();
  }
  function backlight(c,id,x,y,w,h,l){
    const a=rooms[id];
    if(!a.windows?.length)return;
    c.save();c.translate(x,y);c.scale(w/660,h/220);c.clip(a.panes);
    c.globalCompositeOperation='screen';c.globalAlpha=.05*l.day+.3*l.flash;
    c.fillStyle=a.sky;c.fillRect(0,0,660,150);c.restore();
  }
  window.ShopInteriors={bind,load,jours,vue,draw,foreground,height,field,lighting,reflect,threshold,backlight,marker:(id,i)=>rooms[id].marks[i]/220};
})();
