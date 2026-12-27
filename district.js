(() => {
  'use strict';
  // A continuation of the same scroll, in the original 1080-unit reference frame.
  const extra=1, crossing=10660, stage=11970;
  const {sin,cos,PI}=Math, clamp=u=>Math.max(0,Math.min(1,u));
  const ease=u=>clamp(u)**2*(3-2*clamp(u));
  const art=Object.fromEntries(['blocks','district','fest','work','walkdog','delivery','dance'].map(name=>
    [name,Object.assign(new Image(),{src:(['blocks','district','fest'].includes(name)?'assets/':'assets/visages/')+(name==='dance'?'life/dance-poses':'festival/'+name)+'.webp'})]));
  // Les immeubles de derrière, fenêtres éteintes et béton au soleil.
  const blocsJour=Object.assign(new Image(),{src:'assets/festival/blocks-jour.webp'});
  const cells={
    blocks:[[22,6,472,977],[526,8,466,975],[1021,15,497,970]],
    district:[[12,97,496,382],[511,41,520,438],[1119,61,356,420],[7,590,494,380],[515,567,503,406],[1031,548,497,428]],
    fest:[[31,13,710,480],[791,264,718,230],[24,529,766,473],[840,512,635,497]],
    walkdog:[[27,5,457,470,158],[580,5,398,470,78],[1117,5,381,470,80],[31,518,451,473,158],[580,517,403,473,83],[1064,518,445,472,144]],
    work:[[175,3,114,431,51],[604,3,174,431,53],[997,8,230,426,55],[1423,35,238,399,54],[145,442,135,437,62],[533,593,231,286,70],[1031,442,156,437,55],[1400,443,248,436,114]],
    delivery:[[18,30,693,657],[732,16,697,692],[1482,201,690,486]],
  };
  let prepared,shadows,quests=0,sceneLight={},lamps=[];
  // The semitransparent white matte of the lighting rig must not obscure the street.
  function rig(){
    if(!prepared){
      prepared=document.createElement('canvas');
      const w=prepared.width=art.fest.naturalWidth,h=prepared.height=art.fest.naturalHeight;
      const pen=prepared.getContext('2d');
      pen.drawImage(art.fest,0,0);
      const frame=pen.getImageData(0,0,w,h);
      for(let j=3;j<frame.data.length;j+=4)frame.data[j]=255*ease((frame.data[j]-225)/23);
      pen.putImageData(frame,0,0);
    }
    return prepared;
  }
  function draw(c,name,index,x,y,h,lean=0,dir=1){
    if(!art[name].naturalWidth)return;
    const [sx,sy,sw,sh,p=sw/2]=cells[name][index];
    c.save();c.translate(x,y);c.rotate(lean);c.scale(dir*h/sh,h/sh);
    const source=name==='blocks'?StreetGlass.distant(art.blocks):name==='fest'?rig():art[name];
    c.drawImage(source,sx,sy,sw,sh,-p,-sh,sw,sh);
    const part=name==='blocks'?KoreaLumiere.jour(sceneLight):0;
    if(part>.02){c.globalAlpha=part;c.drawImage(blocsJour,sx,sy,sw,sh,-p,-sh,sw,sh);c.globalAlpha=1;}
    if(name==='blocks'){
      if(!shadows){
        shadows=document.createElement('canvas');
        shadows.width=art.blocks.naturalWidth;shadows.height=art.blocks.naturalHeight;
        const pen=shadows.getContext('2d');
        pen.filter='brightness(.47) saturate(.82) hue-rotate(15deg)';
        pen.drawImage(StreetGlass.distant(art.blocks,1),0,0);
        pen.filter='none';pen.globalCompositeOperation='source-atop';
        pen.fillStyle='#15385859';pen.fillRect(0,0,shadows.width,shadows.height);
      }
      c.globalAlpha=clamp(.17*(1-part)+sceneLight.night*.5+sceneLight.wet*.17);
      c.drawImage(shadows,sx,sy,sw,sh,-p,-sh,sw,sh);
    }
    c.restore();
  }
  function line(c,x,y,u,v,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function ellipse(c,x,y,r,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2);c.fill();
  }
  function label(c,value,x,y,px,color){
    c.fillStyle=color;c.font='bold '+px+'px "Malgun Gothic", sans-serif';c.textAlign='center';c.fillText(value,x,y);
  }
  function progress(count){quests=count;}
  // Bannière et bouquets choisis par le joueur, visibles sur la scène de la rue.
  let decor={},jour=1;
  function decorate(choices,day=jour){decor=choices;jour=day;}
  // Buildings share the ground plane and depth transformation of backstreet pedestrians.
  // Position, perspective scale, elevation, height before projection.
  const lots=[
    [1170,.47,0,1610],[2900,.465,1,1520],[3850,.48,2,1750],[5370,.47,0,1570],
    [6800,.465,1,1680],[7660,.475,2,1540],[9270,.47,0,1700],[10180,.475,2,1540],
    [11540,.47,1,1530],[13840,.47,2,1740],[14690,.48,1,1510],
    [12550,.605,0,1470]
  ];
  function layer(c,lane,camera,view,eye,front,t,light,shade,glow){
    const center=camera+view/2,X=(u,s)=>center+(u-center)*s,Y=s=>eye+(front-eye)*s;
    const visible=(x,w)=>x+w>camera&&x-w<camera+view;
    if(!lane)resetLights(light);
    for(const [u,s,id,size] of lots){
      const x=X(u,s),y=Y(s),h=size*s;
      if((s>.49?1:0)!==lane||!visible(x,h*.27))continue;
      shade(c,x,y,h*.33,13,.83);
      draw(c,'blocks',id,x,y,h);
      // Window light switches on by apartment, tied to the time of day.
      const windows=[[[.32,.56],[.28,.72],[.29,.40]],[[.36,.34],[.39,.51],[.32,.68]],[[.32,.28],[.28,.44],[.3,.62]]][id];
      for(const [a,b] of windows){
        const p=clamp(4*(light.night-.31-.26*sin(u*b)));
        glow(c,x+(a-.5)*h*.48,y-h*(1-b),h*.079,h*.063,'#ffb04e',.05*light.night+.66*p);
      }
    }
    if(lane===0&&(light.morning||light.wet||light.night)){
      const air=c.createLinearGradient(0,-90,0,750);
      air.addColorStop(0,'#1c314500');air.addColorStop(1,light.morning?'#d9ecee':'#142c46');
      c.save();c.globalAlpha=.31*light.morning+.18*light.wet+.23*light.night;
      c.fillStyle=air;c.fillRect(camera,-90,view,840);c.restore();
    }
    if(lane===2){
      for(const [u,id,size,s] of [[9850,5,232,.74],[11445,5,233,.77],[12920,5,255,.72]]){
        const x=X(u,s);
        if(visible(x,195)){
          const base=Y(s),height=size*s;
          shade(c,x,base,128,10,.53);draw(c,'district',id,x,base,height);
          // Printed access notice on the stone lintel, no gameplay prompt.
          c.save();c.translate(x,base-height*.392);
          c.fillStyle='#28313a';c.fillRect(-49,-10,98,20);
          label(c,'B1  관계자 외 출입금지',0,4,10,'#e8dbc1');c.restore();
        }
      }
      for(const [u,kind] of [[10920,'sedan'],[14080,'suv']]){
        const s=.72,x=X(u,s);
        if(visible(x,230))window.KoreaStreetLife.parked(c,kind,x,Y(s),s,light);
      }
    }
  }

  // Time at the stop line, in a 32 s cycle. Allow the last vehicle to clear the
  // zebra before red. Integrate a constant deceleration and launch for each stop.
  const phase=t=>((t+3)%32+32)%32;
  function travel(time,start,dir,rate,world,margin,half){
    const target=(dir===1?crossing:world-crossing)+margin-215-half;
    const arrival=start+target/rate;
    const plan=window.KoreaCrossing.stop(time,arrival,'main'+dir);
    const distance=rate*(time-start-plan.lost),speed=rate*plan.ratio;
    return {distance,speed,braking:plan.brake,reserved:plan.reserved,x:dir===1?distance-margin:world+margin-distance};
  }
  function resetLights(light){
    sceneLight=light;lamps.length=0;
  }
  function registerLight(x,color,power,radius=237,front=false,span=0){
    lamps.push({x,rgb:parseInt(color.slice(1),16),power,radius,front,span});
  }
  function illumination(x,road=false,halfWidth=0){
    // Smooth inverse falloff at each source. Blend directions through the
    // overlap so that an actor never jumps from a left to a right shadow.
    let total=0,offset=0,r=0,g=0,b=0,back=0;
    for(const light of lamps){
      if(road&&light.front)continue;
      const d=x-light.x,radius=light.radius+halfWidth;
      if(Math.abs(d)>=radius+light.span)continue;
      // Wide vitrines illuminate the full frontage. The effective source
      // follows the pedestrian along the glass, then recedes at either end.
      const dx=d-(light.span?light.span*Math.tanh(d/light.span):0);
      const edge=Math.max(0,Math.abs(d)-light.span);
      const amount=light.power*ease(1-edge/radius);
      const weight=amount*amount,rgb=light.rgb;
      total+=weight;offset+=dx*weight;
      back+=weight*(light.front?-1:1);
      r+=(rgb>>16)*weight;g+=((rgb>>8)&255)*weight;b+=(rgb&255)*weight;
    }
    if(total<1e-10)return null;
    const alpha=.215*Math.tanh(Math.sqrt(total)/.215)*(window.KoreaSigns?.isSoft?.()?.6:1);
    const color='#'+[r,g,b].map(n=>Math.round(n/total).toString(16).padStart(2,'0')).join('');
    return {color,alpha,origin:x-offset/total,depth:back/total};
  }
  function roadLight(x,dir,half){
    if(sceneLight.night||sceneLight.wet)registerLight(x+dir*(half+123),'#ffda90',.065*sceneLight.night+.045*sceneLight.wet,236,true);
  }

  function pavement(c,camera,view,t,l,glow,shade){
    c.save();
    const inFrame=(x,r)=>x+r>=camera&&x-r<=camera+view;
    for(let i=0;i<30;i++){
      const x=175+i*496+sin(i*17)*155;
      if(!inFrame(x,225)||Math.abs(x-crossing)<440)continue;
      const y=1001+(i*97)%188;
      for(let k=0;k<8;k++){
        line(c,x+k*18,y+sin(k*23+i)*5,x+k*18+18,y+sin((k+1)*23+i)*5,'#0e1a2e77',1.6);
      }
      if(i%3===0){
        ellipse(c,x,y,44,14,'#142130bb');ellipse(c,x,y,40,12,'#82756688');
        ellipse(c,x,y,37,11,'#232f40ce');
        for(let k=-3;k<=3;k++)line(c,x+k*9-6,y-7,x+k*9+5,y+7,'#a695725f',2);
      }
      if(i%6===1){
        // « Doucement », écrit pour les conducteurs de la voie du fond, qui roulent vers la gauche.
        c.save();c.translate(x+20,1027);c.scale(1,.47);c.rotate(-PI/2);label(c,'천천히',0,0,59,'#f2ebce89');c.restore();
      }
      if(l.damp>.01){
        c.save();c.globalAlpha=l.damp;
        for(let j=0;j<14;j++){
          const a=x-83+j*12,b=y+18+sin(j*.37+i)*4;
          ellipse(c,a,b,25+sin(i*j)*11,6+sin(j)*3,'#9bcae51b');
          line(c,a,b+sin(j+t*1.6),a+14+sin(j*3)*11,b,'#ffeabd8f',1.3);
        }
        c.restore();
      }
    }
    if(inFrame(crossing,380)){
      const x=crossing;
      window.KoreaCrossing.road(c,x,981,false,l);
      window.KoreaStreetLife.enqueue(949,()=>window.KoreaCrossing.poles(c,x,949,false,l));
    }
    for(const u of [2250,4870,8120,13950]){
      if(!inFrame(u,640))continue;
      for(let i=0;i<24;i++)shade(c,u+sin(i*24)*288+sin(t*.72+i)*l.wind*10,860+cos(i*13)*36,80,11,.16);
      for(let j=0;j<9;j++){
        const v=t*(.34+.009*j)+j*12;
        const x=u+(v%5)*157-380+16*sin(v*4),y=919+sin(j*6)*21-27*l.wind*Math.abs(sin(v*6));
        ellipse(c,x,y,5.5,1.2+Math.abs(2*cos(v*5)),j%3?'#dda85c':'#93a257');
      }
    }
    c.restore();
  }

  // Pixel coordinates on the original dancer sheet. Keep the same face,
  // jacket and denim throughout the routine. Cache each joint's texture.
  let costume;
  function cutCostume(){
    function piece(path){
      const canvas=document.createElement('canvas');
      canvas.width=420;canvas.height=712;
      const pen=canvas.getContext('2d');
      pen.clip(new Path2D(path));
      pen.drawImage(art.dance,650,0,420,710,0,0,420,710);
      return canvas;
    }
    const head=piece('M65 117L84 71L86 0H178L181 75L202 119L167 143L149 135L126 130L99 115Z');
    const body=piece('M73 122L119 108L160 108L203 131L193 184L218 257L178 289L177 311L93 311L93 282L78 269L71 225L60 160Z');
    // Reconstruct the small area behind the arm in the original pose.
    const b=body.getContext('2d');
    b.save();b.clip(new Path2D('M72 119L123 139L151 152L179 133L193 158L183 208L190 246L85 252L69 182Z'));
    b.drawImage(art.dance,736,232,100,42,82,135,107,117);
    b.drawImage(art.dance,782,229,37,48,115,126,56,123);
    b.restore();
    return {head,body,
      upper:piece('M164 131Q178 110 223 124L270 136L270 187L224 199L196 193L170 172Z'),
      sleeve:piece('M229 134Q253 125 270 135L309 123L311 184L277 197L239 190Q222 167 229 134Z'),
      hand:piece('M300 148H420V225H317L308 180L300 175Z'),
      left:piece('M0 278L144 282L146 381L127 417L139 711H0Z'),
      right:piece('M139 282L216 270L293 389L302 711H155L134 403L135 363Z')};
  }

  // Local shoulder and forearm angles for a sixteen-count combination.
  // Interpolation continues across the seam with matching angular velocity.
  const steps=[
    [1.2,1.78,1.31,1.62],[.51,.06,1.04,2.38],[-.31,-.44,.58,2.51],
    [-1.03,-1.52,1.2,1.84],[-.17,-1.62,.32,-1.23],[.81,-1.41,.63,-1.52],
    [1.16,-.64,.17,.04],[1.36,1.24,-.58,-.74],
    [1.42,1.85,-1.32,-1.58],[.18,.71,-.92,-1.59],[-.69,-1.12,-.49,-1.1],
    [.04,-1.77,.04,-1.68],[.97,-1.22,.84,-1.43],[.38,.67,.34,.45],
    [.22,1.69,.13,1.62],[1.38,2.29,1.31,2.57]
  ];
  // Each pair of beats moves one foot while the other supports the body.
  const marks=[[0,-49,7,-23,14,-37,4,-33],[-14,12,-30,3,-47,0,-38,12]];
  function angle(beat,index){
    const i=Math.floor(beat),f=beat-i;
    const a=steps[(i+15)&15][index],b=steps[i&15][index];
    const d=steps[(i+1)&15][index],e=steps[(i+2)&15][index];
    return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)));
  }
  function dancer(c,t,mounted,finished){
    if(!art.dance.naturalWidth)return;
    const cloth=costume??=cutCostume();
    const beat=t*112/60,phase=PI*beat;
    const hip=43*cos(phase)+16*sin(phase*.5);
    const dip=4+11*cos(2*phase-.65)+9*sin(phase*.5);
    const lean=-.036*cos(phase-.48)+.081*sin(phase*.5-.4);
    // Both decks have different depths. Stay on the deck between the
    // amplifier cases and the front lip, clear of the concert guitarist.
    const x=stage+(finished?80:0),floor=mounted?787:794;
    c.save();c.translate(x,floor);c.scale(.257,.257);
    ellipse(c,hip*.34,0,144,16,'#24163442');
    for(const s of [-1,1]){
      const f=beat+.5+(s>0?1:0),count=Math.floor(f/2);
      const p=clamp(f-count*2),travel=ease(p);
      const marksForFoot=marks[s>0?1:0];
      const tap=s*(marksForFoot[count&7]*(1-travel)+marksForFoot[(count+1)&7]*travel);
      const lift=sin(PI*p)**2*((count&3)===2?77:(count&1)?21:40);
      const knee=hip*.5+tap*.5+s*(dip*.46+.15*lift-27)+9*sin(phase-.6);
      const pivot=s<0?62:223;
      ellipse(c,pivot-139+tap,0,43-lift*.29,8,'#1f14264d');
      const rows=[[264,hip,dip],[322,hip,dip],[372,hip*.88+tap*.12,dip*.85-lift*.12],
        [445,knee,dip*.42-lift*.56],[489,knee,dip*.36-lift*.64],
        [571,.40*knee+.60*tap,dip*.18-lift*.8],[642,tap,-lift],[710,tap,-lift]];
      let prev;
      for(const [v,dx,dy] of rows){
        const row={pivot,v,cx:pivot-139+dx,cy:v-706+dy,xx:1,xy:0};
        if(prev)HanaMoon.fabricBand(c,s<0?cloth.left:cloth.right,prev,row,0,304);
        prev=row;
      }
    }
    c.translate(hip,dip-410);c.rotate(lean);c.translate(-139,-296);
    c.drawImage(cloth.body,0,0);
    c.save();c.translate(136,113);c.rotate(-lean*.48+.048*sin(phase-.85));
    c.drawImage(cloth.head,-136,-113);c.restore();
    for(const s of [-1,1]){
      const i=s<0?0:2,upper=angle(beat,i),lower=angle(beat-.12,i+1);
      const roll=.24*sin(phase-.67)*s+.14*sin(2*phase-1.1);
      c.save();c.translate(139+s*54,157+s*4*sin(phase));c.scale(s,1);
      c.rotate(upper);c.drawImage(cloth.upper,-191,-155);
      c.translate(57,6);c.rotate(lower-upper);
      c.drawImage(cloth.sleeve,-248,-161);
      c.translate(56,3);c.rotate(roll);
      c.drawImage(cloth.hand,-304,-164);c.restore();
    }
    c.restore();
  }

  function festival(c,t,light,shade,glow){
    const {figure,enqueue,groove,tenue}=window.KoreaStreetLife,S=window.KoreaPetiteScene,{nom,public:gens}=S.maintenant();
    // La scène se monte à J-2. Le grand soir est le festival. Les autres jours, petite-scene.js dit qui joue et qui regarde.
    const finished=nom==='festival',mounted=quests>=5&&jour>=2,joue=nom==='danse'||nom==='guitare';
    draw(c,'district',3,stage,824,330);
    if(mounted){
      const fabric=c.createLinearGradient(0,500,0,810);
      fabric.addColorStop(0,'#051c35d3');fabric.addColorStop(1,'#05142573');
      c.fillStyle=fabric;c.fillRect(stage-215,498,430,312);
    }
    shade(c,stage,852,372,31,.85);
    draw(c,'fest',mounted?0:1,stage,854,mounted?407:193);
    if(mounted){
      const band=c.createLinearGradient(0,389,0,463);
      band.addColorStop(0,'#193f46');band.addColorStop(1,'#0f2739');
      c.fillStyle=band;c.beginPath();c.roundRect(stage-196,389,392,75,12);c.fill();
      c.strokeStyle='#d19957';c.lineWidth=4;c.stroke();
      c.shadowColor='#ffad51';c.shadowBlur=9;
      label(c,'홍대   ✦   LIVE',stage,443,45,'#ffe7bb');c.shadowBlur=0;
      glow(c,stage,443,253,73,'#ffd688',.11+.13*light.night);
    }
    if(quests>=7){
      draw(c,'fest',3,12782,853,290);
      glow(c,12782,654,161,99,'#ffb35a',.19+light.night*.17);
    }
    if(mounted){
      for(const side of [-1,1]){
        const x=stage+side*144;
        glow(c,x,513,81,73,'#ffd57d',.5+.11*sin(t*2));
        if(!finished&&!(joue&&light.night>.05))continue;
        // Le grand soir, les faisceaux balaient la scène. Un soir ordinaire, ils restent sur la personne qui joue.
        const dest=finished?stage-side*110+sin(t*1.18)*96:stage-side*46+sin(t*.5+side)*14;
        const hue=side>0?'#64e7e9':'#ffb557',force=finished?1:.7*light.night;
        window.HongdaeWeather.shaft(c,x,513,dest-x,327,166,hue,.65*force);
        glow(c,dest,800,97,11,hue,.43*force);
        registerLight(dest,hue,.068*force,147);
      }
    }
    if(mounted)window.KoreaScene?.rue(c,stage,t,decor);
    if(joue&&!mounted)glow(c,stage,798,176,17,'#ffc987',.3*light.night);
    if(finished&&decor?.costume)window.KoreaScene.troupe(c,stage,787,186,t,decor.costume);else if(finished||nom==='danse')dancer(c,t,mounted,finished);
    if(nom==='guitare')window.HongdaeBlock.guitariste(c,t,stage-(mounted?10:52),794,192,light.night>.05?{color:'#ffd886',alpha:.07*light.night}:null,false);
    if(finished){
      const beat=t*2.68;
      figure(c,'busker',Math.floor(t*5.36)%6,stage-62,794,184,1,sin(beat)*.017,0,{color:'#ffd886',alpha:.085},false);
    }
    // Le public d'un petit spectacle suit la danse, ou se balance avec la guitare.
    for(const [i,p] of gens.entries()){
      const x=stage+p.dx,y=869+(i%3)*13,h=185+(i*7)%21,dir=p.dx<0?1:-1,temps=S.cadence(nom,t)-i*.19;
      const key=p.cle||['lilac','denim','rose','olive'][p.attente],image=p.cle&&tenue(p.cle,p.tenue);
      enqueue(y,()=>{
        window.KoreaPassants?.vu('public'+i,x,y,h,{key,image});
        if(p.cle)groove(c,p.cle,x,y,h,dir,temps,{portrait:image,nom:'public'+i});
        else figure(c,'waiting',p.attente*2+Number(sin(t*.61+i*2.3)>.55),x,y,h,dir,.016*sin(temps),1.2*sin(temps)**2);
      });
    }
    for(let i=0;finished&&i<6;i++){
      const x=stage+[-343,332,-239,236,-150,133][i],y=869+(i%3)*13;
      enqueue(y,()=>figure(c,'waiting',i*2+Number(sin(t*2.68+i)>.46),x,y,185+(i*7)%21,i%2?1:-1,.022*sin(t*2.68+i),1.7*sin(t*2.68+i)**2));
    }
  }
  function banners(c,camera,view,t,light,glow){
    if(quests<1)return;
    for(const x of [2640,4662,7920,9755,12997]){
      if(x<camera-100||x>camera+view+100)continue;
      const y=843;
      line(c,x,y,x,y-179,'#28333d',6);
      c.fillStyle='#133547';c.fillRect(x-45,y-170,90,128);
      c.fillStyle='#e5c074';c.fillRect(x-39,y-164,78,116);
      c.fillStyle='#247c79';c.fillRect(x-36,y-161,72,110);
      ellipse(c,x,y-113,23,22,'#ffb465');
      label(c,'♪',x,y-102,34,'#16364b');label(c,'홍대 축제',x,y-139,15,'#fff4cf');label(c,'LIVE',x,y-65,19,'#fff4cf');
      glow(c,x,y-118,65,57,'#ffb554',.13+.14*light.night);
    }

  }

  function activities(c,t,camera,view,light,shade,glow){
    const visible=(x,r=220)=>x+r>camera&&x-r<camera+view;
    const {enqueue,figure}=window.KoreaStreetLife;
    window.KoreaPetiteScene.suit(t,light,{jour,festival:quests>=10&&jour>=4&&!decor?.fini,camera,vue:view});
    c.save();
    const stopX=window.HongdaeBus?.stops.street.x??11186;
    const signs=Object.values(window.KoreaSigns?.byId||{}).map(({panel,rect,color})=>[(panel+rect[0]+rect[2]/2)*3240,color,rect[2]*3240*.33]);
    for(const [x,hue,span=0] of [...signs,[10042,'#12f9ff'],[10316,'#ffab49'],[10590,'#12f9ff'],[stopX,'#83deff'],[11970,'#ffc052'],[12500,'#67e2e4'],[13320,'#53dfbd']]){
      registerLight(x,hue,.018+light.night*.092+light.wet*.021,span?208:305,false,span);
      if(!visible(x,410))continue;
      glow(c,x,876,209,29,hue,.12+light.night*.14+light.wet*.18);
    }
    if(quests>=3&&visible(13955,350))draw(c,'fest',2,13955,841,390);
    for(const [x,id,h] of [[12474,4,263],[13325,1,411],[14035,2,294]]){
      if(!visible(x,287))continue;
      shade(c,x,849,h*.84,24,.79);
      draw(c,'district',id,x,847,h);
      if(id===1){
        c.save();c.translate(x-31,559);
        c.fillStyle='#174947';c.fillRect(-110,-23,220,38);
        c.fillStyle='#dcbe83';c.fillRect(-110,13,220,2);
        label(c,'홍대입구역  ·  9번 출구',0,4,19,'#fff6dc');c.restore();
      }

    }
    if(quests>=3&&visible(stage,1380)){
      // Bulbs hang from two fixed anchors. Keep the centre clear of the stage sign.
      for(const [a,b] of [[10900,11706],[12234,13005]]){
        const y=u=>238+4*u*(1-u)*97;
        for(const x of [a,b]){
          line(c,x,842,x,223,'#202837',7);line(c,x-2,837,x-2,225,'#d49652',2);
          ellipse(c,x,221,8,11,'#dc9f51');
        }
        for(let j=0;j<36;j++)line(c,a+j*(b-a)/36,y(j/36),a+(j+1)*(b-a)/36,y((j+1)/36),'#2b2b35',2.4);
        for(let j=1;j<18;j++){
          const x=a+(b-a)*j/18,v=y(j/18),hue=['#ffa44c','#ffe6ab','#4ad8c4','#ffcb72'][j%4];
          line(c,x,v,x,v+12,'#332331',3);
          ellipse(c,x,v+17,7,10,hue);
          glow(c,x,v+18,41,43,hue,.47+.41*light.night+.1*sin(t*1.6+j));
        }
      }
    }
    if(visible(stage,1010))festival(c,t,light,shade,glow);
    banners(c,camera,view,t,light,glow);
    if(visible(stopX,310)){
      window.BusArt?.stop(c,stopX,852,light.night,true);
      for(const [i,x] of [[4,stopX-228],[5,stopX+176]]){
        if(!window.KoreaStreetLife.present('stop-'+i,i===4||light.late<.55))continue;
        const y=i===4?856:860;
        enqueue(y,()=>figure(c,'waiting',i*2+Number(sin(t*1.6+i)>.2),x,y,i===4?181:194,i===4?-1:1,sin(t*1.9+i)*.012));
      }
    }
    const courier=window.KoreaCourier;
    if(courier&&art.work.naturalWidth&&art.delivery.naturalWidth){
      courier.street(c,art,cells.work[7],camera,view,enqueue,light);
    }
    // A customer stops at the vinyl bins and continues towards the station.
    const lap=(t+26)%127,arret=12428+225,rampe=.9,wait=lap-arret/126-rampe/2;
    const raw=(window.KoreaDemarche?.escale(lap,126,arret,6,rampe)??126*(lap-Math.max(0,Math.min(6,wait))))-225;
    const person=courier?.pass('music',raw,886,126);
    const x=person?.x??raw,shopper=person?.y??886;
    if(visible(x))enqueue(shopper,()=>{
      const h=193*(1+.001*(shopper-886));
      const attend=wait>0&&wait<6;
      window.KoreaStreetLife.marcheur(c,'client-vinyles','tan',x,shopper,h,1,null,{bouge:!attend,lean:attend?.026*sin(PI*wait/6)**2:0});
    });
    const d=(t*144+4730)%14900;
    const pair=courier?.pass('dog',d-244,917,144,120);
    const dist=pair?pair.x+244:d,dog=dist-295,dogY=pair?.y??917;
    if(visible(dog,245))enqueue(dogY,()=>{
      c.save();c.translate(dog,dogY);c.scale(1+.001*(dogY-917),1+.001*(dogY-917));c.translate(-dog,-917);
      const frame=Math.floor(dist/25)%6;
      shade(c,dog,917,60,8,.54);shade(c,dog+102,917,45,6,.47);
      if(art.walkdog.naturalWidth&&window.HongdaeWalkers){
        const sprite=window.HongdaeWalkers.pose(art.walkdog,cells.walkdog[0],'dogwalker',dist*2*PI/(193*.82));
        const paint=q=>q.drawImage(sprite,dog-window.HongdaeWalkers.box[4]*193/400,917-193,sprite.width*193/400,193);
        if(window.HongdaeWeather?.litPose)window.HongdaeWeather.litPose(c,dog+46,917,353,204,paint,dog+46);
        else paint(c);
      }else draw(c,'walkdog',frame,dog,917,193+sin(dist*PI/37.5)*1.3);
      c.restore();
    });
    c.restore();
  }
  // Mira follows Bloom & Love to the residential district. The water falls
  // into the bouquet beside her, not onto the pedestrian lane.
  function florist(c,t,x,y,h,quiet=false,light={}){
    const a=quiet?0:t%13,f=a<2?0:a<2.8?1:a<3.36?2:a<6.45?3:a<7?2:a<7.8?1:0;
    c.save();c.translate(x,y);c.scale(h/187,h/187);
    ellipse(c,6,0,41,4.2,'#241d304c');
    draw(c,'work',f,0,0,[187,187,185,173][f]+sin(t*2)*.7,.007*sin(t*2));
    if(f===3&&light.wet<.2)for(let k=0;k<8;k++){
      const v=(t*1.7+k/8)%1;
      ellipse(c,78+v*13,-76+v*v*30,1.4,2.4,'#c8f4ffd4');
    }
    c.restore();
  }
  window.HongdaeDistrict={florist,extra,images:[...Object.values(art),blocsJour],progress,decorate,stageArt:()=>art.fest.naturalWidth?rig():null,layer,activities,pavement,illumination,resetLights,registerLight,roadLight,travel,crossing,phase,
    courier:{art,cell:cells.work[7]}};
})();
