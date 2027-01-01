// Lune rouge. The still and its overlays share one optical frame in art pixels.
(() => {
  'use strict';
  const image=document.getElementById('hanaIntro'), frame=image.parentNode;
  const canvas=document.getElementById('introPetals'), c=canvas.getContext('2d');
  const W=1670,H=941,{PI,sin,cos,min,max,abs}=Math;
  const unit=x=>max(0,min(1,x)), smooth=x=>unit(x)**2*(3-2*unit(x));
  const mix=(a,b,k)=>a+(b-a)*k;
  let seed=3819;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const road=new Path2D('M0 861 Q138 786 610 691 L600 779 L566 827 L535 941 H0 Z');
  // Front edge of the street, hair, coats and the open sky above the trio.
  const background=new Path2D('M0 0 H1670 V445 L1634 396 L1586 348 Q1648 293 1603 226 Q1623 136 1533 88 Q1437 44 1353 165 Q1276 238 1315 340 Q1242 63 1075 78 Q994 91 970 154 Q874 61 749 182 Q635 283 664 403 L685 470 Q618 481 620 594 L602 761 L553 844 L535 941 H0 Z');
  const petal=new Path2D('M-1 0Q-.4-.78 .61-.56Q1.18-.47 .86-.02Q1.14 .29 .78 .47Q-.1 .78 -1 0Z');
  function halo(x,y,rx,ry,rgb,a){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,rgb);g.addColorStop(.38,rgb+'88');g.addColorStop(1,rgb+'00');
    c.globalCompositeOperation='screen';c.globalAlpha=a;c.fillStyle=g;
    c.fillRect(-1,-1,2,2);c.restore();
  }

  // A tileable bank of mist. Each octave wraps on both axes. Build it once,
  // then carry two shallow layers at different velocities across the moon.
  let mist;
  function makeMist(){
    const tile=document.createElement('canvas');
    tile.width=384;tile.height=96;
    const ctx=tile.getContext('2d'),im=ctx.createImageData(384,96);
    const opacity=new Float32Array(384*96);
    for(let n=2;n<=32;n*=2){
      const samples=Float32Array.from({length:4*n*n},rand);
      const at=(x,y)=>samples[(y%n)*4*n+x%(4*n)];
      for(let y=0;y<96;y++)for(let x=0;x<384;x++){
        const sx=x*n/96,sy=y*n/96,i=sx|0,j=sy|0,k=smooth(sx-i);
        const v=mix(mix(at(i,j),at(i+1,j),k),mix(at(i,j+1),at(i+1,j+1),k),smooth(sy-j));
        opacity[y*384+x]+=(v-.5)*2/n;
      }
    }
    for(let i=0;i<opacity.length;i++){
      const a=smooth(.52+opacity[i]*1.35)*sin(PI*((i/384)|0)/96)**2;
      im.data.set([25,17,45,Math.round(168*a)],4*i);
    }
    ctx.putImageData(im,0,0);return tile;
  }
  function moon(t,pulse){
    mist??=makeMist();
    c.save();c.clip(background);
    halo(646,129,161,142,'#fa322c',.09+.13*pulse);
    for(let i=0;i<2;i++){
      const x=-((t*(i?16:9)+i*318)%760);
      c.globalAlpha=i?.55:.32;
      for(let u=x;u<W;u+=760)c.drawImage(mist,u,39+i*68+6*sin(.18*t+i),761,107);
    }
    c.restore();
    // Stagger the lights. Street lamps hold steady in contrast to the tower beacon.
    const beacon=max(0,cos(t*2.88))**12;
    halo(520,305,7,9,'#ff577b',beacon*.87);
    halo(35,400,64,76,'#ffae46',.10+.04*sin(t*2.4));
    halo(134,438,81,35,'#ff439f',.09+.08*sin(t*1.35));
    halo(457,532,67,35,'#954bfa',.10+.08*cos(t*1.35));
  }

  // Each pair of cubic curves locates the base of the upper lashes at rest
  // and at closure. The pupil is occluded by a painted lid; it never stretches.
  const eyes=[
    [[1031,304,1045,308,1066,303,1076,312],[1031,305,1043,315,1055,321,1076,312],-1],
    [[1113,303,1122,288,1136,295,1156,283],[1113,303,1131,304,1145,301,1156,285],1],
    [[1469,227,1480,224,1503,211,1516,220],[1469,227,1487,232,1501,230,1516,220],-1],
    [[1542,213,1549,200,1559,202,1570,200],[1542,213,1554,215,1565,210,1570,201],1],
    [[746,301,748,281,753,285,774,283],[746,301,752,295,765,296,774,284],1]
  ];
  const lids=[['#6b3032','#d78573','#bd6a62'],['#773839','#e39a86','#c4756b'],['#5d251c','#b45732','#8f3c25']];
  function eyelid(idx,f){
    const [open,closed,side]=eyes[idx],v=open.map((a,i)=>mix(a,closed[i],f));
    const [x,y,a,b,d,e,u,w]=v;
    const [dark,mid,edge]=lids[idx>>1];
    const g=c.createLinearGradient(x,y,u,w);
    g.addColorStop(0,side<0?dark:edge);g.addColorStop(.53,mid);g.addColorStop(1,side<0?edge:dark);
    c.save();c.globalAlpha=smooth(f*5);
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(a,b+1,d,e+1,u,w);
    c.bezierCurveTo(open[4],open[5]-6,open[2],open[3]-5,x,y);
    c.fillStyle=g;c.fill();
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(a,b-2.8,d,e-2.6,u,w);
    c.bezierCurveTo(d,e+1,a,b+1,x,y);
    c.fillStyle='#210f17';c.fill();
    const cx=side<0?x:u,cy=side<0?y:w;
    c.beginPath();c.moveTo(cx-7*side,cy-.5);
    c.quadraticCurveTo(cx,cy+1,cx+side*4,cy-2+f*2);
    c.quadraticCurveTo(cx,cy+3,cx-7*side,cy-.5);c.fill();
    c.restore();
  }
  function expressions(t){
    // Separate rhythms, quick closure and a softer reopening.
    const cycles=[[21.3,2.4,6.83,7.23,13.59,18.05],[19.8,4.16,10.07,15.92],[25.9,5.55,11.8,17.29,23.91]];
    for(let i=0;i<3;i++){
      const sec=t%cycles[i][0];
      for(const beat of cycles[i].slice(1)){
        const u=(sec-beat)/(i===1?1.13:1);
        if(u<=0||u>=.245)continue;
        const f=smooth(u/.084)*(1-smooth((u-.108)/.137));
        eyelid(i*2,f);if(i!==2)eyelid(i*2+1,f);
      }
    }
  }
  // Match a shared gust, with more drift on loose tips and heavy nearby rain.
  const {portraits,pressure,drift}=window.KoreaTitleBreeze;
  let cast;
  const drops=Array.from({length:510},(_,i)=>{
    const near=i>=422, speed=(near?1130:560)*(1+rand()*.66);
    return {near,x:rand(),phase:rand(),speed,len:speed*(.013+rand()*.014)};
  });
  function rain(t){
    for(let i=0;i<2;i++){
      c.save();
      if(!i)c.clip(background);
      c.lineCap='round';c.lineWidth=i?1.32:1;
      c.strokeStyle=i?'#fbd9ff29':'#b8c5ff50';
      c.beginPath();
      for(const r of drops){
        if(r.near!==!!i)continue;
        const age=r.phase+t*r.speed/1045,fall=age%1;
        const y=fall*1045-50;
        const x0=((r.x+Math.floor(age)*.618034)%1)*(W+280)-25;
        const x=x0-fall*160-r.speed*.078*drift(t,x0,fall*1045/r.speed);
        const dx=r.len*(.153+.078*pressure(t,x0));
        c.moveTo(x,y);c.lineTo(x+dx,y-r.len);
      }
      c.stroke();c.restore();
    }
  }
  const impacts=Array.from({length:54},()=>({u:rand(),v:rand(),p:rand(),life:.75+rand()*.87}));
  const reflections=[[101,860,29,'#ff2781'],[261,838,38,'#ffb74c'],[383,810,29,'#ec5d83'],[467,764,24,'#fe42cb'],[553,740,17,'#ee899c']];
  function ripples(t){
    c.save();c.clip(road);c.globalCompositeOperation='screen';
    for(const [x,y,w,ink] of reflections)halo(x,y,w,98,ink,.19+.07*sin(2*t+x));
    for(const r of impacts){
      const time=t/r.life+r.p,cycle=Math.floor(time);
      const f=time%1*2.35;if(f>=1)continue;
      const x=600*((r.u+cycle*.382)%1),edge=862-x*.26;
      const y=edge+(941-edge)*((r.v+cycle*.718)%1);
      const size=.6+(y-700)/260;
      c.lineWidth=.85*size;c.strokeStyle='#ffcbdb';c.globalAlpha=.78*(1-f);
      c.beginPath();c.ellipse(x,y,size*(1+14*f),size*(.35+2.65*f),0,0,2*PI);
      if(f<.25){c.moveTo(x-2,y);c.lineTo(x,y-size*4*(1-4*f));c.lineTo(x+2,y)}
      c.stroke();
    }
    c.restore();
  }
  // La caméra suit un peu la souris, et la pierre s'éclaire quand le joueur change de choix dans le menu.
  const camera={x:0,y:0,vx:0,vy:0};let temps=0,choix=0;
  function petals(t){
    // Blossoms originate at the branch above. Wind carries them towards the street.
    for(let i=0;i<15;i++){
      const life=6.7+(i%5)*1.15,time=t/life+i*.437,age=time%1;
      const phi=i*8.9+t*(1.15+.16*(i%4));
      const x0=790+((i*.618+Math.floor(time)*.29)%1)*970;
      const size=i%4===0?10:4+i%4;
      // Plus un pétale est grand, plus il est proche : il glisse davantage quand la caméra bouge.
      const x=x0-age*(490+32*(i%6))+36*sin(phi)-41*drift(t-.23,x0,age*life)-camera.x*size*3.1;
      const y=-18+age*1020+18*sin(phi*1.6+i)-camera.y*size*1.8;
      const fade=unit((Math.min(Math.hypot(x-1090,y-315),Math.hypot(x-1515,y-239),Math.hypot(x-772,y-299))-35)/74);
      c.save();c.translate(x,y);c.rotate(phi*.55+.68*sin(phi));
      c.scale(size,size*(.13+.87*abs(cos(phi*.95))));
      c.globalAlpha=(.16+.63*fade)*smooth(age*12)*smooth((1-age)*9);
      const g=c.createLinearGradient(-1,0,1,.4);
      g.addColorStop(0,'#d9618a');g.addColorStop(.67,'#ffa5ca');g.addColorStop(1,'#ffdfec');
      c.fillStyle=g;c.fill(petal);c.restore();
    }
  }
  function light(t,pulse,pose){
    // Light from the stone falls on Hana's fingers, leather lapel and jaw.
    c.save();c.translate(pose.handX,pose.handY);
    halo(1074,563,105,95,'#ff935e',.08+pulse*.44);
    halo(1074,563,40,33,'#fff5cd',.10+pulse*.55);
    halo(1035,608,75,41,'#ff723d',.02+pulse*.25);
    halo(1126,502,50,53,'#ff9b76',pulse*.14);
    c.globalCompositeOperation='screen';
    for(let i=0;i<11;i++){
      const f=(t/(1.4+i*.089)+i*.375)%1;
      const x=1074+sin(i*77)*(13+f*26)+f*14*sin(t+i);
      const y=555-f*(48+26*cos(i));
      c.fillStyle='#ffdec1';c.globalAlpha=(.35+.65*pulse)*sin(f*PI)**2;
      c.beginPath();c.arc(x,y,.8+i%4*.32,0,PI*2);c.fill();
    }
    c.restore();
    halo(1115,399,77,32,'#ffae79',pulse*.17);
    for(const [x,y,delay] of [pose.bead,[846,340,3.8],[1447,309,6.1],pose.pendant,[1215,325,10.5]]){
      const f=unit(1-abs(t%12-delay)*3);if(f>0)halo(x,y,7,5,'#ffebb0',f*f*.74);
    }
  }

  // Chaque héroïne a la lumière de sa pierre : blanche, verte, noire veinée d'or. part va de 0 à 1 : combien l'image est tournée vers elle.
  const auras={
    sira:{x:800,y:330,rx:300,ry:330,ton:'#2fe08a',visage:[752,360,120,150],corps:[770,640,170,230],grains:'#b9ffc4',part:0},
    hana:{x:1135,y:300,rx:330,ry:330,ton:'#ff7fb0',visage:[1115,330,110,130],corps:[1120,620,190,200],grains:'#ffe3ee',part:0},
    naia:{x:1470,y:270,rx:300,ry:320,ton:'#8ea4ff',visage:[1535,240,100,120],corps:[1500,560,170,240],grains:'#ffdf9c',part:0}
  };
  let lumiere=null;
  function aura(t,dt){
    for(const [id,a] of Object.entries(auras)){
      a.part+=((id===lumiere?1:0)-a.part)*(1-Math.exp(-4.2*dt));if(a.part<.004)continue;
      const bat=.82+.18*sin(t*1.3),k=a.part*(1+choix*.5);
      c.save();c.clip(background);halo(a.x,a.y,a.rx,a.ry,a.ton,.34*bat*k);c.restore();
      const [x,y,rx,ry]=a.visage,[u,v,ru,rv]=a.corps;halo(x,y,rx,ry,a.ton,.07*bat*k);halo(u,v,ru,rv,a.ton,.06*bat*k);
      c.save();c.globalCompositeOperation='screen';c.fillStyle=a.grains;
      for(let i=0;i<16;i++){
        const vie=3.1+(i%5)*.62,f=(t/vie+i*.381)%1,cote=i%2?1:-1;
        c.globalAlpha=k*.75*sin(f*PI)**2;c.beginPath();c.arc(a.x+cote*(90+(i*47)%130)+18*sin(t*.9+i*2.1),820-f*(430+(i*31)%160),.9+i%4*.5,0,PI*2);c.fill();
      }
      c.restore();
    }
  }

  let previous=-1,previousWidth=0,previousHeight=0,ratio=0;
  function stopMotion(){
    cast=null;
    frame.style.removeProperty('transform');
    frame.style.removeProperty('will-change');
  }
  function release(){
    stopMotion();
    previous=-1;previousWidth=0;
    canvas.width=canvas.height=1;
  }
  function draw(t,w,h,still){
    if(!w||!h||!image.naturalWidth)return;
    const dpr=window.devicePixelRatio||1;
    if(w!==previousWidth||h!==previousHeight||ratio!==dpr){
      // The art stays at native resolution. Cap the transparent FX layer on phones.
      const k=min(1.2,frame.clientWidth*dpr/W,w<980?.84:1.2);
      canvas.width=max(1,Math.round(W*k));canvas.height=max(1,Math.round(H*k));
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      previousWidth=w;previousHeight=h;ratio=dpr;
    }else if(previous===t&&still===frameStill)return;
    previous=t;frameStill=still;c.clearRect(0,0,W,H);
    if(still){stopMotion();return}
    if(!cast){
      // Retain the camera layer during the slow push-in. Otherwise even the
      // static background can be repainted from scratch on each frame.
      frame.style.willChange='transform';
      cast=portraits(c,image);
    }
    const push=.5-.5*cos(.245*t);
    const dt=min(.1,max(0,t-temps)),suit=1-Math.exp(-3.2*dt);temps=t;
    camera.x+=(camera.vx-camera.x)*suit;camera.y+=(camera.vy-camera.y)*suit;choix*=Math.exp(-2.6*dt);
    // L'image est toujours un peu plus grande que l'écran : aucun bord ne se découvre.
    frame.style.transform='translate('+(-.5*camera.x).toFixed(3)+'%,'+(-.42*camera.y).toFixed(3)+'%) scale('+(1.0155+.018*push).toFixed(5)+')';
    const pulse=min(1.3,(.5+.5*cos(t*1.49+.42*sin(t*.71)))**2+choix*.75);
    moon(t,pulse);ripples(t);
    const pose=cast(t);
    expressions(t);aura(t,dt);
    rain(t);light(t,pulse,pose);petals(t);
  }
  let frameStill=false;
  window.HanaWelcome={image,draw,release,regarde(x,y){camera.vx=max(-1,min(1,x));camera.vy=max(-1,min(1,y));},eclat(){choix=1;},heroine(id){lumiere=id;}};
})();
