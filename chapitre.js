// Relie les activités, les liens entre personnages et le soir du festival au moteur de game.js.
// game.js garde la progression et le calendrier. Ce fichier ne garde que le carnet de Hana.
(() => {
  'use strict';
  const C=window.KoreaCarnet,S=window.KoreaScene,A=window.KoreaAteliers;
  const cle='koreaboo-hana-carnet',$=s=>document.querySelector(s);
  const jeux={market:'market',restaurant:'restaurant',stationery:'calligraphie',flowers:'bouquets',music:'beaute',photo:'photo',karaoke:'karaoke'};
  const annonces={
    market:'Tu as réuni du ruban, des piles et des boissons.',restaurant:'Les bénévoles sont servis. Dae est fier de toi !',
    stationery:'Ta bannière sera accrochée au-dessus de la scène.',flowers:'Tes bouquets décorent la scène.',
    music:'Ta tenue de scène est complète.',photo:'La photo de l’équipe est prête pour l’affiche.',karaoke:'Une belle soirée avec Yuna et les danseuses.'
  };
  // Ce que dit la partenaire après le duo du karaoké.
  const apresDuo={
    'Yuna':'Avant-hier, tu venais juste prendre un petit-déjeuner. Et ce soir, toute la bande chante avec toi.',
    'Seo-jin':'Quand Yuna m’a parlé de toi, j’ai répondu : une répétition, pas plus. Je suis contente de m’être trompée.',
    'Na-ri':'J’avais le trac pour demain. Maintenant, je n’en ai presque plus. Presque !',
    'Ji-won':'Chez moi, on chantait en préparant les fêtes. J’avais oublié comme ça fait du bien.',
    'So-yeon':'Tu fermes les yeux quand tu chantes. Fais pareil demain, au premier mouvement.',
    'Hye-jin':'Demain, si tu oublies un pas, regarde-moi et invente. Personne ne verra la différence.',
    'Yu-jin':'On a cassé la note la plus haute de Hongdae. Demain, on s’occupe de la scène !'
  };
  // L'accueil des commerçants, avant chaque activité. La dernière phrase appelle la réponse de Hana.
  const accueils={
    market:[['Ara','Pour installer les stands, il faudra du ruban, des piles et quelques boissons pour l’équipe.'],
      ['Ara','Voilà la liste. Tu as '+C.wons(C.budget)+', et pas un de plus. S’il reste de quoi, fais plaisir à l’équipe !','sourire']],
    restaurant:[['Dae','Les bénévoles vont avoir besoin d’énergie. Je peux préparer un plat à partager.'],
      ['Dae','Les filles du studio donnent un coup de main aux stands. Prends leurs commandes, et retiens bien qui veut quoi !','sourire']],
    stationery:[['Eun','On va accrocher une bannière au-dessus de la scène. Un seul mot, peint à la main.'],
      ['Eun','Choisis celui que tu veux offrir au quartier. Si ta main hésite, je la guiderai.','sourire']],
    flowers:[['Mira','Quelques fleurs et branches de cerisier transformeront la petite scène.'],
      ['Mira','Il me faut trois bouquets. Chaque fleur raconte quelque chose, alors choisis bien !','sourire']],
    music:[['Jun','On essaie ta coiffure et ton maquillage avant la photo de groupe ?','sourire'],
      ['Jun','Regarde ton costume dans le miroir. L’accessoire et la couleur de tes lèvres doivent parler la même langue.']],
    photo:[['Bomi','Une fête, c’est aussi les souvenirs qu’on en garde. On fera une photo de toute l’équipe.'],
      ['Na-ri','Attendez, attendez ! Mes cheveux !','surprise'],
      ['Bomi','Tout le monde en place ! Hana, tu choisis le décor et ta position. Et c’est toi qui déclenches.','sourire']],
    karaoke:[[null,'Tu retrouves Yuna et les danseuses. Après les répétitions, profitez simplement de cette dernière soirée ensemble.'],
      ['Sol','La salle du fond est à vous ! Les micros sont déjà branchés.','sourire']]
  };
  const partants={market:'Faire les achats',restaurant:'Prendre les commandes',stationery:'Prendre le pinceau',flowers:'Composer les bouquets',music:'M’installer au miroir',photo:'Rejoindre l’équipe',karaoke:'Passer la soirée avec elles'};
  const apresDanse={
    'Seo-jin':'Je n’ai rien à corriger. C’est la première fois que ça m’arrive.',
    'Na-ri':'On recommence demain ? Dis oui !',
    'Ji-won':'Pendant que tu dansais, j’ai revu les fêtes de mon enfance. Merci, Hana.',
    'So-yeon':'À la fin, je n’avais plus besoin de te regarder. On bougeait ensemble.',
    'Hye-jin':'D’accord, tu m’as impressionnée. Ne t’y habitue pas.',
    'Yu-jin':'Tu as vu la foule ? Elle sautait plus haut que moi !'
  };
  const bilans={
    soiree:'Les applaudissements sont chaleureux. Des voisins vous rejoignent pour danser au pied de la scène.',
    triomphe:'Toute la rue applaudit par-dessus la musique. On vous réclame un rappel !',
    inoubliable:'Personne ne veut rentrer. Les mains sont levées, et Hongdae chante avec vous.'
  };

  window.KoreaChapitre=api=>{
    const carnet=C.charger(api.loadJson(cle,{})),tours={};
    const tenue=()=>api.costume()||api.costumes()[0];
    const contexte=()=>({fini:api.past,studio:api.studio,costume:api.costume()?.id||null,jour:api.jour()});
    const portrait=nom=>DreamStudio.portrait(nom);
    const decor=()=>({mot:carnet.stationery?.mot,encre:carnet.stationery?.encre,bouquets:carnet.flowers?.bouquets,ruban:carnet.flowers?.ruban,lanternes:carnet.market?.extra==='lanternes'});
    const etat=id=>carnet.secondaires[id];
    function applique(){
      window.HongdaeDistrict.decorate(decor());
      window.HongdaeWeather.soiree(api.jour()>3&&!carnet.fin);
    }
    function sauve(){api.saveJson(cle,carnet);applique();api.rafraichir();}

    // --- Missions jouables --------------------------------------------------
    function ouvrir(id){
      const lieu=api.piece(),boite=$('#sheetActions');
      api.openSheet(api.mission(id).name,lieu.name.toUpperCase(),'<div id="atelier"></div>');
      api.sheet.classList.add('atelier-ouvert');
      A[jeux[id]]($('#atelier'),{bouton:api.bouton,vider:()=>boite.replaceChildren(),portrait,depart:carnet[id],decor:decor(),
        costume:id==='music'?tenue():tenue().id,valider:resultat=>termine(id,resultat)});
    }
    function termine(id,resultat){
      // Refaire une activité ne fait jamais perdre un bon souvenir.
      if(id==='restaurant'&&(carnet.restaurant?.justes.length||0)>resultat.justes.length)resultat=carnet.restaurant;
      carnet[id]=resultat;Object.assign(carnet,C.charger(carnet));sauve();
      const conclut=()=>{
        api.closeSheet();
        if(api.past(id))api.toast('C’est noté dans le carnet de Hana.');else api.completeQuest(id,annonces[id]);
      };
      if(id==='karaoke')api.parle(resultat.duo,apresDuo[resultat.duo],conclut,'À demain !',{humeur:resultat.duo==='Ji-won'||resultat.duo==='So-yeon'?'douce':'rire'});else conclut();
    }
    function accueille(id){suite(accueils[id],()=>commence(id),partants[id],{autre:['Plus tard',api.closeSheet]});}
    // Au Kimchi House, chacune passe commande avant le service.
    function commence(id){
      if(id!=='restaurant'){ouvrir(id);return;}
      suite(C.plats.map(({ami})=>[ami,C.commandes[ami],{'Yu-jin':'ravie','So-yeon':'pensive','Ji-won':'douce','Hye-jin':'taquine','Na-ri':'ravie'}[ami]]),()=>ouvrir(id),'Passer en cuisine');
    }
    // Vrai si la rencontre a été prise en charge ici.
    function rencontre(cible){
      const lieu=api.piece(),id=lieu.id,parle=cible.type==='npc';
      if(parle&&enquete(lieu))return true;
      if(!jeux[id]||!(parle||cible.prop?.questId===id))return false;
      if(api.past(id)){souvenir(id,lieu);return true;}
      if(!api.disponible(id))return false;
      accueille(id);return true;
    }
    function souvenir(id,lieu){
      const npc=lieu.room.npc;
      api.dialogue(npc.name,C.apres(id,carnet)||npc.line);
      api.bouton('À bientôt',api.closeSheet);
      api.bouton({market:'Refaire les achats',restaurant:'Refaire le service',stationery:'Changer la bannière',flowers:'Changer les bouquets',music:'Revoir ma coiffure',photo:'Refaire la photo',karaoke:'Chanter encore'}[id],()=>commence(id),false);
    }

    // --- Missions secondaires -----------------------------------------------
    function change(id,valeur){carnet.secondaires[id]=valeur;sauve();}
    function reussit(id){
      const mission=C.secondaires.find(m=>m.id===id);
      change(id,'fait');api.closeSheet();api.toast(mission.nom+' · Ton lien avec '+mission.ami+' se renforce');
    }
    // Répliques : [nom, texte, expression]. options.autre ajoute une seconde réponse à la dernière.
    function suite(repliques,fin,label='Continuer',options={},i=0){
      const [nom,texte,humeur]=repliques[i],derniere=i===repliques.length-1;
      api.parle(nom,texte,()=>derniere?fin():suite(repliques,fin,label,options,i+1),derniere?label:'Continuer',{humeur,tenue:options.tenue});
      if(derniere&&options.autre)api.bouton(...options.autre,false);
    }
    // Une vraie question, trois réponses. Le personnage s'en souviendra.
    function confie(nom){
      const {question,reponses}=C.confidences[nom];
      api.dialogue(nom,question[0],{humeur:question[1]});
      for(const r of reponses)api.bouton(r.texte,()=>{
        carnet.reponses[nom]=r.id;sauve();
        api.parle(nom,r.reaction[0],()=>{api.closeSheet();api.toast('Ton lien avec '+nom+' se renforce');},'À bientôt',{humeur:r.reaction[1]});
      });
    }
    function memoire(){
      api.openSheet('Le geste oublié','DREAM DANCE STUDIO','<div id="atelier"></div>');api.sheet.classList.add('atelier-ouvert');
      A.memoire($('#atelier'),{valider:()=>suite([
        ['Ji-won','C’est lui. C’est exactement lui.','surprise'],
        ['Hana','Ma mère me le faisait refaire jusqu’à ce que j’arrête de compter.','emue'],
        ['Ji-won','Alors c’est avec ce geste que nous ouvrirons le spectacle.','douce']
      ],()=>reussit('geste'),'Avec plaisir')});
    }
    // Propositions ajoutées à la conversation : [texte du bouton, action].
    function propositions(nom){
      if(!api.past(nom==='Yuna'?'cafe':'arcade'))return [];
      return [...missionsDe(nom),...(carnet.reponses[nom]?[]:[['Discuter un moment',()=>confie(nom)]])];
    }
    function missionsDe(nom){
      if(nom==='Yuna'){
        if(!etat('barista'))return [['Lui préparer un café',()=>{
          SakuraExpansion.authorize();
          suite([['Yuna','Pour moi ? Personne ne m’a jamais préparé un café ici ! Entre par le passage au bout du comptoir, le poste espresso est libre.','rire']],()=>{change('barista','demande');api.closeSheet();},'J’y vais');
        }]];
        if(etat('barista')==='trouve')return [['Lui servir son espresso',()=>suite([
          ['Yuna','Attends… Il est meilleur que le mien. Ne le répète à personne !','rire'],
          ['Hana','Tu sers tout le quartier. Il était temps que quelqu’un s’occupe de toi.','douce']
        ],()=>reussit('barista'),'Santé !')]];
      }
      if(nom==='Hye-jin'&&etat('defi')!=='fait'){
        if((api.studio.best||0)>=75)return [['Montrer ton score',()=>suite([['Hye-jin',api.studio.best+' % ! Bon. Une parole est une parole. Le solo du milieu est à toi, Hana.','fiere']],()=>reussit('defi'),'Marché conclu')]];
        if(!etat('defi'))return [['Un défi ?',()=>suite([['Hye-jin','Le solo du milieu, c’est le mien. Mais si tu fais 75 % à l’entraînement, je te le laisse. Tu es partante ?','taquine']],()=>{change('defi','demande');api.closeSheet();},'Pari tenu')]];
      }
      if(nom==='Na-ri'){
        if(!etat('porte-bonheur'))return [['Tu as l’air inquiète',()=>suite([
          ['Na-ri','J’ai perdu l’étoile argentée de mon téléphone. C’est mon porte-bonheur, je ne danse jamais sans elle !','triste'],
          ['Na-ri','Hier soir, on est passées au Seoul Market, puis on a traîné dans la rue. Je ne sais plus où…','inquiete']
        ],()=>{change('porte-bonheur','demande');api.closeSheet();},'Je vais la chercher')]];
        if(etat('porte-bonheur')==='trouve')return [['Lui rendre son étoile',()=>suite([['Na-ri','Mon étoile ! Hana, tu es incroyable ! Cette fois, je l’accroche avec un double nœud.','ravie']],()=>reussit('porte-bonheur'),'De rien !')]];
      }
      if(nom==='Ji-won'&&etat('geste')!=='fait')return [['Parler du geste oublié',()=>suite([
        ['Ji-won','Ma grand-mère ouvrait les fêtes avec un enchaînement que personne n’a jamais noté. Je n’en connais que le début.','pensive'],
        ['Hana','Attends… Ma mère m’en avait appris un qui commence comme ça.','pensive']
      ],memoire,'Lui montrer')]];
      return [];
    }
    function enquete(lieu){
      if(etat('porte-bonheur')!=='demande')return false;
      if(lieu.id==='respawn'){
        api.dialogue('Hyun','Une petite étoile argentée ? Elle était coincée entre deux claviers ! La demoiselle criait tellement fort en jouant qu’elle n’a rien remarqué.',{humeur:'rire'});
        api.bouton('Merci Hyun !',()=>{change('porte-bonheur','trouve');api.closeSheet();api.toast('Tu as retrouvé l’étoile de Na-ri. Elle t’attend au studio.');});
        return true;
      }
      if(lieu.id==='market'&&!api.disponible('market')){
        api.dialogue('Ara','Une étoile argentée ? Non, mais je me souviens de Na-ri ! Elle a fait de la monnaie en disant qu’elle allait battre tout le monde chez RESPAWN.');
        api.bouton('Merci Ara !',api.closeSheet);
        if(api.past('market'))api.bouton('Refaire les achats',()=>ouvrir('market'),false);
        return true;
      }
      return false;
    }
    // Appelé quand Hana termine un espresso au poste barista.
    function espresso(){
      if(etat('barista')!=='demande')return false;
      change('barista','trouve');api.toast('L’espresso de Yuna est prêt. Va le lui servir !');return true;
    }
    function parole(nom,defaut){
      const liste=C.bavardage(nom,carnet,contexte());if(defaut&&(api.jour()<4||carnet.fin))liste.push(defaut);
      if(!liste.length)return null;
      const i=tours[nom]??0;tours[nom]=i+1;return liste[i%liste.length];
    }

    // --- Journal --------------------------------------------------------------
    const visibles=()=>C.secondaires.filter(m=>api.past(m.id==='barista'?'cafe':'arcade'));
    function objectif(m){
      const e=etat(m.id);
      if(m.id==='barista')return e==='trouve'?'Servir l’espresso à Yuna.':e?'Préparer un espresso au poste barista, derrière le comptoir.':'Parler à Yuna au Sakura Café.';
      if(m.id==='defi')return e?'Atteindre 75 % à l’entraînement, puis retrouver Hye-jin. Record actuel : '+(api.studio.best||0)+' %.':'Parler à Hye-jin au studio.';
      if(m.id==='porte-bonheur')return e==='trouve'?'Rapporter l’étoile à Na-ri, au studio.':e?'Refaire le trajet de Na-ri, en commençant par le Seoul Market.':'Parler à Na-ri au studio.';
      return 'Parler à Ji-won au studio.';
    }
    function ongletSecondaires(){
      const liste=visibles();
      if(!liste.length)return '<p class="journal-empty">Aucune mission secondaire disponible pour le moment.</p>';
      return '<div class="journal-list">'+liste.map(m=>{
        const fait=etat(m.id)==='fait';
        return '<details class="journal-entry'+(fait?' journal-entry-done':'')+'" data-secondaire="'+m.id+'"><summary><span class="entry-symbol" aria-hidden="true">'+(fait?'✓':'◇')+'</span><span class="entry-heading"><strong>'+m.nom+'</strong><span class="entry-location">'+m.lieu+'</span></span><span class="entry-chevron" aria-hidden="true"></span></summary><div class="entry-description"><p>'+m.description+'</p>'+(fait?'<p>Ton lien avec '+m.ami+' s’est renforcé.</p>':'<p class="mission-goal">'+objectif(m)+'</p>')+'</div></details>';
      }).join('')+'</div>';
    }
    function ongletCarnet(){
      const liens=C.liens(carnet,contexte()),souvenirs=[];
      if(carnet.photo)souvenirs.push('<figure><canvas data-souvenir="photo" width="480" height="340"></canvas><figcaption>Photo de l’équipe</figcaption></figure>');
      if(carnet.stationery)souvenirs.push('<figure><canvas data-souvenir="banniere" width="240" height="340"></canvas><figcaption>'+C.nomDe(C.mots,carnet.stationery.mot)+'</figcaption></figure>');
      if(carnet.flowers)souvenirs.push('<figure><canvas data-souvenir="fleurs" width="400" height="340"></canvas><figcaption>Bouquets de la scène</figcaption></figure>');
      const soir=carnet.soir?'<p class="carnet-soir"><strong>'+C.issue(carnet.soir.ferveur).titre+'</strong> Festival des chamans · ferveur '+carnet.soir.ferveur+' %</p>':'';
      return '<div class="carnet">'+soir+'<h3>Liens</h3><ul class="carnet-liens">'+C.amis.map(nom=>'<li>'+portrait(nom)+'<div><strong>'+nom+'</strong><span class="coeurs" role="img" aria-label="Lien '+liens[nom]+' sur 5">'+'♥'.repeat(liens[nom])+'<i>'+'♥'.repeat(5-liens[nom])+'</i></span><small>'+C.niveau(liens[nom])+'</small></div></li>').join('')+'</ul>'+(souvenirs.length?'<h3>Souvenirs</h3><div class="carnet-souvenirs">'+souvenirs.join('')+'</div>':'')+'</div>';
    }
    function peindreCarnet(){
      const toiles=[...document.querySelectorAll('[data-souvenir]')];if(!toiles.length)return;
      const peint=()=>toiles.forEach(t=>{
        if(!t.isConnected)return;
        const c=t.getContext('2d'),w=t.width,h=t.height;c.clearRect(0,0,w,h);
        if(t.dataset.souvenir==='photo')S.photo(c,w,h,carnet.photo,tenue().id);
        else if(t.dataset.souvenir==='banniere')S.banniere(c,carnet.stationery.mot,carnet.stationery.encre,w/2,h*.09,w*.86);
        else carnet.flowers.bouquets.forEach((f,i)=>S.bouquet(c,f,carnet.flowers.ruban,w*(.2+.3*i),h*(i===1?.97:.9),h*.8));
      });
      peint();S.charge(tenue().id).then(peint);
    }

    // --- Le grand soir --------------------------------------------------------
    const ici=()=>api.jour()>3||carnet.fin;
    const etiquette=()=>carnet.fin?'Revivre le spectacle':carnet.soir?'Retrouver Yuna':'Rejoindre la troupe';
    function tache(){
      if(api.jour()<=3||carnet.fin)return null;
      return {id:'grand-soir',name:'Le grand soir',description:'Toute la rue est réunie pour le festival des chamans.',
        objective:carnet.soir?'Retrouver Yuna devant la scène.':'Rejoindre la troupe devant la scène, après le Moon After Dark.',location:'Scène du festival · Hongdae'};
    }
    function entrer(){
      if(carnet.fin){
        api.dialogue(null,'Les planches gardent la trace des pas. Il suffit de fermer les yeux pour entendre la foule.');
        api.bouton('Revivre le spectacle',()=>spectacle());api.bouton('Revoir le lendemain',lendemain,false);api.bouton('Repartir',api.closeSheet,false);return;
      }
      if(carnet.soir){apres();return;}
      if(!api.costume()){
        api.parle('Seo-jin','Minji a apporté les trois costumes en coulisses. Choisis le tien, et reviens vite me voir !',()=>api.essayer(),'Choisir mon costume',{humeur:'surprise'});return;
      }
      coulisses();
    }
    function coulisses(){
      const id=tenue().id,duo=carnet.karaoke?.duo;
      suite([
        ['Seo-jin','Vous entendez ? Toute la rue est là. On a travaillé pour ça, alors respirez et profitez.','sourire'],
        ['Seo-jin',C.reactions[id]['Seo-jin'],'surprise'],
        ...(etat('porte-bonheur')==='fait'?[['Na-ri','Mon étoile est accrochée à ma manche. Avec elle et avec toi, on ne risque rien !','ravie']]:[]),
        ...(etat('geste')==='fait'?[['Ji-won','On ouvre avec le geste de ta mère. Je te suis, Hana.','douce']]:[]),
        ...(etat('defi')==='fait'?[['Hye-jin','Le solo du milieu est à toi. Montre-leur.','fiere']]:[]),
        ...(duo&&duo!=='Yuna'?[[duo,'Après notre duo d’hier soir, plus rien ne me fait peur.','rire']]:[]),
        ['Hana','Ma mère adorait ces fêtes. Ce soir, je danse aussi pour elle.','emue'],
        ['Seo-jin','C’est à nous !','taquine']
      ],()=>{
        api.dialogue(null,'Suis les mouvements quand ils atteignent la ligne lumineuse. Tout ce que tu as préparé ces trois derniers jours porte déjà le public : quoi qu’il arrive, le spectacle ira jusqu’au bout.',{tenue:id});
        api.bouton('Entrer en scène',()=>spectacle());api.bouton('Mode lent',()=>spectacle(true),false);
      },'En place !',{tenue:id});
    }
    function spectacle(lent=false){
      const costume=tenue().id,liste=C.preparation(carnet,contexte()),elan=C.elan(liste),d=decor(),audio=api.audio();
      api.openSheet('Le festival des chamans','HONGDAE','<div class="spectacle"><canvas class="spectacle-scene" aria-label="Hana et la troupe sur la scène du festival"></canvas><div class="spectacle-jauge" role="img" aria-label="Ferveur du public"><span>Ferveur</span><div><i></i></div></div><p class="spectacle-voix" aria-live="polite"></p><div id="dance-game"></div></div>');
      api.sheet.classList.add('grand-soir');
      const canvas=$('.spectacle-scene'),voix=$('.spectacle-voix'),jauge=$('.spectacle-jauge i'),zone=$('.spectacle');
      let cible=elan/100,chaleur=.08,pas=null,horloge=0,derniereVoix='';
      const annonce=[[0,'Les lumières s’éteignent. La rue se tait.'],[2.2,etat('geste')==='fait'?'Le geste de ta mère ouvre la danse.':'La troupe s’élance.'],[7,C.reactions[costume].public],
        [13.4,etat('defi')==='fait'?'Hye-jin s’efface. Le solo est à toi !':'La foule tape dans ses mains.'],[20,d.lanternes?'Les lanternes se balancent au rythme de la musique.':'Les derniers rangs dansent aussi.'],[26,'Encore quelques pas !']];
      S.preparer(costume);
      A.boucle(t=>{
        horloge=t;chaleur+=(cible-chaleur)*.035;
        const {c,w,h}=S.toile(canvas),piste=zone.querySelector('.dance-track');
        const libre=piste?Math.max(.45,piste.offsetTop/Math.max(1,zone.clientHeight)-.015):.7;
        // La scène occupe la place libre entre les annonces du haut et la piste de danse.
        const haut=(voix.offsetTop+30)/Math.max(1,zone.clientHeight),bas=libre-.045;
        S.festival(c,w,h,t,{...d,costume,ferveur:chaleur,pas:pas&&{lane:pas.lane,age:t-pas.t},bas,haut:Math.max(.42,bas-haut)});
        jauge.style.width=Math.round(chaleur*100)+'%';
      });
      DreamStudio.rhythm($('#dance-game'),{slow:lent,volume:audio.enabled?Math.min(1,audio.levels.music*1.1):0,window:C.aisance(api.studio.xp),
        onStep:({lane,score})=>{pas={lane,t:horloge};cible=Math.min(1,(elan+score/29*.5)/100);},
        onTime:t=>{const v=annonce.filter(([a])=>a<=t).at(-1)?.[1]||'';if(v!==derniereVoix){derniereVoix=v;voix.textContent=v;}},
        onFinish:r=>{
          const f=C.ferveur(liste,r.accuracy);
          if(!carnet.soir||f>=carnet.soir.ferveur)carnet.soir={ferveur:f,precision:r.accuracy};
          sauve();bilan(f,r,liste,costume);
        }});
    }
    function bilan(f,r,liste,costume){
      const issue=C.issue(f);
      api.openSheet(issue.titre,'LE FESTIVAL DES CHAMANS','<div class="bilan"><canvas class="bilan-scene" aria-label="La scène à la fin du spectacle"></canvas><div class="bilan-texte"><div class="dance-result"><strong>'+f+' %</strong><span>de ferveur<br><small>Danse : '+r.accuracy+' % de précision</small></span></div><p>'+bilans[issue.id]+'</p><h3>Ce que tu as apporté</h3><ul>'+(liste.map(x=>'<li><span>'+x.texte+'</span><b>+'+x.points+'</b></li>').join('')||'<li><span>Ton courage</span><b>+10</b></li>')+'</ul></div></div>');
      api.sheet.classList.add('bilan-ouvert');
      const canvas=$('.bilan-scene'),d=decor();
      A.boucle(t=>{const {c,w,h}=S.toile(canvas);S.festival(c,w,h,t,{...d,costume,ferveur:f/100,bas:.86,haut:.82});});
      if(carnet.fin)api.bouton('Terminer',api.closeSheet);else api.bouton('Retrouver Yuna',apres);
      api.bouton('Danser encore',()=>spectacle(),false);
    }
    function apres(){
      const proche=C.prochesDe(carnet,contexte()).find(nom=>nom!=='Yuna');
      suite([
        [proche,apresDanse[proche],{'Seo-jin':'surprise','Ji-won':'douce','So-yeon':'douce','Hye-jin':'taquine'}[proche]||'ravie'],
        ['Yuna','Hana ! J’ai crié si fort que je n’ai plus de voix !','rire'],
        ['Yuna','Tout à l’heure, je t’ai demandé jusqu’à quelle heure tu pouvais rester…','sourire'],
        ['Hana','Jusqu’à la fin.','emue']
      ],lendemain,'Rester jusqu’à la fin',{tenue:tenue().id});
    }
    function lendemain(){
      api.closeSheet();
      KoreaRecit.jouer({diapos:KoreaRecit.lendemain,nom:'Le lendemain du festival',fin:()=>{
        const premiere=!carnet.fin;carnet.fin=true;sauve();
        if(premiere)api.toast('Fin du chapitre 1 · Hongdae reste ouverte à la promenade');
      }});
    }

    applique();
    return {carnet,rencontre,propositions,parole,espresso,ongletSecondaires,ongletCarnet,peindreCarnet,ici,etiquette,tache,entrer,applique,
      get fini(){return carnet.fin;},
      get enCours(){return api.sheet.classList.contains('grand-soir')||KoreaRecit.actif;}};
  };
})();