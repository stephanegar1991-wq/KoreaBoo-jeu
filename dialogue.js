// Conversations en « visual novel » : grands personnages, texte qui s'écrit, choix, historique, lecture automatique.
// game.js et chapitre.js donnent les répliques et les boutons. Ce fichier ne s'occupe que de la mise en scène.
(() => {
  'use strict';
  const Commerce=window.KoreaCommercants;
  const calme=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const cle='koreaboo-dialogue';

  // --- Personnages ----------------------------------------------------------
  // Chaque pose : [fichier, axe de la tête sur la largeur de l'image, taille par rapport à un corps entier].
  // Pour donner un dessin dédié à quelqu'un, il suffit de changer sa ligne ici.
  const troupe=(id,axe)=>[['dialogue/'+id,axe,.76]];
  const fixes={
    'Hana':{couleur:'#eebcff',poses:[['dialogue/hana',.533,.5]]},
    'Yuna':{couleur:'#f6c096',role:'Barista',poses:Commerce.poses('yuna')},
    'Seo-jin':{couleur:'#f5ca94',role:'Directrice du studio',poses:troupe('seo-jin',.46)},
    'Na-ri':{couleur:'#ff9fcb',role:'K-pop',poses:troupe('na-ri',.448)},
    'Ji-won':{couleur:'#f6c68c',role:'Danse traditionnelle',poses:troupe('ji-won',.458)},
    'So-yeon':{couleur:'#cdb0ff',role:'Danse contemporaine',poses:troupe('so-yeon',.468)},
    'Hye-jin':{couleur:'#ff8fa6',role:'Street dance',poses:troupe('hye-jin',.486)},
    'Yu-jin':{couleur:'#c8f27a',role:'Hip-hop / breakdance',poses:troupe('yu-jin',.52)}
  };
  // Les commerçants viennent de commercants.js : chacun a sa propre silhouette, la même que dans sa boutique.
  // Autres silhouettes que le joueur peut choisir pour Hana.
  const avatars={
    coat:[['dialogue/avatar-coat',.464,1],['dialogue/avatar-coat-2',.403,1]],tan:[['dialogue/avatar-tan',.614,1],['dialogue/avatar-tan-2',.557,1]],
    sage:[['dialogue/avatar-sage',.568,1],['dialogue/avatar-sage-2',.446,1]],coal:[['dialogue/avatar-coal',.539,1],['dialogue/avatar-coal-2',.447,1]]
  };
  const tenues={'lune-mystique':.485,'cinq-couleurs':.526,'voile-defunts':.474};
  // Le costume de chaque danseuse, assorti à celui de Hana. Seo-jin dirige la troupe : elle garde ses habits.
  const tenuesTroupe={
    'Na-ri':{'lune-mystique':.606,'cinq-couleurs':.457,'voile-defunts':.531},'Ji-won':{'lune-mystique':.534,'cinq-couleurs':.521,'voile-defunts':.531},
    'So-yeon':{'lune-mystique':.528,'cinq-couleurs':.541,'voile-defunts':.553},'Hye-jin':{'lune-mystique':.536,'cinq-couleurs':.513,'voile-defunts':.524},
    'Yu-jin':{'lune-mystique':.504,'cinq-couleurs':.453,'voile-defunts':.511}
  };

  // --- Expressions ----------------------------------------------------------
  // Une ligne de visages.webp par personnage, dans l'ordre des colonnes.
  const visages={
    'Hana':'neutre determinee sourire emue pensive inquiete douce',
    'Yuna':'sourire rire pensive',
    'Seo-jin':'neutre sourire rire surprise colere pensive douce inquiete taquine',
    'Na-ri':'neutre sourire rire surprise colere pensive douce inquiete taquine',
    'Ji-won':'neutre sourire rire surprise colere pensive douce inquiete taquine',
    'So-yeon':'neutre sourire rire surprise colere pensive douce inquiete taquine',
    'Hye-jin':'neutre sourire rire surprise colere pensive douce inquiete taquine',
    'Yu-jin':'neutre sourire rire surprise colere pensive douce inquiete taquine'
  };
  for(const nom of Object.keys(visages))visages[nom]=visages[nom].split(' ');
  const COLONNES=9,RANGS=8;
  // Quand une expression n'a pas été dessinée, la plus proche la remplace.
  const proches={
    neutre:'sourire',sourire:'ravie douce fiere rire',rire:'ravie sourire',ravie:'rire sourire',douce:'emue sourire',emue:'douce triste pensive',
    pensive:'inquiete douce',inquiete:'triste pensive surprise',triste:'inquiete pensive',surprise:'inquiete pensive',timide:'rire sourire',
    taquine:'sourire rire',fiere:'taquine sourire ravie',determinee:'fiere colere',colere:'determinee pensive',crie:'rire sourire'
  };
  const signes={surprise:'!',crie:'!',rire:'♪',ravie:'♪',pensive:'…',inquiete:'…',emue:'♥',timide:'♥'};
  // Sans indication, le ton se lit dans la phrase.
  const devine=texte=>/…/.test(texte)?'pensive':/!\s*»?\s*$/.test(texte)?'sourire':'neutre';
  function visage(nom,humeur='neutre'){
    const liste=visages[nom],choix=[humeur,...(proches[humeur]||'').split(' '),'neutre','sourire'].find(h=>liste.includes(h));
    return [Math.max(0,liste.indexOf(choix)),Object.keys(visages).indexOf(nom)];
  }
  const cadrage=([colonne,rang])=>'background-position:'+(colonne/(COLONNES-1)*100).toFixed(3)+'% '+(rang/(RANGS-1)*100).toFixed(3)+'%';
  const joyeux=ton=>['sourire','rire','ravie'].includes(ton),songeur=ton=>['pensive','inquiete','triste'].includes(ton);
  // dessins : poses d'un commerçant ou de la silhouette du joueur, dont le visage est pris directement sur son dessin.
  function portrait(nom,humeur,dessins){
    const debut='<div class="studio-portrait ',titre='" role="img" aria-label="'+nom+'" style="--accent:'+(fixes[nom]?.couleur||'#e0a9db');
    if(!dessins)return debut+'visage'+titre+';'+cadrage(visage(nom,humeur))+'"></div>';
    const [fichier,axe]=dessins[joyeux(humeur)?dessins.length-1:0];
    return debut+'visage-seul'+titre+'"><img alt="" src="assets/'+fichier+'.webp" style="--axe:'+axe+'"></div>';
  }

  // --- Réglages -------------------------------------------------------------
  const vitesses={lente:27,normale:48,rapide:100,directe:0};
  const reglage={vitesse:calme?.matches?'directe':'normale'};
  try{const v=JSON.parse(localStorage.getItem(cle)||'{}').vitesse;if(v in vitesses)reglage.vitesse=v;}catch{}

  // --- Scène ----------------------------------------------------------------
  let api=null,vue=null,actif=false,pret=false,pretA=0,auto=false,passe=false,image=0,suite=0,ordre=0,regard=0,visagesVus=0,parleur=null;
  let phrase='',voix=null,places=[null,null];
  const silhouettes=new Map(),connus=new Set(),journal=[];
  const $=s=>vue.querySelector(s),fiche=s=>api.sheet.querySelector(s);
  const boutons=()=>[...fiche('#sheetActions').children];
  // Seules les simples suites s'enchaînent sans le joueur. Une réponse de Hana attend toujours son geste.
  const enchaine=()=>{const b=boutons();return b.length===1&&b[0].textContent==='Continuer';};

  function silhouette(id,poses,retourne){
    if(!silhouettes.has(id)){
      const n=document.createElement('div');n.className='vn-perso'+(retourne?' retourne':'');
      n.innerHTML='<div class="vn-corps">'+poses.map(()=>'<img alt="" draggable="false" decoding="async">').join('')+'</div><i class="vn-signe"></i>';
      [...n.querySelectorAll('img')].forEach((img,i)=>{
        const [fichier,axe,taille]=poses[i];
        img.style.cssText='--axe:'+axe+';--taille:'+taille;img.onload=()=>img.classList.add('chargee');img.src='assets/'+fichier+'.webp';
        // Les paupières de cette pose, à leur place exacte sur le visage.
        const p=window.KoreaPaupieres?.[fichier];if(!p)return;
        const [,,w,h,px,py,W,H]=p,c=document.createElement('canvas'),de=v=>'calc(var(--corps)*'+(taille*v/H).toFixed(5)+')';
        c.width=w;c.height=h;c.hidden=true;c.className='vn-yeux';c.dataset.pose=i;c.dataset.fichier=fichier;
        c.style.cssText='left:'+de(retourne?axe*W-px-w:px-axe*W)+';top:'+de(py)+';width:'+de(w)+';height:'+de(h);
        n.firstElementChild.append(c);Commerce.paupieres(fichier,0);
      });
      silhouettes.set(id,n);
    }
    return silhouettes.get(id);
  }
  // Les yeux clignent, chacun à son moment.
  function regarde(){
    regard=0;if(!actif)return;regard=requestAnimationFrame(regarde);
    for(const n of $('.vn-troupe').children){
      n.graine??=window.KoreaVie.graine('vn'+ ++visagesVus);
      const e=window.KoreaVie.paupiere(performance.now()/1000,n.graine),pose=[...n.querySelectorAll('img')].findIndex(i=>i.classList.contains('vue'));
      if(n.yeux===e&&n.poseVue===pose)continue;
      n.yeux=e;n.poseVue=pose;
      for(const c of n.querySelectorAll('.vn-yeux')){
        const p=+c.dataset.pose===pose&&Commerce.paupieres(c.dataset.fichier,e);c.hidden=!p;if(!p)continue;
        const t=c.getContext('2d'),[im,x,y,w,h]=p;t.clearRect(0,0,w,h);t.drawImage(im,x,y,w,h,0,0,w,h);
      }
    }
  }
  // Un petit mouvement du corps selon le ton : il s'ajoute à la respiration et ne laisse aucune trace.
  const GESTES={
    parle:[300,'translateY(-.9%)'],appuie:[360,'translateY(.28%) rotate(.14deg)'],hoche:[520,'translateY(.5%) rotate(.3deg)','translateY(.1%)'],
    joie:[780,'translateY(-1.3%) rotate(-.35deg)','none','translateY(-1%) rotate(.3deg)','none','translateY(-.4%)'],surprise:[460,'translateY(-1.7%) rotate(-.5deg)','translateY(-.4%) rotate(-.3deg)'],
    peine:[1500,'translateY(.55%) rotate(.4deg)','translateY(.6%) rotate(.45deg)'],songe:[1700,'rotate(-.55deg)','rotate(-.6deg)'],avance:[460,'translateY(-.3%) rotate(.75deg)','translateY(0) rotate(.35deg)']
  };
  const gestuelle={surprise:'surprise',crie:'surprise',rire:'joie',ravie:'joie',pensive:'songe',inquiete:'peine',triste:'peine',emue:'peine',timide:'songe',fiere:'avance',determinee:'avance',colere:'avance',taquine:'avance'};
  function geste(n,nom,delay=0){
    if(!n||calme?.matches)return;
    const [duration,...etapes]=GESTES[nom];
    n.firstElementChild.animate?.(['none',...etapes,'none'].map(transform=>({transform,easing:'ease-in-out'})),{duration,delay,composite:'add'});
  }
  // Le dessin d'un personnage, pour une autre mise en scène que la conversation : le duo du karaoké.
  function dessin(nom){
    const autre=nom==='Hana'&&api?.avatar(),[fichier,axe,taille]=(autre?avatars[autre]:fixes[nom].poses)[0];
    return {fichier,axe,taille,retourne:!!autre};
  }
  function heroine(tenue){
    if(tenue in tenues)return silhouette('hana-'+tenue,[['festival/scene/'+tenue,tenues[tenue],1.04]]);
    const autre=api.avatar();
    return autre?silhouette('avatar-'+autre,avatars[autre],true):silhouette('hana',fixes.Hana.poses);
  }
  function interlocuteur(nom,ici,tenue){
    const axe=tenuesTroupe[nom]?.[tenue];
    if(axe)return silhouette(nom+'-'+tenue,[['festival/troupe/'+nom.toLowerCase()+'-'+tenue,axe,1.06]]);
    return fixes[nom]?silhouette(nom,fixes[nom].poses):silhouette('commerce-'+ici.qui,Commerce.poses(ici.qui));
  }
  // Prépare les dessins pendant le trajet vers une boutique.
  function prepare(noms,qui){
    heroine();for(const nom of noms)if(fixes[nom]||qui)interlocuteur(nom,{qui});
    prepare.visages??=Object.assign(new Image(),{src:'assets/dialogue/visages.webp'});
  }
  function place(n){
    if(places.includes(n))return;
    // Un nouveau venu prend la place libre, ou celle de la personne qui n'a pas parlé depuis le plus longtemps.
    let i=places.indexOf(null);
    if(i<0){i=places[0].ordre<places[1].ordre?0:1;places[i].remove();}
    places[i]=n;n.style.setProperty('--place','var(--place-'+(i+1)+')');$('.vn-troupe').append(n);
  }

  function monte(){
    vue=document.createElement('div');vue.className='vn';
    vue.innerHTML='<canvas class="vn-decor" aria-hidden="true"></canvas><div class="vn-voile"></div><div class="vn-troupe" aria-hidden="true"></div><p class="vn-lieu"></p>'+
      '<div class="vn-outils"><button type="button" data-vn="historique" aria-keyshortcuts="H">Historique</button><button type="button" data-vn="auto" aria-pressed="false">Auto</button><button type="button" data-vn="passer" aria-pressed="false">Passer</button></div>'+
      '<section class="vn-historique" aria-label="Historique de la conversation" hidden><div class="vn-lignes" tabindex="0"></div><button type="button" class="primary" data-vn="reprendre">Reprendre</button></section>';
    api.sheet.prepend(vue);
  }
  function ouvre(){
    actif=true;places=[null,null];connus.clear();$('.vn-troupe').replaceChildren();$('.vn-lieu').textContent=api.lieu();
    api.decor($('.vn-decor'));
    if(!regard&&window.KoreaPaupieres&&window.KoreaVie&&!calme?.matches)regard=requestAnimationFrame(regarde);
  }
  function ferme(){
    if(!actif)return;
    actif=false;pret=false;regle('passer',false);cancelAnimationFrame(image);
    $('.vn-troupe').replaceChildren();$('.vn-historique').hidden=true;
  }

  // options : humeur, tenue (costume de Hana et de la troupe), tous (personne dans l'ombre).
  function dit(nom,texte,{humeur,tenue=null,tous=false}={}){
    if(!actif)ouvre();
    cancelAnimationFrame(image);clearTimeout(suite);
    phrase=window.KoreaCarnet.typo(texte);pret=false;voix=nom;
    const ici=api.interlocuteur(),ton=humeur||devine(texte),hana=nom==='Hana',qui=fixes[nom]||ici;
    // Une voix sans dessin connu garde son nom, sans prendre l'apparence de quelqu'un d'autre.
    const dessine=fixes[nom]||ici.qui,elle=heroine(tenue),lui=nom&&!hana&&dessine?interlocuteur(nom,ici,tenue):null;
    for(const n of $('.vn-troupe').querySelectorAll('.est-hana'))if(n!==elle)n.remove();
    if(!elle.isConnected){elle.classList.add('est-hana');$('.vn-troupe').append(elle);}
    if(lui)place(lui);
    const parle=hana?elle:lui;
    for(const n of $('.vn-troupe').children){
      n.classList.toggle('parle',tous||n===parle);n.classList.toggle('devant',n===parle);n.classList.remove('signale');
      // Un commerçant salue d'abord, puis se tourne vers Hana. Il sourit de nouveau quand le ton est joyeux.
      // Yuna a une troisième pose pour réfléchir.
      const poses=n.querySelectorAll('img'),salue=poses.length>1&&n===parle&&(!connus.has(n)||joyeux(ton));
      const pose=salue?1:poses.length>2&&n===parle&&songeur(ton)?2:0;
      if(n===parle||!n.querySelector('.vue'))poses.forEach((img,i)=>img.classList.toggle('vue',i===pose));
      if(n===parle)connus.add(n);
    }
    $('.vn-troupe').classList.toggle('a-deux',places.every(Boolean));$('.vn-troupe').classList.toggle('seule',!places.some(Boolean));
    if(parle){
      parle.ordre=++ordre;
      if(humeur&&signes[humeur]){parle.querySelector('.vn-signe').textContent=signes[humeur];parle.classList.add('signale');}
      geste(parle,gestuelle[ton]||'parle');
    }
    parleur=parle;
    api.sheet.classList.toggle('vn-recit',!nom);api.sheet.classList.remove('vn-pret');
    api.sheet.style.setProperty('--vn-couleur',nom?qui.couleur||'#eebcff':'#eebcff');
    fiche('#sheetTitle').textContent=nom||api.lieu();fiche('#sheetTitle').classList.remove('capitales');fiche('#sheetTag').textContent=nom&&!hana?qui.role||'':'';
    const corps=fiche('#sheetBody');
    if(!corps.querySelector('.vn-texte'))corps.innerHTML='<p class="vn-texte" aria-hidden="true"><span></span><span class="vn-reste"></span></p><p class="vn-lecture" aria-live="polite"></p>';
    corps.querySelector('.vn-lecture').textContent=phrase;
    journal.push({nom,texte:phrase,couleur:qui.couleur});if(journal.length>120)journal.shift();
    ecrit();
    // Les boutons arrivent juste après, dans le même geste.
    clearTimeout(suite);suite=setTimeout(apres,0);
  }
  function montre(n){const t=fiche('.vn-texte');t.firstElementChild.textContent=phrase.slice(0,n);t.lastElementChild.textContent=phrase.slice(n);}
  function ecrit(){
    const v=vitesses[reglage.vitesse];
    if(!v||passe){finit();return;}
    // Le texte respire à la ponctuation. Sa place est réservée : les lignes ne bougent pas pendant l'écriture.
    const instants=[];let t=.12;
    for(let i=0;i<phrase.length;i++){instants.push(t);t+=1/v+(i+1<phrase.length?/[.!?…]/.test(phrase[i])&&/\s/.test(phrase[i+1])?9/v:/[,;:]/.test(phrase[i])?3.5/v:0:0);}
    let ecoule=0,avant=null,n=0;montre(0);
    const tour=now=>{
      if(avant!==null)ecoule+=Math.min(.12,(now-avant)/1000);avant=now;
      const debut=n;while(n<phrase.length&&instants[n]<=ecoule)n++;
      if(n>=phrase.length){finit();return;}
      if(n!==debut){montre(n);if(/[\p{L}\p{N}]/u.test(phrase[n-1]))window.HongdaeAudio?.lettre?.(voix);
        // La tête marque la ponctuation, comme quand on parle.
        else if(/[,.!?;:…]/.test(phrase[n-1])&&phrase[n]===' ')geste(parleur,'appuie');}
      image=requestAnimationFrame(tour);
    };
    image=requestAnimationFrame(tour);
  }
  function finit(){
    cancelAnimationFrame(image);montre(phrase.length);pret=true;pretA=performance.now();
    // Celui qui écoute acquiesce de temps en temps.
    if(parleur&&!passe&&(phrase.length*7+ordre)%3===0)geste([...$('.vn-troupe').children].filter(n=>n!==parleur).sort((a,b)=>(b.ordre||0)-(a.ordre||0))[0],'hoche',180);
    api.sheet.classList.add('vn-pret');clearTimeout(suite);suite=setTimeout(apres,0);
  }
  // Une fois la réplique et ses boutons en place : le focus, puis la lecture automatique.
  function apres(){
    if(!actif)return;
    const b=boutons(),garde=document.activeElement?.closest?.('.vn-outils,.vn-historique');
    if(!garde&&b[0]&&!b.includes(document.activeElement)&&(b.length===1||pret))b[0].focus({preventScroll:true});
    // La lecture automatique attend le joueur : rien n'avance quand le jeu n'est plus à l'écran.
    if(!pret||!$('.vn-historique').hidden||document.hidden)return;
    if(passe){if(enchaine())suite=setTimeout(()=>avance(true),70);else regle('passer',false);}
    else if(auto&&enchaine())suite=setTimeout(()=>avance(true),1000+phrase.length*42);
  }
  function avance(seul=false){
    if(!actif)return;
    if(!seul&&passe){regle('passer',false);if(!pret)finit();return;}
    if(!pret){finit();return;}
    // En lecture automatique, les répliques s'enchaînent sans bruit de bouton.
    const b=boutons();if(b.length===1){b[0].click();if(seul)window.HongdaeAudio?.touche?.();}
  }
  function regle(quoi,etat){
    if(quoi==='passer')passe=etat;else auto=etat;
    if(etat){if(quoi==='passer')regle('auto',false);else passe=false;}
    $('[data-vn="passer"]').setAttribute('aria-pressed',String(passe));$('[data-vn="auto"]').setAttribute('aria-pressed',String(auto));
    clearTimeout(suite);
    if(passe&&!pret)finit();else if(etat)suite=setTimeout(apres,0);
  }
  function historique(ouvert){
    const h=$('.vn-historique');if(h.hidden!==ouvert)return;
    if(ouvert){
      regle('passer',false);clearTimeout(suite);window.HongdaeAudio?.touche?.('page');
      const liste=$('.vn-lignes');
      liste.replaceChildren(...journal.map(({nom,texte,couleur,choix})=>{
        const p=document.createElement('p');p.className=choix?'choix':nom?'':'recit';
        if(nom){const b=document.createElement('strong');b.textContent=nom;b.style.color=couleur||'';p.append(b,' ');}
        p.append(texte);return p;
      }));
      h.hidden=false;liste.scrollTop=liste.scrollHeight;liste.focus({preventScroll:true});
    }else{h.hidden=true;boutons()[0]?.focus({preventScroll:true});suite=setTimeout(apres,0);}
  }

  // --- Commandes --------------------------------------------------------------
  function clic(e){
    if(!actif)return;
    const outil=e.target.closest('[data-vn]')?.dataset.vn;
    if(outil==='historique'||outil==='reprendre')historique(outil==='historique');
    else if(outil)regle(outil,!(outil==='auto'?auto:passe));
    else if(!e.target.closest('button,.vn-historique'))avance();
  }
  // Un appui pendant l'écriture montre d'abord la fin de la phrase.
  function clicBouton(e){
    const b=e.target.closest('button');if(!actif||!b)return;
    if(!pret){e.stopPropagation();e.preventDefault();finit();return;}
    // Quelqu'un qui touche vite l'écran pour avancer ne choisit pas une réponse qu'il n'a pas encore lue.
    if(e.isTrusted&&boutons().length>1&&performance.now()-pretA<350){e.stopPropagation();e.preventDefault();return;}
    if(passe&&e.isTrusted)regle('passer',false);
    if(boutons().length>1)journal.push({nom:'Hana',texte:b.textContent.replace(/ · \d\s*$/,''),couleur:fixes.Hana.couleur,choix:true});
  }
  function touche(e){
    if(!actif||e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key,b=boutons(),ouvert=!$('.vn-historique').hidden,ici=document.activeElement,pris=()=>{e.preventDefault();e.stopImmediatePropagation();};
    if(k==='Tab'){
      const zone=[...(ouvert?$('.vn-historique').querySelectorAll('[tabindex],button'):api.sheet.querySelectorAll('.vn-outils button,.card button'))].filter(x=>x.offsetParent&&getComputedStyle(x).visibility!=='hidden');
      pris();zone[(zone.indexOf(ici)+(e.shiftKey?-1:1)+zone.length)%zone.length]?.focus();return;
    }
    if(ouvert){if(k==='Escape'||k==='h'||k==='H'){pris();if(!e.repeat)historique(false);}return;}
    if(k==='h'||k==='H'){pris();if(!e.repeat)historique(true);return;}
    const choix=b.length>1&&pret;
    if(choix&&(k==='ArrowDown'||k==='ArrowUp')){pris();b[(b.indexOf(ici)+(k==='ArrowDown'?1:b.includes(ici)?-1:0)+b.length)%b.length].focus();return;}
    if(choix&&b[+k-1]&&/^[1-9]$/.test(k)){pris();if(!e.repeat)b[+k-1].click();return;}
    const valide=k==='Enter'||k===' ';
    if(!valide&&!['e','E','ArrowRight'].includes(k))return;
    if(valide&&ici?.closest?.('.vn-outils,.close'))return;
    pris();if(e.repeat)return;
    // Un court délai évite de choisir sans avoir lu.
    if(choix){if(valide&&b.includes(ici)&&performance.now()-pretA>350)ici.click();return;}
    avance();
  }
  // Certains navigateurs valident un bouton au relâchement de la barre d'espace.
  function relache(e){if(actif&&e.key===' '&&!document.activeElement?.closest?.('.vn-outils,.vn-historique,.close'))e.preventDefault();}

  function installe(outils){
    api=outils;monte();
    api.sheet.addEventListener('click',clic);fiche('#sheetActions').addEventListener('click',clicBouton,true);
    api.sheet.addEventListener('wheel',e=>{if(actif&&e.deltaY<0&&!e.ctrlKey&&!e.target.closest('.vn-historique,.card-actions'))historique(true);},{passive:true});
    window.addEventListener('keydown',touche,true);window.addEventListener('keyup',relache,true);
    document.addEventListener('visibilitychange',()=>{clearTimeout(suite);if(actif&&!document.hidden)suite=setTimeout(apres,400);});
    const choix=document.querySelector('#textSpeed');
    if(choix){choix.value=reglage.vitesse;choix.onchange=()=>{reglage.vitesse=choix.value;try{localStorage.setItem(cle,JSON.stringify(reglage));}catch{}};}
  }

  window.KoreaDialogue={installe,dit,ferme,prepare,portrait,dessin,visage,devine,couleur:nom=>fixes[nom]?.couleur,visages,personnages:Object.keys(fixes),avatars,tenuesTroupe,get actif(){return actif;}};
})();
