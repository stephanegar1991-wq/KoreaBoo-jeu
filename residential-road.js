// Distances below are measured on the residential painting. The shared
// vehicle renderer and audio mixer use world units (one conversion at entry).
(() => {
  'use strict';
  const {sin,cos,hypot,sqrt,PI}=Math, tau=2*PI;
  const phase=(x,p)=>x-p*Math.floor(x/p);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  // Les deux-roues tiennent leur droite, devant le bus. Le livreur ne coupe sa voie que pour s'arrêter.
  const voie=742,virage=330,roueBus=716;
  const bike=new Image();
  const rides=[['suv',-1,309,6],['cycle',1,235,29],['orange',1,368,59],
    ['truck',-1,260,86],['motor',1,326,113],['sedan',1,311,148],['silver',-1,346,175]];
  const ink=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
  function rod(c,x,y,u,v,r,color){
    c.strokeStyle=color;c.lineWidth=r;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  // Bicycle frame, rider and shoes are separate. A common crank angle sets
  // both foot contacts; solve two-link knees instead of moving a static rider.
  const frame=new Path2D('M0 704H362L407 781L477 925L477 1204L528 1254H0Z M751 922L845 718L814 597L1254 497V1254H740Z');
  const torso=new Path2D('M200 0H830L897 542L866 604L771 605L720 509L539 516L493 559L447 583L353 591L229 468Z');
  const shoe=new Path2D('M487 1136L501 1097L551 1095L640 1140L665 1162L659 1192L484 1191Z');
  function leg(c,a,near){
    const fx=585+138*cos(a),fy=1044+138*sin(a),x=435,y=578;
    const dx=fx-40-x,dy=fy-67-y,len=hypot(dx,dy);
    const bend=sqrt(Math.max(0,296*296-len*len/4));
    const k=x+dx/2+dy*bend/len,j=y+dy/2-dx*bend/len;
    rod(c,585,1044,fx,fy,17,'#614e44');rod(c,fx-45,fy+8,fx+45,fy+8,23,'#282433');
    for(const [w,color] of [[115,'#191826'],[104,near?'#383444':'#282639'],[39,near?'#4c4658':'#322f42']]){
      rod(c,x,y,k,j,w+18,color);rod(c,k,j,fx-40,fy-68,w*.8,color);
    }
    c.save();c.translate(fx,fy);c.rotate(.12*cos(a));c.translate(-574,-1190);
    c.clip(shoe);c.drawImage(bike,476,1080,202,130,476,1080,202,130);c.restore();
  }
  function cyclist(c,d){
    const ang=d*1254/136/237,crank=ang/2.63;
    leg(c,crank+PI,false);
    c.save();c.clip(frame);c.drawImage(bike,0,0);c.restore();
    for(const wx of [248,1004]){
      c.save();c.translate(wx,1015);c.rotate(ang);
      for(let j=0;j<9;j++){c.rotate(tau/9);rod(c,0,24,0,204,3,'#f2e9cc78')}
      rod(c,0,161,0,185,10,'#ffc067');c.restore();
    }
    for(const [x,y,a,b,w] of [[395,667,585,1044,30],[413,756,849,719,21],[585,1044,863,739,32],[245,1015,585,1044,19]]){
      rod(c,x,y,a,b,w+6,'#151921');rod(c,x,y,a,b,w,'#215458');rod(c,x,y-5,a,b-5,4,'#568582');
    }
    ink(c,585,1044,66,'#36363a');ink(c,585,1044,54,'#8e8477');
    leg(c,crank,true);
    c.save();c.translate(819,570);c.rotate(.009*sin(crank*2));c.translate(-819,-570);
    c.clip(torso);c.drawImage(bike,0,0);c.restore();
  }
  function scoot(c,car,d,l,reflection){
    const {art,cell}=HongdaeDistrict.courier;
    const stop=car.address;
    const m=car.courier;
    const onStreet=m.y>=stop.y;
    KoreaCourier.scooter(c,art,stop.h,d);
    if(onStreet){
      const bounce=(.43*sin(d*.091)+.18*sin(d*.17))*unitSpeed(car);
      KoreaCourier.rider(c,art,cell,{...m,x:m.x-stop.x,y:m.y-stop.y+bounce},reflection);
    }
    const beam=c.createLinearGradient(46,-74,171,0);
    beam.addColorStop(0,'#fff5b78c');beam.addColorStop(1,'#ffe9ac00');
    c.save();c.globalAlpha*=(.08+.8*l.night)*(1-m.rise);c.fillStyle=beam;
    c.beginPath();c.moveTo(44,-79);c.lineTo(185,-12);c.lineTo(145,6);c.lineTo(44,-69);c.fill();c.restore();
  }
  const unitSpeed=car=>car.motion;
  function twoWheels(c,car,y,l){
    const d=car.distance,motor=car.motor;
    c.save();c.translate(car.x,y);c.scale(car.taille,car.taille);
    c.fillStyle='#160f2375';c.beginPath();c.ellipse(0,0,75,5,0,0,tau);c.fill();
    function draw(c,reflection=false){
      if(motor)scoot(c,car,d,l,reflection);
      else{c.save();c.translate(-68,-136);c.scale(136/1254,136/1254);cyclist(c,d);c.restore()}
    }
    if(l.damp>.05){c.save();c.scale(1,-.28);c.globalAlpha=.19*l.damp;draw(c,true);c.restore()}
    if(HongdaeWeather.litPose)HongdaeWeather.litPose(c,0,0,211,183,draw,car.worldX,true);
    else draw(c);
    if(l.wet>.12)HongdaeWeather.splash(c,-50,0,phase(d/83,1),30,l.wet*unitSpeed(car));
    c.restore();
  }
  function create(scale,width){
    const state={cars:[],rider:null,sample:t=>advance(HongdaeWeather.evening(t),matchMedia('(prefers-reduced-motion: reduce)').matches)};
    function advance(l,still,hx=-9999){
      state.cars.length=0;state.rider=null;
      if(still)return;
      // The integrated weather clock slows journeys without repositioning
      // cars that are already visible when a shower begins.
      const time=HongdaeWeather.trafficTime(l.time),rate=HongdaeWeather.trafficRate(),zones=[];
      state.time=time;
      for(const [kind,dir,v,start] of rides){
        const period=199,lap=Math.floor((time-start+6)/period);
        const origin=start+period*lap+2.8*sin(lap*7.3+start*.41);
        const t=time-origin;
        const stops=window.KoreaCourier?.homes;
        const address=kind==='motor'&&stops?stops[phase(lap,stops.length)]:null;
        if(t< -5||t>65)continue;
        const life=window.KoreaStreetLife;
        const half=life.dimensions[kind]?life.dimensions[kind].length*life.placement(kind,dir).px/2:kind==='motor'?108:72;
        const plan={lost:0,ratio:1,brake:false,reserved:false};
        const elapsed=t-plan.lost;
        let distance=elapsed*v,speed=v*plan.ratio,deliveryTime=0,braking=plan.brake;
        const delivery=kind==='motor';
        if(delivery){
          const stop=(address?.x??3643)+350,brake=1.85,launch=brake+.34;
          const dt=elapsed-stop/v-brake*.5,wait=window.KoreaCourier?.wait??27;
          deliveryTime=dt;
          if(address&&KoreaCourier.coupe)zones.push(...KoreaCourier.coupe(time-dt,address.x*scale,v*scale,brake,launch,virage*scale));
          // Integral of smoothstep. Distance and wheel speed join the
          // cruise segments with zero acceleration, also at the stop.
          const run=(a,b)=>a>=b?a-b*.5:b*(a/b)**3*(1-.5*a/b);
          if(dt>=-brake){
            const before=dt<0,a=before?-dt:Math.max(0,dt-wait),b=before?brake:launch;
            distance=stop+(before?-1:1)*v*run(a,b);
            speed=v*ease(a/b);
            braking=ease((dt+brake)/.47)*ease((wait+.18-dt)/.38);
          }
        }
        if(distance<0||distance>width+700)continue;
        const x=dir>0?distance-350:width+350-distance;
        const trip={route:start,x:x*scale,dir,kind,speed:speed*scale*rate,motion:speed/v,braking,reserved:plan.reserved,distance:distance*scale,residential:true};
        if(kind==='cycle'||kind==='motor'){
          const courier=address?KoreaCourier.homeJourney(address,deliveryTime,origin,hx,l.time):null;
          const part=address?KoreaCourier.ecart(Math.abs(x-address.x),virage):1;
          state.rider={...trip,motor:delivery,courier,deliveryTime,address,y:address?address.y+(voie-address.y)*part:voie,taille:1+.06*part};
        }
        else state.cars.push(trip);
      }
      window.HongdaeBus?.queue('residential',state.cars,time,zones);
      for(const car of state.cars)window.HongdaeDistrict?.roadLight?.(car.x,car.dir,car.kind==='truck'?344:252);
    }
    function doorstep(c,left,right){
      const m=state.rider?.courier;
      if(!m||m.a.door<left-200||m.a.door>right+200)return;
      KoreaCourier.entrance(c,m);
    }
    // Deux passages : ce qui est entre le trottoir et le bus, puis ce qui roule devant lui.
    function draw(c,l,left,right,fond=false){
      const car=state.rider,suite=[];
      if(car&&car.x/scale>left-250&&car.x/scale<right+210&&car.y<roueBus===fond){
        const m=car.courier;
        if(m&&m.y>610&&m.y<car.address.y){
          const {art,cell}=HongdaeDistrict.courier;
          KoreaCourier.rider(c,art,cell,m,false,scale);
        }
        suite.push([car.y,()=>twoWheels(c,{...car,worldX:car.x,x:car.x/scale,distance:car.distance/scale},car.y,l)]);
      }
      if(!fond)for(const a of state.cars){
        if(a.x/scale<left-357||a.x/scale>right+357)continue;
        const life=KoreaStreetLife,ratio=life.placement(a.kind,a.dir).scale;
        const foot=a.kind==='truck'?779:a.dir===1?737:718;
        suite.push([foot,()=>{c.save();c.scale(1/scale,1/scale);life.automobile(c,a,foot*scale,ratio,l);c.restore();}]);
      }
      for(const [,peint] of suite.sort((a,b)=>a[0]-b[0]))peint();
    }
    function resources(){if(!bike.src)bike.src='assets/residential/cycliste.webp';return [bike,HongdaeDistrict.courier.art.work,HongdaeDistrict.courier.art.delivery]}
    return {state,advance,draw,doorstep,resources};
  }
  // Le même cycliste roule aussi dans la rue industrielle.
  const deuxRoues=(c,car,y,l)=>{if(bike.naturalWidth)twoWheels(c,car,y,l);};
  window.ResidentialRoad={create,deuxRoues,velo:()=>{if(!bike.src)bike.src='assets/residential/cycliste.webp';return bike;}};
})();
