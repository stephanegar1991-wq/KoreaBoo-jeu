(() => {
  'use strict';
  // Dialogue portraits are exact views of Nadia's validated reference sheets.
  const dancers=[
    {id:'seo-jin',name:'Seo-jin',role:'Directrice du studio',color:'#f5ca94',x:.19,portrait:[1130,15,132,155],crop:[405,7,221,687],line:'Prête à travailler les mouvements ?'},
    {id:'na-ri',name:'Na-ri',role:'K-pop',color:'#ff91c4',x:.32,portrait:[1147,12,128,146],crop:[387,8,165,514],line:'Tu verras, on va bien s’amuser !'},
    {id:'ji-won',name:'Ji-won',role:'Danse traditionnelle',color:'#f6c68c',x:.45,portrait:[1243,39,132,181],crop:[397,13,224,610],line:'Prends ton temps. Le geste doit rester fluide.'},
    {id:'so-yeon',name:'So-yeon',role:'Danse contemporaine',color:'#c7a6ff',x:.58,portrait:[1110,11,140,165],crop:[413,12,173,531],line:'Essaie de ressentir le mouvement plutôt que de le compter.'},
    {id:'hye-jin',name:'Hye-jin',role:'Street dance',color:'#ff6a8a',x:.71,portrait:[1150,10,124,159],crop:[391,6,209,550],line:'On remet ça quand tu veux !'},
    {id:'yu-jin',name:'Yu-jin',role:'Hip-hop / breakdance',color:'#bbf35c',x:.84,portrait:[1,685,190,333],crop:[389,7,248,653],line:'Trouve ton rythme, le reste suivra.'}
  ];
  const byName=Object.fromEntries(dancers.map(d=>[d.name,d]));
  const sheets=dancers.map(()=>new Image()),atlas=new Image();
  function prepare(){
    if(!atlas.src)atlas.src='assets/studio/dancers.png';
    sheets.forEach((img,i)=>{if(!img.src)img.src='assets/studio/'+dancers[i].id+'.png'});
    return [atlas,...sheets];
  }
  const lines=[
    ['Seo-jin',"Salut ! Tu dois être Hana ? Yuna m'a parlé de toi."],
    ['Hana',"Oui, elle m'a dit que vous cherchiez une danseuse pour le festival."],
    ['Seo-jin',"Exactement ! Moi, c'est Seo-jin, je dirige le studio. Viens, je te présente les filles."],
    ['Na-ri',"Salut ! Moi, c'est Na-ri."],
    ['Ji-won',"Ji-won, enchantée."],
    ['So-yeon',"Moi, c'est So-yeon. Bienvenue !"],
    ['Hye-jin',"Hye-jin !"],
    ['Yu-jin',"Et moi, Yu-jin."],
    ['Hana',"Enchantée, les filles !"],
    ['Seo-jin',"Pour le festival, on prépare une chorégraphie qui mélange danse traditionnelle et contemporaine. On va commencer par quelques mouvements simples."],
    ['Hana',"Oh, je connais cet enchaînement ! Ma mère me l'avait appris."],
    ['Seo-jin',"Parfait ! Place-toi à côté de Ji-won, écoute la musique et suis nos mouvements. Prête ?"],
    ['Hana',"On y va !"]
  ];
  const after=[
    ['Seo-jin',"Pas mal du tout ! Ça te dirait de rejoindre le groupe pour le festival ?"],
    ['Hana',"Oui, avec plaisir !"],
    ['Na-ri',"Bienvenue dans l'équipe !"],
    ['Seo-jin',"Il te faudra aussi une tenue de scène. Passe chez Seoul Style, je vais les prévenir."],
    ['Hana',"Merci ! À la prochaine répétition."]
  ];
  function portrait(name){
    // Yuna est cadrée dans l'illustration validée de la guirlande.
    if(name==='Yuna')return '<div class="studio-portrait" role="img" aria-label="Yuna" style="--accent:#f3b98f"><svg viewBox="248 212 268 268" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="assets/prologue/24.webp" width="1536" height="864"/></svg></div>';
    if(name==='Hana')return '<div class="studio-portrait hana-studio-portrait" role="img" aria-label="Hana Moon"></div>';
    const d=byName[name];if(!d)return '';
    const [x,y,w,h]=d.portrait;return '<div class="studio-portrait" role="img" aria-label="'+name+'" style="--portrait:url(assets/studio/'+d.id+'.png);--pw:'+w+';--ph:'+h+';--px:'+x+';--py:'+y+';--accent:'+d.color+'"><svg viewBox="'+x+' '+y+' '+w+' '+h+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="assets/studio/'+d.id+'.png" width="1536" height="1024"/></svg></div>';
  }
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
    }else{
      // While the isolated sprites load, keep the exact portrait visible as an interaction marker.
      const source=sheets[i];if(source.naturalWidth){const [sx,sy,sw,sh]=d.crop,w=height*sw/sh;ctx.drawImage(source,sx,sy,sw,sh,-w/2,-height,w,height)}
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
    let frame=0,score=0,combo=0,best=0,perfect=0,good=0,miss=0,ended=false,started=performance.now(),sync=false,pausedAt=null,pausedTotal=0;const padHeld=[false,false,false,false];
    const rate=slow?.8:1;
    const track=host.querySelector('.dance-notes'),feedback=host.querySelector('.dance-feedback');
    const syncStart=()=>{if(!ended)sync=true};media.addEventListener('playing',syncStart,{once:true});
    const clock=()=>sync?media.currentTime:(performance.now()-started-pausedTotal-(pausedAt===null?0:performance.now()-pausedAt))/1000*rate;
    // Continue on the simulation clock if playback stops before the last cue.
    function fallback(){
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
    function visibility(){if(document.hidden){pausedAt=performance.now();media.pause()}else if(pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;if(sync)media.play().catch(()=>{sync=false;started=performance.now()-media.currentTime/rate*1000;pausedTotal=0})}}
    function cleanup(){ended=true;window.HongdaeAudio.rehearsal(false);cancelAnimationFrame(frame);media.pause();media.removeAttribute('src');media.load();document.removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',visibility);}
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
    active={stop:cleanup};window.HongdaeAudio.rehearsal(true);media.play().catch(()=>{sync=false});frame=requestAnimationFrame(tick);
  }
  window.DreamStudio={get resources(){return prepare()},dancers,byName,lines,after,portrait,draw,rhythm,stop,get active(){return !!active}};
})();
