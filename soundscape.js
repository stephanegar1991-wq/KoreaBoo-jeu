(() => {
  'use strict';
  // Tout ce qui s'entend passe ici. La table des sons, leurs volumes et les lieux sont dans banque-sons.js.
  // Musique : toujours là, elle s'efface devant une parole, une récompense ou un musicien de la rue.
  // Fond : les ambiances qui tournent sans fin. Monde : un bruit placé quelque part. Proche : Hana et l'écran.
  const {sons,boucles,mix,creux,ecran,echos,pieces,timbre}=window.KoreaBanque;
  const levels={music:.47,effects:.57},buses={};
  let ctx,master,enabled=false,loading=null,image=0,tait=false;
  try{
    const saved=JSON.parse(localStorage.getItem('hongdae-mix')||'{}');
    for(const key of Object.keys(levels))if(saved[key]>=0&&saved[key]<=1)levels[key]=+saved[key];
  }catch{}
  const actif=()=>enabled&&ctx.state==='running';
  const pioche=l=>l[Math.floor(Math.random()*l.length)];
  const autour=v=>1-v+Math.random()*v*2;
  function gain(out,volume){
    const node=ctx.createGain();node.gain.value=volume;node.connect(out);return node;
  }
  // Rien ne change d'un coup : chaque réglage glisse, et seulement quand il a vraiment bougé.
  function glisse(param,v,duree=.1){
    if(Math.abs((param.vise??param.value)-v)<.0005+Math.abs(v)*.004)return;
    param.vise=v;param.setTargetAtTime(v,ctx.currentTime,duree);
  }
  function volume(name,v){
    levels[name]=v;
    if(ctx)buses[name].gain.setTargetAtTime(v,ctx.currentTime,.045);
    try{localStorage.setItem('hongdae-mix',JSON.stringify(levels));}catch{}
  }

  // Le film du prologue a sa propre bande-son : pendant ce temps, tout le jeu se tait.
  function silence(oui){tait=oui;if(ctx)master.gain.setTargetAtTime(oui?0:.8,ctx.currentTime,.12);}

  // --- La table de mixage ------------------------------------------------------------
  let partition,creuse,fond,monde,proche,envoi,convolution,retour,plateau;
  function monteTable(){
    const Contexte=window.AudioContext||window.webkitAudioContext;
    ctx=new Contexte();
    master=gain(ctx.destination,tait?0:.8);
    const ceiling=ctx.createDynamicsCompressor();
    ceiling.threshold.value=-6;ceiling.knee.value=3;ceiling.ratio.value=12;
    ceiling.attack.value=.003;ceiling.release.value=.19;ceiling.connect(master);
    for(const key of Object.keys(levels))buses[key]=gain(ceiling,levels[key]);
    partition=gain(buses.music,1);creuse=gain(partition,1);plateau=gain(ceiling,1);
    fond=gain(buses.effects,1);monde=gain(buses.effects,1);proche=gain(buses.effects,1);
    retour=gain(buses.effects,0);convolution=ctx.createConvolver();convolution.connect(retour);envoi=gain(convolution,1);
  }
  // L'écho d'un lieu, calculé une fois : quelques murs proches, puis une traîne qui s'assourdit.
  const salles=new Map();
  function salle(id){
    if(salles.has(id))return salles.get(id);
    const [duree,aigus]=echos[id],rate=ctx.sampleRate,n=Math.ceil(rate*duree*1.15),b=ctx.createBuffer(2,n,rate);
    for(let cote=0;cote<2;cote++){
      const d=b.getChannelData(cote);let bas=0,plusBas=0;
      for(let i=0;i<n;i++){
        const t=i/rate/duree,doux=1-Math.exp(-2*Math.PI*aigus*(1-.72*Math.min(1,t))/rate);
        bas+=doux*(Math.random()*2-1-bas);plusBas+=.012*(bas-plusBas);
        d[i]=(bas-plusBas)*Math.exp(-6.9*t)*Math.min(1,i/(rate*.012));
      }
      for(const [ms,force] of [[7,.5],[13,.42],[21,.3],[34,.2]]){
        const a=Math.round(rate*(ms*(.7+duree*.5)+cote*1.7)/1000);
        for(let i=0;i<24&&a+i<n;i++)d[a+i]+=force*Math.exp(-i/6)*(i%2?-.4:1);
      }
      d[n-1]=0;
    }
    salles.set(id,b);return b;
  }
  let echo=null,minuterie=0;
  function acoustique(id){
    if(id===echo)return;
    const premier=echo===null;echo=id;clearTimeout(minuterie);
    const pose=()=>{convolution.buffer=salle(id);retour.gain.cancelScheduledValues(ctx.currentTime);retour.gain.setTargetAtTime(echos[id][2]*4,ctx.currentTime,.06);};
    // On coupe l'écho avant de changer de pièce : aucun claquement.
    if(premier)pose();
    else{retour.gain.setTargetAtTime(0,ctx.currentTime,.025);minuterie=setTimeout(pose,130);}
  }

  // --- Les fichiers --------------------------------------------------------------------
  const decodeurs=new Map();
  function decode(data,rate){
    if(!window.OfflineAudioContext)return ctx.decodeAudioData(data);
    if(!decodeurs.has(rate))decodeurs.set(rate,new OfflineAudioContext(2,1,rate));
    return decodeurs.get(rate).decodeAudioData(data);
  }
  async function charge(nom,rate,signal){
    const res=await fetch('assets/audio/'+nom+'.mp3',{signal});
    if(!res.ok)throw Error(nom);
    return decode(await res.arrayBuffer(),rate);
  }
  const prets=new Map();let stroll=null;
  // Un top au début de chaque planche corrige le petit décalage que chaque navigateur ajoute aux MP3.
  function decoupe(planche,buffer){
    const d=buffer.getChannelData(0),fin=buffer.sampleRate*.2;let i=0;
    while(i<fin&&Math.abs(d[i])<.05)i++;
    const ecart=i<fin?i/buffer.sampleRate-.05:0;
    for(const [nom,prises] of Object.entries(sons[planche]))prets.set(nom,{buffer,prises:prises.map(([t,duree])=>[t+ecart,duree])});
  }
  const socle={
    stroll:async()=>{stroll??=await charge('stroll',44100);},
    'sons-base':async()=>{if(!prets.has('clic'))decoupe('base',await charge('sons-base',44100));}
  };
  const suite={
    'sons-objets':async()=>decoupe('objets',await charge('sons-objets',32000)),
    'sons-large':async()=>decoupe('large',await charge('sons-large',32000)),
    laugh:async()=>{prets.set('laugh',{buffer:await charge('laugh',32000),prises:[[.05,1.8]]});},
    giggle:async()=>{prets.set('giggle',{buffer:await charge('giggle',32000),prises:[[.22,1.7]]});}
  };
  // Le reste arrive derrière, sans faire attendre. Un fichier manquant se retente plus tard.
  async function complete(){
    for(const nom of Object.keys(suite)){
      await window.KoreaPriorite?.ensuite();
      try{await suite[nom]();delete suite[nom];}catch{setTimeout(complete,20000);return;}
    }
  }

  // --- Un bruit ------------------------------------------------------------------------
  let oreille=0,dedans=false,voix=0;
  const derniere=new Map(),prise=new Map(),aEcran=new Set(ecran);
  // Plus c'est loin, plus c'est faible ; plus c'est sur le côté, plus on l'entend de ce côté.
  const loin=(dx,portee=dedans?620:430)=>1/(1+(dx/portee)**2)**1.5;
  const cote=dx=>.85*Math.tanh(dx/(dedans?620:480));
  // x : où ça se passe. Sans x, c'est Hana ou l'écran. voile : coupe les aigus, comme derrière un mur.
  function joue(nom,{x,pan=0,vol=1,rate=1,delai=0,voile=0}={}){
    const son=prets.get(nom);
    if(!son||!actif())return false;
    const now=ctx.currentTime,ici=aEcran.has(nom),place=x!==undefined;
    if(Math.abs(now+delai-(derniere.get(nom)??-9))<.045||voix>=(ici?40:28))return false;
    let part=1;
    if(place){const dx=x-oreille;part=loin(dx);if(part<.03)return false;pan=cote(dx);}
    derniere.set(nom,now+delai);
    // Jamais deux fois la même prise de suite, et jamais tout à fait le même volume.
    const n=son.prises.length;let i=Math.floor(Math.random()*n);
    if(n>1&&i===prise.get(nom))i=(i+1)%n;
    prise.set(nom,i);
    const [debut,duree]=son.prises[i],melodie=nom in creux,source=ctx.createBufferSource();
    source.buffer=son.buffer;source.playbackRate.value=rate*(melodie||ici&&nom!=='clap'?1:autour(.045));
    const force=(mix[nom]??1)*vol*(melodie||ici?1:autour(.14)),sortie=gain(place?monde:proche,force*part);
    let noeud=source;
    if(voile){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=voile;f.Q.value=.5;noeud=noeud.connect(f);}
    const pos=ctx.createStereoPanner();pos.pan.value=pan;noeud.connect(pos);pos.connect(sortie);
    // De loin, on entend surtout la pièce : l'écho baisse moins vite que le bruit lui-même.
    let reste=null;if(!ici){reste=gain(envoi,force*Math.sqrt(part)*.25);pos.connect(reste);}
    voix++;source.onended=()=>{voix--;sortie.disconnect();reste?.disconnect();};
    source.start(now+delai,debut,duree);
    if(melodie)baisse(...creux[nom],delai);
    return true;
  }
  // La musique laisse passer une récompense, puis revient.
  function baisse(part,duree,delai=0){
    const g=creuse.gain,at=ctx.currentTime+delai;
    g.cancelScheduledValues(at);g.setTargetAtTime(part,at,.05);g.setTargetAtTime(1,at+duree*.62,duree*.22);
  }
  // Une note douce sur le canal musical : le jeu de mémoire.
  function partial(hz,to,level,duration,delay=0,pan=0,destination=proche){
    const at=ctx.currentTime+delay,osc=ctx.createOscillator(),pos=ctx.createStereoPanner();
    const env=gain(pos,0);pos.pan.value=pan;pos.connect(destination);
    osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(to,at+duration*.68);
    env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(level,at+.005);
    env.gain.exponentialRampToValueAtTime(.00001,at+duration);
    osc.connect(env);osc.start(at);osc.stop(at+duration+.01);
  }
  function note(hz,level=.05,seconds=.4){
    if(!actif())return;
    partial(hz,hz,level,seconds,0,0,buses.music);partial(hz*2,hz*2,level*.28,seconds*.8,0,0,buses.music);
  }

  // Le téléphone de Hana vibre dans sa poche, deux fois. Deux notes graves très proches se battent : c'est ce qui fait bourdonner.
  function vibre(){
    if(!actif())return;
    for(const d of [0,.26])for(const [hz,force] of [[152,.05],[181,.05],[304,.022],[365,.018],[612,.006]])partial(hz,hz*.985,force,.19,d);
  }

  // --- Les ambiances ---------------------------------------------------------------------
  const lits=new Map(),tampons=new Map(),encours=new Set(),pannes=new Map();
  const tactile=window.matchMedia?.('(pointer:coarse)').matches,PLACE=(tactile?30:52)*1048576;
  const poids=b=>b.length*b.numberOfChannels*4;
  // Les derniers millièmes de la boucle se fondent dans ceux qui précèdent son début : aucun raccord audible.
  function raccorde(b,duree){
    const debut=Math.round(.1*b.sampleRate),fin=debut+Math.round(duree*b.sampleRate),n=Math.round(.05*b.sampleRate);
    for(let c=0;c<b.numberOfChannels;c++){
      const d=b.getChannelData(c);
      for(let i=1;i<=n;i++){const t=1-i/n;d[fin-i]=d[fin-i]*(1-t)+d[debut-i]*t;}
    }
    return b;
  }
  function tampon(nom){
    if(tampons.has(nom))return tampons.get(nom);
    if(encours.has(nom)||encours.size>=3||(pannes.get(nom)||0)>performance.now())return null;
    encours.add(nom);
    charge('amb-'+nom,32000).then(b=>{
      tampons.set(nom,raccorde(b,boucles[nom][0]));
      let total=[...tampons.values()].reduce((s,x)=>s+poids(x),0);
      const servies=new Set([...lits.values()].map(l=>l.nom));
      for(const [ancien,x] of tampons){
        if(total<=PLACE)break;
        if(ancien!==nom&&!servies.has(ancien)){tampons.delete(ancien);total-=poids(x);}
      }
    }).catch(()=>pannes.set(nom,performance.now()+20000)).finally(()=>encours.delete(nom));
    return null;
  }
  // À appeler à chaque image tant qu'on doit l'entendre. Sans appel, l'ambiance s'éteint seule.
  function lit(nom,force,{id=nom,pan=0,vitesse=1,lisse=.25,filtre,hz,dB,depart}={}){
    const cle=id+'·'+nom;let l=lits.get(cle);
    // Trop loin pour l'entendre : elle ne tourne plus dans le vide.
    if(force<(l?.004:.008))return;
    if(!l){
      const b=tampon(nom);if(!b)return;
      // La plus récente passe en dernier : on oublie d'abord celle qu'on n'entend plus depuis longtemps.
      tampons.delete(nom);tampons.set(nom,b);
      const source=ctx.createBufferSource(),pos=ctx.createStereoPanner(),node=gain(fond,0),duree=boucles[nom][0];
      source.buffer=b;source.loop=true;source.loopStart=.1;source.loopEnd=.1+duree;source.playbackRate.value=vitesse;pos.pan.value=pan;
      let f=null;if(filtre){f=ctx.createBiquadFilter();f.type=filtre;f.frequency.value=hz||1000;f.gain.value=dB||0;f.Q.value=.6;source.connect(f).connect(pos);}else source.connect(pos);
      pos.connect(node);source.start(ctx.currentTime,.1+(depart??Math.random()*duree));
      lits.set(cle,l={nom,source,pos,node,f,silence:0});
    }
    l.vu=image;
    glisse(l.node.gain,force*boucles[nom][1],lisse);glisse(l.pos.pan,pan,.11);glisse(l.source.playbackRate,vitesse,.12);
    if(l.f){if(hz)glisse(l.f.frequency,hz,.12);if(dB!==undefined)glisse(l.f.gain,dB,.12);}
  }
  function range(){
    const now=ctx.currentTime;
    for(const [cle,l] of lits){
      if(l.vu===image){l.silence=0;continue;}
      glisse(l.node.gain,0,.28);
      if(!l.silence)l.silence=now;
      else if(now-l.silence>1.9){l.source.stop();l.node.disconnect();lits.delete(cle);}
    }
    image++;
  }

  // --- La musique ------------------------------------------------------------------------
  // La promenade n'est pas une boucle parfaite : deux lectures se croisent à chaque tour.
  const balade={node:null,next:0};
  function marche(v){
    const now=ctx.currentTime;
    if(!balade.node){balade.node=gain(creuse,0);balade.next=now;}
    glisse(balade.node.gain,v,.24);
    if(now+.13<balade.next)return;
    const src=ctx.createBufferSource(),env=gain(balade.node,0),span=stroll.duration,start=Math.max(now,balade.next),fade=Math.min(span*.26,.85);
    src.buffer=stroll;
    env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(1,start+fade);
    env.gain.setValueAtTime(1,start+span-fade);env.gain.linearRampToValueAtTime(0,start+span);
    src.connect(env);src.start(start);src.onended=()=>env.disconnect();
    balade.next=start+span-fade;
  }
  // Only decode the place being entered. Keep the two most recent local
  // tracks at their native rate, including the active one. The main street
  // is already decoded and doubles as the fallback while offline.
  const songs=new Map(),fetching=new Map(),failed=new Map();
  const musicGain={residential:.53,cafe:.55,fashion:.62,music:.51,restaurant:.54,market:.54,
    karaoke:.66,arcade:.67,photo:.57,stationery:.48,flowers:.5};
  let playing=null;
  function prepareMusic(id){
    if(!enabled)return;
    // Les ambiances de la pièce partent en même temps que sa musique.
    for(const [nom] of pieces[id]?.lits||[])tampon(nom);
    if(!Object.hasOwn(musicGain,id)||songs.has(id)||fetching.has(id)||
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
        const buffer=await charge(id,24000,controller.signal);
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
    if(id)prepareMusic(id);
    const next=songs.get(id),now=ctx.currentTime;
    if(playing&&playing.id!==id){
      const previous=playing;playing=null;
      previous.node.gain.setTargetAtTime(0,now,.22);
      previous.source.stop(now+1.48);
    }
    if(next&&!playing){
      const source=ctx.createBufferSource(),node=gain(creuse,0);
      source.buffer=next;source.loop=true;source.connect(node);
      source.onended=()=>{source.disconnect();node.disconnect()};
      source.start(now);playing={source,node,id,debut:now};
      songs.delete(id);songs.set(id,next);
    }
    if(playing)glisse(playing.node.gain,musicGain[id]*amount,.27);
    marche(playing?0:amount*(id ? .42:streetLevel));
  }
  // Où en est le morceau joué en ce moment, en secondes : la troupe danse dessus. Rien si on ne l'entend pas.
  const position=id=>actif()&&playing?.id===id?(ctx.currentTime-playing.debut)%playing.source.buffer.duration:null;

  // --- La chanson du karaoké ---------------------------------------------------------------
  // Deux pistes de même longueur, lues ensemble : la musique, et la voix, qui ne s'entend que si quelqu'un chante.
  let pistes=null,oubli=0;
  function prepareChanson(){
    clearTimeout(oubli);oubli=setTimeout(()=>{pistes=null;},180000);
    if(!enabled)return Promise.resolve(null);
    return pistes??=Promise.all(['chanson-musique','chanson-voix'].map(n=>charge(n,44100))).catch(()=>{pistes=null;return null;});
  }
  async function chanson(){
    const deux=await prepareChanson();if(!deux||!actif())return null;
    const sortie=gain(plateau,Math.min(.9,levels.music*1.18)),[musique,voix]=deux.map(b=>{const s=ctx.createBufferSource();s.buffer=b;return s;});
    const place=(entree,pan,retard=0,grave=0)=>{
      let n=entree;if(grave){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=grave;f.Q.value=.4;n=n.connect(f);}
      if(retard){const r=ctx.createDelay(.5);r.delayTime.value=retard;n=n.connect(r);}
      const g=gain(sortie,0),pos=ctx.createStereoPanner();pos.pan.value=pan;n.connect(pos);pos.connect(g);return g;
    };
    musique.connect(sortie);
    // La même voix, à quatre endroits : Hana, son amie, et le groupe, de chaque côté et un peu en retard.
    const parts={hana:[place(voix,.14)],amie:[place(voix,-.3,.012,2100)],groupe:[place(voix,-.7,.021,3600),place(voix,.7,.034,3600)]};
    // L'écho des micros de karaoké.
    const echo=ctx.createDelay(.6),tour=gain(echo,.24),mouille=gain(sortie,.17);echo.delayTime.value=.19;parts.hana[0].connect(echo);echo.connect(tour);echo.connect(mouille);
    let debut=0,finie=false;
    return {
      lance(){rehearsal(true);debut=ctx.currentTime+.4;musique.start(debut);voix.start(debut);},
      // Où en est ce qu'on entend vraiment : le casque et l'écran ont toujours un peu de retard.
      temps:()=>ctx.currentTime-debut-(ctx.outputLatency||ctx.baseLatency||0),
      dans:t=>debut+t-ctx.currentTime,
      voix(niveaux){for(const nom in niveaux)for(const g of parts[nom])glisse(g.gain,niveaux[nom],niveaux[nom]>g.gain.value?.014:.05);},
      stop(){
        if(finie)return;finie=true;const now=ctx.currentTime;
        sortie.gain.setTargetAtTime(0,now,.12);if(debut){musique.stop(now+.7);voix.stop(now+.7);rehearsal(false);}
        setTimeout(()=>sortie.disconnect(),900);
      }
    };
  }

  // --- Allumer et couper -------------------------------------------------------------------
  async function toggleAudio(){
    if(!ctx)monteTable();
    if(enabled){await ctx.suspend();enabled=false;return false;}
    if(!loading){
      loading=Promise.allSettled(Object.values(socle).map(f=>f())).then(results=>{
        const failure=results.find(result=>result.status==='rejected');
        if(failure){loading=null;throw failure.reason;}
        complete();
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
  // Chaque bouton répond, sauf quand son action a déjà son propre bruit.
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('button,select,[role="tab"],label');
    if(!b||b.disabled||b.matches('[data-hold],[data-lane],[data-geste],.at-micro'))return;
    const avant=touches;setTimeout(()=>{if(touches===avant)joue('clic');},0);
  },true);
  let touches=0;
  // Un bruit d'écran voulu par le jeu : il remplace le petit clic du bouton.
  // Deux récompenses ne se recouvrent jamais : la suivante attend la fin de la première.
  let suivante=0;
  function touche(nom,options={}){
    touches++;
    if(!nom||!actif())return false;
    if(!(nom in creux))return joue(nom,options);
    const now=ctx.currentTime,delai=Math.max(options.delai||0,suivante-now);
    if(delai>4)return false;
    suivante=now+delai+creux[nom][1]*.75;return joue(nom,{...options,delai});
  }

  // --- Hana et les autres ---------------------------------------------------------------------
  let lieu=null,humide=0,pause=false;
  // Le sol décide du bruit du pas. Dehors, la flaque remplace peu à peu la semelle sèche.
  function pas(force,options={}){
    if(lieu){joue('pas-'+pieces[lieu].sol,{...options,vol:force});return;}
    if(humide<.95)joue('pas-rue',{...options,vol:force*(1-humide*.75)});
    if(humide>.08)joue('pas-pluie',{...options,vol:force*Math.min(1,.35+humide*.75)});
  }
  // Les pieds des autres, vus par street-life.js : seulement tout près de Hana, un pas dessiné, un pas entendu.
  const pieds=new Map();
  function marcheur(id,phase,x){
    if(!enabled||pause||Math.abs(x-oreille)>460)return;
    const temps=Math.floor(phase/Math.PI),avant=pieds.get(id);
    if(avant===temps)return;
    pieds.set(id,temps);if(pieds.size>40)pieds.delete(pieds.keys().next().value);
    if(avant===undefined||Math.abs(temps-avant)>1)return;
    joue(lieu&&pieces[lieu].sol==='gomme'?'pas-gomme':'pas-cuir',{x,vol:lieu?.8:.62*(1-humide*.5)});
    if(!lieu&&humide>.2)joue('pas-pluie',{x,vol:humide*.4});
  }
  // Un animal se fait entendre quand Hana s'approche, puis se tait un bon moment.
  const calmes=new Map();
  function animal(nom,x){
    if(!actif()||pause||Math.abs(x-oreille)>240||(calmes.get(nom)||0)>ctx.currentTime)return;
    calmes.set(nom,ctx.currentTime+35+Math.random()*50);
    if(Math.random()<.75)joue(nom,{x,delai:.2+Math.random()*.8});
  }
  // Le commerçant à son travail, le moment où il sert, ou un client qui prend quelque chose au rayon.
  let atelier=0;
  function metier(id,x,moment='travail'){
    const p=pieces[id];if(!p||!actif()||pause)return;
    if(moment!=='travail'){if(p[moment])joue(p[moment],{x,vol:.85});return;}
    if(!p.metier||ctx.currentTime<atelier)return;
    atelier=ctx.currentTime+7+Math.random()*8;
    const nom=pioche(p.metier);joue(nom,{x,vol:nom==='chat'?.6:.8,delai:.4+Math.random()*1.4});
  }
  // La petite voix d'un personnage, lettre après lettre.
  let lettreA=0;
  function lettre(qui){
    if(!actif()||ctx.currentTime<lettreA)return;
    lettreA=ctx.currentTime+.062+Math.random()*.02;
    joue('clic',{vol:qui?.7:.45,rate:timbre(qui)*(1+.05*(Math.random()-.5))});
  }

  // --- Les portes --------------------------------------------------------------------------------
  let ouverte=0;
  const ouvre={clochette:'porte-clochette',bois:'porte-bois-ouvre',auto:'porte-auto'},ferme={clochette:'porte-ferme',bois:'porte-bois-ferme'};
  // id : la boutique. x : la porte, quand c'est un client qui passe et non Hana.
  function door(id=lieu||'cafe',x){
    if(!actif())return;
    const type=pieces[id]?.porte||'clochette',option=x===undefined?{pan:lieu?-.25:0}:{x,vol:.7};
    joue(ouvre[type],option);if(ferme[type])joue(ferme[type],{...option,delai:x===undefined?1.05:.95});
    // La porte laisse entrer la rue un instant.
    ouverte=ctx.currentTime+(type==='auto'?2.1:1.15);
  }
  // La porte d'une maison que l'on voit de la rue : elle s'ouvre, et elle ne se referme qu'à la fin de la conversation (palier.js).
  function porte(ouvre,x){joue(ouvre?'porte-bois-ouvre':'porte-bois-ferme',{x,vol:.9});}
  // L'interphone : deux notes de carillon, comme à la porte d'un immeuble de Séoul.
  function sonnette(x=oreille){
    if(!actif())return;const pan=cote(x-oreille);
    for(const [hz,d,force] of [[784,0,.055],[622.3,.36,.05]]){partial(hz,hz,force,1.1,d,pan);partial(hz*2.01,hz*2,force*.34,.7,d,pan);partial(hz*3.02,hz*3,force*.12,.35,d,pan);}
  }
  // Un geste de Hana : le bruit tombe avec la main, ou avec le pied qui bat la mesure.
  function geste(nom,vol=1){if(nom==='pied')pas(.3*vol);else joue(nom,{vol});}
  function landing(){pas(1.5);joue('tissu',{vol:1.2});}
  function crossing(){
    if(!actif())return;
    // Two pairs of short chirps, once per walk permission.
    for(const d of [0,.68]){
      partial(1047,1370,.042,.16,d,.13);
      partial(1470,1064,.029,.19,d+.122,.13);
    }
  }
  function bus(phase,x=oreille){
    if(phase==='approach')joue('bus-arrive',{x});
    else if(phase==='open'||phase==='close')joue('bus-porte',{x});
    else if(phase==='depart')joue('bus-part',{x});
  }
  // La machine à café suit le geste : la mouture et l'eau, puis la tasse posée.
  function cafe(){joue('cafetiere',{delai:.55});joue('tasse',{delai:5.35});}

  // --- À chaque image -----------------------------------------------------------------------------
  let lastBeat=-1,lastTrain=-1,lastJoke=-1,lastGiggle=-1,lastStorm=-1,lastChime=-1,prochainOiseau=0,mouille=false;
  function titleAudio(){
    if(!actif())return;
    glisse(partition.gain,1,.3);soundtrack(null,1,.47);range();
  }
  // Les bruits propres à la rue principale : circulation, musicien, scène, métro.
  function rue({x,l,cars,traffic,transport}){
    const autourDe=(u,r)=>Math.exp(-.5*((u-x)/r)**2);
    for(const dir of [-1,1]){
      const c=cars.filter(c=>c.dir===dir).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(!c)continue;
      const dx=c.x-x,camion=c.kind==='truck',roule=Math.min(1,(c.speed??500)/500);
      // Elle approche : un peu plus aiguë. Elle s'éloigne : un peu plus grave. Sur route mouillée, les pneus sifflent.
      lit(camion?'roule-camion':'roule-voiture',autourDe(c.x,560)*(.16+.84*roule)*(camion?1.75:1.25),{id:'voie'+dir,pan:cote(dx),
        vitesse:(.8+.2*roule)*(1-.075*Math.tanh(dx/300)*dir),lisse:.12,filtre:'highshelf',hz:2400,dB:l.damp*7});
    }
    if(traffic){
      const dx=traffic.x-x,roule=Math.min(1,(traffic.speed??410)/410),dir=traffic.dir??(traffic.motor?1:-1);
      lit(traffic.motor?'roule-scooter':'roule-velo',autourDe(traffic.x,traffic.motor?520:300)*(.2+.8*roule)*(traffic.motor?1.35:.8)*(traffic.force||1),{id:'deux-roues',pan:cote(dx),
        vitesse:(.78+.22*roule)*(1-.06*Math.tanh(dx/260)*dir)*(traffic.ton||1),lisse:.12});
    }
    if(transport){
      const dx=transport.x-x,arret=1-Math.min(1,transport.speed/200),v=autourDe(transport.x,620);
      lit('bus-ralenti',v*(.5+.75*arret),{pan:cote(dx),vitesse:1+.12*(1-arret),lisse:.2});
    }
  }
  let dernierRappel=-1;
  function updateAudio({street,walking,running,phase,time,x,traffic,cars=[],paused,residential=false,room=null,flock,concert,dialogue=false,transport=null,parapluie=false,largeur=0,voisin='street',parc=null,ateliers=false,trottinette=null}){
    if(!actif())return;
    const l=window.KoreaDreamsAtmosphere.evening(time),now=ctx.currentTime;
    if(room!==lieu)pieds.clear();
    oreille=x;dedans=!street;lieu=!street&&pieces[room]?room:null;humide=street?l.damp:0;pause=paused&&!dialogue;
    acoustique(lieu?pieces[lieu].echo:residential||parc?'quartier':'rue');
    // On se parle : la musique et l'ambiance reculent. Un menu les éloigne davantage.
    const recul=dialogue?.52:paused?.41:1;
    glisse(fond.gain,dialogue?.68:paused?.45:1,.3);glisse(monde.gain,dialogue?.6:paused?.35:1,.2);
    const pres=(u,r)=>Math.exp(-.5*((u-x)/r)**2);
    // petite-scene.js dit où joue le guitariste, et ce qui se passe sur la scène.
    const S=window.KoreaPetiteScene,scene=street&&!residential&&!parc&&!ateliers?S?.maintenant():null,guitare=scene?S.guitare():null;
    const joueur=guitare!==null&&time%16<14?pres(guitare,330):0;
    // Le festival se joue sur la place du Playground. Plus on s'en éloigne, plus il est sourd : il guide Hana depuis le bout de la rue.
    const fete=concert&&street&&!residential&&!ateliers?window.KoreaPlayground:null,estrade=fete?fete.monde(fete.toileX(parc||'place')):0;
    const stage=fete&&parc==='place'?pres(estrade,1250):0;
    // Le musicien de la rue ne joue pas dans le même ton que la musique du jeu : elle lui laisse la place.
    glisse(partition.gain,recul*(1-.82*(guitare!==null&&tampons.has('guitare')?pres(guitare,360):0)),.35);
    soundtrack(residential?'residential':room,window.DreamStudio?.active?0:1-(street?.24:.1)*l.wet,.62+.2*Math.max(stage,scene?.nom==='danse'?.7*pres(11970,430):0));

    // Le lieu lui-même. De jour comme de nuit, la rue reste derrière la vitre et entre quand la porte s'ouvre.
    const nuit=Math.sin(l.night*Math.PI/2),jour=Math.cos(l.night*Math.PI/2),bruine=1-.45*l.wet;
    const quartier=residential||!!parc||!street&&voisin==='residential';
    const nomJour=quartier?'quartier-jour':'rue-jour',nomNuit=quartier?'quartier-nuit':'rue-soir';
    if(street){
      lit(nomJour,1.25*jour*bruine);lit(nomNuit,1.2*nuit*bruine*(1-.3*l.late));
      lit('pluie',l.wet*(parapluie?1.4:1.7));
      if(parapluie)lit('parapluie',Math.max(0,l.wet-.02)*1.05);
      lit('vent',Math.max(0,l.wind-.12)*.75+l.gust*.8,{pan:.4*Math.sin(time*.67),lisse:.5});
      if(l.wet>.03&&!mouille&&parapluie)joue('parapluie-ouvre');
      mouille=l.wet>.03||mouille&&l.wet>.01;
    }else{
      const o=now<ouverte?1:0,reglage={id:'dehors',filtre:'lowpass',hz:o?5200:520,lisse:o?.12:.4};
      if(jour>.05)lit(nomJour,(.3+.6*o)*jour,reglage);
      if(nuit>.05)lit(nomNuit,(.3+.6*o)*nuit,reglage);
      lit('vitre',l.wet*.85);
      for(const [nom,force,u,portee] of lieu?pieces[lieu].lits:[]){
        const dx=u===undefined?0:u*largeur-x;
        lit(nom,force*(u===undefined?1:.25+.75*Math.exp(-.5*(dx/portee)**2)),{pan:u===undefined?0:cote(dx)});
      }
    }
    // L'orage vient d'en haut : on l'entend partout, étouffé à l'intérieur.
    const storm=Math.floor(time/19);
    if(l.bolt&&storm!==lastStorm){lastStorm=storm;joue('tonnerre',{pan:.5*(Math.random()-.5),vol:street?1:.5,voile:street?0:420});}

    // Le public de la scène reste là pendant le spectacle, quand la danse occupe l'écran.
    if(stage>.01)lit('festival',stage*(pause?2.9:2.1),{pan:.4*cote(estrade-x)});
    if(fete&&parc!=='place')lit('festival',parc?.95:.6*pres(fete.routes[0].x,1700),{id:'au-loin',filtre:'lowpass',hz:parc?1500:900,pan:parc?.5*cote(estrade-x):.5,lisse:.4});
    if(street&&!pause){
      if(parc)jardin(parc,x,time,l,jour,nuit);
      else if(residential)calme(x,time,l,flock,pres,cars,traffic,transport);
      else if(ateliers)forge(x,time,l,jour,pres,cars,traffic,transport);
      else{
        rue({x,l,cars,traffic,transport});
        // Il reprend au début d'une phrase après chaque pause, comme sur le dessin.
        if(joueur>.01)lit('guitare',joueur*1.5,{pan:cote(guitare-x),lisse:.16,depart:Math.floor(time/16)%2?12:0});
        // Sur la scène, on l'applaudit après la dernière note : quelques mains, jamais une foule.
        const tour=Math.floor(time/16);
        if(guitare===S.SCENE&&time%16>13.9&&tour!==dernierRappel){
          dernierRappel=tour;
          for(let i=0;i<scene.public.length*4;i++)joue('clap',{x:guitare+640*(Math.random()-.5),vol:.2+.16*Math.random(),delai:.1+i*.09*(.8+.4*Math.random())});
        }
        // Le Moon After Dark : la rumeur de la salle passe par la porte ouverte.
        if(l.day+l.morning<.35)lit('lounge',pres(10316,300)*.42,{id:'club',filtre:'lowpass',hz:760,pan:cote(10316-x),lisse:.4});
        const joke=window.HongdaeBlock.story(time);
        if(S.placeAmis()!==null&&joke.beat>4.38&&joke.beat<4.96&&lastJoke!==joke.lap){lastJoke=joke.lap;joue('laugh',{x:S.placeAmis(),rate:joke.second?.95:1.02});}
        const date=Math.floor(time/24);
        if(date!==lastGiggle&&time%24>6.91&&time%24<7.7){lastGiggle=date;joue('giggle',{x:4873});}
        // Une rame passe sous la bouche de métro : on ne l'entend que de tout près, étouffée.
        const lap=Math.floor(time/47);
        if(lap!==lastTrain&&Math.abs(13250-x)<700){joue('metro',{x:13250,voile:900});lastTrain=lap;}
      }
    }

    // Les petites roues sur les dalles, et le moteur électrique qui monte avec la vitesse.
    if(trottinette&&!pause&&trottinette.v>.02){
      const v=trottinette.v;
      lit('roule-velo',.34*Math.min(1,v*1.7)*(1+.25*l.damp),{id:'trottinette',vitesse:.62+.62*v,lisse:.1,filtre:'highshelf',hz:2400,dB:l.damp*6});
      moteur(v,Math.max(0,trottinette.acc));
    }else moteur(0,0);

    // Les pas de Hana tombent quand le pied dessiné touche le sol.
    const beat=Math.floor(phase/Math.PI);
    if(walking&&!paused&&beat!==lastBeat){
      const pan=beat%2 ? .08:-.08;
      pas(running?1:.72,{pan,rate:running?1.05:1});
      if(running&&beat%2)joue('tissu',{pan});
    }
    lastBeat=beat;
    range();
  }
  // Un sifflement léger, fait sur place : deux notes voisines, étouffées. Il se tait dès que la trottinette s'arrête.
  let bobine=null;
  function moteur(v,effort){
    if(!bobine){
      if(v<.02)return;
      const sortie=ctx.createGain(),filtre=ctx.createBiquadFilter(),notes=[1,2.01].map((rapport,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=i?'sine':'triangle';g.gain.value=i?.32:.7;o.connect(g).connect(filtre);o.start();return {o,rapport};});
      filtre.type='lowpass';filtre.Q.value=.6;sortie.gain.value=0;filtre.connect(sortie).connect(monde);bobine={sortie,filtre,notes};
    }
    const now=ctx.currentTime,note=150+330*v;
    for(const {o,rapport} of bobine.notes)o.frequency.setTargetAtTime(note*rapport,now,.07);
    bobine.filtre.frequency.setTargetAtTime(420+1300*v,now,.08);bobine.sortie.gain.setTargetAtTime(v<.02?0:.011+.012*v+.014*effort,now,v<.02?.09:.12);
  }
  // Le Playground : la rumeur de Hongdae derrière les arbres, les oiseaux qui s'y cachent, la toile de la scène quand le vent la gonfle.
  let dernierNid=-1,dernierPli=-1;
  function jardin(parc,x,time,l,jour,nuit){
    const P=window.KoreaPlayground,bas=parc==='playground',pres=(u,r)=>Math.exp(-.5*((u-x)/r)**2);
    lit('rue-jour',(bas?.62:.3)*jour*(1-.4*l.wet),{id:'rumeur-jour',filtre:'lowpass',hz:bas?3200:1500,lisse:.4});
    lit('rue-soir',(bas?.7:.42)*nuit*(1-.4*l.wet)*(1-.3*l.late),{id:'rumeur-nuit',filtre:'lowpass',hz:bas?3200:1700,lisse:.4});
    const nid=Math.floor(time/5.7),arbres=bas?[-17.4,-4.4,14.9,19.6]:[-14.6,-8.4,9.4,28];
    if(nid!==dernierNid){
      dernierNid=nid;const u=P.monde(arbres[nid%arbres.length]),v=(l.day+.7*l.morning)*(1-l.wet)*pres(u,900);
      if(v>.12&&Math.random()<.72)for(let i=0;i<2+nid%2;i++)joue('moineau',{x:u,vol:.62*v,delai:i*(.16+Math.random()*.1)});
    }
    const pli=Math.floor(time/3.1),toile=P.monde(P.toileX(parc)),force=(l.gust*.8+Math.max(0,l.wind-.25)*.5)*pres(toile,620);
    if(pli!==dernierPli){dernierPli=pli;if(force>.12)joue('tissu',{x:toile,vol:Math.min(1.5,2.4*force),rate:.62});}
  }
  // La rue industrielle, piétonne : un vélo, une trottinette ou un skate qui passe, le club derrière sa grande porte, les tables du gril et de la tente, une clim, des moineaux.
  function forge(x,time,l,jour,pres,cars,traffic,transport){
    const R=window.KoreaIndustrielle,ici=(u,r)=>pres(R.monde(u),r),pan=u=>cote(R.monde(u)-x),{club,pig,tente,seven,lapin,fin}=R.lieu;
    rue({x,l,cars,traffic,transport});
    // Le club n'ouvre que le soir : la salle s'entend par la porte.
    const porte=club.x+9.7;if(l.day+l.morning<.35)lit('lounge',ici(porte,520)*.5,{id:'club',filtre:'lowpass',hz:620,pan:pan(porte),lisse:.4});
    const tables=ici(pig.x+3.8,440)+.8*ici(tente.x+3.6,380);
    lit('resto',tables*.55*(1-l.late*.9)*(1-l.wet*.5),{pan:pan(x<R.monde(tente.x+7)?tente.x+3.6:pig.x+3.8),filtre:'lowpass',hz:3000});
    lit('clim',ici(seven.x+5.4,230)*.42,{pan:pan(seven.x+5.4)});
    const nid=Math.floor(time/6.3),arbres=R.ARBRES.filter(o=>o.z<R.ZF+4).map(o=>o.x);
    if(nid!==dernierNid){
      dernierNid=nid;const u=arbres[nid%4],v=(l.day+.7*l.morning)*(1-l.wet)*ici(u,820);
      if(v>.12&&Math.random()<.6)for(let i=0;i<2;i++)joue('moineau',{x:R.monde(u),vol:.55*v,delai:i*(.17+Math.random()*.1)});
    }
  }
  // Le quartier résidentiel : plus calme, avec ce qui s'y voit.
  function calme(x,time,l,flock,pres,cars,traffic,transport){
    const pan=u=>cote(u*1.57-x),ici=(u,r)=>pres(u*1.57,r);
    rue({x,l,cars,traffic,transport});
    const ac=x<3100?1479:x<5450?2330:4270;
    lit('clim',ici(ac,210)*.5,{pan:pan(ac)});
    // Les tables du restaurant, tant qu'il y a du monde dehors.
    lit('resto',ici(3737,250)*.5*(1-l.late*.94)*(1-l.wet*.7),{pan:pan(3737),filtre:'lowpass',hz:2600});
    // Les moineaux dessinés au sol, plus bavards quand ils s'envolent.
    const now=ctx.currentTime,niveau=flock?flock.level*pres(flock.x,430):0;
    if(niveau>.12&&now>prochainOiseau){
      prochainOiseau=now+(flock.flying?.5:2.2)+Math.random()*2.6;
      for(let i=0;i<(flock.flying?3:2);i++)joue('moineau',{x:flock.x,vol:niveau,delai:i*(.17+Math.random()*.09)});
    }
    const chime=Math.floor(time/9.3),pr=ici(4710,290);
    if(pr>.12&&chime!==lastChime&&time%9.3<.5){
      lastChime=chime;
      for(const [f,d] of [[1175,0],[1760,.11],[2349,.44]])partial(f,f,pr*(.012+.01*l.wind),1.69,d,pan(4710),monde);
    }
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
  window.HongdaeAudio={vibre,rehearsal,position,prepareChanson,chanson,get enabled(){return enabled},joue,touche,lettre,marcheur,animal,metier,geste,bus,prepareMusic,door,porte,sonnette,crossing,landing,cafe,note,titleAudio,toggleAudio,updateAudio,levels,volume,silence};
})();
