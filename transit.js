// Service 01. The game clock pauses with menus and loading screens.
window.HongdaeBus=(()=>{
  const stops={street:{x:11186,to:'residential',label:'Rue résidentielle'},residential:{x:5238,to:'street',label:'Hongdae'}};
  // A single stop coordinate drives shelter, boarding zone and front door.
  const sat=v=>Math.min(1,Math.max(0,v)),ease=v=>sat(v)**2*(3-2*sat(v));
  // Keep the 9.67 m envelope in the far lane. The mirror, door and
  // tail of Nadia's 2152 px silhouette are at 19, 340 and 2171.
  const layout=KoreaStreetLife.roadLayout;
  const scale=layout.metres*layout.far.scale*9.67/981,px=981*scale/2152;
  const body={front:321*px,rear:1831*px,height:319*scale,scale,px};
  let elapsed=1,ride=null,previous='',delayed=false,clock=0,sway=0;
  let run=0,returning=false,exitClock=0;
  // The next service is chosen only at the offscreen wrap. Keep each
  // passenger and seat on both sides of the loading transition.
  function passengers(n){
    return [
      {phone:914,glasses:1718,reader:true,standing:true,guest:'tan'},
      {glasses:915,reader:true},
      {phone:1701,standing:true,guest:'sage'},
      {},
      {phone:916,reader:true,glasses:1704,guest:'coat'}
    ][n%5];
  }
  let manifest=passengers(run);
  const state={stops,body,info,get busy(){return !!ride},get camera(){return ride?.pan||0}};
  const label=document.createElement('button');
  label.type='button';label.id='busBoard';label.hidden=true;label.setAttribute('aria-keyshortcuts','E');
  document.querySelector('.stage').append(label);
  function info(scene){
    const stop=stops[scene];if(!stop)return null;
    const t=elapsed>40?elapsed-52:elapsed,delta=t<5?t-5:t>14?t-14:0;
    const d=Math.abs(delta);
    const speed=Math.min(d,2)*244;
    const travel=Math.sign(delta)*(d<2?122*d*d:488*(d-1));
    const open=ease((t-5.22)/.61)*(1-ease((t-13.11)/.66));
    const brake=ease((t-2.9)/1.2)*(1-ease((t-14)/.6));
    const control=ease((t-4.97)/.34)-ease((t-5.8)/.39)+ease((t-12.77)/.34)-ease((t-13.72)/.28);
    return {...stop,x:stop.x-travel,t,travel,speed,open,blink:t>=2.5&&t%1<.51&&t<15,
      clock,sway,manifest,braking:brake,control};
  }
  function nearby(scene,p){
    return stops[scene]&&p.onGround&&p.x+p.w/2>stops[scene].x-205&&p.x+p.w/2<stops[scene].x+139;
  }
  state.ui=(scene,p,blocked,interact)=>{
    label.hidden=!!(blocked||ride||!nearby(scene,p));
    if(label.hidden){label.disabled=true;return;}
    const ready=elapsed>=5.83&&elapsed<=13.1;
    label.disabled=!ready;label.onclick=interact;
    const seconds=Math.ceil((5.83-elapsed+52)%52);
    const title=delayed&&!ready?'Bus 01 · '+stops[scene].label+' · En attente':(ready?'Monter · ':'Bus 01 · ')+stops[scene].label+(ready?'':' · '+seconds+' s');
    if(label.textContent!==title)label.textContent=title;
  };
  state.board=(scene,p)=>{
    if(!nearby(scene,p)||ride||elapsed<5.83||elapsed>13.1)return false;
    const gap=Math.abs(stops[scene].x-p.x-p.w/2);
    // At most a normal walking pace up to the door.
    const align=Math.max(.35,gap/108),wait=manifest.guest&&!returning?Math.max(0,6.65-elapsed):0;
    ride={t:0,start:p.x,to:stops[scene].to,pan:0,align,wait,first:elapsed,aboard:0,shade:1};
    if(ride.to==='residential'){
      const d=HongdaeStreets.scenes.residential;
      if(!d.image.src)d.image.src=d.src;
      for(const img of [d.image,...d.resources])if(img.src)img.decode().catch(()=>{});
    }
    p.vx=p.vy=0;return true;
  };
  state.cancel=()=>{ride=null;elapsed=10;sway=0};
  Object.defineProperty(state,'cover',{get:()=>ride?.shade??1});
  // A full bus needs four seconds to clear the zebra from rest.
  function mustWait(scene,crossing,t){
    if(crossing)return true;
    if(scene!=='street')return false;
    const signal=KoreaCrossing.lights(t);
    return signal.red||signal.amber||((t+3)%32)>25.3;
  }
  state.clear=()=>{
    const x=info('street').x-HongdaeDistrict.crossing;
    return x>body.front+218||x< -body.rear-218;
  };
  // Le livreur coupe la voie pour rejoindre le trottoir : on le laisse passer. Chacun décide une seule
  // fois, assez tôt pour lever le pied sans piler. Rend la vitesse à ne pas dépasser.
  const passages={},decisions={};let allure=1;
  function cede(choix,zones,t,front,longueur,v,delai=0){
    let vitesse=Infinity;
    for(const z of zones){
      if(t>=z.a||t<z.de-6)continue;
      choix[z.id]??=front<=z.d||t+delai+(front+longueur-z.g)/Math.max(60,v)+.7<z.de;
      if(!choix[z.id]&&front-z.d<2200)vitesse=Math.min(vitesse,Math.max(0,front-z.d-40)/Math.max(.05,z.a-t));
    }
    return vitesse;
  }
  // Retain a following car's position when its free-running route would
  // otherwise overtake the stopped bus. Sampling twice must be idempotent.
  const following=new Map(),leader={},frein=420;
  state.queue=(scene,cars,t,zones=[])=>{
    const bus=info(scene);
    passages[scene]=zones;
    // Deux files : ceux qui suivent le bus, et ceux qui le précèdent.
    let tail={x:bus.x+body.rear+14,v:bus.speed*allure},suite=null;
    leader[scene]=-Infinity;
    const lane=cars.filter(c=>c.dir<0).sort((a,b)=>a.x-b.x);
    for(const car of lane){
      const key=scene+':'+car.route;
      const prev=following.get(key);
      const half=car.demi??KoreaStreetLife.dimensions[car.kind].length*KoreaStreetLife.placement(car.kind,-1).px/2;
      const raw=car.x;
      const dt=prev?t-prev.t:Infinity;
      const continuous=dt>=0&&dt<1.5&&raw<=prev.raw+1;
      const ahead=continuous&&bus.x<prev.bus+2000?prev.ahead:raw+half<bus.x-body.front-75;
      const devant=ahead?suite:tail,choix=continuous?prev.choix:{};
      let limit=devant?devant.x+half+75:-Infinity;
      if(!continuous)for(const z of zones){
        // La rue vient de s'ouvrir : personne n'apparaît sur le chemin du livreur.
        if(t<z.a&&t>z.de-3&&raw-half<z.d&&raw+half>z.g){choix[z.id]=false;limit=Math.max(limit,z.d+half+40);}
      }
      const pas=cede(choix,zones,t,(continuous?prev.x:Math.max(raw,limit))-half,half*2,continuous?prev.speed:car.speed);
      if(continuous&&dt){
        // Freiner en douceur, derrière une file comme avant une traversée.
        const place=devant?prev.x-half-75-devant.x:Infinity;
        const voulu=Math.min(pas,place<900?devant.v+Math.max(0,place)/1.4:Infinity);
        if(voulu<prev.speed+290*dt)limit=Math.max(limit,prev.x-dt*Math.max(voulu,prev.speed-frein*dt));
      }
      if(scene==='street'&&continuous&&prev.x>=HongdaeDistrict.crossing+215+half&&KoreaCrossing.lights(t).red)
        limit=Math.max(limit,HongdaeDistrict.crossing+215+half);
      if(continuous&&prev.x>raw&&prev.x>prev.raw+.01){
        limit=Math.max(limit,prev.x-dt*Math.min(540,prev.speed+290*dt));
      }
      if(raw<limit){
        car.x=limit;car.distance-=limit-raw;
        car.speed=continuous?(dt?Math.max(0,(prev.x-limit)/dt):prev.speed):0;
        car.braking=car.speed<100||continuous&&(dt?prev.speed-car.speed>90*dt:prev.braking)?1:0;
        car.reserved=true;
      }
      const dernier={x:car.x+half,v:car.speed};
      if(ahead){leader[scene]=Math.max(leader[scene],dernier.x);suite=dernier;}
      else tail=dernier;
      following.set(key,{t,raw,bus:bus.x,x:car.x,speed:car.speed,braking:car.braking,ahead,choix});
    }
    return cars;
  };
  state.advance=(dt,scene,p,motion,go,ground,crossing,traffic)=>{
    if(!stops[scene])return;
    const hold=mustWait(scene,crossing,traffic);
    const before=info(scene).speed;
    clock+=dt;
    if(returning)exitClock+=dt;
    // Slow down behind a car that reached the red light first.
    const requested=dt;
    if((!ride||!ride.arriving)&&(elapsed<5||elapsed>=14)){
      const available=info(scene).x-(leader[scene]??-Infinity)-body.front-75;
      if(elapsed<=40||leader[scene]<info(scene).x)dt=Math.min(dt*sat(available/310),Math.max(0,available)/488);
      const b=info(scene),attente=elapsed>2.9&&elapsed<14?15.2-elapsed:b.speed<480?1:0;
      const pas=cede(decisions[scene]??={},passages[scene]??[],traffic,b.x-body.front,body.front+body.rear,488,attente);
      allure+=Math.max(-.86*requested,Math.min(.6*requested,Math.min(1,pas/488)-allure));
      dt*=allure;
    }else allure=1;
    delayed=dt<requested*.95||hold&&elapsed===14;
    if(!ride){
      const next=elapsed+dt;
      if(elapsed<=40&&next>40){manifest=passengers(++run);returning=false;decisions[scene]={}}
      elapsed=hold&&elapsed<=14&&next>=14?14:next%52;
    }else{
      const r=ride;
      const lastX=p.x,lastY=p.y;
      r.t+=dt;
      const x=stops[scene].x-p.w/2;
      if(r.arriving){
        elapsed=3.55+r.t;
        // The bus is stopped by 1.45 s. Finish opening before she
        // leaves her place. Walk from the threshold to clear pavement.
        const u=ease((r.t-2.31)/.85),walk=ease((r.t-3.02)/1.75);
        r.aboard=1-u;r.shade=ease((r.t-3.12)/.5);
        p.x=x-186*walk;p.dir=-1;
        p.y=ground-p.h+30*(1-u)-6*Math.sin(Math.PI*u)**2;
        motion.turn=ease((r.t-2.55)/.34)*(1-ease((r.t-3.04)/.32));
        motion.back=false;
        if(r.t>=4.8){
          ride=null;p.y=ground-p.h;motion.weight=motion.turn=motion.pace=0;p.anim='idle';
        }
      }else{
        const a=r.t-r.wait,enter=a-r.align,u=ease(enter/.83);
        const closed=r.wait+r.align+1.85;
        if(hold)r.t=Math.min(r.t,closed);
        r.aboard=u;r.shade=1-ease((enter+.34)/.44);
        p.x=r.start+(x-r.start)*ease(a/r.align);
        p.dir=r.start>x?-1:1;
        p.y=ground-p.h+30*u-6*Math.sin(Math.PI*u)**2;
        motion.turn=ease((enter+.19)/.38);motion.back=true;
        // Keep the dwell continuous even if a player boards in its
        // final frame. The lights and traffic can hold a closed bus.
        const shut=r.t-closed;
        elapsed=shut>=-.89?14+shut:Math.min(13.1,r.first+r.t);
        r.pan=-135*ease(shut/1.49);
        if(shut>1.10&&!r.changing){
          r.changing=true;go(r.to,()=>{
            following.clear();leader[r.to]=-Infinity;
            if(returning&&manifest.guest)manifest={...manifest,guest:null};
            r.arriving=returning=true;exitClock=3.55;
            r.t=0;r.pan=0;r.aboard=1;r.shade=0;elapsed=3.55;
            p.x=stops[r.to].x-p.w/2;p.y=ground-p.h+30;
          });
        }
      }
      if(ride){
        const distance=Math.hypot(p.x-lastX,(p.y-lastY)*2.7);
        p.anim=distance>.001?'walk':'idle';motion.pace=motion.pivot=motion.drive=0;
        if(motion.pas)motion.pas(requested,distance);
        else{
          if(distance>.001)p.walk+=2*Math.PI*distance/(p.h*.94);
          motion.weight=ease(distance/Math.max(.001,requested*140));
        }
      }
    }
    const acceleration=(before-info(scene).speed)/Math.max(.001,requested*244);
    sway+=(Math.max(-1,Math.min(1,acceleration))-sway)*(1-Math.exp(-requested*5));
    const phase=elapsed<4?'approach':elapsed<5.22?'brake':elapsed<13.11?'open':elapsed<14?'close':'depart';
    if(phase!==previous&&Math.abs(stops[scene].x-p.x)<1150)HongdaeAudio.bus(phase,stops[scene].x);
    previous=phase;
  };
  // The same pedestrian rig walks up to the hidden curb door, rides
  // in the second bay, and leaves via the rear door at the next stop.
  function commuter(c,b,ground,l,camera,view){
    const key=b.manifest.guest;
    if(!key)return null;
    const t=returning?exitClock:b.t,life=KoreaStreetLife,stop=b.x+b.travel;
    if(Math.max(stop+4150,b.x+body.rear)<camera||Math.min(stop-140,b.x-body.front)>camera+view)return null;
    const portrait=life.commuterLook(key);
    const u=ease((t-5.84)/1.55),out=returning;
    const step=out?ease((t-5.84)/2.31):u;
    const up=out?1-ease((step-.70)/.30):ease(u/.47);
    const road=out?Math.max(0,t-8.1):Math.max(0,5.84-t);
    if((out?t>7.72:t<6.35)&&road<25){
      const offset=143*road*ease(road/.6);
      const x=stop+(out?880*px:0)+offset;
      const foot=ground-16+30*(out?1-ease((t-7.72)/.4):ease((t-5.84)/.51));
      if(x>camera-140&&x<camera+view+140){
        const rain=l.wet>.02&&road>.01?{id:2,amount:ease(road/.47)}:null;
        life.marcheur(c,'bus-trottoir',key,x,foot,197,out?1:-1,{rain,portrait});
      }
    }
    if(up<.001)return null;
    return pen=>{
      const along=out?ease(step/.75):ease((u-.22)/.78);
      const x=out?733+487*along:340+393*along;
      const y=417-164*up+Math.sin(b.clock*1.52);
      const h=372;
      const avance=along>0&&along<1;
      life.marcheur(pen,'bus-bord',key,x,y+h,h,avance?1:-1,{portrait},{bouge:avance});
    };
  }
  state.draw=(ctx,scene,ground,time,camera,view,person)=>{
    const b=info(scene);
    if(!b)return;
    const l=HongdaeWeather.evening(time);
    const boarder=commuter(ctx,b,ground,l,camera,view);
    if(ride&&ride.aboard<.24)person();
    if(b.x>camera-body.rear-180&&b.x<camera+view+body.front+520){
      const y=scene==='street'?layout.far.at(1.13):ground+108*1.57;
      const u=ride?.aboard||0;
      const passenger=u>.01?()=>{
        const a=ease((u-.12)/.88);
        person({x:340+98*a,top:411-158*ease(u/.77)+3*sway,
          dir:-1,walk:a>.1&&a<.9,phase:a*3});
      }:null;
      BusArt.draw(ctx,{...b,y,scale,climate:l,night:l.night,wet:l.damp??l.wet,passenger,boarder});
    }
  };
  state.stop=(c,ground,l)=>BusArt.stop(c,stops.residential.x,ground-14,l.night);
  return state;
})();
