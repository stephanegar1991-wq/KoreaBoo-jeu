// Hana Moon • Rig in a right-facing 400-unit body space.
// The original atlas faces left. Mirror each rigid part at its own joint.
(()=>{
  'use strict';
  const sheet=new Image();
  sheet.src='assets/hana/rig-jacket.webp';
  // The second surface is taller: on the kick scooter she stands above the ground, with a helmet.
  const surfaces=[800,944].map(height=>Object.assign(document.createElement('canvas'),{width:920,height}));
  let surface=surfaces[0],p=surface.getContext('2d');
  const box=[0,0,920,800,460],boxMonture=[0,0,920,944,460],tau=Math.PI*2;
  const {sin,cos,PI}=Math;
  let tinted,signature;
  function material(look,dyes,skins){
    // Opening index.html directly may give local images an opaque origin.
    if(location.protocol==='file:')return sheet;
    look??={};
    const id=[look.hair,look.skin,look.dye].join('/');
    if(signature===id)return tinted;
    tinted??=document.createElement('canvas');
    tinted.width=sheet.naturalWidth;tinted.height=sheet.naturalHeight;
    const c=tinted.getContext('2d',{willReadFrequently:true});
    c.drawImage(sheet,0,0);
    const pixels=c.getImageData(0,0,tinted.width,tinted.height),a=pixels.data;
    const hair=[null,[1.29,.87,.61],[2,1.55,.9],[1.5,1.11,1.9],[1.96,1.04,1.34]][look.hair];
    const skin=skins[look.skin],dye=dyes[look.dye];
    for(let i=0;i<a.length;i+=4){
      // Reduce the pale matte at the transparent edges before downsampling.
      a[i+3]=Math.min(255,Math.max(0,(a[i+3]-116)*2.12));
      if(!a[i+3])continue;
      const x=i/4%1536,y=Math.floor(i/6144);
      if(x>300&&x<480&&y>150&&y<650){
        // The finest tips of the hair keep a trace of the pale paper they were drawn on.
        const pale=.28*a[i]+.59*a[i+1]+.13*a[i+2],high=Math.max(a[i],a[i+1],a[i+2]),low=Math.min(a[i],a[i+1],a[i+2]);
        if(pale>88&&high-low<50)for(let k=0;k<3;k++)a[i+k]*=46/pale;
      }
      const face=x<430&&y<350&&x<295&&a[i]>85&&a[i]-a[i+1]>21;
      const hand=x>510&&x<790&&y>700||x>1150&&x<1256;
      const lock=x<430&&(y<315||x>328&&y<604);
      if(face||hand){
        if(skin)for(let k=0;k<3;k++)a[i+k]*=skin[k];
      }else{
        const tone=lock?hair:x<800||x>1150?dye:null;
        if(!tone)continue;
        const lum=.28*a[i]+.59*a[i+1]+.13*a[i+2]+11;
        for(let k=0;k<3;k++)a[i+k]=a[i+k]*.36+lum*tone[k]*.64;
      }
    }
    c.putImageData(pixels,0,0);signature=id;return tinted;
  }
  let source;
  // Ankle targets in local space. The planted foot moves back exactly as
  // far as the player travels. Swing clearance peaks just after toe-off.
  const mix=(a,b,t)=>a+(b-a)*t;
  // One entry per gait: stride length, where the foot lands ahead of the hip, share of the
  // cycle spent on the ground, then heel strike, heel rise and toe-off (cycle, cycle, angles).
  // At 1.68 m this gives 118 steps a minute walking at 1.35 m/s, 170 running at 3.1 m/s, with
  // 0.26 s on the ground and 0.09 s in the air between two steps.
  const gaits=[
    {stride:.82,x:76,duty:.6,heel:.09,push:.33,strike:-.3,off:1,snap:2.6},
    {stride:1.3,x:62,duty:.37,heel:.045,push:.18,strike:-.16,off:1.05,snap:2.3}
  ];
  const stride=pace=>mix(gaits[0].stride,gaits[1].stride,pace);
  function curve(t,a,b,va,vb){
    return mix(a,b,t*t*(3-2*t))+t*(1-t)*((1-t)*va-t*vb);
  }
  // The heel, then the forefoot, stay fixed in world space during support.
  function support(c,run=false){
    const g=gaits[run?1:0],contact=g.x-400*g.stride*c;
    if(c<g.heel){
      const angle=curve(c/g.heel,g.strike,0,-.9*g.strike,0);
      return [contact-14*(1-cos(angle))+16*sin(angle),383+16*(1-cos(angle))+14*sin(angle),angle];
    }
    if(c<g.push)return [contact,383,0];
    const angle=curve((c-g.push)/(g.duty-g.push),0,g.off,0,g.snap);
    return [contact+36*(1-cos(angle))+16*sin(angle),383+16*(1-cos(angle))-36*sin(angle),angle];
  }
  function swing(c,keys){
    for(let i=1;i<keys.length;i++){
      const a=keys[i-1],b=keys[i];
      if(c>b[0])continue;
      const duration=b[0]-a[0],t=(c-a[0])/duration;
      return [1,2,3].map(j=>curve(t,a[j],b[j],a[j+3]*duration,b[j+3]*duration));
    }
  }
  function walkingAnkle(c){
    return c<=.6?support(c):swing(c,swingKeys);
  }
  // Time, ankle x/y, shoe pitch and tangents per gait cycle. They come from the hip, knee and
  // ankle angles of a real stride, through a 41 cm thigh and a 41 cm shin.
  const swingKeys=[
    [0.6,...support(0.6),47,-58,9.63],
    [0.65,-85.2,349.7,1.152,169,-217,-0.8],
    [0.7,-72.4,345.3,1.047,382,40,-3.58],
    [0.75,-46.8,352.2,0.785,612,209,-6.87],
    [0.8,-12.7,363.9,0.401,750,242,-7.69],
    [0.85,26.1,374,0.052,759,128,-6.34],
    [0.9,58.9,376.3,-0.209,513,-15,-3.61],
    [0.95,74.9,375.9,-0.314,115,47,-1.21],
    [1,...support(0),-270,26,3]
  ];
  function ankle(phase,pace){
    const cycle=(phase/tau%1+1)%1;
    if(pace===0)return walkingAnkle(cycle);
    const sprint=runningAnkle(cycle);
    if(pace===1)return sprint;
    return walkingAnkle(cycle).map((v,i)=>mix(v,sprint[i],pace));
  }
  // Push off behind the hip, fold the shin as the thigh comes through, reach forward, then
  // pull the foot back so that it lands almost under the body.
  const sprintKeys=[
    [0.37,...support(0.37,true),-46,-49,12.1],
    [0.4,-111,348.7,1.187,-510,-489,1.61],
    [0.44,-123.7,332.5,1.292,-187,-349,2.46],
    [0.48,-127.9,320.2,1.361,-12,-251,1.64],
    [0.52,-124.5,312.6,1.431,177,-139,1.45],
    [0.56,-114.6,308.7,1.466,305,-58,0.42],
    [0.6,-101.1,308,1.466,351,21,-0.53],
    [0.65,-83.2,312.3,1.396,371,170,-2.35],
    [0.7,-62.3,325.8,1.204,496,369,-5.78],
    [0.75,-32.1,346.6,0.838,711,418,-8.04],
    [0.8,8,363.6,0.436,873,229,-8.15],
    [0.85,49.8,369.1,0.052,710,15,-6.48],
    [0.9,74.5,368,-0.175,277,-27,-2.58],
    [0.95,77.1,370.8,-0.227,-182,193,0.06],
    [1,...support(0,true),-462,36,3.21]
  ];
  function runningAnkle(cycle){
    return cycle<=.37?support(cycle,true):swing(cycle,sprintKeys);
  }
  // The shoe bends at the ball of the foot: when the heel rises, the toes stay flat for a while,
  // then roll off the ground last. r: pitch of the shoe, p: how far the toes are bent back.
  const souplesse=r=>r>0?.6*Math.tanh(r/.6):0;
  // Where the ankle goes when the sole rolls on the part that stays on the ground.
  function appui(r,p=0){
    if(r<=0)return [-14*(1-cos(r))+16*sin(r),16*(1-cos(r))+14*sin(r)];
    const q=r-p;
    return [36-24.5*cos(r)-11.5*cos(q)+16*sin(r),16*(1-cos(r))-24.5*sin(r)-11.5*sin(q)];
  }
  // Skin the full denim texture from the belt to the sole. Each row is
  // shared by both adjacent faces, so the weave and side seam stay aligned.
  const waistRows=[66,90,112,134,156,178,200,222,244,268,298],kneeRows=[-1,-.7,-.46,-.27,-.12,0,.12,.27,.46,.7,1],hemRows=[804,838,871,903,925,942,1022];
  function fabricFace(p,source,a,b,firstX,lastX,fromLeft,flat=false){
    // Affine map from one texture triangle to its three deformed vertices.
    const u=fromLeft?firstX:lastX,w=fromLeft?lastX-firstX:firstX-lastX;
    const h=b.v-a.v;
    const x=a.cx+(u-a.pivot)*a.xx,y=a.cy+(u-a.pivot)*a.xy;
    const dx=(b.cx+(u-b.pivot)*b.xx-x)/h,dy=(b.cy+(u-b.pivot)*b.xy-y)/h;
    p.save();
    p.transform(a.xx,a.xy,dx,dy,x,y);
    // A small bleed into the neighbouring texture avoids antialiased cracks. Where the cloth is
    // stretched, around a knee, the same bleed takes fewer texels: the outline stays smooth.
    const pad=1.65/Math.max(1,Math.hypot(dx,dy)/Math.hypot(a.xx,a.xy)),sign=Math.sign(h);
    if(!flat){
      p.beginPath();
      const edge=Math.sign(w)*pad;
      p.moveTo(-edge,-sign*pad);
      p.lineTo(w+edge,-sign*pad);
      p.lineTo(w+edge,sign*pad);
      p.lineTo(-edge,h+sign*pad);
      p.closePath();p.clip();
    }
    const top=Math.min(a.v,b.v)-pad;
    p.drawImage(source,firstX-2,top,lastX-firstX+4,Math.abs(h)+2*pad,
      firstX-u-2,top-a.v,lastX-firstX+4,Math.abs(h)+2*pad);
    p.restore();
  }
  function fabricBand(p,source,a,b,left,right,middle){
    if(Math.abs(b.xy-a.xy)+Math.abs(b.xx-a.xx)<.001){
      fabricFace(p,source,a,b,left,right,true,true);
    }else if(middle===undefined){
      fabricFace(p,source,a,b,left,right,true);
      fabricFace(p,source,b,a,left,right,false);
    }else{
      fabricFace(p,source,a,b,left,middle,true);
      fabricFace(p,source,b,a,left,middle,false);
      fabricFace(p,source,a,b,middle,right,true);
      fabricFace(p,source,b,a,middle,right,false);
    }
  }
  // The same band for her own body, with no more cuts than the eye can see: one piece when both rows
  // are nearly parallel, two triangles for a light bend, four around a joint. Measured in body units.
  function band(source,a,b,left,right,middle){
    const bow=(Math.abs(b.xy-a.xy)+Math.abs(b.xx-a.xx))*(right-left);
    if(bow<.3)fabricFace(p,source,a,b,left,right,true,true);
    else fabricBand(p,source,a,b,left,right,bow<1.8?undefined:middle);
  }
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  // A limb folds at its joint without turning into a hose: the cloth stretches around the outside,
  // gathers in one crease on the inside, and both halves stay straight. a, b: angles of the halves.
  // j: row of the joint in the drawing. u, w: size of a texel along and across the limb.
  // devant, derriere: columns just outside the cloth, so that it never folds over itself.
  function pliure({x,y,a,b,j,u,w,devant,derriere,pivot,rond,creux}){
    const h=(a-b)/2,side=h<0?-1:1,m=(a+b)/2,k=1/cos(h),tan=Math.tan(Math.abs(h));
    const hf=(pivot-devant)*w,hb=(derriere-pivot)*w,zone=9+1.25*(side>0?hb:hf)*tan;
    const corner=(n,o)=>({x:x+n*k*cos(m),y:y-n*k*sin(m),more:o*Math.abs(n)*tan,r:o>0?rond:creux});
    const front=corner(hf,side),back=corner(-hb,-side),sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b);
    function edge(c,d){
      const g=Math.abs(d)>=zone?d+Math.sign(d)*c.more:d*(1+c.more/zone),q=Math.hypot(g,c.r),before=(g-q)/2,after=(g+q)/2;
      return [c.x+before*sa+after*sb,c.y+before*ca+after*cb];
    }
    return {j,zone:zone/u,cap:side>0?front:back,up:[-sa,-ca],down:[sb,cb],row(v){
      const [fx,fy]=edge(front,(v-j)*u),[bx,by]=edge(back,(v-j)*u),xx=(bx-fx)/(derriere-devant),xy=(by-fy)/(derriere-devant);
      return {v,pivot,xx,xy,cx:fx+(pivot-devant)*xx,cy:fy+(pivot-devant)*xy};
    }};
  }
  // One painted fold, its soft hollow and the light on a stretched kneecap. Drawn once, then laid
  // along the crease with the strength of the bend.
  let marks;
  function drawMarks(){
    const tile=(w,h,paint)=>{const t=Object.assign(document.createElement('canvas'),{width:w,height:h});paint(t.getContext('2d'));return t;};
    const round=color=>tile(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,color);g.addColorStop(.45,color+'8c');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(0,0,64,64);});
    marks={fold:tile(140,72,c=>{
      // Only the blurred shadow of each stroke falls on the tile. A fold is never straight.
      c.shadowOffsetX=2000;
      for(const [y,h,end,color,blur] of [[31,6,112,'#9c7f7c66',10],[18,9,126,'#0a060ca0',9],[17,3,80,'#050307a8',4]]){
        c.shadowColor=color;c.shadowBlur=blur;c.beginPath();c.moveTo(-1996,y);c.quadraticCurveTo(-1945,y-h-6,end-2000,y+20);c.quadraticCurveTo(-1950,y+h-4,-1996,y);c.fill();
      }
    }),hollow:round('#08050b'),light:round('#a98a88')};
  }
  // around: direction from the crease to the outside. open: half of the angle left between both halves.
  function folds(joint,column,around,open,strength,list,shade,light){
    if(strength<.01)return;
    if(!marks)drawMarks();
    const middle=joint.row(joint.j),x=middle.cx+(column-middle.pivot)*middle.xx,y=middle.cy+(column-middle.pivot)*middle.xy,o=joint.cap;
    p.save();p.globalCompositeOperation='source-atop';
    p.globalAlpha=.5*strength;p.drawImage(marks.hollow,x-shade,y-shade,2*shade,2*shade);
    if(light){p.globalAlpha=.34*strength;p.drawImage(marks.light,mix(o.x,x,.34)-light,mix(o.y,y,.34)-light,2*light,2*light);}
    // turn: from -1 along the upper half to 1 along the lower one. start: how far along that half
    // the fold begins. side: which way it curls.
    for(const [turn,start,length,width,side,alpha] of list){
      const way=turn<0?joint.up:joint.down;
      p.save();p.translate(x+start*way[0],y+start*way[1]);p.rotate(around+turn*open);p.scale(1,side);p.globalAlpha=alpha*strength;p.drawImage(marks.fold,-1,-.25*width,length,width);p.restore();
    }
    p.restore();
  }
  // The front of the shoe, laid on its side so that the same bands can bend it at the toes.
  let toes,toesKey;
  const toeRows=[12,20,27,33,39,46,54,80,122];
  function toe(x,y,roll,bend){
    if(!toes||toesKey!==signature){
      toes??=Object.assign(document.createElement('canvas'),{width:86,height:124});toesKey=signature;
      const c=toes.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,86,124);c.setTransform(0,-1,1,0,-938,925);c.drawImage(source,0,0);
    }
    const k=.236,turn=v=>roll-bend*smooth((v-12)/42);
    let cx=x+k*(84*cos(roll)-66*sin(roll)),cy=y+k*(84*sin(roll)+66*cos(roll)),previous;
    for(const v of toeRows){
      if(previous){const a=turn((v+previous.v)/2),d=(v-previous.v)*k;cx+=d*cos(a);cy+=d*sin(a);}
      const q=turn(v),row={v,cx,cy,pivot:70,xx:-k*sin(q),xy:k*cos(q)};
      if(previous)band(toes,previous,row,0,86);
      previous=row;
    }
  }
  // shift: how far the hips are carried ahead of the feet, or held behind them.
  function leg(target,hip,offset,lean,shift=0){
    offset+=shift;
    // flou: how far the wide trouser leg trails behind the shin, or swings past it. See demarche.js.
    // plie: how far the toes are bent back.
    const [x,y,roll,flou=0,plie=0]=target,dx=x-offset,dy=y-hip;
    const distance=Math.hypot(dx,dy);
    // Ease into full extension instead of snapping the knee straight.
    const reach=195+Math.log1p(Math.exp(Math.min(40,(distance-195)/.5)))*.5;
    const bend=Math.acos(Math.min(1,distance/reach));
    const axis=Math.atan2(dx,dy),thigh=axis+bend,shin=axis-bend;
    const length=reach/2;
    const kx=offset+length*sin(thigh),ky=hip+length*cos(thigh);
    const knee=pliure({x:kx,y:ky,a:thigh,b:shin,j:540,u:length/402,w:.236,devant:898,derriere:1082,pivot:997,rond:12,creux:4});
    const half=Math.min(knee.zone,250),nx=cos(shin),ny=-sin(shin);
    const rows=[...waistRows.filter(v=>v<530-half),...(half<200?[540-half-(242-half)*.4]:[]),...kneeRows.map(k=>540+k*half),
      ...[.25,.5,.75].map(k=>540+half+(264-half)*k),...hemRows];
    const bent=plie>.015;
    let previous;
    for(const v of rows){
      const waist=1-smooth((v-99)/199);
      const shoe=smooth((v-804)/138),turn=v<540?thigh:shin,angle=mix(mix(turn,-lean,waist),-roll,shoe);
      const cloth=knee.row(v),loose=1-Math.max(waist,shoe);
      // The wide leg swings, and hangs below the shin when the foot is lifted behind.
      const sway=flou*smooth((v-560)/190),hang=5*ny*smooth((v-575)/150);
      let cx=cloth.cx+nx*(sway+.87*hang);
      let cy=cloth.cy+ny*(sway+.87*hang);
      // Bring both legs to the same waistband under the jacket.
      const beltY=(v-154)*.26;
      cx=mix(cx,shift+4*cos(lean)-beltY*sin(lean),waist);
      cy=mix(cy,hip+4*sin(lean)+beltY*cos(lean),waist);
      cx=mix(cx,x-(v-942)*.236*sin(roll),shoe);
      cy=mix(cy,y+(v-942)*.236*cos(roll),shoe);
      const width=.236+.112*Math.exp((66-v)/42);
      const pivot=997-15*Math.exp((66-v)/46);
      const xx=-width*cos(angle)+loose*(cloth.xx+.236*cos(turn)-nx*hang*.0053),xy=width*sin(angle)+loose*(cloth.xy-.236*sin(turn)-ny*hang*.0053);
      const row={v,xx,xy,cx,cy,pivot};
      // Around the knee, stop just outside the cloth: past the crease, the rows cross each other.
      if(previous)band(source,previous,row,v>900?v>950&&bent?903:805:879,previous.v>330&&v<720?1084:1116,984);
      previous=row;
    }
    if(bent)toe(x,y,roll,plie);
    folds(knee,1066,-axis,PI/2-bend,smooth((bend-.1)/.45),[[.04,0,30,15,-1,1],[-.5,4,24,14,1,.7],[.5,6,34,17,-1,.85],[-.8,15,27,12,1,.45],[.72,17,30,14,-1,.5]],20,15);
  }
  // The sleeve, cuff and fingers share one surface. Blend both rotations
  // through the elbow and keep the cuff and hand rigid past that joint.
  // geste: how far a gesture owns the arm. The sleeve then shortens towards the length of the bent
  // drawing, so that the elbow and the cuff stay in place when one drawing takes over from the other.
  function arm(angle,bend,x,y,geste=0,ouverte=false){
    if(bend>1.02){runningArm(angle,bend,x,y,ouverte);return;}
    const court=1-.135*geste*Math.max(0,Math.min(1,(bend-.1)/.9));
    p.save();p.translate(x,y);p.rotate(angle);
    const elbow=pliure({x:0,y:61*court,a:0,b:bend,j:448,u:.221*court,w:.226,devant:616,derriere:722,pivot:670,rond:7,creux:3});
    const half=Math.min(elbow.zone,140);
    let previous;
    for(const v of [90,300,...kneeRows.map(k=>448+k*half),596,868]){
      const row=elbow.row(v);
      if(previous)band(source,previous,row,previous.v<300||v>600?565:614,previous.v<300||v>600?767:724,670);
      previous=row;
    }
    // The leather gathers inside the elbow.
    folds(elbow,631,PI-bend/2,bend/2-PI/2,.85*smooth((bend-.2)/.5),[[.05,0,21,11,1,1],[-.5,3,17,9,-1,.6],[.5,4,22,11,1,.8]],12,0);
    p.restore();
  }
  // The bent arm of the atlas, with its closed fist. The sleeve and the forearm turn around
  // the drawn elbow and share the round of leather that covers it.
  const elbow=[1446,383],shoulder=[1434,172],armScale=.25;
  let sleeves;
  const cutSleeves=()=>({upper:new Path2D('M1360 96H1510V383A46 46 0 0 1 1446 431A48 48 0 0 1 1412 417L1446 383L1396 338Z'),
    open:new Path2D('M1360 96H1510V383A46 46 0 0 1 1446 431A48 48 0 0 1 1412 417L1446 383L1360 383V330Z'),
    forearm:new Path2D('M1160 306H1392L1404 340L1446 335A48 48 0 0 1 1494 383A48 48 0 0 1 1446 431H1160Z'),
    cuff:new Path2D('M1257 306H1392L1404 340L1446 335A48 48 0 0 1 1494 383A48 48 0 0 1 1446 431H1249V398Z')});
  // Where the hand holds something, in the space of the torso, for the same two angles.
  function grip(angle,bend,x,y,reach=59){
    const across=1-.16*Math.max(0,Math.min(1,(bend-1.5)/.4)),f=bend-angle,upper=52.75,l=reach*across;
    return [x-upper*sin(angle)+l*sin(f)+6*cos(f),y+upper*cos(angle)+l*cos(f)-6*sin(f)];
  }
  function runningArm(angle,bend,x,y,ouverte=false){
    sleeves??=cutSleeves();
    const open=PI/2-bend,s=armScale;
    // The fist comes in front of the chest: the forearm is then seen slightly from the front.
    const across=1-.16*Math.max(0,Math.min(1,(bend-1.5)/.4));
    p.save();p.translate(x,y);p.rotate(angle);p.scale(-s,s);p.translate(-shoulder[0],-shoulder[1]);
    p.save();p.clip(open>0?sleeves.open:sleeves.upper);p.drawImage(source,1360,96,150,340,1360,96,150,340);p.restore();
    p.translate(elbow[0],elbow[1]);p.rotate(-open);p.scale(across,1);p.translate(-elbow[0],-elbow[1]);
    if(ouverte){
      // The open hand of the straight arm, slipped under the same cuff.
      p.save();p.translate(1256,369);p.rotate(PI/2);p.scale(.9,.84);p.translate(-631,-716);
      p.drawImage(source,582,704,81,152,582,704,81,152);p.restore();
      p.clip(sleeves.cuff);
    }else p.clip(sleeves.forearm);p.drawImage(source,1160,300,340,136,1160,300,340,136);
    p.restore();
  }
  // The torso bends along the spine: the chest follows the stride while the head stays level.
  // The long hair is cut out once, so that it can swing behind the jacket.
  // The bottom of the jacket is cut out too: it lifts and swings over its own dark lining.
  const torsoRows=[8,90,150,196,240,275,310,345,391,440,490,540,590,640,700,817],PX=.241;
  const maneColumns=[262,330,395,478],limit=(n,a,b)=>Math.max(a,Math.min(b,n));
  let body,mane,flap,cutKey;
  function cutHair(){
    if(cutKey===(signature??'atlas'))return;
    cutKey=signature??'atlas';
    const cut=(path,keep)=>{
      const [tile,mask]=[0,0].map(()=>Object.assign(document.createElement('canvas'),{width:500,height:830}));
      const c=tile.getContext('2d'),m=mask.getContext('2d');
      // Only the blurred shadow of the outline falls on the mask: the locks get a soft edge.
      m.shadowColor='#000';m.shadowBlur=keep?16:9;m.shadowOffsetX=2000;m.translate(-2000,0);m.fill(new Path2D(path));
      c.drawImage(source,0,0,500,830,0,0,500,830);
      c.globalCompositeOperation=keep?'destination-in':'destination-out';c.drawImage(mask,0,0);
      return tile;
    };
    const locks=cut('M330 150L318 236L326 300L338 350L346 430L344 520L346 560L352 596L362 618H520V120H350Z',true);
    // The locks continue under the jacket: no gap opens when they swing away from her back.
    mane=locks.cloneNode();
    const c=mane.getContext('2d');for(const x of [-54,-36,-18,0])c.drawImage(locks,x,0);
    body=cut('M392 176L372 250L362 320L360 430L354 520L338 584L332 650H520V150H420Z',false);
    const hem=new Path2D('M157 520H350V676L331 682L260 688L187 694L181 640L172 596L163 556Z');
    flap=body.cloneNode();
    const f=flap.getContext('2d'),b=body.getContext('2d'),lining=b.createLinearGradient(0,560,0,640);
    f.clip(hem);f.drawImage(body,0,0);
    lining.addColorStop(0,'#150d1500');lining.addColorStop(1,'#150d15');
    b.globalCompositeOperation='source-atop';b.fillStyle=lining;b.fill(hem);
  }
  // Position and rotation of each row of the drawing, from the belt up to the crown.
  function spine(chest,head){
    const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),turn=v=>mix(mix(head,chest,ease((v-250)/110)),0,ease((v-430)/300));
    const rows=[];let x=0,y=188,last=808;
    for(const v of [...torsoRows].reverse()){
      const a=turn((v+last)/2),d=(last-v)*.24;
      x+=d*sin(a);y-=d*cos(a);last=v;
      const r=turn(v);rows.unshift({v,cx:x,cy:y,turn:r,xx:-PX*cos(r),xy:-PX*sin(r),pivot:250});
    }
    return rows;
  }
  // drag, rise: how far the hair trails and lifts, or a function of the place along the hair (t) and
  // from the neck to the outer strands (c), each one a little later than the one before.
  function torso(rows,drag,rise){
    cutHair();
    const swing=typeof drag==='function'?drag:(t,c)=>[drag*(.86+.35*c),rise];
    let previous,lock;
    for(const row of rows){
      if(row.v<150||row.v>640)continue;
      const t=(row.v-150)/490,points=maneColumns.map((x,i)=>{
        const [pull,lift]=swing(t,i/3),sway=pull*t**1.5;
        return [row.cx+(x-row.pivot)*row.xx-sway*cos(row.turn),row.cy+(x-row.pivot)*row.xy-sway*sin(row.turn)-(lift+.16*Math.abs(pull))*t*t];
      });
      const next=maneColumns.slice(1).map((x,i)=>{
        const w=x-maneColumns[i],[a,b]=[points[i],points[i+1]];
        return {v:row.v,pivot:maneColumns[i],cx:a[0],cy:a[1],xx:(b[0]-a[0])/w,xy:(b[1]-a[1])/w};
      });
      if(lock)next.forEach((n,i)=>band(mane,lock[i],n,maneColumns[i],maneColumns[i+1]));
      lock=next;
    }
    for(const row of rows){
      if(previous)band(body,previous,row,72,467);
      previous=row;
    }
    // The hem follows the same air as the hair, but leather is heavier.
    const [pull,lift]=swing(.6,.4),front=limit(-.2*pull,-2.6,2.6),behind=limit(.26*pull,0,3.6),up=limit(.5*lift+.05*Math.abs(pull),-.3,2.8);
    previous=undefined;
    for(const row of rows){
      if(row.v<540||row.v>700)continue;
      const t=((row.v-540)/160)**1.5,ax=row.cx-93*row.xx+front*t,ay=row.cy-93*row.xy-.45*up*t,bx=row.cx+100*row.xx-behind*t,by=row.cy+100*row.xy-up*t;
      const next={v:row.v,pivot:157,cx:ax,cy:ay,xx:(bx-ax)/193,xy:(by-ay)/193};
      if(previous)band(flap,previous,next,155,352);
      previous=next;
    }
  }
  // The limbs behind the body stay in its shade: dark next to it, lighter further away.
  function shade(x,y){
    const g=p.createRadialGradient(x,y,14,x,y,165);
    g.addColorStop(0,'#150e209c');g.addColorStop(.45,'#170f2466');g.addColorStop(1,'#1c12244a');
    p.globalCompositeOperation='source-atop';p.fillStyle=g;p.fillRect(-230,-72,460,472);p.globalCompositeOperation='source-over';
  }
  // Follow a point of the drawing, given in the same space as the rigid torso.
  function attach(rows,x,y){
    const v=808-(188-y)/.24;let i=1;while(i<rows.length-1&&rows[i].v<v)i++;
    const a=rows[i-1],b=rows[i],t=(v-a.v)/(b.v-a.v),r=mix(a.turn,b.turn,t);
    return [mix(a.cx,b.cx,t)+x*cos(r),mix(a.cy,b.cy,t)+x*sin(r),r];
  }
  // Front and back views of the original Perfecto-v2 turnaround, only to cross the road or
  // to board the bus. Everywhere else she is drawn in profile. There is no view in between.
  const angles=new Image();angles.src='assets/hana/angles.webp';
  const views=[
    [44,138,[
      'M85 143 Q86 116 96 89 Q80 80 114 31 Q137 6 163 29 Q196 56 184 102 L198 144 L208 153 L188 214 L190 269 L211 323 L210 375 L73 374 L85 298 L92 262 L87 200 L69 153Z',
      'M76 147 Q62 147 55 223 L44 274 L31 363 L37 365 L33 401 L55 421 L51 396 L55 406 L54 366 L81 284 L90 187Z',
      'M200 146 Q217 147 219 218 L232 268 L246 364 L240 366 L245 404 L221 421 L225 399 L222 406 L222 363 L197 283 L189 190Z',
      'M87 306 L61 362 L64 438 L55 600 L61 654 Q43 695 74 719 L72 746 L115 747 L122 716 Q140 699 128 648 L137 371 L138 309Z',
      'M137 309 L139 399 L144 647 Q132 697 151 719 L161 746 L204 746 L199 720 Q229 704 214 645 L207 486 L216 367 L195 310Z']],
    [1120,141,[
      'M76 148 L92 140 L99 76 Q111 13 140 15 Q175 13 186 78 L196 140 L211 150 L190 233 L193 282 L214 342 L198 361 L69 359 L91 259 L88 205Z',
      'M80 146 Q60 151 57 225 L47 277 L32 365 L37 366 L33 404 L55 420 L51 403 L56 410 L55 365 L83 279 L91 194Z',
      'M202 147 Q221 147 225 227 L249 364 L243 365 L249 399 L226 420 L230 400 L225 407 L226 366 L198 279 L189 191Z',
      'M87 295 L62 361 L69 485 L64 648 Q51 699 75 728 L75 745 L124 746 L132 716 L140 689 L135 647 L142 403 L144 296Z',
      'M142 296 L144 414 L151 644 Q137 706 161 724 L162 744 L209 745 L208 725 L226 690 L218 644 L211 493 L223 370 L195 293Z']]
  ];
  const U=730/400;
  let crossingLooks=[],crossingKey;
  function cutView(view,look,dyes,skins){
    const id=[look.hair,look.skin,look.dye].join('/');
    if(crossingKey!==id){crossingLooks=[];crossingKey=id}
    if(crossingLooks[view])return crossingLooks[view];
    const [left,cx,masks]=views[view],behind=view===1;
    const tile=document.createElement('canvas');tile.width=262;tile.height=767;
    const c=tile.getContext('2d',{willReadFrequently:true});
    c.drawImage(angles,left,0,350,1024,0,0,262,767);
    if(location.protocol!=='file:'){
      const pixels=c.getImageData(0,0,262,767),a=pixels.data;
      const hair=[null,[1.29,.87,.61],[2,1.55,.9],[1.5,1.11,1.9],[1.96,1.04,1.34]][look.hair];
      for(let i=0;i<a.length;i+=4){
        const x=i/4%262,y=Math.floor(i/1048),hand=y>=364&&y<425&&(x<57||x>217);
        const skin=hand||!behind&&y<145&&a[i]>85&&a[i]-a[i+1]>20;
        const lock=y<142||y<(behind?222:184)&&Math.abs(x-cx)<44&&a[i]<68;
        const tone=skin?skins[look.skin]:lock?hair:y<306?dyes[look.dye]:null;
        if(tone){
          const lum=.28*a[i]+.59*a[i+1]+.13*a[i+2]+11;
          for(let k=0;k<3;k++)a[i+k]=skin?a[i+k]*tone[k]:.36*a[i+k]+lum*.64*tone[k];
        }
      }
      c.putImageData(pixels,0,0);
    }
    const parts=masks.map(d=>{
      const part=tile.cloneNode(),pen=part.getContext('2d');
      pen.clip(new Path2D(d));pen.drawImage(tile,0,0);return part;
    });
    return crossingLooks[view]={cx,parts};
  }
  function depthPose(move,phase,rain,look,dyes,skins){
    const {back,weight}=move,deep=.46*U,pace=move.pace||0,forward=back?-1:1;
    const {cx,parts}=cutView(back?1:0,look,dyes,skins);
    const bob=weight*(2.9+pace*3)*(1+cos(phase*2-.45)),shift=weight*(5-pace)*sin(phase-.24);
    p.save();p.scale(400/730,400/730);p.translate(-cx,-17);
    function step(side){
      const theta=phase+(side<0?PI:0),swing=cos(theta)*weight;
      // The same planted feet as in profile, seen along the line of travel.
      const [ax,ay]=ankle(theta,pace);
      const knee=Math.max(0,sin(theta))**2*weight*(1+pace*.6);
      const footY=forward*ax*deep*weight-(383-ay)*U*.55*weight,pivot=cx+side*43;
      const rows=[[296,shift,bob],[351,shift,bob],[483,shift*.5-side*knee*4,bob*.5+footY*.42-knee*17],
        [555,shift*.28-side*knee*4.6,footY*.62-knee*12],[680,0,footY],[751,0,footY]];
      let prev;
      for(const [v,dx,dy] of rows){
        const row={pivot,v,cx:pivot+dx,cy:v+dy,xx:1+forward*.037*swing*Math.max(0,(v-346)/400),xy:0};
        if(prev)band(parts[side<0?3:4],prev,row,4,255);
        prev=row;
      }
    }
    const first=forward*cos(phase)>0?-1:1;
    step(first);step(-first);
    p.translate(shift,bob);p.translate(cx,299);p.rotate(.018*weight*sin(phase));p.translate(-cx,-299);
    p.drawImage(parts[0],0,0);
    for(const side of [-1,1]){
      if(rain&&side===1)continue;
      const swing=side*weight*cos(phase-.15)*forward;
      const sx=cx+side*62;
      p.save();p.translate(sx,164);p.rotate(-side*(.053+.03*pace)*swing);
      p.scale(1+.045*swing,1-.056*swing-.13*pace*weight);
      p.drawImage(parts[side<0?1:2],-sx,-164);p.restore();
    }
    p.restore();
    return {image:surface,hip:190+bob*.54,lean:0};
  }
  // What the hands hold, and the light of the phone on her face. See gestes.js.
  function tient(g,near,x,y){
    if(!g?.objet)return;
    if(g.objet.id==='cadeau'){
      const [nx,ny]=grip(near[0],Math.max(near[1],.3),x,y,72);
      window.KoreaGestes.objet(p,g.objet,nx+2,ny-13);return;
    }
    window.KoreaGestes.objet(p,g.objet,...grip(...near,x,y));
  }
  function lueur(g,rows){
    if(!(g?.lueur>.01))return;
    const [x,y]=attach(rows,33,57),glow=p.createRadialGradient(x,y,1,x,y,30);
    glow.addColorStop(0,'#bfe2ff');glow.addColorStop(1,'#bfe2ff00');
    p.save();p.globalCompositeOperation='source-atop';p.globalAlpha=.2*g.lueur*(g.nuit??0);p.fillStyle=glow;p.fillRect(x-36,y-36,72,72);p.restore();
  }
  const pris=(g,nom,valeur)=>g?valeur.map((n,i)=>mix(n,g[nom][i],g.tient[nom])):valeur;
  // Cafe actions use the exact same textured limbs, hair, outfit and
  // recolouring as the walking rig. Local feet remain planted through poses.
  function cafePose(action,g=null){
    const sitting=action.kind==='sit',amount=sitting?Math.max(0,Math.min(1,action.amount)):0;
    const t=action.time||0,breathe=sin(t*1.7);
    const pulse=(from,to,fade)=>Math.max(0,Math.min(1,(t-from)/fade,(to-t)/fade));
    const set=action.kind==='coffee'?pulse(0,2.4,.35):0;
    const extract=action.kind==='coffee'?pulse(1.7,5.1,.45):0;
    const collect=action.kind==='coffee'?pulse(4.65,6.45,.35):0;
    const reach=Math.max(set,extract*.36,collect*.82);
    const turn=.035*sin(t*4)*reach;
    // assise : la hauteur des hanches sur ce siège. pieds : de combien elle les pose plus haut, sur la barre d'un tabouret.
    const hip=mix(188.6,action.assise??270,amount)+breathe*.55,sol=383-(action.pieds||0)*amount;
    const lean=mix(.025,.055,amount)+reach*.045;
    leg([mix(-11,67,amount),sol,0],hip,-3,lean);
    function upper(){p.save();p.translate(0,hip);p.rotate(lean);p.translate(0,-188);}
    upper();arm(mix(.05,-.38,amount)-reach*(.52+turn),mix(.09,.85,amount)+reach*.55,7,88);p.restore();
    shade(0,hip-30);
    leg([mix(12,89,amount),sol,0],hip,3,lean);
    const back=spine(0,g?g.tete*g.poids:0);
    upper();torso(back,0,0);lueur(g,back);
    const nearAngle=mix(.04,-.42,amount)-reach*(1.04+turn)-.27*set+.16*collect;
    const bend=mix(.09,.84,amount)+reach*(.54+.08*sin(t*4))+.28*collect;
    const near=pris(g,'pres',[nearAngle,bend]);
    tient(g,near,-11,88);arm(...near,-11,88,g?.tient.pres,g?.main==='ouverte');p.restore();
    return {image:surface,hip,lean};
  }
  // On the kick scooter: trottinette.js gives the feet, the hands, the hips and the helmet.
  function monturePose(m){
    const T=window.KoreaTrottinette,G=window.KoreaGestes,{hip,shift,lean,tete}=m,c=cos(lean),s=sin(lean),back=spine(0,tete);
    const inside=([x,y])=>[(x-shift)*c+(y-hip)*s,188-(x-shift)*s+(y-hip)*c],outside=(x,y)=>[shift+x*c-(y-188)*s,hip+x*s+(y-188)*c];
    // The helmet goes from the handlebar to her head. The nearer hand carries it by its rim.
    const [hx,hy,hr]=attach(back,0,30),head=outside(hx,hy),k=m.casque,hook=T.CROCHET;
    const helmet=[mix(hook[0],head[0],k)+20*sin(PI*k)*(1-.4*k),mix(hook[1],head[1],k),mix(hook[2],lean+hr,k)];
    const rim=[helmet[0]+15*cos(helmet[2])-9*sin(helmet[2]),helmet[1]+15*sin(helmet[2])+9*cos(helmet[2])];
    function limb(side,[x,y,weight],rest,carry=0){
      const [sx,sy]=side==='pres'?[-11,88]:[7,88],goal=inside([mix(x,rim[0],carry),mix(y,rim[1],carry)]);let aim=[...goal],angles;
      for(let i=0;i<4;i++){
        angles=G.vers(aim[0],aim[1],59,side);const g=grip(...angles,sx,sy);
        aim=aim.map((n,j)=>n+Math.max(-9,Math.min(9,goal[j]-g[j])));
      }
      angles=angles.map((n,i)=>mix(rest[i],n,weight));const [X,Y]=attach(back,sx,sy);
      if(weight>.35)runningArm(...angles,X,Y);else arm(...angles,X,Y,weight);
    }
    const upper=()=>{p.save();p.translate(shift,hip);p.rotate(lean);p.translate(0,-188);};
    leg(m.loin,hip,-2,lean,shift);
    upper();limb('loin',m.mains.loin,[.036,.1]);p.restore();
    shade(shift,hip-30);
    // She gets on and off from the pavement: her foot passes over the deck, then the deck hides it.
    if(m.dessous)leg(m.pres,hip,2,lean,shift);
    T.profil(p,m);
    if(!m.dessous)leg(m.pres,hip,2,lean,shift);
    upper();torso(back,m.meche,m.souleve);p.restore();
    T.casque(p,...helmet);
    upper();limb('pres',m.mains.pres,[.074,.1],m.tient);p.restore();
    return {image:surface,hip,lean,shift,flight:0,box:boxMonture};
  }
  function pose({look,dyes,skins,phase,moving,run,jump,rain,time,vertical,movement,action}){
    source=material(look,dyes,skins);
    const monture=movement?.monture;surface=surfaces[monture?1:0];p=surface.getContext('2d');
    p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,surface.width,surface.height);
    p.setTransform(2,0,0,2,460,monture?144:0);
    if(monture)return monturePose(monture);
    // A gesture only plays on the ground, in profile. It fades as soon as she does something else.
    const g=movement?.geste&&!(movement.air>.01)?movement.geste:null;
    if(action)return cafePose(action,g);
    if(movement?.turn>.5&&angles.naturalWidth)return depthPose(movement,phase,rain,look,dyes,skins);
    const weight=movement?.weight??Number(moving);
    const pace=movement?.pace??Number(run);
    const air=movement?.air??Number(jump);
    const impact=movement?.landing??0;
    const {foulee:size=1,elan=0,frein:brake=0,bras:open=0,bascule=0,meche=0,pointes=meche,nuque=0,souffle=0,respire=time*1.93}=movement||{},grow=Math.min(1,size*size);
    const breath=sin(respire),double=2*phase;
    // Setting off, the hips go ahead of the feet. Braking, they stay behind and sink.
    const shift=(20*elan-9*brake)*(1-air)+(g?g.bassin*g.poids:0);
    const beat=weight*cos(phase-.19);
    const pelvis=(3.8-.3*pace)*cos(phase-.08)*weight*(1-air);
    const twist=mix(4,8,pace)*Math.min(1,size)*beat*(1-air);
    // Walking, the hips are highest over the straight leg. Running, they are lowest there:
    // the bent leg stores the landing, then throws the body into its short flight.
    const rest=188.4+(.5+1.3*souffle)*breath;
    const walkHip=193.7+3.9*cos(double-.377),runHip=198.7+7.1*cos(double-2.073);
    let hip=mix(mix(rest,rest+(mix(walkHip,runHip,pace)-rest)*grow,weight),196,air)+12*impact+(9*brake+8*elan*(1-weight))*(1-air);
    const tuck=1-vertical**2;
    function foot(angle,rest,flight){
      const step=ankle(angle,pace);
      return step.map((n,i)=>mix(mix(rest[i],n,weight),flight[i],air));
    }
    // Planted feet come from demarche.js, already fixed to the ground. Only a jump leaves them.
    const pieds=movement?.pieds;
    const leap=[[50+22*tuck,366-30*tuck,-.12+.19*vertical],[-69-29*tuck,356-44*tuck,.51+.27*tuck]];
    const near=pieds?pieds.near.map((n,i)=>i>2?n*(1-air):mix(n,leap[0][i],air)):foot(phase,[12,383,0],leap[0]);
    const far=pieds?pieds.far.map((n,i)=>i>2?n*(1-air):mix(n,leap[1][i],air)):foot(phase+PI,[-11,383,0],leap[1]);
    if(g){
      // Heel or toe up: the sole rolls on the part that stays down, like every planted foot.
      hip-=g.haut*g.poids;
      const still=g.poids*(1-weight),roll=(foot,r)=>{if(Math.abs(r*=still)<.001)return;const bend=souplesse(r),[x,y]=appui(r,bend);foot[2]+=r;foot[0]+=x;foot[1]+=y;foot[4]=bend;};
      roll(near,g.talon);roll(far,g.talonLoin);
      const lift=r=>{r=Math.max(0,r)*still;return Math.max(0,-appui(r,souplesse(r))[1]);};
      hip-=Math.min(lift(g.talon),lift(g.talonLoin));
    }
    // Lower the pelvis when the feet are far apart, so that neither leg stretches.
    if(pieds)for(const [x,y] of [[near[0]-pelvis-shift,near[1]],[far[0]+pelvis-shift,far[1]]])hip=Math.max(hip,Math.min(hip+18*(1-air),y-Math.sqrt(Math.max(0,38300-x*x))));
    // She leans into an acceleration and sits back to brake, like anyone who has to push the ground.
    const drive=(Math.max(-.1,Math.min(.17,.55*(movement?.drive||0)))*(1-Math.max(elan,brake))+bascule)*(1-air);
    const lean=mix(mix(.006*breath,mix(.035,.2,pace)+mix(.014,.022,pace)*sin(double-.39),weight),.13-.06*vertical,air)+.076*impact+drive+(g?g.buste*g.poids:0);
    // Each arm answers the leg on its side: back when that leg reaches forward. Running, the
    // elbow stays folded and the upper arm never swings ahead of the chest.
    function reach(angle,still,flight,balance){
      const w=mix(Math.min(1,size),1.12,elan),step=cos(angle+.1),dash=cos(angle+.35);
      // The forearm hangs from the elbow: it follows the upper arm a moment later.
      const walk=[.045+.33*w*step,.34-.18*w*cos(angle-.42)],run=[.36+.46*w*dash,1.67-.22*w*cos(angle+.15)];
      // Braking keeps the elbows bent close to her sides. The arms come down slowly once she has stopped.
      const gait=walk.map((n,i)=>mix(n,run[i],pace));
      if(open>.001)return gait.map((n,i)=>mix(mix(mix(still[i],n,weight),balance[i],open),flight[i],air));
      return gait.map((n,i)=>mix(mix(still[i],n,weight),flight[i],air));
    }
    const idle=.024*sin(time*1.5),aloft=mix(.95,1.5,pace);
    const nearArm=pris(g,'pres',reach(phase,[.074+idle,.1],[.84-.19*vertical,aloft],[.3,.86]));
    let farArm=reach(phase+PI,[.036-idle,.1],[-.27+.19*vertical,aloft],[.15,.88]);
    // Walking and waving, the other arm keeps its swing.
    if(g&&weight<.5)farArm=pris(g,'loin',farArm);
    // The neck absorbs the lean and the bounce. The eyes stay on the horizon, and the head answers
    // each landing a moment after the body.
    const back=spine(.12*lean-.02*souffle*breath,-.86*lean+nuque*(1-air)+weight*mix(.013,.026,pace)*sin(double-1.55)+(g?g.tete*g.poids:0));
    // The hair trails behind her and keeps falling when she already rises. The movement runs down
    // the strands, and the outer ones swing later and wider.
    const push=16*Math.max(-.05,drive-bascule);
    const hair=(t,c)=>{
      const late=.95*(t-.65)+.75*(c-.4);
      return [(.6*sin(time*1.3-late)+weight*mix(2.2+3.1*cos(double-1.6-late),8.5+4.5*cos(double-1.2-late),pace)*(1-air)+7*air+push+mix(meche,pointes,.25+.65*c))*(.84+.4*c),
        -weight*mix(1.5,4.2,pace)*grow*sin(double-2.4-late)*(1-air)+13*air*vertical];
    };
    // Shadow the limbs behind the pelvis before drawing the near side.
    leg(far,hip,-pelvis,lean,shift);
    function upper(){
      p.save();p.translate(shift,hip);p.rotate(lean);p.translate(0,-188);
    }
    // The shoulders sink a little when a foot lands.
    const heave=1.7*souffle*breath-weight*(1-pace)*1.1*cos(double-1);
    if(!rain){
      const [x,y]=attach(back,7+twist,88-heave);
      upper();arm(...farArm,x,y,g?.tient.loin,g?.main==='ouverte');
      if(g?.bol)window.KoreaGestes.objet(p,{id:'bol',alpha:g.bol,t:time},...grip(...farArm,x,y));
      p.restore();
    }
    shade(shift,hip-30);
    leg(near,hip,pelvis,lean,shift);
    upper();
    torso(back,hair);
    // A small silver hoop follows the head.
    const [ex,ey,er]=attach(back,-6,41.7);
    p.strokeStyle='#e7c1ad';p.lineWidth=.68;p.beginPath();
    p.ellipse(ex,ey,1.3,2.1,er+beat*.17,0,tau);p.stroke();
    lueur(g,back);
    const [x,y]=attach(back,-11-twist,88-heave);
    tient(g,nearArm,x,y);
    arm(...nearArm,x,y,g?.tient.pres,g?.main==='ouverte');
    p.restore();
    // Height of the lower sole above the ground, for the shadow.
    const sole=([,y,r,,bend=0])=>383+appui(r,bend)[1]-y;
    return {image:surface,hip,lean,shift,flight:Math.max(0,Math.min(1,Math.min(sole(near),sole(far))/13))};
  }
  window.HanaMoon={sheet,angles,pose,box,gaits,stride,ankle,souplesse,appui,pliure,fabricBand};
})();
