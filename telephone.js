// Le téléphone de Hana. Il remplace l'ancien journal : tout ce que le joueur a besoin de savoir est ici, dans sept applis.
// Il montre où en est l'histoire, sans jamais la changer. Les messages et leurs règles sont dans messages.js, le plan dans plan.js,
// l'argent, les cœurs et l'énergie dans carnet.js. Pendant qu'il est ouvert, le jeu attend derrière.
// Un message n'arrive que lorsque Hana se promène : le téléphone vibre, et rien ne s'arrête.
// Ces textes sont une proposition à valider par Stefyuki et Nadia.
(() => {
  'use strict';
  const C=window.KoreaCarnet,M=window.KoreaMessages,P=window.KoreaPlan,V=window.KoreaVoisins,Gens=window.KoreaCommercants;
  const cle='koreaboo-hana-messages',t=C.typo,won=n=>t(C.wons(n));
  // [nom de code, nom, place du dessin dans applis.webp, couleur]. Une appli arrive quand elle devient utile (ouvertes).
  const APPS=[['messages','Messages',0,'#ff93a5'],['missions','Missions',1,'#ffd76e'],['plan','Plan',2,'#6fdccb'],['contacts','Contacts',3,'#b3b5ff'],['banque','Banque',4,'#86dba8'],['trottinette','Trottinette',5,'#ffd35c'],['photos','Photos',6,'#93aeff']];
  const DOCK=['messages','missions','plan','contacts'],appli=id=>APPS.find(a=>a[0]===id);
  const icone=id=>{const n=appli(id)[2];return '<i class="tl-icone" style="--c:'+n%4+';--r:'+(n>>2)+'"></i>';};
  const trait=(d,plus='')=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="tl-trait'+plus+'"><path d="'+d+'"/></svg>';
  const FLECHE=trait('M9 5l7 7-7 7'),COCHE=trait('M5 12.5l4.5 4.5L19 7.5');
  const heureTexte=h=>{const m=((Math.floor(h*60+1e-6)%1440)+1440)%1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0');};
  const JOURS={1:'J-3',2:'J-2',3:'J-1',4:'Le grand soir',5:'Après le festival'};
  const phraseJour=(jour,fini,danse)=>fini?'Après le festival':jour===1?'Le festival est dans 3 jours':jour===2?'Le festival est dans 2 jours':jour===3?'Le festival, c’est demain':danse?'Le soir du festival':'Le festival, c’est ce soir';
  // Le temps qu'il fait, celui du jeu. Les degrés sont ceux d'un printemps à Séoul.
  const CIELS={
    pluie:'<path d="M7 15.5a4 4 0 0 1 .3-8 5.5 5.5 0 0 1 10.5 1.2A3.5 3.5 0 0 1 17.5 15.5z"/><path d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/>',nuages:'<path d="M7 18a4.3 4.3 0 0 1 .3-8.6 6 6 0 0 1 11.4 1.3A3.7 3.7 0 0 1 18.3 18z"/>',
    lune:'<path d="M19.5 14.5A8 8 0 1 1 10 4.6a6.4 6.4 0 0 0 9.5 9.9z"/><path d="M17 4.5v3M15.5 6h3"/>',soleil:'<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    couchant:'<path d="M7.5 15a4.5 4.5 0 0 1 9 0M12 5v2.5M4.5 15h-2M21.5 15h-2M6.3 8.8 7.7 10.2M17.7 8.8l-1.4 1.4M4 19h16"/>'};
  function meteo(l,h){
    const doux=13+5.5*Math.cos((h-14.5)/24*2*Math.PI),degres=Math.round(doux-(l.wet>.12?2.5:0));
    const [dessin,mot,mode]=l.wet>.12?['pluie','Pluie','Prends ton parapluie avant de sortir.']:l.night>.5?['lune','Ciel dégagé','La lune se voit bien ce soir.']:l.over>.5?['nuages','Nuages','Le ciel est couvert, mais il ne pleut pas.']:l.gold>.5?['couchant','Beau temps','Le ciel est tout orange.']:['soleil','Grand soleil','Un beau temps pour marcher sous les cerisiers.'];
    return {dessin,mot,mode,degres};
  }

  // api : ce que game.js prête au téléphone. Voir l'appel dans game.js.
  function creer(api){
    const $=s=>document.querySelector(s),sheet=api.sheet,chapitre=api.chapitre,carnet=chapitre.carnet,bouton=$('#mapButton'),avis=$('#avis'),pastille=$('#telPastille');
    const calme=()=>api.calme(),large=()=>matchMedia('(orientation:landscape) and (max-height:540px)').matches;
    const jour=()=>api.fini()?5:api.jour();

    // --- Ce qui est gardé : les messages reçus, les réponses de Hana, les applis déjà ouvertes -----------------------------
    const garde=api.loadJson(cle,{}),bon=Array.isArray(garde.recus);
    const memoire={
      recus:(bon?garde.recus:[]).filter(r=>r&&M.par[r.id]&&[1,2,3,4,5].includes(r.j)&&Number.isFinite(r.h)).map(r=>({id:r.id,j:r.j,h:r.h,lu:r.lu===true})).filter((r,i,tous)=>tous.findIndex(q=>q.id===r.id)===i),
      choix:Object.fromEntries(Object.entries(bon&&garde.choix||{}).filter(([id,i])=>M.par[id]?.choix?.[i])),
      apps:(bon&&Array.isArray(garde.apps)?garde.apps:[]).filter(appli)
    };
    const sauve=()=>api.saveJson(cle,memoire);
    // Une partie commencée avant le téléphone : les vieux messages sont là, déjà lus. Rien n'arrive en cascade.
    if(!bon){const s=api.messages();for(const m of M.anciens(s))memoire.recus.push({id:m.id,j:m.quand[0],h:m.quand[1],lu:true});for(const m of M.liste)if(m.merci&&s.offert(m.merci))memoire.recus.push({id:m.id,j:jour(),h:api.heure(),lu:true});sauve();}
    const nomDe=id=>api.venue(id)?.name||{scene:'La scène',jardin:'Le jardin'}[id]||id,recu=id=>memoire.recus.some(r=>r.id===id),nonLus=fil=>memoire.recus.filter(r=>!r.lu&&(!fil||M.par[r.id].de===fil)).length;
    // L'heure du téléphone est celle du ciel. Elle ne repasse jamais avant le dernier message du jour.
    const heure=()=>{const h=api.heure(),d=memoire.recus.filter(r=>r.j===jour()).at(-1);return d&&d.h>h&&d.h-h<3?d.h:h;};

    // --- Les applis ouvertes et ce qu'elles signalent --------------------------------------------------------------------------
    function ouvertes(){
      const cafe=api.past('cafe');
      return APPS.filter(([id])=>['messages','missions','plan'].includes(id)||(id==='photos'?chapitre.souvenirs().length>0:cafe)).map(a=>a[0]);
    }
    const signal=id=>id==='messages'?nonLus()||'':id==='missions'?(api.missions().nouvelles?'!':''):'';
    function affiche(){
      const n=nonLus(),neuf=api.missions().nouvelles;
      pastille.hidden=!n&&!neuf;pastille.textContent=n||'!';
      bouton.setAttribute('aria-label','Téléphone'+(n?' · '+n+(n>1?' nouveaux messages':' nouveau message'):neuf?' · nouvelles missions disponibles':''));
    }

    // --- Un message arrive ----------------------------------------------------------------------------------------------------------
    let depuis=99,prevu=null,attendu=0,repos=1,avisReste=0,avisFil=null;
    const portrait=(nom,humeur='neutre')=>KoreaDialogue.portrait(nom,humeur);
    const visageFil=id=>{const f=M.fil(id);return f.membres.length>1?'<span class="tl-groupe">'+f.membres.slice(0,3).map(n=>portrait(n)).join('')+'</span>':portrait(f.membres[0]);};
    function arrive(m){
      memoire.recus.push({id:m.id,j:jour(),h:Math.round(heure()*60)/60,lu:false});sauve();depuis=0;
      const [qui,texte]=M.lignes(m,nomDe)[0],f=M.fil(m.de);
      avis.innerHTML=portrait(qui)+'<span><strong>'+(f.membres.length>1?f.nom+' · '+qui:f.nom)+'</strong><span>'+t(texte)+'</span></span>';
      avis.setAttribute('aria-label','Nouveau message de '+qui+' : '+texte);avis.hidden=false;avisFil=m.de;
      // Le tout premier laisse vite la place au conseil qui montre le bouton.
      avisReste=memoire.apps.length?7.5:3.2;placeAvis();void avis.offsetWidth;avis.classList.add('vu');
      bouton.classList.remove('tl-vibre');void bouton.offsetWidth;bouton.classList.add('tl-vibre');
      api.vibre();affiche();
    }
    // Sous les boutons, à droite. Sur un écran étroit, il passe aussi sous la mission : il ne cache jamais ce qu'il faut lire.
    function placeAvis(){
      const cadre=avis.offsetParent?.getBoundingClientRect(),b=bouton.parentElement.getBoundingClientRect(),g=$('.hud-location-stack')?.getBoundingClientRect();if(!cadre)return;
      const l=avis.getBoundingClientRect().width,z=l/avis.offsetWidth||1,x=b.right-l,y=g&&g.right+8>x?Math.max(b.bottom,g.bottom)+8:b.bottom+10;
      avis.style.left=((x-cadre.left)/z).toFixed(1)+'px';avis.style.top=((y-cadre.top)/z).toFixed(1)+'px';
    }
    function cacheAvis(){avisReste=0;avisFil=null;avis.classList.remove('vu');avis.hidden=true;}
    avis.onclick=()=>ouvre('messages',avisFil);
    // À chaque image, quand Hana est libre. Un message qui dit où aller passe vite ; les autres laissent le temps de respirer.
    let images=null,seconde=0;
    function tic(dt){
      // Le téléphone ouvert reste à l'heure.
      if(actif()&&(seconde-=dt)<=0){seconde=1;const h=heureTexte(heure());for(const n of sheet.querySelectorAll('.tl-heure,.tl-horloge b'))if(n.textContent!==h)n.textContent=h;}
      // Le fond et les icônes sont prêts avant la première ouverture.
      images??=['applis','fond'].map(n=>Object.assign(new Image(),{src:'assets/telephone/'+n+'.webp'}));
      if(!api.libre()){repos=1.2;prevu=null;if(avisReste&&!api.avisPeut())cacheAvis();return;}
      if(avisReste>0&&(avisReste-=dt)<=0)cacheAvis();
      depuis+=dt;if((repos-=dt)>0)return;repos=.4;
      const m=M.suivant(api.messages(),memoire.recus.map(r=>r.id));
      if(!m){prevu=null;return;}
      if(prevu!==m.id){prevu=m.id;attendu=0;return;}
      attendu+=.4;
      if(m.presse?attendu>=1.6&&depuis>5:attendu>=6&&depuis>26){prevu=null;arrive(m);}
    }

    // --- La coque et la navigation ------------------------------------------------------------------------------------------------------
    // pile : les écrans ouverts, du premier au dernier. « Retour » enlève le dernier.
    let pile=[],carte=null,tape=null,range=false;
    const actif=()=>sheet.classList.contains('telephone-ouvert'),ici=()=>pile.at(-1),racine=()=>sheet.querySelector('.tl');
    const COQUE='<div class="tl"><div class="tl-vitre"><div class="tl-fond" aria-hidden="true"></div><div class="tl-etat"><b class="tl-heure"></b><i class="tl-oeil" aria-hidden="true"></i><span class="tl-signes" aria-hidden="true"><svg viewBox="0 0 18 12"><path d="M1 11V8M5.5 11V6M10 11V3.5M14.5 11V1"/></svg><svg viewBox="0 0 18 13"><path d="M1.5 4.5a11 11 0 0 1 15 0M4 7.3a7.3 7.3 0 0 1 10 0M6.7 10a3.5 3.5 0 0 1 4.6 0"/></svg><svg class="tl-pile" viewBox="0 0 25 12"><path d="M1.5 1.5h19v9h-19zM23 4.5v3"/><rect x="3.2" y="3.2" width="15.6" height="5.6"/></svg></span></div><div class="tl-ecran"></div>'+
      '<nav class="tl-nav" aria-label="Téléphone"><button type="button" data-tl="retour" aria-label="Retour">'+trait('M15 5l-7 7 7 7')+'</button><button type="button" data-tl="accueil" aria-label="Écran d’accueil"><i></i></button><button type="button" data-tl="range" aria-label="Ranger le téléphone">'+trait('M6.5 6.5l11 11M17.5 6.5l-11 11')+'</button></nav></div></div>';
    function ouvre(app,detail){
      if(!api.peut())return false;
      // Un message vient d'arriver : le téléphone s'ouvre directement dessus.
      if(!app&&avisFil){app='messages';detail=avisFil;}
      cacheAvis();bouton.classList.remove('tl-vibre');range=false;
      // Ouvrir une fiche ferme d'abord la précédente, téléphone compris : la pile se remplit ensuite.
      api.ouvre('Téléphone de Hana',COQUE);pile=[{app:'accueil'}];if(app&&(detail==null||app!=='plan'))pile.push({app});if(detail!=null)pile.push({app,detail});
      sheet.classList.add('telephone-ouvert');sheet.dataset.cote=api.cote();
      api.son('ouvre');peint();
      const coque=sheet.querySelector('.card');
      if(!calme())coque.animate(large()?[{transform:'translateY(70%) rotate(-3deg)',opacity:0},{transform:'translateY(-1.5%) rotate(.3deg)',opacity:1,offset:.72},{transform:'none'}]:[{transform:'translateY(64%) rotate('+(sheet.dataset.cote==='gauche'?-7:7)+'deg)',opacity:0},{transform:'translateY(-1.2%) rotate(-.5deg)',opacity:1,offset:.7},{transform:'none'}],{duration:430,easing:'cubic-bezier(.2,.8,.25,1)'});
      api.ouvert();return true;
    }
    // Ferme tout de suite, sans geste : une autre fiche s'ouvre, ou le jeu change de scène.
    function ferme(){if(!pile.length)return;carte?.arrete();carte=null;tape=null;pile=[];affiche();}
    // Hana range son téléphone : il redescend, puis le jeu reprend.
    function rangeTelephone(){
      if(!actif()||range)return;range=true;api.son('range');
      const fin=()=>{if(actif())api.ferme();range=false;};
      if(calme()){fin();return;}
      sheet.classList.add('tl-part');const a=sheet.querySelector('.card').animate([{transform:'none',opacity:1},{transform:'translateY(70%) rotate(4deg)',opacity:0}],{duration:190,easing:'cubic-bezier(.5,0,.9,.5)',fill:'forwards'});
      a.onfinish=a.oncancel=()=>{sheet.classList.remove('tl-part');a.onfinish=a.oncancel=null;fin();a.cancel();};
    }
    function recule(){if(pile.length<2)return false;pile.pop();api.son('page');peint('retour');return true;}
    function va(app,detail){
      if(ici()?.app===app&&ici().detail===detail)return;
      // Une appli ouverte depuis une autre se pose par-dessus : « Retour » ramène d'où l'on vient.
      pile.push(detail==null?{app}:{app,detail});if(pile.length>12)pile.splice(1,1);
      api.son('tape');peint('avance');
    }

    // --- Afficher un écran ------------------------------------------------------------------------------------------------------------------------
    const vues={accueil,messages,missions,plan,contacts,banque,trottinette,photos,forme};
    function peint(sens){
      const n=racine();if(!n)return;
      // Le plan est déjà ouvert : seuls sa fiche et ses repères changent, la carte ne saute pas.
      if(ici().app==='plan'&&!sens&&carte){plan.maj(false);affiche();return;}
      const e=ici(),ecran=n.querySelector('.tl-ecran'),defile=ecran.querySelector('.tl-defile'),y=sens?0:defile?.scrollTop||0,tenu=!sens&&document.activeElement?.closest?.('.tl')?document.activeElement.dataset.tl:null;
      carte?.arrete();carte=null;
      n.querySelector('.tl-heure').textContent=heureTexte(heure());n.querySelector('.tl-pile rect').setAttribute('width',Math.max(3,15.6*(1-(Math.max(7,heure())-7)*.045)).toFixed(1));
      if(e.app==='missions')api.vues();
      if(e.app!=='accueil'&&appli(e.app)&&!memoire.apps.includes(e.app)){memoire.apps.push(e.app);sauve();}
      n.dataset.app=e.app;n.style.setProperty('--teinte',appli(e.app)?.[3]||'#ffd0e7');n.classList.toggle('tl-profond',e.detail!=null);
      const r=vues[e.app](e.detail);ecran.innerHTML=r.html;r.monte?.(ecran);
      const d=ecran.querySelector(r.bas?'.tl-defile[data-bas]':'.tl-defile');if(d)d.scrollTop=r.bas?d.scrollHeight:y;
      const vise=tenu&&[...n.querySelectorAll('[data-tl]')].find(b=>b.dataset.tl===tenu)||(sens?ecran.querySelector('[data-prem]')||ecran.querySelector('button,summary'):null)||(!n.contains(document.activeElement)?ecran.querySelector('[data-prem]')||ecran.querySelector('button')||n.querySelector('.tl-nav button'):null);
      vise?.focus({preventScroll:true});
      if(sens&&!calme())ecran.animate(sens==='avance'?[{transform:'scale(.93)',opacity:0},{transform:'none',opacity:1}]:[{transform:'scale(1.05)',opacity:0},{transform:'none',opacity:1}],{duration:210,easing:'cubic-bezier(.2,.7,.3,1)'});
      affiche();
    }
    const page=(titre,corps,plus='')=>'<header class="tl-tete"><h3>'+titre+'</h3>'+plus+'</header><div class="tl-defile"><div class="tl-page">'+corps+'</div></div>';
    const action=(mot,faire,classe='')=>'<button type="button" class="tl-bouton'+classe+'" data-tl="'+faire+'">'+mot+'</button>';
    const note=texte=>'<p class="tl-note">'+t(texte)+'</p>';
    const eclairs=n=>window.KoreaBoutique.eclairsHtml(n);

    // --- L'écran d'accueil ------------------------------------------------------------------------------------------------------------------------------
    function accueil(){
      const h=heure(),m=meteo(api.ciel(),h),{suivie,libres}=api.missions(),la=ouvertes(),cafe=api.past('cafe'),j=api.jour();
      const app=id=>'<button type="button" class="tl-app" data-tl="app:'+id+'"'+(id==='messages'?' data-prem':'')+' aria-label="'+appli(id)[1]+(signal(id)?' · '+(id==='messages'?signal(id)+' à lire':'du nouveau'):'')+'">'+icone(id)+(signal(id)?'<b class="tl-badge">'+signal(id)+'</b>':!memoire.apps.includes(id)&&!['messages','missions','plan'].includes(id)?'<b class="tl-badge tl-neuve" aria-label="nouvelle appli"></b>':'')+'<span>'+appli(id)[1]+'</span></button>';
      const but=suivie||libres[0];
      return {html:'<div class="tl-accueil"><div class="tl-widgets"><div class="tl-horloge"><b>'+heureTexte(h)+'</b><span>'+t(phraseJour(j,api.fini(),!!carnet.soir))+'</span></div>'+
        '<div class="tl-widget tl-temps"><svg viewBox="0 0 24 24" aria-hidden="true">'+CIELS[m.dessin]+'</svg><div><b>'+m.degres+'°</b> <strong>'+m.mot+'</strong><small>'+t(m.mode)+'</small></div></div>'+
        (but?'<button type="button" class="tl-widget tl-but" data-tl="app:missions"><i aria-hidden="true">'+(suivie?'◆':'◇')+'</i><div><small>'+(suivie?'Mission suivie':'Mission disponible')+'</small><strong>'+but.name+'</strong><span>'+t(api.objectif(but)||'')+'</span></div></button>':'')+
        (cafe?'<div class="tl-duo">'+(api.fini()?'':'<button type="button" class="tl-widget tl-petit" data-tl="forme"><small>Énergie</small>'+eclairs(chapitre.eclairs())+'</button>')+'<button type="button" class="tl-widget tl-petit" data-tl="app:banque"><small>Porte-monnaie</small><b>'+won(chapitre.bourse())+'</b></button></div>':'')+
        '</div><div class="tl-applis"><div class="tl-grille">'+la.filter(id=>!DOCK.includes(id)).map(app).join('')+'</div><div class="tl-dock">'+la.filter(id=>DOCK.includes(id)).map(app).join('')+'</div></div></div>'};
    }

    // --- Messages -----------------------------------------------------------------------------------------------------------------------------------------------
    function filsRecus(){
      const l=new Map();memoire.recus.forEach((r,i)=>l.set(M.par[r.id].de,{fil:M.par[r.id].de,r,i}));
      return [...l.values()].sort((a,b)=>b.i-a.i);
    }
    const dernier=r=>{const m=M.par[r.id],i=memoire.choix[r.id],l=i!=null?M.reponse(m,i,nomDe):M.lignes(m,nomDe).at(-1);return (M.fil(m.de).membres.length>1?l[0]+' : ':'')+l[1];};
    const quand=r=>r.j===jour()?heureTexte(r.h):JOURS[r.j];
    function messages(fil){
      const l=filsRecus(),choisi=fil||null;
      if(choisi){for(const r of memoire.recus)if(M.par[r.id].de===choisi)r.lu=true;sauve();}
      const liste='<div class="tl-colonne"><header class="tl-tete"><h3>Messages</h3></header><div class="tl-defile"><div class="tl-fils">'+(l.length?l.map(({fil:id,r},i)=>{const n=nonLus(id);return '<button type="button" class="tl-fil'+(n?' tl-non-lu':'')+'" data-tl="fil:'+id+'"'+(i?'':' data-prem')+(choisi===id?' aria-current="true"':'')+'>'+visageFil(id)+'<span><strong>'+M.fil(id).nom+'</strong><em>'+t(dernier(r))+'</em></span><small>'+quand(r)+(n?'<b class="tl-badge">'+n+'</b>':'')+'</small></button>';}).join(''):'<p class="tl-vide">Aucun message pour le moment.</p>')+'</div></div></div>';
      if(!choisi)return {html:'<div class="tl-deux">'+liste+'<div class="tl-colonne tl-detail"><p class="tl-vide">Choisis une conversation.</p></div></div>'};
      return {bas:true,html:'<div class="tl-deux" data-detail>'+liste+'<div class="tl-colonne tl-detail">'+conversation(choisi)+'</div></div>'};
    }
    function conversation(id){
      const f=M.fil(id),recus=memoire.recus.filter(r=>M.par[r.id].de===id),groupe=f.membres.length>1,fin=recus.at(-1);let jourVu=null,corps='';
      const bulle=(qui,texte,suite,classe='')=>'<div class="tl-bulle'+classe+(suite?' tl-suite':'')+'">'+(qui==='Hana'?'':'<span class="tl-qui">'+(suite?'':portrait(qui))+'</span>')+'<p>'+(groupe&&qui!=='Hana'&&!suite?'<small style="color:'+(KoreaDialogue.couleur(qui)||'#ffd0e7')+'">'+qui+'</small>':'')+t(texte)+'</p></div>';
      for(const r of recus){
        const m=M.par[r.id],i=memoire.choix[r.id];
        corps+='<p class="tl-date">'+(r.j===jourVu?'':JOURS[r.j]+' · ')+heureTexte(r.h)+'</p>';jourVu=r.j;
        if(m.ajout)corps+='<p class="tl-info">'+t('Seo-jin t’a ajoutée au groupe « '+f.nom+' ».')+'</p>';
        let avant=null;for(const [qui,texte] of M.lignes(m,nomDe)){corps+=bulle(qui,texte,avant===qui);avant=qui;}
        // Ce que le message permet de faire tout de suite, tant que cela a encore un sens.
        const mission=m.mission&&[...api.missions().toutes].find(x=>x.id===m.mission),gestes=[];
        if(mission)gestes.push(api.suivie()===mission.id?'<span class="tl-suivi">◆ Mission suivie</span>':action('◆ Suivre la mission','suivre:'+mission.id,' tl-mini'));
        if(m.lieu&&(mission||m.idee&&!m.passe(api.messages())||r===fin&&!m.mission&&!m.idee))gestes.push(action('Voir sur le plan','voir:'+m.lieu,' tl-mini'));
        if(gestes.length)corps+='<div class="tl-gestes">'+gestes.join('')+'</div>';
        if(i!=null){
          corps+=bulle('Hana',m.choix[i][0],false,' tl-moi');
          const [qui,texte]=M.reponse(m,i,nomDe);
          corps+=tape===r.id?'<div class="tl-bulle tl-ecrit" aria-label="'+qui+' écrit"><span class="tl-qui">'+portrait(qui)+'</span><p><i></i><i></i><i></i></p></div>':bulle(qui,texte,false);
        }
      }
      const reponses=fin&&memoire.choix[fin.id]==null&&M.par[fin.id].choix;
      return '<header class="tl-tete tl-tete-fil">'+visageFil(id)+'<div><h3>'+f.nom+'</h3>'+(groupe?'<small>'+f.membres.slice(0,3).join(', ')+' et les autres</small>':'')+'</div></header><div class="tl-defile" data-bas><div class="tl-conversation" aria-live="polite">'+corps+'</div></div>'+
        (reponses?'<div class="tl-reponses" role="group" aria-label="Répondre">'+reponses.map(([mot],i)=>'<button type="button" data-tl="repond:'+fin.id+':'+i+'"'+(i?'':' data-prem')+'>'+t(mot)+'</button>').join('')+'</div>':'');
    }
    function repond(id,i){
      const m=M.par[id];if(memoire.choix[id]!=null||!m.choix?.[i])return;
      memoire.choix[id]=Number(i);sauve();api.son('envoie');tape=id;peint();
      // La réponse arrive après un petit moment, comme quand quelqu'un écrit. Si Hana ferme le téléphone, elle sera là la prochaine fois.
      setTimeout(()=>{if(tape!==id)return;tape=null;if(actif()&&ici()?.app==='messages'){api.son('recoit');peint();}},calme()?0:Math.min(2400,850+M.reponse(m,i,nomDe)[1].length*16));
    }

    // --- Missions ----------------------------------------------------------------------------------------------------------------------------------------------------
    const suivreBouton=(m,suit)=>'<button type="button" class="tl-bouton'+(suit?' tl-leger':'')+'" data-tl="suivre:'+m.id+'" aria-pressed="'+suit+'" aria-label="'+(suit?'Ne plus suivre':'Suivre')+' : '+m.name+'">'+(suit?'Ne plus suivre':'Suivre la mission')+'</button>';
    const voirBouton=m=>{const l=api.endroit(m)?.lieu;return l?action('Voir sur le plan','voir:'+l,' tl-leger'):'';};
    function missions(){
      const {suivie,libres,services,faites}=api.missions(),autres=libres.filter(m=>m.id!==suivie?.id),res=chapitre.resultat(),fer=chapitre.ferveur();
      const moment=api.fini()?'Terminé':api.jour()>3?'Le grand soir':JOURS[api.jour()],aFaire=services.filter(s=>!s.fait),rendus=services.filter(s=>s.fait);
      const ligne=(m,{fait=false,service=null}={})=>'<details class="tl-mission'+(fait?' tl-faite':'')+'" data-mission-id="'+m.id+'"><summary><i aria-hidden="true">'+(fait?COCHE:service?'!':'◇')+'</i><span><strong>'+m.name+'</strong><small>'+api.lieuDe(m)+'</small></span>'+FLECHE+'</summary><div><p>'+t(m.description)+'</p>'+
        (fait?(service?.effet?'<p>'+t(service.effet)+'</p>':m.id==='fashion'&&api.costume()?'<p><strong>Tenue réservée : </strong>'+api.costume()+'</p>':''):'<p class="tl-objectif">'+t(api.objectif(m))+'</p>'+(service?'<p class="tl-gain">'+t(service.gain)+'</p>':'')+'<div class="tl-rang">'+suivreBouton(m,suivie?.id===m.id)+voirBouton(m)+'</div>')+'</div></details>';
      const section=(titre,corps,n='')=>corps?'<section><h4>'+titre+(n?' <span>'+n+'</span>':'')+'</h4>'+corps+'</section>':'';
      const corps=(res?'<p class="tl-resultat"><strong>'+res.nom+'</strong>Festival des chamans · ferveur '+res.ferveur+' %</p>':'')+
        (suivie?'<article class="tl-suivie" data-mission-id="'+suivie.id+'"><small>◆ Mission suivie</small><h4>'+suivie.name+'</h4><em>'+api.lieuDe(suivie)+'</em><p>'+t(suivie.description)+'</p><p class="tl-objectif">'+t(api.objectif(suivie))+'</p><div class="tl-rang">'+voirBouton(suivie).replace(' tl-leger','')+suivreBouton(suivie,true)+'</div></article>':'')+
        section(suivie?'Autres missions':'Missions disponibles',autres.map(m=>ligne(m)).join(''))+
        (!suivie&&!libres.length?note(api.fini()?'Le chapitre 1 est terminé. Retrouve la scène du Playground, au bout de la rue principale, pour revivre le spectacle.':'Toutes les missions principales sont terminées.'):'')+
        section('On a besoin de toi',aFaire.filter(s=>s.id!==suivie?.id).map(s=>ligne(s,{service:s})).join(''))+
        (fer&&api.past('arcade')?'<section class="tl-ferveur"><h4>Ferveur du festival</h4><div class="tl-barre"><div role="img" aria-label="'+fer.elan+' % avant la danse"><i style="width:'+fer.elan+'%"></i></div><b>'+fer.elan+' %</b></div>'+note('Les préparatifs et tes amies apportent jusqu’à '+C.avantDanse+' %. La danse fera le reste.')+(fer.liste.length?'<ul>'+fer.liste.map(x=>'<li><span>'+x.texte+'</span><b>+'+x.points+'</b></li>').join('')+'</ul>':'')+'</section>':'')+
        section('Terminées',[...faites.map(m=>ligne(m,{fait:true})),...rendus.map(s=>ligne(s,{fait:true,service:s}))].join(''),faites.length+rendus.length);
      return {html:page('Missions',corps,'<span class="tl-moment">'+moment+'</span>')};
    }

    // --- Plan ---------------------------------------------------------------------------------------------------------------------------------------------------------------
    let fiche=null;
    const SCENES={street:'Hongdae',residential:'Rue résidentielle',industrielle:'Rue industrielle',playground:'Playground',place:'Playground'};
    // Ce qu'il y a à un endroit du plan : son nom, sa rue, sa place, et où mène le losange.
    function endroit(id){
      if(id==='jardin')return {id,nom:'Le jardin',ko:'작은 정원',rue:SCENES.residential,s:P.lieu(id),but:{scene:'residential',x:api.jardin().x},texte:'Le chat tigré y passe ses journées.',dessin:'patte',couleur:P.LIEUX.jardin[1]};
      if(id==='scene')return {id,nom:'La scène du festival',ko:'놀이터 무대',rue:'Playground',s:P.lieu('scene'),but:{scene:'place',x:api.scene().x}};
      const [genre,rue]=id.split(':');
      if(genre==='bus'){const x=window.HongdaeBus.stops[rue].x;return {id,nom:'Arrêt du bus 01',ko:'01번 버스',rue:SCENES[rue],s:P.arret(rue),but:{scene:rue,x},texte:'Il va '+(rue==='street'?'à la rue résidentielle':'à Hongdae')+'. Monte quand ses portes sont ouvertes.',dessin:'bus',couleur:'#3d79c9'};}
      if(genre==='borne'){const x=window.KoreaTrottinette.bornes[rue].x,prix=chapitre.trottinette.due;return {id,nom:'Trottinettes en location',ko:'킥보드 대여',rue:SCENES[rue],s:P.ou(rue,x),but:{scene:rue,x},texte:chapitre.trottinette.louee?'Déjà louée pour aujourd’hui.':prix?won(prix)+' la journée.':'La première journée est offerte.',dessin:'trottinette',couleur:'#d59a1c'};}
      if(id==='mienne'){const p=chapitre.trottinette.place;return p&&{id,nom:'Ta trottinette',ko:'내 킥보드',rue:SCENES[p.scene],s:P.ou(p.scene,p.x),but:{scene:p.scene,x:p.x},texte:'Tu l’as laissée ici. Elle est louée jusqu’à ce soir.',dessin:'trottinette',couleur:'#d59a1c'};}
      const v=api.venue(id);if(!v||!P.BOITES[id])return null;
      const n=v.room?.npc,rueDe=v.street||'street',chez=id===api.maison;
      return {id,nom:v.name,ko:v.ko||'',rue:SCENES[rueDe],s:P.lieu(id),but:{scene:rueDe,lieu:id},texte:chez?'Ta chambre est au bout du couloir, porte 104.':n?n.name+' · '+n.role:'',dessin:P.LIEUX[id][0],couleur:P.LIEUX[id][1],chez};
    }
    function mesIci(){const p=api.place();return {...p,s:P.ou(p.scene,p.x)};}
    // Le chemin à pied, en mètres : le long de la rue, et par la traversée pour changer de rue.
    function metres(e){
      const a=mesIci(),b=e.but,sb=b.lieu?e.s[0]:P.ou(b.scene,b.x)[0],coin=s=>s==='residential'?P.CALME+3:P.passage;
      const d=(a.scene==='residential')===(b.scene==='residential')?Math.abs(a.s[0]-sb):Math.abs(a.s[0]-coin(a.scene))+Math.abs(sb-coin(b.scene));
      return Math.max(0,Math.round(d/10)*10);
    }
    function epingles(){
      const l=[],{suivie,libres,services}=api.missions(),moi=mesIci(),but=api.destination(),cafe=api.past('cafe'),missionsLa=new Map();
      for(const m of [...libres,...services.filter(s=>!s.fait)]){const e=api.endroit(m);if(e?.lieu&&P.BOITES[e.lieu])missionsLa.set(e.lieu,[...(missionsLa.get(e.lieu)||[]),m]);}
      for(const id of Object.keys(P.BOITES)){
        const e=endroit(id);if(!e)continue;const ms=missionsLa.get(id)||[],suit=ms.some(m=>m.id===suivie?.id),vise=but?.id===id,aide=ms.length&&ms.every(m=>m.id.startsWith('annexe-'));
        l.push({id,s:e.s[0],t:e.s[1],nom:e.nom+(suit?' · mission suivie':ms.length?' · mission':''),couleur:P.LIEUX[id][1],des:ms.length||vise||e.chez?0:id==='jardin'?3.4:1.9,
          classe:'pl-lieu'+(suit?' pl-suivi':ms.length?aide?' pl-aide':' pl-mission':'')+(vise?' pl-but':'')+(fiche===id?' pl-choisi':''),
          mot:true,rang:suit||vise||fiche===id?0:ms.length||e.chez?1:2,rayon:suit?20:14,html:(suit||ms.length||vise?'<i class="pl-losange">'+(vise&&!suit?'⚑':aide&&!suit?'!':suit?'◆':'◇')+'</i>':'<i class="pl-rond">'+P.picto(e.chez?'maison':P.LIEUX[id][0])+'</i>')+'<span>'+(e.chez?'Chez moi':id==='scene'?'La scène':e.nom)+'</span>'});
      }
      for(const rue of ['street','residential'])l.push({id:'bus:'+rue,s:P.arret(rue)[0],t:P.arret(rue)[1],nom:'Arrêt du bus 01 · '+SCENES[rue],classe:'pl-service'+(fiche==='bus:'+rue?' pl-choisi':'')+(but?.id==='bus:'+rue?' pl-but':''),couleur:'#3d79c9',html:'<i class="pl-rond">'+P.picto('bus')+'</i>'});
      if(cafe)for(const rue of Object.keys(window.KoreaTrottinette.bornes)){const e=endroit('borne:'+rue);l.push({id:e.id,s:e.s[0],t:e.s[1]+3.5,nom:e.nom+' · '+e.rue,classe:'pl-service'+(fiche===e.id?' pl-choisi':'')+(but?.id===e.id?' pl-but':''),couleur:'#d59a1c',des:1.4,html:'<i class="pl-rond">'+P.picto('trottinette')+'</i>'});}
      const mienne=chapitre.trottinette.place&&endroit('mienne');if(mienne)l.push({id:'mienne',s:mienne.s[0],t:mienne.s[1]+3.5,nom:mienne.nom,classe:'pl-service pl-mienne',couleur:'#d59a1c',mot:true,rang:1,html:'<i class="pl-rond">'+P.picto('trottinette')+'</i><span>La tienne</span>'});
      l.push({s:moi.s[0],t:moi.s[1],moi:true,classe:'pl-moi'+(moi.dir<0?' pl-gauche':''),html:'<b></b>'+portrait('Hana')});
      return l;
    }
    function ficheHtml(){
      const e=fiche&&endroit(fiche);if(!e)return '';
      const la=api.place(),dedans=la.lieu===e.id,{suivie,libres,services}=api.missions(),ms=[...libres,...services.filter(s=>!s.fait)].filter(m=>api.endroit(m)?.lieu===e.id),d=metres(e),vers=api.destination()?.id===e.id,suit=ms.find(m=>m.id===suivie?.id);
      return '<div class="pl-fiche"><div class="pl-nom"><strong>'+e.nom+'</strong>'+(e.ko?'<span lang="ko">'+e.ko+'</span>':'')+'<button type="button" data-tl="lieu:" aria-label="Fermer">'+trait('M7 7l10 10M17 7 7 17')+'</button></div><p>'+t([e.rue,dedans?'tu es ici':d?'à '+d+' m':'juste à côté'].join(' · '))+'</p>'+(e.texte?'<p>'+t(e.texte)+'</p>':'')+
        ms.map(m=>'<p class="tl-objectif">'+(m.id===suivie?.id?'◆ ':m.id.startsWith('annexe-')?'! ':'◇ ')+m.name+'</p>').join('')+
        '<div class="tl-rang">'+(suit||dedans?'':vers?action('Arrêter le guidage','guide:',' tl-leger'):ms[0]?action('Suivre la mission','suivre:'+ms[0].id):action('M’y guider','guide:'+e.id))+'</div>'+(suit?note('Le losange doré t’y mène déjà.'):'')+'</div>';
    }
    function plan(detail){
      fiche=detail??null;
      const maj=(ecran,bouge)=>{
        const zone=ecran.querySelector('.pl-bas');zone.innerHTML=ficheHtml();carte.pose();
        const e=fiche&&endroit(fiche);if(e&&bouge)carte.va(e.s,Math.max(3.3,carte.vue.k),large()?{gauche:zone.offsetWidth}:{bas:zone.offsetHeight});
      };
      const monte=ecran=>{
        const [x,y]=P.tourne(mesIci().s);
        carte=P.creer(ecran.querySelector('.pl-carte'),{epingles,calme,depart:{x,y,k:3.3},choisit:id=>{if(fiche===id&&!id)return;fiche=id;api.son('tape');maj(ecran,!!id);}});
        plan.maj=b=>maj(ecran,b);maj(ecran,!!fiche);
      };
      const {suivie}=api.missions(),e=suivie&&api.endroit(suivie)?.lieu;
      return {html:'<div class="tl-plan"><div class="pl-carte" tabindex="0" data-prem aria-label="Plan du quartier. Les flèches le déplacent."></div><div class="pl-haut">'+(e&&P.BOITES[e]?'<button type="button" class="tl-puce" data-tl="lieu:'+e+'"><i aria-hidden="true">◆</i> '+nomDe(e)+'</button>':'')+'</div><div class="pl-outils"><button type="button" data-tl="moi" aria-label="Me retrouver">'+trait('M12 3v3M12 18v3M3 12h3M18 12h3M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z')+'</button><button type="button" data-tl="zoom:1" aria-label="Agrandir">'+trait('M12 6v12M6 12h12')+'</button><button type="button" data-tl="zoom:-1" aria-label="Réduire">'+trait('M6 12h12')+'</button></div><div class="pl-bas"></div></div>',monte};
    }

    // --- Contacts ----------------------------------------------------------------------------------------------------------------------------------------------------------------
    const connue=nom=>api.past(nom==='Yuna'?'cafe':'arcade'),ouTrouver=nom=>api.jour()>3&&!api.fini()?'scene':nom==='Yuna'?'cafe':'arcade';
    const coeurs=n=>'<span class="coeurs" role="img" aria-label="Lien '+n+' sur 5">'+'♥'.repeat(n)+'<i>'+'♥'.repeat(5-n)+'</i></span>';
    function contacts(nom){
      const l=chapitre.liens(),amies=C.amis.filter(connue),v=chapitre.voisins();
      // Téléphone couché : la liste et la fiche se voient ensemble. La première amie est déjà ouverte.
      if(!nom&&large())nom=amies[0];
      const liste='<div class="tl-colonne"><header class="tl-tete"><h3>Contacts</h3></header><div class="tl-defile"><div class="tl-page"><section><h4>Tes amies</h4><div class="tl-fils">'+amies.map((a,i)=>'<button type="button" class="tl-fil" data-tl="ami:'+a+'"'+(i?'':' data-prem')+(nom===a?' aria-current="true"':'')+'>'+portrait(a,l[a]>=4?'sourire':'neutre')+'<span><strong>'+a+'</strong>'+coeurs(l[a])+'</span><small>'+C.niveau(l[a])+'</small></button>').join('')+'</div></section>'+
        '<section><h4>Voisins · '+v.connus.length+' sur '+v.total+'</h4>'+(v.connus.length?'<div class="tl-fils tl-voisins">'+v.connus.map(q=>'<button type="button" class="tl-fil" data-tl="voir:'+q.lieu+'">'+KoreaDialogue.portrait(q.nom,'neutre',q.poses)+'<span><strong>'+q.nom+'</strong><em>'+nomDe(q.lieu)+'</em></span>'+(q.prix?'<small class="tl-prix">Prix d’amie</small>':'')+'</button>').join('')+'</div>':note('Discute un moment avec les commerçants et les habitants : ils se souviendront de toi. Certains te feront un prix d’amie, les autres te redonneront un éclair, une fois par jour.'))+'</section></div></div></div>';
      if(!nom)return {html:'<div class="tl-deux">'+liste+'<div class="tl-colonne tl-detail"><p class="tl-vide">Choisis quelqu’un.</p></div></div>'};
      const n=l[nom],ou=ouTrouver(nom),plat=carnet.restaurant?.justes.includes(nom)&&C.plats.find(p=>p.ami===nom),cadeau=C.articles.find(a=>a.ami===nom),idee=M.par['idee-'+nom],offert=carnet.cadeaux.includes(nom),sac=C.sac(carnet).some(a=>a.ami===nom);
      const info=(titre,texte)=>'<div class="tl-info-ligne"><small>'+titre+'</small><p>'+t(texte)+'</p></div>';
      return {html:'<div class="tl-deux" data-detail>'+liste+'<div class="tl-colonne tl-detail"><div class="tl-defile"><div class="tl-page tl-amie" style="--amie:'+(KoreaDialogue.couleur(nom)||'#ffb7d8')+'">'+portrait(nom,n>=4?'sourire':'neutre')+'<h3>'+nom+'</h3>'+coeurs(n)+'<em>'+C.niveau(n)+'</em><div class="tl-rang">'+(memoire.recus.some(r=>M.par[r.id].de===nom)?action('Messages','fil:'+nom,' tl-leger'):'')+action('Voir sur le plan','voir:'+ou,memoire.recus.some(r=>M.par[r.id].de===nom)?' tl-leger':'')+'</div>'+
        info('Où la trouver',ou==='scene'?'Devant la scène, au Playground':nomDe(ou)+' · Hongdae')+(plat?info('Son plat préféré',plat.nom+'. '+plat.description+'.'):'')+
        info(offert?'Ton cadeau':'Ce qui lui ferait plaisir',offert?cadeau.nom+'. Elle y tient beaucoup.':sac?'Tu as quelque chose pour elle dans ton sac.':recu('idee-'+nom)?'D’après '+idee.de+' : '+M.lignes(idee,nomDe).map(x=>x[1]).join(' '):n>=4?'Un cadeau bien choisi ouvrira son dernier cœur. Ses amies ont sûrement une idée.':'Apprends d’abord à mieux la connaître.')+
        '<div class="tl-info-ligne tl-aide'+(n>=5?' tl-ouverte':'')+'"><small>'+(n>=5?'Elle peut t’aider à danser':'À cinq cœurs, pendant la danse')+'</small><p>'+t(C.aides[nom])+'</p></div>'+(n<5?note('Parle-lui, rends-lui service, et pense au cadeau : le dernier cœur s’ouvre toujours comme ça.'):note('Avant chaque danse, tu choisis deux amies à cinq cœurs.'))+'</div></div></div></div>'};
    }

    // --- Banque, énergie -----------------------------------------------------------------------------------------------------------------------------------------------------------
    const objets=liste=>'<ul class="tl-objets">'+liste.map(a=>'<li>'+window.KoreaBoutique.icone(a.id)+'<span>'+a.nom+'</span></li>').join('')+'</ul>';
    function banque(){
      const c=chapitre.comptes(),sac=C.sac(carnet),gout=C.saveurs(carnet),total=C.articles.filter(a=>!a.ami).length,somme=l=>l.reduce((s,x)=>s+x.somme,0);
      const bloc=(titre,l,signe)=>'<section><h4>'+titre+' <span>'+won(somme(l))+'</span></h4>'+(l.length?'<ul class="tl-comptes">'+l.map(x=>'<li><span>'+t(x.texte)+(x.jour?'<small>'+JOURS[x.jour]+'</small>':'')+'</span><b>'+signe+won(x.somme)+'</b></li>').join('')+'</ul>':note('Rien pour le moment.'))+'</section>';
      return {html:page('Banque','<div class="tl-solde"><small>Ce que Hana a sur elle</small><b>'+won(chapitre.bourse())+'</b></div>'+note('Les commerçants remercient Hana pour son aide. Chaque espresso préparé au Sakura Café lui rapporte aussi un pourboire de '+C.wons(C.pourboire)+(api.fini()?'.':', '+C.pourboiresParJour+' par jour. Ceux qu’elle n’a pas pris l’attendent.'))+
        (sac.length?'<section><h4>Dans son sac</h4>'+objets(sac)+'</section>':'')+bloc('Reçu',c.recus,'+ ')+bloc('Dépensé',c.depenses,'− ')+'<section><h4>Saveurs <span>'+gout.length+' sur '+total+'</span></h4>'+(gout.length?objets(gout):note('Hana n’a encore rien goûté dans le quartier.'))+'</section>')};
    }
    function forme(){
      const n=chapitre.eclairs(),j=jour(),reste=C.faim(carnet,j),manger=C.articles.filter(a=>a.force);
      const coche=(genre,mot,force)=>{const ok=!reste.includes(genre);return '<li class="'+(ok?'tl-ok':'')+'"><i aria-hidden="true">'+(ok?COCHE:'')+'</i><span>'+mot+'</span><b>'+(ok?'déjà pris':'+'+force+window.KoreaBoutique.eclair)+'</b></li>';};
      return {html:page('Énergie','<div class="tl-solde">'+eclairs(n)+'<small>'+t(n?'Il reste '+C.enEclairs(n)+' à Hana.':'Hana est fatiguée.')+'</small></div><section><h4>Aujourd’hui</h4><ul class="tl-cases">'+coche('repas','Un vrai repas',2)+coche('encas','Un encas ou une boisson',1)+'</ul></section>'+
        '<section><h4>Où manger</h4><div class="tl-fils">'+manger.map(a=>'<button type="button" class="tl-fil tl-plat" data-tl="voir:'+a.lieu+'"><span class="tl-dessin">'+window.KoreaBoutique.icone(a.id)+'</span><span><strong>'+a.nom+'</strong><em>'+nomDe(a.lieu)+'</em></span><small>'+won(C.prixDe(carnet,a))+'</small></button>').join('')+'</div></section>'+
        note('S’entraîner ou rendre un service coûte un éclair. Une nuit en rend deux, sans dépasser '+C.energieMatin+'. Les missions principales ne coûtent jamais rien. Pendant une danse, chaque éclair rattrape un pas raté.'))};
    }

    // --- Trottinette, photos -------------------------------------------------------------------------------------------------------------------------------------------------------------
    function trottinette(){
      const T=chapitre.trottinette,mienne=T.place&&endroit('mienne'),bornes=Object.keys(window.KoreaTrottinette.bornes).map(r=>endroit('borne:'+r)).map(e=>({...e,d:metres(e)})).sort((a,b)=>a.d-b.d);
      const ligne=(e,premier)=>'<button type="button" class="tl-fil" data-tl="voir:'+e.id+'"'+(premier?' data-prem':'')+'><span class="tl-dessin tl-borne">'+P.picto('trottinette')+'</span><span><strong>'+e.rue+'</strong><em>'+(e.id==='mienne'?'Laissée dans la rue':'Borne de location')+'</em></span><small>'+(metres(e)?'à '+metres(e)+' m':'tout près')+'</small></button>';
      return {html:page('Trottinette','<div class="tl-solde tl-ticket"><small>Aujourd’hui</small><b>'+(api.roule()?'En route !':T.louee?'Louée':T.due?won(T.due):'Offerte')+'</b><small>'+t(api.roule()?'Descends où tu veux : elle t’attendra.':T.louee?'Elle est à toi jusqu’à ce soir, à toutes les bornes.':T.due?'Pour toute la journée, à toutes les bornes.':'La première journée est gratuite.')+'</small></div>'+
        (mienne?'<section><h4>La tienne</h4><div class="tl-fils">'+ligne(mienne,true)+'</div></section>':'')+'<section><h4>Les bornes</h4><div class="tl-fils">'+bornes.map((e,i)=>ligne(e,!mienne&&!i)).join('')+'</div></section>'+note('Garde ← ou → pour rouler. La nuit, toutes les trottinettes retournent à leur borne. On ne roule ni dans les boutiques, ni sur la place du Playground.'))};
    }
    function photos(){
      const l=chapitre.souvenirs();
      return {html:page('Photos',l.length?'<div class="tl-photos">'+l.map(([id,nom,w,h])=>'<figure><canvas data-souvenir="'+id+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+nom+'"></canvas><figcaption>'+nom+'</figcaption></figure>').join('')+'</div>':note('Aucune photo pour le moment.')),monte:()=>chapitre.peintSouvenirs()};
    }

    // --- Les boutons : data-tl="action:sur quoi" --------------------------------------------------------------------------------------------------------------------------------------------------
    sheet.addEventListener('click',ev=>{
      if(!actif()||range)return;const b=ev.target.closest('[data-tl]');if(!b)return;
      const [faire,...reste]=b.dataset.tl.split(':'),quoi=reste.join(':');
      if(faire==='retour'){if(!recule())rangeTelephone();}
      else if(faire==='range')rangeTelephone();
      else if(faire==='accueil'){if(pile.length>1){pile=[pile[0]];api.son('tape');peint('retour');}}
      else if(faire==='app')va(quoi);
      else if(faire==='forme')va('forme');
      else if(faire==='fil')ouvreDetail('messages',quoi);
      else if(faire==='ami')ouvreDetail('contacts',quoi);
      else if(faire==='repond'){const [id,i]=reste;repond(id,i);}
      else if(faire==='voir'){if(ici().app==='plan'){fiche=quoi;plan.maj(true);}else va('plan',quoi);}
      else if(faire==='lieu'){fiche=quoi||null;api.son('tape');plan.maj(!!quoi);}
      else if(faire==='moi'){const p=mesIci();carte?.va(p.s,Math.max(3.3,carte.vue.k));}
      else if(faire==='zoom')carte?.pousse(quoi==='1'?1.5:1/1.5);
      else if(faire==='suivre'){api.suit(quoi);api.son('coche');apresChoix(b);}
      else if(faire==='guide'){api.guide(quoi?endroit(quoi):null);api.son('coche');apresChoix(b);}
    });
    // Sur un téléphone couché, la liste reste à gauche : changer de conversation ne s'empile pas.
    function ouvreDetail(app,quoi){if(ici().app===app&&ici().detail!=null){ici().detail=quoi;api.son('tape');peint('avance');}else va(app,quoi);}
    function apresChoix(){if(ici().app==='plan'&&carte)plan.maj(false);else{const haut=ici().app==='missions';peint();if(haut&&api.suivie())sheet.querySelector('.tl-defile').scrollTop=0;}affiche();}
    // Au clavier : les flèches vont au bouton le plus proche dans cette direction, comme avec une manette.
    sheet.addEventListener('keydown',ev=>{
      if(!actif()||ev.altKey||ev.ctrlKey||ev.metaKey)return;
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];if(!dir)return;
      const de=document.activeElement;
      if(de?.classList.contains('pl-carte')&&carte){ev.preventDefault();carte.vue.x+=dir[0]*46/carte.vue.k;carte.vue.y+=dir[1]*46/carte.vue.k;carte.zoome(1);return;}
      const n=racine();if(!n?.contains(de))return;ev.preventDefault();const a=de.getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;
      const mieux=[...n.querySelectorAll('button:not([hidden]),summary,.pl-carte')].filter(b=>b!==de&&b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect(),x=r.left+r.width/2-cx,y=r.top+r.height/2-cy,le=dir[0]?x*dir[0]:y*dir[1],cote=Math.abs(dir[0]?y:x);return [b,le,le+cote*2.2];}).filter(q=>q[1]>4).sort((p,q)=>p[2]-q[2])[0];
      if(mieux){mieux[0].focus({preventScroll:true});mieux[0].scrollIntoView({block:'nearest'});}
      else n.querySelector('.tl-defile[data-bas],.tl-defile')?.scrollBy({top:dir[1]*80});
    });
    return {ouvre,ferme,range:rangeTelephone,recule,tic,affiche,cacheAvis,get actif(){return actif();},get attend(){return nonLus()>0;},get avis(){return avisReste>0||!!prevu&&M.par[prevu].presse;},get deja(){return memoire.apps.length>0;},recus:()=>memoire.recus.map(r=>r.id),force:id=>{if(!recu(id))arrive(M.par[id]);},peint:()=>{if(actif())peint();}};
  }
  window.KoreaTelephone={creer,APPS,meteo,heureTexte,phraseJour,JOURS};
})();
