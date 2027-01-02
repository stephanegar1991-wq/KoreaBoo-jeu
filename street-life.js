(() => {
  'use strict';
  const load = name => Object.assign(new Image(), {src:'assets/life/' + name + '.webp'});
  const avatars=['coat','tan','sage','coal'];
  const guests=['lilac','denim','rose','olive'];
  // Source rectangles and torso pivots. A reaching hand must not move the feet.
  // Side-view gait pivots follow the base of the neck, independent of stride width.
  const atlas={
    security:[[63,1,222,721,119],[419,3,245,719,127],[793,2,214,720,113],[1141,5,228,717,116],[1487,2,355,720,108],[1889,2,226,721,120]],
    waiting:[[162,2,103,432,50],[404,3,130,431,72],[685,2,112,433,54],[922,2,149,432,72],[1228,2,114,433,42],[1470,2,133,433,55],[147,443,125,438,56],[385,444,157,437,87],[686,444,101,436,55],[939,443,116,437,67],[1222,443,108,438,51],[1445,443,164,438,108]],
    lilac:[[11,3,441,708,202.46],[480,3,246,709,127.46],[849,3,195,708,112.46],[1128,3,437,708,205.46],[1619,3,204,708,95.46],[1959,3,167,709,89.46]],
    denim:[[6,7,426,703,188.67],[448,5,256,705,138.66],[820,6,195,705,108.66],[1098,7,409,703,189.67],[1574,6,198,704,103.66],[1950,6,163,705,79.66]],
    olive:[[5,2,429,694,199.06],[480,3,266,694,122.06],[843,3,191,694,105.06],[1101,5,437,691,218.09],[1593,3,215,694,116.06],[1938,3,201,694,108.06]],
    rose:[[7,5,425,708,204.79],[466,5,276,708,152.79],[852,5,188,708,106.79],[1138,5,423,708,199.79],[1621,5,206,707,112.78],[1950,5,190,708,105.79]],
    family:[[75,5,219,708,103],[410,5,263,708,145],[767,97,273,619,114],[1120,6,280,503,157],[1493,125,236,588,150],[1881,7,223,534,123]],
    meal:[[18,5,569,719,282],[761,27,597,697,301],[1508,5,598,719,297]],
    service:[[49,3,220,703,81],[334,12,367,692,162],[776,6,226,699,80],[1072,10,344,696,84],[1432,60,378,646,97],[1871,8,248,698,97]],
    coat:[[22,8,416,706,190],[502,4,222,711,130],[880,4,170,711,92],[1137,8,403,706,211],[1613,4,166,711,86],[1927,4,188,711,83]],
    tan:[[0,13,402,683,189],[426,11,248,687,146],[803,11,187,688,103],[1074,13,415,683,209],[1560,10,170,688,94],[1898,10,219,688,95]],
    sage:[[5,6,423,701,191],[471,5,233,705,124],[838,5,186,704,84],[1108,6,413,701,200],[1604,5,164,705,81],[1920,6,204,704,82]],
    coal:[[0,8,439,703,215],[452,8,247,702,146],[825,8,199,701,102],[1088,9,430,702,216],[1607,8,152,704,76],[1923,6,195,706,77]]
  };
  // The atlas builder reads the same frame rectangles as the game.
  if(typeof window==='undefined'&&typeof module!=='undefined'){module.exports=atlas;return;}
  const sheets=Object.fromEntries(Object.keys(atlas).map(name=>
    [name,Object.assign(new Image(),{src:'assets/visages/night/'+name+'.webp'})]));
  Object.assign(atlas,window.HongdaeBlock?.atlas);
  Object.assign(sheets,window.HongdaeBlock?.sheets);
  // Ceux de la Rue industrielle : leur planche n'est demandée que par leur rue.
  Object.assign(atlas,window.KoreaNoctambules?.atlas);
  Object.assign(sheets,window.KoreaNoctambules?.sheets);
  const people=avatars.map(key=>sheets[key]);
  const hana=window.HanaMoon;
  if(hana){
    sheets.hana=hana.sheet;
    atlas.hana=[hana.box];
    people.push(hana.sheet);
  }
  const stylist=load('stylist');
  const terrace=load('prop-1'), photographer=Object.assign(new Image(),{src:'assets/visages/life/photographer-poses.webp'});
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const ready=image=>image.naturalWidth>0;
  const adultHeight=.186, extension=.40, tau=2*Math.PI;
  const unit=n=>Math.max(0,Math.min(1,n));
  // Nearby adults share the same perspective at a given pavement depth.
  const adultAt=(h,foot)=>h*adultHeight*(1+1.25*(foot/h-.84));
  const ease=t=>unit(t)**2*(3-2*unit(t));
  const loop=(t,period)=>((t%period)+period)%period;
  const clock=t=>motion.matches?2.45:t;
  const weather=()=>window.HongdaeWeather;
  let climate,wetness=0,actors=[], sceneWorld=0, playerLook, residentialScene=false;
  const enqueue=(foot,draw)=>actors.push({foot,draw});
  // Decide attendance at the edge of the shot. A change of weather must
  // never erase a pedestrian halfway through a visible journey.
  const attendance=new Map();
  let shot=0,lastShot=-Infinity;
  function present(id,scheduled){
    let entry=attendance.get(id);
    // Sur téléphone, le fond n'est repeint que toutes les quelques images (calques.js).
    if(!entry||entry.shot<shot-(window.KoreaCalques?.actif?20:1)){
      entry={show:scheduled,shot};
      attendance.set(id,entry);
    }
    entry.shot=shot;
    return entry.show;
  }
  function beginFrame(world,portrait,time=0,residential=false){
    if(residential!==residentialScene||time<lastShot||time-lastShot>1){attendance.clear();marcheurs.clear();virages.clear();}
    shot++;lastShot=time;
    actors=[];residentialScene=residential;
    climate=window.KoreaDreamsAtmosphere?.evening(time);wetness=climate?.umbrellaWet??climate?.wet??0;
    sceneWorld=world;playerLook=avatars[people.indexOf(portrait)];
  }

  const cutouts={};
  function texture(key){
    const sheet=sheets[key];
    // Rose and coal have residual background matte. Pal has a clean
    // background but partial coverage even in the middle of his jacket.
    if((key!=='rose'&&key!=='coal'&&key!=='pal')||typeof document==='undefined')return sheet;
    if(!cutouts[key]){
      const canvas=document.createElement('canvas');
      canvas.width=sheet.naturalWidth;canvas.height=sheet.naturalHeight;
      const pen=canvas.getContext('2d');
      pen.drawImage(sheet,0,0);
      const pixels=pen.getImageData(0,0,canvas.width,canvas.height);
      const data=pixels.data;
      if(key==='pal'){
        for(let i=3;i<data.length;i+=4)data[i]=255*ease(data[i]/145);
      }else{
        for(let i=3;i<data.length;i+=4)data[i]=255*ease((data[i]-146)/75);
      }
      pen.putImageData(pixels,0,0);
      cutouts[key]=canvas;
    }
    return cutouts[key];
  }
  const wardrobe=new Map(),pedestrianLooks=new Map();
  // Build once per outfit selection. Keep the shading of the artwork and
  // only change dyed areas. NPCs continue using the original art.
  // Neck position measured from the drawing pivot during each stride.
  // Resting and airborne portraits use their original registration points.
  const neckOffset={coat:[.03,.111],tan:[.038,.144],sage:[.035,.119],coal:[.025,.138]};
  const dyes=[null,[1.36,.71,1],[.48,1.36,1.17],[1.55,.72,.56],[.51,.91,1.55],[1.55,1.07,.43]];
  const skins=[null,[.97,.88,.79],[.81,.68,.52],[.55,.42,.36]];
  // Jusqu'où vont les bras et les jambes nus de ces dessins, et leur teint plus rose que celui des autres.
  const bas={lilac:.78,rose:.6,denim:.6,olive:.6};
  // Un passant change de veste, pas de tenue entière : le pantalon, la jupe et le sac gardent leur couleur.
  // u : la hauteur dans le dessin. m : la clarté. Chaque veste se reconnaît à sa couleur.
  const hauts={
    lilac:(u,r,g,b,m)=>(u<.33?1:ease((m-68)/22))*ease((.5-u)/.03),
    rose:(u,r,g,b)=>ease((r-b-4)/16)*ease((.5-u)/.03),
    denim:(u,r,g,b,m)=>(u<.43?1-ease((m-150)/30)*ease((22-Math.abs(r-b))/10):ease((b-r-8)/10))*ease((.52-u)/.03),
    olive:(u,r,g,b,m)=>(u<.41?1:ease((118-m)/18)*ease((g-b+2)/6))*ease((.5-u)/.03),
    tan:(u,r,g,b,m)=>ease((m-62)/18)*ease((.53-u)/.03),
    sage:(u,r,g,b,m)=>ease((142-m)/20)*ease((66-r+b)/14)*ease((.56-u)/.03),
    coat:(u,r,g,b,m)=>(u<.45?1:ease((112-m)/24))*ease((.78-u)/.11)
  };
  // seule : ne teint que la première pose, celle qui sert à la marche articulée. Dix fois moins de travail et de mémoire.
  // rue : la tenue d'un passant. Celle que le joueur choisit pour lui-même se teint en entier.
  function outfit(key,look,seule=false,rue=seule){
    if(!look||!(look.hair||look.skin||look.dye))return texture(key);
    const signature=[key,look.skin,look.hair,look.dye,rue].join('/');
    if(!seule&&wardrobe.get(key)?.signature===signature)return wardrobe.get(key).layer;
    const source=texture(key),[px,py,pw,ph]=atlas[key][0];
    const layer=document.createElement('canvas');
    layer.width=seule?px+pw+2:sheets[key].naturalWidth;layer.height=seule?py+ph+2:sheets[key].naturalHeight;
    const pen=layer.getContext('2d',{willReadFrequently:true});
    pen.drawImage(source,0,0);
    const pixels=pen.getImageData(0,0,layer.width,layer.height),rgb=pixels.data;
    const dye=dyes[look.dye];
    const hair=[null,[1.29,.87,.61],[2,1.55,.9],[1.5,1.11,1.9],[1.96,1.04,1.34]][look.hair];
    const skin=skins[look.skin];
    const moving=key.startsWith('move_'),actor=key.replace(/^move_/,''),haut=rue&&hauts[actor];
    const long=actor==='coat'||actor==='sage';
    for(const [frame,[x,y,w,h,pivot]] of atlas[key].entries()){
      if(seule&&frame)break;
      const run=moving&&frame>=12;
      const neck=moving?neckOffset[actor][+run]:actor==='sage'?.023:actor==='tan'&&frame===1?.031:0;
      const crown=moving?(run?.032:.024):.002;
      const chin=crown+(actor==='coal'?.122:.129);
      for(let j=0;j<h*.78;j++){
        const u=j/h;
        for(let i=0;i<w;i++){
          const a=((j+y)*layer.width+x+i)*4;
          if(rgb[a+3]<8)continue;
          const r=rgb[a],g=rgb[a+1],b=rgb[a+2],mid=.28*r+.59*g+.13*b;
          const dx=(i-pivot)/h-neck;
          // Treat highlights behind the ear as hair even when they are as
          // warm as the cheeks. Follow the trailing locks past the shoulder.
          const behind=Math.max(0,-dx-.022);
          const slope=actor==='coat'?(run?.43:moving?1.05:1.40):(run?.62:moving?1.67:2.32);
          const edge=long?Math.min(actor==='coat'?.226:.323,chin-.003+behind*slope)
            :Math.min(chin-.009-behind*.56,run?.143-behind*.74:chin);
          const head=ease((edge+.012-u)/.021);
          const temple=actor==='tan'?.052:.021;
          const hairline=.049-(.049-temple)*ease((dx-.006)/.021);
          const cheek=ease((dx+.031)/.011)*ease((u-crown-hairline)/.012)*ease((chin+.034-u)/.021);
          const skinArea=cheek*ease((mid-54)/66)*ease((r-g-5)/19);
          const nu=bas[actor],hand=nu?ease((u-.34)/.02)*ease((nu-u)/.02)*ease((r-g-20)/14)*ease((g-b+2)/6)*ease((r-108)/24)*ease((b-56)/20)
            // La main de devant, dans l'ombre, dépasse de la veste.
            :Number(rue&&u>.4&&u<.52&&(i-pivot)/h>.13?r>g+22&&g>b+6&&r>92:u>.35&&u<.545&&r>g+34&&g>b+16&&r>126&&b>68&&(actor!=='tan'||r>185));
          const complexion=Math.max(hand,skinArea);
          const lock=head*(1-cheek*ease((mid-42)/35))*(1-.76*ease((mid-108)/98));
          const cloth=(1-head)*(1-complexion)*.64*(haut?haut(u,r,g,b,mid):ease((.78-u)/.11))*ease((u-.14)/.07);
          for(let c=0;c<3;c++){
            const color=rgb[a+c];
            let out=color;
            if(skin)out+=color*(skin[c]-1)*complexion;
            if(hair)out+=((mid+11)*hair[c]-color)*.65*lock;
            if(dye)out+=((mid+11)*dye[c]-color)*cloth;
            rgb[a+c]=out;
          }
        }
      }
    }
    pen.putImageData(pixels,0,0);
    if(!seule)wardrobe.set(key,{signature,layer});
    return layer;
  }
  const shelter=(id,amount=1)=>wetness>.02?{rain:{id,amount}}:null;
  // Sous un parapluie, la manche a la couleur de la veste.
  const manche=(light,look)=>light?.rain&&look?{...light,rain:{...light.rain,dye:dyes[look.dye],skin:skins[look.skin]}}:light;
  let tintCanvas;
  // Combien de points de l'écran fait une unité du décor, là où l'on dessine.
  const nettete=ctx=>{const m=ctx.getTransform();return Math.hypot(m.a,m.b);};
  // Sur téléphone, la silhouette de chacun est gardée deux fois, en sombre et en clair : elle sert d'ombre au sol, puis de teinte sur la personne, la nuit ou sous une lampe.
  // Passer par une feuille intermédiaire à chaque image et pour chaque passant coûte très cher à un petit appareil.
  // vivant : la pose change, la silhouette est donc refaite de temps en temps.
  const ENCRE='#152038',CLAIR='#ffdfb0',encres=new Map();
  // ecran : une personne peinte dans un dessin gardé (une salle, un passant au loin) garde l'ancien chemin, car ce dessin est rarement refait.
  const aTelephone=()=>!!window.KoreaCalques?.actif,ecran=ctx=>aTelephone()&&ctx.canvas.id==='game',lent=()=>window.KoreaCalques?.lenteur||1,accorde=presse=>window.KoreaCalques.accorde(presse);
  function teinteEncre(g,source,box,x,y,w,h,ecart){
    for(const [i,couleur] of [ENCRE,CLAIR].entries()){g.drawImage(source,...box,x+i*ecart,y,w,h);g.globalCompositeOperation='source-atop';g.fillStyle=couleur;g.fillRect(x+i*ecart,y,w,h);g.globalCompositeOperation='source-over';}
  }
  function encreDe(nom,source,box,vivant){
    const Q=window.KoreaCalques;let q=encres.get(nom);encres.delete(nom);
    if(!q||vivant&&Q.tour-q.tour>=vivant&&(vivant<3||accorde())){
      if(!q&&encres.size>=44){const [n,o]=encres.entries().next().value;encres.delete(n);q=o;}
      q??={c:document.createElement('canvas').getContext('2d')};
      const H=Math.min(200,Math.ceil(box[3])),W=Math.ceil(box[2]*H/box[3]),g=q.c;
      if(g.canvas.width!==2*W+2||g.canvas.height!==H){g.canvas.width=2*W+2;g.canvas.height=H;}else g.clearRect(0,0,2*W+2,H);
      teinteEncre(g,source,box.slice(0,4),0,0,W,H,W+2);Object.assign(q,{tour:Q.tour,toile:g.canvas,boite:[0,0,W,H],clair:[W+2,0,W,H]});
    }
    encres.set(nom,q);return q;
  }
  function figure(ctx,key,frame,x,foot,height,dir=1,tilt=0,lift=0,light=null,shadow=true){
    if(!ready(sheets[key]))return false;
    const street=!light?.room&&key!=='details'&&height<320&&(height>90||key==='cat');
    const outside=street&&(foot>=665||light?.rain?.player)&&(foot<946||light?.crossing);
    if(outside&&foot>808){
      const pool=window.HongdaeDistrict?.illumination(x,foot>=roadLayout.asphalt);
      const strength=unit((foot-808)/45);
      const gain=pool?pool.alpha*strength*strength*(3-2*strength):0;
      // Wet ambient shade stays in the blend as a pool fades at its edges.
      const shade=.055*wetness+.063*(climate?.night||0);
      if(shade+gain>.0001){
        const rgb=pool?parseInt(pool.color.slice(1),16):0;
        const tint=[23,35,60].map((v,i)=>Math.round((v*shade+((rgb>>(16-8*i))&255)*gain)/(shade+gain)).toString(16).padStart(2,'0')).join('');
        light={...light,alpha:shade+gain,color:'#'+tint,pool:pool&&{...pool,alpha:gain}};
      }
    }
    const box=light?.poseBox||atlas[key][frame];
    // sous : la place gardée sous la ligne du sol, pour le pied qui avance vers nous (hana.js). Une personne mesure 400.
    let [sx,sy,sw,sh,pivot,sous=0]=box, source=light?.portrait||texture(key);
    const bodyHeight=height;height*=1+sous/400;lift-=bodyHeight*sous/400;
    // porte : ce dessin tient déjà son parapluie (foulee).
    if(light?.porte)height=bodyHeight*1.4;
    else if(outside&&light?.rain&&climate){
      const combined=weather().carry(source,box,key,frame,light.rain,climate,dir);
      if(combined){
        source=combined;sx=sy=0;sw=combined.width;sh=560+sous;
        pivot=sw/2;height=bodyHeight*sh/400;
      }
    }
    if(outside&&climate&&wetness>.02&&!light?.alpha)light={...light,alpha:.052*wetness,color:'#132536'};
    // Dans une pièce, la lumière se pose après le dessin (lumiere.js) : la personne reste aussi nette que son original.
    // fixe : un dessin qui ne change jamais, comme une trottinette garée. Hana, elle, change de pose à chaque image.
    const bouge=!light?.fixe&&(light?.portrait||source!==texture(key)),hero=key==='hana'&&bouge;
    const encre=outside&&shadow&&!light?.room&&(light?.fixe?aTelephone():ecran(ctx))?light?.encre||encreDe(bouge?(hero?'hana':light?.qui||light?.nom||key+'@'+Math.round(x/8))+' '+!!light?.rain:light?.fixe||key+'/'+frame,source,[sx,sy,sw,sh],hero?2:bouge?light?.qui?5:14:0):null;
    if(!encre&&light?.alpha>.002&&!light.room){
      tintCanvas??=document.createElement('canvas');
      // Shade tiny figures above display resolution. Downsampling a cat
      // twice at 32 px softens even its paws and tail into the pavement.
      const h=Math.max(160,Math.min(sh,Math.ceil(height*nettete(ctx)*1.25))),w=Math.ceil(sw*h/sh);
      // La toile ne fait que grandir : la recréer pour chaque passant coûterait bien plus que de l'effacer.
      if(tintCanvas.width<w||tintCanvas.height<h){tintCanvas.width=Math.max(tintCanvas.width,w);tintCanvas.height=Math.max(tintCanvas.height,h);}
      const pen=tintCanvas.getContext('2d');pen.imageSmoothingQuality='high';
      pen.globalCompositeOperation='source-over';pen.globalAlpha=1;pen.clearRect(0,0,tintCanvas.width,tintCanvas.height);
      pen.drawImage(source,sx,sy,sw,sh,0,0,w,h);
      pen.globalCompositeOperation='source-atop';
      const tint=pen.createLinearGradient(0,0,w,0);
      const side=Number.isFinite(light.origin)?Math.tanh((light.origin-x)*dir/52):light.pool?
        Math.tanh((light.pool.origin-x)*dir/89)*light.pool.alpha/light.alpha:0;
      const tintEdge=f=>light.color+Math.round(155+f*side*99).toString(16);
      tint.addColorStop(0,tintEdge(-1));tint.addColorStop(.48,light.color+'3c');tint.addColorStop(1,tintEdge(1));
      pen.fillStyle=tint;pen.globalAlpha=light.alpha*2.6;pen.fillRect(0,0,w,h);
      source=tintCanvas;pivot*=w/sw;sx=sy=0;sw=w;sh=h;
    }
    // At night, the signs catch Hana's hair and jacket: her dark clothes stay readable against the street.
    const glow=key==='hana'&&outside?unit(climate?.night||0):0;
    const rim=outside&&shadow&&climate&&weather()?.silhouette(ctx,source,[sx,sy,sw,sh],x,foot,sw*height/sh,height,pivot*height/sh,dir,tilt,lift,climate,!light?.airborne,light?.pool,glow,aTelephone()&&(key!=='hana'||glow<.01),encre);
    // Ground reflections only. No figures are composited onto glass.
    if(outside&&foot>=846&&climate?.damp>.015&&!light?.airborne){
      // Project the same posed image, including hand, canopy, lean and lift.
      // The dry face of the elevated kerb separates the two wet surfaces.
      const offset=-pivot*height/sh,span=sw*height/sh;
      ctx.save();ctx.translate(x,foot);
      ctx.beginPath();ctx.rect(-height,0,height*2,roadLayout.kerb-3-foot);
      ctx.rect(-height,roadLayout.asphalt-foot,height*2,140);ctx.clip();
      ctx.scale(dir,-.41);ctx.rotate(tilt);
      ctx.globalAlpha*=climate.damp*(.125+.06*climate.night);
      ctx.drawImage(source,sx,sy,sw,sh,offset,-height-lift,span,height);
      ctx.restore();
    }
    if(light?.room)KoreaPiece.auSol(ctx,light,source,sx,sy,sw,sh,pivot,x,foot,height,dir,tilt,lift);
    ctx.save();ctx.translate(x,foot);ctx.scale(dir,1);
    if(shadow&&!light?.airborne&&!light?.room){
      // Between two running steps, the contact shadow shrinks and fades with the height.
      const flight=light?.flight||0,near=1-.38*flight,wide=1-.16*flight;
      ctx.save();ctx.globalAlpha*=1-.5*flight;
      // assise : le milieu et la demi-largeur de ce qui touche le sol, quand ce ne sont pas deux pieds.
      const [milieu,moitie]=light?.assise||[0,0];
      ctx.fillStyle='#101e2b61';ctx.beginPath();
      ctx.ellipse(milieu,0,moitie||bodyHeight*.154*near,moitie?moitie*.075:bodyHeight*.019*near,0,0,tau);ctx.fill();
      ctx.fillStyle='#1b172336';ctx.beginPath();ctx.ellipse(milieu+6,1,moitie?moitie*1.3:bodyHeight*.25*wide,moitie?moitie*.13:bodyHeight*.038*wide,0,0,tau);ctx.fill();
      ctx.restore();
    }
    ctx.rotate(tilt);ctx.imageSmoothingQuality='high';
    ctx.drawImage(source,sx,sy,sw,sh,-pivot*height/sh,-height-lift,sw*height/sh,height);
    // Le même dessin en sombre ou en clair, à peine posé par-dessus : c'est la nuit, la pluie ou la lumière d'une lampe.
    if(encre&&light?.alpha>.002){
      const clair=light.pool?.alpha||0,fond=ctx.globalAlpha;
      for(const [part,b] of [[light.alpha-clair,encre.boite],[clair,encre.clair]])if(part>.004){ctx.globalAlpha=fond*Math.min(.6,part*1.1);ctx.drawImage(encre.toile,...b,-pivot*height/sh,-height-lift,sw*height/sh,height);}
      ctx.globalAlpha=fond;
    }
    if(light?.room)window.KoreaLumiere?.relief(ctx,source,[sx,sy,sw,sh],-pivot*height/sh,-height-lift,sw*height/sh,height,dir<0?-1:1,light,x);
    if(glow>.01){
      // Brighter on the hair and the jacket, fading down to the hips. The trousers keep their depth.
      ctx.globalCompositeOperation='screen';
      const bright=ctx.globalAlpha*.4*glow,rows=12;
      for(let i=0;i<rows;i++){
        ctx.globalAlpha=bright*(1-i/rows)**.6;
        ctx.drawImage(source,sx,sy+sh*.55*i/rows,sw,sh*.55/rows,-pivot*height/sh,-height-lift+height*.55*i/rows,sw*height/sh,height*.55/rows);
      }
    }
    ctx.restore();if(rim)rim();return true;
  }
  // Un dessin immobile prend vie : les pieds restent posés, le bassin, les épaules et la tête suivent.
  // corps, en part de la hauteur : hanche, epaule, penche, tete, plie (de 0 à 1), souffle (de -1 à 1).
  // Le dessin est découpé en bandes qui se touchent toujours : aucune ne tourne, chacune glisse sur la précédente.
  const bandes=[0,.05,.1,.16,.22,.29,.36,.43,.5,.58,.65,.72,.8,.88,.95,1];
  let toile;
  // ctx : là où il sera dessiné. On prépare juste assez de détails pour cette taille à l'écran.
  // calque : un petit morceau posé sur le dessin et qui bouge avec lui, comme des paupières : [image, sa place dans l'image, sa taille, sa place sur la personne].
  function souple(ctx,image,[sx,sy,sw,sh,pivot],height,{hanche=0,epaule=0,penche=0,tete=0,plie=0,souffle=0}={},calque=null){
    const echelle=Math.min(2.2,nettete(ctx)*1.25);
    const H=Math.max(160,Math.ceil(height*echelle)),k=H/sh,W=Math.ceil(sw*k),marge=Math.ceil(H*.16),haut=Math.ceil(H*.015);
    toile??=document.createElement('canvas');
    if(toile.width<W+2*marge||toile.height<H+haut){toile.width=Math.max(toile.width,W+2*marge);toile.height=Math.max(toile.height,H+haut);}
    const c=toile.getContext('2d');c.setTransform(1,0,0,1,0,0);c.imageSmoothingQuality='high';c.clearRect(0,0,toile.width,toile.height);
    const courbe=v=>.5*penche*Math.max(0,(.5-v)/.5)**1.4;
    // Où passe le corps, des cheveux aux pieds.
    const points=[[0,epaule*.3+tete+courbe(0)],[.1,epaule*.6+tete*.45+courbe(.1)],[.22,epaule+courbe(.22)],[.36,(hanche+epaule)*.5+courbe(.36)],[.5,hanche],[.72,hanche*.5+.011*plie],[.93,0],[1,0]];
    const pente=points.map((q,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];return i>5?0:(b[1]-a[1])/(b[0]-a[0]);});
    const cote=v=>{
      let i=0;while(v>points[i+1][0])i++;
      const [a,x]=points[i],[b,y]=points[i+1],l=b-a,t=(v-a)/l,u=t*t,w=u*t;
      return x*(2*w-3*u+1)+pente[i]*l*(w-2*u+t)+y*(3*u-2*w)+pente[i+1]*l*(w-u);
    };
    const niveau=v=>v+.02*plie*ease((.95-v)/.45)-.0036*souffle*ease((.5-v)/.28)+.25*penche*penche*Math.max(0,(.5-v)/.5);
    let x=cote(0)*H,y=niveau(0)*H;
    for(let i=1;i<bandes.length;i++){
      const a=bandes[i-1],b=bandes[i],nx=cote(b)*H,ny=niveau(b)*H,biais=(nx-x)/(ny-y),reste=i<bandes.length-1?1.2:0;
      c.setTransform(1,0,biais,1,marge+x-biais*(y+haut),0);
      const part=Math.min((b-a)*sh+reste/k,(1-a)*sh);
      c.drawImage(image,sx,sy+a*sh,sw,part,0,y+haut,W,(ny-y)*part/((b-a)*sh));
      if(calque){
        const [im,ix,iy,iw,ih,px,py]=calque,de=Math.max(py,a*sh),jusque=Math.min(py+ih,b*sh),r=(ny-y)/((b-a)*sh);
        if(jusque>de)c.drawImage(im,ix,iy+de-py,iw,jusque-de,px*k,y+haut+(de-a*sh)*r,iw*k,(jusque-de)*r);
      }
      x=nx;y=ny;
    }
    return {portrait:toile,poseBox:[0,0,W+2*marge,H+haut,pivot*k+marge],echelle,hauteur:height*(H+haut)/H};
  }
  // Walking is articulated. Retain the original running art and a fallback
  // for the offline atlas tools that load this file on its own.
  const strides=[0,1,2,3,4,5], shortStride=[0,1,2,3,1,2];
  const longStride=Array.from({length:12},(_,i)=>i),runStride=[12,13,14,15,16,17];
  // Sur téléphone, un passant qui marche d'un pas régulier garde les dessins de son enjambée, puis les rejoue : il ne coûte presque plus rien.
  // Chaque dessin est reposé là où il a été fait sur le trottoir : ses pieds ne glissent pas (recul).
  const POSES=20,foulees=new Map(),libres=[];let menage=0;
  function foulee(ctx,{id,weight,sol,cadre=0},source,key,h,dir,phase,light,rain,pose){
    const Q=window.KoreaCalques;if(!Q?.actif||!(weight>.67)||light?.groceries||light?.running)return null;
    const pluie=rain?Math.min(1,(climate?.umbrellaWet||0)*(light.rain.amount??1)):0;if(rain&&pluie<.5)return null;
    if(Q.tour-menage>60){menage=Q.tour;for(const [nom,q] of foulees)if(Q.tour-q.vu>90){foulees.delete(nom);if(q.o)q.o.canvas.width=q.o.canvas.height=1;if(libres.length<4)libres.push(q.c);else q.c.canvas.width=q.c.canvas.height=1;}}
    const boite=window.HongdaeWalkers.box,haut=rain?560:400,large=rain?0:boite[2];
    let q=foulees.get(id);const H=Math.min(haut,Math.max(96,Math.ceil(h*haut/400*nettete(ctx)*1.1/12)*12));
    if(!q){q={c:libres.pop()||document.createElement('canvas').getContext('2d'),poses:[]};foulees.set(id,q);}
    const saut=Q.tour-q.vu>2,avant=q.phase;q.vu=Q.tour;
    // Un tour de jambes : de combien il avance sur le trottoir.
    if(saut||!(Math.abs(phase-avant)>1e-5)){if(saut)q.tour=0;}else if(Math.abs(phase-avant)<.5)q.tour=(sol-q.sol)/(phase-avant);
    q.phase=phase;q.sol=sol;if(!q.tour)return null;
    const habit=key+' '+cadre+' '+dir+' '+!!rain+' '+Math.round((climate?.night||0)*6);
    if(q.source!==source||q.habit!==habit||Math.abs(q.H-H)>12){q.source=source;q.habit=habit;q.H=H;q.poses=[];q.W=0;}
    // Un pas plus court ou plus long : d'autres dessins.
    if(Math.abs(weight-q.force)>.07)q.poses=[];if(!q.poses.length)q.force=weight;
    const u=loop(phase,1),n=Math.floor(u*POSES)%POSES;
    if(!q.poses[n]){
      let image=pose(rain),bw=boite[2],pivot=boite[4];
      if(rain){image=weather().carry(image,boite,key,0,light.rain,climate,dir);if(!image)return null;bw=image.width;pivot=bw/2;}
      const W=Math.ceil(bw*q.H/haut);
      if(q.W!==W){q.W=W;q.poses=[];const w=5*W,l=4*q.H;if(q.c.canvas.width!==w||q.c.canvas.height!==l){q.c.canvas.width=w;q.c.canvas.height=l;}}
      // Sa silhouette, deux fois plus petite, sur une seconde feuille.
      q.o??=document.createElement('canvas').getContext('2d');const ow=5*W,oh=2*q.H;if(q.o.canvas.width!==ow||q.o.canvas.height!==oh){q.o.canvas.width=ow;q.o.canvas.height=oh;q.poses=[];}
      const g=q.c,a=n%5*W,b=Math.floor(n/5)*q.H;g.imageSmoothingQuality='high';g.clearRect(a,b,W,q.H);g.drawImage(image,0,0,bw,haut,a,b,W,q.H);
      const m=Math.floor(a/2),e=b/2,lw=Math.floor(W/2),saut=Math.floor(ow/2);q.o.clearRect(m,e,lw,q.H/2);q.o.clearRect(m+saut,e,lw,q.H/2);teinteEncre(q.o,image,[0,0,bw,haut],m,e,lw,q.H/2,saut);
      q.poses[n]={boite:[a,b,W,q.H,pivot*q.H/haut],u,encre:{toile:q.o.canvas,boite:[m,e,lw,q.H/2],clair:[m+saut,e,lw,q.H/2]}};
    }
    const p=q.poses[n];return {toile:q.c.canvas,encre:p.encre,boite:p.boite,recul:(p.u-u)*q.tour};
  }
  function gait(ctx,key,x,y,h,dir,phase,light,movement){
    const walkers=window.HongdaeWalkers;
    if(walkers && !light?.running && ready(sheets[key])){
      const rain=light?.rain?{...light.rain,articulated:true}:null;
      const pose=(rain)=>walkers.pose(light?.portrait||texture(key),atlas[key][movement?.cadre||0],key,phase*tau,0,rain,movement?.weight,light?.groceries,movement?.pieds,movement?.vie);
      const garde=movement?.id&&foulee(ctx,movement,light?.portrait||texture(key),key,h,dir,phase,light,rain,pose);
      if(garde)return figure(ctx,key,0,x+garde.recul,y,h,dir,movement.tilt||0,0,{...light,rain,portrait:garde.toile,encre:garde.encre,poseBox:garde.boite,porte:!!rain});
      // Quelqu'un qui s'est arrêté garde sa pose un dixième de seconde.
      const arret=movement?.id&&movement.weight<.05&&!rain&&ecran(ctx);let portrait=arret&&tient(movement.id+key,()=>pose(rain));
      portrait||=pose(rain);
      if(wetness>.02&&!light?.room&&y>=852&&y<946&&h>153&&!(movement?.weight<.3))weather()?.splash(ctx,x+dir*h*.17,y,loop(phase*2,1),h*.139,wetness);
      return figure(ctx,key,0,x,y,h,dir,movement?.tilt||0,0,{...light,rain,portrait,poseBox:walkers.box,qui:movement?.id});
    }
    const next='move_'+key;
    if(sheets[next]?.naturalWidth)key=next;
    const run=!!light?.running,expanded=key.startsWith('move_');
    const frames=expanded?(run?runStride:longStride):avatars.includes(key)?shortStride:strides;
    const cycle=loop(phase,1),p=cycle*frames.length;
    const tilt=.009*Math.sin(tau*cycle), lift=h*(run?.038:.013)*Math.sin(tau*cycle)**2;
    if(wetness>.02&&y>=852&&y<946&&h>153)weather()?.splash(ctx,x+dir*h*(run?.29:.17),y,(cycle*2)%1,h*.139,wetness);
    // Never dissolve between two outlines. The torso, hands, umbrella,
    // reflected image and contact shadow all follow the same contact pose.
    // Tilt and vertical movement still use the continuous stride phase.
    return figure(ctx,key,frames[Math.round(p)%frames.length],x,y,h,dir,tilt,lift,light);
  }
  // Une pose gardée un court instant sur sa propre feuille, deux au plus refaites par image. Les pieds ne bougent pas, et chacun respire encore.
  const tenus=new Map();
  function tient(nom,peint){
    const Q=window.KoreaCalques;let s=tenus.get(nom);tenus.delete(nom);
    if(!s||lastShot<s.t||lastShot-s.t>.1*lent()&&accorde(lastShot-s.t>.6)){
      if(!s&&tenus.size>=18){const [n,o]=tenus.entries().next().value;tenus.delete(n);s=o;}
      s??={c:document.createElement('canvas').getContext('2d')};const image=peint(),g=s.c;
      if(g.canvas.width!==image.width||g.canvas.height!==image.height){g.canvas.width=image.width;g.canvas.height=image.height;}else g.clearRect(0,0,image.width,image.height);
      g.drawImage(image,0,0);s.t=lastShot;
    }
    tenus.set(nom,s);return s.c.canvas;
  }
  // La même chose pour un dessin immobile découpé en bandes (souple) : il est peint tout de suite sur sa feuille.
  const debouts=new Map();
  function souplesse(ctx,nom,...reste){
    let s=debouts.get(nom);debouts.delete(nom);
    if(!s||lastShot<s.t||lastShot-s.t>.1*lent()&&accorde(lastShot-s.t>.6)){
      if(!s&&debouts.size>=14){const [n,o]=debouts.entries().next().value;debouts.delete(n);s=o;}
      s??={toile:document.createElement('canvas')};const commune=toile;toile=s.toile;s.forme=souple(ctx,...reste);toile=commune;s.t=lastShot;
    }
    debouts.set(nom,s);return s.forme;
  }
  function walk(ctx,key,x,y,h,dir,distance,light=null,baseHeight=h){
    gait(ctx,key,x,y,h,dir,distance/(baseHeight*(hana?.stride(0)??.92)),light);
  }
  // Rest in profile. The last pose on the avatar and server sheets faces the camera.
  function stand(ctx,key,x,foot,height,dir,time,light=null,lean=0){
    const V=window.KoreaVie,t=motion.matches?0:time,g=V?V.graine(light?.nom||key):0;
    if(guests.includes(key)&&window.HongdaeWalkers)return guestPose(ctx,key,x,foot,height,dir,lean,light,0,0,V?.attente(t,g,key));
    const frame=avatars.includes(key)?4:0;
    if(V&&!motion.matches&&!light?.rain&&!light?.portrait&&ready(sheets[key])&&(avatars.includes(key)||key==='family')){
      const nom=!light?.room&&ecran(ctx)&&key+Math.round(x/4)+' '+Math.round(foot/4),{hauteur,...forme}=nom?souplesse(ctx,nom,texture(key),atlas[key][frame],height,V.debout(t,g)):souple(ctx,texture(key),atlas[key][frame],height,V.debout(t,g));
      return figure(ctx,key,frame,x,foot,hauteur,dir,lean,0,{...light,...forme});
    }
    return figure(ctx,key,frame,x,foot,height*(1+.0035*Math.sin(t*1.78+g)),dir,lean+.006*Math.sin(t*1.17+g),0,light);
  }
  // Someone who walks, stops, turns and sets off again with their feet on the ground.
  // sol: position along the pavement when the scenery itself moves with the camera.
  // Indoors, interieurs.js brings its own clock (t) and its own memory of the feet (carnet).
  const marcheurs=new Map(),virages=new Map();
  function marcheur(ctx,id,key,x,foot,height,dir,light=null,{sol=x,bouge=true,lean=0,facteur=1,cadre=0,profil=1,t=lastShot,carnet=marcheurs,muet=false}={}){
    if(carnet===marcheurs)window.KoreaPassants?.vu(id,x,foot,height,{key,image:light?.portrait});
    const D=window.KoreaDemarche;
    if(!D||!window.HongdaeWalkers||motion.matches)return bouge?walk(ctx,key,x,foot,height,dir,sol*dir,light):stand(ctx,key,x,foot,height,dir,t,light,lean);
    const V=window.KoreaVie,a=V?.allure(key,id);
    const m=D.suit(carnet,id,{t,sol,hauteur:height,sens:dir,bouge,facteur:facteur*(a?.pas??1)});
    if(bouge&&!muet)window.HongdaeAudio?.marcheur?.(id,m.phase,x);
    // À l'arrêt, chacun attend à sa façon ; en repartant, son pas revient peu à peu.
    const calme=1-Math.min(1,m.poids*1.5),vie=V&&V.mele(V.marche(m.phase,m.poids,a),V.attente(t,a.g,light?.rain?'':key),calme);
    gait(ctx,key,x,foot,height,m.dir*profil,m.phase/tau,light,{weight:m.poids,pieds:m.pieds,tilt:lean*calme,cadre,vie,id:carnet===marcheurs&&m.dir===dir&&!light?.room?id:null,sol});
    return m;
  }
  // Two drawings of the same person: they turn towards the other one instead of changing at once.
  function vire(id,pose){
    let v=virages.get(id);
    if(!v||lastShot-v.vu>.5||lastShot<v.vu)virages.set(id,v={pose,avant:pose,debut:-9});
    if(pose!==v.pose){v.avant=v.pose;v.pose=pose;v.debut=lastShot;}
    v.vu=lastShot;
    const u=motion.matches?1:unit((lastShot-v.debut)/.26);
    return {pose:u<.5?v.avant:v.pose,profil:1-.22*Math.sin(Math.PI*u)};
  }
  // Guest sheets start on a long stride. Build a planted standing pose
  // with the same articulated limbs as the walkers, including in mirrors.
  // nom : un spectateur garde son dessin un vingt-cinquième de seconde. Il se penche et respire quand même à chaque image.
  const spectateurs=new Map();
  function guestPose(ctx,key,x,foot,height,dir,tilt,light,phase,weight,vie=null){
    const walkers=window.HongdaeWalkers,source=light?.portrait||texture(key),tel=!light?.room&&ecran(ctx),nom=light?.nom||tel&&key+Math.round(x/4)+' '+Math.round(foot/4),pause=tel?.1*lent():.04;
    let portrait,s=nom&&spectateurs.get(nom);
    if(s&&s.source===source&&lastShot>=s.t&&(lastShot-s.t<pause||tel&&!accorde(lastShot-s.t>.6)))portrait=s.toile;
    else{
      portrait=walkers.pose(source,atlas[key][0],key,phase,0,false,weight,false,null,vie);
      if(nom){
        if(tel&&!s&&spectateurs.size>40)spectateurs.delete(spectateurs.keys().next().value);
        if(!s||s.toile.height!==portrait.height){s={toile:document.createElement('canvas')};s.toile.width=portrait.width;s.toile.height=portrait.height;spectateurs.set(nom,s);}
        const c=s.toile.getContext('2d');c.clearRect(0,0,s.toile.width,s.toile.height);c.drawImage(portrait,0,0);
        s.source=source;s.t=lastShot;portrait=s.toile;
      }
    }
    const haut=vie?.haut&&walkers.boxHaut;
    return figure(ctx,key,0,x,foot,haut?height*haut[3]/400:height,dir,tilt,0,{...light,portrait,poseBox:haut||walkers.box});
  }
  function groove(ctx,key,x,foot,h,dir,beat,light){
    if(motion.matches||!window.HongdaeWalkers)return stand(ctx,key,x,foot,h,dir,0,light);
    // beat : deux battements font un tour.
    const vie=window.KoreaVie?.public(beat/Math.PI,window.KoreaVie.graine(light?.nom||key+Math.round(h)));
    return guestPose(ctx,key,x,foot,h,dir,.018*Math.sin(beat*.5),light,beat*.5,.14,vie);
  }
  // Répéter une danse : des pas marqués sur place, un par temps, les genoux souples et les épaules qui suivent.
  // Tous les huit temps, la personne se tourne de l'autre côté.
  function repete(ctx,key,x,foot,h,dir,temps,light){
    if(motion.matches||!window.HongdaeWalkers)return stand(ctx,key,x,foot,h,dir,0,light);
    const V=window.KoreaVie,tour=loop(temps/8,2),u=loop(tour,1)*8,sens=tour<1?1:-1,profil=u<.35?u/.35:u>7.65?(8-u)/.35:1;
    const vie=V.danse(temps,V.graine(light?.nom||key)%4|0);
    return guestPose(ctx,key,x+h*.03*Math.sin(temps*Math.PI/2),foot,h,dir*sens*(.55+.45*profil),.02*Math.sin(temps*Math.PI/2),light,vie.phase,vie.force,vie);
  }
  function drawPerson(ctx,image,x,foot,height,dir,phase,walking,light,time=0,look=null,airborne=false,running=false,cover=null,movement=null){
    if(!ready(image))return false;
    const t=clock(time),key=image===hana?.sheet?'hana':avatars[people.indexOf(image)];
    // Always in profile: to turn round, the drawing narrows for an instant and opens on the other side.
    if(movement?.pivot>0&&!motion.matches){
      const u=movement.pivot/(2*movement.moitie);
      dir*=(u>.5?-1:1)*(1-.45*Math.sin(Math.PI*u));
    }
    if(movement?.depth){
      foot+=movement.depth;
      height*=1+movement.depth*.00094;
      light={...light,crossing:true};
    }
    if(key==='hana'){
      const moving=walking&&!motion.matches&&!airborne,run=moving&&running;
      const rain=cover&&wetness>.02?{
        player:true,id:cover.id,amount:cover.amount??1,run,moving,step:moving?phase:0,
        speed:moving?unit(Math.abs(cover.vx)/370):0,
        vertical:airborne?Math.max(-1,Math.min(1,cover.vy/1080)):0,
        dye:dyes[look?.dye],skin:skins[look?.skin]
      }:null;
      const vertical=movement?.vertical??(airborne?Math.max(-1,Math.min(1,(cover?.vy||0)/1080)):0);
      // vue : l'image en cours. Un miroir montre la même Hana que la pièce : sa pose n'est calculée qu'une fois.
      const pose=light?.vue&&hana.vue===light.vue?hana.derniere:hana.pose({look,dyes,skins,phase,moving,run,jump:airborne,rain,time:t,vertical,movement:motion.matches&&!movement?.monture?null:movement,action:movement?.cafeAction});
      hana.vue=light?.vue;hana.derniere=pose;
      // De face ou de dos, elle se retourne d'un coup, comme dans la rue. La sacoche garde son côté.
      if(!motion.matches&&movement?.turn>.5&&hana.angles?.naturalWidth&&!rain)dir=1;
      if(pose.box)return figure(ctx,key,0,x,foot,height*pose.box[3]/800,dir,0,0,{...light,portrait:pose.image,poseBox:pose.box,assise:window.KoreaTrottinette.assise('profil',foot)});
      if(rain){rain.hip=pose.hip;rain.lean=pose.lean;rain.shift=pose.shift||0;}
      if(rain&&moving)weather()?.splash(ctx,x+dir*height*(run?.25:.17),foot,loop(phase/Math.PI,1),height*.139,wetness);
      return figure(ctx,key,0,x,foot,height,dir,0,0,{...light,portrait:pose.image,airborne,rain,flight:pose.flight,poseBox:pose.face||hana.box});
    }
    const animated=(walking||movement?.weight>.01)&&!airborne&&!motion.matches;
    const sheet=animated&&(running||!window.HongdaeWalkers)&&sheets['move_'+key]?.naturalWidth?'move_'+key:key;
    if(look||running||airborne)light={...light,portrait:outfit(sheet,look),airborne,running};
    if(cover&&wetness>.015){
      const moving=animated;
      const rain={id:cover.id,amount:cover.amount??1,player:true,moving,run:moving&&running,
        step:moving?phase:0,speed:moving?unit(Math.abs(cover.vx)/370):0,
        vertical:airborne?Math.max(-1,Math.min(1,cover.vy/1080)):0,
        dye:dyes[look?.dye],skin:skins[look?.skin]};
      light={...light,rain};
      if(!moving&&!airborne)return stand(ctx,key,x,foot,height,dir,t,light);
    }
    if(airborne)return figure(ctx,key,1,x,foot,height,dir,.025,0,light);
    if(animated)return gait(ctx,key,x,foot,height,dir,phase/tau,light,movement);
    return stand(ctx,key,x,foot,height,dir,t,light);
  }

  // Distant pedestrians only. Cache the same articulated gait in small
  // sheets, with the original foot pivot. At 98–122 units/s this provides
  // over 30 distinct poses per second. Near actors keep subframe motion.
  const distantSheets=new WeakMap();
  function distantWalk(ctx,key,x,y,height,dir,distance,pas=1){
    const walkers=window.HongdaeWalkers;
    if(!walkers||!ready(sheets[key])||typeof document==='undefined'||!document.createElement)return walk(ctx,key,x,y,height,dir,distance);
    const src=texture(key),cycle=distance/(height*(hana?.stride(0)??.92)*pas);
    const i=Math.round(loop(cycle,1)*32)%32;
    const w=132,h=120,sx=(i%8)*w,sy=(i>>3)*h;
    if(!distantSheets.has(src))distantSheets.set(src,new Map());
    let data=distantSheets.get(src).get(pas);
    if(!data){
      const tile=document.createElement('canvas');
      tile.width=w*8;tile.height=h*4;
      data={tile,seen:new Set()};distantSheets.get(src).set(pas,data);
    }
    if(!data.seen.has(i)){
      const pose=walkers.pose(src,atlas[key][0],key,tau*i/32,0,false,pas);
      data.tile.getContext('2d').drawImage(pose,sx,sy,w,h);
      data.seen.add(i);
    }
    figure(ctx,key,0,x,y,height,dir,0,0,{portrait:data.tile,poseBox:[sx,sy,w,h,walkers.box[4]*h/walkers.box[3]]});
  }
  function drawProp(ctx,image,x,foot,h) {
    if (!ready(image)) return;
    const w=h*image.naturalWidth/image.naturalHeight;
    ctx.drawImage(image,x-w/2,foot-h,w,h);
  }

  // Guests sit within the existing wicker chairs. Anchor each lower body
  // to the seat and hinge the shoulders above the lap, keeping feet planted.
  function cafeTable(c,x,y,h,t,pair){
    const sheet=sheets.benchdate;
    if(!ready(terrace)||!sheet||!ready(sheet)||!ready(sheets.waiting))return drawProp(c,terrace,x,y,h*.119);
    const w=168,th=w*terrace.naturalHeight/terrace.naturalWidth;
    c.save();c.translate(x,y);c.scale(h/1080,h/1080);
    c.fillStyle='#32223652';c.beginPath();c.ellipse(0,-2,90,8,0,0,tau);c.fill();
    c.drawImage(terrace,-w/2,-th,w,th);
    const pause=loop(t,12.7),chuckle=ease((pause-3.1)/.54)*ease((5.36-pause)/.92);
    const late=climate?.night||0;
    function guest(left){
      const offset=left?1:-1;
      const breath=Math.sin(t*1.83+offset);
      const listen=pair?Math.sin(t*1.14+offset*1.63):Math.cos(t*1.37);
      const nod=pair?chuckle*Math.sin(t*13+offset):Math.sin(t*2.7)*.25;
      c.save();c.translate(-offset*49,-2);
      const [sx,sy]=atlas.benchdate[0],scale=.31;
      const seat=left?92:275;
      const pose=(top)=>{
        c.save();c.translate(0,-65);
        if(top){
          c.rotate(offset*(.03*listen+.015*breath+.028*nod));
          c.scale(1,1+.009*breath+.018*nod);
        }
        c.beginPath();c.rect(-46,top?-111:-1,92,top?112:70);c.clip();
        if(top&&!pair){
          const [a,b,u,v]=atlas.waiting[3];
          c.drawImage(sheets.waiting,a,b,u,v*.53,-34,-92,64,98);
        }else{
          c.scale(scale,scale);c.translate(-seat,-289);
          c.beginPath();c.moveTo(left?0:389,0);c.lineTo(163,0);
          c.lineTo(164,210);c.lineTo(172,287);c.lineTo(173,499);c.lineTo(left?0:389,499);c.closePath();c.clip();
          c.drawImage(sheet,sx,sy,389,499,0,0,389,499);
        }
        c.restore();
      };
      pose(false);pose(true);c.restore();
    }
    if(pair)guest(true);
    guest(false);
    // Retain the painted tabletop in front of their knees.
    c.save();c.beginPath();c.ellipse(0,-th*.6,41,9,0,0,tau);c.clip();
    c.drawImage(terrace,-w/2,-th,w,th);c.restore();
    for(const side of pair?[-1,1]:[1]){
      const cup=side*26;
      c.fillStyle='#674439';c.beginPath();c.ellipse(cup,-th*.6+2,11,3,0,0,tau);c.fill();
      c.fillStyle=side>0?'#ead9c5':'#84a4a1';c.fillRect(cup-6,-th*.6-9,12,10);
      c.fillStyle='#663831';c.beginPath();c.ellipse(cup,-th*.6-9,6,2,0,0,tau);c.fill();
      if(!motion.matches)for(let k=0;k<2;k++){
        const a=loop(t*.59+k*.5+side*.17,1);
        c.strokeStyle='rgba(255,244,227,'+.45*Math.sin(Math.PI*a)+')';
        c.beginPath();c.moveTo(cup,-th*.6-9-18*a);
        c.quadraticCurveTo(cup+5*Math.sin(t*3+k),-th*.6-15-18*a,cup-1,-th*.6-21-18*a);c.stroke();
      }
    }
    if(late>.03){
      c.fillStyle='rgba(255,196,118,'+.17*late+')';c.beginPath();c.ellipse(0,-th*.6,37,8,0,0,tau);c.fill();
    }
    c.restore();
  }

  function sakuraService(ctx,left,width,h,time){
    const t=clock(time)%14;
    const step=ease((t-.8)/1.44)-ease((t-7.9)/1.44);
    const x=left+width*(.12+.033*step),y=h*.801;
    const moving=step>0&&step<1;
    const pose=moving?[0,1,2,1][Math.floor(step*5)%4]:t>3&&t<4.2?3:t>4.2&&t<5.6?4:0;
    // Tard le soir, la terrasse est vide : Yuna ne sert plus dehors. Après la danse du festival, elle est devant la scène.
    if(present('sakura-yuna',(climate?.late??0)<.88&&!window.KoreaFete?.parti('yuna')))enqueue(y,()=>{
      // She turns towards the table, walks, then faces the guests again.
      if(window.HongdaeWalkers&&!motion.matches&&ready(sheets.service)){
        const v=vire('sakura-service',moving);
        if(v.pose)return marcheur(ctx,'sakura-service','service',x,y,h*.18,t>7?-1:1,null,{bouge:false,cadre:1,profil:v.profil});
        return figure(ctx,'service',moving?0:pose,x,y,h*(pose===4 ? .164:.18),v.profil,.012*Math.sin(2*t));
      }
      figure(ctx,'service',pose,x,y,h*(pose===4 ? .164:.18),moving&&t>7?-1:1,.012*Math.sin(2*t));
    });
    for(const [i,pos] of [.073,.199].entries()){
      const occupied=present('sakura-table-'+i,(climate?.late??0)<(i?.54:.88));
      enqueue(h*.804,()=>occupied?cafeTable(ctx,left+pos*width,h*.804,h,clock(time),i===0):drawProp(ctx,terrace,left+pos*width,h*.804,h*.13));
    }
  }

  function dinersAtCounter(ctx,x,foot,h,time){
    const t=clock(time),phase=t%8;
    const pose=phase<2?0:phase<3.6?1:phase<5.2?0:2;
    enqueue(foot,()=>{
      figure(ctx,'meal',pose,x,foot,h*(pose===1 ? .971:1));
      if(motion.matches||window.KoreaSigns?.isSoft())return;
      ctx.save();ctx.strokeStyle='#ffe8cc';ctx.lineWidth=1.5;
      for(let i=0;i<3;i++){
        const p=(t*.32+i/3)%1,sx=x-h*.25+i*5,sy=foot-h*.55-p*h*.15;
        ctx.globalAlpha=Math.sin(p*Math.PI)*.49;
        ctx.beginPath();ctx.moveTo(sx,sy);ctx.bezierCurveTo(sx+4,sy-7,sx-4,sy-12,sx,sy-17);ctx.stroke();
      }
      ctx.restore();
    });
  }

  function photoRoute(center,h,time){
    const speed=109,start=-h*.45,stop=center-h*.26,end=sceneWorld+h*.45;
    const arrival=(stop-start)/speed+1,departure=(end-stop)/speed+1;
    const t=motion.matches?arrival+7:loop(time+arrival-3,arrival+14+departure);
    const pause=t-arrival,out=pause-14;
    const x=pause<0?(pause<-2?start+t*speed:stop-speed*pause**2/4)
      :out>0?stop+speed*(out<2?out*out/4:out-1):stop;
    return {x,pause,moving:pause<0||out>0,foot:h*(.83-.017*ease((pause+3)/3)*ease((3-out)/3))};
  }
  function cherryVisitors(ctx,center,h,time,camera,view){
    const {x:raw,pause,moving,foot:route}=photoRoute(center,h,time),base=moving?contourne(raw,route):route;
    const pair=window.KoreaCourier?.pass('visitors',raw+h*.08,base,109,h*.13);
    const x=pair?pair.x-h*.08:raw,foot=pair?.y??base;
    const px=x+h*.16,partner=foot+.5;
    if(x<camera-h*.34||x>camera+view+130)return;
    const t=clock(time),ph=adultAt(h,foot);
    enqueue(foot,()=>{
      // Sous la pluie, pas de photo : il garde son parapluie ouvert et attend à côté d'elle.
      const pluie=wetness>.02,v=vire('photographe',!pluie&&!moving&&pause>.3&&pause<13.7&&ready(photographer));
      if(!v.pose){
        marcheur(ctx,'photographe','tan',x,foot,ph,1,shelter(3),{bouge:moving,profil:v.profil});
        return;
      }
      // Il parle aussi pendant qu'il cadre.
      window.KoreaPassants?.vu('photographe',x,foot,ph,{key:'tan'});
      const shot=pause%7,frame=shot<.7||shot>6.6?0:shot<1.3||shot>6?1:2;
      const sw=photographer.naturalWidth/3,sh=photographer.naturalHeight,w=ph*sw/sh;
      ctx.save();ctx.translate(x,foot);ctx.scale(v.profil,1);ctx.rotate(.011*Math.sin(t*2.7));
      ctx.fillStyle='#21172855';ctx.beginPath();ctx.ellipse(0,0,ph*.13,3,0,0,tau);ctx.fill();
      ctx.drawImage(photographer,sw*frame,0,sw,sh,-w*.47,-ph,w,ph);ctx.restore();
    });
    enqueue(partner,()=>{
      const size=adultAt(h,partner)*.98;
      // She turns to pose for the picture, then turns back to walk on.
      marcheur(ctx,'modele','sage',px,partner,size,!moving&&pause>.25&&pause<13.6?-1:1,shelter(2),{bouge:moving,lean:moving?0:-.016*Math.sin(Math.PI*pause/7)**2});
    });
  }

  function kidsAtCherryTree(ctx,center,h,time){
    // Une mère et ses enfants jouent avec les pétales : le jour, et quand il ne pleut pas.
    if(!present('famille-cerisier',(climate?.wet??0)<.2&&(climate?.night??0)<.6))return;
    const foot=h*.812,t=clock(time);
    enqueue(foot,()=>stand(ctx,'family',center+h*.22,foot,h*.181,1,t,null,-.012));
    for(let i=0;i<2;i++){
      const p=unit(loop(t+i*1.8,3.8+i*.35)/.69);
      const lift=motion.matches?0:4*p*(1-p),jump=lift>.1;
      const x=center+i*h*.1,y=foot+i*3;
      enqueue(y,()=>figure(ctx,'family',2+i*2+Number(jump),x,y,
        h*(i ? .128:.125)*(jump?(i ? .91:.86):1),1,.033*Math.sin(t*3+i),lift*54));
    }
    ctx.save();ctx.fillStyle='#ffbbd8';
    for(let i=0;i<5;i++){
      const fall=(t*.33+i*.23)%1;
      const x=center+32+i*17+Math.sin(t*1.1+i)*24;
      const y=foot-h*(.27-fall*.24);
      ctx.globalAlpha=Math.sin(fall*Math.PI)*.82;
      ctx.beginPath();ctx.ellipse(x,y,5,2.4,t*.8+i,0,tau);ctx.fill();
    }
    ctx.restore();
  }

  // Guests retain their identity across the change of slot, including at the loop boundary.
  // Les nouveaux arrivent à pied du métro et du parc. plus : combien de tours avant leur arrivée dans la file.
  const interval=7.6, spacing=94, first=61, arrivee=7.28, pas=150, ralenti=.66;
  function admission(time,slot,plus=0){
    const cycle=Math.floor(time/interval)+plus,t=time-cycle*interval;
    const id=(cycle+slot)%6,qui=(cycle+slot)%12;
    const approach=ease((t-.35)/.8),enter=ease((t-3.54)/1.44);
    const step=ease((t-4.1-slot*.37)/1.14);
    const start=first+spacing*slot;
    const progress=slot===0?44*approach+31*enter:slot===4?0:spacing*step;
    // Every fourth arrival walks in with a friend, side by side in the same step.
    // The vacant slot rolls forward with the rest of the line.
    const pair=cycle%4===1;
    if(slot===4 && cycle%4===0)return null;
    const arriving=slot===4 || (slot===3 && pair);
    if(plus&&!arriving)return null;
    // Un pas régulier depuis le bout de la rue, puis un court freinage derrière le dernier de la file.
    const reste=Math.max(0,arrivee-t),chemin=reste<ralenti?pas*reste*reste/(2*ralenti):pas*(reste-ralenti/2);
    const x=arriving?start-spacing+chemin:start-progress;
    const depth=slot===0?enter:0;
    const moving=slot===0?(approach>0&&approach<1)||(enter>0&&enter<1)
      :arriving?reste>0:step>0&&step<1;
    return {id,qui,x,depth,moving,arriving,distance:arriving?-x:progress+depth*92};
  }

  function velvet(ctx,x,y){
    ctx.save();ctx.translate(x,y);
    const length=146,brass=ctx.createLinearGradient(-6,0,6,0);
    for(const [p,c] of [[0,'#512e25'],[.24,'#cb8747'],[.43,'#ffecb7'],[.72,'#89512a'],[1,'#2b2530']])brass.addColorStop(p,c);
    for(let i=0;i<4;i++){
      ctx.save();ctx.translate(i*length,0);
      if(i<3){
        ctx.beginPath();ctx.moveTo(0,-86);ctx.quadraticCurveTo(length/2,-33,length,-86);
        ctx.strokeStyle='#321e28';ctx.lineWidth=8;ctx.stroke();
        ctx.strokeStyle='#a04637';ctx.lineWidth=4;ctx.stroke();
        ctx.translate(0,-2);ctx.strokeStyle='#e99a76';ctx.lineWidth=1;ctx.stroke();ctx.translate(0,2);
      }
      ctx.fillStyle='#13202a81';ctx.beginPath();ctx.ellipse(0,0,22,4,0,0,tau);ctx.fill();
      ctx.fillStyle=brass;ctx.fillRect(-3.4,-92,6.8,88);
      for(const [v,r,s] of [[-4,17,5],[-10,7,5],[-84,6,3],[-94,8,8]]){
        ctx.beginPath();ctx.ellipse(0,v,r,s,0,0,tau);ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function clubLights(ctx,x,foot,size,t){
    const soft=window.KoreaSigns?.isSoft(), beat=soft?0:Math.sin(t*3.1);
    ctx.save();ctx.translate(x,foot-size);ctx.scale(size/1000,size/1000);
    ctx.globalCompositeOperation='screen';
    const open=ease((t%interval-3.32)/.9)-ease((t%interval-4.91)/1.37);
    for(const side of [-1,0,1]){
      ctx.save();ctx.translate(side*390,985);ctx.scale(1,side ? .7:1.55);
      const glow=ctx.createRadialGradient(0,0,0,0,0,137);
      glow.addColorStop(0,side?'#1ad9df':'#ffab43');glow.addColorStop(1,'#00000000');
      ctx.globalAlpha=soft ? .14:side ? .23+.04*beat:.24+.27*open;
      ctx.fillStyle=glow;ctx.fillRect(-137,-137,274,274);ctx.restore();
    }
    ctx.restore();
  }

  function drawNightclub(ctx,left,width,h,time,camera,view){
    const x=left+width*extension*.46;
    if(x>camera+view+h)return;
    // Ceux qui viennent faire la queue se voient jusqu'au bout de la rue, même quand le club est hors de l'écran.
    const size=h*.69,foot=h*.803,t=clock(time),phase=t%interval,proche=x>=camera-h;
    // Le bâtiment et son couloir sont dans grande-rue.js. Ici, la lumière de l'entrée et ceux qui attendent.
    if(proche)clubLights(ctx,x,foot,size,t);
    // The club opens at sunset: nobody queues in broad daylight.
    if(!present('club-queue',!climate||climate.day+climate.morning<.35))return;
    const pose=phase<.52?0:phase<1.17?1:phase<2.1?2:phase<3.36?3:phase<4.46?4:phase<5.9?5:0;
    if(proche)enqueue(foot+5,()=>figure(ctx,'security',pose,x-82,foot+5,h*.196,1,.009*Math.sin(t*2)));
    // Le grand soir, le club est presque vide : tout le monde est au parc, personne ne fait la queue.
    if(!present('club-file',!window.KoreaFete?.etat?.().soir)){if(proche)enqueue(foot+16,()=>velvet(ctx,x+27,foot+16));return;}
    for(let plus=0;plus<=3;plus++)for(let slot=plus?3:0;slot<=4;slot++){
      const guest=admission(t,slot,plus);
      if(!guest)continue;
      const {id,qui,x:dx,depth,moving,arriving}=guest;
      if(depth===1||x+dx>camera+view+90||x+dx<camera-90||arriving&&moving&&motion.matches)continue;
      // Il marche avec les passants, au bord du trottoir, puis se range contre la façade en rejoignant la file.
      const large=ease((dx-430)/230),file=foot+3+id%2*5-depth*41,voie=918+id%3*5,seul=dx>520;
      const libre=large&&window.KoreaTrottinette?.ecarte('street',x+dx,voie)||voie;
      const y=file+large*((large&&window.KoreaCourier?.pass('club'+qui,x+dx,libre,-pas).y||libre)-file);
      const height=adultAt(h,y)*[.98,1.02,.99,1.03,.96,1.01][id]*(1-depth*.2);
      enqueue(y,()=>{
        ctx.save();
        if(depth>.51){
          ctx.beginPath();ctx.rect(x-53,foot-250,106*(1-ease((depth-.51)/.49)),265);ctx.clip();
        }
        const cover=dx>50?shelter(id+1,ease((dx-50)/82)):null;
        // From profile while walking to the relaxed waiting pose, through a half turn.
        // The last two have no waiting drawing in the same clothes: they simply stand still.
        const v=vire('file'+qui,!moving&&id<guests.length);
        // Il ne parle de la file qu'une fois arrivé dedans.
        if(!seul)window.KoreaPassants?.vu('file'+qui,x+dx,y,height,{key:guests[id]||['sage','coat'][id-4]});
        if(!v.pose)marcheur(ctx,'file'+qui,guests[id]||['sage','coat'][id-4],x+dx,y,height,-1,cover,{sol:dx+(depth*46),bouge:arriving,profil:v.profil,muet:seul});
        else{
          // The phone and the umbrella use the same hand.
          const gesture=!moving&&!cover&&(slot===0?phase>1.1&&phase<3.41:Math.sin(t*1.38+id*4.3)>.32);
          figure(ctx,'waiting',id*2+Number(gesture),x+dx,y,height,v.profil,.015*Math.sin(t*1.83+id*4),0,cover);
        }
        ctx.restore();
      });
    }
    if(proche)enqueue(foot+16,()=>velvet(ctx,x+27,foot+16));
  }

  // Deux clients assis sur la terrasse du café, à l'étage. L'origine est à leurs pieds, au milieu de la table ; l'unité est celle du dessin des façades.
  function balcon(c,time){
    if(!ready(sheets.meal)||!present('sakura-balcony',(climate?.late??0)<.65))return;
    const t=clock(time),[a,b]=atlas.meal[0];
    c.save();c.scale(1.0426,1.044);c.translate(-287.5,-217);
    for(const side of [-1,1]){
      const leftSeat=side<0,x=leftSeat?253:322;
      const phase=t*.94+side*1.72;
      const chuckle=ease(1-Math.abs(loop(t+side,9)-4)/1.45);
      c.save();c.translate(x,177);
      const u=leftSeat?0:310;
      c.drawImage(sheets.meal,a+u,b+340,255,379,-15,0,31,40);
      c.rotate(.045*Math.sin(phase)+.025*chuckle*Math.sin(t*7));
      c.drawImage(sheets.meal,a+u,b,255,316,-16,-41+chuckle*Math.sin(t*12),33,43);
      c.restore();
    }
    c.restore();
  }
  // Ceux que l'on voit derrière une vitre, dessinés entre la pièce et le verre, dans le dessin des façades. regard : le point que l'on regarde.
  function vitrine(ctx,id,time,regard){
    const t=clock(time);
    // Au Sakura Café, Yuna sert en terrasse. Ceux qui sont dans la salle sont peints avec elle, à leur vraie place (cafe-rue.js).
    if(id==='fashion')return conseiller(ctx,t);
  }

  // À l'étage de Seoul Style, un conseiller range les vêtements. Il a la taille des mannequins voisins, le sol de l'étage reste caché
  // sous le rebord, et la vitre le voile autant qu'eux. À la fermeture, il s'éloigne vers le fond : la nuit, il n'y a plus personne.
  const etage={la:0,t:-Infinity,vues:[]};
  function auFond(raised){
    if(typeof document==='undefined'||!document.createElement)return null;
    if(etage.vues[+raised])return etage.vues[+raised];
    // Peint à petite taille : ses bords et ses détails s'adoucissent comme derrière un verre.
    const toile=document.createElement('canvas');toile.width=66;toile.height=132;
    const p=toile.getContext('2d');p.imageSmoothingQuality='high';
    p.drawImage(stylist,raised?400:0,0,400,800,0,0,66,132);
    p.globalCompositeOperation='source-atop';p.fillStyle='#5a5866';p.globalAlpha=.4;p.fillRect(0,0,66,132);
    return etage.vues[+raised]=toile;
  }
  function conseiller(ctx,t){
    const ouvert=(climate?.night??0)<.3?1:0,dt=t-etage.t;etage.t=t;
    etage.la=!(dt>=0&&dt<=.5)||motion.matches?ouvert:etage.la+Math.max(-dt/1.8,Math.min(dt/1.8,ouvert-etage.la));
    if(!ready(stylist)||etage.la<=0)return;
    const check=loop(t,9),lift=ease((check-1.6)/.85)-ease((check-5.3)/.95),raised=lift>.52,part=ease(etage.la),h=84+7*part;
    ctx.save();
    ctx.beginPath();ctx.rect(758,196,84,140);ctx.clip();
    ctx.translate(782+1.5*lift+9*(1-part),343-3*(1-part));
    ctx.rotate(.013*Math.sin(t*1.6)-.013*lift);
    ctx.globalAlpha*=.8*part;
    const vue=auFond(raised);
    if(vue)ctx.drawImage(vue,-.176*h,-h,h/2,h);
    else ctx.drawImage(stylist,raised?400:0,0,400,800,-.176*h,-h,h/2,h);
    ctx.restore();
  }

  function drawShopLife(ctx, panel, left, width, height, time, camera, viewWidth) {
    const visible = (x, margin) => x + margin > camera && x - margin < camera + viewWidth;
    if (panel === 0) {
      if (visible(left + .137*width, width*.09)) sakuraService(ctx,left,width,height,time);
      if (visible(left + .877*width,160)) dinersAtCounter(ctx,left+.877*width,height*.799,height*.165,time);
    }
    if (panel === 2) {
      const treeCenter = left + .523*width;
      if (visible(treeCenter,width*.14)) {
        kidsAtCherryTree(ctx,treeCenter+width*.062,height,time);
      }
    }
  }

  const riders=Object.assign(new Image(),{src:'assets/visages/night/riders.webp'});
  const garage=Object.fromEntries(['civil','cargo','patrol'].map(n=>[
    n,Object.assign(new Image(),{src:'assets/traffic/'+n+'.webp'})
  ]));
  // Art coordinates: source rectangle, contact line, axles [x,x,y,radius,hub radius],
  // headlamp, rear lamp and (optional) illuminated taxi sign. Never mirror lettering.
  const fleet={
    police:{sheet:'patrol',box:[14,30,1428,524],base:551,
      axles:[339,1188,445,110,82],head:[1360,325],tail:[92,279]},
    orange:{sheet:'patrol',box:[14,555,1428,531],base:1079,
      axles:[341,1201,971,111,83],head:[1365,851],tail:[95,815],sign:[671,597]},
    truck:{sheet:'cargo',box:[39,81,1171,623],base:693,
      axles:[330,911,596,96,60],head:[91,455],tail:[1170,531]},
    silver:{sheet:'cargo',box:[6,717,1241,517],base:1221,
      axles:[251,983,1118,100,72],head:[88,1003],tail:[1172,953],sign:[706,756]},
    suv:{sheet:'civil',box:[18,6,1416,586],base:585,
      axles:[329,1182,463,125,92],head:[1360,286],tail:[100,228]},
    sedan:{sheet:'civil',box:[12,606,1425,480],base:1083,
      axles:[339,1175,978,109,84],head:[1370,888],tail:[100,825]}
  };
  // Common side-on reference scale. Depth is foreshortened towards the kerb.
  const metres=1080*adultHeight/1.72;
  const laneWidth=3.2,kerb=948,asphalt=970,sky=152;
  const lane=(top,depth,scale)=>({
    top,depth,scale,bottom:top+depth,center:top+depth/2,
    at:offset=>top+depth*(.5+offset/laneWidth)
  });
  const far=lane(asphalt,113,1.025),near=lane(far.bottom,123,1.085);
  const roadLayout={metres,laneWidth,kerb,asphalt,near,far,sky,
    bottom:near.bottom+14,get span(){return this.bottom+this.sky;}};
  const laneOf=dir=>dir>0?near:far;

  // [left edge, right edge, top of roof including roof fittings] in source pixels.
  // Dimensions in metres, including taxi signs and the police light bar.
  const dimensions={
    police:{edges:[26,1431,49],length:4.83,height:1.62,width:1.86,wheelbase:2.84},
    orange:{edges:[26,1431,574],length:4.82,height:1.61,width:1.85,wheelbase:2.83},
    truck:{edges:[50,1199,94],length:5.17,height:2.43,width:1.82,wheelbase:2.64},
    silver:{edges:[17,1238,737],length:4.76,height:1.60,width:1.84,wheelbase:2.80},
    suv:{edges:[31,1421,24],length:4.64,height:1.67,width:1.865,wheelbase:2.755},
    sedan:{edges:[24,1425,629],length:4.83,height:1.46,width:1.86,wheelbase:2.84}
  };
  function placement(kind,dir){
    const row=laneOf(dir),car=dimensions[kind];
    const px=metres*row.scale;
    // The sprites show the wheels on the visible side, not at the centreline.
    const foot=row.at((car.width-.20)/2);
    return {foot,scale:px*car.height/(fleet[kind].base-car.edges[2]),px};
  }
  // Fit each silhouette once. The two tyre bands retain the same scale on
  // both axes. Distribute the length adjustment between the axles and bumpers.
  const prepared={};
  function roadSprite(kind){
    if(prepared[kind])return prepared[kind];
    const car=dimensions[kind],src=fleet[kind],sheet=garage[src.sheet];
    if(typeof document==='undefined')return {...src,image:sheet};
    const [left,right,top]=car.edges;
    const [sx,sy,sw,sh]=src.box,[x1,x2,cy,r,hub]=src.axles;
    const ppm=(src.base-top)/car.height;
    const length=car.length*ppm,span=car.wheelbase*ppm;
    const rearOverhang=(x1-left)/(right-left-x2+x1)*(length-span);
    const first=left-sx+rearOverhang,second=first+span;
    const width=Math.ceil(left-sx+length+sx+sw-right);
    const cuts=[sx,left,x1-r,x1+r,x2-r,x2+r,right,sx+sw];
    const out=[0,left-sx,first-r,first+r,second-r,second+r,left-sx+length,width];
    const image=document.createElement('canvas');
    image.width=width;image.height=sh;
    const pen=image.getContext('2d');
    for(let i=1;i<cuts.length;i++){
      const lo=Math.round(out[i-1]),hi=Math.round(out[i]);
      pen.drawImage(sheet,cuts[i-1],sy,cuts[i]-cuts[i-1],sh,lo,0,hi-lo,sh);
    }
    function remap([x,y]){
      const i=cuts.findIndex(boundary=>boundary>=x);
      return [out[i-1]+(out[i]-out[i-1])*(x-cuts[i-1])/(cuts[i]-cuts[i-1]),y-sy];
    }
    return prepared[kind]={image,sheet:src.sheet,box:[0,0,width,sh],base:src.base-sy,
      axles:[first,second,cy-sy,r,hub],head:remap(src.head),tail:remap(src.tail),
      sign:src.sign&&remap(src.sign)};
  }
  // Two quiet, right-hand lanes. Times are measured at the outer edge of
  // the route. The slower riders keep a protected gap before the next car.
  // Stable slots avoid re-rolling vehicles on camera moves and shop returns.
  const routes=[
    [19.5, 1,514,'orange','sedan'],
    [39,   1,552,'police','orange'],
    [62,   1,530,'sedan','sedan'],
    [81,   1,558,'sedan','orange'],
    [ 9,  -1,510,'suv','sedan'],
    [30,  -1,466,'truck','truck'],
    [76,  -1,493,'suv','suv'],
    [86,  -1,530,'silver','silver']
  ];
  function vehicles(time,world){
    return motion.matches?[]:circulation(weather()?.trafficTime(time)??time,world).filter(car=>!car.velo);
  }
  // Tout ce qui roule, cycliste compris : dans la voie du bus, chacun attend son tour.
  function circulation(time,world){
    const cars=[],velo=deuxRoues(time,world,false);
    if(velo)cars.push({...velo,velo:true,dir:-1,route:'velo',demi:65});
    for(const [start,dir,rate,a,b] of routes){
      const lap=Math.floor((time-start)/96);
      const age=time-start-lap*96;
      if(window.HongdaeDistrict && world>window.HongdaeDistrict.crossing+640){
        const kind=lap%2?b:a;
        const half=dimensions[kind].length*placement(kind,dir).px/2;
        const car=window.HongdaeDistrict.travel(time,start+lap*96,dir,rate,world,800,half);
        // Une voiture retardée derrière le bus reste dans la rue jusqu'à ce qu'elle en sorte vraiment.
        if(dir<0||car.distance<=world+1600)cars.push({kind,dir,route:start,...car,speed:car.speed*(weather()?.trafficRate()??1)});
        continue;
      }
      // Integrate small variations in cruising speed; distance is continuous.
      const distance=rate*age+31*(Math.sin(age*.64+start)-Math.sin(start));
      if(distance>world+1600)continue;
      const kind=lap%2?b:a;
      const x=dir>0?distance-800:world+800-distance;
      cars.push({kind,x,dir,distance,speed:rate+19.84*Math.cos(age*.64+start)});
    }
    return (window.HongdaeBus?.queue('street',cars,time,window.KoreaCourier?.passages?.(time))??cars).filter(car=>car.dir>0||car.x>-800);
  }
  function shine(ctx,x,y,w,h,rgb,amount){
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    ctx.globalCompositeOperation='screen';ctx.globalAlpha*=amount;
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,rgb);g.addColorStop(.35,rgb+'83');g.addColorStop(1,rgb+'00');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }

  function automobile(ctx,car,foot,scale,light){
    const {x,dir,kind,distance}=car;
    const model=roadSprite(kind),image=model.image;
    const [sx,sy,sw,sh]=model.box,[rear,front,cy,r,hub]=model.axles;
    const orientation=model.sheet==='cargo'?-1:1;
    const mid=sx+sw/2,base=model.base;
    const dark=light.night||0,wet=light.wet||0;
    const intensity=car.parked?0:(window.KoreaSigns?.isSoft() ? .47 : 1)*(.19+.62*dark+.19*wet);
    const rise=Math.sin(distance*.035)*.85+Math.sin(distance*.013)*1.3;
    if(climate)weather()?.groundShadow(ctx,'auto-'+kind,image,[sx,sy,sw,base-sy],x,foot,sw*scale,(base-sy)*scale,.5,light,dir*orientation);
    ctx.save();ctx.translate(x,foot);ctx.scale(scale*dir*orientation,scale);ctx.translate(-mid,-base);
    // Keep headlight spill and the inverted reflection on the road.
    ctx.save();ctx.translate(mid,base);ctx.scale(1,-.38);
    ctx.globalAlpha=(.23+.085*dark)*(light.damp||0);
    ctx.drawImage(image,sx,sy,sw,sh,-sw/2,sy-base+rise,sw,sh);
    ctx.restore();
    ctx.fillStyle='#0a13247f';ctx.beginPath();
    ctx.ellipse(mid,base-4,sw*.495,26,0,0,tau);ctx.fill();
    for(const wx of [rear,front]){
      ctx.fillStyle='#0b1021b0';ctx.beginPath();ctx.ellipse(wx,base,r*.9,13,0,0,tau);ctx.fill();
    }
    const [hx,hy]=model.head,[tx,ty]=model.tail;
    ctx.save();ctx.translate(hx,hy);ctx.scale(orientation,1);
    const beam=ctx.createLinearGradient(0,0,500,0);
    beam.addColorStop(0,'#ffecb999');beam.addColorStop(.4,'#ffeabd40');beam.addColorStop(1,'#ffecb900');
    ctx.globalAlpha=intensity;ctx.fillStyle=beam;ctx.beginPath();
    ctx.moveTo(0,-14);ctx.lineTo(500,base-hy-48);ctx.lineTo(500,base-hy+19);
    ctx.lineTo(334,base-hy+15);ctx.lineTo(0,14);ctx.fill();
    ctx.restore();
    shine(ctx,hx+orientation*270,base,473,49,'#ffda88',intensity*.78);
    shine(ctx,tx-orientation*41,base,143,19,'#ff422d',intensity*.73);
    if(weather()?.carPaint)weather().carPaint(ctx,image,model.box,x,dir*orientation,sw*scale,sy+rise);
    else ctx.drawImage(image,sx,sy,sw,sh,sx,sy+rise,sw,sh);
    if(!car.parked){
      const brake=car.braking??(car.speed<300?1:0);
      if(brake>0)shine(ctx,tx,ty,143,80,'#ff4328',.82*brake);
    }
    // Wheels remain planted while the suspension moves slightly above them.
    const roll=orientation*distance/(r*scale);
    for(const wx of [rear,front]){
      ctx.save();ctx.translate(wx,cy);
      ctx.beginPath();ctx.arc(0,0,hub,0,tau);ctx.clip();
      ctx.rotate(roll);
      for(const opacity of [1,.28,.18]){
        ctx.globalAlpha=opacity;
        ctx.drawImage(image,wx-hub,cy-hub,2*hub,2*hub,-hub,-hub,2*hub,2*hub);
        ctx.rotate(.095);
      }
      // Original hub emblems: a crescent on the sedans and twin peaks on the SUV.
      ctx.globalAlpha=1;
      ctx.fillStyle='#21313c';ctx.beginPath();ctx.arc(0,0,hub*.145,0,tau);ctx.fill();
      ctx.fillStyle='#e7d4a9';ctx.beginPath();
      if(kind==='suv'||kind==='truck'){
        ctx.moveTo(-8,4);ctx.lineTo(-3,-6);ctx.lineTo(0,-1);
        ctx.lineTo(3,-6);ctx.lineTo(8,4);ctx.closePath();
      }else{
        ctx.arc(0,0,hub*.108,.9,5.4);ctx.quadraticCurveTo(-hub*.08,0,hub*.066,hub*.083);
      }
      ctx.fill();ctx.restore();
    }
    if(climate)weather()?.motors(ctx,car,model,orientation,climate);
    shine(ctx,hx,hy,119,57,'#fff2bb',intensity);
    shine(ctx,tx,ty,106,65,'#ff3442',intensity*.94);
    if(model.sign)shine(ctx,...model.sign,104,57,'#ffbe54',intensity*.69);
    ctx.restore();
  }

  function parked(ctx,kind,x,foot,s,light){
    if(!ready(garage[fleet[kind].sheet]))return;
    const scale=metres*s*dimensions[kind].height/(fleet[kind].base-dimensions[kind].edges[2]);
    automobile(ctx,{x,dir:1,kind,distance:0,parked:true},foot,scale,light);
  }

  function carsOnRoad(ctx,t,world,h,camera,view){
    const light=window.KoreaDreamsAtmosphere?.evening(t)||{};
    for(const car of vehicles(t,world)){
      const model=fleet[car.kind];
      if(!ready(garage[model.sheet])||car.x<camera-620||car.x>camera+view+620)continue;
      const {foot,scale}=placement(car.kind,car.dir);
      window.HongdaeDistrict?.roadLight(car.x,car.dir,dimensions[car.kind].length*metres*.5);
      enqueue(foot,()=>automobile(ctx,car,foot,scale,light));
    }
  }

  // ~117 units per metre. Alternate one crossing and a quiet stretch.
  function traffic(time,world){
    if(motion.matches)return null;
    return rouleurs(time,world)[0]??null;
  }
  const rouleurs=(time,world)=>motion.matches?[]:cyclistes(weather()?.trafficTime(time)??time,world);
  // Le scooter à droite de la ligne, le vélo derrière le bus : parfois les deux, chacun dans sa voie.
  function cyclistes(time,world){
    return [deuxRoues(time,world,true),circulation(time,world).find(car=>car.velo)].filter(Boolean);
  }
  // Chacun passe toutes les 96 secondes. Retardé, il reste dans la rue jusqu'à ce qu'il en sorte vraiment.
  function deuxRoues(time,world,motor){
    if(window.HongdaeDistrict&&world>window.HongdaeDistrict.crossing+640){
      const lap=Math.floor((time-(motor?0:48))/96);if(lap<0)return null;
      const rider=window.HongdaeDistrict.travel(time,lap*96+(motor?2:50),motor?1:-1,motor?423:399,world,240,motor?105:65);
      return rider.distance<0||motor&&rider.distance>world+480?null:{motor,...rider,speed:rider.speed*(weather()?.trafficRate()??1)};
    }
    if(Math.floor(time/48)%2===(motor?1:0))return null;
    const distance=(time%48-(motor?4:7))*(motor?368:302);
    if(distance<0||distance>world+480)return null;
    return {motor,x:motor?distance-240:world+240-distance,distance};
  }
  function road(ctx,t,world,h,camera,view){
    carsOnRoad(ctx,t,world,h,camera,view);
    if(ready(riders))for(const rider of rouleurs(t,world))
      if(rider.x>=camera-175&&rider.x<=camera+view+175)deuxRouesSurRoute(ctx,rider,t);
  }
  function deuxRouesSurRoute(ctx,rider,t){
    const {x,motor,distance}=rider,row=laneOf(motor?1:-1),foot=row.center;
    enqueue(foot,()=>{
      const height=metres*row.scale*(motor ? 1.60 : 1.86),w=height*(motor?1.026:.618);
      const box=motor?[126,14,804,784]:[1250,16,490,790];
      if(climate)weather()?.groundShadow(ctx,motor?'scooter':'bike',riders,box,x,foot,w,height,.5,climate,motor?1:-1);
      ctx.save();ctx.translate(x,foot);ctx.scale(motor?1:-1,1);
      ctx.fillStyle='#10212a69';ctx.beginPath();ctx.ellipse(0,0,w*.51,6,0,0,tau);ctx.fill();
      if(motor){
        const beam=ctx.createLinearGradient(w*.32,0,w*1.42,0);
        beam.addColorStop(0,'#ffecab57');beam.addColorStop(1,'#ffdfa000');
        // En plein jour le faisceau se devine à peine sur la chaussée.
        ctx.save();ctx.globalAlpha*=climate?Math.min(1,.14+.86*climate.night+.4*climate.gold+.3*climate.over):1;
        ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(w*.25,-height*.6);
        ctx.lineTo(w*1.42,-20);ctx.lineTo(w*1.42,9);ctx.lineTo(w*.45,-3);ctx.fill();ctx.restore();
      }
      if(climate?.damp>.02){
        ctx.save();ctx.scale(1,-.38);ctx.globalAlpha*=climate.damp*.25;
        ctx.drawImage(riders,...box,-w/2,-height,w,height);ctx.restore();
      }
      const bounce=(.75*Math.sin(t*12)+.32*Math.sin(t*23))*Math.min(1,(rider.speed??390)/390);
      const paint=c=>c.drawImage(riders,...box,-w/2,-height+bounce,w,height);
      if(weather()?.litPose)weather().litPose(ctx,0,0,w,height+3,paint,x,true,0);
      else paint(ctx);
      ctx.lineWidth=1.6;ctx.strokeStyle='#c9d8d978';
      for(const wheel of motor?[-.32,.36]:[-.396,.40]){
        const r=height*(motor ? .131:.052);
        ctx.beginPath();ctx.arc(wheel*w,-r,r*.68,distance/r,distance/r+1.5);ctx.stroke();
      }
      ctx.restore();
    });
  }

  // Ceux qui longent les vitrines passent devant les gens qui attendent debout : la terrasse, les trois amis, l'arrêt de bus,
  // le guitariste, le public de la petite scène et la file du club.
  function contourne(raw,lane){
    const S=window.KoreaPetiteScene,e=S?.maintenant(),pres=(x,rayon)=>ease((rayon-Math.abs(raw-x))/190),club=3.184*3240;
    const g=Math.max(pres(445,470),pres(window.HongdaeBus?.stops.street.x??4880,450),ease((raw-club+290)/190)*ease((club+790-raw)/190),
      S&&S.placeAmis()!==null?pres(S.placeAmis(),390):0,S&&S.guitare()===S.COIN?pres(S.COIN,290):0,e?.public.length?pres(S.SCENE,590):0);
    return lane+g*(Math.max(lane,917)-lane);
  }
  // Pause for the display, then keep walking. Both endpoints are off screen.
  function photoCustomer(ctx,time,world,camera,view,h){
    const rampe=.9,arret=55.8*112;
    const t=loop(time+53,(world+400)/112+6+rampe);
    const wait=t-55.8-rampe/2;
    const distance=window.KoreaDemarche?.escale(t,112,arret,6,rampe)??(wait<0?Math.min(112*t,arret):arret+112*Math.max(0,wait-6-rampe/2));
    const customer=window.KoreaCourier?.pass('photo',distance-200,contourne(distance-200,880),112);
    const x=customer?.x??distance-200,foot=customer?.y??contourne(distance-200,880),height=adultAt(h,foot)*.98;
    if(x<camera-100||x>camera+view+100)return;
    enqueue(foot,()=>{
      const attend=wait>=0&&wait<6;
      marcheur(ctx,'cliente-photo','sage',x,foot,height,1,shelter(1),{bouge:!attend,lean:attend?.018*Math.sin(Math.PI*wait/6)**2:0});
    });
  }
  const footTraffic=[
    ['olive',123],['lilac',106],['coal',135,6417,8],
    ['rose',120],['denim',112],['sage',101,2016,6],
    ['tan',141],['coat',117]
  ];
  // Integrate a half-second brake and restart into the same clock as
  // the gait. The wrap stays off screen even after many completed laps.
  function itinerary(i,patrol,t){
    const [key,speed,stop,pause=0]=footTraffic[i];
    const dir=i%2?-1:1;
    const ramp=.74;
    const lap=patrol/speed;
    const now=t+i*lap/footTraffic.length;
    const period=lap+(pause?pause+ramp:0);
    let elapsed=loop(now,period*3);
    const durations=pause?[pause-2,pause+2,pause]:[0,0,0];
    let dwell=0;
    for(const duration of durations){
      dwell=duration;
      const length=lap+(duration?duration+ramp:0);
      if(elapsed<length)break;
      elapsed-=length;
    }
    const extra=pause?dwell+ramp:0;
    let distance=speed*elapsed,weight=1;
    if(pause){
      const target=dir===1?stop+200:patrol-200-stop;
      const delta=elapsed-target/speed-ramp/2;
      if(delta>=-ramp && delta<=dwell+ramp){
        const edge=delta<0?delta:Math.max(0,delta-dwell);
        distance=target+speed*edge*Math.abs(edge)/(2*ramp);
        weight=Math.abs(edge)/ramp;
      }else if(delta>dwell+ramp)distance-=speed*extra;
    }
    return {key,dir,speed,distance,weight,x:(dir===1?distance:patrol-distance)-200};
  }

  // Une tenue du soir par personne. Elles se préparent une par une dès la fin du jour, avant d'être vues.
  function tenue(key,look){
    const id=['soir',key,look.dye,look.hair,look.skin].join('/');
    if(!pedestrianLooks.has(id)){
      if(!ready(sheets[key]))return null;
      pedestrianLooks.set(id,outfit(key,look,true));
    }
    return pedestrianLooks.get(id);
  }
  function prepareTenues(){
    const S=window.KoreaPetiteScene;
    if(!S||shot%12||!climate||climate.day+climate.morning>.6)return;
    const q=[...S.soir,...S.promeneurs].find(p=>ready(sheets[p.cle])&&!pedestrianLooks.has(['soir',p.cle,p.tenue.dye,p.tenue.hair,p.tenue.skin].join('/')));
    if(q)tenue(q.cle,q.tenue);
  }
  function pedestrians(ctx,time,world,h,camera,view,playerFoot,front){
    if(!front){
      cherryVisitors(ctx,h*3*.704,h,time,camera,view);
      const patrol=world+400,t=clock(time);
      photoCustomer(ctx,t,world,camera,view,h);
      const walkingTime=weather()?.walkTime(t)??t;
      const paths=footTraffic.map((_,i)=>itinerary(i,patrol,walkingTime));
      // Le soir, d'autres promeneurs s'arrêtent entre le club et le métro.
      prepareTenues();
      const S=window.KoreaPetiteScene,escale=window.KoreaDemarche?.escale,scene=S?.maintenant();
      if(S&&escale&&!motion.matches)S.promeneurs.forEach((_,i)=>{
        const p=S.promenade(i,walkingTime,world,escale,scene.fete);
        // Chacun garde son numéro, même quand un autre est hors de l'écran : sa marche et sa bulle le suivent.
        paths.push(p.x>camera-310&&p.x<camera+view+310&&present('promeneur'+i,!!climate&&S.sort(climate))?p:null);
      });
      const stopX=window.HongdaeBus?.stops.street.x??4880;
      for(let i=0;i<paths.length;i++){
        if(!paths[i])continue;
        const {key,dir,speed,distance,weight,x:raw,tenue:look}=paths[i];
        if(raw<camera-310||raw>camera+view+310)continue;
        // Un téléphone qui peine montre un passant sur deux. Cela se décide hors de l'écran : personne ne disparaît.
        if(!present('passant'+i,!(window.KoreaCalques?.leger>1&&i%2)))continue;
        // Reserve the four club outfits for the queue when passing it.
        const club=3.184*h*3;
        const bypass=ease((raw-club+270)/250)*ease((club+755-raw)/248);
        const duplicate=guests.includes(key);
        const spot=weather()?.pool(raw),avoid=spot?ease(1-Math.abs(raw-spot.x)/206)*(climate?.damp||0):0;
        const lane=h*(dir===1 ? .83:.865)+Math.sin(i*17.73)*3.1-avoid*(dir===1?11:22)-(1-weight)*26;
        const shelterGap=ease(1-Math.abs(raw-stopX)/314);
        const cafeGap=ease(1-Math.abs(raw-445)/461);
        // On contourne le public par devant.
        const publicGap=scene?.public.length>2?ease((560-Math.abs(raw-S.SCENE))/190):0;
        const clearance=Math.max(bypass,shelterGap,cafeGap,publicGap);
        const laneSafe=lane+clearance*(Math.max(lane,914+16*(i%2))-lane);
        // Preserve the protected queue lane while passing a slower neighbour.
        let sidestep=0;
        for(let j=0;j<paths.length;j++){
          const other=paths[j];
          if(!other||i===j||dir!==other.dir)continue;
          sidestep+=(i<j?-1:1)*ease(1-Math.abs(raw-other.x)/184);
        }
        const laneFree=laneSafe+Math.tanh(sidestep)*14*(1-clearance*.5);
        const p=window.KoreaCourier?.pass(i,raw,window.KoreaTrottinette?.ecarte('street',raw,laneFree)??laneFree,dir*speed*weight);
        const x=p?.x??raw,foot=Math.max(p?.y??laneFree,886+bypass*26-(1-bypass)*150),height=adultAt(h,foot)*(1+(i%3-1)*.02);
        enqueue(foot,()=>{
          const light=shelter(i);
          let clothing=light;
          if(look)clothing={...manche(light,look),portrait:tenue(key,look)};
          else if((key===playerLook||duplicate) && ready(sheets[key])){
            const cacheKey=key+duplicate,habit=duplicate?DOUBLE:{dye:3,hair:1,skin:0};
            clothing={...manche(light,habit),portrait:veste(cacheKey,key,habit)};
          }
          // Two of them stop: one listens to the music, the other looks at a window.
          const listening=i>=footTraffic.length||key==='coal'&&S?.guitare()===S?.COIN,lean=weight>.2?0:(1-weight*5)*(listening?.029+.017*Math.sin(t*5.34):-.031+.009*Math.sin(t*1.3));
          marcheur(ctx,'rue'+i,key,x,foot,height,dir,clothing,{bouge:weight>.035,lean});
        });
      }
      road(ctx,t,world,h,camera,view);
      actors.sort((a,b)=>a.foot-b.foot);
    }
    for(const actor of actors)if((actor.foot>playerFoot)===front)actor.draw();
  }

  // A distinct coat for the passenger, retained on both sides of the
  // curb door even when another walker uses the same base sheet.
  function commuterLook(key){
    return veste('01-'+key,key,DOUBLE);
  }
  // Une veste reteinte, faite une seule fois. Un passant marche toujours avec la première pose ; sans animation, il lui faut les autres.
  const DOUBLE={dye:4,hair:1,skin:0};
  function veste(id,key,habit){if(!pedestrianLooks.has(id))pedestrianLooks.set(id,outfit(key,habit,!motion.matches,true));return pedestrianLooks.get(id);}
  // Ce qui demande un long calcul la première fois : deballe.js le fait faire pendant le chargement.
  const echauffe=()=>[...['rose','coal','pal'].map(k=>[k,()=>texture(k)]),...guests.map(k=>[k,()=>veste(k+true,k,DOUBLE)]),...['tan','sage','coat'].map(k=>[k,()=>commuterLook(k)])].map(([k,fait])=>({pret:()=>!sheets[k]||ready(sheets[k]),fait:()=>sheets[k]&&fait()}));
  const furnishings={plant:load('prop-3'),table:terrace};
  // Le dessin d'un passant de profil, bras le long du corps : tetes.js y découpe son visage.
  // Une tenue du soir n'a que la première pose : le visage vient alors de celle-ci.
  const dessin=(key,image)=>{const poses=atlas[key],debout=poses?.[2];return poses&&ready(sheets[key])?{source:image||texture(key),boite:debout&&!(image&&image.width<debout[0]+debout[2])?debout:poses[0]}:null;};
  window.KoreaStreetLife={ people, dessin, furnishings, props:[stylist,furnishings.plant,...(hana?.angles?[hana.angles]:[]),riders,...Object.values(garage),...Object.values(sheets).filter(sheet=>!people.includes(sheet)&&sheet!==window.KoreaNoctambules?.feuille),terrace,photographer],
    balcon, vitrine, photoRoute, admission, traffic, rouleurs, vehicles, figure, roadLayout, dimensions, placement,
    beginFrame, present, enqueue, parked, walk, marcheur, abri:shelter, manche, contourne, souple, vire, stand, groove, repete, automobile, riders,
    drawPerson, drawShopLife, drawNightclub, pedestrians, commuterLook, tenue, echauffe,
    adultHeight, extraStreet:() => extension+(window.HongdaeDistrict?.extra||0) };
})();
