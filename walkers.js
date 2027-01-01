// Continuous side-view animation. Coordinates are measured on the original
// profile artwork, in a 400-unit body space relative to the neck pivot.
(()=>{
  'use strict';
  const {sin,cos,PI,atan2,hypot}=Math;
  const {ankle,fabricBand}=window.HanaMoon;
  const origin=170,width=440;
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const profiles={
    // Leg landmarks: hip, knee, ankle, resting shoe angle. The mask
    // follows the inside seam. Arm coordinates follow shoulder to elbow.
    lilac:{leg:[12,192,46,267,87,378,-.29],seam:[-9,197,7,229,31,266,48,322,70,400],
      arm:[-12,80,-37,137],sleeve:[-24,65,-1,68,-3,101,-26,145,-46,184,-51,222,-78,219,-64,164,-43,118],
      sides:[-83,128,-37,118,-19,109,-19,141,-31,160,-45,162,-45,188,-34,188,-43,210,49,212,25,156,22,126,37,96]},
    denim:{leg:[-7,186,35,271,83,371,-.32],seam:[-36,173,-31,200,-10,230,18,275,37,329,65,400],
      arm:[-17,89,-43,143],sleeve:[-33,78,-10,71,-4,90,-18,128,-40,176,-52,218,-76,240,-85,209,-59,138],
      sides:[-42,108,-35,148,-38,187,31,184,26,111]},
    olive:{leg:[-10,187,36,279,85,376,-.38],seam:[-32,173,-30,203,-7,238,20,292,41,341,69,400],
      arm:[-12,84,-36,144],sleeve:[-28,77,-6,68,6,79,-2,111,-25,158,-45,208,-65,239,-81,219,-57,155,-41,109],
      sides:[-52,103,-75,121,-75,170,-34,170,-34,184,27,186,31,104]},
    rose:{leg:[-4,178,34,272,81,378,-.38],seam:[-29,142,-31,190,-6,233,12,282,37,348,63,400],
      arm:[-11,82,-34,140],sleeve:[-27,80,-6,67,2,84,-13,127,-37,168,-58,228,-80,225,-63,180,-54,137],
      sides:[-82,115,-40,101,-51,152,-29,161,-30,172,18,172,18,139,27,109]},
    coat:{leg:[6,182,41,282,81,377,-.27],seam:[-14,168,-6,223,13,282,43,331,68,400],
      arm:[-11,84,-39,139],sleeve:[-27,77,0,66,8,90,-15,125,-41,182,-59,217,-79,211,-66,170,-48,118],
      sides:[-78,99,-31,113,-20,143,-45,201,-62,246,-95,295,-61,324,20,334,76,315,38,207,25,160,29,116],skirt:143},
    tan:{leg:[-6,184,32,279,76,373,-.32],seam:[-14,178,-14,219,-5,243,11,281,34,334,64,400],
      arm:[-12,83,-35,142],sleeve:[-32,78,-10,66,4,82,-13,126,-29,161,-30,191,-19,206,-29,229,-67,215,-52,176,-54,144],
      sides:[-62,103,-73,155,-53,164,-67,185,-51,195,5,199,5,177,28,198,28,112]},
    sage:{leg:[-1,178,40,276,82,378,-.32],seam:[-13,178,0,234,20,283,38,323,65,400],
      arm:[-5,83,-21,139],sleeve:[-17,63,7,67,7,105,-9,143,-28,204,-41,223,-54,212,-42,162,-32,122],
      sides:[-84,120,-31,116,-70,177,-43,191,-55,231,-94,274,-66,301,17,316,72,296,32,186,30,118],skirt:186},
    coal:{leg:[-2,191,31,283,78,376,-.31],seam:[-14,181,-3,230,14,285,38,337,61,400],
      arm:[-17,83,-37,143],sleeve:[-36,68,-11,65,2,88,-15,120,-32,171,-46,225,-70,220,-57,162,-49,109],
      sides:[-38,110,-39,187,-84,281,-18,314,9,242,22,186,22,122],skirt:182},
    service:{leg:[10,195,40,279,74,377,-.38],seam:[0,183,12,258,37,329,63,400],
      sides:[-70,106,-67,303,-4,354,79,340,50,207,108,124,91,99],skirt:198},
    courier:{leg:[1,202,34,285,68,374,-.27],seam:[-29,185,-24,218,3,270,24,326,46,400],
      sides:[-63,116,-49,203,41,202,37,182,101,179,103,103]},
    dogwalker:{leg:[-11,196,26,279,61,373,-.18],seam:[-44,182,-32,208,-6,251,8,297,37,363,48,400],
      arm:[-20,86,-42,139],sleeve:[-30,67,-7,74,-9,121,-26,156,-52,199,-69,233,-94,221,-78,188,-78,147],
      sides:[-39,111,-50,206,18,201,23,176,68,209,71,192,23,144,26,96]},
    couple:{leg:[14,238,37,307,70,380,-.34],seam:[-5,236,10,261,27,301,51,365,54,400],
      sides:[-130,94,-120,252,-58,245,0,234,50,241,94,235,70,103,127,83]},
    partner:{leg:[-49,230,-24,301,-10,383,-.16],seam:[-48,235,-46,271,-32,303,-10,369,-14,400],
      sides:[-120,128,-103,228,-21,244,-21,181,-15,138,10,110]}
  };
  // The toe and heel in each source image are angled up. These contact
  // heights are measured at heel strike, flat support and toe-off.
  const soles={lilac:[2,3,-18],denim:[4,5,-13],olive:[4,5,-16],rose:[3,6,-11],
    coat:[3,4,-15],tan:[4,6,-10],sage:[5,5,-19],coal:[3,5,-16],service:[3,4,-14],
    courier:[3,3,-17],dogwalker:[2,2,-18],couple:[6,6,-8],partner:[4,1,-23]};
  for(const name in profiles)profiles[name].sole=soles[name];
  // La manche de rose garde un bout de sac : elle ne lève pas le bras plus haut que l'épaule.
  profiles.rose.levee=1;
  function canvas(w=width,h=400){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  const cache=new WeakMap();
  function layers(src,box,name){
    if(!cache.has(src))cache.set(src,new Map());
    const entries=cache.get(src);
    if(entries.has(name))return entries.get(name);
    const cfg=profiles[name],[sx,sy,sw,sh,pivot]=box,k=400/sh;
    function cut(points,shade=false){
      const img=canvas(),c=img.getContext('2d');
      c.translate(origin,0);c.beginPath();
      for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
      c.closePath();c.clip();c.drawImage(src,sx,sy,sw,sh,-pivot*k,0,sw*k,400);
      if(shade){
        c.globalCompositeOperation='source-atop';c.fillStyle='#180e2342';
        c.fillRect(-origin,0,width,400);
      }
      return img;
    }
    const right=name==='dogwalker'?109:146;
    let leg=[...cfg.seam,right,400,right,325,76,270,43,222,18,cfg.seam[1]];
    if(name==='rose')leg=[...cfg.seam,145,400,114,315,38,195,15,144];
    if(name==='dogwalker')leg=[...cfg.seam,112,400,112,369,91,367,79,359,73,321,42,242,14,182];
    if(name==='partner')leg=[...cfg.seam,24,400,24,369,9,355,-12,305,-28,259,-22,230];
    if(name==='couple')leg=[...cfg.seam,128,400,92,326,48,277,36,229];
    if(['coat','sage','service'].includes(name)){
      const hem=name==='service'?340:name==='coat'?316:296;
      leg=[42,hem+1,56,350,58,400,140,400,128,350,73,hem-1];
    }
    const body=[-125,-1,-125,69,...cfg.sides,112,65,112,-1];
    const r={body:cut(body),leg:cut(leg),back:cut(leg,true)};
    if(cfg.arm){
      r.arm=cut(cfg.sleeve);r.far=cut(cfg.sleeve,true);
      if(name==='tan'){
        // The near hand carries a phone. Use his empty hand on the far
        // wrist instead of duplicating the phone when the arms swing.
        const c=r.far.getContext('2d');
        c.clearRect(-85,191,100,60);
        c.save();c.translate(-43,192);c.rotate(1.13);
        c.drawImage(src,sx+pivot+70/k,sy+157/k,33/k,31/k,-4,-12,33,31);
        c.restore();
      }
      if(name==='sage'){
        const c=r.body.getContext('2d');
        c.drawImage(r.body,origin-27,190,20,31,-47,190,20,31);
      }
    }
    entries.set(name,r);
    return r;
  }
  // Une deuxième toile, plus haute : pour danser, les mains passent au-dessus de la tête.
  const HAUT=84,surface=canvas(),plein=surface.getContext('2d');let p=plein,grande;
  // Warp a continuous limb around its actual pivot in the source drawing.
  function limb(img,rows,left,right,radius){
    let prev;
    for(const row of rows){
      if(prev){
        const mid=Math.round((prev.pivot+row.pivot)*.5);
        const l=radius?Math.max(origin+left,mid-radius):origin+left;
        const r=radius?Math.min(origin+right,mid+radius):origin+right;
        fabricBand(p,img,prev,row,l,r,radius?mid:undefined);
      }
      prev=row;
    }
  }
  function row(v,pivot,cx,cy,angle,scale=1){
    return {v,pivot:pivot+origin,cx,cy,xx:scale*cos(angle),xy:scale*sin(angle)};
  }
  // step: foot already placed on the pavement by demarche.js.
  // dx : de combien cette hanche avance. libre : la jambe qui ne porte pas le poids, de 0 à 1.
  function leg(img,cfg,phase,pace,bob,amount,plant,stance=0,step=null,dx=0,libre=0){
    const [hx,hy,kx,ky,ax,ay,pitch]=cfg.leg;
    const [x,y,roll]=step||ankle(phase,pace),size=step?1:amount;
    const [heel,flat,toe]=cfg.sole;
    const pitchNow=roll*size;
    const contact=pitchNow<0?mix(flat,heel+3,ease(-pitchNow/.23)):mix(flat,toe+21,ease(pitchNow/.82));
    // At rest each heel is on its own side of the hip. The support leg
    // straightens as the weight settles, without locking the knee.
    const rest=stance*(1-ease(amount));
    const tx=plant?.x??(hx+x*size+(step?0:rest*12)+libre*6),ty=plant?.y??(ay+(y-383)*size+contact),ox=hx+dx;bob+=.9*libre;
    const vx=tx-ox,vy=ty-hy-bob;
    const axis=atan2(vx,vy),dist=hypot(vx,vy);
    const bend=Math.acos(Math.min(1,dist/(ay-hy+3+flat)))*(1-.61*Math.abs(rest)*(1-.4*libre));
    const a=axis+bend,b=axis-bend;
    const kneeX=ox+dist*.5*sin(a)/cos(bend),kneeY=hy+bob+dist*.5*cos(a)/cos(bend);
    const upper=atan2(kx-hx,ky-hy)-a,lower=atan2(ax-kx,ay-ky)-b;
    const shoe=roll*size-pitch;
    const rows=[];
    for(const v of [cfg.seam[1],ky-38,ky-26,ky-13,ky,ky+13,ky+26,ky+38,ay-33,ay-23,ay-12,ay,400]){
      const t=ease((v-ky+38)/76),u=ease((v-ay+33)/33);
      const f=(v-ky)/(ky-hy),g=(v-ky)/(ay-ky);
      const ix=mix(kx+f*(kx-hx),kx+g*(ax-kx),t);
      const cx=mix(kneeX+f*(kneeX-ox),kneeX+g*(tx-kneeX),t);
      const cy=mix(kneeY+f*(kneeY-hy-bob),kneeY+g*(ty-kneeY),t);
      rows.push(row(v,mix(ix,ax,u),mix(cx,tx-(v-ay)*sin(shoe),u),
        mix(cy,ty+(v-ay)*cos(shoe),u),mix(mix(upper,lower,t),shoe,u)));
    }
    limb(img,rows,-72,148,55);
  }
  let groceries;
  function marketBag(){
    if(groceries)return groceries;
    const tile=canvas(240,304),c=tile.getContext('2d');
    c.scale(2,2);c.translate(60,12);c.lineJoin='round';c.lineCap='round';
    const ink='#482e2b';
    function paint(d,fill,line=ink,w=1.6){
      const shape=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(shape)}
      if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(shape)}
    }
    function paper(...colors){
      const g=c.createLinearGradient(-46,0,44,8);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    paint('M-42 41L-32 31L43 34L33 47Z','#805039');
    paint('M-28 41Q-16 -23 20 38',null,'#724630',4);
    // Folded paper around a short scored loaf, scallions and an apple.
    paint('M8 48L24 4Q29 -8 39 -5Q47 -1 43 12L30 51Z',paper('#844524','#bc642f','#f3b058','#ffcd80'));
    for(let i=0;i<3;i++)paint('M'+(26-4*i)+' '+(6+10*i)+'q8 -1 12 6',null,'#fff0bd',2.7);
    for(const [x,y,a] of [[-25,12,-.67],[-23,9,-.38],[-19,15,.07],[-17,20,.47]]){
      c.save();c.translate(x,42);c.rotate(a);
      paint('M-2 2Q-8 -17 -5 -'+(43-y)+' Q7 -26 2 5Z',a<-.4?'#466349':'#769049','#303e2a',1);
      paint('M0 2L-3 -21',null,'#bfd188',1.8);c.restore();
    }
    paint('M-7 44Q-17 18 2 23Q20 17 14 42Z','#ae4431');
    paint('M2 23l-2 -6M-6 28l-3 5',null,'#f5bf7d',2);
    paint('M-43 38L29 41L43 34L40 119L24 128L-37 124Z',paper('#ae7347','#e4bc85','#c39662','#e3b787','#93603e'));
    paint('M29 41L43 34L40 119L24 128Z','#805238','#55372c',1);
    paint('M36 40L33 104L40 119L36 79Z','#ae794a',null);
    paint('M-41 41L28 44M-36 119L23 123M-39 49L-36 112',null,'#ffe5ac',1.6);
    paint('M-37 123L-28 113L23 117L24 128Z','#7f492c61',null);
    paint('M-41 54L-30 82L-37 113M26 64L15 91L22 107','#93634342',null);
    // Small olive seal with a sprout.
    paint('M-24 86a16 16 0 1 0 32 0a16 16 0 1 0 -32 0','#455345','#e5c595',2);
    paint('M-8 97Q-6 80 -19 80Q-17 90 -8 88Q3 87 2 76Q-8 76 -8 88Z','#f1d8a4',null);
    for(const [w,col] of [[5,'#69422d'],[2,'#d7ad75']])paint('M-28 50Q-9 -37 14 50',null,col,w);
    groceries=tile;return tile;
  }
  // vie : l'épaule qui avance, l'élan du bras. geste : un bras levé (lever) ou plié (coude), en plus de son balancement.
  function arm(img,cfg,phase,pace,bob,amount,bag,vie,geste){
    const [sx,sy,ex,ey]=cfg.arm;
    const swing=cos(phase-.18)*amount*(vie.bras??1);
    const turn=atan2(ex-sx,ey-sy)+(.26+.36*pace)*swing+.09+.46*pace-Math.min(cfg.levee??9,geste?.lever||0);
    // Le coude se plie quand la main passe devant, et se tend derrière.
    const flex=.15+.96*pace-.12*swing+.1*Math.max(0,-swing)+.055*sin(phase-.4)*amount+(geste?.coude||0);
    p.save();p.translate(sx+(vie.epaule||0),sy+bob-1.2*(vie.souffle||0));p.rotate(turn);p.translate(-sx,-sy);
    const rows=[];
    for(const v of [56,ey-35,ey-23,ey-12,ey,ey+12,ey+23,ey+35,245]){
      const w=ease((v-ey+35)/70),d=v-ey;
      rows.push(row(v,ex,ex+d*w*sin(flex),ey+d*mix(1,cos(flex),w),-w*flex));
    }
    limb(img,rows,-101,14,54);
    if(bag){
      // Use exactly the wrist transform used by the articulated sleeve.
      const d=208-ey,offset=-19;
      p.translate(ex+d*sin(flex)+offset*cos(flex),ey+d*cos(flex)-offset*sin(flex));
      p.rotate(-turn+.103*sin(phase-.54));
      p.drawImage(marketBag(),-56,-12,120,152);
    }
    p.restore();
  }
  // Le haut du corps n'est pas une planche : le bassin, les épaules et la tête ont chacun leur mouvement, et le tissu se tend entre eux.
  // À gauche du cou, les cheveux longs s'écartent et reviennent avec un temps de retard.
  function buste(img,cfg,vie,bob,phase,amount){
    const h=vie.hanche||0,e=vie.epaule||0,q=vie.tete||0,n=vie.nuque||0,s=1.2*(vie.souffle||0),m=.055*(vie.meche||0),bas=cfg.skirt,pan=vie.pan||0;
    const rangs=[[-3,q,n],[38,q*.96+e*.04,n],[70,mix(e,q,.34),n*.45],[98,e,0],[150,mix(h,e,.42),0],[bas||198,h,0]];
    const un=(v,x,y,k=1)=>row(v,0,x,v+bob+y-s*ease((168-v)/70),0,k);
    const lignes=rangs.map(([v,x,y])=>un(v,x,y));
    if(bas){
      const sweep=.79+.21*Math.abs(cos(phase))**1.5*amount;
      lignes.push(un(bas+65,h+pan*.4,0,mix(1,sweep,.42)),un(365,h+pan-6*sin(phase*2)*amount*.35,0,sweep));
    }else lignes.push(un(400,h,0));
    if(Math.abs(m)>.004){
      const meches=rangs.map(([v,x,y])=>un(v,x,y,1+m*ease((v-10)/90)*ease((192-v)/50)));
      limb(img,meches,-127,0);limb(img,lignes.slice(0,6),0,124);limb(img,lignes.slice(5),-127,124);
    }else limb(img,lignes,-127,124);
  }
  function pose(src,box,name,phase,pace=0,rain=false,amount=1,bag=false,feet=null,vie=null){
    // Les personnages de Nadia ont leur propre découpe.
    if(window.KoreaNoctambules?.gens[name])return window.KoreaNoctambules.pose(name,phase,rain,amount,feet,vie);
    const V=window.KoreaVie;vie??=V?V.marche(phase,amount*(1-pace),V.allure(name)):{};
    const cfg=profiles[name],art=layers(src,box,name);
    const bob=amount*mix((2+2*cos(phase*2-.42))*(vie.rebond??1),7+7*cos(phase*2-1.86),pace)+(vie.bas||0),b=vie.bassin||0,h=vie.hanche||0;
    const haut=vie.haut?HAUT:0;p=haut?(grande??=canvas(width,400+HAUT).getContext('2d')):plein;
    p.setTransform(1,0,0,1,origin,haut);p.clearRect(-origin,-haut,width,400+haut);
    if(name==='couple')amount*=.76;
    leg(art.back,cfg,phase+PI,pace,bob,amount,null,-1,feet?.far,h-b,vie.libre?.loin);
    if(cfg.arm&&!rain&&name!=='dogwalker')arm(art.far,cfg,phase+PI,pace,bob,amount,false,vie,vie.loin);
    leg(art.leg,cfg,phase,pace,bob,amount,null,1,feet?.near,h+b,vie.libre?.pres);
    if(name==='couple'){
      const partner=layers(src,box,'partner');
      leg(partner.back,profiles.partner,phase+PI+.13,pace,bob,amount);
      leg(partner.leg,profiles.partner,phase+.13,pace,bob,amount);
    }
    buste(art.body,cfg,vie,bob,phase,amount);
    if(cfg.arm)arm(art.arm,cfg,phase,pace,bob,amount,bag,vie,bag?null:vie.pres);
    if(name==='dogwalker')dog(src,phase,bob);
    const fait=p.canvas;p=plein;return fait;
  }
  function dog(src,phase,bob){
    // The dog's shorter steps are independent of its owner's legs.
    const key='dog';
    const entries=cache.get(src);
    if(!entries.has(key)){
      const img=canvas(),c=img.getContext('2d');
      c.drawImage(src,580,5,398,470,0,0,398*400/470,400);
      entries.set(key,img);
    }
    const img=entries.get(key);
    const beat=phase*2,dy=2*cos(beat*2);
    p.save();p.strokeStyle='#583529';p.lineWidth=2;p.beginPath();
    p.moveTo(62,196+bob);p.quadraticCurveTo(120,259,188,300+dy);p.stroke();
    p.translate(-83,dy);
    for(const [x,angle] of [[211,beat],[275,beat+PI]]){
      p.save();p.translate(x,337);p.rotate(.48*sin(angle));
      p.drawImage(img,x-30,337,60,56,-30,-1,60,56-8*Math.max(0,cos(angle)));
      p.restore();
    }
    p.drawImage(img,171,258,171,84,171,258,171,84);p.restore();
  }
  // The courier can plant a shoe on the footboard or the kerb. Use
  // the same trouser mesh for both contacts and for the walking stride.
  function courierLegs(src,box,phase,amount,drop,seat,far){
    const art=layers(src,box,'courier'),cfg=profiles.courier;
    p.setTransform(1,0,0,1,origin,0);p.clearRect(-origin,0,width,400);
    const plant=(weight,side)=>weight>0?{x:weight*91+side*(1-weight)*9,y:377-87*weight}:null;
    leg(art.back,cfg,phase+PI,0,drop,amount,plant(far,-1));
    leg(art.leg,cfg,phase,0,drop,amount,plant(seat,1));
    return surface;
  }
  window.HongdaeWalkers={pose,courierLegs,box:[0,0,width,400,origin],HAUT,boxHaut:[0,0,width,400+HAUT,origin]};
})();
