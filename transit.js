// Service 01. The game clock pauses with menus and loading screens.
window.HongdaeBus=(()=>{
  // Dans la grande rue, l'arrêt est sur la place au cerisier, à côté du Dream Dance Studio : le banc rouge est sous l'abri.
  const stops={street:{x:4880,to:'residential',label:'Rue résidentielle'},residential:{x:5238,to:'street',label:'Hongdae'}};
  // A single stop coordinate drives shelter, boarding zone and front door.
  const sat=v=>Math.min(1,Math.max(0,v)),ease=v=>sat(v)**2*(3-2*sat(v));
  // Keep the 9.67 m envelope in the far lane. The mirror, door and
  // tail of Nadia's 2152 px silhouette are at 19, 340 and 2171.
  const layout=KoreaStreetLife.roadLayout;
  const scale=layout.metres*layout.far.scale*9.67/981,px=981*scale/2152;
  const body={front:321*px,rear:1831*px,height:319*scale,scale,px};
  let elapsed=1,ride=null,previous='',delayed=false,clock=0,sway=0;
  let run=0,returning=false,exitClock=0,patience=0;
  // Un tour dure 52 secondes. À la 32e, le bus est loin après le bout gauche de la rue : il repart de loin avant le bout droit.
  const TOUR=52,LOIN=32;
  // Sa vraie vitesse, freinages compris, et ses feux stop.
  let reelle=null,appui=0;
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
    const t=elapsed>LOIN?elapsed-TOUR:elapsed,delta=t<5?t-5:t>14?t-14:0;
    const d=Math.abs(delta);
    const speed=reelle??Math.min(d,2)*244;
    const travel=Math.sign(delta)*(d<2?122*d*d:488*(d-1));
    const open=ease((t-5.22)/.61)*(1-ease((t-13.11)/.66));
    const brake=ease((t-2.9)/1.2)*(1-ease((t-14)/.6));
    const control=ease((t-4.97)/.34)-ease((t-5.8)/.39)+ease((t-12.77)/.34)-ease((t-13.72)/.28);
    return {...stop,x:stop.x-travel,t,travel,speed,open,blink:t>=2.5&&t%1<.51&&t<15,
      clock,sway,manifest,braking:Math.max(brake,appui),control};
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
  // Peut-on monter ici, maintenant ?
  state.pret=(scene,p)=>!!nearby(scene,p)&&!ride&&elapsed>=5.83&&elapsed<=13.1;
  state.board=(scene,p)=>{
    if(!state.pret(scene,p))return false;
    const gap=Math.abs(stops[scene].x-p.x-p.w/2);
    // Elle marche jusqu'à la porte à son pas, en gardant son élan. align : le moment où elle y est, connu quand elle arrive.
    const sens=Math.sign(stops[scene].x-p.x-p.w/2),wait=manifest.guest&&!returning?Math.max(0,6.65-elapsed):0;
    ride={t:0,start:p.x,to:stops[scene].to,pan:0,align:Infinity,v:gap>1&&p.vx*sens>0?Math.abs(p.vx):0,wait,first:elapsed,aboard:0,shade:1};
    if(ride.to==='residential'){
      const d=HongdaeStreets.scenes.residential;
      if(!d.image.src)d.image.src=d.src;
      for(const img of [d.image,...d.resources])if(img.src)img.decode().catch(()=>{});
    }
    p.vx=p.vy=0;return true;
  };
  // Le premier matin, le bus ouvre ses portes dans tant de secondes, et le chauffeur attend Hana encore un moment avant de repartir.
  state.rendezvous=(secondes,attente=0)=>{if(!ride){elapsed=(5.83-secondes+TOUR)%TOUR;patience=attente;reelle=null;}};
  state.cancel=()=>{ride=null;elapsed=10;sway=appui=reelle=0;allure=1;auFeu={}};
  Object.defineProperty(state,'cover',{get:()=>ride?.shade??1});
  // Le bus croise le passage piéton avant son arrêt. Il attend derrière la ligne quand le feu est rouge, ou quand il n'aurait
  // pas le temps de dégager. Trop près pour freiner, il passe : Hana ne traverse qu'une fois la voie libre.
  // Les voitures que le bus a retardées suivent la même règle. memo.feu se souvient qu'on a décidé de s'arrêter.
  const LIGNE=232,CROISIERE=488;let auFeu={};
  // plafond : la vitesse permise par le livreur, un peu plus loin.
  function feu(memo,front,longueur,v,t,plafond,ligne=LIGNE){
    const d=front-HongdaeDistrict.crossing-ligne;
    if(d<-1){memo.feu=false;return Infinity;}
    const {red,amber}=KoreaCrossing.lights(t),lent=Math.max(0,CROISIERE-v);
    const degage=(longueur+2*ligne)/Math.max(60,Math.min(CROISIERE,plafond))+lent*lent/(586*CROISIERE);
    const ferme=red||amber||d<900&&((t+3)%32+32)%32+d/Math.max(v,60)+degage>31.9;
    if(!ferme)memo.feu=false;else memo.feu||=d>=v*v/800;
    return memo.feu?Math.sqrt(660*Math.max(0,d)):Infinity;
  }
  state.clear=()=>{
    const front=info('street').x-body.front-HongdaeDistrict.crossing;
    // Un bus qui approche ne compte comme arrêté que s'il a décidé de freiner.
    return front>218&&(front>720||!!auFeu.feu)||front+body.front+body.rear< -218;
  };
  // Le livreur coupe la voie pour rejoindre le trottoir : on le laisse passer. Chacun décide une seule
  // fois, assez tôt pour lever le pied sans piler. Rend la vitesse à ne pas dépasser.
  const passages={},decisions={};let allure=1;
  // arrete : le bus est à son arrêt. Il choisit de nouveau à chaque instant, jusqu'à son départ.
  function cede(choix,zones,t,front,longueur,v,delai=()=>0,arrete=false){
    let vitesse=Infinity;
    for(const z of zones){
      if(t>=z.a||t<z.de-6||arrete&&z.g>=front+longueur)continue;
      if(arrete)delete choix[z.id];
      choix[z.id]??=!arrete&&front<=z.d||t+delai(z)+(front+longueur-z.g)/Math.max(60,v)+.7<z.de;
      if(!choix[z.id]&&front-z.d<2200)vitesse=Math.min(vitesse,Math.max(0,front-z.d-40)/Math.max(.05,z.a-t));
    }
    return vitesse;
  }
  // Retain a following car's position when its free-running route would
  // otherwise overtake the stopped bus. Sampling twice must be idempotent.
  const following=new Map(),leader={},frein=420;
  state.queue=(scene,cars,t,zones=[])=>{
    // Sous la pluie, l'horloge de la circulation ralentit : les freinages se comptent sur la même horloge.
    const bus=info(scene),rythme=HongdaeWeather.trafficRate?.()||1;
    passages[scene]=zones;
    // Deux files : ceux qui suivent le bus, et ceux qui le précèdent.
    let tail={x:bus.x+body.rear+14,v:bus.speed},suite=null;
    leader[scene]=-Infinity;
    // L'ordre est celui de la route, pas celui des horaires : une voiture en retard reste derrière celle qu'elle suivait.
    const place=c=>{const p=following.get(scene+':'+c.route);return p&&t>=p.t&&t-p.t<1.5&&c.x<=p.raw+1?Math.max(p.x,c.x):c.x;};
    const lane=cars.filter(c=>c.dir<0).map(c=>[place(c),c]).sort((a,b)=>a[0]-b[0]).map(c=>c[1]);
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
      const pas=cede(choix,zones,t,(continuous?prev.x:Math.max(raw,limit))-half,half*2,continuous?prev.v:car.speed/rythme);
      if(continuous&&dt){
        // Freiner en douceur, derrière une file comme avant une traversée.
        const place=devant?prev.x-half-75-devant.x:Infinity;
        const voulu=Math.min(pas,place<900?devant.v+Math.max(0,place)/1.4:Infinity);
        if(voulu<prev.v+290*dt)limit=Math.max(limit,prev.x-dt*Math.max(voulu,prev.v-frein*dt));
      }
      if(continuous&&prev.x>raw&&prev.x>prev.raw+.01){
        // En retard sur son horaire, elle le rattrape sans à-coup et s'arrête au feu comme les autres.
        const rouge=scene==='street'?feu(choix,prev.x-half,half*2,prev.v,t,pas,215):Infinity;
        const voulu=Math.min(540,prev.v+290*dt,car.speed/rythme+Math.sqrt(300*(prev.x-raw)));
        limit=Math.max(limit,prev.x-dt*Math.min(voulu,Math.max(rouge,prev.v-frein*dt)));
        if(choix.feu)limit=Math.max(limit,Math.min(prev.x,HongdaeDistrict.crossing+215+half));
      }
      if(raw<limit){
        car.x=limit;car.distance-=limit-raw;
        car.speed=continuous?(dt?Math.max(0,(prev.x-limit)/dt)*rythme:prev.speed):0;
        car.braking=car.speed<100||continuous&&(dt?prev.speed-car.speed>90*dt:prev.braking)?1:0;
        car.reserved=true;
      }
      const v=continuous&&prev.x-car.x<900?dt?Math.max(0,(prev.x-car.x)/dt):prev.v:car.speed/rythme,dernier={x:car.x+half,v};
      if(ahead){leader[scene]=Math.max(leader[scene],dernier.x);suite=dernier;}
      else tail=dernier;
      following.set(key,{t,raw,bus:bus.x,x:car.x,v,speed:car.speed,braking:car.braking,ahead,choix});
    }
    return cars;
  };
  state.advance=(dt,scene,p,motion,go,ground,crossing,traffic)=>{
    if(!stops[scene])return;
    const avant=info(scene),before=avant.speed,front=avant.x-body.front,longueur=body.front+body.rear;
    clock+=dt;
    if(returning)exitClock+=dt;
    // Slow down behind a car that reached the red light first.
    const requested=dt,arrete=elapsed>=5&&elapsed<=14;let hold=false,rouge=Infinity;
    if(!ride||!ride.arriving){
      // Une traversée après l'arrêt se juge avec le temps passé à l'arrêt.
      const porte=stops[scene].x-body.front,delai=z=>avant.t<14.01&&z.g<porte?15.2-avant.t-(front-porte)/CROISIERE:before<480?1:0;
      const pas=cede(decisions[scene]??={},passages[scene]??[],traffic,front,longueur,CROISIERE,delai,arrete);
      // Le livreur coupe la voie juste devant : le bus reste à son arrêt, portes fermées, au lieu de partir au pas.
      hold=arrete&&pas<200;
      if(!arrete){
        const available=avant.x-(leader[scene]??-Infinity)-body.front-75;
        if(elapsed<=LOIN||leader[scene]<avant.x)dt=Math.min(dt*sat(available/310),Math.max(0,available)/CROISIERE);
        // Pendant que Hana traverse, le bus de la grande rue s'arrête aussi quand on regarde l'autre rue.
        const place=info('street').x-body.front;
        if(scene==='street'||crossing)rouge=feu(auFeu,place,longueur,before,traffic,pas);else auFeu={};
        allure+=Math.max(-.86*requested,Math.min(.6*requested,Math.min(1,pas/CROISIERE,rouge/CROISIERE)-allure));
        dt*=allure;
        if(rouge<Infinity)dt=Math.min(dt,Math.max(0,place-HongdaeDistrict.crossing-LIGNE)/CROISIERE);
      }else allure=1;
    }else allure=1;
    delayed=dt<requested*.95||hold&&elapsed===14;
    if(!ride){
      let next=elapsed+dt;
      if(elapsed>=5.83&&next>13.1&&patience>0){patience-=requested;next=elapsed;}
      if(elapsed<=LOIN&&next>LOIN){manifest=passengers(++run);returning=false;decisions[scene]={}}
      elapsed=hold&&elapsed<=14&&next>=14?14:next%TOUR;
    }else{
      const r=ride;
      const lastX=p.x,lastY=p.y;
      r.t+=dt;
      const x=stops[scene].x-p.w/2;
      if(r.arriving){
        elapsed=3.55+r.t;
        // The bus is stopped by 1.45 s. Finish opening before she
        // leaves her place. Walk from the threshold to clear pavement.
        const u=ease((r.t-2.31)/.85),but=x-186;
        r.aboard=1-u;r.shade=ease((r.t-3.12)/.5);
        p.dir=-1;
        if(r.t<3.1)p.x=x;
        else if(motion.approche){r.v=motion.approche(dt,Math.max(0,p.x-but),r.v||0);p.x-=r.v*dt;r.fini=!r.v;}
        else{p.x=Math.max(but,p.x-150*dt);r.fini=p.x===but;}
        p.y=ground-p.h+30*(1-u)-6*Math.sin(Math.PI*u)**2;
        // De face sur la marche, puis de profil d'un coup dès qu'elle est sur le trottoir.
        motion.turn=r.t>2.6&&r.t<3.1?1:0;motion.back=false;
        if(r.fini){ride=null;p.y=ground-p.h;motion.turn=motion.pace=0;p.anim='idle';}
      }else{
        // Quelqu'un descend : elle attend, puis elle marche jusqu'à la porte. Arrivée, elle se tourne vers le bus et monte.
        const a=r.t-r.wait;
        if(a>0&&r.align===Infinity){
          const reste=x-p.x,v=r.v=motion.approche?motion.approche(dt,Math.abs(reste),r.v):Math.abs(reste)>.5?108:0;
          p.x+=Math.sign(reste)*Math.min(Math.abs(reste),v*dt);if(!v)r.align=a+.12;
        }else if(a<=0)r.v=0;
        const enter=a-r.align,u=ease(enter/.83),closed=r.wait+r.align+1.85;
        if(hold)r.t=Math.min(r.t,closed);
        r.aboard=u;r.shade=1-ease((enter+.12)/.3);
        if(enter>0)p.x+=(x-p.x)*ease(enter/.35);
        if(enter<=0)p.dir=r.start>x?-1:1;
        p.y=ground-p.h+30*u-6*Math.sin(Math.PI*u)**2;
        motion.turn=enter>0?1:0;motion.back=true;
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
    // Sa vitesse se lit sur la route parcourue. Au bout de la rue, il change de côté sans être vu.
    const pasFait=requested>.0001?(avant.x-info(scene).x)/requested:before;
    reelle=Math.abs(pasFait)<900?Math.max(0,pasFait):CROISIERE;
    const pied=rouge<Infinity&&reelle<480||hold||before-reelle>60*requested;
    appui+=(Number(pied)-appui)*(1-Math.exp(-requested*8));
    const acceleration=(before-reelle)/Math.max(.001,requested*244);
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
