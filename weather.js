// Coordinates are in the same 1080-unit reference frame as the street.
// The sky, lighting, wet surfaces, actors and sound share one weather clock.
(() => {
  'use strict';
  const {sin,cos,PI}=Math, tau=2*PI;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const soft=()=>window.KoreaSigns.isSoft();
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  const rand=i=>(sin(71.37*i+3)*16783.21%1+1)%1;
  const layout=window.KoreaStreetLife.roadLayout;
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const stops={sunset:0,dawn:462,sun:535,gold:600,night:215,drizzle:67,lightRain:483,rain:94,storm:336,after:442};
  const menu=document.getElementById('weather');
  const request=new URLSearchParams(location.search).get('meteo');
  // Only the sky timeline is scaled. Actors, precipitation and audio use game seconds.
  // Une fois l'histoire finie, une journée entière dure une heure.
  const period=660,journee=3600;
  let origin=0,preset=Object.hasOwn(stops,request)?request:'histoire';
  let from,changed=0,fade=2.8,last=0,cache,gala=false;
  const blendNow=seconds=>{if(cache){from=evening(last);changed=last;fade=seconds;cache=null;}};
  // Le soir du festival, le ciel reste sur la nuit. Un temps choisi dans le menu garde la priorité.
  function soiree(on){
    if(gala===on)return;
    blendNow(2.8);gala=on;
  }

  // --- Le ciel de l'histoire --------------------------------------------------
  // Chaque heure du récit a sa place sur la frise du cycle : 660 est le coucher du soleil, 770 la nuit.
  const reperes=[[6,447],[7,460],[8,472],[9.5,490],[11,512],[12.5,533],[15,556],[16.5,585],[18,622],[19,656],[19.7,692],[20.5,770],[22,850],[24,880]];
  function frise(heure){
    const i=Math.max(1,reperes.findIndex(([h])=>h>=heure)),[a,b]=[reperes[i-1],reperes[i]];
    return a[1]+(b[1]-a[1])*Math.max(0,heure-a[0])/(b[0]-a[0]);
  }
  // L'inverse : l'heure que montre le ciel en ce moment, pour le téléphone de Hana. Le soir du festival reste à son heure.
  function heureDuCiel(t){
    if(gala&&preset==='histoire')return recit.heure;
    let m=stops[preset]??clock(t)%period;if(m<447)m+=period;
    const l=[...reperes,[30,1107]],i=Math.max(1,l.findIndex(([,p])=>p>=m)),[a,b]=[l[i-1],l[i]];
    return (a[0]+(b[0]-a[0])*(m-a[1])/(b[1]-a[1]))%24;
  }
  // jour et heure : où en est l'histoire. suite : l'heure de l'étape suivante. libre : l'histoire est finie, les journées s'enchaînent.
  let recit={jour:1,heure:8,suite:9.5,libre:false},place=null,depuis=null;
  function histoire(moment){
    if(moment.jour===recit.jour&&moment.heure===recit.heure&&!!moment.libre===recit.libre)return;
    const nuit=moment.jour!==recit.jour||!!moment.libre!==recit.libre;
    if(preset==='histoire'){if(nuit)blendNow(.5);cache=null;}
    // Une nouvelle journée commence d'un coup, le matin. Dans la journée, la lumière avance sans jamais reculer.
    if(nuit)place=null;
    recit={...moment,libre:!!moment.libre};depuis=null;
    // Après le festival, un matin ordinaire. Le temps reprend son cours, et la lune décroît.
    if(recit.libre)origin=last;
  }
  // Sans rien terminer, le temps passe aussi : jusqu'à mi-chemin de l'étape suivante.
  function avanceRecit(t){
    depuis??=t;
    const flane=motion.matches?0:.5*(1-Math.exp(-Math.max(0,t-depuis)/240)),but=frise(recit.heure+((recit.suite??recit.heure)-recit.heure)*flane);
    const dt=t-last;
    if(place===null||motion.matches||dt<0||dt>3)place=place===null?but:Math.max(place,but);
    else if(but>place)place+=Math.min(55*dt,(but-place)*(1-Math.exp(-dt/1.6)));
    return place;
  }
  const suivi=()=>preset==='histoire'&&!recit.libre;
  // Le matin de J-2 commence sous une pluie légère. Elle cesse avec la première mission.
  const pluie=()=>recit.jour===2?1-ease((place-488)/20):0;
  const lunes={1:2,2:1,3:1,4:0};

  const clock=t=>suivi()?place??frise(recit.heure):4*period+frise(8)+(t-origin)*period/journee;
  menu.value=preset;
  menu.onchange=()=>{
    blendNow(2.8);
    preset=menu.value;place=null;origin=last;
  };
  function climate(t){
    const story=suivi(),auto=preset==='histoire'&&recit.libre;
    if(story)avanceRecit(t);
    const elapsed=clock(t),cycle=Math.floor(elapsed/period),m=stops[gala&&(auto||story)?'night':preset]??elapsed%period;
    const rise=(a,b)=>ease((m-a)/(b-a));
    const band=(a,b,c,d)=>rise(a,b)*(1-rise(c,d));
    const night=band(10,110,370,440), morning=band(390,447,465,525),day=band(461,532,552,624);
    const gold=1-rise(0,37)+band(560,621,665,690);
    const storm=preset==='storm'||(auto&&cycle%3===0);
    // The story decides its own rain. Elsewhere it belongs to the cycle.
    const drizzle=story?pluie():preset==='lightRain'?1:0,scripted=story||drizzle>0;
    const wet=scripted?.46*drizzle:band(57,83,100,124)*.85+band(308,329,353,377)*(storm?1:.59);
    const damp=scripted?Math.max(.52*drizzle,story&&recit.jour===2&&!gala?.44*(1-ease((place-505)/45)):0):preset==='dawn'?0:Math.max(wet*.77,band(58,98,118,180)*.91+band(310,351,387,475)*.96);
    const over=scripted?.64*drizzle:Math.max(wet,band(34,65,112,151)*.78+band(284,320,364,412)*.79);
    const breakLight=story?(recit.jour===2&&!gala?band(494,506,520,545):0):band(408,430,449,479);
    const thunder=storm?band(320,329,351,360):0;
    const wind=motion.matches?0:.19*over+.33*wet+.44*Math.max(0,sin(.103*t)+.18*sin(.72*t))**3;
    const sunPath=1-rise(155,350)+rise(401,653);
    const direct=(1-night)*(1-over)*Math.max(1-rise(0,40),rise(394,447));
    const strength=direct*(1-.35*morning);
    // Dans l'histoire, la lune grandit chaque soir et la troupe danse sous la pleine lune.
    const moonPhase=story?lunes[gala?4:recit.jour]??0:auto?cycle%6:0;
    const event=motion.matches||!auto?0:band(597,603,610,619)*(cycle%4===2?1:0);
    // Same continuous clock and preset transition as the rest of the light.
    const late=band(138,208,355,422);
    return {night,morning,day,gold,wet,damp,over,wind,thunder,direct,strength,sunPath,breakLight,moonPhase,late,
      phase:.28+.72*night,red:event,arc:breakLight*(story||preset==='after'||(auto&&cycle%3===0)?1:0),
      gust:motion.matches||story?0:band(38,44,45,54)+band(291,296,297,304)};
  }
  // A critically damped response separates the time needed to seek cover
  // from the duration of a preset change. Reversals preserve velocity.
  const flight={garden:[0,0],sky:[0,0],umbrella:[0,0]};
  function response(pair,target,dt,k){
    if(dt<0||dt>1||(!cache&&!from)||motion.matches){
      pair[0]=target;pair[1]=0;return target;
    }
    const gap=pair[0]-target,b=pair[1]+gap*k,f=Math.exp(-k*dt);
    pair[0]=target+(gap+b*dt)*f;
    pair[1]=(pair[1]-k*b*dt)*f;
    return pair[0];
  }
  function evening(t){
    t=motion.matches?0:t;
    if(cache&&t===last)return cache;
    const state=climate(t);
    const blend=motion.matches||t<changed?1:ease((t-changed)/fade);
    if(from&&blend<1)for(const key of Object.keys(state)){
      if(key!=='moonPhase')state[key]=from[key]+(state[key]-from[key])*blend;
    }
    const age=t%19;
    state.flash=motion.matches||soft()?0:state.thunder*ease((age-3.1)/.27)*ease((4.55-age)/1.18);
    state.bolt=state.thunder>.32&&age>4.9&&age<5.55&&!motion.matches;
    state.angle=(.5-state.sunPath)*2;
    state.wind+=state.gust*.7*blend;
    state.gardenFlight=response(flight.garden,ease(Math.max((state.wet-.04)/.21,(state.night-.56)/.38)),t-last,1.42);
    state.skyFlight=response(flight.sky,ease(Math.max((state.wet-.28)/.41,(state.night-.47)/.41)),t-last,2.1);
    state.umbrellaWet=response(flight.umbrella,state.wet,t-last,6);
    state.time=last=t;
    return cache=state;
  }
  // Integrate speed instead of multiplying the travelled distance by rain.
  // Vehicles, scooters, crossings and sounds must use the same time base.
  let previous=0,rainDelay=0,walkLead=0;
  function advance(t){
    const l=evening(t);
    const delta=t-previous;previous=t;
    if(motion.matches){rainDelay=walkLead=0;return;}
    if(delta>=0&&delta<.5){
      rainDelay+=delta*.16*l.wet;
      walkLead+=delta*.27*l.wet;
    }else if(delta!==0)rainDelay=walkLead=0;
  }
  function halo(c,x,y,rx,ry,color,a){
    if(a<.002)return;
    c.save();c.translate(x,y);c.scale(rx,ry);
    c.globalCompositeOperation='screen';c.globalAlpha*=a;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.24,color+'98');g.addColorStop(.61,color+'34');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  // A soft cone in local light coordinates. Only the finite fixture palette
  // is cached. Width, throw and tilt are transforms, even on moving lights.
  const cones=new Map();
  function shaft(c,x,y,dx,length,radius,color,power){
    if(power<.003||length<=0)return;
    let tile=cones.get(color);
    if(!tile){
      tile=canvas(96,144);
      const pen=tile.getContext('2d'),im=pen.createImageData(96,144),rgb=parseInt(color.slice(1),16);
      for(let j=0;j<144;j++){
        const v=(j+.5)/144,falloff=ease(v*27)*(1-v)**1.35;
        for(let i=0;i<96;i++){
          const u=(i-47.5)/(4.6+27*v),k=(96*j+i)*4;
          im.data[k]=rgb>>16;im.data[k+1]=rgb>>8&255;im.data[k+2]=rgb&255;
          im.data[k+3]=255*falloff*Math.exp(-1.75*u*u);
        }
      }
      pen.putImageData(im,0,0);cones.set(color,tile);
    }
    c.save();c.globalAlpha*=clamp(power)*(soft()?.52:1);
    c.globalCompositeOperation='screen';c.translate(x,y);
    c.transform(1,0,dx/length,1,0,0);c.drawImage(tile,-radius,0,2*radius,length);c.restore();
  }
  function fixture(c,x,y,foot,color,radius,power,l){
    const fog=.78+.44*l.wet+.22*l.over;
    shaft(c,x,y,0,1.14*(foot-y),radius*1.38,color,power*fog);
    halo(c,x,y,radius*.45,radius*.54,color,power*.85);
    halo(c,x,foot,radius*.89,radius*(.16+.065*l.damp),color,power*(.65+.35*l.damp));
  }
  function orb(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  const moons=[];
  function lunarDisc(phase){
    if(moons[phase])return moons[phase];
    const tile=canvas(256,256),p=tile.getContext('2d');
    const data=p.createImageData(256,256),rgb=data.data;
    const phi=[0,.91,1.51,2.1,-1.64,-.77][phase];
    // Shade a sphere under a moving key light, with low contrast lunar maria.
    const basins=[[.21,.32,.18],[.43,.25,.095],[.29,.50,.136],[.6,.38,.085],[.72,.45,.11],[.65,.58,.047],[.82,.35,.052]];
    for(let i=0;i<65536;i++){
      const u=(i%256+.5)/256,v=(Math.floor(i/256)+.5)/256,x=2*u-1,y=2*v-1;
      const r=x*x+y*y;if(r>1)continue;
      const z=Math.sqrt(1-r),sun=ease((z*cos(phi)+x*sin(phi)+.036)*13);
      let rock=0;
      const rough=sin(x*42+cos(y*52))+sin(y*65+x*33)+.45*sin(y*134-x*73);
      for(const [a,b,size] of basins)rock+=ease(1.33-((u-a)**2+(v-b)**2)/size**2+rough*.24);
      const n=rand(i)*7+rough*2+Math.min(1,rock)*31+(1-z)*17;
      rgb.set([59+(201-n)*sun,86+(169-n)*sun,115+(119-n)*sun,clamp((1-r)*70)*255],i*4);
    }
    p.putImageData(data,0,0);
    return moons[phase]=tile;
  }
  const clouds=new Map();
  function cloudArt(image,mode){
    if(clouds.has(mode))return clouds.get(mode);
    const layer=canvas(960,320),p=layer.getContext('2d');
    p.filter='grayscale(100%)';p.drawImage(image,0,0,960,320);p.filter='none';
    p.globalCompositeOperation='source-atop';
    const g=p.createLinearGradient(0,55,0,250);
    const inks=[['#c2eaffcc','#fff7dbdd'],['#384e72ed','#94b1d5cd'],['#37536be8','#627b86ef'],['#cf8e87a1','#ffd580c4']][mode];
    g.addColorStop(0,inks[0]);g.addColorStop(1,inks[1]);
    p.fillStyle=g;p.fillRect(0,0,960,320);
    clouds.set(mode,layer);return layer;
  }
  let skyTop=0;
  function sunPoint(cam,w,l,top=skyTop){
    return [w*(.17+.54*l.sunPath+.029*(.5-cam/7000)),top+105-56*sin(l.sunPath*PI)];
  }
  // « zone » : le haut et le bas du ciel visible, quand il descend plus bas que dans la grande rue (parc-rue.js).
  function sky(c,cam,w,t,l,cloud,zone){
    lampSources.clear();
    const transform=c.getTransform();
    skyTop=-transform.f/transform.d;
    const {day,night,morning,gold,over,direct,wind}=l;
    c.save();
    function wash(a,hi,mid,lo){
      if(a<.001)return;
      const g=c.createLinearGradient(0,zone?zone.haut:-153,0,zone?zone.bas:415);
      g.addColorStop(0,hi);g.addColorStop(.50,mid);g.addColorStop(1,lo);
      c.fillStyle=g;c.globalAlpha=a;c.fillRect(0,zone?zone.haut:-170,w,zone?zone.bas-zone.haut+60:640);
    }
    wash(.68*day+.42*morning,'#287dc0','#83d2f7','#fff2c277');
    wash(.35*morning,'#637eca','#ffc391','#ffd49300');
    wash(.64*gold,'#70419613','#ff8645','#ffbd5b60');
    wash(.40*gold*ease((l.sunPath-.94)/.06),'#362787','#ff7141','#ff704000');
    wash(.49*l.red,'#bd373387','#ff502b','#ffb54e33');
    wash(.98*night,'#040c29','#102e60','#665081');
    wash(.68*over,'#19324c','#496781','#51627790');
    wash(.45*over*night,'#040c26','#0a1a39','#1c295900');
    c.globalAlpha=1;
    const mx=w*(.695-.135*cam/14256),my=skyTop+64,bas=zone?zone.haut+170:0;
    if(night>.02){
      c.globalAlpha=night*(1-over)**2;
      for(let i=0;i<152;i++){
        const x=rand(i)*3600-.04*cam,y=rand(i+182)*369-164+bas;
        if((x-mx)**2+(y-my)**2<3400)continue;
        orb(c,x,y,.5+rand(i+33)*1.45,'rgba(250,248,235,'+(.61+.26*sin(t*.73+i*12))+')');
      }
      const q=((t+28)%96)/1.4;
      if(q<1&&!motion.matches){
        c.globalAlpha*=sin(q*PI);const x=w*(.17+.28*q),y=-128+154*q+bas;
        const streak=c.createLinearGradient(x-157,y-39,x,y);
        streak.addColorStop(0,'#e1faff00');streak.addColorStop(1,'#fffdec');
        c.strokeStyle=streak;c.lineWidth=2;c.beginPath();c.moveTo(x-157,y-39);c.lineTo(x,y);c.stroke();
      }
    }
    celestial(c,cam,w,l,skyTop);
    if(l.arc>.01){
      const x=w*.66,y=612+bas,r=681,g=c.createRadialGradient(x,y,r-43,x,y,r+15);
      ['#b2a1ff00','#a77bfe','#7caaff','#8ffcca','#ffe896','#ffa989','#f86a6100'].forEach((col,i)=>g.addColorStop(i/6,col));
      c.globalAlpha=l.arc*.48;c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(0,-158+bas,w,553);c.globalCompositeOperation='source-over';
    }
    if(cloud.complete&&cloud.naturalWidth){
      for(let row=0;row<2;row++){
        const size=row?1286:879;
        const drift=cam*(.081+.026*row)-t*(7+row*6);
        for(let i=Math.floor(drift/size)-1;i*size<drift+w;i++){
          const x=i*size-drift,y=-202+rand(i+row*8)*150+row*36+sin(t*.19+i)*wind*5+bas;
          const draw=(mode,a)=>{if(a>.004){c.globalAlpha=a;c.drawImage(cloudArt(cloud,mode),x,y,size*1.29,size*(.21+row*.025));}};
          draw(0,(day+morning)*.38*(1-over));draw(3,.28*gold*(1-over));
          draw(1,.22*night*(1-over));draw(2,over*(.69+.14*row)*(1-.39*night));
        }
      }
    }
    if(l.flash>0){
      c.globalAlpha=l.flash;
      halo(c,w*.71,12,w*.48,510,'#c7e9ff',.69);
      c.strokeStyle='#e6feff99';c.lineWidth=2;c.beginPath();let x=w*.71;c.moveTo(x,-160);
      for(let i=0;i<20;i++){x+=rand(i+Math.floor(t/19)*33)*65-36;c.lineTo(x,-145+i*20);}
      c.stroke();
    }
    c.restore();
  }
  const lunarPower=[1,.81,.56,.27,.54,.83];
  function celestial(c,cam,w,l,top){
    const {night,over,direct,gold,morning}=l;
    c.save();
    if(night>.002){
      const x=w*(.695-.135*cam/14256),y=top+64,r=33;
      c.globalAlpha=night*(1-over)**1.5;
      const flux=lunarPower[l.moonPhase]*(soft()?.56:1);
      halo(c,x,y,254,217,'#509dff',.31*flux);
      halo(c,x,y,112,112,'#acdfff',.51*flux);
      halo(c,x,y,60,60,'#d9faff',.52*flux);
      c.drawImage(lunarDisc(l.moonPhase),x-r,y-r,r*2,r*2);
    }
    if(direct>.002){
      const [x,y]=sunPoint(cam,w,l,top),r=26+7*gold+3*morning;
      c.globalAlpha=direct*(1-over*.65);
      halo(c,x,y,513,380,'#ffb95d',.32+.16*gold);
      halo(c,x,y,184,158,'#ffe29e',.76);
      halo(c,x,y,64,64,'#fff6dc',.83);
      const g=c.createLinearGradient(0,y-r,0,y+r);
      g.addColorStop(0,'#fffffa');g.addColorStop(1,gold>.2?'#ffde8e':'#fffee0');
      orb(c,x,y,r,g);
    }
    c.restore();
  }

  // Sample the painted lights before shading the street. A high threshold
  // keeps brick and foliage out of the glow. Use the same scale on both axes.
  const bulbs=canvas(1,1),bloom=bulbs.getContext('2d');
  const spill=canvas(1,1),diffuse=spill.getContext('2d');
  const topLight=135,bandHeight=738;
  function collectLights(c,cam,w,foliage){
    const scale=Math.min(.46,c.canvas.width/w);
    const bw=Math.ceil(w*scale),bh=Math.ceil(bandHeight*scale);
    if(bulbs.width!==bw||bulbs.height!==bh){
      bulbs.width=bw;bulbs.height=bh;
      spill.width=Math.ceil(bw/3);spill.height=Math.ceil(bh/3);
    }
    const {d:px,f:offsetY}=c.getTransform();
    bloom.clearRect(0,0,bw,bh);
    bloom.filter='saturate(.84) brightness(.78) contrast(285%)';
    bloom.drawImage(c.canvas,0,topLight*px+offsetY,c.canvas.width,bandHeight*px,0,0,bw,bh);
    bloom.filter='none';
    bloom.globalCompositeOperation='destination-in';
    const fade=bloom.createLinearGradient(0,0,0,bh);
    fade.addColorStop(0,'#0000');fade.addColorStop(.20,'#000');fade.addColorStop(.94,'#000');fade.addColorStop(1,'#0000');
    bloom.fillStyle=fade;bloom.fillRect(0,0,bw,bh);
    // Keep the highlights of reflected light on petals below those of
    // real emitters. Reuse the crown silhouettes placed in this frame.
    // Respect the actual draw order: remove any shopfront hiding leaves
    // before applying the foliage mask, then reuse the buffer for diffusion.
    // The ground never emits light at all: it is removed first, completely.
    for(const [sol,part] of [[true,1],[false,.72]]){
      diffuse.clearRect(0,0,spill.width,spill.height);
      diffuse.save();
      diffuse.scale(spill.width/w,spill.height/bandHeight);diffuse.translate(-cam,-topLight);
      for(const item of foliage||[]){
        if(item.mode!=='destination-out'&&!!item.sol!==sol)continue;
        diffuse.globalCompositeOperation=item.mode;diffuse.drawImage(...item.args);
      }
      diffuse.restore();
      bloom.globalCompositeOperation='destination-out';bloom.globalAlpha=part;
      bloom.drawImage(spill,0,0,bw,bh);
    }
    bloom.globalAlpha=1;bloom.globalCompositeOperation='source-over';
    diffuse.clearRect(0,0,spill.width,spill.height);
    diffuse.filter='blur(3px)';
    diffuse.drawImage(bulbs,0,0,spill.width,spill.height);
    diffuse.filter='none';
  }
  function nightLights(c,cam,w,l,power){
    c.save();c.globalCompositeOperation='screen';
    c.globalAlpha=power*.81;
    c.drawImage(bulbs,cam,topLight,w,bandHeight);
    c.globalAlpha=power*(soft()?.14:.35);
    c.drawImage(spill,cam,topLight,w,bandHeight);
    c.globalAlpha=power*(soft()?.45:1);
    for(const a of lampSources){
      if(a<cam-280||a>cam+w+280)continue;
      fixture(c,a,416,888,'#ffbd73',206,.32,l);
      halo(c,a,416,76,88,'#ffac54',.36);
      halo(c,a,416,31,42,'#ffe2a9',.79);
      halo(c,a,954,234,89,'#ff9947',.105*(1-l.damp));
    }
    for(const sign of Object.values(window.KoreaSigns.byId)){
      const [u,v,b,h]=sign.rect,x=(sign.panel+u+b/2)*3240;
      if(x<cam-500||x>cam+w+500)continue;
      const strength=sign.id==='kverse'?.57:sign.id==='cafe'?.7:1;
      halo(c,x,721,b*1150,115,sign.panel===2?sign.color:'#ff9442',.095*strength);
      halo(c,x,(v+h/2)*1080,b*1180,61,sign.color,.13*strength);
      halo(c,x,866,b*1330,49,sign.color,.22*strength);
      halo(c,x,834,b*920,16,sign.color,.18*strength);
    }
    if(cam+w>9810&&cam<10850){
      halo(c,10318,505,333,70,'#20d6fc',.56);
      halo(c,10316,739,128,165,'#ff9b37',.55);
      halo(c,10316,881,180,69,'#ff903c',.48);
      for(const side of [-1,1]){
        halo(c,10316+side*274,688,46,217,'#00e9ff',.42);
        halo(c,10316+side*274,889,124,41,'#12f9ff',.6);
      }
    }
    c.restore();
  }
  const lampSources=new Set();
  function streetLamp(x,l){
    lampSources.add(x);
    window.HongdaeDistrict.registerLight(x,'#ffb964',.132*l.night+.032*l.over,280);
  }
  function neonRoad(c,cam,w,l){
    if(l.damp<.013)return;
    c.save();c.globalCompositeOperation='screen';
    function streak(x,col,b,level){
      if(x<cam-b||x>cam+w+b)return;
      c.globalAlpha=1;
      const power=level*l.damp*(soft()?.42:1)*(.35+.65*l.night);
      halo(c,x,1050,b,150,col,power*.46);
      c.fillStyle=col;
      for(let j=0;j<68;j++){
        const depth=rand(x+j*35),y=975+depth*234;
        const center=x+(rand(j*17+x)-.5)*b*(depth+.48)+l.wet*5*sin(j+l.time*3);
        c.globalAlpha=power*(.18+.57*rand(j+x*8))*(1-.64*depth);
        c.fillRect(center-b*.16,y,b*(.07+.36*rand(x+j)),.9+rand(x+j+7)*2.5);
      }
    }
    for(const sign of Object.values(window.KoreaSigns.byId)){
      const x=Math.round((sign.panel+sign.rect[0]+sign.rect[2]*.5)*3240);
      streak(x,sign.color,126,sign.id==='kverse'?.34:.46);
      if(sign.panel!==2)streak(x-114,'#ff9947',66,.34);
    }
    for(const x of lampSources)streak(x,'#ffbe74',68,.57);
    streak(10316,'#ff9132',113,.89);
    streak(10044,'#08ebff',59,.83);streak(10587,'#0beeff',68,.82);
    const stop=window.HongdaeBus?.stops.street;
    if(stop)streak(stop.x,'#83deff',47,.32);streak(11970,'#ffc264',125,.6);
    c.restore();
  }
  function streetLight(c,cam,w,l,foliage){
    const power=clamp(l.night+l.over*.16)*(soft()?.82:1);
    if(power>.013)collectLights(c,cam,w,foliage);
    const dark=l.night*.5+l.over*.085;
    c.save();
    if(dark>.001){
      c.globalCompositeOperation='multiply';
      const g=c.createLinearGradient(0,-150,0,layout.bottom);
      g.addColorStop(0,'#10275300');g.addColorStop(.15,'#11214a00');
      g.addColorStop(.29,'#142d68');g.addColorStop(.54,'#252864');
      g.addColorStop(.74,'#293359');g.addColorStop(1,'#121838');
      c.globalAlpha=dark;c.fillStyle=g;c.fillRect(cam,-152,w,layout.span);
    }
    if(l.direct>.01){
      c.globalAlpha=l.direct;
      const [x,y]=sunPoint(cam,w,l);
      halo(c,cam+x,y,430,333,l.day>.5?'#fff5ce':'#ffb04e',soft()?.025:.066);
      c.globalCompositeOperation='soft-light';c.fillStyle=l.day>.5&&l.gold<.5?'#fff2dc':'#ffb765';
      c.globalAlpha=l.direct*(.16+.3*l.gold);c.fillRect(cam,80,w,layout.bottom);
    }
    if(l.damp>.01){
      c.globalCompositeOperation='multiply';c.globalAlpha=.52*l.damp;
      // The wet paving is darkened when the floor itself is painted, as one surface.
      c.fillStyle='#182a4a';c.fillRect(cam,layout.kerb,w,layout.bottom-layout.kerb);
    }
    c.restore();
    if(power>.013)nightLights(c,cam,w,l,power);
  }
  // Static art keeps its original alpha. Cache a low-resolution cutout once,
  // then reuse it for projected shadows and the fine light along rooflines.
  const silhouettes=new Map();
  function mask(id,image,crop){
    if(silhouettes.has(id))return silhouettes.get(id);
    const [x,y,w,h]=crop,scale=Math.min(1,1080/w,450/h);
    const ink=canvas(Math.ceil(w*scale),Math.ceil(h*scale)),p=ink.getContext('2d');
    p.drawImage(image,x,y,w,h,0,0,ink.width,ink.height);
    p.globalCompositeOperation='source-in';p.fillStyle='#132444';p.fillRect(0,0,ink.width,ink.height);
    const edge=canvas(ink.width,ink.height),q=edge.getContext('2d');
    q.drawImage(ink,0,0);q.globalCompositeOperation='destination-out';q.drawImage(ink,0,1.9);
    q.globalCompositeOperation='source-in';q.fillStyle='#abdafe';q.fillRect(0,0,ink.width,ink.height);
    const result={ink,edge};silhouettes.set(id,result);return result;
  }
  function roof(c,id,image,x,y,w,h,l){
    const amount=l.night*(1-l.over)*.71;
    if(amount<.03||soft())return;
    const {edge}=mask(id,image,[0,0,image.naturalWidth||image.width,image.naturalHeight||image.height]);
    c.save();c.globalAlpha=amount;c.globalCompositeOperation='screen';c.drawImage(edge,x,y,w,h);c.restore();
  }
  // A positive horizontal projection casts towards the right. All projections
  // are in street space, before mirroring a left-facing sprite.
  function lighting(l,x,local){
    const sun=l.strength*(1-.72*l.over);
    const moon=.26*l.night*(1-l.over)**1.5*lunarPower[l.moonPhase];
    const artificial=Number.isFinite(local?.origin)?clamp(local.alpha*4.8)*(.12+.88*Math.max(l.over,l.night)):0;
    const total=Math.max(.00001,sun+moon+artificial);
    const lampDir=artificial?Math.tanh((x-local.origin)/118)*.72:0;
    const direction=(sun*l.angle+moon*(-.39)+artificial*lampDir)/total;
    const elevation=(sun*(.078+.123*Math.abs(l.angle))+moon*.145+artificial*.139*(local?.depth??1))/total;
    // Mix rim colours continuously when a streetlight overtakes moonlight.
    const lamp=artificial?parseInt(local.color.slice(1),16):0;
    const channel=(shift,sky,warm,neutral)=>{
      const daylight=warm+(neutral-warm)*l.day;
      const value=(sun*daylight+moon*sky+artificial*((lamp>>shift)&255))/total;
      return Math.round(value).toString(16).padStart(2,'0');
    };
    const color='#'+channel(16,195,255,255)+channel(8,234,196,242)+channel(0,255,119,206);
    return {direction,elevation,color,amount:clamp(total)};
  }
  function project(c,x,y,beam){
    c.translate(x,y);
    c.transform(1,0,-beam.direction*.57,-beam.elevation,0,0);
    c.globalAlpha*=beam.amount*(.19+.11*Math.abs(beam.direction));
  }
  // Composite articulated animals, couriers and riders as one opaque pose.
  // Local coordinates can be in the residential artwork or the road atlas.
  // Only worldX is sampled against the street's light registry.
  const poseTiles=new Map(),poses=new Map();
  // Sur téléphone, quelqu'un qui reste à sa place garde son dessin, ombre et lumière comprises, un dixième de seconde.
  // On le reconnaît à sa place : elle n'a pas changé depuis trois images.
  function litPose(c,x,y,w,h,paint,worldX=x,road=false,cast=1){
    const Q=window.KoreaCalques;if(!Q?.actif||c.canvas.id!=='game'||worldX<0||soft()){poseEclairee(c,x,y,w,h,paint,worldX,road,cast);return;}
    // Un moineau est trop petit pour que sa lumière se voie.
    if(w<60){c.save();paint(c);c.restore();return;}
    const m=c.getTransform(),nom=[w,h,x,y,worldX].map(v=>Math.round(v)).join(),t=cache?.time||0;let q=poses.get(nom);poses.delete(nom);
    if(!q||Q.tour-q.vu>1){if(!q&&poses.size>=14){const [n,o]=poses.entries().next().value;poses.delete(n);q=o;}q={c:q?.c,n:0};}
    q.vu=Q.tour;q.n++;poses.set(nom,q);if(q.n<4||Math.abs(m.b)>.001){poseEclairee(c,x,y,w,h,paint,worldX,road,cast);return;}
    const S=Math.abs(m.a),g=w/2+h*.62,haut=h*1.04,bas=h*.06+2,W=Math.ceil(2*g*S),H=Math.ceil((haut+bas)*S);
    if(!q.fait||t<q.t||q.S!==S||t-q.t>.1*Q.lenteur&&Q.accorde(t-q.t>.6)){
      q.c??=canvas(W,H).getContext('2d');const p=q.c;if(p.canvas.width!==W||p.canvas.height!==H){p.canvas.width=W;p.canvas.height=H;}else{p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,W,H);}
      p.imageSmoothingQuality=c.imageSmoothingQuality;p.setTransform(S,0,0,S,(g-x)*S,(haut-y)*S);poseEclairee(p,x,y,w,h,paint,worldX,road,cast);Object.assign(q,{fait:true,t,S});
    }
    c.drawImage(q.c.canvas,0,0,W,H,x-g,y-haut,W/S,H/S);
  }
  function poseEclairee(c,x,y,w,h,paint,worldX=x,road=false,cast=1){
    const l=cache;
    if(!l){paint(c);return;}
    const field=window.HongdaeDistrict?.illumination(worldX,road);
    const beam=lighting(l,worldX,field);
    const size=w<=114&&h<=104?256:w<=232&&h<=210?512:768;
    if(!poseTiles.has(size))poseTiles.set(size,canvas(size,size).getContext('2d'));
    const q=poseTiles.get(size),scale=Math.min(2,size/w,size/h);q.imageSmoothingQuality='medium';
    const W=Math.ceil(w*scale),H=Math.ceil(h*scale),left=x-w/2,top=y-h;
    q.clearRect(0,0,W,H);q.save();q.scale(scale,scale);q.translate(-left,-top);
    paint(q);q.restore();
    if(beam.amount*cast>.005){
      const U=Math.min(W,316),V=Math.min(H,350);
      p.save();p.globalCompositeOperation='source-over';p.clearRect(0,0,U,V);
      p.drawImage(q.canvas,0,0,W,H,0,0,U,V);
      p.globalCompositeOperation='source-in';p.fillStyle='#192138';p.fillRect(0,0,U,V);p.restore();
      c.save();project(c,x,y,beam);c.globalAlpha*=cast*.75;
      c.drawImage(cut,0,0,U,V,-w/2,-h,w,h);c.restore();
    }
    q.save();q.globalCompositeOperation='source-atop';
    if(l.night+l.over>.01){
      q.globalAlpha=.095*l.night+.047*l.over;q.fillStyle='#192547';q.fillRect(0,0,W,H);
    }
    if(field){
      const k=Math.tanh((field.origin-worldX)/100);
      const tint=q.createLinearGradient(0,H*.38,W,H*.38);
      for(const s of [-1,0,1])tint.addColorStop(.5+.5*s,field.color+Math.round(155+90*k*s).toString(16));
      q.fillStyle=tint;q.globalAlpha=field.alpha*1.95;q.fillRect(0,0,W,H);
    }
    q.restore();c.drawImage(q.canvas,0,0,W,H,left,top,w,h);
  }
  // Sample the length of the body instead of making the whole vehicle
  // flash when its midpoint crosses a lamp. Arguments follow sprite order.
  function sheen(c,start,end,left,top,w,h){
    const district=window.HongdaeDistrict;
    if(!district?.illumination)return;
    const stops=Math.max(4,Math.ceil(Math.abs(end-start)/55));
    const bands=c.createLinearGradient(left,0,left+w,0);
    let visible=false;
    for(let i=0;i<=stops;i++){
      const u=i/stops,a=district.illumination(start+(end-start)*u,true);
      if(a)visible=true;
      bands.addColorStop(u,a?a.color+Math.round(a.alpha*255*1.45).toString(16).padStart(2,'0'):'#ffedcf00');
    }
    if(!visible)return;
    c.save();c.fillStyle=bands;
    c.fillRect(left,top,w,h*.82);
    c.globalAlpha*=.58;c.fillRect(left,top+h*.18,w,h*.028);c.restore();
  }
  let bodyTile;
  function carPaint(c,image,box,x,dir,width,top){
    const [sx,sy,sw,sh]=box;
    const W=Math.ceil(Math.min(sw,width*1.35)),H=Math.ceil(W*sh/sw);
    bodyTile??=canvas(1024,512).getContext('2d');
    const q=bodyTile;
    if(W>q.canvas.width||H>q.canvas.height){q.canvas.width=W;q.canvas.height=H;}
    q.imageSmoothingQuality='medium';q.clearRect(0,0,W,H);q.drawImage(image,...box,0,0,W,H);
    q.save();q.globalCompositeOperation='source-atop';
    sheen(q,x-dir*width/2,x+dir*width/2,0,0,W,H);q.restore();
    c.drawImage(q.canvas,0,0,W,H,sx,top,sw,sh);
  }
  function groundShadow(c,id,image,crop,x,foot,w,h,pivot,l,dir=1){
    const beam=lighting(l,x,window.HongdaeDistrict?.illumination(x,foot>945,foot>945?w*.35:0));
    if(beam.amount<.02)return;
    const {ink}=mask(id,image,crop);
    c.save();project(c,x,foot,beam);c.scale(dir,1);
    c.drawImage(ink,-w*pivot,-h,w,h);c.restore();
  }
  function sunbeams(c,cam,w,l){
    if(soft()||l.strength<.03)return;
    const [sx]=sunPoint(cam,w,l);
    c.save();c.globalCompositeOperation='screen';
    for(const x of [795,2115,3230,4660,6400,7770,9760,11060,12740,13641]){
      if(x<cam-560||x>cam+w+560)continue;
      c.save();c.translate(x,0);
      const skew=.46*l.angle;
      c.transform(1,0,skew,1,0,0);
      // Narrow shafts are broken up by the boughs and the spaces between roofs.
      const power=l.strength*(.25+.75*clamp(1-Math.abs(x-cam-sx)/1200));
      // Sur téléphone, moins de poussières dans la lumière : on ne les y verrait pas.
      const tel=!!window.KoreaCalques?.actif;
      for(let j=0;j<3;j++){
        const dx=rand(x+j)*275-138,r=108+rand(x+j*5)*152;
        shaft(c,dx,skyTop-131,0,1210,r,'#ffe4a9',power*(.093+.084*l.gold+.03*l.morning));
      }
      for(let j=0;j<(tel?9:31);j++){
        const id=x+j,xx=rand(id)*420-210+24*sin(id+l.time*.77),y=(rand(id+40)*890+l.time*(7+rand(id+12)*12))%890;
        c.globalAlpha=power*(.25+.24*sin(j+l.time*1.6))*sin(PI*y/890);
        orb(c,xx,y,.8+rand(id+9)*2.1,'#fff2bb');
      }
      c.restore();
    }
    c.restore();
  }
  // An alpha silhouette is projected around the planted foot. For rim light,
  // subtract a shifted copy from the original to isolate the illuminated edge.
  const cut=canvas(320,352),p=cut.getContext('2d');
  // Même lissage que la rue (resize, dans game.js). Un dessin demandé avec deux lissages différents dans la même image
  // est décodé à nouveau à chaque fois par le navigateur : 90 ms par personnage, et le jeu tombe à 4 images par seconde.
  p.imageSmoothingQuality='medium';
  // simple : sur téléphone, un passant garde son ombre, sans le fin liseré de lumière que l'on ne verrait pas.
  // glow: 0 for everyone, up to 1 for Hana at night. A second, softer edge then closes her outline.
  function silhouette(c,src,crop,x,foot,w,h,pivot,dir,tilt,lift,l,onGround=true,local=null,glow=0,simple=false,encre=null){
    if(!l||h<24||h>410||foot>1230||foot<540)return;
    const beam=lighting(l,x,local),a=beam.amount;
    if(a<.03)return;
    const W=Math.min(319,Math.ceil(w)),H=Math.min(351,Math.ceil(h)),d=beam.direction;
    // encre : sa silhouette est déjà prête (street-life.js). Elle se pose au sol sans passer par une autre feuille.
    if(simple&&!(onGround&&foot>815))return;
    const noir=encre?[encre.toile,...encre.boite]:[cut,0,0,W,H];
    if(!encre){p.globalCompositeOperation='source-over';p.clearRect(0,0,320,352);
    p.drawImage(src,...crop,0,0,W,H);
    p.globalCompositeOperation='source-in';p.fillStyle='#152038';p.fillRect(0,0,W,H);}
    if(onGround&&foot>815){
      c.save();
      if(foot<layout.kerb&&beam.elevation>0)
        beam.elevation=Math.min(beam.elevation,Math.max(4,layout.kerb-foot)/(h+lift));
      project(c,x,foot,beam);c.globalAlpha*=ease((foot-815)/42);
      c.scale(dir,1);c.rotate(tilt);
      // A widening penumbra retains the exact ankle contact.
      const shade=c.globalAlpha;
      if(!simple)for(const sign of [-1,1]){
        c.save();c.globalAlpha=shade*.25;c.transform(1,0,sign*.044,1,0,0);
        c.drawImage(...noir,-pivot,-h-lift,w,h);c.restore();
      }
      c.globalAlpha=shade*(simple?.8:.55);
      c.drawImage(...noir,-pivot,-h-lift,w,h);c.restore();
    }
    if(soft()||simple)return;
    if(encre){p.globalCompositeOperation='source-over';p.clearRect(0,0,320,352);p.drawImage(src,...crop,0,0,W,H);}
    p.globalCompositeOperation='destination-out';
    p.drawImage(src,...crop,d*dir*2.7,2.1,W,H);
    p.globalCompositeOperation='source-in';
    p.fillStyle=beam.color;p.fillRect(0,0,W,H);
    return ()=>{
    c.save();c.translate(x,foot);c.scale(dir,1);c.rotate(tilt);c.globalCompositeOperation='screen';
    const alpha=c.globalAlpha;
    c.globalAlpha=alpha*Math.min(1,(h<100?.30:.49)*a+.2*glow);c.drawImage(cut,0,0,W,H,-pivot,-h-lift,w,h);
    if(glow>.01&&!encre){
      p.globalCompositeOperation='source-over';p.clearRect(0,0,320,352);p.drawImage(src,...crop,0,0,W,H);
      p.globalCompositeOperation='destination-out';p.drawImage(src,...crop,-d*dir*2,1.6,W,H);
      p.globalCompositeOperation='source-in';p.fillStyle='#c4b4ff';p.fillRect(0,0,W,H);
      c.globalAlpha=alpha*.3*glow;c.drawImage(cut,0,0,W,H,-pivot,-h-lift,w,h);
    }
    c.restore();
    };
  }
  function windowRain(c,w,h,t,l,seed,strength=1){
    const wet=l.wet;
    if(wet<.01)return;
    c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
    for(let i=0;i<w*.169;i++){
      const n=i+seed,a=rand(n)*w,b=(rand(n+107)*h+t*(1+i%6)*(i%9?1:6))%h;
      const len=i%9===0?18+rand(n+19)*29:2;
      c.globalAlpha=strength*wet*(.21+rand(n+5)*.49);
      c.fillStyle='#d5f3fd';c.fillRect(a,b-len,1.3,len);
      if(i%9===0){
        c.beginPath();c.ellipse(a+.5,b,2,3.8,0,0,tau);c.fill();
        c.fillStyle='#233449';c.fillRect(a-1,b,1.5,2);
      }
    }
    c.restore();
  }
  function pool(x){
    const i=Math.round((x-100)/555);
    return {x:100+i*555+(rand(i)*2-1)*110,y:902+rand(i+43)*27};
  }
  function puddles(c,cam,w,l,buffer,start){
    if(l.damp<.018)return;
    c.save();
    for(let i=Math.floor(cam/279)-1;i<=(cam+w)/279+1;i++){
      const sidewalk=i%2===0;
      const spot=pool(100+i/2*555);
      const x=sidewalk?spot.x:i*279+rand(i+6)*155;
      const y=sidewalk?spot.y:1007+rand(i+52)*161;
      const r=(sidewalk?99:189)*(.52+.65*rand(i+2))*Math.sqrt(l.damp);
      const h=r*(sidewalk?.108:.134);
      c.save();c.beginPath();
      for(let k=0;k<55;k++){
        const q=k/55*tau;
        const edge=1+.09*sin(5*q+3*i)+.14*sin(q*9+i)+.089*sin(17*q);
        c.lineTo(x+cos(q)*r*edge,y+sin(q)*h*edge);
      }
      c.closePath();c.strokeStyle='#c2dfeb';c.globalAlpha=.22*l.damp;c.lineWidth=1.5;c.stroke();
      c.clip();c.globalAlpha=.57*l.damp;c.fillStyle='#18334e';c.fillRect(x-2*r,y-h*2,4*r,4*h);
      const sx=(x-cam-r*1.4)/w*buffer.width;
      const sy=buffer.height*(1-(y-start)/(layout.bottom-start));
      for(let j=-9;j<=9;j++){
        c.globalAlpha=l.damp*(.33+.17*rand(i+j));
        c.drawImage(buffer,sx,sy-j*h*.1,buffer.width*r*2.8/w,3,x-r*1.4+sin(l.time*3+j)*l.wet*5,y+j*h/6,2.8*r,h/6+.9);
      }
      c.restore();
    }
    c.restore();
  }

  // Pose coordinates use a 400-unit body, from the crown to the sole,
  // with x=0 on the sprite pivot and the character facing right. Remove
  // the exposed part of the far arm before bending it up to the grip.
  const sleeveColors={
    hana:['#59404a','#32252f','#1a141e'],
    lilac:['#b68ca7','#775470','#443348'],rose:['#da8185','#ac5261','#673442'],
    denim:['#565976','#373850','#222238'],olive:['#706653','#484437','#25232a'],
    tan:['#be885c','#925a39','#583724'],coal:['#454043','#272429','#16151d'],
    coat:['#433938','#302a30','#1f1b22'],sage:['#777245','#555332','#302d23'],
    ...window.KoreaNoctambules?.manches
  };
  // In the running drawings the torso leans forward and the far hand
  // is already raised. Follow the jacket down to just above the knee.
  const runnerCut={
    coat:[64,96,55,123,46,149,43,173,140,183,148,92],
    tan:[68,79,61,103,49,131,37,158,35,172,140,174,144,76],
    sage:[68,95,58,118,55,138,46,165,137,170,145,86],
    coal:[65,90,56,124,39,146,34,168,59,186,148,192,146,89]
  };
  const raised={
    move_coat:{0:[31,122,27,135,28,169,36,195,41,213,101,214,105,117],4:[32,146,34,170,39,204,80,219,83,145],7:[39,148,42,188,71,190,74,148]},
    sage:{1:[31,116,30,165,39,204,82,209,90,120]},
    tan:{1:[38,133,37,177,40,220,82,220,87,135],4:[34,152,34,182,32,214,78,214,78,152]},
    waiting:{4:[26,163,24,189,25,237,58,239,58,161]},
    lilac:{0:[31,110,24,142,26,166,36,184,115,187,115,109],1:[25,118,27,149,43,201,87,206,93,119],3:[-12,112,-23,136,-32,185,-47,210,-97,213,-92,109]},
    rose:{0:[24,112,17,139,23,176,101,199,109,113],1:[24,142,22,171,31,217,93,216,80,132],2:[22,153,22,177,30,219,92,217,82,145],3:[-58,99,-47,118,-39,139,-27,155,-35,178,-43,185,-53,222,-99,222,-110,115]},
    denim:{0:[26,103,30,158,29,180,110,205,112,102],1:[26,120,25,170,27,225,95,229,95,119],3:[-28,118,-39,154,-35,182,-48,224,-99,228,-94,117]},
    olive:{0:[29,100,30,152,29,169,96,201,107,95],1:[30,120,32,158,35,206,97,212,104,121],3:[34,112,37,158,34,168,104,212,105,110]},
    move_coal:{0:[29,136,28,180,32,210,89,220,97,132],1:[28,141,25,179,33,230,85,232,91,140],2:[37,166,35,194,41,217,65,215,66,169],4:[34,157,34,184,43,222,66,225,74,159],
      5:[-26,75,-23,109,-28,166,-41,201,-56,224,-96,227,-91,75],6:[-31,72,-27,110,-32,161,-40,199,-57,219,-95,223,-94,77],11:[-29,71,-26,107,-28,165,-40,202,-59,219,-93,225,-92,71]},
    move_sage:{0:[42,118,39,150,44,216,118,224,116,117],1:[36,131,32,169,32,198,38,227,88,228,93,132],2:[31,146,32,183,39,213,62,204,62,148],4:[33,133,30,162,38,199,57,237,91,235,98,133],9:[31,142,31,185,40,209,59,236,74,236,65,145],11:[37,119,35,165,42,207,55,237,111,236,114,117]}
  };
  const canopyArt=new Map();
  function canopy(color){
    if(canopyArt.has(color))return canopyArt.get(color);
    const art=canvas(340,132),c=art.getContext('2d');
    c.translate(170,14);c.lineJoin='round';
    const [rim,body,shadow]=[
      ['#96d4ca','#236667','#163845'],['#ffdd9e','#b16b43','#663634'],
      ['#f4b69c','#a6414a','#592238'],['#b4d7ed','#49658a','#253453']
    ][color];
    c.strokeStyle='#262231';c.lineWidth=4;c.beginPath();c.moveTo(0,-8);c.lineTo(0,15);c.stroke();
    c.fillStyle=shadow;c.beginPath();c.ellipse(0,87,151,11,0,0,tau);c.fill();
    for(let i=0;i<8;i++){
      const left=-151*cos(i*PI/8),right=-151*cos((i+1)*PI/8);
      const arc=(a)=>91-5*(a/151)**2;
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(left*.54,1,left*.88,33,left,arc(left));
      c.quadraticCurveTo((left+right)/2,arc(right)-11,right,arc(right));
      c.bezierCurveTo(right*.88,33,right*.54,1,0,0);
      const g=c.createLinearGradient(0,0,(left+right)*.095,94);
      g.addColorStop(0,rim);g.addColorStop(.31,body);g.addColorStop(.87,shadow);g.addColorStop(1,body);
      c.fillStyle=g;c.fill();
      if(i%2){c.fillStyle='#ffecc417';c.fill();}
      c.strokeStyle='#171d2d88';c.lineWidth=1.3;c.stroke();
      c.strokeStyle=rim;c.lineWidth=.85;c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(left*.54,1,left*.88,33,left,arc(left));c.stroke();
      orb(c,left,arc(left),1.7,'#322b36');
    }
    for(let k=0;k<57;k++){
      const x=rand(k+2)*278-139,y=12+64*rand(k+28);
      if(y>6+x*x*.0034)orb(c,x,y,rand(k+18)+.45,'#e1faff75');
    }
    canopyArt.set(color,art);return art;
  }
  const runGrip={coat:100,tan:108,sage:103,coal:108};
  function wardrobeInk(hex,tone,skin=false){
    if(!tone)return hex;
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const mid=.28*rgb[0]+.59*rgb[1]+.13*rgb[2];
    return 'rgb('+rgb.map((v,i)=>Math.round(skin?v*tone[i]:v*.36+(mid+11)*tone[i]*.64)).join(',')+')';
  }
  function grip(c,arm,id,open,l,face,rain){
    // Draw the sleeve behind the torso. Thumb and curled fingers occlude
    // the same handle that carries the ferrule and all eight fabric panels.
    const [lit,mid,shade]=rain.dye?sleeveColors[arm].map(hex=>wardrobeInk(hex,rain.dye)):sleeveColors[arm];
    const bare=arm==='rose'||!!sleeveColors[arm].nu,skin=hex=>wardrobeInk(hex,rain.skin||sleeveColors[arm].peau,true);
    let x=arm==='tan'?68:arm==='sage'?73:arm==='rose'?62:65;
    let y=arm==='tan'?127:arm==='sage'?137:131;
    let angle=-.119+.028*face*l.wind+.012*sin(l.time*2.35+id);
    if(rain.player){
      // The wrist absorbs part of each footfall. Rotate the shaft in the
      // palm, letting it follow speed, wind and takeoff with a slight lag.
      const {step,run,speed,vertical}=rain;
      if(arm==='hana'){
        x=68+Math.sin(rain.lean)*134+(rain.shift||0)*.72;
        y=131+(rain.hip-191)*.72;
      }else if(run){x=runGrip[arm];y=132;}
      if(rain.moving){
        x+=(run?3.1:1.55)*sin(step-.4);
        y+=(arm==='hana'?0:(run?7:2)*sin(step-.22)**2)+(run?2:1)*sin(step);
      }
      y+=vertical*3;
      angle=-.108+.031*speed+.024*face*l.wind+.009*sin(l.time*2.1)
        +speed*.024*sin(step-.75)+.018*vertical;
      angle=Math.max(-.155,Math.min(.018,angle));
    }
    const reach=rain.run?92:66;
    c.save();c.globalCompositeOperation='destination-over';
    c.translate(x,y);
    const fabric=c.createLinearGradient(-24,0,-13,25);
    fabric.addColorStop(0,bare?'#e1a47d':lit);fabric.addColorStop(.46,bare?'#bf8063':mid);fabric.addColorStop(1,bare?'#935442':shade);
    if(rain.player){
      // In destination-over mode the seam has to precede the fabric.
      c.lineWidth=1.6;c.strokeStyle=lit;
      c.beginPath();c.moveTo(-44,5);c.quadraticCurveTo(-31,5,-18,-2);c.stroke();
      c.lineWidth=1;c.strokeStyle=shade;
      for(const d of [23,31,42]){
        c.beginPath();c.moveTo(-d,3);c.quadraticCurveTo(-d+1,11,-d+8,15);c.stroke();
      }
    }
    c.lineJoin='round';c.lineWidth=1.4;c.strokeStyle=shade;c.fillStyle=fabric;
    c.beginPath();c.moveTo(-reach,2);c.quadraticCurveTo(-40,9,-12,-6);
    c.lineTo(-5,9);c.quadraticCurveTo(-32,35,1-reach,30);c.closePath();c.fill();c.stroke();
    c.restore();
    c.save();c.translate(x,y);
    if(!bare){
      c.strokeStyle=shade;c.lineWidth=2;
      for(const d of [0,5]){
        c.beginPath();c.moveTo(-16-d,-3+d*.42);c.quadraticCurveTo(-16-d,6,-9-d,12+d*.53);c.stroke();
      }
    }
    // Palm, handle, knuckles. Only the shaft rotates in the grip.
    c.fillStyle=skin('#c78360');c.strokeStyle=skin('#683b34');c.lineWidth=1.25;
    c.beginPath();c.moveTo(-13,-3);c.quadraticCurveTo(-7,-14,0,-12);
    c.lineTo(7,6);c.lineTo(-9,9);c.closePath();c.fill();c.stroke();
    c.save();c.rotate(angle);
    c.lineCap='round';c.strokeStyle='#1f2230';c.lineWidth=4.5;
    c.beginPath();c.moveTo(0,-247);c.lineTo(0,0);c.stroke();
    c.strokeStyle='#e7e1d4';c.lineWidth=1.35;c.beginPath();c.moveTo(1,-246);c.lineTo(1,-9);c.stroke();
    c.strokeStyle='#1f1d28';c.lineWidth=7;
    c.beginPath();c.moveTo(0,-13);c.lineTo(0,18);c.bezierCurveTo(0,31,16,30,16,17);c.stroke();
    c.strokeStyle='#bf8c60';c.lineWidth=1.9;c.beginPath();c.moveTo(-1,11);c.lineTo(-1,18);c.quadraticCurveTo(0,29,10,26);c.stroke();
    c.translate(0,-247);c.scale(.075+.925*open,1.43-.43*open);
    c.drawImage(canopy(id%4),-170,-14);c.restore();
    c.lineWidth=1.05;c.lineJoin='round';
    for(let j=0;j<4;j++){
      c.fillStyle=skin(['#efbc91','#d99c76','#ce8862','#b37559'][j]);
      c.beginPath();c.roundRect(-3,-10+4*j,12-.9*j,5,2.4);c.fill();c.stroke();
    }
    c.fillStyle=skin('#e6ac81');c.beginPath();c.moveTo(-11,-1);c.quadraticCurveTo(-5,-14,3,-10);
    c.quadraticCurveTo(6,-6,-2,-5);c.lineTo(-6,1);c.fill();c.stroke();c.restore();
  }
  // Body, bent arm and umbrella share one pivot through the entire gait,
  // including direction changes, depth scaling and reflections.
  // Le corps mesure 400 et commence à 160. En dessous, il reste de quoi peindre un pied qui avance vers nous (sous).
  const dressed=canvas(560,600),pen=dressed.getContext('2d');
  function maskedBody(pen,source,box,key,frame,mirror,arm,rain){
    const [sx,sy,sw,sh,pivot,sous=0]=box,k=(400+sous)/sh;
    pen.clearRect(0,0,dressed.width,dressed.height);pen.save();pen.translate(dressed.width/2,160);
    pen.drawImage(source,sx,sy,sw,sh,-pivot*k,0,sw*k,400+sous);
    if(rain.articulated){pen.restore();return;}
    pen.scale(mirror,1);
    // Some original poses retain a second fist at the satchel strap.
    // Continue the fabric just above it while the visible arm swings.
    if(key==='move_sage'&&[5,6,7,8,10].includes(frame)){
      const left=frame===5?25:frame===7?27:frame===10?22:29;
      pen.save();pen.globalCompositeOperation='source-atop';
      pen.drawImage(source,sx+pivot+left/k,sy+107/k,14/k,20/k,left,127,14,23);
      pen.restore();
    }
    const poly=arm==='hana'?null:rain.run?runnerCut[arm]:key==='move_tan'?[35,90,35,131,41,151,98,151,105,90]:raised[key]?.[frame];
    if(poly){
      pen.save();pen.globalCompositeOperation='destination-out';pen.beginPath();
      for(let j=0;j<poly.length;j+=2)pen.lineTo(poly[j],poly[j+1]);
      pen.closePath();pen.fill();pen.restore();
    }
    pen.restore();
  }
  function carry(source,box,key,frame,rain,l,dir){
    const id=rain.id,wet=(l.umbrellaWet??l.wet)*(rain.amount??1);
    const progress=ease((wet-.015-(rain.player?0:.012*(id%3)))/.24);
    if(progress<=.0001)return;
    const open=ease((progress-.13)/.87);
    const waiting=key==='waiting',mirror=waiting?-1:1;
    const arm=waiting?(frame===0?'lilac':'rose'):key.replace(/^move_/,'');
    if(!sleeveColors[arm])return;
    maskedBody(pen,source,box,key,frame,mirror,arm,rain);
    pen.save();
    pen.translate(dressed.width/2,160);pen.scale(mirror,1);
    // Raise the folded umbrella before spreading the canopy.
    const raise=ease(progress/.32);
    pen.translate(0,151*(1-raise));pen.scale(.25+.75*raise,raise);
    grip(pen,arm,id,open,l,dir*mirror,rain);
    pen.restore();return dressed;
  }
  function splash(c,x,y,phase,size,wet){
    if(wet<.04||motion.matches)return;
    c.save();c.translate(x,y);c.globalAlpha*=wet*(1-phase)*.75;
    c.strokeStyle='#d3eeff';c.lineWidth=1.55;c.beginPath();
    for(let j=0;j<7;j++){
      const a=(j-3)*phase*size*.36,b=-4*phase*(1-phase)*size*(.16+.42*rand(j));
      c.moveTo(a,b);c.lineTo(a*1.14,b-2);
    }
    c.stroke();c.restore();
  }
  function motors(c,car,model,orientation,l){
    const {axles:[rear,front],base,box:[sx,sy,sw,sh]}=model;
    const {kind,distance,parked}=car;
    if(!parked&&l.damp>.1){
      for(const wx of [rear,front])for(let i=0;i<5;i++){
        const f=(distance/105+i*.2)%1;
        splash(c,wx-orientation*f*117,base,f,68,Math.min(1,car.speed/350)*l.damp);
      }
    }
    const glint=(.5+.5*cos(car.x*.013))*l.direct;
    if(glint>.05)halo(c,sx+sw*.54,sy+sh*.146,sw*.19,27,'#ffe9b2',glint*.72);
    if(parked||l.wet<.13||motion.matches)return;
    const [u,v,len]=({truck:[.19,.44,.115],suv:[.75,.41,.122],silver:[.28,.43,.12]})[kind]||[.742,.42,.12];
    c.save();c.translate(sx+sw*u,sy+sh*v);c.scale(orientation,1);
    const q=.5+.5*cos(l.time*(4+l.wet*3)+rear);
    c.rotate(.53+.54*q);c.strokeStyle='#1f2c39';c.lineWidth=4.4;c.globalAlpha=l.wet*.9;
    c.beginPath();c.moveTo(0,0);c.lineTo(-sh*len,0);c.stroke();c.restore();
  }
  // Rain beyond the shopfronts and the fine foreground streaks use distinct
  // depths. A fixed world lattice keeps rain density stable in portrait mode.
  function drops(c,cam,w,l,layer){
    if(l.wet<.01||motion.matches)return;
    const count=Math.ceil(w/(layer===0?4:layer===1?6:21));
    const span=w+570,t=l.time;
    const slope=.09+.16*l.wind;
    c.save();c.translate(cam,0);c.lineWidth=.95+layer*.53;
    c.strokeStyle=layer===1?'#e1f3ff':'#c6e8fe';
    c.globalAlpha=l.wet*(layer===0?.34:layer===1?.37:.21)*(soft()?.7:1);
    c.beginPath();
    for(let i=0;i<count;i++){
      const id=i+1208*layer;
      const y=(rand(id)*1520+t*(790+layer*449+rand(id+7)*246))%1520-223;
      const x=((rand(id+44)*span-cam*(.51+layer*.41))%span+span)%span+80-y*slope;
      const len=(11+layer*16)*(.59+rand(id+17)*.76);
      c.moveTo(x,y);c.lineTo(x-len*slope,y+len);
    }
    c.stroke();c.restore();
  }
  function rainLight(c,cam,w,l){
    if(l.wet<.01||motion.matches)return;
    c.save();c.globalCompositeOperation='screen';
    for(const a of [...lampSources,10042,10590]){
      if(a<cam-240||a>cam+w+240)continue;
      c.strokeStyle=a===10590||a===10042?'#96ffff':'#ffe6ad';c.lineWidth=1.65;
      c.globalAlpha=.66*l.wet;c.beginPath();
      for(let i=0;i<35;i++){
        const age=(rand(a+i)+l.time*2.7)%1;
        const x=a+(rand(i+a+45)-.5)*(32+148*age)-20*age;
        const y=416+age*419;
        c.moveTo(x,y);c.lineTo(x-3,y+21);
      }
      c.stroke();
    }
    c.restore();
  }
  window.HongdaeWeather={heure:heureDuCiel,litPose,sheen,carPaint,shaft,fixture,halo,celestial,evening,soiree,histoire,frise,advance,sky,streetLight,roof,streetLamp,lighting,groundShadow,sunbeams,silhouette,windowRain,pool,puddles,neonRoad,carry,splash,motors,drops,rainLight,
    trafficTime:t=>t-rainDelay,trafficRate:()=>1-.16*(cache?.wet||0),walkTime:t=>t+walkLead};
})();
