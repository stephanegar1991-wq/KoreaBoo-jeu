// The art plane is in native pixels. The camera, NPC feet and shared rain
// rigs use game units. All animation phases use the pausable game clock.
(() => {
  'use strict';
  const {sin,cos,min,max,PI}=Math,tau=PI*2;
  const unit=x=>max(0,min(1,x)),ease=x=>unit(x)**2*(3-2*unit(x));
  const phase=(n,d=1)=>n-d*Math.floor(n/d);
  const event=(t,period,start,len,fade=1)=>{
    const lap=Math.floor(t/period),a=t-lap*period-start-2.4*sin(73*lap+period);
    return ease(a/fade)*ease((len-a)/fade);
  };
  const path=d=>new Path2D(d);
  function oval(c,x,y,rx,ry,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();
  }
  function line(c,x,y,a,b,color,w=1){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function glow(c,x,y,r,color,strength){
    if(strength<.004)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function tile(w,h){
    const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');
  }
  const people=new Image(),foliage=new Image(),coureurs=new Image(),voisins=new Image();
  let crown;
  function prepareCrown(){
    const p=tile(940,940);
    p.drawImage(foliage,0,0,940,940);return p.canvas;
  }
  const crops=[[130,4,308,519],[661,1,252,518],[1108,0,324,521],[44,570,411,432],
    [545,638,433,313],[1102,674,353,269]];
  // A second, pre-tinted copy is reused through the dusk blend.
  const tints=new WeakMap();
  function dusk(img){
    if(!tints.has(img)){
      const p=tile(Math.ceil(img.width/2),Math.ceil(img.height/2));
      p.drawImage(img,0,0,p.canvas.width,p.canvas.height);
      p.globalCompositeOperation='source-atop';p.fillStyle='#192042a8';p.fillRect(0,0,img.width,img.height);
      tints.set(img,p.canvas);
    }
    return tints.get(img);
  }
  function sprite(c,img,box,x,y,w,h,tone){
    if(!(img.naturalWidth??img.width))return; // Une image absente ne doit jamais figer le jeu. Une toile, elle, n'a que « width ».
    c.drawImage(img,...box,x,y,w,h);
    if(tone>.012){
      c.save();c.globalAlpha*=tone;
      c.drawImage(dusk(img),box[0]/2,box[1]/2,box[2]/2,box[3]/2,x,y,w,h);c.restore();
    }
  }
  function person(c,id,x,y,h,tone,lean=0,dir=1){
    const b=crops[id],w=h*b[2]/b[3];
    c.save();c.translate(x,y);c.scale(dir,1);c.rotate(lean);
    sprite(c,people,b,-w/2,-h,w,h,tone);c.restore();
  }
  // Les voisins de passage : six dessins, tous à la même échelle, posés sur la pointe de leurs pieds.
  const appuis=[336,338,253,268,268,239];
  function voisin(c,i,x,y,dir=1,tone=0,penche=0){
    c.save();c.translate(x,y);c.rotate(penche);c.scale(dir*.264,.264);
    sprite(c,voisins,[i%3*512,Math.floor(i/3)*512,512,512],-appuis[i],-488,512,512,tone);c.restore();
  }
  function shade(c,x,y,r){
    oval(c,x,y,r*1.2,3,'#20122a28');oval(c,x,y,r*.79,1.9,'#17122361');
  }
  const atlas=(c,id,f,x,y,h,dir=1)=>{
    const b=HongdaeBlock.atlas[id][f],w=h*b[2]/b[3];
    c.save();c.translate(x,y);c.scale(dir,1);
    c.drawImage(HongdaeBlock.sheets[id],...b.slice(0,4),-w*b[4]/b[2],-h,w,h);c.restore();
  };
  // Compact masks on the native day and night plates. Their soft edges
  // end within the foliage, not on architecture or the pavement.
  const anchors=[
    [109,226,31,78,2],[409,293,22,32,1.4],[587,302,31,16,1.4],[733,189,34,11,1.1],
    [521,511,36,16,1.5],[836,526,24,12,1.3],[905,296,20,101,2],[940,539,16,15,1.3],
    [993,308,30,17,1.6],[1187,300,15,22,1.3],[1392,100,34,16,1.6],[1587,289,32,17,1.3],
    [1741,520,20,18,1.5],[2177,251,12,57,1.3],[2205,523,36,23,2],
    [2454,533,37,23,1.7],[2626,245,65,87,2.3],[2701,347,74,72,2.2],[2899,315,84,59,2.9],
    [2955,510,61,34,2.4],[3070,306,39,66,2.4],[3366,240,41,37,2],[3432,520,17,30,1.6],
    [3612,267,34,18,1.5],[3930,258,20,22,1.6],[4041,281,23,35,1.6],[4247,453,27,13,1.2],
    [4532,341,87,34,2.3],[4776,389,25,29,1.6],[326,252,11,29,.48],
    [154,411,46,6,.42],[3239,414,72,6,.43]
  ];
  function tuft(panel,layer,x,y,w,h){
    const p=tile(w*2,h*2),mask=p.createRadialGradient(0,0,.15,0,0,1);
    mask.addColorStop(0,'#000');mask.addColorStop(.58,'#000e');mask.addColorStop(1,'#0000');
    p.drawImage(panel[layer],x-w,y-h,w*2,h*2,0,0,w*2,h*2);
    p.globalCompositeOperation='destination-in';p.translate(w,h);p.scale(w,h);
    p.fillStyle=mask;p.fillRect(-1,-1,2,2);
    return p.canvas;
  }
  // Entre le jour et la nuit, les deux copies s'additionnent sur une petite toile avant d'être posées.
  // Posées l'une après l'autre, leurs bords adoucis laissaient un halo de jour autour des feuilles.
  let melange;
  function fondu(c,jour,nuit,part,x,y){
    if(part<=0||part>=1)return c.drawImage(part>=1?nuit:jour,x,y);
    const w=jour.width,h=jour.height;melange??=tile(1,1);
    const a=melange.canvas;
    if(a.width<w||a.height<h){a.width=Math.max(a.width,w);a.height=Math.max(a.height,h);}
    melange.globalCompositeOperation='source-over';melange.globalAlpha=1;melange.clearRect(0,0,w,h);
    melange.globalCompositeOperation='lighter';
    melange.globalAlpha=1-part;melange.drawImage(jour,0,0);melange.globalAlpha=part;melange.drawImage(nuit,0,0);
    c.drawImage(a,0,0,w,h,x,y,w,h);
  }
  // Les fils passent devant la colline : elle glisse avec le regard, pas eux.
  const fils=[[112.3,102.6,-9],[117.6,113.2,3.5],[131.6,124,-8.5]],surFil=(f,x)=>f[0]+(f[1]-f[0])*(x-1084)/157;
  function retend(c,encre){for(const f of fils)line(c,1040,surFil(f,1040),1270,surFil(f,1270),encre,2);}
  function colline(source){
    const p=tile(300,246);p.drawImage(source,1000,56,300,246,0,0,300,246);
    for(const f of fils)for(let x=0;x<300;x+=2){const y=surFil(f,x+1000);p.drawImage(source,x+1000,y+f[2],2,6,x,y-59,2,6);}
    return p.canvas;
  }
  const hill=path('M1084 62H1236L1241 152L1231 180L1217 205L1198 219L1180 263L1156 289L1097 279L1064 235L1074 210L1056 172Z');
  function wind(x,t,l){
    const a=t-x*.0017;
    return (.53+.62*l.wind+.38*l.gust)*(.75*sin(1.43*a)+.35*sin(2.07*a+.3)+.19*sin(3.67*a+1));
  }
  function create(scale,pathY,width){
    const road=ResidentialRoad.create(scale,width);
    const present=(id,scheduled)=>KoreaStreetLife.present(id,scheduled);
    const resources=()=>{
      if(!people.src)people.src='assets/residential/habitants.webp';
      if(!foliage.src)foliage.src='assets/residential/feuillage-printemps.webp';
      if(!coureurs.src)coureurs.src='assets/residential/coureurs.webp';
      if(!voisins.src)voisins.src='assets/residential/voisins.webp';
    return [people,foliage,coureurs,voisins,...road.resources()];
    };
    const pieces=anchors.map(([x,y,w,h,power])=>({x,y,w,h,power}));
    // Les arbres, les vignes et les fleurs de la librairie et de la fleuriste.
    const passage=ResidentialBlocks.passage;
    const buissons=[[38,222,36,72,2],[82,318,17,26,1.4],[34,480,34,30,1.6],[78,505,22,22,1.4],[722,196,72,62,2.4],[812,182,58,60,2.3],
      [676,356,42,40,1.7],[690,506,50,24,1.7],[815,506,38,24,1.8],[128,222,18,30,1.2],[392,250,20,44,1.4],[593,512,26,23,1.5],
      [946,146,34,34,1.3],[1312,140,24,36,1.3],[1012,275,60,14,1],[1272,275,60,14,1],[1022,532,24,18,1.1],[1280,520,40,22,1.1]
    ].map(([x,y,w,h,power])=>({x:x+passage.debut,y,w,h,power}));
    let original,ombre=0,grise={};
    // Each clipping path follows the fabric inside its own pane. The top
    // stays pinned. Bars, window frames, pegs and balcony rails are fixed.
    const cloth=[
      [1346,220,31,38,1.35,'M0 0H31V38L0 37Z'],
      [1378,221,36,48,1.95,'M0 0H36V47L18 48L0 47Z'],
      [1415,221,37,48,1.62,'M0 0H36L37 46L17 48L0 47Z'],
      [495,141,21,37,.58,'M0 0H21L17 28L12 37H0Z'],
      [584,141,20,37,.56,'M0 0H20V37H9L4 29Z'],
      [4292,361,18,37,.46,'M0 0H18V37H8L4 23Z']
    ].map(([x,y,w,h,amp,d])=>({x,y,w,h,amp,mask:path(d)}));
    function fabric(c,l,left,right,shade,strips){
      for(const item of cloth){
        const {x,y,w,h,amp,mask}=item;
        if(x>right||x+w<left)continue;
        const s=item.strip??=strips.find(p=>x>=p.left&&x<p.left+p.w);
        const sx=x-s.left+s.x;
        const dx=amp*wind(x,l.time+x*.007,l);
        c.save();c.translate(x,y);c.clip(mask);
        c.transform(1,0,dx/h,1-.009*Math.abs(dx),0,0);
        if(shade<1)c.drawImage(s.panel.day,sx-3,y,w+6,h+1,-3,0,w+6,h+1);
        if(shade>0){c.globalAlpha=shade;c.drawImage(s.panel.night,sx-3,y,w+6,h+1,-3,0,w+6,h+1)}
        c.restore();
      }
    }
    function breeze(c,l,cam,view,shade,strips){
      const ici=strips[0].panel===passage;
      const left=cam/scale,right=left+view/scale,eye=(left+right)*.5;
      const t=l.time;
      if(!ici){original=strips[0].panel;ombre=shade;fabric(c,l,left,right,shade,strips);}
      // The mountain sits behind the opening in the trees. Limit its
      // travel to the overscan hidden behind the near crowns.
      if(!ici&&right>2722&&left<2923){
        // La nuit, elle reste en place : la lune et les étoiles suivent déjà la silhouette de la tour.
        const dx=31*Math.tanh((eye-2820)/312)*(1-l.night);
        c.save();c.translate(1673,0);c.clip(hill);
        for(const [key,a] of [['day',1],['night',shade]]){
          if(!original[key]||!a)continue;
          c.globalAlpha=a;
          // Use one continuous sample for the ridge and Namsan tower.
          c.drawImage(grise[key]??=colline(original[key]),40-dx,0,223,246,1040,56,223,246);
          retend(c,key==='day'?'#8292a1':'#1b2238');
        }
        c.restore();
      }
      for(const p of ici?buissons:pieces){
        const {x,y,w,h,power}=p;
        if(x+w<left||x-w>right)continue;
        const s=p.strip??=strips.find(a=>x>=a.left&&x<a.left+a.w);
        if(!s.panel.day)continue;
        const dx=wind(x,t,l)*power,dy=.19*power*sin(t*2.15-x*.003);
        c.save();c.translate(x+dx,y+dy);c.transform(1,dx*.003,-dx*.009,1,0,0);
        const u=x-s.left+s.x;
        const part=s.panel.night?shade:0;
        if(part<1)p.day??=tuft(s.panel,'day',u,y,w,h);
        if(part>0)p.night??=tuft(s.panel,'night',u,y,w,h);
        fondu(c,p.day,p.night,part,-w,-h);
        c.restore();
      }
    }
    function canopy(c,l,left,right,span,walkLine){
      crown??=prepareCrown();
      const draw=(box,...out)=>sprite(c,crown,box.map(q=>q*940/1254),...out);
      const eye=(left+right)/2;
      const top=pathY-walkLine*span,bottom=top+span;
      const tone=unit(.14+.76*l.night+.31*l.over);
      const size=min(1,span/670),t=l.time;
      // Near branches travel faster than the curb. Both halves meet at
      // a branch fork out of frame. Keep sightlines to Hana clear.
      for(const [i,x] of [74,862,1668,2510,3220,3934,4436,5370,6201].entries()){
        const center=x+.32*(x-eye),r=(i%2?226:204)*size;
        if(center+r<left||center-r>right)continue;
        for(const dir of [-1,1]){
          const cherry=(i%3===0)===(dir>0),w=r*(dir===1?1:.87);
          c.save();c.translate(center,top-w*.47);c.scale(dir,1);
          c.rotate(.018*wind(x+dir*25,t,l));
          if(cherry)draw([0,0,619,514],0,0,w,w*.83,tone);
          else{c.scale(-1,1);draw([654,0,600,611],-w,0,w,w*1.02,tone)}
          c.restore();
        }
      }
      for(const [i,x] of [260,1196,2040,2600,3300,4016,4526,5216,6036].entries()){
        const cx=x+.56*(x-eye),w=(124+29*(.5+.5*sin(i*7.9)))*size;
        if(cx+w<left||cx-w>right)continue;
        // The foliage grows behind the near edge of a planted verge.
        // Move its edging with the roots, never with the wind.
        c.save();c.translate(cx,bottom);
        const rim=c.createLinearGradient(0,-12*size,0,0);
        rim.addColorStop(0,'rgb('+(87-39*tone)+','+(69-28*tone)+',55)');
        rim.addColorStop(1,'#191826');
        c.fillStyle=rim;c.beginPath();c.ellipse(0,0,w*.5,8*size,0,0,tau);c.fill();
        c.restore();
        for(const dir of [-1,1]){
          c.save();c.translate(cx,bottom+w*.48);c.scale(dir,1);
          c.rotate(.026*wind(x,t,l));
          if((dir<0)===(i%2===0))draw([0,788,626,466],-1,-w*.74,w,w*.74,tone);
          else{c.scale(-1,1);draw([636,646,618,608],-w,-w*.94,w,w*.94,tone)}
          c.restore();
        }
      }
    }
    function steam(c,x,y,amount,t,w=1){
      if(amount<=.005)return;
      c.save();c.globalAlpha*=amount;
      for(let i=0;i<9;i++){
        const a=phase(t*.22+i*.447),r=w*(5+14*a);
        glow(c,x+w*(6*sin(i*15)+a*17*sin(t*.71+i*7)+a*15),y-a*74*w,r,'#fff7dd',.17*sin(a*PI));
      }
      c.restore();
    }
    // Cyclic track in body units. Stance matches belt/ground velocity,
    // the free leg folds through recovery, and knees are solved from both
    // endpoints. One cycle is a full left-and-right stride.
    const heads=[['tan',184,9,40,41],['coat',157,7,72,48],['sage',160,8,54,49]];
    function jog(c,x,y,size,dir,index,cycle){
      const u=phase(cycle),a=tau*u,hip=48+1.85*cos(2*a-1.82);
      const top=['#609ba5','#d48186','#647899'][index],dark=['#315864','#8b404b','#303d62'][index];
      const stroke=(x,y,b,d,col,w)=>line(c,x,y,b,d,col,w);
      c.save();c.translate(x,y-size);c.scale(dir*size/100,size/100);c.lineCap='round';
      function limb(x,y,k,j,m,n,r,s,col,shine){
        stroke(x,y,k,j,'#2b2233',r+1.25);stroke(k,j,m,n,'#2b2233',s+1.15);
        stroke(x,y,k,j,col,r);stroke(k,j,m,n,col,s);
        stroke(x+1.35,y,k+1.1,j,shine,r*.34);stroke(k+1,j,m+.9,n,shine,s*.35);
      }
      function side(front){
        const p=phase(u+(front?0:.5)),s=sin(tau*p+.58);
        const recover=unit((p-.34)/.66),stride=index===2?119:96;
        const heel=stride*(.17-p+ease(recover));
        const floor=97-18*sin(PI*recover)**2*(1+.28*sin(tau*recover));
        const dx=heel,dy=floor-hip,L=Math.hypot(dx,dy),k=Math.sqrt(max(0,26.8*26.8-L*L/4));
        const knee=dx*.5+dy*k/L,level=hip+.5*dy-dx*k/L;
        limb(0,hip,knee,level,heel,floor-1,10,6,front?'#38364b':'#242536','#646173');
        c.save();c.translate(heel,floor-1);c.rotate(max(0,-heel/39)*1.03);
        stroke(-1,1,6,1,'#28202d',5.3);stroke(-1,1,6,1,front?'#e7ddd0':'#bfaeac',4.2);
        stroke(-2,3,7,3,'#f1e2c7',1);c.restore();
        const ex=2-10.6*cos(tau*p+.18),ey=hip-14+s*1.7;
        limb(5,hip-27,ex,ey,ex+12,ey-7+7*cos(tau*p+.55),6,4,front?top:dark,front?'#ffffff46':'#27192736');
        oval(c,ex+12,ey-7+7*cos(tau*p+.55),2.6,2.4,'#e1ac87');
      }
      side(false);
      c.save();c.translate(0,hip);c.rotate(.105+.018*sin(a));
      const [key,sx,sy,w,h]=heads[index];
      c.drawImage(HongdaeBlock.sheets['move_'+key],sx,sy,w,h,4-w*.27,-44,w*.34,h*.34);
      const g=c.createLinearGradient(-8,0,9,0);
      g.addColorStop(0,dark);g.addColorStop(.7,top);g.addColorStop(1,'#e3cfb2');
      c.fillStyle=g;c.beginPath();c.roundRect(-8,-31,17,31,5);c.fill();
      stroke(-7,-3,8,-3,'#e9dcc39c',1.25);stroke(-6,-19,-6,-6,dark,2);
      c.restore();side(true);c.restore();
    }
    // Deux habitués vus de dos, face à leur console : une foulée en quatre dessins, pieds
    // posés sur le tapis à l'appui et corps un peu plus haut pendant la suspension.
    function treadmill(c,x,i,cycle){
      if(!coureurs.naturalWidth)return;
      const pas=phase(cycle)*4,pose=Math.floor(pas)%4,h=i?80:85,w=h*200/280;
      const saut=1.5*Math.abs(sin(cycle*tau));
      shade(c,x,326,13);
      c.drawImage(coureurs,pose*200,i*280,200,280,x-w/2,327-h*.976-saut+.6,w,h);
    }
    const balcon=path('M646 173.6H790V176.8H646Z M646 176L661 169L673 157L681 157L688 163L696 168V190L702 185L709 187L716 190L722 191.5L729 196L734 199L731 174L733 169L740 165L749 161L769 161L790 175V206H646Z');
    function windows(c,l,left,right,t){
      const sees=(x,w=180)=>x+w>left&&x-w<right;
      const night=l.night,tone=unit(night*.71+l.over*.18),fair=1-ease(l.wet*3);
      const panes=StreetGlass.behind;
      function tv(x,y,w,h,period){
        const duty=event(t,period,1,period*.76,1.3);
        c.save();c.translate(x,y);
        c.fillStyle='#322726';c.fillRect(-w*.03,-h*.06,w*1.06,h*1.15);
        c.fillStyle='#211e26';c.fillRect(0,0,w,h);
        if(duty>0){
          c.globalAlpha=duty;
          const blue=Math.floor((t+x)/6)%2===0;
          const turn=phase(t+x,6),mix=ease(turn)*ease(6-turn);
          c.globalAlpha*=.83*mix;
          c.fillStyle=blue?'#779ebe':'#c79171';c.fillRect(0,0,w,h);
          c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
          c.translate(turn*1.4-5,0);
          oval(c,w*.76,h*.3,h*.17,h*.17,'#ffe6b5');
          c.fillStyle=blue?'#2d4b68':'#875345';
          c.beginPath();c.moveTo(-10,h);c.lineTo(w*.4,h*.3);c.lineTo(w*.75,h*.8);c.lineTo(w*1.3,h*.55);
          c.lineTo(w*1.3,h);c.fill();c.restore();
          glow(c,w*.5,h*.4,w*.94,blue?'#91cfff':'#ffe2af',.19+night*.22);
        }
        c.restore();
      }
      if(sees(269,242)){
        panes(c,'ongi',()=>tv(332,462,28,17,43));
        steam(c,389,241,night*.52,t,.6);
      }
      // Quelqu'un traverse la pièce, puis revient. Dans l'ombre de la maison, mais avec un vrai corps et de vrais pas.
      for(const [room,x,y,w,h,qui,taille,pied,delay] of [
        ['flatWest',493,140,112,73,'coat',63,214,12],['flatEast',669,253,94,82,'sage',69,336,4],
        ['villa',4041,185,98,62,'tan',72,266,19],['hanok',4729,241,34,67,'coal',72,322,7]
      ]){
        if(!sees(x,137))continue;
        const tour=31+x%7,u=t+delay,pas=phase(u,tour)*taille*.62;
        if(pas>w+44)continue;
        const dir=Math.floor(u/tour)%2?-1:1;
        panes(c,room,()=>{
          c.beginPath();c.rect(x,y,w,h);c.clip();
          // Let the jambs hide each end of the crossing.
          KoreaStreetLife.walk(c,qui,dir>0?x-22+pas:x+w+22-pas,pied,taille,dir,pas,{alpha:.24+.05*night,color:'#33242f'});
        });
      }
      if(sees(660)){
        // Une voisine sort arroser son balcon : d'abord derrière la vitre, puis dehors, entre ses plantes et la rambarde.
        const visit=event(t,61,6,17,3);
        if(visit>0&&original?.day&&present('balcony',fair>.5&&night<.65)){
          const dehors=visit>.5,x=716+46*(1-ease(visit*2));
          const elle=()=>person(c,2,x,208,67,dehors?tone:unit(tone+.22),dehors?.03*sin(t*1.57):0);
          if(dehors){
            c.save();c.beginPath();c.rect(650,120,136,86);c.clip();elle();
            c.globalAlpha=ease((visit-.95)*20)*fair;
            for(let k=0;k<7;k++){const a=phase(t*1.7+k/7);line(c,695-a*5,184+9*a,694-a*5,187+9*a,'#e1f6ffe0',.7);}
            c.globalAlpha=1;
            for(let b=697;b<730;b+=6.1)line(c,b,176,b,206,'#3a2c28',1);
            // Ce qui est devant elle vient du décor : les plantes et la rambarde.
            c.clip(balcon);c.drawImage(original.day,646,120,146,88,646,120,146,88);
            if(ombre>0&&original.night){c.globalAlpha=ombre;c.drawImage(original.night,646,120,146,88,646,120,146,88);}
            c.restore();
          }else panes(c,'flatEast',elle);
        }
      }
      if(sees(1450,270)){
        // Keep the original panes intact. Confine the cooler light to the right window.
        panes(c,'market',()=>glow(c,1566,496,42,'#b3edff',.074+.025*sin(t*.91)));
      }
      if(sees(1930,223)){
        panes(c,'gym',()=>{
          for(const [i,x] of [1853,2006].entries()){
            if(!present('gym'+i,l.late<(i?.36:.69)))continue;
            const a=t*(i?1.27:1.39)+i*.55+.052*sin(t*.71+i*4);
            glow(c,x,273,66,'#ffe0a6',.18+.15*night);
            c.save();c.translate(x,326);c.scale(1.19,1.19);c.translate(-x,-326);
            treadmill(c,x,i,a);
            c.restore();
          }
        });
      }
      if(sees(3250,225)){
        // Sleeping cat on the display cushion beneath the pet-shop awning.
        panes(c,'pets',()=>{
          shade(c,3152,535,16);HongdaeWeather.litPose(c,3152,536,76,23,q=>atlas(q,'cat',7,3152,536,17+.45*sin(t*1.74)),4558*scale,false,0);
        });
      }
      if(sees(3750,250)){
        panes(c,'table',()=>{
          for(const [j,x] of [3631,3857].entries()){
            if(!present('meal'+j,l.late<.37+.18*j))continue;
            const a=t*.22+1.31*j,part=Math.floor(a+.13)%3;
            c.save();
            KoreaStreetLife.figure(c,'meal',part,x,546,95,1,0,.7*sin(t*1.48),null,false);
            c.restore();steam(c,x,490,.86*(1-l.late),t+j,.46);
          }
          if(l.damp>.05){
            const mist=c.createLinearGradient(0,451,0,528);
            mist.addColorStop(0,'#ffecdb00');mist.addColorStop(1,'#ffeece62');
            c.globalAlpha=l.damp;c.fillStyle=mist;c.fillRect(3570,450,360,87);
            for(let i=0;i<32;i++){
              const x=3580+phase(i*178.31,337),y=485+phase(t*(.7+i%3)+i*13,57);
              line(c,x,y,x-.3,y+1+i%4,'#fffbdd7a',.67);
            }
          }
        });
        steam(c,3934,324,.86*(1-l.late),t,1.08);steam(c,3617,181,.52*(1-l.late),t*.93,.84);
      }
      if(sees(4650,234)){
        steam(c,4754,215,.36+.37*night,t,1.33);
        const a=wind(4620,t,l)*.48;
        c.save();c.translate(4709,410);c.rotate(a*.55);
        line(c,0,0,0,9,'#432d21');oval(c,0,11,4.8,4.3,'#90563c');
        oval(c,0,13,5,1.6,'#edc77f');line(c,0,14,0,22,'#734637');
        c.translate(0,22);c.rotate(a);c.fillStyle='#b5876a';c.fillRect(-2,0,4,12);c.restore();
      }
    }
    // Each paw stays planted through stance. During swing the knee leads
    // the paw, while the collar and lead follow the torso's two-beat motion.
    const dogBody=path('M522 623H984V857H895L876 838L867 858L821 854L721 821L693 825L652 849L570 867L533 855Z');
    const paws=[
      [680,804,697,.5,'M651 817L706 809L725 852L680 894L733 946L632 948L636 840Z'],
      [804,826,772,.32,'M780 827L824 844L808 879L785 914L811 945L749 951Z'],
      [625,809,565,0,'M603 772L689 810L581 899L597 949L540 949L553 870Z'],
      [849,830,918,.82,'M800 797L857 782L886 853L953 946L893 948L812 849Z']
    ];
    function dog(c,x,y,dist,tone){
      shade(c,x,y,21);
      const draw=q=>dogPose(q,x,y,dist,tone);
      HongdaeWeather.litPose(c,x,y,82,49,draw,x*scale);
      return [x+10,y-26-.605*sin(dist/39*tau*2)];
    }
    function dogPose(c,x,y,dist,tone){
      const s=.121,step=39,a=dist/step,bob=-5*sin(a*tau*2);
      c.save();c.translate(x,y);c.scale(s,s);c.translate(-756,-944);
      function leg(i){
        const paw=paws[i],[u,v,toe,offset,outline]=paw;
        if(!paw.art){
          const pen=tile(229,189);
          pen.translate(114-u,-765);pen.clip(path(outline));pen.drawImage(people,0,0);
          paw.art=pen.canvas;
        }
        const p=phase(a+offset),swing=unit((p-.57)/.43),lift=sin(PI*swing)**2;
        const dx=(.285-p+ease(swing))*step/s+u-toe;
        const row=(v,x,y)=>({v:v-765,pivot:114,cx:u+x,cy:y,xx:1,xy:0});
        const rows=[row(775,0,775+bob),row(v,0,v+bob),
          row(881,dx*.54+(i%2?13:-12)*lift,881+bob*.47-13*lift),
          row(922,dx,922-26*lift),row(948,dx,948-26*lift)];
        for(let j=1;j<rows.length;j++)HanaMoon.fabricBand(c,paw.art,rows[j-1],rows[j],3,226);
      }
      leg(0);leg(1);
      c.save();c.translate(0,bob);c.clip(dogBody);sprite(c,people,crops[4],...crops[4],tone);c.restore();
      leg(2);leg(3);c.restore();

    }
    // Independent diagonal limb phases and a separate head and tail pivot.
    const tabbyBody=path('M65 122L99 89L272 62L326 87L333 153L302 194L255 201L209 212L132 211L71 216Z');
    const tabbyHead=path('M290 103L338 86L401 30H438V150L356 163L322 187Z');
    const tabbyTail=path('M0 0H147V98L114 137L0 108Z');
    function tabby(c,x,y,dir,steps,t,air,flight,squat,sip,night){
      const art=HongdaeBlock.sheets.cat;
      const beat=steps*tau;
      c.save();c.translate(x,y);c.scale(dir*32/302,32/302);
      const hip=-122+30*squat-4*cos(2*beat), shoulder=hip+18*sip+air*(flight-.42)*76;
      function leg(front,far){
        const cycle=phase(steps+(front?.18:0)+(far?.5:0));
        const swing=cycle<.6?1-cycle/.3:-1+2*ease((cycle-.6)/.4);
        const rise=cycle<.6?0:sin(PI*(cycle-.6)/.4);
        const root=front?75:-99;
        const foot=root+54*swing*(1-air)+air*(front?63:-52);
        const base=front?shoulder:hip;
        const fy=-13-rise*32-air*(front?72-62*flight:25+48*flight);
        const joint= .55*foot+.45*root+(front?-15:23);
        const ink=far?'#ac7854':'#d99b58';
        for(const [w,col] of [[37,'#704530'],[33,ink]]){
          c.lineCap='round';line(c,root,base,joint,(base+fy)/2,col,w);
          line(c,joint,(base+fy)/2,foot,fy,col,w*.66);
          line(c,foot,fy,foot+14,fy+2,far?'#b9a38e':'#f1dfca',w*.6);
        }
      }
      function paint(mask,cx,cy,angle){
        c.save();c.translate(cx,cy);c.rotate(angle);c.translate(-cx,-cy);c.clip(mask);
        c.drawImage(art,44,5,427,302,0,0,427,302);c.restore();
      }
      leg(false,true);leg(true,true);
      c.save();c.translate(-99,hip);c.rotate(Math.atan2(shoulder-hip,174));c.translate(-114,-180);
      paint(tabbyTail,94,122,.135*sin(t*2.7)+.21*air);
      paint(tabbyBody,0,0,0);
      paint(tabbyHead,308,145,.038*cos(beat)+sip*(1.07+.05*sin(11*t)));
      c.restore();leg(false,false);leg(true,false);c.restore();
    }
    function pets(c,t,l,see){
      if(see(2910,365)){
        const u=phase(t+4,42);
        // Outbound via the wall, home along the front of the pavement.
        let x=2638,y=596,dir=1,air=0,p=0,squat=0,sip=0;
        function stride(a,b,d){x+=d*ease((u-a)/(b-a))}
        function hop(start,duration,run,rise){
          p=unit((u-start)/duration);
          air=4*p*(1-p);
          x+=run*p;y+=rise*p-air*34;
          squat=ease((u-start+.4)/.26)*(1-ease((u-start+.14)/.14))
            +ease((u-start-duration)/.11)*(1-ease((u-start-duration-.11)/.34));
        }
        stride(1,7,246);
        if(u<11)hop(7.5,.76,63,-48);
        else{x+=63;y-=48;hop(12,.7,87,48)}
        stride(8.8,10.6,31);stride(13.2,17.8,154);
        y-=10*ease((u-15)/3);
        sip=ease((u-18)/.7)*(1-ease((u-22)/.8));
        if(u>=24){dir=-1;stride(24.4,37.4,-581);y+=10*ease((u-24)/2)}
        window.HongdaeAudio?.animal?.('chat',(x+1406)*scale);
        c.save();c.globalAlpha=1-.72*air;
        const high=ease((x-2897)/32)*(1-ease((x-2993)/19))*Number(u<14);
        shade(c,x,596-48*high-10*ease((x-3130)/60),14+air*3);c.restore();
        HongdaeWeather.litPose(c,x,y,94,58,q=>{
          if(u<1||u>38)atlas(q,'cat',5,x,y,34+.3*sin(t*2),dir);
          else tabby(q,x,y,dir,(x-2638)*dir/19.07,t,air,p,squat,sip,l.night);
        },(x+1406)*scale,false,(1-air)**2);
      }
      if(see(4525,32)&&present('wallCat',l.wet<1/3)){
        // Keep the paws on the stone coping even while the cat breathes.
        c.save();
        shade(c,4525,455,11);
        HongdaeWeather.litPose(c,4525,455,70,37,q=>atlas(q,'cat',5,4525,455,31+.32*sin(t*2.15),-1),5931*scale,false,.31);
        c.restore();
      }
    }
    function garden(c,t,l,see){
      if(!see(2792,348)&&!see(3190,396))return;
      const dry=1-ease(l.wet*3.1),sun=1-l.night;
      if(see(2792,348)&&present('date',l.wet<.24&&l.late<.63)){
        c.save();
        const a=t/5.6,f=Math.floor(a+.13)%6;
        shade(c,2690,558,30);
        KoreaStreetLife.figure(c,'benchdate',f,2690,558,87,1,.005*sin(t*1.8),0,
          {alpha:l.night*.21,color:'#503f56'},false);
        if(present('reader',sun>.25)){
          shade(c,2874,559,17);
          person(c,1,2874,559,86,l.over*.44,.009*sin(t*1.7),-1);
          const feeding=event(t,69,2,31,2);
          if(present('feeder',feeding>.05)){
            c.save();
            shade(c,2761,557,14);person(c,0,2777,557,97,.18,.016*sin(t*2.7));
            if(feeding>.45)for(let i=0;i<5;i++){
              const u=phase(t*.87+i*.13);
              oval(c,2800+u*(15+6*i),491+65*u*u,1,.76,'#eab16e');
            }
            c.restore();
          }
        }
        c.restore();
      }
      const retreat=l.gardenFlight;
      for(let i=0;i<5&&retreat<1;i++){
        const a=phase(t+i*.44+1,19+i*.23),take=ease((a-10)/3.2),land=1-ease((a-15)/3.3);
        const leave=ease((retreat-.024*i)/.9);
        const h=leave+(1-leave)*take*land;
        const x=2810+i*14+sin(t*.87+i*4)*6+h*(87+31*i)+leave*295;
        const y=560+i%3*8-h*(136+i*17)-leave*690;
        if(y< -215)continue;
        if(i===2)road.state.flock={x:(x+1406)*scale,level:(1-retreat)*sun*(.78+.22*l.morning),flying:h>.25};
        c.save();c.globalAlpha*=1-h;shade(c,x,560+i%3*8,6);c.restore();
        HongdaeWeather.litPose(c,x,y+5,38,27,q=>{
          q.translate(x,y);q.scale(i%2?-1:1,1);
          q.rotate((1-h)*.42*max(0,sin(t*4.4+i*21))**5);
          sprite(q,people,crops[5],-10,-13,19,14,.05);
          if(h>.01){q.rotate(-.8+1.06*sin(t*24+i));oval(q,0,-6,3,9,'#836146')}
        },(x+1406)*scale,false,1-h);
      }
      for(let i=0;i<16;i++){
        const u=t*(.39+i%4*.06)+i*17,x=2799+187*sin(u*.56)+13*cos(u*1.8),y=459+57*cos(u)+11*sin(u*3.4);
        const power=dry*l.night*(.5+.5*sin(u*3))**3;
        if(power>.01){glow(c,x,y,6,'#f2fa7b',power*.6);oval(c,x,y,1,1,'rgba(249,255,162,'+power+')')}
        if(i<4&&retreat<.94){
          const hide=ease((retreat-.06*i)/.75);
          c.save();c.translate(x+(i%2?1:-1)*36*hide,y-70*hide);
          c.scale(1-hide,1-hide);c.rotate(cos(u)*.6);c.scale(.16+.84*Math.abs(sin(t*16+i)),1);
          for(const d of [-1,1])oval(c,2.4*d,0,2.7,3.8,i%2?'#f7d359':'#fff4cd');c.restore();
        }
      }
    }
    const walkers=[['tan',1,73,3,595,118],['sage',-1,79,31,601,122],
      ['coal',1,84,53,591,125],['coat',-1,71,7,597,116]];
    function walkersAt(t,wet,hana){
      // Resolve both sides from the same unmodified trajectories. Never
      // integrate collision offsets into future frames or camera positions.
      const actors=walkers.map(([key,dir,rate,start,y,h],i)=>{
        const period=(width+400)/rate+7+i*2.39;
        const d=phase(t+start,period)*rate;
        return {key,dir,rate,d,y,h,i,x:dir>0?d-164:width+164-d};
      });
      for(const a of actors){
        let slow=0,avoid=0;
        for(const b of actors){
          if(b===a)continue;
          const gap=a.x-b.x;
          const weight=1-ease((Math.abs(gap)-36)/(134+wet*35));
          if(!weight)continue;
          const side=a.y<b.y?-1:1;
          avoid+=side*weight;
          slow-=gap*(a.dir===b.dir?.045:.092)*weight;
        }
        a.distance=a.d+slow*a.dir;
        a.pos=a.x+slow;
        const space=1-ease((Math.abs(a.pos-hana)-26)/139);
        const shelterX=(window.HongdaeBus?.stops.residential.x??5238)/scale;
        const stop=1-ease((Math.abs(a.pos-shelterX)-95)/149);
        a.foot=a.y+stop*5+Math.tanh(avoid)*(9.8+wet*3)-space*(4+wet*1.6);
        a.size=a.h*(1+.0028*(a.foot-a.y));
      }
      return actors.sort((a,b)=>a.foot-b.foot);
    }
    const nearWalkers=[],laisse=new Map();
    function pedestrians(c,t,l,ground,left,right,hana){
      const life=KoreaStreetLife;
      const clock=HongdaeWeather.walkTime(t);
      const walkers=walkersAt(clock,l.wet,hana);
      const m=road.state.rider?.courier;
      if(m&&m.t>=0&&m.t<KoreaCourier.wait){
        for(const a of walkers){
          const y=a.foot;
          // The owner, the lead and the dog turn together.
          const center=a.pos+(a.i?0:32),radius=a.i?43:79;
          const p=KoreaCourier.pass(a.i,center,y,a.dir*a.rate,radius,m);
          a.pos+=p.x-center;a.distance+=(p.x-center)*a.dir;
          a.foot=p.y;
          a.size*=1+.002*(a.foot-y);
        }
        if(!m.hidden&&m.y<=pathY&&m.x>left-100&&m.x<right+100)walkers.push({rider:m,foot:m.y});
        walkers.sort((a,b)=>a.foot-b.foot);
      }
      for(const a of walkers){
        if(a.foot>pathY+road.state.playerOffset/scale){
          nearWalkers.push(a);continue;
        }
        drawWalker(c,a,t,l,ground,left,right);
      }
    }
    function drawWalker(c,a,t,l,ground,left,right){
        const life=KoreaStreetLife;
        if(a.rider){
          const {art,cell}=HongdaeDistrict.courier;
          c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
          KoreaCourier.rider(c,art,cell,a.rider,false,scale);c.restore();
          return;
        }
        const {key,dir,distance,i,pos:x,foot:y,size:h}=a;
        if(x<left-132||x>right+132||x< -145||x>width+145)return;
        if(i>1&&!present('walker'+i,l.late<(i===2?.38:.5)))return;
        c.save();
        if(!i){
          const lead=62+4*sin(distance/54)+1.4*sin(distance/22)-7*l.wet;
          c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
          window.HongdaeAudio?.animal?.('chien',(x+lead)*scale);
          const [cx,cy]=dog(c,x+lead,y+5,distance+lead,l.night*.68);
          // The hand on the lead follows the same step as the legs drawn below.
          const m=KoreaDemarche.suit(laisse,'laisse',{t,sol:x*scale,hauteur:h*scale,sens:dir});
          const stride=m.phase,swing=m.poids*cos(stride-.18);
          const handX=x+(4-10*swing)*(1-ease(l.wet*5))+11*ease(l.wet*5);
          const handY=y-h*(.46+.012*cos(2*stride));
          const sag=15-.62*(lead-61)+2*sin(stride+.33);
          c.strokeStyle='#532b31';c.lineWidth=1.14;c.beginPath();c.moveTo(handX,handY);
          c.quadraticCurveTo((handX+cx)*.5,(handY+cy)*.5+sag,cx,cy);c.stroke();
          oval(c,cx,cy,1.15,1.15,'#dec18f');c.restore();
        }
        const foot=ground+(y-pathY)*scale;
        const light={groceries:key==='coal',rain:l.umbrellaWet>.02?{id:i+1,amount:1}:null,alpha:.11*l.night,color:'#414069'};
        life.marcheur(c,i?'maison'+i:'laisse',key,x*scale,foot,h*scale,dir,light);
        c.restore();
    }
    function runner(c,t,l,ground,left,right){
      // A runner moves behind the flower beds, visible on the garden path.
      const d=phase(t+3,22.7)*146,x=2380+d;
      if(x>2525&&x<3040&&right>2540&&left<3020&&present('runner',l.wet<.4&&l.night<.78)){
        c.save();
        // The garden path disappears behind the benches on both sides.
        c.translate(0,ground-pathY*scale);c.scale(scale,scale);
        c.clip(path('M2580 423H2980V470L2890 470L2840 486L2822 501L2817 540H2760L2737 492L2672 484L2579 479Z'));
        HongdaeWeather.litPose(c,x,534,162,100,q=>jog(q,x,534,88,1,2,d/(88*1.19)),(x+1406)*scale,false,.5);
        c.restore();
      }
    }
    // Une grand-mère balaie les pétales devant le hanok pendant que sa petite-fille souffle des bulles.
    function famille(c,t,l,see){
      const sec=l.wet<.16,x=4690,y=591,tone=unit(l.night*.5+l.over*.14);
      if(!see(x+20,190))return;
      if(present('balayeuse',sec&&l.night<.6)){
        const u=phase(t,2.3)/2.3,pousse=u<.55,elan=pousse?ease(u/.5):1-ease((u-.55)/.42);
        shade(c,x,y,22);shade(c,x-62,y,17);
        for(let i=0;i<22;i++){
          const a=i*2.39,r=2+(i*7%13),px=x-73-4*elan+r*1.35*cos(a),py=y-.6-Math.abs(sin(a))*r*.34;
          oval(c,px,py,2.7,1.35,i%3?'#f3adc6':'#ffdbe7');
        }
        HongdaeWeather.litPose(c,x,y,190,130,q=>voisin(q,pousse?0:1,x+1.4*(elan-.5),y,1,tone,.012*sin(t*2.7)),(x+1406)*scale);
        for(let i=0;i<4;i++){
          const a=phase(t/2.3+i*.05),h=sin(PI*unit(a*1.7));
          if(a<.58)oval(c,x-82-a*26-i*4,y-3-h*(6+3*i),2.3,1.2,'#ffcfdf');
        }
      }
      if(present('bulles',sec&&l.night<.34)){
        const g=x+66,souffle=ease(phase(t,13)/.8)*(1-ease((phase(t,13)-8.4)/.8));
        shade(c,g,y+1,11);
        HongdaeWeather.litPose(c,g,y+1,90,100,q=>voisin(q,2,g,y+1,1,tone,-.018*souffle+.008*sin(t*1.9)),(g+1406)*scale);
        for(let i=0;i<11;i++){
          // Chaque bulle part de l'anneau, grossit, dérive avec le vent puis éclate.
          const a=phase(t*.15+i/11),ne=t-a/.15,vit=ease(phase(ne,13)/.8)*(1-ease((phase(ne,13)-8.4)/.8));
          if(vit<.3)continue;
          const r=(1.5+(i*5%7)*.42)*min(1,.35+a*4),bx=g+22+a*(74+i*5%31)+5*sin(t*1.1+i*2),by=y-68-a*(28+i*11%43)+4*sin(t*1.7+i);
          c.save();c.globalAlpha=.86*(1-ease((a-.86)/.14));
          c.strokeStyle=['#ffffffd9','#dff3ffd9','#ffe3f2d9'][i%3];c.lineWidth=.75;c.fillStyle='#e9f7ff2e';
          c.beginPath();c.ellipse(bx,by,r,r*(1+.05*sin(t*5+i)),0,0,tau);c.fill();c.stroke();
          oval(c,bx-r*.34,by-r*.38,r*.24,r*.17,'#fffffff0');c.restore();
        }
      }
    }
    // Devant la librairie et chez Mira : un lecteur qui tourne ses pages, une cliente et son bouquet.
    function clientele(c,t,l,see){
      const sec=l.wet<.2,tone=unit(l.night*.5+l.over*.14),lit=passage.debut+254,sent=passage.debut+1368;
      if(see(lit,60)&&present('lecteur',sec&&l.late<.2&&l.night<.75)){
        shade(c,lit,591,16);
        HongdaeWeather.litPose(c,lit,591,110,130,q=>voisin(q,phase(t+3,8.5)<1.15?4:3,lit,591,1,tone,.006*sin(t*1.35)),lit*scale);
      }
      if(see(sent,60)&&present('cliente',sec&&l.night<.5)){
        shade(c,sent,592,14);
        HongdaeWeather.litPose(c,sent,592,100,130,q=>voisin(q,5,sent,592,-1,tone,.014*sin(t*1.1)),sent*scale);
      }
    }
    function neighbours(c,t,l,see){
      famille(c,t,l,see);
      if(see(3231,40)){
        c.save();c.translate(3231,585);c.scale(.49,.49);c.translate(-3231,-585);
        // Glazed water bowl just left of the pet shop door.
        shade(c,3231,585,22);
        const glaze=c.createLinearGradient(3212,0,3250,0);
        glaze.addColorStop(0,'#23474c');glaze.addColorStop(.4,'#72bfb0');glaze.addColorStop(1,'#254649');
        c.fillStyle=glaze;c.fill(new Path2D('M3216 573H3246L3250 583Q3231 590 3212 583Z'));
        oval(c,3231,573,16,4,'#e7dcb0');
        oval(c,3231,573,13,3,'#488698');
        oval(c,3228+2*sin(t*2),572,6,.8,'#daffff');
        oval(c,3230,581,2,1.8,'#fce9bf');
        for(const x of [3227,3230,3233])oval(c,x,578,1,1,'#fce9bf');
        c.restore();
      }
      if(!see(2207,100)||!present('postbox',l.late<.65 && l.wet<.6))return;
      // The resident reaches left for the bottom row of letter boxes.
      const beat=phase(t,16);
      const reach=ease((beat-2)/.8)-ease((beat-8)/.8);
      const open=ease((beat-3)/.6)-ease((beat-7)/.5);
      const pull=ease((beat-4)/1.2);
      const x=2221-5*reach;
      shade(c,x,591,17);
      HongdaeWeather.litPose(c,x,591,142,143,q=>{
        KoreaStreetLife.figure(q,'waiting',reach>.34?3:2,x,591,128,1,-.04*reach+.007*sin(t*2));
      },x*scale);
      if(open>0){
        c.save();c.translate(2190+8*pull,470+10*pull);
        c.rotate(-.16*pull);c.scale(1,open);
        c.fillStyle='#ffedcd';c.fillRect(-8,-5,16,10);
        line(c,-8,-5,0,1,'#987253');line(c,0,1,8,-5,'#987253');
        c.restore();
      }
    }

    function details(c,t,l,see){
      const dry=1-unit(l.wet*2);
      for(const [x,y] of [[70,312],[2634,383],[2957,383],[3566,429],[3953,429],[4566,447],[4727,447]]){
        if(!see(x,64)||l.night*dry<.02)continue;
        c.save();c.globalAlpha=l.night*dry;
        for(let i=0;i<4;i++){
          const a=t*(1.71+i*.59)+i*4.6+x;
          oval(c,x+22*cos(a)+6*sin(3*a),y+17*sin(1.6*a),1.2,.7,'#fff0acbb');
        }
        c.restore();
      }
      for(let i=0;i<23;i++){
        const a=phase(t*.076+i*.781),x=phase(i*216+a*202,4844),y=623-i%4*6;
        if(!see(x,10))continue;
        c.save();c.globalAlpha=sin(a*PI)*dry*(.89-l.night*.57);
        c.translate(x,y-5*Math.abs(sin(x*.07)));c.rotate(x*.097);
        oval(c,0,0,3.8,1.9,i%2?'#f0a3bf':'#ffd9e6');line(c,-3,0,1,.1,'#d9809f',.5);c.restore();
      }
      if(l.wet>.006){
        for(const [x,y] of [[97,418],[407,418],[828,386],[949,406],[1220,409],[1282,413],[1652,413],[2480,419],[3089,421],[3454,421],[3575,331],[3951,331],[4584,408],[4725,408]]){
          if(!see(x,28))continue;
          for(let j=0;j<3;j++){
            const a=phase(t*(1.25+.09*(x%5))+j*.31+x*.13),u=min(1,a/.77);
            const px=x+j*3-5*u,py=y+(588-y)*u*u;
            c.save();c.globalAlpha=l.wet*.67;
            if(a<.77)line(c,px,py,px-.2,py+2+8*u,'#e1f3ffd9',.86);
            else {const k=(a-.77)/.23;
              c.globalAlpha*=1-k;HongdaeWeather.splash(c,px,588,k,13,l.wet);
              c.strokeStyle='#c9d9ed';c.lineWidth=.77;c.beginPath();c.ellipse(px,588,k*11,k*2,0,0,tau);c.stroke()}
            c.restore();
          }
        }
      }
    }
    function behind(c,ground,l,cam,view,quiet,playerX,panorama){
      const left=cam/scale,right=left+view/scale,see=(x,r)=>x+r>left&&x-r<right;
      const t=quiet?0:l.time;
      const hx=(playerX??-5000)/scale;
      nearWalkers.length=0;
      road.advance(l,quiet,hx);road.state.flock=null;
      road.state.playerOffset=quiet?0:(KoreaCourier.playerLane(hx,pathY,road.state.rider?.courier??null)-pathY)*scale;
      for(const delta of [0,1406]){
        const a=delta?3960:0,b=delta?width:2554;
        if(left>b||right<a)continue;
        const lo=max(left,a)-delta,hi=min(right,b)-delta;
        const visible=(x,r)=>x+r>lo&&x-r<hi;
        c.save();c.beginPath();c.rect(a*scale,-1000,(b-a)*scale,4000);c.clip();
        c.translate(delta*scale,0);
        c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
        if(!quiet)windows(c,l,lo,hi,t);
        // Reflection angles depend on the camera, not on how the panorama
        // is split at the bookshop and florist.
        StreetGlass.homes(c,left-delta,right-left,l,panorama);
        c.restore();
        if(!quiet)runner(c,t,l,ground,lo,hi);
        c.translate(0,ground-pathY*scale);c.scale(scale,scale);
        if(!quiet){garden(c,t,l,visible);pets(c,t,l,visible);details(c,t,l,visible)}
        neighbours(c,t,l,visible);
        c.restore();
      }
      if(right>passage.debut&&left<passage.debut+passage.width){
        c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);clientele(c,t,l,see);c.restore();
      }
      if(quiet)return;
      c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
      road.doorstep(c,left,right);
      c.restore();pedestrians(c,t,l,ground,left,right,(playerX??-5000)/scale);
    }
    function front(c,ground,l,cam,view,span,quiet,walkLine=.77){
      if(quiet)return;
      const left=cam/scale,right=left+view/scale;
      c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
      road.draw(c,l,left,right);
      if(view<width*scale*.9)canopy(c,l,left,right,span/scale,walkLine);
      c.restore();
    }
    function ahead(c,l,ground,cam,view){
      for(const a of nearWalkers)drawWalker(c,a,l.time,l,ground,cam/scale,(cam+view)/scale);
    }
    return {road:road.state,breeze,behind,ahead,front,resources};
  }
  window.ResidentialLife={create};
})();
