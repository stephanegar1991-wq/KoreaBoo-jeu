// Le bureau de Hana, vu de près, comme dans les anciens jeux d'enquête : on clique sur la table, on se penche dessus,
// et chaque objet se regarde ensuite de tout près. Les objets sont les mêmes que dans la chambre (salle-chambre.js), aux mêmes places.
// Une seule photo dans toute la chambre : Hana avec ses parents.
// Rien ici ne rapporte ni ne coûte quoi que ce soit : on regarde, on apprend à connaître Hana, on relit ce qui aide à danser.
// Les textes sont une proposition à valider par Stefyuki et Nadia.
(() => {
  'use strict';
  const C=window.KoreaCarnet,DOSSIER='assets/rooms/chambre/bureau/',L=1536,H=1024,{min,max,round}=Math,borne=(v,a,b)=>min(b,max(a,v));
  const calme=matchMedia('(prefers-reduced-motion: reduce)');

  // --- Ce que l'on regarde ------------------------------------------------------------------
  // Toutes les places sont en points de l'image (1536 x 1024) : [x, y, largeur, hauteur].
  // point : où poser le petit repère clair, en parts de la place ; sinon au pied de l'objet, pour ne cacher aucun visage.
  // centre : la hauteur à garder à l'écran quand l'image dépasse. lampe : d'où vient sa lumière. bruit : ce que l'on entend en prenant l'objet.
  const TABLE={image:'table',centre:500,lampe:[440,290],ampoule:[440,276,34],ecran:[552,330,378,232]};
  const OBJETS=[
    {id:'fleurs',nom:'Les branches de cerisier',place:[92,155,220,340],bruit:'bouquet',centre:520,lampe:[1300,420],
      texte:'Des branches tombées après le vent. Je n’en ai coupé aucune.',details:[
      {nom:'Les boutons',place:[300,190,320,170],texte:s=>s.fini?'Les derniers boutons se sont ouverts la nuit du festival.':'Ceux-là sont encore fermés. Je parie qu’ils s’ouvriront pour le festival.'},
      {nom:'Les pétales tombés',place:[136,764,306,112],point:[.5,.3],texte:'Trois pétales depuis ce matin. Je les laisse là, c’est plus joli.'},
      {nom:'Le vase',place:[562,650,420,330],point:[.5,.42],texte:'Je change l’eau chaque matin. Elles tiennent plus longtemps.'}]},
    {id:'lampe',nom:'La lampe',place:[328,178,198,288],bruit:'declic',interrupteur:true},
    {id:'plateau',nom:'La montre et la bague',place:[108,608,346,180],bruit:'poudrier',centre:530,lampe:[820,60],
      texte:'Je pose tout ici avant de danser. Comme ça, je n’accroche personne.',details:[
      {nom:'La montre',place:[326,330,744,324],point:[.62,.66],texte:'Elle retarde de cinq minutes. Je ne l’ai jamais réglée : je pars juste un peu plus tôt.'},
      {nom:'La bague',place:[890,512,180,146],texte:'Une bague toute simple. Je la remets avant de sortir, sinon il me manque quelque chose.'},
      {nom:'Le plateau',place:[560,740,420,130],texte:'Trouvé chez un brocanteur, un peu cabossé dessous. Personne n’en voulait. Moi, si.'}]},
    {id:'ordinateur',nom:'L’ordinateur',place:[530,312,444,452],bruit:'declic',centre:400,lampe:[120,120],ordinateur:true},
    {id:'photo',nom:'Mes parents et moi',place:[984,218,236,176],bruit:'feuille',centre:470,lampe:[200,60],
      texte:'Papa, maman et moi, à Busan, devant la mer. C’est la seule photo que j’ai gardée.',details:[
      {nom:'Maman',place:[450,250,220,310],texte:'Maman adorait les fêtes. Elle connaissait toutes les danses, et elle finissait toujours par entraîner tout le monde.'},
      {nom:'L’éventail',place:[330,486,210,310],texte:'Son éventail de danse. Mes premiers pas, je les ai appris avec lui. Il était trop grand pour mes mains.'},
      {nom:'Moi, à seize ans',place:[690,290,210,330],texte:'J’avais seize ans. Papa venait de dire une bêtise, et j’ai ri juste au mauvais moment. Ou au bon.'},
      {nom:'Papa',place:[850,205,250,360],texte:'Il avait réglé le retardateur, puis il a couru. On ne dirait pas, mais il est tout essoufflé.'},
      {nom:'Le pont de Gwangan',place:[1080,190,420,220],texte:'La plage de Gwangalli. Le soir, le pont s’allumait, et papa comptait les lumières à voix haute.'}]},
    {id:'carnet',nom:'Le carnet de danse',place:[1036,604,378,182],bruit:'page',centre:515,lampe:[120,40],journal:true,
      texte:'Mes notes de danse. Personne d’autre ne peut les relire, et c’est très bien comme ça.',details:[
      {nom:'Les cinq pas',place:[272,176,500,470],texte:'Un seul pas, dessiné cinq fois. Au troisième, le poids passe sur l’autre jambe. C’est là que je me trompe.'},
      {nom:'L’éventail',place:[896,358,310,184],texte:'L’angle du poignet, pour ouvrir l’éventail d’un seul coup. Maman le faisait sans regarder.'},
      {nom:'La fleur séchée',place:[1074,548,204,300],point:[.5,.5],texte:'La première fleur que j’ai ramassée en arrivant dans le quartier.'}]},
    {id:'maquillage',nom:'Le maquillage',place:[1244,196,226,356],bruit:'poudrier',centre:510,lampe:[60,120],
      texte:'De quoi être prête en dix minutes. Cinq, si Seo-jin attend.',details:[
      {nom:'Les flacons',place:[238,414,310,316],texte:'Une huile pour les cheveux, un soin pour la peau. Après trois heures de danse, il faut bien les deux.'},
      {nom:'Les pinceaux',place:[624,204,248,540],texte:'Du dernier rang, on ne voit que les yeux. Je commence toujours par eux.'},
      {nom:'La trousse',place:[940,356,428,370],texte:'Un rouge bordeaux, comme mon haut. Je n’ai jamais su en choisir un autre.'}]}
  ];
  const objet=id=>OBJETS.find(o=>o.id===id);

  // --- L'ordinateur -------------------------------------------------------------------------
  // L'écran dessiné est vide : le jeu y affiche ses propres fenêtres.
  const ECRAN=[300,120,936,560];
  // Les messages arrivent avec l'histoire : si dit quand. Le plus récent est en haut.
  const MESSAGES=[
    {de:'Yuna',quand:'J-3',si:()=>true,texte:'Bonjour Hana ! Le café est ouvert. Je t’attends pour le petit-déjeuner.'},
    {de:'Seo-jin',quand:'J-3',si:s=>s.fait('arcade'),texte:'Bienvenue dans la troupe. Repose bien tes jambes ce soir : demain, on répète.'},
    {de:'Minji',quand:'J-3',si:s=>s.fait('fashion'),texte:'Ton costume est rangé à ton nom. Personne n’y touchera avant le festival.'},
    {de:'Dae',quand:'J-3',si:s=>s.fait('restaurant'),texte:'Les bénévoles ont tout fini, même les légumes. Merci, Hana !'},
    {de:'Yuna',quand:'J-2',si:s=>s.jour>=2,texte:'Bien dormi ? Passe me voir au café, j’ai des nouvelles du festival.'},
    {de:'Mira',quand:'J-2',si:s=>s.fait('flowers'),texte:'Tes fleurs sont au frais. Elles seront parfaites pour la scène.'},
    {de:'Na-ri',quand:'J-2',si:s=>s.repete,texte:'J’ai la musique du spectacle en tête depuis la répétition. Impossible de dormir, merci bien !'},
    {de:'Yuna',quand:'J-1',si:s=>s.jour>=3,texte:'C’est demain ! Viens au café, je te dis tout ce qu’il reste à faire.'},
    {de:'Ji-won',quand:'J-1',si:s=>s.fait('photo'),texte:'La photo est très belle. On dirait que nous dansons ensemble depuis toujours.'},
    {de:'So-yeon',quand:'J-1',si:s=>s.fait('karaoke'),texte:'Merci pour cette soirée. Dors bien. Demain, on danse.'},
    {de:'Seo-jin',quand:'Le grand soir',si:s=>s.jour>=4,texte:'Rendez-vous au Playground. Mange avant de venir, et respire. Nous sommes prêtes.'},
    {de:'Yuna',quand:'Après le festival',si:s=>s.fini,texte:'Tout le quartier parle encore de votre danse. Je suis si fière de toi !'}
  ];
  const messages=s=>MESSAGES.filter(m=>m.si(s)).reverse();
  const TEINTES={'Yuna':'#ff9d8a','Seo-jin':'#b79cff','Minji':'#ff8fc4','Dae':'#ffb45e','Mira':'#8fdc9f','Na-ri':'#ffd45e','Ji-won':'#7fd0ff','So-yeon':'#9fb4ff'};
  // L'agenda : ce qui est fait, ce qui attend, et le grand soir au bout.
  function agenda(s){
    const jours=[];
    for(let j=1;j<=3;j++){
      const liste=j>s.jour?[]:s.missions.filter(m=>m.jour===j);
      jours.push({titre:'J-'+(4-j),etat:j<s.jour||s.fini?'passe':j===s.jour?'present':'avenir',liste});
    }
    jours.push({titre:'Le grand soir',etat:s.fini?'passe':s.jour>3?'present':'avenir',liste:[{nom:'Danser au festival',lieu:'Hongdae Playground',fait:s.fini}]});
    return jours;
  }
  const APPS=[['agenda','Agenda','<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>'],['messages','Messages','<path d="M4 5h16v11H11l-4 4v-4H4z"/>'],['danse','Notes de danse','<path d="M9 18V6l10-2v11M9 18a2.4 2.4 0 1 1-2.4-2.4A2.4 2.4 0 0 1 9 18zM19 15a2.4 2.4 0 1 1-2.4-2.4A2.4 2.4 0 0 1 19 15z"/>']];
  const echappe=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const typo=t=>C.typo(echappe(t));
  function contenu(app,s){
    if(app==='messages')return messages(s).map(m=>`<article class="pc-message"><i style="--teinte:${TEINTES[m.de]||'#d5c2ff'}" aria-hidden="true">${m.de[0]}</i><div><b>${m.de}</b><small>${m.quand}</small><p>${typo(m.texte)}</p></div></article>`).join('');
    if(app==='agenda')return agenda(s).map(j=>`<section class="pc-jour ${j.etat}"><h4>${typo(j.titre)}${j.etat==='present'?'<small>aujourd’hui</small>':''}</h4>${j.liste.length?`<ul>${j.liste.map(m=>`<li${m.fait?' class="fait"':''}><b>${typo(m.nom)}</b><span>${typo(m.lieu)}</span></li>`).join('')}</ul>`:'<p>À venir</p>'}</section>`).join('');
    if(!s.fait('arcade'))return `<p class="pc-vide">${typo('Rien pour le moment. Ça viendra avec la première répétition.')}</p>`;
    const amies=s.inseparables;
    return `<section class="pc-note"><h4>${typo('Mes éclairs')}</h4>${s.eclairs===null?'':`<div class="pc-eclairs">${s.eclairsHtml}</div>`}<p>${typo('Le soir du festival, chaque éclair rattrape un pas raté.')}</p></section>
      <section class="pc-note"><h4>${typo('Avant de danser')}</h4><p>${typo('Un repas rend deux éclairs, un encas un seul. Une nuit en rend deux, sans dépasser trois.')}</p></section>
      <section class="pc-note"><h4>${typo('Mes amies')}</h4><p>${typo('Avant chaque danse, j’en choisis deux.')}</p>${amies.length?`<ul>${amies.map(n=>`<li><b>${n}</b><span>${typo(C.aides[n])}</span></li>`).join('')}</ul>`:`<p>${typo('À cinq cœurs, une amie peut m’aider. Le dernier s’ouvre avec un cadeau bien choisi.')}</p>`}</section>`;
  }

  // --- La vue -------------------------------------------------------------------------------
  // situation() : où en est l'histoire. lumiere() : le ciel du jeu, à cette seconde. ouvre(titre, étiquette, corps) : la fiche du jeu. journal() : le journal de Hana.
  function creer({sheet,ouvre,ferme,situation,lumiere,journal}){
    let racine=null,vue=null,occupe=false,allumee=null,app='messages',minuteur=0;const vus=new Set(),images=new Map(),$=s=>racine.querySelector(s);
    const image=n=>{if(!images.has(n)){const i=new Image();i.decoding='async';i.alt='';i.draggable=false;i.onerror=()=>images.delete(n);i.src=DOSSIER+n+'.webp';images.set(n,i);}return images.get(n);};
    const vues=()=>{for(const o of OBJETS)if(!o.interrupteur)image(o.id);};
    const prete=n=>Promise.race([image(n).decode().catch(()=>{}),new Promise(r=>setTimeout(r,9000))]);
    const actif=()=>!!racine&&sheet.classList.contains('bureau-ouvert');
    // Où poser l'image : elle remplit l'écran sur un ordinateur ; sur un téléphone, on la voit entière et le texte se met à côté ou dessous.
    function range(){
      if(!actif())return;const w=innerWidth,h=innerHeight,o=vue&&objet(vue),portrait=w<h,bas=!portrait&&h<=520,texte=$('.bureau-texte'),cadre=$('.bureau-cadre');
      racine.dataset.forme=portrait?'haut':bas?'cote':'plein';racine.style.removeProperty('--place');
      let W,x=0,y;const haut=portrait?max(58,h*.09):0;
      if(portrait){W=o?.ordinateur?w*1.62:w;x=(w-W)/2;y=haut-(o?.ordinateur?W/L*80:0);}
      else if(bas&&o&&!o.ordinateur){W=min(h*L/H,w-230);y=(h-W*H/L)/2;}
      else{W=max(w,h*L/H);const T=W*H/L,libre=h-(o&&!o.ordinateur?texte.offsetHeight*.8:0);x=(w-W)/2;y=borne(libre/2-(o||TABLE).centre*W/L,h-T,0);}
      Object.assign(cadre.style,{width:round(W)+'px',height:round(W*H/L)+'px',left:round(x)+'px',top:round(y)+'px'});
      racine.style.setProperty('--image',round(W)+'px');racine.style.setProperty('--bas',round(y+W*H/L)+'px');
    }
    // La lumière du jeu, posée sur le dessin : la nuit, la lampe éclaire la table ; sous la pluie, tout devient gris.
    function eclaire(){
      if(!actif())return;const l=lumiere(),nuit=1-window.KoreaLumiere.jour(l),soir=borne((max(l.night,l.gold*.55)-.12)/.6,0,1),on=allumee??soir>.4,o=vue&&objet(vue)||TABLE,[a,b]=o.lampe,c=$('.bureau-cadre').style;
      c.setProperty('--soir',soir.toFixed(3));c.setProperty('--gris',(borne(l.over*(1-soir),0,1)*.8).toFixed(3));c.setProperty('--or',(borne(l.gold*(1-l.night),0,1)*.7).toFixed(3));
      c.setProperty('--soleil',borne(l.direct*(1-l.over)*(1-soir*.6),0,1).toFixed(3));c.setProperty('--angle',(l.angle*14).toFixed(1)+'deg');
      c.setProperty('--lampe',on?1:0);c.setProperty('--halo',on?(.35+.5*nuit).toFixed(3):0);c.setProperty('--lx',a/L*100+'%');c.setProperty('--ly',b/H*100+'%');
      racine.classList.toggle('lampe-allumee',on);const bouton=racine.querySelector('[data-objet="lampe"]');if(bouton){bouton.setAttribute('aria-pressed',on);bouton.querySelector('span').textContent=on?'Éteindre la lampe':'Allumer la lampe';}
    }
    const place=([x,y,w,h],pt)=>`left:${x/L*100}%;top:${y/H*100}%;width:${w/L*100}%;height:${h/H*100}%${pt?`;--px:${pt[0]*100}%;--py:${pt[1]*100}%`:''}`;
    function peint(){
      const s=situation(),o=vue&&objet(vue),points=o?(o.details||[]).map((d,i)=>[o.id+'-'+i,d.nom,d.place,'data-detail="'+i+'"',d.point]):OBJETS.map(q=>[q.id,q.nom,q.place,'data-objet="'+q.id+'"',q.point]);
      racine.dataset.vue=vue||'table';
      $('.bureau-cadre').innerHTML=`<div class="bureau-jour" aria-hidden="true"></div><div class="bureau-soleil" aria-hidden="true"></div><div class="bureau-lumiere" aria-hidden="true"></div><div class="bureau-chaud" aria-hidden="true"></div>${o?'':`<div class="bureau-ampoule" aria-hidden="true" style="${place([TABLE.ampoule[0]-TABLE.ampoule[2]*2.4,TABLE.ampoule[1]-TABLE.ampoule[2]*2.4,TABLE.ampoule[2]*4.8,TABLE.ampoule[2]*4.8])}"></div><div class="bureau-lueur" aria-hidden="true" style="${place([TABLE.ecran[0]-160,TABLE.ecran[1]-120,TABLE.ecran[2]+320,TABLE.ecran[3]+330])}"></div>`}${o?.ordinateur?`<div class="pc" style="${place(ECRAN)}"></div>`:''}`
        +points.map(([id,nom,p,attr,pt])=>`<button type="button" class="bureau-point${vus.has(id)?' vu':''}${p[1]<170?' dessous':''}" ${attr} style="${place(p,pt)}"><i aria-hidden="true"></i><span>${typo(nom)}</span></button>`).join('');
      $('.bureau-cadre').prepend(image(o?o.id:TABLE.image));$('.bureau-retour').hidden=!o;
      $('.bureau-texte').innerHTML=o?.ordinateur?'':o?`<h3>${typo(o.nom)}</h3><p aria-live="polite">${typo(o.texte)}</p>${o.journal?'<button type="button" class="bureau-journal">Ouvrir le journal</button>':''}`:`<p>${matchMedia('(pointer:coarse)').matches?'Touche un objet pour le regarder de près.':'Clique sur un objet pour le regarder de près.'}</p>`;
      // Sur un téléphone tenu droit, la table est petite : les mêmes objets sont aussi en boutons, dessous.
      $('.bureau-liste').innerHTML=o?(o.details||[]).map((d,i)=>`<button type="button" data-detail="${i}">${typo(d.nom)}</button>`).join(''):OBJETS.map(q=>`<button type="button" data-objet="${q.id}">${typo(q.nom)}</button>`).join('');
      if(o?.ordinateur)peintEcran(s);
      range();eclaire();
    }
    function peintEcran(s=situation()){
      const pc=$('.pc');if(!pc)return;
      pc.innerHTML=`<header><b>${s.moment}</b><span>${typo('Ordinateur de Hana')}</span></header><nav role="tablist" aria-label="Ce qu’il y a sur l’ordinateur">${APPS.map(([id,nom,trait])=>`<button type="button" role="tab" data-app="${id}" aria-selected="${app===id}"><svg viewBox="0 0 24 24" aria-hidden="true">${trait}</svg><span>${nom}</span></button>`).join('')}</nav><div class="pc-page" role="tabpanel" tabindex="0">${contenu(app,s)}</div>`;
    }
    // On se penche vers l'objet : la table grossit à cet endroit, puis l'objet apparaît de près.
    async function va(id,depuis){
      if(occupe)return;occupe=true;const cadre=$('.bureau-cadre'),o=id&&objet(id),moi=racine;
      try{
        // Si l'image n'est pas encore arrivée, on garde sous les yeux ce que l'on regardait.
        const nom=o?o.id:TABLE.image,charge=prete(nom);if(!image(nom).complete){moi.classList.add('charge');await charge;moi.classList.remove('charge');if(racine!==moi||!actif())return;}
        if(!calme.matches){
          const [x,y,w,h]=(o||objet(vue)).place,vise=o?`scale(1.9)`:'scale(.86)';cadre.style.transformOrigin=o?`${(x+w/2)/L*100}% ${(y+h/2)/H*100}%`:'50% 50%';
          await Promise.race([cadre.animate([{transform:'none',opacity:1},{transform:vise,opacity:0}],{duration:o?330:230,easing:'ease-in',fill:'forwards'}).finished,new Promise(r=>setTimeout(r,600))]);
        }
        await charge;if(racine!==moi||!actif())return;
        for(const a of cadre.getAnimations())a.cancel();
        vue=id;peint();cadre.style.transformOrigin='50% 50%';
        if(!calme.matches)cadre.animate([{transform:o?'scale(.93)':'scale(1.12)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'ease-out'});
        const suite=o?$('.bureau-retour'):racine.querySelector(`.bureau-point[data-objet="${depuis}"]`);suite?.focus({preventScroll:true});
      }finally{occupe=false;}
    }
    function clic(e){
      const b=e.target.closest('button');if(!b||occupe)return;
      if(b.classList.contains('bureau-retour'))return void recule();
      if(b.classList.contains('bureau-journal'))return void journal();
      if(b.dataset.app){app=b.dataset.app;window.HongdaeAudio?.touche('tape');peintEcran();racine.querySelector(`[data-app="${app}"]`).focus({preventScroll:true});return;}
      if(b.dataset.objet){
        const o=objet(b.dataset.objet);window.HongdaeAudio?.touche(o.bruit);
        if(o.interrupteur){allumee=!racine.classList.contains('lampe-allumee');eclaire();return;}
        vus.add(o.id);va(o.id);return;
      }
      if(b.dataset.detail!==undefined){
        const o=objet(vue),d=o.details[+b.dataset.detail],s=situation();window.HongdaeAudio?.touche('tape');vus.add(o.id+'-'+b.dataset.detail);
        for(const q of racine.querySelectorAll('[data-detail]')){const moi=q.dataset.detail===b.dataset.detail;q.classList.toggle('choisi',moi);if(moi)q.classList.add('vu');}
        $('.bureau-texte h3').textContent=C.typo(d.nom);$('.bureau-texte p').textContent=C.typo(typeof d.texte==='function'?d.texte(s):d.texte);range();
      }
    }
    // Revenir à la table. Faux si on y est déjà : la fiche peut alors se fermer.
    function recule(){if(!actif()||!vue)return false;if(!occupe){window.HongdaeAudio?.touche('feuille');va(null,vue);}return true;}
    function clavier(e){
      // Les flèches passent d'un objet à l'autre.
      const sens={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!sens||!actif()||e.target.closest('.pc-page'))return;
      const l=[...racine.querySelectorAll(e.target.closest('.pc nav')?'.pc nav button':'.bureau-point')];if(!l.length)return;e.preventDefault();
      const i=l.indexOf(document.activeElement);l[(i+sens+l.length)%l.length].focus({preventScroll:true});
    }
    return {
      OBJETS,TABLE,ECRAN,get vue(){return actif()?vue||'table':null;},recule,actif,
      // Dès que Hana entre dans sa chambre : la table d'abord, les objets ensuite.
      prepare(){prete(TABLE.image).then(vues);},
      ouvre(){
        ouvre('Le bureau de Hana','CHAMBRE 104','<div class="bureau"><div class="bureau-cadre"></div><button type="button" class="bureau-retour" hidden>Revenir au bureau</button><div class="bureau-texte"></div><div class="bureau-liste"></div></div>');
        sheet.classList.add('bureau-ouvert');racine=sheet.querySelector('.bureau');vue=null;occupe=false;app='messages';allumee=null;
        racine.addEventListener('click',clic);racine.addEventListener('keydown',clavier);addEventListener('resize',range);
        peint();clearInterval(minuteur);minuteur=setInterval(eclaire,500);
        // Rien ne se montre avant l'image : ni points ni lumière sur un fond vide.
        const moi=racine,montre=()=>{if(racine!==moi)return;occupe=false;moi.classList.remove('attend');if(!calme.matches)$('.bureau-cadre').animate([{transform:'scale(.82)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.7,.3,1)'});vues();};
        if(image(TABLE.image).complete)montre();else{occupe=true;moi.classList.add('attend');prete(TABLE.image).then(montre);}
      },
      ferme(){if(!racine)return;clearInterval(minuteur);removeEventListener('resize',range);racine=null;vue=null;occupe=false;}
    };
  }
  window.KoreaBureau={creer,OBJETS,TABLE,ECRAN,MESSAGES,messages,agenda,contenu,DOSSIER};
})();
