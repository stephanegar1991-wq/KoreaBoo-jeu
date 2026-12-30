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
  // dosAtlas : les mêmes danseuses vues de dos, pour le grand miroir du studio (Tests/decors-troupe-dos.cjs).
  const face=new Image(),dosAtlas=new Image();
  function prepare(){if(!face.src){face.src='assets/studio/dancers.webp';dosAtlas.src='assets/studio/dancers-dos.webp';}return [face,dosAtlas];}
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
  // La planche des danseuses : où commence chaque dessin, et le milieu de ses pieds.
  const deFace={cases:[0,420,753,1090,1450,1770,2172],appuis:[211,170,160,182,158,202]},deDos={cases:[0,224,443,678,901,1114,1311],appuis:[111,106,128,110,110,105]};
  // Même lumière, même ombre et même reflet que Hana. corps et dir viennent d'interieurs.js.
  function draw(ctx,d,x,foot,height,lumiere,{dir=1,corps}={},dos=false){
    const i=dancers.indexOf(d),atlas=dos?dosAtlas:face,{cases,appuis}=dos?deDos:deFace;if(i<0||!atlas.naturalWidth)return;
    const {hauteur,...forme}=window.KoreaStreetLife.souple(ctx,atlas,[cases[i],0,cases[i+1]-cases[i],atlas.naturalHeight,appuis[i]],height,corps);
    window.KoreaStreetLife.figure(ctx,'service',0,x,foot,hauteur,dir,0,0,{...lumiere,...forme});
  }
  // Targets are aligned to detected transients in the existing studio soundtrack.
  const moves=['←','↓','↑','→'];
  // Les pas, les points, l'énergie et l'aide des amies sont dans danse.js.
  let active=null;
  function stop(){
    if(!active)return;
    active.stop();active=null;
  }
  function rhythm(host,{slow=false,volume=0,window:margin=.22,aides=[],eclairs=0,onStep,onTime,onFinish,onCancel}){
    stop();
    const media=new Audio('assets/audio/arcade.mp3');
    media.preload='auto';media.volume=Math.max(0,Math.min(1,volume));media.muted=!volume;media.playbackRate=slow?.8:1;
    const danse=window.KoreaDanse.creer({marge:margin,aides,eclairs}),notes=danse.pas;
    host.innerHTML='<div class="dance-stats"><span id="dance-time">0:30</span><strong id="dance-score">0 pts</strong><span id="dance-combo">Combo 0</span><span id="dance-eclairs" role="img"></span>'+(aides.length?'<span class="dance-amies" role="group" aria-label="Avec toi : '+aides.join(' et ')+'">'+aides.map(nom=>'<i data-aide="'+nom+'">'+portrait(nom)+'</i>').join('')+'</span>':'')+'</div><div class="dance-track" aria-label="Piste de rythme"><div class="dance-hit"></div><div class="dance-notes"></div></div><p class="dance-feedback" aria-live="polite">Prépare-toi…</p><div class="dance-controls">'+moves.map((m,i)=>'<button type="button" class="dance-pad lane-'+i+'" data-lane="'+i+'" aria-label="Mouvement '+m+'">'+m+'</button>').join('')+'</div><p class="dance-tip">Appuie sur les flèches quand les symboles atteignent la ligne lumineuse (clavier, écran ou manette).</p>';
    let frame=0,ended=false,montree=-1,started=performance.now(),sync=false,attente=true,pausedAt=null,pausedTotal=0,jouait=false;const padHeld=[false,false,false,false];
    const rate=slow?.8:1;
    const track=host.querySelector('.dance-notes'),feedback=host.querySelector('.dance-feedback'),pads=[...host.querySelectorAll('[data-lane]')],jauge=host.querySelector('#dance-eclairs');
    const peintEclairs=()=>{jauge.innerHTML=window.KoreaBoutique.rangee(danse.eclairs,eclairs);jauge.setAttribute('aria-label','Énergie : '+danse.eclairs);};peintEclairs();
    // Le portrait d'une amie s'illumine quand elle aide Hana.
    const salue=nom=>host.querySelector('[data-aide="'+nom+'"]')?.animate?.([{transform:'none',filter:'none'},{transform:'scale(1.28)',filter:'brightness(1.5) drop-shadow(0 0 7px #ffd98a)',offset:.3},{transform:'none',filter:'none'}],{duration:620,easing:'ease-out'});
    const secours={rate:'Continue, tu vas y arriver !',eclair:'Ton énergie rattrape ce pas !',Yuna:'Yuna crie ton nom : pas rattrapé !','Yu-jin':'Yu-jin s’élance : +'+window.KoreaDanse.valeurs.figure+' points !'};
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
    // La danse prend la main au clavier : une barre d'espace nerveuse ne ferme pas la fiche.
    host.tabIndex=-1;host.style.outline='none';setTimeout(()=>{if(!ended)host.focus({preventScroll:true});},0);
    const key=e=>{if(e.key===' '&&e.target===host)e.preventDefault();const i=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.key);if(i>=0){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)hit(i)}};
    function hit(i){
      if(ended||pausedAt!==null)return;
      const r=danse.frappe(i,clock());
      const son=window.HongdaeAudio;
      if(!r){feedback.textContent='Garde le tempo';son.joue('tape');return}
      const delta=r.ecart;
      // Un pas parfait claque des doigts, un pas juste tape dans les mains : on entend sa précision sans regarder.
      if(r.pas.double||delta<=.05)son.joue('snap');if(r.pas.double||delta>.05)son.joue('clap',{vol:delta<=.10?1:delta<=.16?.8:.5});if(r.aide)son.joue('amis',{vol:.6});
      onStep?.({lane:i,score:danse.score});if(r.aide)salue(r.aide);
      feedback.textContent=r.pas.double?'Pas étoile !':delta<=.05?'Parfait !':delta<=.10?'Excellent !':delta<=.16?'Bien !':'Presque !';
      const pad=host.querySelector('[data-lane="'+i+'"]');pad?.animate([{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:180});
    }
    function visibility(){if(document.hidden){pausedAt=performance.now();jouait=!media.paused;media.pause()}else if(pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;if(attente)media.play().catch(sansMusique);else if(sync)media.play().catch(()=>{sync=false;started=performance.now()-media.currentTime/rate*1000;pausedTotal=0});else if(jouait){media.currentTime=clock();media.play().catch(()=>{});}}}
    function cleanup(){ended=true;clearTimeout(patience);window.HongdaeAudio.rehearsal(false);cancelAnimationFrame(frame);media.pause();media.removeAttribute('src');media.load();document.removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',visibility);}
    function finish(){
      cleanup();active=null;const accuracy=danse.precision();
      const rank=accuracy>=95?'S':accuracy>=85?'A':accuracy>=70?'B':accuracy>=55?'C':accuracy>=40?'D':'E';
      onFinish({score:danse.score,accuracy,rank,best:danse.best,perfect:danse.perfect,good:danse.good,miss:danse.miss,apports:danse.apports,rattrapes:eclairs-danse.eclairs});
    }
    function tick(){
      if(ended)return;
      const t=clock();onTime?.(t);
      const pad=navigator.getGamepads?.()?.find?.(p=>p?.connected);if(pad){const map=[[14,2],[13,0],[12,3],[15,1]];map.forEach((ids,i)=>{const held=ids.some(id=>pad.buttons[id]?.pressed);if(held&&!padHeld[i])hit(i);padHeld[i]=held;});}
      for(const fait of danse.avance(t)){feedback.textContent=secours[fait];if(fait==='eclair')peintEclairs();else if(fait!=='rate')salue(fait);window.HongdaeAudio.joue(fait==='rate'?'sourd':fait==='eclair'?'energie':'amis',{vol:fait==='rate'?.4:.6});if(fait!=='rate')onStep?.({lane:null,score:danse.score});}
      // Seo-jin montre la touche à l'instant où il faut appuyer.
      const guide=notes.find(n=>n.status===null&&danse.montre(n)&&Math.abs(n.at-t)<.17)?.lane??-1;
      if(guide!==montree){pads[montree]?.classList.remove('montre');pads[guide]?.classList.add('montre');montree=guide;}
      host.querySelector('#dance-time').textContent='0:'+String(Math.max(0,Math.ceil(30-t))).padStart(2,'0');
      host.querySelector('#dance-score').textContent=danse.score+' pts';host.querySelector('#dance-combo').textContent='Combo '+danse.combo;
      track.innerHTML=notes.filter(n=>n.status===null&&n.at-t<2.8&&n.at-t>=-.25).map(n=>'<span class="dance-note lane-'+n.lane+(n.double?' double':danse.doux(n)?' doux':'')+'" style="left:'+(17+(n.at-t)/2.8*78)+'%">'+moves[n.lane]+'</span>').join('');
      if(t>=30){finish();return}frame=requestAnimationFrame(tick);
    }
    host.querySelectorAll('[data-lane]').forEach(p=>{p.addEventListener('pointerdown',e=>{e.preventDefault();hit(+p.dataset.lane)});p.addEventListener('click',e=>{if(e.detail===0)hit(+p.dataset.lane)})});
    document.addEventListener('keydown',key,true);document.addEventListener('visibilitychange',visibility);
    active={stop:cleanup};window.HongdaeAudio.rehearsal(true);media.play().catch(sansMusique);frame=requestAnimationFrame(tick);
  }
  window.DreamStudio={get resources(){return prepare()},dancers,byName,lines,after,portrait,draw,rhythm,stop,get active(){return !!active}};
})();
