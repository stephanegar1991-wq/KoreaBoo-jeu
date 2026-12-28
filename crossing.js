// Both ends of the crossing use the same rain-adjusted traffic clock.
// A reservation begins at amber. Vehicles too close to brake clear first.
(()=>{
  'use strict';
  const ease=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)};
  const phase=t=>((t+3)%32+32)%32;
  let call=null,redUntil=-Infinity,pending=null;
  const holds=new Map();
  function request(t){
    if(call)return;
    for(const [key,h] of holds)if(t>h.end+100)holds.delete(key);
    // On repeated trips give a stopped lane a green interval to discharge.
    // Leave the normal signal running until its next release if necessary.
    for(const entry of holds.values()){
      const start=entry.end-entry.ramp;
      if(t<start+1.4&&entry.start<t&&start-t<1.6){
        pending=Math.max(pending??t,start+1.4);
      }
    }
    if(pending!==null)return;
    begin(t);
  }
  function begin(t){
    const p=phase(t),red=t<redUntil||p<6;
    call={at:t,go:false,red,deadline:t+(red?0:p>=29.4?.48:1.04)};
  }
  function release(t){
    pending=null;
    if(!call)return;
    redUntil=t+.48;
    for(const entry of holds.values()){
      if(entry.end!==Infinity)continue;
      entry.end=Math.max(redUntil+.14+entry.ramp,entry.start+entry.ramp*2);
      const p=phase(entry.end);
      if(p<7||p>=29.4-entry.ramp)entry.end+=p<7?7-p:39-p;
    }
    call=null;
  }
  function lights(t){
    const p=phase(t);
    if(call)return {red:call.red,amber:!call.red,walk:call.go};
    if(t<redUntil)return {red:true,amber:false,walk:false};
    return {red:p<6,amber:p>=29.4,walk:p>.6&&p<5.15};
  }
  // Returns the distance lost to a stop and the instantaneous speed fraction.
  // Keep the solution after release: position, tyre rotation and audio all
  // follow the same integrated trajectory without jumping back to cruise.
  function stop(t,arrival,id){
    const p=phase(arrival),wait=p>=29.4?39-p:p<6?7-p:0;
    let ramp=Math.min(.96,wait*.5),end=arrival+wait;
    const key=id+':'+arrival;
    let held=holds.get(key);
    if(held){ramp=held.ramp;end=held.end}
    if(call&&end!==Infinity&&arrival<t+1.15){
      const early=arrival-call.at>=.78;
      const waiting=wait>0||held;
      if((waiting&&call.at<=end-ramp)||(early&&!waiting)){
        if(!waiting)ramp=Math.min(.92,arrival-call.at);
        end=Infinity;
        holds.set(key,{start:arrival,end,ramp});
      }
    }
    const u=t-arrival;
    const reserved=end===Infinity||!!call&&arrival-call.at>=.78;
    if(end===arrival||u<=-ramp)return {lost:0,ratio:1,brake:0,reserved};
    const brake=ease((u+ramp)/.25)*ease((end-t)/.55);
    if(u<ramp)return {lost:(u+ramp)**2/(4*ramp),ratio:.5-u/(2*ramp),brake,reserved};
    if(t<=end-ramp)return {lost:u,ratio:0,brake,reserved};
    if(t<end+ramp)return {lost:u-(t-end+ramp)**2/(4*ramp),ratio:.5+(t-end)/(2*ramp),brake,reserved};
    return {lost:end-arrival,ratio:1,brake:0};
  }
  function ready(time,t,world,street){
    if(pending!==null&&t>=pending){pending=null;begin(t)}
    if(!call)return false;
    const life=window.KoreaStreetLife;
    const cars=life.vehicles(time,world);
    const riders=life.rouleurs(time,world);
    const courier=window.KoreaCourier?.trip(t,world);
    street.road.sample(time);
    // Keep both approaches on the same timeline throughout the fade.
    // Even an off-camera arrival must inherit its stop on the next visit.
    if(call.go)return true;
    for(const rider of riders)cars.push({...rider,dir:rider.motor?1:-1});
    if(courier)cars.push(courier);
    function clear(list,center){
      return list.every(car=>{
        const half=life.dimensions[car.kind]?life.dimensions[car.kind].length*life.placement(car.kind,car.dir).px*.5:car.motor?108:72;
        const ahead=(center-car.x)*car.dir;
        if(Math.abs(ahead)<half+193)return false;
        // A vehicle already accelerating through the previous green must
        // clear the far edge. An approaching driver with a stop plan is safe.
        if(ahead<0||ahead>half+3300)return true;
        return car.reserved&&(ahead>half+530||car.speed<.01);
      });
    }
    const free=HongdaeBus.clear()&&clear(cars,window.HongdaeDistrict.crossing);
    if(t>=call.deadline&&free){
      if(!call.red){call.red=true;call.deadline=t+.24}
      else call.go=true;
    }
    return call.go;
  }
  // Shared road-plane projection, measured from the far lip of each kerb.
  // Cache the pigment and aggregate, not the underlying roadway.
  const surfaces=new Map();
  function markings(local){
    if(surfaces.has(local))return surfaces.get(local);
    const tile=document.createElement('canvas');tile.width=1120;tile.height=630;
    const c=tile.getContext('2d');c.scale(2,2);c.translate(280,0);
    let state=732;const rnd=()=>((state=state*16807%2147483647)/2147483647);
    function edge(y,side){return side*161*(1+y/492)+(local?.10:-.018)*y}
    for(let i=0;i<10;i++){
      const project=d=>d/(1-d/492);
      const y=project(i*22.2),b=project(i*22.2+12.6);
      if(y>313)break;
      c.beginPath();c.moveTo(edge(y,-1),y);
      c.lineTo(edge(y,1),y+.14);c.lineTo(edge(b,1),b);c.lineTo(edge(b,-1),b);c.closePath();
      const g=c.createLinearGradient(0,y,0,b);
      g.addColorStop(0,'#e1d6c6');g.addColorStop(.14,'#fff8e9');g.addColorStop(1,'#eee8df');
      c.fillStyle=g;c.fill();c.strokeStyle='#e2d7bf9c';c.lineWidth=.85;c.stroke();
      c.save();c.clip();c.globalCompositeOperation='destination-out';
      for(let j=0;j<620;j++){
        const x=(rnd()-.5)*523,v=y+rnd()*(b-y);
        c.globalAlpha=.05+rnd()*.38;c.fillRect(x,v,rnd()*2.75,.3+rnd()*.95);
      }
      for(let j=0;j<43;j++){
        const x=(rnd()-.5)*484;
        c.globalAlpha=rnd()*.78;c.fillRect(x,rnd()<.5?y:b-1,rnd()*4,.42+rnd()*1.7);
      }
      c.restore();
    }
    surfaces.set(local,tile);return tile;
  }
  function poly(c,color,points){
    c.fillStyle=color;c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();
  }
  function rect(c,x,y,w,h,r,color){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
  }
  function oval(c,x,y,w,h,color){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function metal(c,x,w,stops){
    const g=c.createLinearGradient(x,0,x+w,0);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  function kerb(c,l){
    c.save();c.globalAlpha=1-.39*l.night;
    poly(c,'#635956',[[-192,-37],[-155,-53],[155,-53],[192,-37],[176,-12],[-176,-12]]);
    poly(c,'#ac9d8b',[[-188,-37],[-154,-51],[154,-51],[188,-37],[169,-16],[-169,-16]]);
    poly(c,'#736d67',[[-177,-16],[177,-16],[173,-11],[-174,-11]]);
    for(let j=0;j<10;j++){
      rect(c,-155+j*31,-43,30,19,1,'#c79a48');
      for(let a=0;a<4;a++)for(let b=0;b<2;b++){
        const x=-151+j*31+a*7.2,y=-38+b*8;
        oval(c,x,y,2.1,1.56,'#9b682d');oval(c,x,y-.8,1.9,1.18,'#f5ca6d');
      }
    }
    c.restore();
  }
  function light(c,x,y,r,color,strength){
    c.save();c.globalAlpha*=strength;
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function signal(c,x,y,l,state){
    // In this projection an adult is 201 units tall at the crossing.
    // The base and the head share one plumb line, just outside the ramp.
    c.save();c.translate(x,y);
    oval(c,-4,1,20,4.2,'#24192c55');oval(c,0,0,13,3,'#15141cbd');
    const steel=metal(c,-4.8,9.6,['#292838','#676572','#8c8890','#464754','#242331']);
    rect(c,-4.8,-222,9.6,221,2,steel);
    rect(c,-8,-28,16,27,3,metal(c,-8,16,['#242531','#63606a','#3e3a47','#22212c']));
    for(const h of [-5,-25,-33,-110,-178,-194]){
      const w=h>-30?10:7;
      rect(c,-w,h-1,w*2,3,1,'#201e2b');rect(c,-w,h-1,w*2,1,.5,'#c7bac584');
    }
    c.save();c.translate(0,-3);c.scale(1,.93);
    const rim=metal(c,-20,40,['#3d3b49','#64606b','#484956','#292b37']);
    // Narrow side wall and projecting hoods hint at the traffic direction.
    // Keep the verticals parallel to the street furniture and façades.
    rect(c,-19,-308,37,110,5,'#1c1d28');
    rect(c,-18,-307,34,107,4,rim);
    rect(c,-13,-306,33,106,4,'#101722');
    rect(c,-12,-305,31,104,4,'#292b34');
    rect(c,-15,-308,30,1.5,.7,'#c6af95aa');
    for(let i=0;i<3;i++){
      const v=-287+i*34;
      const color=['#ff543c','#ffc353','#48eca4'][i];
      const on=i===(state.red?0:state.amber?1:2);
      oval(c,4,v+1,14.4,15,'#0c101b');
      oval(c,4,v,11.3,12.4,on?color:['#492d34','#453932','#233b36'][i]);
      if(on){
        light(c,4,v,23+9*l.night,color,.29+.2*l.night);
        light(c,3,v-1,12,'#fff6cd',.64);
        for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)
          if(j*j+k*k<6)oval(c,4+j*3.9,v+k*4,.76,.8,'#fffaddaa');
      }
      c.beginPath();c.moveTo(-10,v-2);c.quadraticCurveTo(-9,v-17,6,v-16);
      c.quadraticCurveTo(20,v-16,23,v-5);c.quadraticCurveTo(5,v-16,-10,v-2);
      c.fillStyle='#111621';c.fill();
      c.beginPath();c.moveTo(-10,v-3);c.quadraticCurveTo(-6,v-22,17,v-13);
      c.lineTo(23,v-6);c.quadraticCurveTo(5,v-19,-10,v-3);
      c.fillStyle='#444650';c.fill();
      rect(c,-17,v-6,1.2,12,.5,'#292737');
    }
    c.restore();
    c.save();c.translate(0,-4);c.scale(.845,.84);
    // The pedestrian lenses face the opposite pavement.
    rect(c,-22,-208,44,86,6,metal(c,-22,44,['#64656b','#363849','#222633','#55545c']));
    rect(c,-20,-206,40,82,5,'#151926');
    for(const walk of [false,true]){
      c.save();c.translate(0,walk?-145:-185);
      rect(c,-17,-18,34,36,3,'#0e1520');
      const on=walk===state.walk,col=walk?'#6effaf':'#ff5847';
      if(on)light(c,0,0,26,col,.23);
      c.globalAlpha*=on?1:.1;
      oval(c,1,-11,3.8,3.8,col);
      c.strokeStyle=col;c.lineWidth=3.6;c.lineJoin=c.lineCap='round';
      const paths=walk?[[0,-5,-2,4,-10,13],[-2,4,5,6,9,13],[-11,1,-6,-5,0,-5,5,1,11,0]]:
        [[0,-5,0,4],[-3,13,-3,4,3,4,3,13],[-7,2,-6,-5,6,-5,7,2]];
      for(const coords of paths){
        c.beginPath();for(let j=0;j<coords.length;j+=2)c.lineTo(coords[j],coords[j+1]);c.stroke();
      }
      c.restore();
    }
    c.restore();
    rect(c,-9,-92,18,28,3,'#20222c');rect(c,-7,-90,14,24,2,'#bf9046');
    oval(c,0,-79,4.9,5.1,'#21232c');oval(c,0,-80,3.5,3.7,'#eee3c5');
    c.restore();
  }
  // Leave the residential door and its address visible behind the pole.
  const poleOffset=local=>local?242:201;
  function road(c,x,y,local,l){
    c.save();c.translate(x,y);
    if(!local)kerb(c,l);
    c.globalAlpha=.8-.31*l.night-.14*l.wet;
    c.drawImage(markings(local),-280,0,560,315);
    if(!local && window.KoreaCrossing.focus){
      c.save();c.globalCompositeOperation='screen';
      c.globalAlpha=window.KoreaCrossing.focus*(.58-.22*l.night);
      c.drawImage(markings(false),-280,0,560,315);
      c.restore();
    }
    const state=lights(window.HongdaeWeather.trafficTime(l.time));
    if(l.damp>.015){
      const color=state.red?'#ff5741':state.amber?'#ffc154':'#49dea9';
      {
        c.save();c.translate(poleOffset(local)+4,26);c.scale(1,1.8);
        light(c,0,0,39,color,.43*l.damp);
        for(let k=0;k<19;k++){
          c.globalAlpha=l.damp*(.13+.14*Math.cos(k*48+l.time*1.6)**2);
          rect(c,Math.sin(k*17)*11-7,k*2.7-18,11+Math.sin(k)*9,.84,.35,color);
        }
        c.restore();
      }
    }
    c.restore();
  }
  function poles(c,x,y,local,l){
    const state=lights(window.HongdaeWeather.trafficTime(l.time));
    signal(c,x+poleOffset(local),y,l,state);
  }
  window.KoreaCrossing={request,release,lights,stop,ready,road,poles};
})();
