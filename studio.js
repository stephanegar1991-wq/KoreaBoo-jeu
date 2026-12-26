(() => {
  'use strict';
  const dancers=[
    {id:'seo-jin',name:'Seo-jin',role:'Directrice du studio',color:'#f5ca94',x:.19,line:'Prête à travailler les mouvements ?'},
    {id:'na-ri',name:'Na-ri',role:'K-pop',color:'#ff91c4',x:.32,line:'Tu verras, on va bien s’amuser !'},
    {id:'ji-won',name:'Ji-won',role:'Danse traditionnelle',color:'#f6c68c',x:.45,line:'Prends ton temps. Le geste doit rester fluide.'},
    {id:'so-yeon',name:'So-yeon',role:'Danse contemporaine',color:'#c7a6ff',x:.58,line:'Essaie de ressentir le mouvement plutôt que de le compter.'},
    {id:'hye-jin',name:'Hye-jin',role:'Street dance',color:'#ff6a8a',x:.71,line:'On remet ça quand tu veux !'},
    {id:'yu-jin',name:'Yu-jin',role:'Hip-hop / breakdance',color:'#bbf35c',x:.84,line:'Trouve ton rythme, le reste suivra.'}
  ];
  const byName=Object.fromEntries(dancers.map(d=>[d.name,d]));
  const atlas=new Image();
  function prepare(){if(!atlas.src)atlas.src='assets/studio/dancers.webp';return [atlas];}
  const lines=[
    ['Seo-jin',"Salut ! Tu dois être Hana ? Yuna m'a parlé de toi.",'sourire'],
    ['Hana',"Oui, elle m'a dit que vous cherchiez une danseuse pour le festival.",'sourire'],
    ['Seo-jin',"Exactement ! Moi, c'est Seo-jin, je dirige le studio. Viens, je te présente les filles.",'rire'],
    ['Na-ri',"Salut ! Moi, c'est Na-ri.",'ravie'],
    ['Ji-won',"Ji-won, enchantée.",'douce'],
    ['So-yeon',"Moi, c'est So-yeon. Bienvenue !",'taquine'],
    ['Hye-jin',"Hye-jin !",'ravie'],
    ['Yu-jin',"Et moi, Yu-jin.",'ravie'],
    ['Hana',"Enchantée, les filles !",'sourire'],
    ['Seo-jin',"Pour le festival, on prépare une chorégraphie qui mélange danse traditionnelle et contemporaine. On va commencer par quelques mouvements simples.",'neutre'],
    ['Hana',"Oh, je connais cet enchaînement ! Ma mère me l'avait appris.",'emue'],
    ['Seo-jin',"Parfait ! Place-toi à côté de Ji-won, écoute la musique et suis nos mouvements. Prête ?",'taquine'],
    ['Hana',"On y va !",'determinee']
  ];
  const after=[
    ['Seo-jin',"Pas mal du tout ! Ça te dirait de rejoindre le groupe pour le festival ?",'sourire'],
    ['Hana',"Oui, avec plaisir !",'sourire'],
    ['Na-ri',"Bienvenue dans l'équipe !",'ravie'],
    ['Seo-jin',"Il te faudra aussi une tenue de scène. Passe chez Seoul Style, je vais les prévenir.",'neutre'],
    ['Hana',"Merci ! À la prochaine répétition.",'sourire']
  ];
  // Les expressions des carnets et des activités viennent de la même planche que les conversations.
  const portrait=name=>window.KoreaDialogue.portrait(name);
  // Draw only the transparent, isolated sprite cells; retain true character proportions.
  function draw(ctx,d,x,foot,height,t){
    const i=dancers.indexOf(d);if(i<0)return;
    const sway=Math.sin(t*1.6+i*1.25)*1.8;
    ctx.save();ctx.translate(x,foot);
    ctx.fillStyle='#140d2480';ctx.beginPath();ctx.ellipse(0,0,height*.145,height*.035,0,0,2*Math.PI);ctx.fill();
    if(atlas.naturalWidth){
      const boundaries=[0,420,753,1090,1450,1770,2172],sx=boundaries[i],cell=boundaries[i+1]-sx;
      const scale=height/atlas.naturalHeight,w=cell*scale;
      ctx.rotate(sway*.002);ctx.drawImage(atlas,sx,0,cell,atlas.naturalHeight,-w/2,-height,w,height);
    }
    ctx.restore();
  }
  // Targets are aligned to detected transients in the existing studio soundtrack.
  const times=[2.42,3.39,4.35,5.32,6.29,7.26,8.22,9.19,10.16,11.13,12.1,13.06,14.03,15.35,16.21,16.93,17.90,18.87,19.84,20.81,21.77,22.74,23.70,24.68,25.64,26.61,27.58,28.54,29.26];
  const moves=['←','↓','↑','→'];
  const patterns=[0,1,2,3,2,1,0,3,0,2,1,3,1,2,0,0,3,2,1,0,3,3,2,1,0,2,1,3,0];
  let active=null;
  function stop(){
    if(!active)return;
    active.stop();active=null;
  }
  function rhythm(host,{slow=false,volume=0,window:margin=.22,onStep,onTime,onFinish,onCancel}){
    stop();
    const media=new Audio('assets/audio/arcade.mp3');
    media.preload='auto';media.volume=Math.max(0,Math.min(1,volume));media.playbackRate=slow?.8:1;
    const notes=times.map((at,i)=>({at,lane:patterns[i],status:null}));
    host.innerHTML='<div class="dance-stats"><span id="dance-time">0:30</span><strong id="dance-score">0 pts</strong><span id="dance-combo">Combo 0</span></div><div class="dance-track" aria-label="Piste de rythme"><div class="dance-hit"></div><div class="dance-notes"></div></div><p class="dance-feedback" aria-live="polite">Prépare-toi…</p><div class="dance-controls">'+moves.map((m,i)=>'<button type="button" class="dance-pad lane-'+i+'" data-lane="'+i+'" aria-label="Mouvement '+m+'">'+m+'</button>').join('')+'</div><p class="dance-tip">Appuie sur les flèches quand les symboles atteignent la ligne lumineuse (clavier, écran ou manette).</p>';
    let frame=0,score=0,combo=0,best=0,perfect=0,good=0,miss=0,ended=false,started=performance.now(),sync=false,attente=true,pausedAt=null,pausedTotal=0;const padHeld=[false,false,false,false];
    const rate=slow?.8:1;
    const track=host.querySelector('.dance-notes'),feedback=host.querySelector('.dance-feedback');
    // Les notes attendent la musique. Si elle tarde trop, la danse commence sans elle et garde son propre temps.
    const sansMusique=()=>{if(ended||!attente||pausedAt!==null)return;attente=false;sync=false;started=performance.now();pausedTotal=0;};
    const syncStart=()=>{
      if(ended)return;
      if(attente){attente=false;sync=true;return;}
      // Musique arrivée en cours de danse : elle se cale sur les notes, ou se tait si c'est impossible.
      media.addEventListener('seeked',()=>{if(!ended&&Math.abs(media.currentTime-clock())>.25)media.pause();},{once:true});media.currentTime=clock();
    };media.addEventListener('playing',syncStart,{once:true});
    const patience=setTimeout(sansMusique,5000);
    const clock=()=>attente?0:sync?media.currentTime:(performance.now()-started-pausedTotal-(pausedAt===null?0:performance.now()-pausedAt))/1000*rate;
    // Continue on the simulation clock if playback stops before the last cue.
    function fallback(){
      if(attente)sansMusique();
      if(ended||!sync)return;
      started=performance.now()-media.currentTime/rate*1000;
      pausedTotal=0;sync=false;
    }
    media.addEventListener('ended',fallback);
    media.addEventListener('error',fallback);
    const key=e=>{const i=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.key);if(i>=0){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)hit(i)}};
    function hit(i){
      if(ended||pausedAt!==null)return;
      const t=clock(),n=notes.filter(n=>n.status===null&&n.lane===i).sort((a,b)=>Math.abs(a.at-t)-Math.abs(b.at-t))[0];
      if(!n||Math.abs(n.at-t)>margin){combo=0;feedback.textContent='Garde le tempo';return}
      const delta=Math.abs(n.at-t);n.status='hit';const p=delta<=.05?100:delta<=.10?85:delta<=.16?65:40;
      score+=p;combo++;best=Math.max(best,combo);if(delta<=.1)perfect++;else good++;onStep?.({lane:i,score});
      feedback.textContent=delta<=.05?'Parfait !':delta<=.10?'Excellent !':delta<=.16?'Bien !':'Presque !';
      const pad=host.querySelector('[data-lane="'+i+'"]');pad?.animate([{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:180});
    }
    function visibility(){if(document.hidden){pausedAt=performance.now();media.pause()}else if(pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;if(attente)media.play().catch(sansMusique);else if(sync)media.play().catch(()=>{sync=false;started=performance.now()-media.currentTime/rate*1000;pausedTotal=0})}}
    function cleanup(){ended=true;clearTimeout(patience);window.HongdaeAudio.rehearsal(false);cancelAnimationFrame(frame);media.pause();media.removeAttribute('src');media.load();document.removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',visibility);}
    function finish(){
      cleanup();active=null;const accuracy=Math.round(score/(notes.length*100)*100);
      const rank=accuracy>=95?'S':accuracy>=85?'A':accuracy>=70?'B':accuracy>=55?'C':accuracy>=40?'D':'E';
      onFinish({score,accuracy,rank,best,perfect,good,miss});
    }
    function tick(){
      if(ended)return;
      const t=clock();onTime?.(t);
      const pad=navigator.getGamepads?.()?.find?.(p=>p?.connected);if(pad){const map=[[14,2],[13,0],[12,3],[15,1]];map.forEach((ids,i)=>{const held=ids.some(id=>pad.buttons[id]?.pressed);if(held&&!padHeld[i])hit(i);padHeld[i]=held;});}
      notes.forEach(n=>{if(n.status===null&&t>n.at+margin){n.status='miss';miss++;combo=0;feedback.textContent='Continue, tu vas y arriver !'}});
      host.querySelector('#dance-time').textContent='0:'+String(Math.max(0,Math.ceil(30-t))).padStart(2,'0');
      host.querySelector('#dance-score').textContent=score+' pts';host.querySelector('#dance-combo').textContent='Combo '+combo;
      track.innerHTML=notes.filter(n=>n.status===null&&n.at-t<2.8&&n.at-t>=-.25).map(n=>'<span class="dance-note lane-'+n.lane+'" style="left:'+(17+(n.at-t)/2.8*78)+'%">'+moves[n.lane]+'</span>').join('');
      if(t>=30){finish();return}frame=requestAnimationFrame(tick);
    }
    host.querySelectorAll('[data-lane]').forEach(p=>{p.addEventListener('pointerdown',e=>{e.preventDefault();hit(+p.dataset.lane)});p.addEventListener('click',e=>{if(e.detail===0)hit(+p.dataset.lane)})});
    document.addEventListener('keydown',key,true);document.addEventListener('visibilitychange',visibility);
    active={stop:cleanup};window.HongdaeAudio.rehearsal(true);media.play().catch(sansMusique);frame=requestAnimationFrame(tick);
  }
  window.DreamStudio={get resources(){return prepare()},dancers,byName,lines,after,portrait,draw,rhythm,stop,get active(){return !!active}};
})();
