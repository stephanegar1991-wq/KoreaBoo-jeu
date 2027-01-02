// Le prologue de Hana et le lendemain du festival, en plein écran.
// Le prologue est un film (V10.2, fait avec Codex), suivi du carton qui ramène au début du jeu, à J-3.
// Le lendemain est un récit illustré : chaque écran avance quand le joueur le décide.
(() => {
  'use strict';
  // La voix est en anglais. Les sous-titres anglais sont ceux de Codex, les français suivent le texte validé par Stefyuki.
  const FILM={image:'assets/prologue/hana.mp4',leger:'assets/prologue/hana-leger.mp4',textes:{fr:'assets/prologue/hana-fr.vtt',en:'assets/prologue/hana-en.vtt'}};
  const prologue=[{carton:true,texte:['Trois jours plus tôt…']}];
  // Mise en scène du vol. L'inconnue n'est pas nommée.
  const lendemain=[
    {image:'prologue/01',alt:'Le festival de Hongdae, tard dans la nuit',texte:['Hana est restée jusqu’à la fin.','Jusqu’à la dernière chanson, jusqu’à la dernière lanterne.']},
    {image:'prologue/24',alt:'Hana et Yuna devant le Sakura Café',texte:['Le lendemain matin, elle aide Yuna à décrocher les guirlandes.','Sa vie ordinaire a commencé.']},
    {image:'prologue/lendemain',alt:'La rue de Hongdae le matin',texte:['Au milieu des passants, une inconnue s’arrête.','Elle regarde Hana comme si elle la cherchait depuis très longtemps.']},
    {image:'prologue/lendemain',sombre:true,cadre:[1.7,'62%','85%'],alt:'La rue de Hongdae, assombrie',texte:['L’inconnue hésite.','Une épaule heurte celle de Hana. Un « pardon », à peine audible.','Quand Hana se retourne, il n’y a plus personne.']},
    {image:'prologue/20',alt:'Hana face à son reflet, la nuit',texte:['Le soir tombe sur Hongdae.','Hana n’y prête plus attention. Elle n’a plus peur de la nuit.','Puis son reflet cesse de lui ressembler.']},
    {carton:true,texte:['Elle fouille son sac. Ses poches. Son sac, encore.','La pierre blanche a disparu.']},
    {image:'prologue/23',sombre:true,alt:'Le masque rouge dans le tiroir de l’entrée',texte:['Dans le tiroir de l’entrée, le masque rouge l’attendait.']},
    {carton:true,titre:true,texte:['Fin du chapitre 1','Le festival des chamans']}
  ];

  let actif=null;
  const calme=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const source=d=>'assets/'+d.image+'.webp';
  function prepare(d){
    if(!d?.image)return Promise.resolve();
    const img=new Image();img.fetchPriority='high';img.src=source(d);return img.decode().catch(()=>{});
  }
  function jouer({diapos,nom,fin}){
    actif?.();
    const avant=document.activeElement,ecran=document.createElement('section');
    ecran.className='recit'+(diapos.length===1?' seul':'');ecran.setAttribute('role','dialog');ecran.setAttribute('aria-modal','true');ecran.setAttribute('aria-label',nom);
    ecran.innerHTML='<div class="recit-vues"></div><div class="recit-voile"></div><div class="recit-texte" aria-live="polite"></div><div class="recit-commandes"><button type="button" data-recit="retour">Retour</button><div class="recit-avance" aria-hidden="true"><i></i></div><button type="button" data-recit="passer">Passer</button><button type="button" class="primary" data-recit="suite">Continuer</button></div>';
    document.body.appendChild(ecran);
    const vues=ecran.querySelector('.recit-vues'),texte=ecran.querySelector('.recit-texte'),jauge=ecran.querySelector('.recit-avance i');
    const retour=ecran.querySelector('[data-recit="retour"]'),suite=ecran.querySelector('[data-recit="suite"]');
    let index=-1,visibles=0;
    const minuteries=new Set();
    const prechauffe=i=>prepare(diapos[i]);
    function revele(tout){
      const lignes=[...texte.children];
      if(tout){minuteries.forEach(clearTimeout);minuteries.clear();visibles=lignes.length;lignes.forEach(p=>p.classList.add('vu'));return;}
      lignes.forEach((p,i)=>{
        const montre=()=>{p.classList.add('vu');visibles=Math.max(visibles,i+1);};
        if(!i||calme?.matches)montre();else{const id=setTimeout(()=>{minuteries.delete(id);montre();},i*1050);minuteries.add(id);}
      });
    }
    function affiche(i){
      if(index>=0)window.HongdaeAudio?.touche?.('page');
      minuteries.forEach(clearTimeout);minuteries.clear();
      const d=diapos[i],precedente=diapos[index];index=i;visibles=0;
      const vue=document.createElement('div');vue.className='recit-vue'+(d.sombre?' sombre':'')+(d.carton?' carton':'');
      if(d.image){
        const cadre=document.createElement('div'),img=document.createElement('img');
        const [k,x,y]=d.cadre||[1,'50%','35%'];
        cadre.style.cssText='transform:scale('+k+');transform-origin:'+x+' '+y;img.style.objectPosition=x+' '+y;
        img.alt=d.alt||'';img.draggable=false;img.fetchPriority='high';img.src=source(d);cadre.appendChild(img);vue.appendChild(cadre);
      }
      const anciennes=[...vues.children];vues.appendChild(vue);
      const pose=()=>{vue.classList.add('vu');setTimeout(()=>anciennes.forEach(v=>v.remove()),precedente&&!calme?.matches?900:0);};
      const img=vue.querySelector('img');
      if(img)Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,2500))]).then(()=>requestAnimationFrame(pose));else requestAnimationFrame(pose);
      ecran.classList.toggle('est-carton',!!d.carton);ecran.classList.toggle('est-titre',!!d.titre);
      texte.replaceChildren(...d.texte.map(ligne=>{const p=document.createElement('p');p.textContent=window.KoreaCarnet?.typo(ligne)??ligne;return p;}));
      jauge.style.width=(i+1)/diapos.length*100+'%';retour.disabled=!i;
      suite.textContent=i===diapos.length-1?'Commencer':'Continuer';if(i===diapos.length-1&&d.titre)suite.textContent='Terminer';
      requestAnimationFrame(()=>revele(false));prechauffe(i+1);
    }
    function avance(){
      if(visibles<texte.children.length){revele(true);return;}
      if(index+1<diapos.length)affiche(index+1);else termine();
    }
    function termine(){ferme();fin?.();}
    function touche(e){
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='Tab')tourne(e,ecran);
      else if(e.key==='Escape'){e.preventDefault();if(!e.repeat)termine();}
      else if(e.key==='ArrowRight'||((e.key==='Enter'||e.key===' ')&&!document.activeElement?.matches?.('.recit button:not([data-recit="suite"])'))){e.preventDefault();if(!e.repeat)avance();}
      else if(e.key==='ArrowLeft'){e.preventDefault();if(index)affiche(index-1);}
      e.stopImmediatePropagation();
    }
    const relache=e=>{if((e.key==='Enter'||e.key===' ')&&document.activeElement===suite)e.preventDefault();e.stopImmediatePropagation();};
    function ferme(){
      minuteries.forEach(clearTimeout);window.removeEventListener('keydown',touche,true);window.removeEventListener('keyup',relache,true);
      ecran.remove();actif=null;if(avant?.isConnected&&avant.offsetParent)avant.focus?.({preventScroll:true});
    }
    ecran.addEventListener('click',e=>{
      const action=e.target.closest('[data-recit]')?.dataset.recit;
      if(action==='passer')termine();else if(action==='retour'){if(index)affiche(index-1);}else avance();
    });
    window.addEventListener('keydown',touche,true);window.addEventListener('keyup',relache,true);
    actif=ferme;affiche(0);suite.focus({preventScroll:true});
  }
  // Le focus reste dans l'écran tant qu'il est ouvert.
  function tourne(e,ecran){
    const boutons=[...ecran.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent),i=boutons.indexOf(document.activeElement);
    e.preventDefault();boutons[(i+(e.shiftKey?-1:1)+boutons.length)%boutons.length].focus();
  }

  // --- Le film ---------------------------------------------------------------------------------
  let bobine=null;
  // Un petit écran ou une connexion lente reçoit le film léger : le dessin d'origine est en 480p, rien ne s'y perd.
  function petit(){
    const c=navigator.connection;
    return Math.min(screen.width,screen.height)<600||!!c&&(c.saveData||/2g|3g/.test(c.effectiveType||''));
  }
  function charge(){
    if(bobine)return bobine;
    const v=bobine=document.createElement('video');
    v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.disablePictureInPicture=true;v.src=petit()?FILM.leger:FILM.image;
    window.KoreaPriorite?.film(v);
    for(const [langue,src] of Object.entries(FILM.textes)){
      const piste=document.createElement('track');piste.kind='subtitles';piste.srclang=langue;piste.src=src;v.appendChild(piste);
      // « hidden » : le navigateur suit les phrases, et c'est le jeu qui les écrit.
      piste.track.mode='hidden';
    }
    return v;
  }
  // Le début du film passe avant le décor de la rue. On n'attend jamais plus de trois secondes.
  function precharge(){
    const v=charge();
    return new Promise(r=>{if(v.readyState>2)return r();v.addEventListener('canplay',r,{once:true});v.addEventListener('error',r,{once:true});setTimeout(r,3000);});
  }
  const LANGUES=[['fr','Sous-titres : français'],['en','Sous-titres : anglais'],['','Sans sous-titres']];
  function projeter({nom,fin,muet=false}){
    actif?.();
    const avant=document.activeElement,v=charge(),ecran=document.createElement('section'),son=window.HongdaeAudio;
    ecran.className='recit film';ecran.setAttribute('role','dialog');ecran.setAttribute('aria-modal','true');ecran.setAttribute('aria-label',nom);
    ecran.innerHTML='<div class="film-texte"></div><p class="film-etat" role="status"></p><div class="recit-commandes"><button type="button" data-film="pause">Pause</button><div class="recit-avance" data-film="avance" aria-hidden="true"><i></i></div><button type="button" data-film="textes"></button><button type="button" data-film="passer">Passer</button></div>';
    ecran.prepend(v);document.body.appendChild(ecran);
    const q=s=>ecran.querySelector(s),texte=q('.film-texte'),etat=q('.film-etat'),pause=q('[data-film="pause"]'),choix=q('[data-film="textes"]'),barre=q('.recit-avance'),jauge=q('.recit-avance i');
    let langue=0,repos=0,attente=0,reprise=false,doigt=false,cachees=false;
    // Le film a sa propre bande-son : le reste du jeu se tait, et les réglages du son sont respectés.
    const niveau=Math.min(1,Math.max(...Object.values(son?.levels||{effects:.57}))/.57);
    v.volume=niveau;v.muted=muet||!niveau;son?.silence?.(true);

    // Les boutons s'effacent pendant le film, et reviennent au moindre geste.
    function reveille(){
      ecran.classList.remove('veille');clearTimeout(repos);
      repos=setTimeout(()=>{if(!v.paused&&!etat.textContent)ecran.classList.add('veille');},3200);
    }
    function dit(mots=''){clearTimeout(attente);etat.textContent=mots;if(mots)reveille();}
    function sousTitre(){
      const piste=[...v.textTracks].find(t=>t.language===LANGUES[langue][0]),phrase=piste?.activeCues?.[0]?.text;
      texte.lang=LANGUES[langue][0]||'fr';texte.replaceChildren();
      if(phrase){const s=document.createElement('span');s.textContent=langue?phrase:window.KoreaCarnet?.typo(phrase)??phrase;texte.appendChild(s);}
    }
    function lance(){v.play()?.catch(e=>{if(e.name==='NotAllowedError'){pause.textContent='Lancer le film';reveille();}});}
    function bascule(){
      if(v.error){const t=v.currentTime;dit();v.load();v.addEventListener('loadedmetadata',()=>{v.currentTime=t;},{once:true});lance();}
      else if(v.paused)lance();else v.pause();
      reveille();
    }
    const saute=s=>{if(v.duration)v.currentTime=Math.max(0,Math.min(v.duration-.1,v.currentTime+s));};
    v.onplaying=()=>{pause.textContent='Pause';dit();};
    v.onpause=()=>{if(!v.ended){pause.textContent='Reprendre';reveille();}};
    v.onwaiting=()=>{clearTimeout(attente);attente=setTimeout(()=>dit('Chargement du film…'),700);};
    v.onerror=()=>{pause.textContent='Réessayer';dit('Le film ne se charge pas. Réessaie, ou passe directement au jeu.');};
    v.ontimeupdate=()=>{jauge.style.width=(v.duration?v.currentTime/v.duration*100:0)+'%';};
    v.onended=()=>{ferme();jouer({diapos:prologue,nom,fin});};
    for(const t of v.textTracks)t.oncuechange=sousTitre;
    const langueSuivante=()=>{langue=(langue+1)%LANGUES.length;choix.textContent=LANGUES[langue][1];sousTitre();};
    function passe(){ferme();fin?.();}

    function touche(e){
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      reveille();
      if(e.key==='Tab')tourne(e,ecran);
      else if(e.key==='Escape'){e.preventDefault();if(!e.repeat)passe();}
      else if((e.key==='Enter'||e.key===' ')&&!document.activeElement?.matches?.('.film button:not([data-film="pause"])')){e.preventDefault();if(!e.repeat)bascule();}
      else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();saute(e.key==='ArrowRight'?10:-10);}
      e.stopImmediatePropagation();
    }
    const relache=e=>{if((e.key==='Enter'||e.key===' ')&&document.activeElement===pause)e.preventDefault();e.stopImmediatePropagation();};
    // Un autre onglet passe devant : le film attend.
    const regarde=()=>{if(document.hidden){reprise=!v.paused;v.pause();}else if(reprise){reprise=false;lance();}};
    function ferme(){
      clearTimeout(repos);clearTimeout(attente);window.removeEventListener('keydown',touche,true);window.removeEventListener('keyup',relache,true);document.removeEventListener('visibilitychange',regarde);
      for(const n of ['playing','pause','waiting','error','timeupdate','ended'])v['on'+n]=null;
      // Le navigateur rend la mémoire du film.
      v.pause();v.removeAttribute('src');v.load();bobine=null;
      ecran.remove();actif=null;son?.silence?.(false);if(avant?.isConnected&&avant.offsetParent)avant.focus?.({preventScroll:true});
    }
    ecran.addEventListener('pointerdown',e=>{doigt=e.pointerType!=='mouse';cachees=ecran.classList.contains('veille');reveille();});
    ecran.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')reveille();});
    ecran.addEventListener('click',e=>{
      const action=e.target.closest('[data-film]')?.dataset.film;
      if(action==='passer')passe();else if(action==='textes')langueSuivante();else if(action==='pause')bascule();
      else if(action==='avance'){const r=barre.getBoundingClientRect();if(v.duration)v.currentTime=Math.max(0,Math.min(.999,(e.clientX-r.left)/r.width))*v.duration;}
      // La souris met en pause. Le doigt montre ou cache d'abord les boutons.
      else if(!doigt)bascule();else if(!cachees&&!v.paused){clearTimeout(repos);ecran.classList.add('veille');}
    });
    window.addEventListener('keydown',touche,true);window.addEventListener('keyup',relache,true);document.addEventListener('visibilitychange',regarde);
    choix.textContent=LANGUES[langue][1];actif=ferme;reveille();if(v.error)v.onerror();else lance();
    pause.focus({preventScroll:true});
  }
  window.KoreaRecit={prologue,lendemain,FILM,jouer,projeter,precharge,get actif(){return !!actif;}};
})();
