// Hana Moon • Rig in a right-facing 400-unit body space.
// The original atlas faces left. Mirror each rigid part at its own joint.
(()=>{
  'use strict';
  const sheet=new Image();
  sheet.src='assets/hana/rig-jacket.webp';
  const surface=document.createElement('canvas'),p=surface.getContext('2d');
  surface.width=920;surface.height=800;
  const box=[0,0,920,800,460],tau=Math.PI*2;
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
  function part(x,y,w,h,ox,oy,dx,dy,angle,scale,sy=scale,top=0,bottom=0){
    p.save();p.translate(dx,dy);p.rotate(angle);p.scale(-scale,sy);
    if(top||bottom){
      p.beginPath();p.roundRect(x-ox,y-oy,w,h,[top,top,bottom,bottom]);p.clip();
    }
    p.drawImage(source,x,y,w,h,x-ox,y-oy,w,h);p.restore();
  }
  // Ankle targets in local space. The planted foot moves back exactly as
  // far as the player travels. Swing clearance peaks just after toe-off.
  const mix=(a,b,t)=>a+(b-a)*t;
  // The heel, then the forefoot, stay fixed in world space during support.
  const walkStride=.82;
  const stride=pace=>mix(walkStride,1.18,pace);
  function curve(t,a,b,va,vb){
    return mix(a,b,t*t*(3-2*t))+t*(1-t)*((1-t)*va-t*vb);
  }
  function support(c,run=false){
    const contact=(run?63:78)-400*stride(run?1:0)*c;
    const heel=run?.058:.1,push=run?.186:.405,end=run?.342:.6;
    if(c<heel){
      const angle=curve(c/heel,run?-.115:-.21,0,0,0);
      return [contact-14*(1-cos(angle))+16*sin(angle),383+16*(1-cos(angle))+14*sin(angle),angle];
    }
    if(c<push)return [contact,383,0];
    const angle=curve((c-push)/(end-push),0,run?.59:.82,0,run?.7956:1.52);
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
  // Time, ankle x/y, shoe pitch and tangents per gait cycle. The first
  // and last positions come directly from the supporting shoe.
  const swingKeys=[
    [.60,...support(.60),-37,-100,7.79],
    [.67,-81,351,.91,585,-83,-2.4],
    [.75,-22,357,.48,868,151,-6.8],
    [.82,32,368,.07,635,126,-4],
    [.90,72,372,-.15,320,25,-1.7],
    [.95,83,373,-.22,0,86,-.6],
    [1,...support(0),-400*walkStride,0,0]
  ];
  function ankle(phase,pace){
    const cycle=(phase/tau%1+1)%1;
    if(pace===0)return walkingAnkle(cycle);
    const sprint=runningAnkle(cycle);
    if(pace===1)return sprint;
    return walkingAnkle(cycle).map((v,i)=>mix(v,sprint[i],pace));
  }
  // Brief double flight, heel recovery, then reach under the hip. The
  // Hermite tangents match the velocities of the toe and heel at contact.
  const sprintKeys=[
    [.342,...support(.342,true),-302,-107,5.1],
    [.425,-106,331,1.00,-106,-447,3.8],
    [.535,-92,292,1.17,391,-67,-1.34],
    [.65,-33,303,.76,650,293,-5.24],
    [.76,39,337,.21,605,259,-4.18],
    [.865,84,356,-.096,180,145,-1.3],
    [.91,88,364,-.135,0,221,-.35],
    [1,...support(0,true),-400*stride(1),0,0]
  ];
  function runningAnkle(cycle){
    return cycle<=.342?support(cycle,true):swing(cycle,sprintKeys);
  }
  // Skin the full denim texture from the belt to the sole. Each row is
  // shared by both adjacent faces, so the weave and side seam stay aligned.
  const denimRows=[66,90,112,134,156,178,200,222,244,268,298,376,406,433,460,487,514,540,566,593,620,647,674,704,804,838,871,903,925,942,1022];
  function fabricFace(p,source,a,b,firstX,lastX,fromLeft,flat=false){
    // Affine map from one texture triangle to its three deformed vertices.
    const u=fromLeft?firstX:lastX,w=fromLeft?lastX-firstX:firstX-lastX;
    const h=b.v-a.v;
    const x=a.cx+(u-a.pivot)*a.xx,y=a.cy+(u-a.pivot)*a.xy;
    const dx=(b.cx+(u-b.pivot)*b.xx-x)/h,dy=(b.cy+(u-b.pivot)*b.xy-y)/h;
    p.save();
    p.transform(a.xx,a.xy,dx,dy,x,y);
    // A small bleed into the neighbouring texture avoids antialiased cracks.
    const pad=1.65,sign=Math.sign(h);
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
  function leg(target,hip,offset,lean){
    const [x,y,roll]=target,dx=x-offset,dy=y-hip;
    const distance=Math.hypot(dx,dy);
    // Ease into full extension instead of snapping the knee straight.
    const reach=195+Math.log1p(Math.exp((distance-195)/1.15))*1.15;
    const bend=Math.acos(Math.min(1,distance/reach));
    const axis=Math.atan2(dx,dy),thigh=axis+bend,shin=axis-bend;
    const length=reach/2;
    const kx=offset+length*sin(thigh),ky=hip+length*cos(thigh);
    const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
    const thighX=sin(thigh),thighY=cos(thigh),shinX=sin(shin),shinY=cos(shin);
    let previous;
    for(const v of denimRows){
      const waist=1-smooth((v-99)/199);
      const knee=smooth((v-376)/328),shoe=smooth((v-804)/138);
      const angle=mix(mix(mix(thigh,shin,knee),-lean,waist),-roll,shoe);
      const d=(v-540)*length/402;
      let cx=kx+d*mix(thighX,shinX,knee);
      let cy=ky+d*mix(thighY,shinY,knee);
      // Bring both legs to the same waistband under the jacket.
      const beltY=(v-154)*.26;
      cx=mix(cx,4*cos(lean)-beltY*sin(lean),waist);
      cy=mix(cy,hip+4*sin(lean)+beltY*cos(lean),waist);
      cx=mix(cx,x-(v-942)*.236*sin(roll),shoe);
      cy=mix(cy,y+(v-942)*.236*cos(roll),shoe);
      const width=.236+.112*Math.exp((66-v)/42);
      const pivot=997-15*Math.exp((66-v)/46);
      const xx=-width*cos(angle),xy=width*sin(angle);
      const row={v,xx,xy,cx,cy,pivot};
      if(previous)fabricBand(p,source,previous,row,v>900?805:879,1116,984);
      previous=row;
    }
  }
  // The sleeve, cuff and fingers share one surface. Blend both rotations
  // through the elbow and keep the cuff and hand rigid past that joint.
  const sleeveRows=[90,300,330,359,389,419,448,478,507,536,566,596,868];
  function arm(angle,bend,far,twist){
    p.save();p.translate(far?7+twist:-11-twist,88);p.rotate(angle);
    let previous;
    for(const v of sleeveRows){
      const t=Math.max(0,Math.min(1,(v-300)/296)),w=t*t*(3-2*t);
      const d=(v-448)*.221;
      const row={v,pivot:670,cx:d*w*sin(bend),cy:61+d*mix(1,cos(bend),w),
        xx:-.226*cos(w*bend),xy:.226*sin(w*bend)};
      if(previous)fabricBand(p,source,previous,row,565,767,670);
      previous=row;
    }
    p.restore();
  }
  // Three extra views of the original Perfecto-v2 turnaround. The gait
  // projects two articulated legs onto the ground plane, with opposite
  // shoulder motion and weight transfer to the support foot.
  const angles=new Image();angles.src='assets/hana/angles.webp';
  const views=[
    [44,138,[
      'M85 143 Q86 116 96 89 Q80 80 114 31 Q137 6 163 29 Q196 56 184 102 L198 144 L208 153 L188 214 L190 269 L211 323 L210 375 L73 374 L85 298 L92 262 L87 200 L69 153Z',
      'M76 147 Q62 147 55 223 L44 274 L31 363 L37 365 L33 401 L55 421 L51 396 L55 406 L54 366 L81 284 L90 187Z',
      'M200 146 Q217 147 219 218 L232 268 L246 364 L240 366 L245 404 L221 421 L225 399 L222 406 L222 363 L197 283 L189 190Z',
      'M87 306 L61 362 L64 438 L55 600 L61 654 Q43 695 74 719 L72 746 L115 747 L122 716 Q140 699 128 648 L137 371 L138 309Z',
      'M137 309 L139 399 L144 647 Q132 697 151 719 L161 746 L204 746 L199 720 Q229 704 214 645 L207 486 L216 367 L195 310Z']],
    [414,131,[
      'M72 152 L82 137 L86 99 L80 77 Q74 28 117 19 Q160 8 179 82 L186 123 L198 152 L196 231 L183 273 L204 344 L192 370 L57 369 L77 251 L57 223 Q49 204 72 169Z',
      'M77 164 L59 214 L55 253 L32 363 L37 365 L30 397 L48 418 L47 402 L51 410 L51 363 L72 257Z',
      'M181 148 Q208 145 206 223 L215 365 L211 366 L216 397 L187 421 L193 396 L186 406 L191 363 L174 281 L166 198Z',
      'M72 303 L57 356 L57 441 L64 626 Q48 693 71 709 L44 727 L44 742 L111 742 L129 711 L126 318Z',
      'M106 311 L119 422 L129 641 Q117 685 130 711 L118 731 L121 748 L187 748 L195 716 L206 682 L202 641 L198 479 L193 350 L169 317Z']],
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
    const [left,cx,masks]=views[view];
    const tile=document.createElement('canvas');tile.width=262;tile.height=767;
    const c=tile.getContext('2d',{willReadFrequently:true});
    c.drawImage(angles,left,0,350,1024,0,0,262,767);
    if(location.protocol!=='file:'){
      const pixels=c.getImageData(0,0,262,767),a=pixels.data;
      const hair=[null,[1.29,.87,.61],[2,1.55,.9],[1.5,1.11,1.9],[1.96,1.04,1.34]][look.hair];
      for(let i=0;i<a.length;i+=4){
        const x=i/4%262,y=Math.floor(i/1048),hand=y>=364&&y<425&&(x<57||x>217);
        const skin=hand||view!==2&&y<145&&a[i]>85&&a[i]-a[i+1]>20;
        const lock=y<142||y<(view===2?222:184)&&Math.abs(x-cx)<44&&a[i]<68;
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
    const {turn,back,weight}=move,quarter=!back&&turn<.69;
    // Share of the stride seen from the side and in depth. In the quarter view the
    // drawing is mirrored, elsewhere it always faces the same way.
    const cap=move.cap||{lat:0,prof:.3},flank=move.pivot>0&&!quarter?0:cap.lat*(quarter?1:.72);
    const across=(quarter?-1:move.sens||1)*flank*U,deep=cap.prof*U;
    const {cx,parts}=cutView(quarter?1:back?2:0,look,dyes,skins);
    const pace=move.pace||0;
    const bob=weight*(2.9+pace*3)*(1+cos(phase*2-.45)),shift=weight*(5-pace)*sin(phase-.24);
    p.save();p.translate(0,0);p.scale(400/730,400/730);p.translate(-cx,-17);
    if(quarter){p.translate(cx*2,0);p.scale(-1,1)}
    const forward=back?-1:1;
    function step(side){
      const theta=phase+(side<0?PI:0),swing=cos(theta)*weight;
      const swingTime=Math.max(0,sin(theta));
      // The same planted feet as in profile, projected onto the ground plane.
      const [ax,ay]=ankle(theta,pace);
      const lift=(383-ay)*U*.55*weight,knee=swingTime**2*weight*(1+pace*.6);
      // At the start of an about-turn the feet are still where the last step left them.
      const reste=move.ecart?(side<0?move.ecart[0]-20:move.ecart[1]+20)*U*(move.elan||0)*(quarter?-1:0):0;
      // Seen from the side, both feet land closer to the line of travel.
      const footX=ax*across*weight-side*27*flank*weight+reste,footY=forward*ax*deep*weight-lift;
      const pivot=cx+side*43,bendX=knee*24*across/U;
      const rows=[[296,shift,bob],[351,shift+footX*.14,bob],[483,shift*.5+footX*.49+bendX-side*knee*4,bob*.5+footY*.42-knee*17],
        [555,shift*.28+footX*.67+bendX*.8-side*knee*4.6,footY*.62-knee*12],[680,footX,footY],[751,footX,footY]];
      let prev;
      for(const [v,dx,dy] of rows){
        const row={pivot,v,cx:pivot+dx,cy:v+dy,xx:1+forward*.037*swing*Math.max(0,(v-346)/400),xy:0};
        if(prev)fabricBand(p,parts[side<0?3:4],prev,row,4,255);
        prev=row;
      }
    }
    const first=forward*cos(phase)>0?-1:1;
    step(first);step(-first);
    p.translate(shift,bob);p.translate(cx,299);p.rotate(.018*weight*sin(phase));p.translate(-cx,-299);
    p.drawImage(parts[0],0,0);
    for(const side of [-1,1]){
      if(rain&&side===(quarter?-1:1))continue;
      const swing=side*weight*cos(phase-.15)*forward;
      const sx=cx+side*62;
      p.save();p.translate(sx,164);p.rotate(-side*(.053+.03*pace)*swing);
      p.scale(1+.045*swing,1-.056*swing-.13*pace*weight);
      p.drawImage(parts[side<0?1:2],-sx,-164);p.restore();
    }
    p.restore();
    return {image:surface,hip:190+bob*.54,lean:0};
  }
  // Cafe actions use the exact same textured limbs, hair, outfit and
  // recolouring as the walking rig. Local feet remain planted through poses.
  function cafePose(action){
    const sitting=action.kind==='sit',amount=sitting?Math.max(0,Math.min(1,action.amount)):0;
    const t=action.time||0,breathe=sin(t*1.7);
    const pulse=(from,to,fade)=>Math.max(0,Math.min(1,(t-from)/fade,(to-t)/fade));
    const set=action.kind==='coffee'?pulse(0,2.4,.35):0;
    const extract=action.kind==='coffee'?pulse(1.7,5.1,.45):0;
    const collect=action.kind==='coffee'?pulse(4.65,6.45,.35):0;
    const reach=Math.max(set,extract*.36,collect*.82);
    const turn=.035*sin(t*4)*reach;
    const hip=mix(190,action.stool?245:295,amount)+breathe*.55;
    const lean=mix(.025,.055,amount)+reach*.045;
    leg([mix(-11,67,amount),383,0],hip,-3,lean);
    function upper(){p.save();p.translate(0,hip);p.rotate(lean);p.translate(0,-188);}
    upper();arm(mix(.05,-.38,amount)-reach*(.52+turn),mix(.09,.85,amount)+reach*.55,true,0);p.restore();
    p.globalCompositeOperation='source-atop';p.fillStyle='#150e2091';p.fillRect(-230,0,460,400);p.globalCompositeOperation='source-over';
    leg([mix(12,89,amount),383,0],hip,3,lean);
    upper();part(72,10,395,807,250,808,0,188,0,.241,.240);
    const nearAngle=mix(.04,-.42,amount)-reach*(1.04+turn)-.27*set+.16*collect;
    const bend=mix(.09,.84,amount)+reach*(.54+.08*sin(t*4))+.28*collect;
    arm(nearAngle,bend,false,0);p.restore();
    return {image:surface,hip,lean};
  }
  function pose({look,dyes,skins,phase,moving,run,jump,rain,time,vertical,movement,action}){
    source=material(look,dyes,skins);
    p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,surface.width,surface.height);
    p.setTransform(2,0,0,2,460,0);
    if(action)return cafePose(action);
    if(movement?.turn>.26&&angles.naturalWidth)return depthPose(movement,phase,rain,look,dyes,skins);
    const weight=movement?.weight??Number(moving);
    const pace=movement?.pace??Number(run);
    const air=movement?.air??Number(jump);
    const impact=movement?.landing??0;
    const beat=weight*cos(phase-.19),breath=sin(time*1.93);
    const pelvis=(4.5-pace)*cos(phase-.08)*weight*(1-air);
    const twist=(3.6+pace*1.6)*beat*(1-air);
    const walkHip=192+3.6*cos(phase*2-.52);
    const runHip=191+15*cos(phase-1.0)**2;
    let hip=mix(mix(190+.85*breath,mix(walkHip,runHip,pace),weight),196,air)+12*impact;
    const tuck=1-vertical**2;
    function foot(angle,rest,flight){
      const step=ankle(angle,pace);
      return step.map((n,i)=>mix(mix(rest[i],n,weight),flight[i],air));
    }
    // Planted feet come from demarche.js, already fixed to the ground. Only a jump leaves them.
    const pieds=movement?.pieds;
    const leap=[[50+22*tuck,366-30*tuck,-.12+.19*vertical],[-69-29*tuck,356-44*tuck,.51+.27*tuck]];
    const near=pieds?pieds.near.map((n,i)=>mix(n,leap[0][i],air)):foot(phase,[12,383,0],leap[0]);
    const far=pieds?pieds.far.map((n,i)=>mix(n,leap[1][i],air)):foot(phase+PI,[-11,383,0],leap[1]);
    // Lower the pelvis when the feet are far apart, so that neither leg stretches.
    if(pieds)for(const [x,y] of [near,far])hip=Math.max(hip,Math.min(hip+18*(1-air),y-Math.sqrt(Math.max(0,41209-x*x))));
    const drive=(movement?.drive||0)*(1-air);
    const lean=mix(mix(.006*breath,.026+.114*pace+(.007+.009*pace)*sin(phase*2-.39),weight),.13-.06*vertical,air)+.076*impact+.057*drive;
    const pulse=phase-.17+.23*pace;
    const swing=mix((1-weight)*(.054+.024*sin(time*1.5))+mix(.285,.596,pace)*weight*(.96*cos(pulse)+.04*cos(3*pulse)),.59-.19*vertical,air);
    const flex=mix(.08+weight*(.16+1.05*pace),1.01,air);
    const elbowLag=(.077+.062*pace)*weight*sin(phase-.32)*(1-air);
    // Shadow the limbs behind the pelvis before drawing the near side.
    leg(far,hip,-pelvis,lean);
    function upper(){
      p.save();p.translate(0,hip);p.rotate(lean);p.translate(0,-188);
    }
    if(!rain){
      upper();arm(-swing+mix(.25,.21,pace)*flex+.07,flex+mix(.2,.24,pace)*swing-elbowLag,true,twist);p.restore();
    }
    p.globalCompositeOperation='source-atop';p.fillStyle='#150e2091';
    p.fillRect(-230,0,460,400);p.globalCompositeOperation='source-over';
    leg(near,hip,pelvis,lean);
    upper();
    // Keep head, neckline and belt aligned during the whole stride.
    part(72,10,395,807,250,808,0,188,0,.241,.240);
    // A small silver hoop and the fine locks break the silhouette in motion.
    const flick=1+weight*(5+6*pace)+2.4*sin(time*2.7)+beat*2.7+air*(6-8*vertical)+4*drive+weight*1.9*sin(2*phase-.84);
    p.save();p.lineCap='round';
    for(let i=0;i<3;i++){
      p.lineWidth=1.7-.41*i;p.strokeStyle=i===1?'#573240':'#291420';
      p.beginPath();p.moveTo(-26,52+i*5);
      p.bezierCurveTo(-39,80,-43-flick*.54,101+i*6,-31-flick,117+i*6);p.stroke();
    }
    p.strokeStyle='#e7c1ad';p.lineWidth=.68;p.beginPath();
    p.ellipse(-6,41.7,1.3,2.1,beat*.17,0,tau);p.stroke();p.restore();
    arm(swing+mix(.25,.21,pace)*flex,flex-mix(.2,.24,pace)*swing+elbowLag,false,twist);
    p.restore();
    return {image:surface,hip,lean};
  }
  window.HanaMoon={sheet,angles,pose,box,stride,ankle,fabricBand};
})();
