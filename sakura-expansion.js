// Sakura Café: scene geometry, actors and navigation share the same world
// coordinates. Keep the original room atlas and tutorial intact.
(() => {
  'use strict';
  const factor=1.65;
  const sources=new Map();
  function load(name){
    const img=new Image();
    sources.set(img,'assets/rooms/'+name+'.webp');
    return img;
  }
  function prepare(){
    for(const [img,path] of sources)if(!img.src)img.src=path;
    return resources;
  }
  const extension=load('sakura-extension-v2'), bar=load('sakura-bar-v3'), left=load('sakura-left-v4'), seated=load('sakura-couple-v2'),
    student=load('sakura-student'), visitor=load('sakura-visitor'), visitorIdle=load('sakura-visitor-idle');
  // Le mur du fond est plein. Seule la porte est vitrée : voici la rue de jour derrière elle, le reste de l'image est transparent.
  const jour={left:load('sakura-left-jour')};
  const clarte=l=>(1-l.night)*(1-.42*l.gold-.22*l.over);
  function vitres(c,img,light,...cadre){
    const part=clarte(light);
    if(part<.004||!(img?.naturalWidth||img?.width))return;
    c.save();c.globalAlpha=part;c.drawImage(img,...cadre);c.restore();
  }
  const resources=[extension,bar,left,seated,student,visitor,visitorIdle,...Object.values(jour)];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
  const mix=(a,b,t)=>a+(b-a)*t;
  // Source floor join and world join are measured separately. Never stretch
  // the existing cafe to accommodate the annex.
  const sourceFloor=584/941, sill=.697;
  const geometry={counterStart:.573,staffStart:.748,counterEnd:1.102,passageEnd:1.202,staffBack:.684,passageBack:.578,staffFront:.714,publicFront:.748,
    couple:{u:1.33,v:.884},student:{u:1.525,v:.781}};
  const key='koreaboo-sakura-training';
  let training=false,clock=0,visitorState;
  try{training=localStorage.getItem(key)==='yes'}catch{}
  const authorize=()=>{training=true;try{localStorage.setItem(key,'yes')}catch{}};
  const hasAccess=()=>training;
  function reset(){
    clock=0;resetVisitor();
  }
  reset();
  const behind=(x,foot,w,h)=>x/w>=geometry.staffStart&&x/w<geometry.counterEnd&&foot/h<=geometry.staffFront;
  const inPassage=(x,foot,w,h)=>x/w>=geometry.counterEnd&&x/w<=geometry.passageEnd&&foot/h<.748;
  function canWalk(x,foot,w,h){
    const u=x/w,v=foot/h;
    if(v>=geometry.publicFront)return true;
    if(v>=.724&&!(u>=geometry.counterStart&&u<geometry.passageEnd))return true;
    if(!training||u<geometry.staffStart||u>geometry.passageEnd)return false;
    if(u<geometry.counterEnd)return v>=geometry.staffBack&&v<=geometry.staffFront;
    // The left corridor wall recedes towards the actual reserve door.
    // Narrow the walkable area with depth so feet cannot cross the panelling.
    const inset=.039*clamp((geometry.staffBack-v)/(geometry.staffBack-geometry.passageBack),0,1);
    return v>=geometry.passageBack&&u>=geometry.counterEnd+inset;
  }
  function move(x,foot,nx,nfoot,w,h){
    const dest=clamp(nfoot,h*(training?geometry.passageBack:.724),h*.933);
    let xx=x,yy=foot;
    const along=(ax,ay,bx,by)=>{
      const count=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/Math.max(1,h*.008)));
      for(let i=1;i<=count;i++)if(!canWalk(ax+(bx-ax)*i/count,ay+(by-ay)*i/count,w,h))return false;
      return true;
    };
    if(along(xx,yy,nx,yy))xx=nx;
    if(along(xx,yy,xx,dest))yy=dest;
    return {x:xx,foot:yy};
  }
  // All actors use this same perspective projection and baseline. A seated
  // adult occupies ~74-79% of their own standing height at the same depth.
  function adultHeight(foot,h){return h*(.455+(foot/h-.724)*.87);}
  function seatedHeight(foot,h){return adultHeight(foot,h)*.76;}

  // Measure alpha extents once when an asset is decoded. These are rendering
  // bounds, not resized or deformed source images.
  const boundsCache=new WeakMap();
  function bounds(img,cols=1,rows=1){
    if(boundsCache.has(img))return boundsCache.get(img);
    if(!img.naturalWidth)return null;
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    const p=c.getContext('2d',{willReadFrequently:true});p.drawImage(img,0,0);
    const {data}=p.getImageData(0,0,c.width,c.height),cw=c.width/cols,ch=c.height/rows;
    const out=[];
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const left=Math.round(col*cw),right=Math.round((col+1)*cw),top=Math.round(row*ch),bottom=Math.round((row+1)*ch);
      let x0=right,y0=bottom,x1=left,y1=top;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)if(data[(y*c.width+x)*4+3]>100){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);}
      if(x1<=x0||y1<=y0){out.push(null);continue;}
      // Use the head/shoulders for the horizontal anchor, not a swinging shoe.
      let tx0=x1,tx1=x0;
      for(let y=y0+Math.floor((y1-y0)*.10);y<=y0+Math.floor((y1-y0)*.35);y++)
        for(let x=x0;x<=x1;x++)if(data[(y*c.width+x)*4+3]>160){tx0=Math.min(tx0,x);tx1=Math.max(tx1,x);}
      out.push({x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,pivot:tx1>=tx0?(tx0+tx1)*.5-x0:(x1-x0)*.5});
    }
    boundsCache.set(img,out);return out;
  }
  // Keep the entire inherited banquette. The central plate begins at the
  // pastry cabinet's left front, and the annex starts at the corridor jamb.
  // All source geometry is projected linearly; varying vertical scale across
  // the plate would bend chair legs, cushion seams and doorway lintels.
  const plate={left:.525,right:1.218,cut:1660,floor:669,start:116,end:1318};
  const bx=(x,w)=>w*(plate.left+(plate.right-plate.left)*x/plate.cut);
  const by=(x,y,h)=>h*(y<=plate.floor?sill*y/plate.floor:sill+(1-sill)*(y-plate.floor)/(941-plate.floor));
  const projections=new Map();
  function barPlate(art=bar){
    if(projections.has(art))return projections.get(art);
    if(!art.naturalWidth)return null;
    const c=document.createElement('canvas');c.width=plate.cut;c.height=1000;
    const p=c.getContext('2d');
    p.drawImage(art,0,0,plate.cut,plate.floor,0,0,plate.cut,1000*sill);
    p.drawImage(art,0,plate.floor,plate.cut,941-plate.floor,0,1000*sill,plate.cut,1000*(1-sill));
    projections.set(art,c);return c;
  }
  function grade(c,x,width,h,light){
    const {night,over}=light;
    c.save();c.globalCompositeOperation='screen';
    c.globalAlpha=.035+.06*night;c.fillStyle='#ffd2a0';
    c.fillRect(x,h*.685,width,h*.315);
    c.globalCompositeOperation='source-over';c.globalAlpha=.19+.12*night;
    const shade=c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#1c102866');shade.addColorStop(.58,'#29192308');shade.addColorStop(1,'#21152d48');
    c.fillStyle=shade;c.fillRect(x,0,width,h);
    // En plein jour, la rue éclaire aussi la salle par la vitrine.
    if(night<1){c.globalCompositeOperation='screen';c.globalAlpha=.15*(1-night)*(1-.6*over);c.fillStyle='#ffe6d4';c.fillRect(x,0,width,h);}
    c.restore();
  }
  const barSide=[[1318,439],[1379,437],[1381,611],[1290,669],[1290,485],[1318,472]];
  function shape(c,vertices,w,h){
    c.beginPath();vertices.forEach(([u,v],i)=>{
      const xx=bx(u,w),yy=by(u,v,h);if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);
    });c.closePath();
  }
  // Left scene shares the same camera projection, the same woodwork and
  // floor palette as the bar. Its case edge exactly meets the existing case.
  const leftCut=1575;
  function drawLeft(c,w,h,light){
    if(!left.naturalWidth)return;
    const dx=bx(plate.start,w),dw=dx,leftFloor=669,sh=left.naturalHeight;
    c.drawImage(left,0,0,leftCut,leftFloor,0,0,dw,h*sill);
    vitres(c,jour.left,light,0,0,leftCut,leftFloor,0,0,dw,h*sill);
    // Underpaint the incoming floor seam with the new left floor, not the
    // old soft atlas; the counter's feather layer blends over this overlap.
    c.drawImage(left,0,leftFloor,left.naturalWidth,sh-leftFloor,0,h*sill,dw*left.naturalWidth/leftCut,h*(1-sill));
    grade(c,0,dw,h,light);
  }
  function finDeFresque(c,w,h,light){
    if(!left.naturalWidth)return;
    const dx=bx(plate.start,w),scale=dx/leftCut,edge=left.naturalWidth-leftCut;
    // La fin de la fresque et sa lampe entière passent devant le mur du comptoir, sans répéter la vitrine.
    const destWidth=edge*scale,top=440;
    // Le bord suit le contour de la vitrine : le bouquet reste entier. Les deux dessins n'ont pas tout à fait le même contour ;
    // entre les deux, on prolonge le mur nu.
    const contour=points=>{c.beginPath();c.moveTo(dx,0);c.lineTo(dx+destWidth,0);
      for(const [x,y] of points)c.lineTo(bx(x,w),by(x,y,h));c.lineTo(dx,by(116,points.at(-1)[1],h));c.closePath();c.clip();};
    const haut=[[200.6,314.8],[180,318.5],[170,320.8],[158,323.4],[148,327.2],[140,332],[134,339.5]];
    const pose=(x,y,L,H)=>c.drawImage(left,x,y,L,H,dx,by(116,y,h),bx(170,w)-dx,by(116,y+H,h)-by(116,y,h));
    c.save();contour([...haut,[129,349],[126.2,358],[125.4,368],[125.4,408]]);
    pose(1512,330,12,63);pose(1572,392,2,16);
    contour([...haut,[128,348.5],[122,355],[118,361],[116,366]]);
    c.drawImage(left,leftCut,0,edge,top,dx,0,destWidth,h*sill*top/669);
    grade(c,dx,destWidth,h,light);c.restore();
    // Un poteau de bois sépare la fresque du mur du comptoir. Il descend jusqu'à la vitrine et passe derrière la cloche à gâteaux.
    const img=barPlate();if(!img)return;
    const a=bx(186,w),b=bx(217,w),pied=by(225,319,h),ligne=1000*sill/669,large=b-a;
    c.save();c.beginPath();c.rect(a-large*.3,0,large*1.6,pied);
    // Deux découpes de suite : cloche et plateau se chevauchent.
    c.moveTo(bx(211,w),by(259,291,h));
    c.ellipse(bx(259,w),by(259,291,h),bx(307,w)-bx(259,w),by(259,291,h)-by(259,234,h),0,Math.PI,Math.PI*2);c.closePath();
    c.clip('evenodd');c.beginPath();c.rect(a-large*.3,0,large*1.6,pied);
    c.rect(bx(206,w),by(206,281,h),bx(312,w)-bx(206,w),by(206,296,h)-by(206,281,h));
    c.clip('evenodd');
    // Le même bois que le comptoir, dans le sens du fil.
    c.drawImage(img,528,520*ligne,100,96*ligne,a,0,large,pied);
    const nuance=(x,y,u,v,X,Y,L,H,arrets)=>{const g=c.createLinearGradient(x,y,u,v);for(const [p,col] of arrets)g.addColorStop(p,col);c.fillStyle=g;c.fillRect(X,Y,L,H);};
    nuance(a,0,b,0,a,0,large,pied,[[0,'#150b10d0'],[.09,'#150b1040'],[.13,'#ffd9a052'],[.2,'#ffd9a008'],[.8,'#150b1010'],[.87,'#ffd9a030'],[.91,'#150b1050'],[1,'#150b10d8']]);
    nuance(0,0,0,pied,a,0,large,pied,[[0,'#160c18a0'],[.45,'#160c1838'],[1,'#160c1800']]);
    nuance(b,0,b+large*.3,0,b,0,large*.3,pied,[[0,'#160c1870'],[1,'#160c1800']]);
    nuance(a,0,a-large*.3,0,a-large*.3,0,large*.3,pied,[[0,'#160c1850'],[1,'#160c1800']]);
    c.restore();
  }
  function drawCentral(c,w,h,light){
    const img=barPlate();if(!img)return;
    const x=bx(plate.start,w),right=bx(plate.end,w),width=right-x,sw=plate.end-plate.start;
    const strip=(sx,span,alpha)=>{
      c.globalAlpha=alpha;
      c.drawImage(img,sx,1000*sill,span,1000*(1-sill),bx(sx,w),h*sill,bx(sx+span,w)-bx(sx,w),h*(1-sill));
    };
    c.save();
    // Do not fade the furniture: only blend the reflected light on the floor.
    c.drawImage(img,plate.start,0,sw,1000*sill,x,0,width,h*sill);
    const edge=35,count=14;
    strip(plate.start+edge,sw-2*edge,1);
    for(let i=0;i<count;i++){
      const n=edge/count,alpha=ease((i+.5)/count);
      strip(plate.start+i*n,n,alpha);
      strip(plate.end-(i+1)*n,n,alpha);
    }
    c.globalAlpha=1;grade(c,x,width,h,light);c.restore();
    // The countertop projects in front of the corridor wall. Keep its actual
    // side silhouette rather than cutting the cabinet at the architecture seam.
    c.save();shape(c,barSide,w,h);c.clip();
    const entireX=bx(0,w),entireW=bx(plate.cut,w)-entireX;
    c.drawImage(img,entireX,0,entireW,h);
    grade(c,entireX,entireW,h,light);c.restore();

  }
  function windowAtmosphere(c,w,h,light,t){
    const l=bx(plate.start,w)/leftCut,sy=h*sill/669;
    const glass=(x,y,width,height,seed)=>{
      c.save();c.beginPath();c.rect(x,y,width,height);c.clip();
      const day=(1-light.night)*(.10-.04*light.over);
      c.globalCompositeOperation='screen';c.globalAlpha=Math.max(0,day);
      c.fillStyle='#b9d8f6';c.fillRect(x,y,width,height);
      c.globalCompositeOperation='source-over';c.globalAlpha=1;
      if(light.wet>.01&&window.HongdaeWeather?.windowRain){
        c.translate(x,y);c.scale(4,4);
        HongdaeWeather.windowRain(c,width/4,height/4,t,light,seed,.40);
      }
      c.restore();
    };
    // La porte suit le temps qu'il fait dehors.
    glass(77*l,135*sy,160*l,465*sy,31);
  }
  function paint(c,w,h,light,t){
    if(!extension.naturalWidth)return;
    const sh=extension.naturalHeight,sw=extension.naturalWidth;
    // The intact, straight original reserve passage and lounge are one plate.
    // The previous central plate's distorted duplicate doorway is not drawn.
    const cut=200,dx=bx(plate.end,w),dw=w*factor-dx;
    const underlap=bx(35,w)-bx(0,w),underCut=cut-underlap/dw*(sw-cut);
    c.drawImage(extension,cut,0,sw-cut,sh*sourceFloor,dx,0,dw,h*sill);
    c.drawImage(extension,underCut,sh*sourceFloor,sw-underCut,sh*(1-sourceFloor),dx-underlap,h*sill,dw+underlap,h*(1-sill));
    grade(c,dx,dw,h,light);
    drawLeft(c,w,h,light);
    drawCentral(c,w,h,light);
    finDeFresque(c,w,h,light);
    if(left.naturalWidth)windowAtmosphere(c,w,h,light,t);
  }
  // Real foreground silhouettes: the glass display and the front bar top,
  // till, cups, vase and right side. The espresso workbench stays behind staff.
  const foreground=[
    [[116,668],[116,552],[126,552],[126,355],[132,339],[149,327],[175,319],
     [477,319],[503,323],[527,340],[530,451],[491,478],[491,669]],
    [[485,669],[485,477],[511,463],[550,450],[565,450],[565,420],[585,417],
     [585,450],[628,450],[646,388],[749,388],[760,449],[910,449],
     [925,430],[961,430],[971,450],[977,410],[1000,410],[1007,450],
     [1177,450],[1177,415],[1217,415],[1224,450],[1241,450],[1241,407],
     [1224,389],[1224,359],[1265,335],[1303,355],[1320,383],[1301,413],
     [1297,440],[1379,437],[1381,611],[1290,669]]
  ];
  function mask(c,atlas,w,h,x,foot,light){
    if(!behind(x,foot,w,h))return;
    c.save();c.beginPath();
    for(const shape of foreground){
      shape.forEach(([u,v],i)=>{const xx=bx(u,w),yy=by(u,v,h);if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);});
      c.closePath();
    }
    c.clip();drawCentral(c,w,h,light);c.restore();
  }

  // Limit staff actors to the real foreground height before compositing
  // their sprite and reflection; the cabinet base must never show feet.
  function clipStaff(c,w,h,x,foot){
    if(!behind(x,foot,w,h))return false;
    c.save();c.beginPath();c.rect(0,0,w*factor,h*.685);c.clip();return true;
  }
  const seats={
    table:{u:.398,v:.679,dir:-1,approach:.77},
    lounge:{u:1.403,v:.692,dir:-1,approach:.79},
    'window-seat':{u:1.482,v:.655,dir:1,approach:.83,stool:true}
  };
  const entry={u:1.15,v:.80,work:.699,inside:1.03};
  function guide(c,w,h,x,foot,t){
    const u=x/w,back=behind(x,foot,w,h)||inPassage(x,foot,w,h);
    if(Math.abs(u-entry.u)>.29)return;
    const cx=entry.u*w,y=h*.755,sz=h*.018;
    c.save();c.fillStyle='#d5bcf4';c.strokeStyle='#f0daff';c.lineCap='round';c.lineJoin='round';
    c.globalAlpha=training?.78:.48;
    for(let i=0;i<2;i++){
      const yy=y+i*sz*.95,sign=back?-1:1;
      c.beginPath();c.moveTo(cx-sz*.7,yy+sign*sz*.35);c.lineTo(cx,yy-sign*sz*.35);c.lineTo(cx+sz*.7,yy+sign*sz*.35);
      c.lineWidth=h*.0035;c.stroke();
    }
    const label=back?'Sortie du bar':training?'Accès comptoir':'Accès personnel';
    c.font='600 '+Math.round(h*.025)+'px system-ui';c.textAlign='center';c.textBaseline='middle';
    const ww=c.measureText(label).width+h*.046,hh=h*.043,ly=h*.20;
    c.globalAlpha=.95;c.fillStyle='#38234de8';c.strokeStyle='#d9b6ee';c.lineWidth=h*.0013;
    c.beginPath();c.roundRect(cx-ww/2,ly-hh/2,ww,hh,hh/2);c.fill();c.stroke();
    c.fillStyle='#fff0fb';c.fillText(label,cx,ly);c.restore();
  }
  function seatMask(c,w,h,key,light){
    if(key!=='table'||!left.naturalWidth)return;
    // The tabletop and pedestal are in front of Hana's knees.
    const sx=bx(plate.start,w)/leftCut,sy=h*sill/669;
    c.save();c.beginPath();
    for(const shape of [
      [[925,472],[932,465],[1063,465],[1075,472],[1070,482],[1007,485],[1006,616],[1029,627],[1034,638],[1030,642],[961,642],[958,636],[962,628],[990,617],[991,485],[931,482]],
      [[979,464],[982,435],[971,425],[976,404],[996,396],[1016,404],[1024,426],[1012,438],[1010,464]]
    ]){shape.forEach(([x,y],i)=>{if(i)c.lineTo(x*sx,y*sy);else c.moveTo(x*sx,y*sy);});c.closePath();}
    c.clip();drawLeft(c,w,h,light);c.restore();
  }
  function coffeeEffect(c,w,h,t){
    if(t<1.6||t>6.4)return;
    const x=bx(907,w),y=by(907,385,h),scale=h/1080;
    c.save();c.translate(x,y);c.scale(scale,scale);
    c.fillStyle='#f5e3cc';c.strokeStyle='#b88f62';c.lineWidth=1.5;
    c.beginPath();c.ellipse(0,0,11,3,0,0,Math.PI*2);c.fill();
    c.beginPath();c.moveTo(-8,-12);c.lineTo(-6,-2);c.quadraticCurveTo(0,2,6,-2);c.lineTo(8,-12);c.closePath();c.fill();c.stroke();
    c.beginPath();c.ellipse(0,-12,8,2.4,0,0,Math.PI*2);c.fillStyle='#64351e';c.fill();
    c.strokeStyle='#ead6bc';c.lineWidth=2;c.beginPath();c.arc(8,-7,4,-Math.PI/2,Math.PI/2);c.stroke();
    if(t>2&&t<5){c.strokeStyle='#b56e39';c.lineWidth=2;c.beginPath();c.moveTo(0,-25);c.lineTo(Math.sin(t*23)*.8,-13);c.stroke();}
    if(t>=3)steam(c,0,-13,110,t);c.restore();
  }

  // Local time, paused with the game. A finite-state guest enters, chooses
  // a pastry, orders, collects it, and exits through the same actual door.
  // Position & cycle derive from actual distance travelled; no arbitrary
  // time-driven stepping or continuously sliding feet while idle.
  const route=[
    {x:.054,y:.724},{x:.103,y:.810},{x:.650,y:.810,wait:4.5,mode:'browse'},
    {x:.810,y:.810,wait:5,mode:'order'},{x:.810,y:.810,wait:7,mode:'collect'},
    {x:.105,y:.843},{x:.054,y:.724,wait:8,mode:'outside'},{x:.054,y:.724}
  ];
  // Yuna sert ici. Le client garde ses distances : il ne s'arrête jamais contre Hana, ni devant elle.
  const STAFF=.835;
  const gene=(x,foot,px,playerFoot,h)=>playerFoot>h*.735&&Math.abs(playerFoot-foot)<h*.17&&Math.abs(x-px)<h*.2;
  function placeLibre(voulu,x,px,w,h){
    const cote=x<px?-1:1,tient=p=>p>w*.585&&p<w*1.06;
    for(const c of [cote,-cote])if(tient(px+c*h*.31))return px+c*h*.31;
    return voulu;
  }
  // Hana le contourne d'elle-même, d'un léger pas de côté, sans que rien ne bloque jamais son chemin.
  function contourne(x,foot,vx,w,h){
    const s=visitorState,dx=s.x*w-x,dy=foot-(s.y+s.offset)*h;
    if(!vx||s.opacity<.5||dx*vx<=0||Math.abs(dx)>h*.34||Math.abs(dy)>h*.058)return 0;
    return (dy<0&&foot>h*(geometry.publicFront+.004)?-1:1)*h*.17;
  }
  function tick(dt,w,h,px,playerFoot,motion){
    if(dt<=0||motion)return;
    // L'étudiant tape par à-coups, comme ses mains le montrent.
    const son=window.HongdaeAudio;
    if(clock%16<10&&Math.floor(clock/1.35)!==Math.floor((clock+dt)/1.35))son?.joue?.('portable',{x:geometry.student.u*w});
    clock+=dt;const s=visitorState,cible=route[s.index+1];s.tour=Math.max(0,(s.tour||0)-dt);
    if(!cible){resetVisitor();return;}
    // Hana est-elle posée quelque part, ou seulement de passage ? Il ne s'écarte que si elle s'arrête près de lui.
    const elan=s.hana===undefined?0:(px-s.hana)/dt;s.hana=px;s.calme=Math.abs(elan)<h*.08?(s.calme||0)+dt:0;
    const X=s.x*w,debout=['browse','order','collect'].includes(cible.mode);
    // Quand Hana va vers Yuna ou lui parle, il attend son tour devant la vitrine. Trop longtemps, il repart.
    const attend=cible.mode==='order'&&!s.parti&&playerFoot>h*.735&&Math.abs(px-STAFF*w)<h*.8;
    if(attend&&(s.attente=(s.attente||0)+dt)>18){s.index=route.findIndex(r=>r.mode==='outside')-2;s.but=null;return;}
    let but=s.but??(attend?X:cible.x*w);
    if((debout||attend)&&s.calme>.25&&gene(but,(s.y+s.offset)*h,px,playerFoot,h))s.but=but=placeLibre(but,X,px,w,h);
    const dx=but-X,dy=attend?0:(cible.y-s.y)*h,reste=Math.hypot(dx,dy);
    if(reste<h*.004||(s.mode!=='walk'&&reste<h*.02)){
      if(!cible.wait){s.index++;s.but=null;s.parti=false;return;}
      if(cible.mode==='collect'&&!(s.timer>0))son?.metier?.('cafe',STAFF*w,'service');
      if(cible.mode==='outside'&&!(s.timer>0))son?.door?.('cafe',.054*w);
      s.mode=attend?'browse':cible.mode;s.vitesse=0;s.opacity=cible.mode==='outside'?0:1;
      // Il se tourne vers le comptoir, de quelque côté qu'il soit.
      const face=X>(STAFF+.03)*w?-1:1;if(debout&&s.dir!==face){s.dir=face;s.tour=.28;}
      if(attend)return;
      s.timer=(s.timer||0)+dt;
      if(s.timer>=cible.wait){s.index++;s.timer=0;s.parti=false;if(cible.mode!=='order')s.but=null;if(s.index>=route.length-1)resetVisitor();}
      return;
    }
    if(!attend)s.parti=true;
    const currentY=(s.y+s.offset)*h;
    const sameLane=Math.abs(s.y*h-playerFoot)<h*.095;
    const ahead=Math.sign(dx)*(px-X)>0&&Math.abs(px-X)<h*.26;
    // Smoothly choose a nearby free lane, rather than snapping around Hana.
    const desired=sameLane&&ahead?(s.y*h<playerFoot?-.060:.060):0;
    s.offset=mix(s.offset,desired,1-Math.exp(-dt*5));
    const height=adultHeight(currentY,h),halte=cible.wait||s.index+2>=route.length;
    // Speed up and slow down over one step around each stop.
    // Il ne marche jamais collé à elle : s'ils vont du même côté, il ralentit et la laisse partir devant.
    const ensemble=Math.abs(px-X)<h*.27&&Math.abs(playerFoot-currentY)<h*.17&&Math.abs(elan)>h*.08&&elan*dx>0;
    const allure=height*.73*(ensemble?.22:sameLane&&ahead?.76:1);
    s.vitesse=Math.min((s.vitesse||0)+allure/.35*dt,allure,halte?allure*.14+Math.sqrt(2*allure/.42*reste):allure);
    const distance=Math.min(reste,s.vitesse*dt);
    s.x+=dx/reste*distance/w;s.y+=dy/reste*distance/h;
    if(!s.distance&&distance>0)son?.door?.('cafe',.054*w);
    s.distance+=distance;s.mode='walk';son?.marcheur?.('visiteur',2*Math.PI*s.distance/(height*.98),s.x*w);
    // Turn around in about a quarter of a second.
    const sens=dx>=0?1:-1;if(Math.abs(dx)>h*.004&&sens!==s.dir){s.dir=sens;s.tour=.28;}
    s.opacity=clamp((s.x-.054)/.008,0,1);
  }
  function resetVisitor(){visitorState={index:0,x:.054,y:.724,distance:0,dir:1,offset:0,mode:'walk',opacity:0};}
  function actors(w,h,motion){
    const s=visitorState,all=[];
    if(!motion&&s.opacity>.02&&visitor.naturalWidth)all.push({kind:'visitor',x:s.x*w,foot:clamp((s.y+s.offset)*h,h*.724,h*.924),state:s});
    if(seated.naturalWidth)all.push({kind:'couple',x:geometry.couple.u*w,foot:geometry.couple.v*h});
    if(student.naturalWidth)all.push({kind:'student',x:geometry.student.u*w,foot:geometry.student.v*h});
    return all.sort((a,b)=>a.foot-b.foot);
  }
  function shadow(c,x,foot,width,h,alpha=1){
    c.save();c.globalAlpha=alpha;c.translate(x,foot);c.scale(1,.17);
    const g=c.createRadialGradient(0,0,0,0,0,width*.5);
    g.addColorStop(0,'#2f202856');g.addColorStop(.54,'#2f20282b');g.addColorStop(1,'#2f202800');
    c.fillStyle=g;c.fillRect(-width/2,-width/2,width,width);c.restore();
  }
  function reflect(c,img,b,x,foot,scale,pivot,dir,alpha=.065){
    c.save();c.translate(x,foot+1);c.scale(dir,-.33);c.globalAlpha=alpha;
    c.drawImage(img,b.x,b.y,b.w,b.h,-pivot*scale,-b.h*scale,b.w*scale,b.h*scale);c.restore();
  }
  function renderVisitor(c,a,h,light){
    const s=a.state,walking=s.mode==='walk';
    const img=walking?visitor:visitorIdle,frames=bounds(img,walking?4:3,walking?2:1);if(!frames)return;
    const heights=frames.filter(Boolean).map(b=>b.h).sort((a,b)=>a-b);
    const typical=heights[Math.floor(heights.length/2)]||1;
    const height=adultHeight(a.foot,h),stride=height*.98;
    const frame=walking?Math.floor((s.distance/stride%1)*8)
      :s.mode==='order'?((s.timer||0)%2.4<1.3?1:0):s.mode==='collect'?((s.timer||0)<4.5?2:0):0;
    const b=frames[frame]||frames.find(Boolean);if(!b)return;
    const tour=1-(s.tour||0)/.28,scale=height/typical,opacity=s.opacity,dir=(tour<.5?-s.dir:s.dir)*(1-.4*Math.sin(Math.PI*tour));
    shadow(c,a.x,a.foot,height*.5,h,opacity);
    reflect(c,img,b,a.x,a.foot,scale,b.pivot,dir,.075*opacity);
    c.save();c.globalAlpha=opacity;c.translate(a.x,a.foot);c.scale(dir,1);c.imageSmoothingQuality='high';
    c.drawImage(img,b.x,b.y,b.w,b.h,-b.pivot*scale,-b.h*scale,b.w*scale,b.h*scale);
    if(light?.room)window.KoreaLumiere?.relief(c,img,[b.x,b.y,b.w,b.h],-b.pivot*scale,-b.h*scale,b.w*scale,b.h*scale,dir<0?-1:1,light,a.x);
    c.restore();
  }
  function groupMetrics(kind,foot,h){
    const img=kind==='couple'?seated:student,b=bounds(img)?.[0];if(!b)return null;
    const height=seatedHeight(foot,h),scale=height/b.h;
    return {img,b,height,scale,width:b.w*scale};
  }
  function renderGroup(c,a,h,motion,light){
    const m=groupMetrics(a.kind,a.foot,h);if(!m)return;
    const {img,b,height,scale,width}=m,x=a.x,foot=a.foot;
    shadow(c,x,foot,width*.93,h);reflect(c,img,b,x,foot,scale,b.w/2,1,.045);
    c.save();c.imageSmoothingQuality='high';c.drawImage(img,b.x,b.y,b.w,b.h,x-width/2,foot-height,width,height);
    if(light?.room)window.KoreaLumiere?.relief(c,img,[b.x,b.y,b.w,b.h],x-width/2,foot-height,width,height,1,light,x);
    c.restore();
    if(motion)return;
    // Small local cues show that the guests are actually using the cafe,
    // with the furniture and feet staying absolutely still.
    const left=x-width/2,top=foot-height;
    if(a.kind==='student'){
      // Typing bursts alternate with reading pauses. Only the hands move;
      // laptop, table and body remain on their registered positions.
      const working=clock%16<10;
      if(working){
        const sx=.355,sy=.380,sw=.145,sh=.061;
        const dx=left+width*sx,dy=top+height*sy,dw=width*sw,dh=height*sh;
        const rise=Math.sin(clock*21)*height*.0027;
        c.save();c.beginPath();c.ellipse(dx+dw*.5,dy+dh*.53,dw*.52,dh*.52,0,0,Math.PI*2);c.clip();
        c.drawImage(img,b.x+b.w*sx,b.y+b.h*sy,b.w*sw,b.h*sh,dx,dy+rise,dw,dh);c.restore();
      }
      steam(c,left+width*.21,top+height*.39,height,clock);
    }else{
      // The cups and table are stationary even as their warmth dissipates.
      steam(c,left+width*.41,top+height*.42,height,clock);
      steam(c,left+width*.61,top+height*.42,height,clock+.7);
    }
  }
  function steam(c,x,y,height,t){
    c.save();c.strokeStyle='#fff0db';c.lineWidth=Math.max(.6,height*.0035);
    for(let i=0;i<2;i++){
      const p=(t*.50+i*.5)%1,xx=x+height*.009*Math.sin(p*7+i),yy=y-height*.067*p;
      c.globalAlpha=.22*Math.sin(p*Math.PI);c.beginPath();c.moveTo(xx,yy);c.bezierCurveTo(xx+height*.012,yy-height*.012,xx-height*.009,yy-height*.022,xx,yy-height*.032);c.stroke();
    }
    c.restore();
  }
  function drawActor(c,a,h,motion,light){
    if(a.kind==='visitor')renderVisitor(c,a,h,light);else renderGroup(c,a,h,motion,light);
  }
  function avoidActors(x,foot,nx,nfoot,w,h){
    for(const kind of ['couple','student']){
      const g=geometry[kind],m=groupMetrics(kind,g.v*h,h);if(!m)continue;
      const radius=m.width*.46,ry=h*.029;
      const occupied=(xx,yy)=>Math.abs(xx-g.u*w)<radius+h*.021&&Math.abs(yy-g.v*h)<ry;
      if(occupied(nx,nfoot)&&!occupied(x,foot))return false;
    }
    return true;
  }
  function staffAttention(w){
    const s=visitorState;
    return s.mode==='order'||s.mode==='collect'?{x:s.x*w,serving:s.mode==='collect'}:null;
  }
  function lighting(x,w,h,base){
    if(x<=w)return base;
    // Chaque lampe compte selon sa distance : la lumière tourne en douceur au lieu de sauter d'une lampe à l'autre.
    let total=0,place=0;
    for(const u of [.96,1.05,1.20,1.27,1.42,1.50,1.62]){const d=(u*w-x)/(.09*w),k=1/(1+d*d)**2;total+=k;place+=u*w*k;}
    return {...base,origin:mix(base.origin,place/total,clamp((x-w)/(.05*w),0,1))};
  }
  window.SakuraExpansion={factor,get resources(){return prepare()},extension,seated,student,visitor,geometry,seats,entry,clipStaff,guide,seatMask,coffeeEffect,adultHeight,reset,tick,authorize,hasAccess,behind,inPassage,move,paint,mask,actors,drawActor,lighting,avoidActors,contourne,staffAttention};
})();
