(() => {
  'use strict';
  // Le menu principal, la pause et les options : une même liste, un même pinceau, une même carte qui dit où en est l'histoire.
  // Ce fichier montre. Les actions des boutons et l'état de la partie sont dans game.js.
  const $=q=>document.querySelector(q),calme=matchMedia('(prefers-reduced-motion: reduce)');
  const propre=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const bruit=(nom,o)=>window.HongdaeAudio?.joue(nom,o);

  // --- La liste. Le pinceau repeint le choix, la pierre blanche glisse jusqu'à lui. Souris, flèches et doigt passent par le même chemin. ---
  // onglets : la liste choisit une page. Passer la souris dessus ne suffit alors pas, il faut cliquer ou utiliser les flèches.
  // aussi : des flèches en plus de haut et bas.   nom : la partie du bouton que le pinceau souligne.
  function liste(nav,{onglets=false,change,aussi={},nom=null}={}){
    const trait=document.createElement('i');trait.className='pinceau';trait.setAttribute('aria-hidden','true');trait.innerHTML='<b></b><u></u>';nav.prepend(trait);
    const boutons=()=>[...nav.querySelectorAll('button')].filter(b=>!b.hidden&&!b.disabled);
    let choisi=null;
    function pose(){
      if(!choisi?.offsetHeight)return;
      const n=nom?choisi.querySelector(nom):choisi,[x,y]=n===choisi?[0,0]:[choisi.offsetLeft,choisi.offsetTop];
      for(const [k,v] of [['--x',x+n.offsetLeft],['--y',y+n.offsetTop],['--l',n.offsetWidth],['--h',n.offsetHeight]])trait.style.setProperty(k,v+'px');
    }
    function vise(b,{muet=false,focus=true}={}){
      if(!b)return;
      const change_=b!==choisi,premier=!choisi;
      if(change_){
        choisi?.classList.remove('au-choix');choisi=b;b.classList.add('au-choix');
        if(onglets)for(const x of nav.querySelectorAll('button')){x.setAttribute('aria-selected',String(x===b));x.tabIndex=x===b?0:-1;}
      }
      pose();
      if(focus&&document.activeElement!==b)b.focus({preventScroll:true});
      if(!change_)return;
      if(!calme.matches)trait.firstChild.animate([{clipPath:'inset(-30% 100% -30% -5%)'},{clipPath:'inset(-30% -10% -30% -5%)'}],{duration:premier?420:240,easing:'cubic-bezier(.2,.7,.3,1)'});
      if(!muet&&!premier)bruit('pinceau-doux',{vol:.8});
      change?.(b,premier);
    }
    nav.addEventListener('focusin',e=>{const b=e.target.closest('button');if(b&&boutons().includes(b))vise(b);});
    // Safari ne donne pas le focus au bouton que l'on touche : le clic choisit aussi.
    nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&boutons().includes(b))vise(b,{focus:false});},true);
    if(!onglets)nav.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('button');if(b&&b!==choisi&&boutons().includes(b))vise(b);});
    nav.addEventListener('keydown',e=>{
      const l=boutons(),i=l.indexOf(choisi),vers={ArrowDown:(i+1)%l.length,ArrowUp:(i-1+l.length)%l.length,Home:0,End:l.length-1}[aussi[e.key]||e.key];
      if(vers===undefined||!l.length)return;
      e.preventDefault();e.stopPropagation();vise(l[vers]);
    });
    if('ResizeObserver' in window)new ResizeObserver(pose).observe(nav);
    document.fonts?.ready.then(pose);
    return {vise,pose,boutons,get choisi(){return choisi;},reprend:()=>vise(boutons().includes(choisi)?choisi:boutons()[0]),
      // Plus rien n'est choisi : le pinceau s'efface.
      oublie(){choisi?.classList.remove('au-choix');choisi=null;trait.style.setProperty('--l','0px');trait.style.setProperty('--h','0px');}};
  }

  // --- La lune se remplit avec l'histoire : nouvelle au début, pleine et rouge après le spectacle. f va de 0 à 1. ---
  function lune(f){
    f=Math.max(0,Math.min(1,f));
    const rx=(9*Math.abs(1-2*f)).toFixed(2),pleine=f>=1,clair=pleine?'#ff6a55':'#ffe9c6';
    return `<svg class="lune" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="9" fill="#3b2150"/>${f>.01?`<path d="M0-9A9 9 0 0 1 0 9A${rx} 9 0 0 ${f>.5?1:0} 0-9Z" fill="${clair}"/>`:''}<circle r="9.700" fill="none" stroke="${pleine?'#ffb39c':'#f1cfff'}" stroke-width=".8" opacity=".7"/></svg>`;
  }
  const heure=h=>{const m=Math.round(h*60);return Math.floor(m/60)+'\u00a0h'+(m%60?'\u00a0'+String(m%60).padStart(2,'0'):'');};
  // Où en est l'histoire : le lieu en image, le jour et l'heure, la mission suivie, et la lune qui se remplit.
  function carte(s,grande=false){
    const temps=[`<b>${propre(s.moment)}</b>`,...(s.heure===null?[]:[heure(s.heure)]),propre(s.lieu)].join(' <i>·</i> ');
    return `<div class="carte-vue" style="background-image:url(assets/loading/${s.vue}.webp)"></div><div class="carte-texte"><p class="carte-temps">${temps}</p>
<strong>${propre(s.titre)}</strong><p class="carte-suite">${propre(s.suite)}</p><p class="carte-lune">${lune(s.faites/s.total)}<span>${s.faites} étape${s.faites>1?'s':''} sur ${s.total}</span></p>${grande&&s.poche?`<p class="carte-poche">${s.poche}</p>`:''}</div>`;
  }
  const fiche=(image,temps,titre,suite)=>`<div class="carte-vue ${image.classe||''}" style="background-image:url(${image.url})"></div><div class="carte-texte"><p class="carte-temps"><b>${propre(temps)}</b></p><strong>${propre(titre)}</strong><p class="carte-suite">${propre(suite)}</p></div>`;

  // --- Le menu principal ---
  function titre(situation){
    const welcome=$('#welcome'),apercu=$('#apercu'),art=window.HanaWelcome,H=window.KoreaHeroines;
    // heroine : celle que l'image éclaire. choisir : le premier écran, où les trois sont là et où l'on n'a encore pris personne.
    let etat=null,montre=null,heroine=null,choisir=false;
    // À côté de la liste, une carte montre ce que le choix va ouvrir.
    const vues={
      bientot:()=>{const h=H.de(heroine);return fiche({url:h.vue},h.lieu,h.nom,h.phrase).replace(/<\/div>$/,`<p class="carte-lune"><i class="pierre" style="--de:var(--pierre-${h.pierre})"></i><span>Son histoire se prépare</span></p></div>`);},
      play:()=>etat.nouvelle?fiche({url:'assets/prologue/hana-nuit.webp'},'Séoul · Hongdae','L’histoire de Hana','Un film d’ouverture, puis trois jours pour préparer le festival.'):carte(etat),
      partiePrecedente:()=>fiche({url:'assets/loading/hongdae.webp'},'Gardée de côté','Ta partie précédente','Reprends l’histoire là où tu l’avais laissée.'),
      newGameButton:()=>fiche({url:'assets/prologue/hana-nuit.webp'},'Depuis le début','Nouvelle partie','L’histoire repart du prologue. Ta partie actuelle reste gardée de côté.'),
      prologueButton:()=>fiche({url:'assets/prologue/affiche.webp'},'Film · 5 min','Le prologue de Hana','Revois l’ouverture de l’histoire.'),
      titrePersonnage:()=>fiche({url:'assets/hana/hero-jacket.webp',classe:'buste'},etat.nom,'Ton personnage','Nom, tenue, coiffure et teint.'),
      setup:()=>fiche({url:'assets/hana/lune-rouge.webp',classe:'astre'},'Réglages','Options','Son, image, texte et commandes.')
    };
    const choix=liste($('#titreListe'),{change(b,premier){art?.eclat?.();affiche(b.id,premier);}});
    // --- Les trois vies. Une seule lumière : elle va sur celle que l'on montre, et les deux autres s'assombrissent. ---
    const pierre=h=>`<i class="pierre" style="--de:var(--pierre-${h.pierre})" aria-hidden="true"></i>`;
    $('#vies').innerHTML=H.liste.map(h=>`<button type="button" data-heroine="${h.id}">${pierre(h)}<span class="nom-vie">${h.prenom}</span><small lang="ko" aria-hidden="true">${h.coreen}</small><em>${h.lieu}${h.prete?'':' · Bientôt'}</em><q>${h.phrase}</q></button>`).join('');
    $('#pierres').innerHTML=H.liste.map(h=>`<button type="button" data-heroine="${h.id}" aria-label="${h.nom}" title="${h.nom}">${pierre(h)}</button>`).join('');
    const vies=liste($('#vies'),{nom:'.nom-vie',aussi:{ArrowRight:'ArrowDown',ArrowLeft:'ArrowUp'},change(b){eclaire(b.dataset.heroine);}});
    function eclaire(id){
      const h=H.de(id);heroine=id;welcome.dataset.heroine=id||'';art?.heroine?.(id);art?.eclat?.();
      if(h&&choisir){const p=$('#presentation');p.innerHTML=`<strong>${h.nom}</strong><b>${h.lieu}${h.prete?'':' · Bientôt'}</b><p>${h.phrase}</p>`;if(!calme.matches)p.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});}
    }
    // Le premier écran. Les trois sont éclairées pareil tant que le joueur n'en montre aucune.
    function demande(){
      choisir=true;welcome.dataset.ecran='choix';$('#question').hidden=$('#vies').hidden=false;$('#heroine').hidden=$('#titreListe').hidden=apercu.hidden=true;
      $('#titreCoreen').textContent='세 사람의 이야기';$('#titreLieu').textContent='Trois vies';$('#motHeroine').textContent='Choisir';$('#presentation').textContent='';
      vies.oublie();eclaire(null);
    }
    // Le menu d'une héroïne : ses boutons, sa carte, la couleur de sa pierre.
    function entre(id,muet){
      const h=H.de(id),change=choisir||id!==heroine;
      choisir=false;welcome.classList.remove('montre-heroine');welcome.dataset.ecran='menu';$('#question').hidden=$('#vies').hidden=true;$('#heroine').hidden=$('#titreListe').hidden=apercu.hidden=false;
      $('#titreCoreen').textContent=h.lieuCoreen;$('#titreLieu').textContent=h.lieu;$('#motHeroine').textContent='Héroïne';$('#heroineNom').textContent=h.nom;
      for(const b of $('#pierres').children)b.setAttribute('aria-pressed',String(b.dataset.heroine===id));
      try{H.suit(localStorage,id);}catch{}
      eclaire(id);rafraichit();choix.vise(h.prete?$('#play'):$('#bientot'),{muet:true});
      if(change&&!muet){
        bruit('pinceau-doux',{vol:.8});
        if(!calme.matches)for(const n of [$('#heroineNom'),$('#titreListe'),apercu])n.animate([{opacity:0,translate:'-10px 0'},{opacity:1,translate:'0 0'}],{duration:300,easing:'cubic-bezier(.2,.75,.3,1)'});
      }
    }
    const passe=pas=>entre(H.voisine(heroine,pas));
    $('#vies').addEventListener('click',e=>{const b=e.target.closest('button');if(b)entre(b.dataset.heroine);});
    $('#pierres').addEventListener('click',e=>{const b=e.target.closest('button');if(b)entre(b.dataset.heroine);});
    $('#heroineAvant').onclick=()=>passe(-1);$('#heroineApres').onclick=()=>passe(1);
    // « Bientôt » ne mène nulle part : sa carte répond.
    $('#bientot').onclick=()=>{art?.eclat?.();if(!calme.matches)apercu.animate([{scale:1},{scale:1.03},{scale:1}],{duration:320,easing:'ease-out'});};
    // L'image se clique aussi : on montre quelqu'un, on le choisit.
    const cadre=art?.image?.parentNode,contours=window.Path2D?Object.entries(H.formes).map(([id,d])=>[id,new Path2D(d)]):[],plume=document.createElement('canvas').getContext?.('2d');
    function montree(e){
      if(!cadre||!plume||e.target.closest('button,a,.carte'))return null;
      const r=cadre.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1670,y=(e.clientY-r.top)/r.height*941;
      return contours.find(([,c])=>plume.isPointInPath(c,x,y))?.[0]||null;
    }
    welcome.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return;
      const id=montree(e);welcome.classList.toggle('montre-heroine',!!id&&(choisir||id!==heroine));
      if(id&&choisir&&id!==heroine)vies.vise($('#vies').querySelector(`[data-heroine=${id}]`));
    });
    // Un doigt glissé sur l'image passe à la suivante, comme une page que l'on tourne.
    let depart=null,glisse=0;
    welcome.addEventListener('pointerdown',e=>{depart=e.pointerType==='mouse'||!e.isPrimary?null:[e.clientX,e.clientY];});
    welcome.addEventListener('pointerup',e=>{
      if(!depart||!e.isPrimary)return;const dx=e.clientX-depart[0],dy=e.clientY-depart[1];depart=null;
      if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.5)return;
      glisse=e.timeStamp;const pas=dx<0?1:-1;
      if(!choisir)passe(pas);else vies.vise($('#vies').querySelector(`[data-heroine=${heroine?H.voisine(heroine,pas):'hana'}]`));
    });
    welcome.addEventListener('pointercancel',()=>{depart=null;});
    welcome.addEventListener('click',e=>{
      if(e.timeStamp-glisse<350){e.preventDefault();e.stopPropagation();return;}
      const id=montree(e);if(id&&(choisir||id!==heroine))entre(id);
    },true);
    // Entrée gardée enfoncée choisit une héroïne, sans lancer aussitôt sa partie.
    welcome.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.repeat)e.preventDefault();});
    function fleche(e){
      const pas={ArrowRight:1,ArrowLeft:-1}[e.key];if(!pas||choisir)return false;
      e.preventDefault();if(!e.repeat)passe(pas);return true;
    }
    welcome.addEventListener('keydown',fleche);
    function affiche(id,direct){
      const html=vues[id]?.();if(!html||html===montre)return;
      montre=html;apercu.innerHTML=html;
      if(!direct&&!calme.matches)for(const n of apercu.children)n.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
    }
    function met(id,texte,coreen){const b=$('#'+id);b.querySelector('span').textContent=texte;b.querySelector('small').textContent=coreen;}
    function rafraichit(){
      etat=situation();
      const prete=!!H.de(heroine)?.prete;
      met('play',etat.nouvelle?'Commencer':'Continuer',etat.nouvelle?'시작하기':'이어하기');
      $('#bientot').hidden=prete;$('#play').hidden=$('#titrePersonnage').hidden=!prete;
      $('#newGameButton').hidden=$('#prologueButton').hidden=!prete||etat.nouvelle;
      $('#partiePrecedente').hidden=!(prete&&etat.nouvelle&&etat.ancienne);
      if(choix.choisi)affiche(choix.choisi.id,true);
    }
    // Le numéro de la version, lu dans la page : utile pour savoir si l'on joue bien à la dernière.
    $('#version').textContent='Version '+Math.max(0,...[...document.querySelectorAll('script[src*="?v="],link[href*="?v="]')].map(n=>+(n.src||n.href).split('?v=')[1]||0));
    // La caméra suit un peu la souris : les pétales proches bougent plus que le décor.
    welcome.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=welcome.getBoundingClientRect();art?.regarde?.((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1);});
    welcome.addEventListener('pointerleave',()=>art?.regarde?.(0,0));
    return {
      // Une histoire neuve, et personne de choisi : le jeu demande. Sinon il se rouvre sur la dernière héroïne jouée.
      montre(){
        etat=situation();let id=null;try{id=H.suivie(localStorage);}catch{}
        if(id||!etat.nouvelle)entre(id||'hana',true);else demande();
      },
      rafraichit(){if(!choisir)rafraichit();},
      reprend(){if(!choisir)choix.reprend();else if(heroine)vies.reprend();},
      // Une touche arrivée hors du menu : après un clic à côté, ou au tout premier écran.
      touche(e){
        if(fleche(e))return;
        if(choisir){if(!heroine)vies.vise($('#vies [data-heroine=hana]'));else vies.reprend();}else choix.reprend();
        e.preventDefault();
      },
      // La lumière de la pierre s'ouvre sur la rue. Le joueur peut déjà marcher.
      lueur(){
        if(calme.matches)return;
        const n=document.createElement('div');n.className='lueur';n.setAttribute('aria-hidden','true');$('.stage').append(n);
        n.animate([{opacity:1},{opacity:.72,offset:.25},{opacity:0}],{duration:900,easing:'ease-out'}).finished.then(()=>n.remove(),()=>n.remove());
      }
    };
  }

  // --- La pause et les options ---
  const pages={ongletSon:'optionsSon',ongletImage:'optionsImage',ongletJeu:'optionsJeu',ongletCommandes:'optionsCommandes'};
  function pause(situation){
    const menu=$('#menu'),panneau=$('#optionsPanneau'),boite=$('#pauseCarte');
    const choix=liste($('#pauseListe')),onglets=liste($('#optionsListe'),{onglets:true,change(b){for(const [o,p] of Object.entries(pages))$('#'+p).hidden=o!==b.id;panneau.scrollTop=0;}});
    let options=false,duTitre=false;
    function va(oui,muet){
      options=oui;menu.classList.toggle('en-options',oui);
      $('#pauseListe').hidden=boite.hidden=oui;$('#optionsListe').hidden=panneau.hidden=$('#optionsRetour').hidden=!oui;
      $('#menuTitre').textContent=oui?'Options':'Pause';$('#menuCoreen').textContent=oui?'설정':'잠시 멈춤';
      if(oui)onglets.vise(onglets.choisi||$('#ongletSon'),{muet});else choix.vise(muet?$('#resume'):$('#optionsButton'),{muet:true});
    }
    // Échap et Retour remontent d'un cran : des options à la pause, puis au jeu.
    function recule(){window.HongdaeAudio?.touche('clic');if(options&&!duTitre)va(false);else menu.close();}
    $('#optionsButton').onclick=()=>va(true);$('#optionsRetour').onclick=recule;
    menu.addEventListener('keydown',e=>{
      // La touche s'arrête ici : sinon le jeu la recevrait aussi, et rouvrirait le menu aussitôt fermé.
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!e.repeat)recule();}
      else if(e.key==='ArrowRight'&&e.target.closest('#optionsListe')){e.preventDefault();panneau.querySelector('section:not([hidden]) :is(button,input,select):not([hidden])')?.focus();}
    });
    menu.addEventListener('cancel',e=>{e.preventDefault();recule();});
    // Une valeur se change aussi avec deux flèches : plus simple qu'une liste à dérouler.
    for(const c of menu.querySelectorAll('.pas-a-pas')){
      const s=c.querySelector('select');
      for(const b of c.querySelectorAll('button'))b.onclick=()=>{const n=s.options.length;s.selectedIndex=(s.selectedIndex+(b.className==='moins'?-1:1)+n)%n;s.dispatchEvent(new Event('change'));};
    }
    return {
      ouvre(titre){
        duTitre=titre;menu.classList.toggle('du-titre',titre);
        if(!titre)boite.innerHTML=carte(situation(),true);
        menu.showModal();va(titre,true);
      },
      recule,get options(){return options;}
    };
  }
  window.KoreaAccueil={liste,lune,heure,carte,titre,pause,pages};
})();
