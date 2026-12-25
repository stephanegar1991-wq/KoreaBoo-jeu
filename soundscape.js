(() => {
  'use strict';
  // All tracks are served locally. No account or network calls during play.
  const names=['stroll','step','wood','shoe','street','crowd','tires','hum','idle','metro','laugh','rain','guitar','giggle'];
  const files={}, buses={}, levels={music:.47,effects:.57};
  let ctx,master,enabled=false,loading,lastBeat=-1,lastTrain=-1;
  let lastJoke=-1,lastGiggle=-1,lastNote=-1;
  const loops={};
  try{
    const saved=JSON.parse(localStorage.getItem('hongdae-mix')||'{}');
    for(const key of Object.keys(levels))if(saved[key]>=0&&saved[key]<=1)levels[key]=+saved[key];
  }catch{}
  function gain(out,volume){
    const node=ctx.createGain();node.gain.value=volume;node.connect(out);return node;
  }
  function volume(name,v){
    levels[name]=v;
    if(ctx)buses[name].gain.setTargetAtTime(v,ctx.currentTime,.045);
    try{localStorage.setItem('hongdae-mix',JSON.stringify(levels));}catch{}
  }
  function sound(key,vol,rate=1,offset=0,length,pan=0){
    const buffer=files[key];
    if(!buffer||!enabled)return;
    const source=ctx.createBufferSource(),node=gain(buses.effects,0),now=ctx.currentTime;
    source.buffer=buffer;source.playbackRate.value=rate;
    const dur=Math.min(length||buffer.duration,buffer.duration-offset)/rate;
    if(dur<=0)return;
    const pos=ctx.createStereoPanner();pos.pan.value=pan;
    source.connect(pos).connect(node);
    node.gain.linearRampToValueAtTime(vol,now+.012);
    node.gain.setTargetAtTime(0,now+dur*.56,dur*.1);
    source.start(now,offset,dur*rate);
  }
  function mixLoop(key,bus,level,rate,id=key){
    const buffer=files[key];
    const pos=ctx.createStereoPanner(),node=gain(bus,level);
    pos.connect(node);
    loops[id]={node,pos,next:ctx.currentTime,rate,buffer};
  }
  function adjust(key,v,pan=0,rate){
    const layer=loops[key];if(!layer)return;
    const now=ctx.currentTime;
    if(layer.volume!==v){layer.node.gain.setTargetAtTime(v,now,key==='stroll'?.24:.14);layer.volume=v}
    if(layer.pan!==pan){layer.pos.pan.setTargetAtTime(pan,now,.11);layer.pan=pan}
    if((v<.0001&&key!=='stroll')||now+.13<layer.next)return;
    const src=ctx.createBufferSource(),env=gain(layer.pos,0);
    const speed=rate||layer.rate,span=layer.buffer.duration/speed;
    const start=Math.max(now,layer.next),fade=Math.min(span*.26,key==='stroll'?.85:.45);
    src.buffer=layer.buffer;src.playbackRate.value=speed;
    env.gain.setValueAtTime(0,start);
    env.gain.linearRampToValueAtTime(1,start+fade);
    env.gain.setValueAtTime(1,start+span-fade);
    env.gain.linearRampToValueAtTime(0,start+span);
    src.connect(env);src.start(start);
    layer.next=start+span-fade;
  }
  // Reuse the local rain recording as separate filtered surfaces. The
  // overhead layer grows near shop awnings, the broad wash follows the road.
  // A continuous, decorrelated rain bed and individual impacts. Render once,
  // not in the frame loop. The short original sample supplies the close spray.
  function makeRain(){
    const rate=24000,n=rate*8,buf=ctx.createBuffer(2,n,rate);
    for(let side=0;side<2;side++){
      const data=buf.getChannelData(side);
      let wash=0,base=0;
      for(let i=0;i<n;i++){
        const white=Math.random()-.5;
        wash+=.34*(white-wash);base+=.065*(wash-base);
        data[i]=.53*wash+.59*base+.042*white;
      }
      for(let j=0;j<1840;j++){
        const start=Math.floor(Math.random()*n),len=140+Math.random()*1240;
        const freq=(450+Math.random()*4000)*Math.PI*2/rate;
        const gain=.025+.31*Math.random()**4;
        for(let i=0;i<len;i++){
          const a=i/len;
          data[(start+i)%n]+=gain*Math.min(1,i/14)*(1-a)**4*
            (Math.random()-.5+.47*Math.sin(i*freq*(1-.18*a)));
        }
      }
    }
    files.shower=buf;
    mixLoop('shower',buses.effects,0,1);
    const glass=ctx.createBiquadFilter();glass.type='lowpass';glass.frequency.value=980;
    glass.Q.value=.34;glass.connect(buses.effects);mixLoop('shower',glass,0,.92,'indoors');
  }
  // Short, shaped transients for actual interactions. All pass through the
  // effects slider. Never schedule an object sound just for passing it.
  function partial(hz,to,level,duration,delay=0,pan=0,destination=buses.effects){
    const at=ctx.currentTime+delay,osc=ctx.createOscillator(),pos=ctx.createStereoPanner();
    const env=gain(pos,0);pos.pan.value=pan;pos.connect(destination);
    osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(to,at+duration*.68);
    env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(level,at+.005);
    env.gain.exponentialRampToValueAtTime(.00001,at+duration);
    osc.connect(env);osc.start(at);osc.stop(at+duration+.01);
  }
  function rustle(level,seconds,frequency,delay=0){
    const now=ctx.currentTime+delay,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    source.buffer=files.shower;filter.type='bandpass';filter.frequency.value=frequency;
    filter.Q.value=.68;const env=gain(buses.effects,0);
    env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(level,now+seconds*.17);
    env.gain.exponentialRampToValueAtTime(.0001,now+seconds);
    source.connect(filter).connect(env);source.start(now,Math.random()*6,seconds);
  }
  // Une note douce sur le canal musical : chant du karaoké et gestes de danse.
  function note(hz,level=.05,seconds=.4){
    if(!enabled||ctx.state!=='running')return;
    partial(hz,hz,level,seconds,0,0,buses.music);partial(hz*2,hz*2,level*.28,seconds*.8,0,0,buses.music);
  }
  let lastAction=-1;
  function objectSound(room,type){
    if(!enabled||ctx.state!=='running'||ctx.currentTime-lastAction<.32)return;
    lastAction=ctx.currentTime;
    if(type==='mirror'||type==='frames'||type==='sofa')return;
    if(type==='photobooth'){
      for(const d of [0,.088]){rustle(.97,.068,2400,d);partial(650,149,.053,.092,d)}
    }else if(type==='coffee'){
      rustle(.76,.97,3700);partial(135,99,.025,.79);
    }else if(type==='fridge'){
      rustle(.67,.33,815);partial(157,74,.066,.24);
    }else if(type==='karaoke'||type==='screen'||type==='speaker'){
      partial(587,587,.033,.24);partial(880,880,.024,.31,.095);
    }else if(type==='menu'||room==='stationery'||room==='flowers'||room==='fashion'||room==='market'&&type==='shelves'){
      const paper=room==='stationery'||type==='menu';
      rustle(.7,.32,paper?2900:1550);rustle(.43,.29,paper?3550:1950,.135);
    }else if(room==='market'&&type==='counter'){
      partial(1245,1245,.032,.24);
    }else if(room==='cafe'||room==='restaurant'){
      for(const [f,v] of [[1520,.038],[2359,.024],[3680,.009]])partial(f,f,v,.38);
      partial(318,151,.042,.087);
    }else if(room==='music'){
      // In this project the historical "music" id is the cosmetics counter.
      partial(820,520,.033,.071);rustle(.52,.105,2000,.053);
    }
  }
  let birdBus,birdPos,nextCall=0,heard=false;
  function sparrows(flock,x,t,active){
    if(!birdBus)return;
    const dx=flock?flock.x-x:0;
    const proximity=active&&flock?flock.level*Math.max(0,1-(dx/590)**2)**2:0;
    const now=ctx.currentTime;
    birdBus.gain.setTargetAtTime(proximity,now,.095);
    birdPos.pan.setTargetAtTime(Math.tanh(dx/240),now,.09);
    if(proximity<.015){heard=false;return}
    if(!heard){heard=true;nextCall=t+.11}
    if(t<nextCall||proximity<.13)return;
    nextCall=t+2.35+Math.random()*3.05;
    const base=2120+Math.random()*740;
    for(let i=0;i<(flock.flying?3:2);i++){
      const when=now+i*.178,f=base*(i===1?1.13:1),d=.105+.056*Math.random();
      const voice=ctx.createOscillator(),env=gain(birdBus,0);
      voice.frequency.setValueAtTime(f*.78,when);
      voice.frequency.exponentialRampToValueAtTime(f*1.17,when+d*.36);
      voice.frequency.exponentialRampToValueAtTime(f*.92,when+d*.74);
      voice.frequency.linearRampToValueAtTime(f*1.04,when+d);
      env.gain.setValueAtTime(0,when);env.gain.linearRampToValueAtTime(i?.039:.052,when+.016);
      env.gain.linearRampToValueAtTime(.023,when+d*.75);
      env.gain.exponentialRampToValueAtTime(.00001,when+d);
      voice.connect(env);voice.start(when);voice.stop(when+d+.005);
    }
  }
  function weatherBeds(){
    makeRain();
    birdPos=ctx.createStereoPanner();birdPos.connect(buses.effects);birdBus=gain(birdPos,0);
    for(const [id,rate,mode,hz] of [['leaves',1.31,'highpass',3300],['awning',.72,'bandpass',1190],['wind',.51,'lowpass',360]]){
      const filter=ctx.createBiquadFilter();filter.type=mode;filter.frequency.value=hz;
      filter.Q.value=id==='awning'?1.55:.64;filter.connect(buses.effects);
      mixLoop('rain',filter,0,rate,id);
    }
    const buffer=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
    const data=buffer.getChannelData(0);
    let r=0;
    for(let i=0;i<data.length;i++){
      const t=i/ctx.sampleRate;
      r=.985*r+.145*(Math.random()-.5);
      data[i]=r*(.69+.22*Math.sin(13*t)+.09*Math.sin(43*t))*Math.exp(-t*.55);
    }
    files.thunder=buffer;
  }
  let lastStorm=-1,lastBird=-1;
  function weatherSounds(l,x,time,street,calm,residential){
    const outside=street?calm:0;
    adjust('shower',outside*l.wet*(.39+.08*l.wind));
    adjust('indoors',street?0:calm*l.wet*.18);
    const awning=residential?Math.max(0,...[265,1117,1479,2951,3677,4668,5149,6056].map(u=>1-Math.abs(x-u*1.57)/342)):Math.max(...Object.values(window.KoreaSigns.byId).map(s=>{
      const center=(s.panel+s.rect[0]+s.rect[2]/2)*3240;
      return Math.max(0,1-Math.abs(center-x)/336);
    }),Math.max(0,1-Math.abs(x-10316)/325));
    const tree=(residential?[183,1412,6575,7936,9288]:[2359,4873,8175,13641]).reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b);
    const rustle=Math.max(0,1-Math.abs(x-tree)/720);
    adjust('leaves',outside*l.wet*rustle*2.7,Math.tanh((tree-x)/343));
    adjust('awning',outside*awning*l.wet*4.2,.24);
    adjust('wind',outside*(.19+l.wind*1.1+l.gust*.43),.51*Math.sin(time*.67));
    const storm=Math.floor(time/19);
    if(l.bolt&&storm!==lastStorm){
      lastStorm=storm;sound('thunder',calm*(street?.32:.067),.88,0,5,.32);
    }
    const bird=Math.floor(time/9);
    if(!residential&&l.morning>.5&&bird!==lastBird&&time%9<.87&&l.wet<.04&&street){
      lastBird=bird;
      const pan=ctx.createStereoPanner();pan.pan.value=Math.sin(bird)*.73;pan.connect(buses.effects);
      for(let j=0;j<3;j++){
        const at=ctx.currentTime+j*.19,chirp=ctx.createOscillator(),env=gain(pan,0);
        const hz=2030+Math.sin(j*23+bird)*260;
        chirp.frequency.setValueAtTime(hz,at);chirp.frequency.exponentialRampToValueAtTime(hz*1.35,at+.054);
        chirp.frequency.exponentialRampToValueAtTime(hz*.9,at+.145);
        env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(.016*calm*l.morning,at+.026);
        env.gain.exponentialRampToValueAtTime(.0001,at+.135);
        chirp.connect(env);chirp.start(at);chirp.stop(at+.15);
      }
    }
  }
  // Follow the listener on the pavement, not the camera (it stops at
  // each end). All sources pass through the existing effects volume.
  let lastChime=-1;
  function neighbourhood(x,t,l,active){
    const pan=u=>Math.tanh((u*1.57-x)/324);
    const near=(u,r)=>active?Math.exp(-.5*((u*1.57-x)/r)**2):0;
    adjust('fitness',near(1910,259)*.076*(1-l.late),pan(1910));
    adjust('tables',near(3737,237)*(.19+.19*l.gold)*(1-l.late*.94),pan(3737));
    const ac=x<3100?1479:x<5450?2330:4270;
    adjust('compressor',near(ac,204)*.049,pan(ac));
    const tree=near(2792,402)*(1-l.night)*(1-l.wet);
    adjust('cicadas',tree*(.021+.007*Math.sin(t*7.1)),pan(2792));
    if(!active)return;
    function note(hz,vol,seconds,delay,u,end=hz){
      const tone=ctx.createOscillator(),pos=ctx.createStereoPanner(),env=gain(pos,0);
      pos.connect(buses.effects);pos.pan.value=pan(u);
      const at=ctx.currentTime+delay;
      tone.frequency.setValueAtTime(hz,at);tone.frequency.exponentialRampToValueAtTime(end,at+seconds*.74);
      env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(vol,at+.013);
      env.gain.exponentialRampToValueAtTime(.00001,at+seconds);tone.connect(env);
      tone.start(at);tone.stop(at+seconds+.01);
    }
    const chime=Math.floor(t/9.3);
    if(near(4710,290)>.12&&chime!==lastChime&&t%9.3<.5){
      lastChime=chime;
      for(const [f,d] of [[1175,0],[1760,.11],[2349,.44]])note(f,near(4710,290)*(.014+.011*l.wind),1.69,d,4710);
    }
  }
  async function toggleAudio(){
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      ctx=new Audio();
      master=gain(ctx.destination,.8);
      const ceiling=ctx.createDynamicsCompressor();
      ceiling.threshold.value=-6;ceiling.knee.value=3;ceiling.ratio.value=12;
      ceiling.attack.value=.003;ceiling.release.value=.19;ceiling.connect(master);
      for(const key of Object.keys(levels))buses[key]=gain(ceiling,levels[key]);
    }
    if(enabled){await ctx.suspend();enabled=false;return false;}
    if(!loading){
      loading=Promise.allSettled(names.map(async key=>{
        if(files[key])return;
        const res=await fetch('assets/audio/'+key+'.mp3');
        if(!res.ok)throw Error(key);
        files[key]=await ctx.decodeAudioData(await res.arrayBuffer());
      })).then(results=>{
        const failure=results.find(result=>result.status==='rejected');
        if(failure){
          loading=null;
          throw failure.reason;
        }
        weatherBeds();
        for(const [track,id,rate,mode,hz] of [['stroll','fitness',1.09,'lowpass',375],
          ['crowd','tables',.91,'lowpass',1270],['idle','compressor',1.53,'lowpass',286],
          ['rain','cicadas',1.54,'bandpass',5560]]){
          const filter=ctx.createBiquadFilter();filter.type=mode;filter.frequency.value=hz;
          filter.Q.value=id==='cicadas'?12:.68;filter.connect(buses.effects);
          mixLoop(track,filter,0,rate,id);
        }
        mixLoop('stroll',buses.music,1,1);
        const fridge=ctx.createBiquadFilter();fridge.type='lowpass';fridge.frequency.value=280;
        fridge.connect(buses.effects);mixLoop('hum',fridge,0,.68,'fridge');
        for(const [key,rate] of [['rain',.78],['crowd',.94],['street',.78],['hum',1.33],['idle',1.6],['tires',.64]])
          mixLoop(key,buses.effects,0,rate);
        for(const lane of ['left','right']){
          mixLoop('idle',buses.effects,0,.84,lane+'Motor');
          mixLoop('tires',buses.effects,0,.96,lane+'Tyres');
        }
      });
    }
    await Promise.all([ctx.resume(),loading]);
    enabled=true;
    if(document.hidden)await ctx.suspend();
    return true;
  }
  document.addEventListener('visibilitychange',()=>{
    if(!enabled)return;
    if(document.hidden)ctx.suspend();else ctx.resume();
  });
  // Only decode the place being entered. Keep the two most recent local
  // tracks at their native rate, including the active one. The main street
  // is already decoded and doubles as the fallback while offline.
  const songs=new Map(),fetching=new Map(),failed=new Map();
  const musicGain={residential:.53,cafe:.55,fashion:.62,music:.51,restaurant:.54,market:.54,
    karaoke:.66,arcade:.67,photo:.57,stationery:.48,flowers:.5};
  let decoder,playing=null;
  function prepareMusic(id){
    if(!enabled||!Object.hasOwn(musicGain,id)||songs.has(id)||fetching.has(id)||
       (failed.get(id)||0)>performance.now())return;
    if(fetching.size>=2){
      const [old,job]=fetching.entries().next().value;
      fetching.delete(old);job.abort();
    }
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),18000);
    fetching.set(id,controller);
    (async()=>{
      try{
        const res=await fetch('assets/audio/'+id+'.mp3',{signal:controller.signal});
        if(!res.ok)throw Error(id);
        const data=await res.arrayBuffer();
        decoder??=window.OfflineAudioContext?new OfflineAudioContext(2,1,24000):ctx;
        const buffer=await decoder.decodeAudioData(data);
        if(controller.signal.aborted)return;
        songs.set(id,buffer);failed.delete(id);
        if(songs.size>2){
          const oldest=[...songs.keys()].find(key=>key!==id&&key!==playing?.id);
          songs.delete(oldest);
        }
      }catch{
        if(!controller.signal.aborted||fetching.get(id)===controller)failed.set(id,performance.now()+20000);
      }finally{
        clearTimeout(timeout);
        if(fetching.get(id)===controller)fetching.delete(id);
      }
    })();
  }
  function soundtrack(id,amount,streetLevel){
    prepareMusic(id);
    const next=songs.get(id),now=ctx.currentTime;
    if(playing&&playing.id!==id){
      const previous=playing;playing=null;
      previous.node.gain.setTargetAtTime(0,now,.22);
      previous.source.stop(now+1.48);
    }
    if(next&&!playing){
      const source=ctx.createBufferSource(),node=gain(buses.music,0);
      source.buffer=next;source.loop=true;source.connect(node);
      source.onended=()=>{source.disconnect();node.disconnect()};
      source.start(now);playing={source,node,id};
      songs.delete(id);songs.set(id,next);
    }
    if(playing){
      const level=musicGain[id]*amount;
      if(level!==playing.level){
        playing.node.gain.setTargetAtTime(level,now,.27);
        playing.level=level;
      }
    }
    adjust('stroll',playing?0:amount*(id ? .42:streetLevel));
  }
  function titleAudio(){
    if(!enabled||ctx.state!=='running')return;
    soundtrack(null,1,.47);
    for(const id of Object.keys(loops))if(id!=='stroll')adjust(id,0);
    sparrows(null,0,0,false);
  }
  function updateAudio({street,walking,running,phase,time,x,traffic,cars=[],paused,residential=false,room=null,fridgeX=0,flock,concert}){
    if(!enabled||ctx.state!=='running')return;
    const calm=paused ? .41:1;
    const light=window.KoreaDreamsAtmosphere.evening(time);
    weatherSounds(light,x,time,street,calm,residential);
    neighbourhood(x,time,light,residential&&!paused);
    sparrows(flock,x,time,residential&&!paused);
    const social=room==='cafe'||room==='restaurant';
    const near=Math.max(0,1-Math.min(Math.abs(x-10316),Math.abs(x-440),Math.abs(x-2930))/1000);
    const fridgeDistance=fridgeX-x;
    adjust('fridge',room==='market'?calm*.39*Math.exp(-.5*(fridgeDistance/630)**2):0,Math.tanh(fridgeDistance/440));
    // Bring the existing score forward at the completed festival rather
    // than playing a second musical loop over the first one.
    const stage=concert&&street&&!residential?Math.exp(-.5*((11970-x)/495)**2):0;
    soundtrack(residential?'residential':room,window.DreamStudio?.active?0:calm*(1-(street?.31:.12)*light.wet),.72+.18*stage);
    adjust('crowd',calm*(residential?.01:street?.10+.19*near+.44*stage:social?.32:.013),.18,.88+.13*Math.random());
    adjust('street',calm*(residential?.024:street?.055:0)*(1-.33*light.night),-.27,.76+.18*Math.random());
    adjust('rain',street?light.wet*calm*2.2:0,0,.74+.11*Math.random());
    const range=origin=>street&&!residential&&!paused?Math.exp(-((origin-x)**2)/(2*325**2)):0;
    const panAt=origin=>Math.tanh((origin-x)/440);
    const joke=window.HongdaeBlock.story(time);
    if(joke.beat>4.38&&joke.beat<4.96&&lastJoke!==joke.lap&&range(1410)>.03){
      lastJoke=joke.lap;
      sound('laugh',.148*range(1410),joke.second?.93:1.04,.05,1.8,panAt(1410));
    }
    const date=Math.floor(time/24);
    if(date!==lastGiggle&&time%24>6.91&&time%24<7.7&&range(4873)>.02){
      lastGiggle=date;
      sound('giggle',.94*range(4873),1.01,.22,1.7,panAt(4873));
    }
    const note=Math.floor(time*1.6);
    if(note!==lastNote&&range(6750)>.015&&time%16<14){
      lastNote=note;
      const tune=[0,7,9,4,0,4,7,2,-3,4,7,0,-5,2,4,7];
      sound('guitar',range(6750)*(note%4?.115:.18),2**(tune[note%16]/12),0,.93,panAt(6750));
    }
    const beat=Math.floor(phase/Math.PI);
    if(walking&&!paused&&beat!==lastBeat){
      const pan=beat%2 ? .09:-.09;
      const impact=(running?1:.75)*(.94+.12*Math.random());
      if(street){
        const water=light.damp;
        if(water>.08)rustle(.33*water*impact,.108+.039*Math.random(),2200+840*Math.random());
        partial(117+Math.random()*12,66,.047*impact,.095,0,pan);
        sound('step',.78*impact,1.2+.22*Math.random(),0,.204,pan);
        sound('shoe',(.29-.13*water)*impact,.87+.23*Math.random(),.014*Math.random(),.135,pan);
      }else{
        partial(169,91,.034*impact,.093,0,pan);
        sound('wood',.59*impact,.92+.15*Math.random(),beat%2 ? .03:.43,.21,pan);
      }
    }
    lastBeat=beat;
    const dx=traffic?traffic.x-x:9000,pan=Math.tanh(dx/420);
    const pass=street&&!paused?Math.exp(-.5*(dx/553)**2):0;
    const rolling=Math.min(1,(traffic?.speed??410)/410);
    adjust('hum',traffic?.motor?pass*(.06+.30*rolling):0,pan);
    adjust('idle',traffic?.motor?pass*.081:0,pan,1.48-.12*pan);
    adjust('tires',pass*rolling*(traffic?.motor ? .026:.038),pan);
    for(const dir of [-1,1]){
      const lane=dir===1?'right':'left';
      const closest=cars.filter(c=>c.dir===dir).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
      const delta=closest?closest.x-x:10000;
      const side=Math.tanh(delta/520),truck=closest?.kind==='truck';
      const strength=street&&!paused?Math.exp(-.5*(delta/620)**2):0;
      const roll=Math.min(1,(closest?.speed??500)/500);
      const pitch=(truck ? .7 : .94)-.065*side*dir-.12*(1-roll);
      adjust(lane+'Motor',strength*(.45+.55*roll)*(truck ? .155 : .084),side,pitch);
      adjust(lane+'Tyres',strength*roll*(.058+light.damp*.097),side,1.08+pitch*.15);
    }
    const train=(time*141)%6400-800,lap=Math.floor(time*141/6400);
    if(street&&!residential&&!paused&&lap!==lastTrain&&Math.abs(train-x*.48)<205){
      sound('metro',.038,.68);lastTrain=lap;
    }
  }
  function door(){
    if(!enabled||ctx.state!=='running')return;
    // A short latch and two harmonics of a small shop bell.
    sound('wood',.25,1.52,.04,.16);
    for(const [hz,vol,delay] of [[680,.045,0],[1030,.022,.031],[1568,.032,.082],[2093,.012,.09]]){
      const bell=ctx.createOscillator(),env=gain(buses.effects,0),at=ctx.currentTime+delay;
      bell.frequency.value=hz;
      env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(vol,at+.006);
      env.gain.exponentialRampToValueAtTime(.0001,at+.58);
      bell.connect(env);bell.start(at);bell.stop(at+.6);
    }
  }
  function landing(wet){
    if(!enabled||ctx.state!=='running')return;
    partial(140,55,.088,.18);rustle(.44+.42*wet,.15,wet>.3?2630:1050);
  }
  function crossing(){
    if(!enabled||ctx.state!=='running')return;
    // Two pairs of short chirps, once per walk permission.
    for(const d of [0,.68]){
      partial(1047,1370,.042,.16,d,.13);
      partial(1470,1064,.029,.19,d+.122,.13);
    }
  }
  function bus(phase){
    if(!enabled||ctx.state!=='running')return;
    if(phase==='brake')sound('tires',.19,.67,0,.91);
    else if(phase==='open'||phase==='close'){
      sound('tires',.13,1.35,.04,.5);
      sound('wood',.19,.76,.02,.28);
    }else sound('idle',.26,phase==='depart'?1.26:.87,0,2.4);
  }
  // The rhythm player uses a separate audio element. Silence the ambient
  // music bus before playback so the two studio tracks cannot overlap.
  function rehearsal(active){
    if(!ctx||!buses.music)return;
    const gain=buses.music.gain,now=ctx.currentTime;
    gain.cancelScheduledValues(now);
    if(active)gain.setValueAtTime(0,now);
    else gain.setTargetAtTime(levels.music,now,.08);
  }
  window.HongdaeAudio={rehearsal,get enabled(){return enabled},bus,prepareMusic,door,crossing,landing,objectSound,note,titleAudio,toggleAudio,updateAudio,levels,volume};
})();
