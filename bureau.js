// Le bureau de Hana, vu de près, comme dans les anciens jeux d'enquête : on clique sur la table et on se penche dessus.
// Deux choses se regardent ensuite de tout près : la photo et l'ordinateur. Le reste est du décor, sans point ni texte :
// les mêmes objets que dans la chambre (salle-chambre.js), aux mêmes places. Le journal a déjà son bouton dans le jeu.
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
  // centre : la hauteur à garder à l'écran quand l'image dépasse. lampe : d'où vient sa lumière, allumée d'elle-même le soir. bruit : ce que l'on entend en prenant l'objet.
  const TABLE={image:'table',centre:500,lampe:[440,290],ampoule:[440,276,34],ecran:[551,330,381,221]};
  const OBJETS=[
    {id:'ordinateur',nom:'L’ordinateur',place:[530,312,444,452],bruit:'declic',centre:400,lampe:[120,120],ordinateur:true,images:['fond','logos','icewolf']},
    {id:'photo',nom:'Mes parents et moi',place:[984,218,236,176],bruit:'feuille',centre:470,lampe:[200,60],
      texte:'Papa, maman et moi, à Busan, devant la mer. C’est la seule photo que j’ai gardée.',details:[
      {nom:'Maman',place:[450,250,220,310],texte:'Maman adorait les fêtes. Elle connaissait toutes les danses, et elle finissait toujours par entraîner tout le monde.'},
      {nom:'L’éventail',place:[330,486,210,310],texte:'Son éventail de danse. Mes premiers pas, je les ai appris avec lui. Il était trop grand pour mes mains.'},
      {nom:'Moi, à seize ans',place:[690,290,210,330],texte:'J’avais seize ans. Papa venait de dire une bêtise, et j’ai ri juste au mauvais moment. Ou au bon.'},
      {nom:'Papa',place:[850,205,250,360],texte:'Il avait réglé le retardateur, puis il a couru. On ne dirait pas, mais il est tout essoufflé.'},
      {nom:'Le pont de Gwangan',place:[1080,190,420,220],texte:'La plage de Gwangalli. Le soir, le pont s’allumait, et papa comptait les lumières à voix haute.'}]}
  ];
  const objet=id=>OBJETS.find(o=>o.id===id);

  // --- L'ordinateur -------------------------------------------------------------------------
  // Un portable de la marque imaginaire Burnwood : son nom est peint sous l'écran (Tests/decors-bureau.cjs). L'écran dessiné est vide, le jeu y pose
  // un bureau classique : un fond d'écran, des icônes, une barre en bas. Jamais de jour, d'heure ni de date, et aucun message : Hana les recevra plus tard sur un téléphone.
  const ECRAN=[300,120,936,522];
  // Les applis, dans l'ordre de l'écran, de haut en bas puis vers la droite : [nom de code, nom, case dans logos.webp].
  const APPS=[['icewolf','Icewolf',0],['afaire','À faire',1],['danse','Notes de danse',2],['dossiers','Mes dossiers',3],['musique','Musique',4],['jeux','Jeux',5],['meteo','Météo',6],['corbeille','Corbeille',7]];
  // Celles qui restent dans la barre du bas.
  const BARRE=['icewolf','dossiers','musique'];
  const echappe=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const typo=t=>C.typo(echappe(t));
  const logo=(id,classe='')=>{const n=APPS.find(a=>a[0]===id)[2];return `<i class="pc-logo${classe}" style="--c:${n%4};--r:${n>>2}" aria-hidden="true"></i>`;};
  const liste=l=>`<ul>${l.map(m=>`<li${m.fait?' class="fait"':''}><b>${typo(m.nom)}</b><span>${typo(m.lieu)}</span></li>`).join('')}</ul>`;
  // Ce qui reste à faire et ce qui est fait, sans aucun jour. Le festival est toujours au bout.
  function afaire(s){
    const grand={nom:'Danser au festival',lieu:'Hongdae Playground',fait:s.fini},vues=s.missions.filter(m=>m.jour<=s.jour);
    return {reste:[...vues.filter(m=>!m.fait),...(s.fini?[]:[grand])],fait:[...(s.fini?[grand]:[]),...vues.filter(m=>m.fait).reverse()]};
  }
  // Icewolf, le navigateur : une page d'accueil, et les pages que Hana garde en favoris.
  const PAGES={
    accueil:{titre:'Accueil',adresse:'icewolf:accueil'},
    festival:{titre:'Festival de Hongdae',adresse:'festival-hongdae',teinte:'#a8437f',mots:['Danse, musique et stands, sur la place du Hongdae Playground. L’entrée est libre.','Sur scène : la troupe du Dream Dance Studio.','Venez en costume si vous en avez un. Sinon, venez quand même.']},
    cafe:{titre:'Sakura Café',adresse:'sakura-cafe',teinte:'#8a4b3a',mots:['Dans la grande rue de Hongdae. On y vient pour le petit-déjeuner, on y reste pour la vitrine à gâteaux.','À la carte : latte à la fleur de cerisier, toast injeolmi, fraisier.','La table près de la fenêtre est la plus demandée.']},
    bus:{titre:'Bus 01',adresse:'bus-01',teinte:'#2f5fa8',mots:['Hongdae et le quartier résidentiel, dans les deux sens, toute la journée.','À Hongdae, l’arrêt est près du grand cerisier, à côté du Dream Dance Studio.','Dans le quartier résidentiel, il est à quelques pas de Sodam Residence.']}
  };
  const RECHERCHES=['pas de danse à l’éventail','gimbap maison facile','comment calmer le trac','quoi porter pour un festival'];
  const DOSSIERS=[['Danse','Des vidéos que je regarde image par image.'],['Recettes de maman','Des soupes sans aucune mesure. « Tu goûtes, et tu verras. »'],['Chansons','Celles que je chante seulement quand je suis seule.'],['À trier','Depuis très longtemps.']];
  const MUSIQUE='Ma liste pour répéter : toujours la même chanson au début, jamais la même à la fin.',JEUX='Un jeu de cartes. Je perds souvent, mais personne ne regarde.',VIDE='La corbeille est vide.';
  // Le temps qu'il fait dehors, celui du jeu, sans dire l'heure.
  const temps=l=>l.wet>.12?['Pluie','Prends ton parapluie avant de sortir.']:l.night>.5?['Ciel dégagé','La lune se voit bien ce soir.']:l.over>.5?['Nuages','Le ciel est couvert, mais il ne pleut pas.']:l.gold>.5?['Beau temps','Le ciel est tout orange. Ça vaut un petit tour dehors.']:['Grand soleil','Un beau temps pour marcher sous les cerisiers.'];
  function contenu(app,s,l={},page='accueil'){
    if(app==='icewolf'){
      const p=PAGES[page],corps=page==='accueil'
        ?`<div class="pc-web"><h4><img class="pc-loup" src="${DOSSIER}icewolf.webp" alt="" draggable="false">Icewolf</h4><p class="pc-cherche">Rechercher sur le web</p><div class="pc-favoris">${Object.entries(PAGES).filter(([id])=>id!=='accueil').map(([id,q])=>`<button type="button" data-page="${id}"><i style="--teinte:${q.teinte}" aria-hidden="true">${q.titre[0]}</i><span>${typo(q.titre)}</span></button>`).join('')}</div><h5>${typo('Recherches récentes')}</h5><ul class="pc-recherches">${RECHERCHES.map(r=>`<li>${typo(r)}</li>`).join('')}</ul></div>`
        :`<article class="pc-site" style="--teinte:${p.teinte}"><h4>${typo(p.titre)}</h4>${p.mots.map(m=>`<p>${typo(m)}</p>`).join('')}</article>`;
      return `<div class="pc-adresse"><button type="button" data-page="accueil"${page==='accueil'?' disabled':''} aria-label="Revenir à l’accueil"></button><span>${typo(p.adresse)}</span></div><div class="pc-page" tabindex="0">${corps}</div>`;
    }
    const page_=h=>`<div class="pc-page" tabindex="0">${h}</div>`,mot=(m,fort='')=>page_(`<div class="pc-mot">${logo(app)}${fort?`<h4>${typo(fort)}</h4>`:''}<p>${typo(m)}</p></div>`);
    if(app==='afaire'){const a=afaire(s);return page_(`${a.reste.length?`<section class="pc-note"><h4>${typo('Encore à faire')}</h4>${liste(a.reste)}</section>`:''}${a.fait.length?`<section class="pc-note"><h4>${typo('C’est fait')}</h4>${liste(a.fait)}</section>`:''}`);}
    if(app==='dossiers')return page_(`<ul class="pc-dossiers">${DOSSIERS.map(([n,m])=>`<li>${logo('dossiers')}<div><b>${typo(n)}</b><span>${typo(m)}</span></div></li>`).join('')}</ul>`);
    if(app==='meteo'){const [a,b]=temps(l);return mot(b,a);}
    if(app==='musique')return mot(MUSIQUE);
    if(app==='jeux')return mot(JEUX);
    if(app==='corbeille')return mot(VIDE);
    if(!s.fait('arcade'))return mot('Rien pour le moment. Ça viendra avec la première répétition.');
    const amies=s.inseparables;
    return page_(`<section class="pc-note"><h4>${typo('Mes éclairs')}</h4>${s.eclairs===null?'':`<div class="pc-eclairs">${s.eclairsHtml}</div>`}<p>${typo('Le soir du festival, chaque éclair rattrape un pas raté.')}</p></section>
      <section class="pc-note"><h4>${typo('Avant de danser')}</h4><p>${typo('Un repas rend deux éclairs, un encas un seul. Une nuit en rend deux, sans dépasser trois.')}</p></section>
      <section class="pc-note"><h4>${typo('Mes amies')}</h4><p>${typo('Avant chaque danse, j’en choisis deux.')}</p>${amies.length?`<ul>${amies.map(n=>`<li><b>${n}</b><span>${typo(C.aides[n])}</span></li>`).join('')}</ul>`:`<p>${typo('À cinq cœurs, une amie peut m’aider. Le dernier s’ouvre avec un cadeau bien choisi.')}</p>`}</section>`);
  }
  const phrases=()=>[...Object.values(PAGES).flatMap(p=>p.mots||[]),...DOSSIERS.map(d=>d[1]),MUSIQUE,JEUX,VIDE,...[{wet:1},{night:1},{over:1},{gold:1},{}].map(l=>temps(l)[1])];

  // --- La vue -------------------------------------------------------------------------------
  // situation() : où en est l'histoire. lumiere() : le ciel du jeu, à cette seconde. ouvre(titre, étiquette, corps) : la fiche du jeu.
  function creer({sheet,ouvre,situation,lumiere}){
    let racine=null,vue=null,occupe=false,app=null,page='accueil',menu=false,minuteur=0;const vus=new Set(),images=new Map(),$=s=>racine.querySelector(s);
    const image=n=>{if(!images.has(n)){const i=new Image();i.decoding='async';i.alt='';i.draggable=false;i.onerror=()=>images.delete(n);i.src=DOSSIER+n+'.webp';images.set(n,i);}return images.get(n);};
    const voulues=n=>[n,...(objet(n)?.images||[])],vues=()=>{for(const o of OBJETS)voulues(o.id).forEach(image);};
    const prete=n=>Promise.race([Promise.all(voulues(n).map(q=>image(q).decode().catch(()=>{}))),new Promise(r=>setTimeout(r,9000))]);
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
      if(!actif())return;const l=lumiere(),nuit=1-window.KoreaLumiere.jour(l),soir=borne((max(l.night,l.gold*.55)-.12)/.6,0,1),on=soir>.4,o=vue&&objet(vue)||TABLE,[a,b]=o.lampe,c=$('.bureau-cadre').style;
      c.setProperty('--soir',soir.toFixed(3));c.setProperty('--gris',(borne(l.over*(1-soir),0,1)*.8).toFixed(3));c.setProperty('--or',(borne(l.gold*(1-l.night),0,1)*.7).toFixed(3));
      c.setProperty('--soleil',borne(l.direct*(1-l.over)*(1-soir*.6),0,1).toFixed(3));c.setProperty('--angle',(l.angle*14).toFixed(1)+'deg');
      c.setProperty('--lampe',on?1:0);c.setProperty('--halo',on?(.35+.5*nuit).toFixed(3):0);c.setProperty('--lx',a/L*100+'%');c.setProperty('--ly',b/H*100+'%');
    }
    const place=([x,y,w,h],pt)=>`left:${x/L*100}%;top:${y/H*100}%;width:${w/L*100}%;height:${h/H*100}%${pt?`;--px:${pt[0]*100}%;--py:${pt[1]*100}%`:''}`;
    function peint(){
      const s=situation(),o=vue&&objet(vue),points=o?(o.details||[]).map((d,i)=>[o.id+'-'+i,d.nom,d.place,'data-detail="'+i+'"',d.point]):OBJETS.map(q=>[q.id,q.nom,q.place,'data-objet="'+q.id+'"',q.point]);
      racine.dataset.vue=vue||'table';
      $('.bureau-cadre').innerHTML=`<div class="bureau-jour" aria-hidden="true"></div><div class="bureau-soleil" aria-hidden="true"></div><div class="bureau-lumiere" aria-hidden="true"></div><div class="bureau-chaud" aria-hidden="true"></div>${o?'':`<div class="bureau-ampoule" aria-hidden="true" style="${place([TABLE.ampoule[0]-TABLE.ampoule[2]*2.4,TABLE.ampoule[1]-TABLE.ampoule[2]*2.4,TABLE.ampoule[2]*4.8,TABLE.ampoule[2]*4.8])}"></div><div class="bureau-lueur" aria-hidden="true" style="${place([TABLE.ecran[0]-160,TABLE.ecran[1]-120,TABLE.ecran[2]+320,TABLE.ecran[3]+330])}"></div>`}${o?.ordinateur?`<div class="pc" style="${place(ECRAN)}"></div>`:''}`
        +points.map(([id,nom,p,attr,pt])=>`<button type="button" class="bureau-point${vus.has(id)?' vu':''}${p[1]<170?' dessous':''}" ${attr} style="${place(p,pt)}"><i aria-hidden="true"></i><span>${typo(nom)}</span></button>`).join('');
      $('.bureau-cadre').prepend(image(o?o.id:TABLE.image));$('.bureau-retour').hidden=!o;
      $('.bureau-texte').innerHTML=o?.ordinateur?'':o?`<h3>${typo(o.nom)}</h3><p aria-live="polite">${typo(o.texte)}</p>`:`<p>${matchMedia('(pointer:coarse)').matches?'Touche la photo ou l’ordinateur.':'Clique sur la photo ou sur l’ordinateur.'}</p>`;
      // Sur un téléphone tenu droit, la table est petite : les mêmes objets sont aussi en boutons, dessous.
      $('.bureau-liste').innerHTML=o?(o.details||[]).map((d,i)=>`<button type="button" data-detail="${i}">${typo(d.nom)}</button>`).join(''):OBJETS.map(q=>`<button type="button" data-objet="${q.id}">${typo(q.nom)}</button>`).join('');
      if(o?.ordinateur)peintEcran(s);
      range();eclaire();
    }
    // Le bureau de l'ordinateur : les icônes, une seule fenêtre à la fois, la barre du bas et son menu.
    function peintEcran(s=situation()){
      const pc=$('.pc');if(!pc)return;const nom=app&&APPS.find(a=>a[0]===app)[1],icone=(id,n)=>`<button type="button" data-app="${id}">${logo(id)}<span>${typo(n)}</span></button>`;
      pc.innerHTML=`<div class="pc-fond"></div><div class="pc-icones">${APPS.map(([id,n])=>icone(id,n)).join('')}</div>`
        +(app?`<section class="pc-fenetre" data-de="${app}" aria-label="${typo(nom)}"><header>${logo(app)}<b>${typo(nom)}</b><button type="button" class="pc-ferme" aria-label="Fermer la fenêtre"></button></header>${contenu(app,s,lumiere(),page)}</section>`:'')
        +`<footer class="pc-barre"><button type="button" class="pc-demarre" aria-expanded="${menu}" aria-label="Menu Burnwood"><img src="${DOSSIER}burnwood.svg" alt="" draggable="false"></button>${BARRE.map(id=>`<button type="button" data-app="${id}" aria-label="${typo(APPS.find(a=>a[0]===id)[1])}"${app===id?' aria-current="true"':''}>${logo(id)}</button>`).join('')}<span class="pc-etat" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 9.5a13 13 0 0 1 18 0M6.3 13a8.3 8.3 0 0 1 11.4 0M9.5 16.4a3.8 3.8 0 0 1 5 0M12 19.5v.01"/></svg><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg><svg viewBox="0 0 24 24"><path d="M3 8h16v8H3zM21.5 11v2M5.5 10.5h9v3h-9z"/></svg></span></footer>`
        +(menu?`<div class="pc-menu"><p><img src="${DOSSIER}burnwood-nom.svg" alt="Burnwood"></p><div>${APPS.map(([id,n])=>icone(id,n)).join('')}</div></div>`:'');
    }
    // Une fenêtre s'ouvre ou se ferme, puis le clavier se pose au bon endroit.
    function montre(suite){peintEcran();(suite&&racine.querySelector(suite)||racine.querySelector('.pc-demarre'))?.focus({preventScroll:true});}
    // On se penche vers l'objet : la table grossit à cet endroit, puis l'objet apparaît de près.
    async function va(id,depuis){
      if(occupe)return;occupe=true;const cadre=$('.bureau-cadre'),o=id&&objet(id),moi=racine;
      try{
        // Si l'image n'est pas encore arrivée, on garde sous les yeux ce que l'on regardait.
        const nom=o?o.id:TABLE.image,charge=prete(nom);if(!voulues(nom).every(q=>image(q).complete)){moi.classList.add('charge');await charge;moi.classList.remove('charge');if(racine!==moi||!actif())return;}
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
      if(b.classList.contains('bureau-retour'))return void retour();
      if(menu&&!b.closest('.pc-menu,.pc-demarre'))menu=false;
      if(b.closest('.pc')){
        window.HongdaeAudio?.touche('tape');
        if(b.dataset.app){app=b.dataset.app;page='accueil';menu=false;montre('.pc-ferme');if(!calme.matches)$('.pc-fenetre').animate([{transform:'translateY(3%) scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:150,easing:'ease-out'});}
        else if(b.dataset.page){page=b.dataset.page;montre(page==='accueil'?'.pc-ferme':'.pc-adresse button');}
        else if(b.classList.contains('pc-demarre')){menu=!menu;montre(menu?'.pc-menu button':'');}
        else if(b.classList.contains('pc-ferme'))rangeFenetre();
        return;
      }
      if(b.dataset.objet){
        const o=objet(b.dataset.objet);window.HongdaeAudio?.touche(o.bruit);
        if(o.ordinateur){app=null;menu=false;page='accueil';}vus.add(o.id);va(o.id);return;
      }
      if(b.dataset.detail!==undefined){
        const o=objet(vue),d=o.details[+b.dataset.detail];window.HongdaeAudio?.touche('tape');vus.add(o.id+'-'+b.dataset.detail);
        for(const q of racine.querySelectorAll('[data-detail]')){const moi=q.dataset.detail===b.dataset.detail;q.classList.toggle('choisi',moi);if(moi)q.classList.add('vu');}
        $('.bureau-texte h3').textContent=C.typo(d.nom);$('.bureau-texte p').textContent=C.typo(d.texte);range();
      }
    }
    function rangeFenetre(){const de=app;app=null;menu=false;montre(`.pc-icones [data-app="${de}"]`);}
    // Échap ferme d'abord la fenêtre ouverte, puis ramène à la table. Faux si on y est déjà : la fiche peut alors se fermer.
    function recule(){if(!actif()||!vue)return false;if(!occupe&&objet(vue).ordinateur&&(menu||app)){if(menu){menu=false;montre();}else rangeFenetre();return true;}return retour();}
    function retour(){if(!occupe){window.HongdaeAudio?.touche('feuille');va(null,vue);}return true;}
    function clavier(e){
      // Les flèches passent d'un objet à l'autre.
      const sens={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!sens||!actif()||e.target.closest('.pc-page'))return;
      const l=[...racine.querySelectorAll(['.pc-menu','.pc-barre','.pc-icones','.pc-favoris'].filter(q=>e.target.closest(q)).map(q=>q+' button')[0]||'.bureau-point')];if(!l.length)return;e.preventDefault();
      const i=l.indexOf(document.activeElement);l[(i+sens+l.length)%l.length].focus({preventScroll:true});
    }
    return {
      OBJETS,TABLE,ECRAN,get vue(){return actif()?vue||'table':null;},recule,actif,
      // Dès que Hana entre dans sa chambre : la table d'abord, les objets ensuite.
      prepare(){prete(TABLE.image).then(vues);},
      ouvre(){
        ouvre('Le bureau de Hana','CHAMBRE 104','<div class="bureau"><div class="bureau-cadre"></div><button type="button" class="bureau-retour" hidden>Revenir à la table</button><div class="bureau-texte"></div><div class="bureau-liste"></div></div>');
        sheet.classList.add('bureau-ouvert');racine=sheet.querySelector('.bureau');vue=null;occupe=false;app=null;menu=false;page='accueil';
        racine.addEventListener('click',clic);racine.addEventListener('keydown',clavier);addEventListener('resize',range);
        peint();clearInterval(minuteur);minuteur=setInterval(eclaire,500);
        // Rien ne se montre avant l'image : ni points ni lumière sur un fond vide.
        const moi=racine,montre=()=>{if(racine!==moi)return;occupe=false;moi.classList.remove('attend');if(!calme.matches)$('.bureau-cadre').animate([{transform:'scale(.82)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.7,.3,1)'});vues();};
        if(image(TABLE.image).complete)montre();else{occupe=true;moi.classList.add('attend');prete(TABLE.image).then(montre);}
      },
      ferme(){if(!racine)return;clearInterval(minuteur);removeEventListener('resize',range);racine=null;vue=null;occupe=false;}
    };
  }
  window.KoreaBureau={creer,OBJETS,TABLE,ECRAN,APPS,PAGES,RECHERCHES,afaire,temps,contenu,phrases,DOSSIER};
})();
