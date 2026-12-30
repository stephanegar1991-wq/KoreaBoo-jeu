// La papeterie et le fleuriste de la rue résidentielle. Chacun a deux dessins, « <nom>-nuit » et « <nom>-jour », dans assets/rooms/boutiques,
// et sa vue depuis la rue, dans night/rooms4 et jour/rooms4. Les mesures sont dans un dessin de 660 x 220.
// Toutes les boutiques de Hongdae sont des salles en volume : cafe.js, style.js, glow.js et boutique-volume.js.
(() => {
  'use strict';
  const rooms={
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
    // A standard adult at the door is about four fifths of the opening.
    // Measured lintels vary. Fit the scale at the rear walk line, keeping
    // the same perspective ratio all the way to the front of the floor.
    const doorHeight=a.door[3]-a.door[1];
    a.scale=Math.max(.99,Math.min(1.116,(doorHeight+21)*.805/(a.sill-a.eye)));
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
  // Les deux grands dessins d'une boutique ne se chargent qu'en entrant. Le Sakura Café est une salle en volume : cafe.js.
  const dessins=new Map();
  function dessin(id,heure){
    const nom=id+'-'+heure;
    if(!dessins.has(nom))dessins.set(nom,Object.assign(new Image(),{src:'assets/rooms/boutiques/'+nom+'.webp'}));
    return dessins.get(nom);
  }
  const load=id=>dessin(id,'nuit');
  const jours=id=>[dessin(id,'jour')];
  const salle=(id,light)=>KoreaLumiere.fondu(dessin(id,'nuit'),dessin(id,'jour'),KoreaLumiere.jour(light),40);
  // La même pièce vue depuis la rue, plus petite, à la même heure.
  const vues=new Map();
  function vue(id,light){
    const {atlas,atlasJour,index}=rooms[id],n=Math.round(KoreaLumiere.jour(light)*20);
    let v=vues.get(id);if(!v)vues.set(id,v={toile:document.createElement('canvas'),n:-1});
    if(v.n!==n&&atlas.naturalWidth&&(!n||atlasJour.naturalWidth)){
      const w=atlas.naturalWidth,h=atlas.naturalHeight/2,c=(v.toile.width=w,v.toile.height=h,v.toile.getContext('2d'));
      c.drawImage(atlas,0,index*h,w,h,0,0,w,h);
      if(n){c.globalAlpha=n/20;c.drawImage(atlasJour,0,index*h,w,h,0,0,w,h);}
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
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    // Deep jamb shadows on each side emphasize the viewing recess.
    const side=c.createLinearGradient(0,0,660,0);
    side.addColorStop(0,'#1014275e');side.addColorStop(.09,'#14142900');
    side.addColorStop(.92,'#14142900');side.addColorStop(1,'#10142764');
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
  let shadowInk,glaze;
  // Sample the exact posed frame once, including jacket, hair and shoe roll.
  // Floor reflections compress downwards and fade in the surface grain.
  function reflect(c,light,image,sx,sy,sw,sh,pivot,x,foot,height,dir,tilt,lift){
    if(light.behindCounter)return;
    const {a,h}=light.room;
    const width=sw*height/sh,dx=-pivot*height/sh;
    // The posed image is read once, into a small tile: the reflection and the shadow both come from it.
    glaze??=Object.assign(document.createElement('canvas'),{width:288,height:288}).getContext('2d');
    const g=glaze,gw=Math.max(40,Math.min(288,Math.ceil(288*sw/sh)));
    g.globalCompositeOperation='copy';g.drawImage(image,sx,sy,sw,sh,0,0,gw,288);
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
    p.drawImage(g.canvas,0,0,gw,288,0,0,112,160);
    p.globalCompositeOperation='source-in';p.fillRect(0,0,112,160);
    // The finer reflected detail is strongest at the soles, and fades towards the head.
    if(!g.fade){g.fade=g.createLinearGradient(0,0,0,288);g.fade.addColorStop(0,'#0000001a');g.fade.addColorStop(1,'#000');g.fillStyle=g.fade;}
    g.globalCompositeOperation='destination-in';g.fillRect(0,0,gw,288);
    c.save();c.translate(x,foot);c.transform(dir,0,0,-.43,0,0);c.rotate(tilt);c.globalAlpha*=a.polish;
    c.drawImage(g.canvas,0,0,gw,288,dx,-height-lift,width,height);c.restore();
    c.save();c.translate(x,foot);c.transform(dir,0,-.48*delta,-.204,0,0);
    c.rotate(tilt);c.globalAlpha*=.125+light.alpha*1.57;
    c.drawImage(p.canvas,dx,-height-lift,width,height);c.restore();
    c.save();c.globalCompositeOperation='multiply';
    halo(c,x+height*.09*delta,foot+height*.022,height*.31,height*.047,'#40243b',.36);
    halo(c,x,foot,height*.17,height*.019,'#301a2c',.48);
    c.restore();
  }
  function bind(images){
    ['stationery','flowers'].forEach((id,index)=>Object.assign(rooms[id],{atlas:images[0],atlasJour:images[1],index}));
  }
  // Furniture on the near side of the walking lane. Project from the same
  // eye line as the actors, with the feet of close furniture below the frame.
  const placements={
    stationery:[['cards',88,167,122],['plant',605,159,121]],
    flowers:[['bouquet',78,163,109],['plant',595,148,119]]
  };
  // Sample existing shop-specific fixtures in their own local art space.
  // The paths trace the silhouette, excluding the rear wall and floor.
  const fixtures={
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
  window.ShopInteriors={bind,load,jours,vue,draw,foreground,height,field,lighting,reflect,marker:(id,i)=>rooms[id].marks[i]/220};
})();
