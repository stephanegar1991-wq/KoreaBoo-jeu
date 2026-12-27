// The actors share the pavement depth queue with the player and existing shops.
(() => {
  'use strict';
  // Side-view gait pivots follow the base of the neck, independent of stride width.
  const atlas={
    storyteller:[[65,17,228,694,118],[393,15,289,696,122],[720,16,354,694,129],[1082,14,356,696,131],[1477,16,319,694,99],[1827,49,326,660,94]],
    friend:[[147,7,237,709,105],[477,16,237,700,105],[793,37,274,679,121],[1135,13,258,703,116],[1475,10,230,706,108],[1766,50,291,666,144]],
    pal:[[125,12,227,704,103],[470,17,238,699,120],[777,57,255,660,149],[1076,19,326,697,192],[1463,12,241,705,114],[1769,108,288,608,174]],
    benchdate:[[72,11,389,499,194],[584,5,383,505,191],[1083,8,383,502,191],[76,518,387,504,193],[579,516,387,506,193],[1086,514,386,508,193]],
    busker:[[32,17,333,697,134],[397,22,328,692,130],[743,13,336,701,139],[1108,16,335,698,136],[1464,5,339,709,140],[1825,24,336,690,142]],
    cat:[[44,5,427,302,213],[600,4,413,303,206],[1159,5,396,300,198],[1708,1,393,306,196],[86,386,376,301,188],[685,362,247,336,123],[1213,386,263,312,131],[1731,524,311,174,155]],
    move_coat:[[96,2,200,281,102.57],[427,2,124,282,74.54],[732,2,98,282,53.54],[1012,2,103,282,46.54],[1285,3,109,281,59.57],[1538,3,164,280,83.6],[110,301,180,279,90.63],[443,299,106,282,60.54],[741,300,87,281,44.57],[1022,300,94,280,41.6],[1273,302,161,277,71.69],[1537,300,199,277,92.69],[57,597,239,272,131.81],[383,599,164,281,92.81],[669,598,169,282,90.7],[951,599,181,264,101.7],[1247,601,190,280,92.92],[1535,600,160,279,91.03]],
    move_tan:[[93,4,204,274,98.59],[418,3,138,274,73.59],[722,2,109,275,46.55],[997,2,104,275,40.55],[1263,1,106,275,43.55],[1507,7,173,271,71.7],[98,303,203,277,95.47],[436,303,120,276,56.51],[723,303,104,276,41.51],[997,302,104,276,40.51],[1254,303,114,275,51.55],[1506,304,187,275,77.55],[51,613,252,269,126.26],[399,607,156,278,66.97],[654,608,176,277,87.11],[899,605,209,253,122.57],[1207,608,217,275,88.4],[1524,609,147,276,61.26]],
    move_coal:[[108,4,202,274,93.15],[417,2,137,272,75.2],[722,2,88,271,52.23],[1004,2,85,271,47.23],[1286,2,90,271,46.23],[1536,3,181,271,76.22],[111,302,193,277,89.08],[422,301,114,274,70.15],[731,298,84,273,41.18],[1010,298,83,272,40.2],[1278,297,94,274,51.15],[1534,300,184,277,82.08],[56,603,268,272,143.46],[362,602,190,276,113.91],[668,601,172,274,94.19],[932,599,193,271,116.6],[1198,602,252,267,136.15],[1490,604,254,272,129.46]],
    move_sage:[[89,2,197,288,93.92],[423,2,107,288,59.92],[717,2,105,288,58.92],[1004,2,90,288,50.92],[1272,2,117,288,58.92],[1540,2,180,288,75.92],[89,299,201,286,98.99],[411,299,130,286,71.99],[718,299,103,286,50.99],[1004,299,94,286,46.99],[1285,300,93,285,47.03],[1525,299,200,286,102.99],[45,595,262,282,130.44],[388,596,159,288,86.73],[684,597,143,287,74.85],[955,598,156,285,84.09],[1248,598,149,289,77.61],[1519,599,209,284,103.2]],
    maple:[[3,4,1248,1250,624]],
    details:[[70,35,457,415,228],[668,16,251,434,125],[1085,23,388,408,194],[0,595,603,379,300],[608,484,316,522,158],[932,537,602,433,301]],
    // Keep the shared umbrella grip 28 source pixels ahead of the walk pivot.
    raincouple:[[111,3,281,483,140],[625,3,278,481,138],[1147,3,268,483,128],[96,516,322,482,155],[630,516,273,481,133],[1160,516,254,481,115]]
  };
  // The atlas builder reads the same frame rectangles as the game.
  if(typeof window==='undefined'&&typeof module!=='undefined'){module.exports=atlas;return;}
  const sheets=Object.fromEntries(Object.keys(atlas).map(key=>[key,
    Object.assign(new Image(),{src:(['cat','maple','details'].includes(key)?'assets/':'assets/visages/')+'social/'+key+'.webp'})]));
  const {sin,PI}=Math, unit=x=>Math.min(1,Math.max(0,x));
  const ease=x=>unit(x)**2*(3-2*unit(x));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const pose=(t,cues)=>cues.find(([end])=>t<end)?.[1]??0;
  const maxH=Object.fromEntries(Object.entries(atlas).map(([k,frames])=>[k,Math.max(...frames.map(r=>r[3]))]));
  const storyPeriod=34;
  function story(time){
    const t=time%storyPeriod,second=t>=15;
    return {beat:second?(t-15)*.85:t,second,lap:2*Math.floor(time/storyPeriod)+Number(second)};
  }
  let shadowMaple;
  function gardens(ctx,t,camera,view,crown,shade,eye,front,light){
    const img=sheets.maple;
    if(!img.naturalWidth)return;
    const center=camera+view/2;
    for(const [world,s,height] of [[1510,.81,714],[3120,.80,683],[4613,.81,805],[6495,.84,695],
        [7820,.87,817],[10060,.79,798],[11270,.85,741]]){
      const x=center+s*(world-center),y=eye+(front-eye)*s,size=height*s;
      if(x+size/2<camera||x-size/2>camera+view)continue;
      shade(ctx,x,y,135,18,.48);
      ctx.save();ctx.translate(x,y);ctx.scale(world%2?-1:1,1);
      crown(ctx,img,atlas.maple[0],-size*.5,-size,size,size,t,world);
      // Cool the sunlit leaves without tinting the windows behind the tree.
      const cool=Math.min(1,.17+.67*light.night+.29*light.wet);
      if(!shadowMaple){
        shadowMaple=document.createElement('canvas');
        shadowMaple.width=img.naturalWidth;shadowMaple.height=img.naturalHeight;
        const pen=shadowMaple.getContext('2d');
        pen.filter='brightness(.53) saturate(.62) hue-rotate(27deg)';
        pen.drawImage(img,0,0);
      }
      ctx.globalAlpha=cool;
      crown(ctx,shadowMaple,atlas.maple[0],-size*.5,-size,size,size,t,world);
      ctx.restore();
    }
  }
  // Le guitariste, sur son coin de trottoir ou sur la petite scène : les mêmes gestes, le même son.
  function guitariste(ctx,t,x,y,taille,light=null,ombre=true){
    const j=window.KoreaPetiteScene.jeu(t),h=taille*atlas.busker[j.image][3]/maxH.busker;
    window.KoreaStreetLife.figure(ctx,'busker',j.image,x,y,h+j.leve,1,j.penche,0,light,ombre);
  }
  function draw(ctx,time,camera,view,light,shade){
    const {enqueue,figure}=window.KoreaStreetLife,S=window.KoreaPetiteScene;
    const t=motion.matches?3:time;
    const visible=(x,r=160)=>x+r>camera&&x-r<camera+view;
    function act(key,f,x,y,size,tilt=0,dir=1,dy=0,light=null){
      if(!visible(x))return;
      const h=size*atlas[key][f][3]/maxH[key];
      enqueue(y,()=>figure(ctx,key,f,x,y,h+dy,dir,tilt,0,light));
    }
    // A remark, a glance at the phone and three staggered reactions.
    // Friends move closer together under the lip of the canopy as rain sets in.
    // Le soir, ils se retrouvent devant le Moon After Dark.
    const loin=S.maintenant().amis==='moon'?S.MOON-S.CAFE:0;
    const shelter=loin?0:ease((light.wet-.07)/.59);
    if(visible(1410+loin,245)){
      const {beat:b,second}=story(t);
      const laugh=(offset)=>ease((b-4.1-offset)*3)*ease((7.7+offset-b)*1.3);
      const bounce=(i)=>laugh(i)*sin((b-i)*23)*2.1;
      const man=pose(b,[[1.25,0],[2.25,1],[2.65,2],[4.86,3],[5.64,4],[6.36,5],[7.25,4],[8.18,3],[8.49,2],[11,1],[12.3,0],[13.2,1]]);
      const woman=pose(b,[[1.7,0],[2.7,1],[4.2,2],[4.75,3],[5.51,4],[6.38,5],[7.15,4],[8.07,3],[8.85,2],[10.45,1],[11.28,0],[12.62,second?3:1]]);
      const pal=pose(b,[[1.08,1],[2.1,0],[3.3,1],[4.64,2],[5.16,3],[5.8,4],[6.74,5],[7.45,4],[8.3,2],[9.65,3],[11.7,0],[13.36,1]]);
      act('storyteller',man,1320+loin+35*shelter,879-26*shelter,204,.011*sin(t*2.7)+.014*bounce(.54),1,bounce(.54)+sin(t*2));
      act('friend',woman,1429+loin+12*shelter,863-15*shelter,188,.009*sin(t*2.2)+.012*bounce(0),1,bounce(0)+sin(t*2.5));
      act('pal',pal,1514+loin-5*shelter,881-26*shelter,201,.013*sin(t*2.3)+.011*bounce(.3),1,bounce(.3)+sin(t*2.3));
      if(man===2||man===3){
        const x=1383+loin+35*shelter,y=716-26*shelter;
        const glow=ctx.createRadialGradient(x,y,1,x,y,62);
        glow.addColorStop(0,'#c7ffff42');glow.addColorStop(1,'#d3eeff00');
        ctx.fillStyle=glow;ctx.fillRect(x-63,y-63,126,126);
      }
    }
    if(visible(4873)){
      const b=t%24;
      const f=pose(b,[[2.6,0],[4.65,1],[6.91,2],[9.27,3],[10.15,0],[13.44,4],[18.79,5],[21,4]]);
      const chuckle=ease((b-7)*4)*ease((9.5-b)*2);
      act('benchdate',f,4873,870,152,.006*sin(t*1.8),1,.8*sin(t*2.21)+chuckle*1.9*sin(t*19));
    }
    if(S.maintenant().musicien==='rue'&&visible(S.COIN))enqueue(886,()=>guitariste(ctx,t,S.COIN,886,198));
    // Walk, pause, wash a paw, curl up and head back.
    const lap=t%46,dir=lap<23?1:-1,u=lap%23;
    const step=u<6?u:u<7?6+(u-6)*(1-(u-6)*.5):6.5;
    const catX=7950+dir*(step-3.25)*91;
    const catPose=u<7?Math.floor(step*7.7)%5:u<8?5:u<13?(sin(u*5)>.15?5:6):u<21?7:5;
    window.HongdaeAudio?.animal?.('chat',catX);
    act('cat',catPose,catX,893,57,.019*sin(t*3),dir,sin(t*3)*.65);
    {
      const raw=(t*113+9770)%(11600+3240*(window.HongdaeDistrict?.extra||0))-280;
      const pair=window.KoreaCourier?.pass('rain',raw,924,113,92);
      const x=pair?.x??raw,y=pair?.y??924,h=263*(1+.001*(y-924));
      if(visible(x)&&window.KoreaStreetLife.present('raincouple',light.wet>.02))enqueue(y,()=>{
        const rig=window.HongdaeWalkers;
        if(rig&&sheets.raincouple.naturalWidth){
          const portrait=rig.pose(sheets.raincouple,atlas.raincouple[0],'couple',2*PI*t*113/(263*.82*.76));
          figure(ctx,'raincouple',0,x,y,h,1,0,0,{portrait,poseBox:rig.box});
        }else figure(ctx,'raincouple',Math.floor(t*4.3)%6,x,y,h,1,.005*sin(t*4.6),2*sin(t*4.5)**2);
      });
    }
    // Mount fittings against masonry. Ground objects use the depth queue.
    for(const [id,x,y,h] of [[0,3109,565,53],[0,4608,453,59],[1,4071,432,112],[2,2575,439,102],[3,2081,867,112],[4,5942,870,145],[5,7863,859,99],[5,9450,865,85]]){
      if(!visible(x))continue;
      const paint=()=>figure(ctx,'details',id,x,y,h,1,0,0,null,y>800);
      if(y>800){shade(ctx,x,y,h*.93,11,.5);enqueue(y,paint);}
      else paint();
    }
    for(const x of [1510,2370,4620,6500,7850,8200,9440]){
      if(!visible(x,410))continue;
      for(let j=0;j<20;j++){
        const dx=sin(j*134)*291+sin(t*.72+j)*9;
        shade(ctx,x+dx,858+sin(j*65)*46,56+25*sin(j),12+sin(j*75)*5,.10*(1-light.night));
      }
    }
  }
  window.HongdaeBlock={atlas,sheets,draw,gardens,story,guitariste};
})();
