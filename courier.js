// Shared courier choreography. All distances below are in 400-unit body
// space until projected onto a particular pavement. No independent timers
// for the parcel, the vehicle and its rider.
(()=>{
  'use strict';
  const {sin,cos,PI,abs,hypot,min,max}=Math;
  const unit=x=>max(0,min(1,x)),ease=x=>unit(x)**2*(3-2*unit(x));
  const span=(x,a,b)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
  const inside=10,entry=8.5,wait=entry*2+inside,mid=wait/2;
  // Centres, sills, clear widths and heights measured on the artwork,
  // in world units on the high street and native pixels in the homes scene.
  // Aucune livraison entre le bus à l'arrêt et la file de voitures derrière lui (de 4 700 à 8 300) : la voie n'y est pas libre.
  // auto : une porte automatique (devanture.js). Elle s'ouvre pour lui, il fait un pas dedans, dépose son colis et ressort. w et height : l'ouverture, une fois les battants écartés.
  const stops=[
    ['market',3692,130,213,0],['kverse',9222,130,213,88],
    ['fashion',1127,125,226,193],['music',1795,119,213,274],
    ['karaoke',4342,130,213,382]
  ].map(([shop,door,w,height,start])=>({shop,door,sill:843,w,height,start,
    x:door-207,y:973,h:209,size:150,pair:true,auto:true}));
  const homes=[
    ['restaurant',5144,578,87,187],['market',1478,578,107,147],
    ['pets',4765,577,85,154],['realty',1135,578,70,143],['gosiwon',2325,547,107,130]
  ].map(([shop,door,sill,w,height])=>({shop,door,sill,w,height,
    x:door-134,y:664,h:134,size:116,pair:shop==='market'||shop==='gosiwon'}));
  const layout={street:stops[0],homes:homes[0]};
  function stride(v){
    const t=unit(v),edge=.18;
    const run=q=>q<edge?edge*(q/edge)**3*(1-.5*q/edge):q-edge/2;
    return t<.5?run(t)/(1-edge):1-run(1-t)/(1-edge);
  }
  function motion(site,t,path=0){
    const a=typeof site==='string'?layout[site]:site,u=min(t,wait-t),back=t>mid,k=a.h/400;
    const seat=1-span(u,0,.62),far=1-span(u,.52,1.06),rise=span(u,.32,.94);
    const step=stride((u-1.08)/1.53),reach=span(u,2.52,2.99);
    const take=span(u,2.86,3.38),out=stride((u-3.39)/3.83);
    const depth=span(u,4.16,6.45),approach=span(u,6,7.22);
    const through=span(u,7.22,entry),dedans=u>=entry,hidden=dedans&&!a.auto;
    const opening=span(u,6.1,7.12)*(1-span(u,entry,entry+.68));
    // Retrace the same opening, turning around only while out of sight.
    // Dans la grande rue, on le voit à l'intérieur : il se retourne au milieu de sa visite.
    const demi=a.auto?.5*span(u,mid-.26,mid):0,turn=back?span(u,2.91,3.36)-demi:demi;
    const dock=a.x-245*k,goal=a.door;
    const h=a.auto?mix(mix(a.h,a.size,depth),a.size*.945,through):mix(mix(a.h,a.size,depth),min(a.size*.92,a.height*.945),span(u,5.55,7.54));
    const steps=a.shop==='gosiwon'?3:1;
    const climb=approach*steps;
    const climbHeight=(Math.floor(climb)+ease(climb%1))/steps;
    const landing=a.shop==='gosiwon'?577:a.sill;
    const y=mix(a.y+4*k,landing,depth)+9*k*sin(step*PI)
      +(a.sill-landing)*climbHeight-through*a.size*(a.auto?.066:.105);
    const start=a.x+(-41-14*rise)*k;
    const progress=out+path*.95*out*(1-out);
    const x=mix(start,dock,step)+(goal-dock)*progress+through*(a.auto?0:a.w*.5+a.size*.23);
    const length=hypot(goal-dock,(a.y-landing)*1.6);
    const d=(step*190*k+length*(.74*progress+.26*depth)+approach*a.size*.34+
      through*(a.w*.5+a.size*.27))/(a.h*.76);
    const phase=2*PI*(back?-d:d);
    const amount=.84*span(step,0,.24)*(1-span(step,.76,1))
      +.88*span(out,0,.13)*(1-.32*approach)*(1-span(u,8.35,8.5));
    const load=!back,carry=load?reach:0;
    const bob=amount*(2+2*cos(phase*2-.42));
    const drop=39*(1-rise)+bob;
    const lean=.135*(1-rise)+.092*reach*(1-take)+.058*amount+.006*sin(t*3);
    const dir=turn>.5?-1:1,profile=(1-.44*sin(PI*turn))*(1-.08*approach);
    const parcel=load&&reach>.01&&!hidden;
    return {x,y,h,dir,profile,phase,amount,seat,far,rise,carry,load,
      drop,lean,reach,take,parcel,t,step,out,a,approach,through,hidden,dedans,opening};
  }
  let parts;
  function prepare(art){
    if(parts)return parts;
    const tile=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
    const bike=tile(690,486),p=bike.getContext('2d');
    p.drawImage(art.delivery,1482,201,690,486,0,0,690,486);
    const pic=p.getImageData(0,0,690,486);
    for(let i=3;i<pic.data.length;i+=4)pic.data[i]=255*ease((pic.data[i]-134)/100);
    p.putImageData(pic,0,0);
    // Anatomical landmarks on the illustrated walking pose. Preserve the
    // original stripes, cuff and fingers when the elbow bends.
    const cut=(path)=>{
      const tilePart=tile(248,436),c=tilePart.getContext('2d');
      c.save();c.clip(new Path2D(path));
      c.drawImage(art.work,1400,443,248,436,0,0,248,436);c.restore();
      return tilePart;
    };
    const body=cut('M60 0H190V125L162 138H142V196L166 192L161 219H74L73 180L81 150L89 97L60 91Z');
    const jacket=body.getContext('2d');
    jacket.save();
    jacket.clip(new Path2D('M86 132L160 127L166 169L159 203L95 201Z'));
    jacket.drawImage(art.work,1514,544,47,33,83,123,88,84);
    jacket.restore();
    // Trousers overlap the ribbed hem when he sits or crouches.
    const waist=tile(94,59),w=waist.getContext('2d');
    w.beginPath();w.ellipse(47,29,44,28,0,0,2*PI);w.clip();
    w.drawImage(art.work,1493,667,61,44,0,0,94,59);
    const upper=cut('M61 145L79 105L97 88Q126 84 124 117L110 161Q87 182 68 159Z');
    const sleeve=cut('M73 151Q82 141 103 151L144 164L141 188L100 184Q74 178 73 151Z');
    const hand=cut('M142 168L154 170L177 165L181 168L169 175L187 188L171 193L155 190L141 183Z');
    const box=tile(72,49),b=box.getContext('2d');
    b.drawImage(art.work,1543,582,72,49,0,0,72,49);
    b.drawImage(art.work,1546,585,49,20,0,25,55,24);
    b.fillStyle='#885c3c';b.fillRect(0,47,72,2);
    b.fillStyle='#f0cca5';b.fillRect(35,0,6,9);
    return parts={body,upper,sleeve,hand,box,bike,waist};
  }
  function shadow(c,x,y,w){
    c.save();c.translate(x,y);c.scale(w,w*.115);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#1b142191');g.addColorStop(1,'#18142600');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function scooter(c,art,h,distance=0){
    const {bike}=prepare(art),w=h*1.065;
    c.drawImage(bike,-w*.5,-w*486/690,w,w*486/690);
    if(!distance)return;
    for(const pos of [-.29,.365]){
      const r=w*.124;
      c.save();c.translate(w*pos,-r);c.rotate(distance/r);
      c.strokeStyle='#c8c0ab85';c.lineWidth=.9;
      for(let i=0;i<5;i++){
        c.rotate(PI*.4);c.beginPath();c.moveTo(.029*w,0);c.lineTo(.079*w,0);c.stroke();
      }
      c.restore();
    }
  }
  function limb(c,img,a,b,sx,sy,ex,ey){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    c.save();c.translate(...a);c.rotate(Math.atan2(dy,dx));
    const s=hypot(dx,dy)/hypot(ex-sx,ey-sy);
    c.scale(s,.94);c.rotate(-Math.atan2(ey-sy,ex-sx));c.drawImage(img,-sx,-sy);c.restore();
  }
  function parcel(c,parts,x,y){
    c.drawImage(parts.box,x-33,y-22,66,44);
  }
  function actor(c,art,cell,m){
    const {body,upper,sleeve,hand,waist}=prepare(art);
    const {phase,amount,lean,drop,seat,far,carry,reach,take,rise,load}=m;
    const sprite=window.HongdaeWalkers.courierLegs(art.work,cell,phase,amount,drop,seat,far);
    c.drawImage(sprite,-window.HongdaeWalkers.box[4],0);
    const hip=202+drop;
    if(drop>4)c.drawImage(waist,-34,hip-20,65,41);
    c.save();c.translate(0,hip);c.rotate(lean);c.scale(400/436,400/436);
    c.drawImage(body,-114,-220);c.restore();
    const shoulder=[-15*cos(lean)+116*sin(lean),hip-116*cos(lean)-15*sin(lean)];
    const fromCase=reach*(1-take)*Number(load);
    const bx=64+30*fromCase,by=150+drop-39*fromCase;
    if(m.parcel){
      c.save();
      // The parcel clears the open top of the cargo case along the wrist path.
      c.beginPath();c.rect(bx-33,by+22-44*reach,66,44);c.clip();parcel(c,parts,bx,by);c.restore();
    }
    const swinging=amount*cos(phase-.18);
    const held=carry;
    const wx=mix(mix(99,2+53*swinging,rise),bx-39,held);
    const wy=mix(mix(152,213-14*abs(swinging),rise),by+12,held);
    const dx=wx-shoulder[0],dy=wy-shoulder[1],dist=max(1,hypot(dx,dy));
    const offset=Math.sqrt(max(0,68**2-dist**2*.25));
    const elbow=[shoulder[0]+dx/2-dy*offset/dist,shoulder[1]+dy/2+dx*offset/dist];
    limb(c,upper,shoulder,elbow,104,101,88,157);
    limb(c,sleeve,elbow,[wx,wy],88,157,141,175);
    c.save();c.translate(wx,wy);c.rotate((1-held)*rise*(1.12-.33*swinging));c.scale(.93,.93);
    c.drawImage(hand,-141,-175);c.restore();
  }
  function rider(c,art,cell,m,reflection=false,worldScale=1){
    if(m.hidden)return;
    const mask=m.through>0;
    if(mask){
      const a=m.a;
      c.save();c.beginPath();c.rect(a.door-a.w/2,a.sill-a.height,a.w*(a.auto?1:.93),a.height+(a.auto?6:0));c.clip();
    }
    if(!reflection)shadow(c,m.x,m.y,m.h*.19);
    const draw=q=>{
      q.save();q.translate(m.x,m.y);q.scale(m.dir*m.h*m.profile/400,m.h/400);
      q.translate(0,-400);actor(q,art,cell,m);q.restore();
    };
    if(!reflection&&!mask&&m.y>m.h&&window.HongdaeWeather?.litPose)
      window.HongdaeWeather.litPose(c,m.x,m.y,1.8*m.h,1.15*m.h,draw,m.x*worldScale,m.y*worldScale>956);
    else draw(c);
    if(mask)c.restore();
  }
  // Photograph just the moving door leaves before actors are drawn.
  // Never sample outside this doorway or feed last frame's opening back in.
  let panel;
  function entrance(c,m,light){
    if(!m||m.opening<=0)return;
    const {door,sill,w,height:h,start,shop,pair}=m.a;
    const x=door-w/2,y=sill-h,t=c.getTransform(),px=x*t.a+t.e,py=y*t.d+t.f;
    if(px>=c.canvas.width||px+w*t.a<=0||py>=c.canvas.height||py+h*t.d<=0)return;
    if(!panel)panel=document.createElement('canvas');
    const W=Math.ceil(w*t.a),H=Math.ceil(h*t.d);
    if(W<1||H<1)return;
    if(panel.width!==W||panel.height!==H){panel.width=W;panel.height=H}
    const p=panel.getContext('2d');
    p.clearRect(0,0,W,H);
    p.drawImage(c.canvas,px,py,w*t.a,h*t.d,0,0,W,H);
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    const shade=c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#1d151d');shade.addColorStop(.71,'#61402f');
    shade.addColorStop(.72,'#896349');shade.addColorStop(1,'#b48662');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    const id=start===undefined&&(shop==='market'||shop==='restaurant')?'local-'+shop:shop;
    if(!window.FacadeDepth?.opening(c,id,p,w,h)){
      // Borrow the shop's own adjacent display in shadow for the recess.
      // No new room is loaded when an ambient character visits.
      if(shop==='restaurant'){
        // Keep the seated diners in the windows, never in the entrance.
        c.save();c.globalAlpha=.6;
        c.drawImage(panel,W*.15,H*.08,W*.67,H*.54,0,0,w,h*.73);
        c.restore();
        c.fillStyle='#ffcb8055';c.fillRect(.18*w,.69*h,.82*w,.035*h);
      }else if(shop!=='gosiwon'){
        const inset=shop==='market'?-.67*w:-w-10;
        const sw=w*(shop==='market' ? .56 : .88),sh=h*.72;
        c.save();c.globalAlpha=.74;
        c.drawImage(c.canvas,px+inset*t.a,py+H*.05,sw*t.a,sh*t.d,0,0,w,h*.75);
        c.restore();
      }else{
        c.fillStyle='#160f17a3';c.fillRect(.31*w,.12*h,.56*w,.6*h);
        c.fillStyle='#dfa96042';c.fillRect(.36*w,.15*h,.45*w,.57*h);
        c.fillStyle='#ffedbc95';c.fillRect(.39*w,.09*h,.26*w,.015*h);
      }
      c.fillStyle='#2117229c';c.fillRect(0,0,w*.16,h);
    }
    const edge=c.createLinearGradient(0,0,w,0);
    edge.addColorStop(0,'#120e16de');edge.addColorStop(.37,'#221b2540');
    edge.addColorStop(.82,'#24182273');edge.addColorStop(1,'#100d17cf');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
    // Fold each leaf towards its own hinge. Haru Mart slides into the bays.
    const slide=shop==='market',open=m.opening;
    const leaf=(pair ? .5 : 1)*w,shown=leaf*(1-open*(slide ? .98 : .89));
    if(slide){
      c.drawImage(panel,0,0,W/2,H,shown-leaf,0,leaf,h);
      c.drawImage(panel,W/2,0,W/2,H,w-shown,0,leaf,h);
    }else{
      c.drawImage(panel,0,0,pair?W/2:W,H,0,0,shown,h);
      if(pair)c.drawImage(panel,W/2,0,W/2,H,w-shown,0,shown,h);
    }
    c.restore();
  }
  const period=476,margin=340,speed=407,brake=2.12,launch=2.31;
  const ramp=(age,duration)=>age>=duration?age-duration/2:
    duration*(age/duration)**3*(1-age/(2*duration));
  // Le livreur roule à droite de la ligne jaune, hors de la voie du bus. Il ne coupe cette voie
  // que pour rejoindre le trottoir et en repartir, le long d'une courbe qui dépend du chemin parcouru.
  const voie=1098,virage=560;
  const ecart=(d,long)=>ease((d-18)/long);
  // Quand et où il coupe la voie : le bus et les voitures d'en face le laissent passer (transit.js).
  function coupe(stop,x,v,freine,lance,long,demi=120){
    return [{id:stop+'a',de:stop-(long+18)/v-freine/2,a:stop-.3,g:x-long-18-demi,d:x+demi},
      {id:stop+'d',de:stop+wait+.3,a:stop+wait+(long+18)/v+lance/2,g:x-demi,d:x+long+18+demi}];
  }
  function passages(time){
    const lap=Math.floor(time/period),liste=[];
    for(const n of [lap,lap+1])for(const a of stops){
      if(n<0)continue;
      const stop=n*period+a.start+(a.x+margin)/speed+brake/2;
      if(time<stop-20||time>stop+wait+8)continue;
      liste.push(...coupe(stop,a.x,speed,brake,launch,virage));
    }
    return liste;
  }
  function trip(time,world){
    if(time<0)return null;
    const lap=Math.floor(time/period),age=time-lap*period;
    const a=stops.findLast(s=>age>=s.start);
    const start=lap*period+a.start;
    const stop=start+(a.x+margin)/speed+brake/2;
    const t=time-stop,depart=t-wait;
    if(depart>world/speed+15)return null;
    const line=window.HongdaeDistrict.crossing-215-113;
    const eta=stop+wait+launch/2+(line-a.x)/speed;
    // Tant qu'il n'est pas reparti, il s'arrêtera avant le passage piéton : il ne retarde pas ceux qui veulent traverser.
    const light=depart>0?window.KoreaCrossing.stop(time,eta,'delivery'):null;
    const approach=t<0,elapsed=approach?-t:max(0,depart-(light?.lost||0));
    const duration=approach?brake:launch;
    const x=a.x+(approach?-1:1)*speed*ramp(elapsed,duration);
    if(x>world+margin)return null;
    const rate=ease(elapsed/duration)*(light?.ratio??1);
    const part=ecart(abs(x-a.x),virage);
    return {a,stop,t,x,y:mix(a.y,voie,part),taille:1+.06*part,distance:x+margin,dir:1,motor:true,
      speed:rate*speed,reserved:light?.reserved??true,braking:light?.brake||span(t,-brake,-1)*(1-span(t,0,.6))};
  }
  const route=()=>({lastStop:-1,leg:0,side:0});
  const main=route(),local=route();
  let current=null;
  function journey(a,t,stop,hx,r,now){
    // Weather slows the traffic clock. Time inside is ten actual seconds.
    // Spread any weather delay over the walk back, preserving the departure
    // slot used by the signal controller and the parked scooter.
    if(r.lastStop!==stop||t<entry||now<r.seen){r.entered=r.exit=undefined}
    const rate=window.HongdaeWeather?.trafficRate?.()||1;
    let poseTime=t;
    if(t>=entry&&t<wait){
      r.entered??=now-(t-entry)/rate;
      const elapsed=now-r.entered;
      if(elapsed<inside)poseTime=entry+max(0,elapsed);
      else{
        r.exit??=min(entry+inside,t-(elapsed-inside)*rate);
        poseTime=entry+inside+entry*unit((t-r.exit)/(wait-r.exit));
      }
    }
    r.seen=now;
    const pass=poseTime<mid?1:2;
    const delta=poseTime-r.pose;
    const velocity=delta>0&&delta<.25?(hx-r.hx)/delta:0;
    r.hx=hx;r.pose=poseTime;
    if(r.lastStop!==stop||r.leg!==pass||poseTime<3.39||poseTime>mid&&poseTime<wait-7.22){
      const center=(a.x-245*a.h/400+a.door)/2;
      const at=hx+velocity*((pass===1?5.31:wait-5.31)-poseTime);
      r.side=abs(at-center)>a.h*.76?0:at<center?1:-1;
      r.lastStop=stop;r.leg=pass;
    }
    const m=motion(a,poseTime,r.side);
    m.visit=stop;
    m.crossX=mix(a.x-245*a.h/400,a.door,.5+.2375*r.side);
    return m;
  }
  function homeJourney(a,t,stop,hx,now=t){
    return journey(a,t,stop,hx,local,now);
  }
  function begin(time,world,hx,cam,view,quiet,now=time){
    current=null;
    if(quiet)return;
    const tr=trip(time,world);
    if(!tr)return;
    const {a,t,stop}=tr;
    const m=journey(a,t,stop,hx,main,now);
    m.x=tr.x+(m.x-a.x)*tr.taille;m.y=tr.y+(m.y-a.y)*tr.taille;m.h*=tr.taille;
    current={...tr,m};
  }
  // Steer sidewalk users around the crossing point, not into the wall.
  // Choose a side once per crossing, then let the stride follow the detour.
  const sides=new Map();
  function pass(id,x,y,velocity,radius=56,home){
    const m=home===undefined?current?.m:home;
    const k=home ? .61 : 1;
    if(!m||m.dedans||m.t<=0||m.t>=wait)return {x,y};
    const u=min(m.t,wait-m.t),dx=x-m.x;
    const near=1-span(abs(dx),radius,radius+140*k);
    const before=min(y,m.y-29*k),after=max(y,m.y+29*k);
    const lane=mix(before,after,span(u,5.14,5.48));
    const foot=mix(y,lane,near);
    const weight=span(u,3.55,5.14)*(1-span(u,5.48,7.07));
    if(!weight||abs(dx)>radius+420*k)return {x,y:foot};
    const key=(home?'home':'main')+id;
    let last=sides.get(key);
    if(!last||m.visit!==last.visit||m.t<last.t||m.load!==last.load){
      const cross=m.crossX,eta=(5.31-u)*(m.load?1:-1);
      const predicted=x+eta*velocity-cross;
      const dir=predicted>=0?1:-1;
      const offset=max(0,radius+24*k-abs(predicted));
      last={visit:m.visit,load:m.load,dir,offset};sides.set(key,last);
    }
    last.t=m.t;
    const d=radius-dx*last.dir,pad=k*14;
    const correction=max(0,d-last.offset+pad);
    const push=last.offset+(correction<2*pad?correction**2/(4*pad):correction-pad)
      *span(u,4.59,5.14)*(1-span(u,5.48,6.03));
    const pos=x+weight*last.dir*push;
    const finalNear=1-span(abs(pos-m.x),radius,radius+140*k);
    return {x:pos,y:mix(y,lane,finalNear)};
  }
  function playerLane(x,y,home){
    const m=home===undefined?current?.m:home;
    if(!m||m.dedans)return y;
    const k=home ? .61 : 1,dist=abs(m.x-x);
    const u=min(m.t,wait-m.t);
    const near=1-span(dist,58*k,168*k);
    return mix(y,mix(min(y,m.y-29*k),max(y,m.y+29*k),span(u,5.2,5.42)),near);
  }
  function street(c,art,cell,cam,view,enqueue,light){
    if(!current)return;
    const {a,x,y,m,distance,braking,speed:v,taille}=current;
    if(x>=cam-175&&x<=cam+view+175)enqueue(y,()=>{
      shadow(c,x,y,a.h*taille*.64);c.save();c.translate(x,y);c.scale(taille,taille);
      if(light.damp>.025){
        c.save();c.scale(1,-.28);c.globalAlpha*=.16*light.damp;
        scooter(c,art,a.h,distance);c.restore();
      }
      if(window.HongdaeWeather?.litPose)window.HongdaeWeather.litPose(c,0,0,a.h*1.1,a.h*.82,q=>scooter(q,art,a.h,distance),x,true);
      else scooter(c,art,a.h,distance);
      if(braking>0){
        c.fillStyle='rgba(255,60,35,'+(.88*braking)+')';
        c.beginPath();c.ellipse(-98,-89,5,3,.18,0,2*PI);c.fill();
      }
      c.restore();
    });
    if(m.x>=cam-160&&m.x<=cam+view+160)enqueue(m.y,()=>{
      const bounce=v/speed*(.48*sin(distance*.079)+.21*sin(distance*.12));
      rider(c,art,cell,{...m,y:m.y+bounce});
    });
  }
  window.KoreaCourier={layout,motion,wait,entry,inside,street,scooter,rider,entrance,begin,pass,playerLane,trip,passages,coupe,ecart,stops,period,homes,homeJourney,
    // La boutique dont le capteur voit le livreur : sa porte s'ouvre (suitPorte dans game.js).
    get attendu(){const m=current?.m;return m&&min(m.t,wait-m.t)>6.05?current.a.shop:null;}};
})();
