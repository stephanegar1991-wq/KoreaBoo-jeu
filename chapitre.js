// Relie les activités, les liens entre personnages et le soir du festival au moteur de game.js.
// game.js garde la progression et le calendrier. Ce fichier ne garde que le carnet de Hana.
(() => {
  'use strict';
  const C=window.KoreaCarnet,S=window.KoreaScene,A=window.KoreaAteliers,V=window.KoreaVoisins,Commerce=window.KoreaCommercants;
  const cle='koreaboo-hana-carnet',$=s=>document.querySelector(s);
  const jeux={market:'market',restaurant:'restaurant',stationery:'calligraphie',flowers:'bouquets',music:'beaute',photo:'photo',karaoke:'karaoke'};
  const annonces={
    market:'Tu as réuni du ruban, des piles et des boissons.',restaurant:'Les bénévoles sont servis. Dae est fier de toi !',
    stationery:'Ta bannière est accrochée au-dessus de la scène, au Playground.',flowers:'Tes bouquets décorent la scène. Va les voir au Playground !',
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
  const refaire={market:'Refaire les achats',restaurant:'Refaire le service',stationery:'Changer la bannière',flowers:'Changer les bouquets',music:'Revoir ma coiffure',photo:'Refaire la photo',karaoke:'Chanter encore'};
  // L'accueil des commerçants, avant chaque activité. La dernière phrase appelle la réponse de Hana.
  const accueils={
    market:[['Ara','Pour installer les stands, il faudra du ruban, des piles et quelques boissons pour l’équipe.'],
      ['Ara','Voilà la liste. Tu as '+C.wons(C.budget)+', et pas un de plus. S’il reste de quoi, fais plaisir à l’équipe !','sourire']],
    restaurant:[['Dae','Les bénévoles vont avoir besoin d’énergie. Je peux préparer un plat à partager.'],
      ['Dae','Les filles du studio donnent un coup de main aux stands. Prends leurs commandes, et retiens bien qui veut quoi !','sourire']],
    stationery:[['Eun','On va accrocher une bannière au-dessus de la scène, au Playground. Un seul mot, peint à la main.'],
      ['Eun','Choisis celui que tu veux offrir au quartier. Si ta main hésite, je la guiderai.','sourire']],
    flowers:[['Mira','Quelques fleurs et branches de cerisier transformeront la scène du Playground.'],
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
  // Les amies inséparables parlent du cadeau de Hana, juste avant d'entrer en scène.
  const enCoulisses={
    'Seo-jin':['Notre danse est à la première page de ton cahier. Ce soir, je n’ai pas besoin de la relire.','douce'],
    'Na-ri':['J’ai glissé notre photo dans la page aux étoiles. Elle monte sur scène avec nous !','ravie'],
    'Ji-won':['J’ai bu une tasse de ton thé avant de venir. Je n’ai plus froid du tout.','douce'],
    'So-yeon':['J’ai glissé une fleur de ta couronne dans ma manche. Elle me calme.','douce'],
    'Hye-jin':['L’écusson est cousu à l’intérieur. Le tigre danse avec nous. Chut.','taquine'],
    'Yu-jin':['Il reste un lait à la banane. On le partage après le spectacle, promis !','ravie']
  };
  // Ce que l'une d'elles fait pendant la danse.
  const surScene={
    'Yuna':'Dans la foule, Yuna crie ton nom plus fort que la musique.',
    'Seo-jin':'Seo-jin croise ton regard et sourit. C’est rare, sur scène.',
    'Na-ri':'Na-ri chante ton prénom entre deux pas.',
    'Ji-won':'Ji-won cale sa respiration sur la tienne.',
    'So-yeon':'So-yeon ferme les yeux. Elle te suit sans te regarder.',
    'Hye-jin':'Hye-jin tape dans ta main au passage. Personne d’autre n’y a droit.',
    'Yu-jin':'Yu-jin saute plus haut chaque fois qu’elle te croise.'
  };
  const bilans={
    soiree:'Les applaudissements sont chaleureux. Des voisins vous rejoignent pour danser au pied de la scène.',
    triomphe:'Toute la place applaudit par-dessus la musique. On vous réclame un rappel !',
    inoubliable:'Personne ne veut rentrer. Les mains sont levées, et Hongdae chante avec vous.'
  };

  window.KoreaChapitre=api=>{
    const carnet=C.charger(api.loadJson(cle,{})),tours={};
    const tenue=()=>api.costume()||api.costumes()[0];
    const contexte=()=>({fini:api.past,studio:api.studio,costume:api.costume()?.id||null,jour:api.jour()});
    const portrait=nom=>DreamStudio.portrait(nom);
    const decor=()=>({mot:carnet.stationery?.mot,encre:carnet.stationery?.encre,bouquets:carnet.flowers?.bouquets,ruban:carnet.flowers?.ruban,lanternes:carnet.market?.extra==='lanternes'});
    const etat=id=>carnet.secondaires[id];
    // 5 : après le festival, plus rien ne se compte.
    const jour=()=>carnet.fin?5:api.jour(),eclairs=()=>C.eclairs(carnet,jour());
    const {eclairsHtml,eclair}=window.KoreaBoutique;
    // Ce que la place du Playground montre : les choix de Hana, qui a promis de venir, et si le festival est passé.
    function applique(){
      window.KoreaFete.prepare({...decor(),fini:!!carnet.fin,danse:!!carnet.soir,invites:[...carnet.invites],faits:C.secondaires.map(m=>m.id).filter(id=>etat(id)==='fait'),
        get costume(){return api.costume()?.id||null;},get ferveur(){return C.elan(C.preparation(carnet,contexte()));}},api.jour());
      window.HongdaeWeather.soiree(api.jour()>3&&!carnet.fin);
    }
    function sauve(){api.saveJson(cle,carnet);applique();api.rafraichir();}
    const son=nom=>api.audio?.()?.touche?.(nom);
    // Ce que les dernières actions ont changé depuis la dernière annonce : ferveur du festival et liens.
    const mesure=()=>({ferveur:C.elan(C.preparation(carnet,contexte())),liens:C.liens(carnet,contexte()),bourse:C.bourse(carnet,contexte())});
    let repere=null;
    function gains(){
      const avant=repere,ici=repere=mesure(),liste=[];if(!avant)return liste;
      const plus=C.amis.filter(nom=>ici.liens[nom]>avant.liens[nom]),troupe=C.danseuses.every(nom=>plus.includes(nom));
      if(ici.ferveur>avant.ferveur&&!carnet.fin)liste.push('Ferveur du festival +'+(ici.ferveur-avant.ferveur)+' · '+Math.min(100,ici.ferveur)+' %');
      if(ici.bourse>avant.bourse)liste.push('Porte-monnaie +'+C.wons(ici.bourse-avant.bourse));
      if(plus.length)liste.push('♥ '+(troupe?['Toute la troupe',...plus.filter(nom=>nom==='Yuna')]:plus).join(', '));
      return liste;
    }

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
      const note={photo:'nettete',karaoke:'justesse'}[id];
      if(note&&carnet[id])resultat={...resultat,[note]:Math.max(resultat[note],carnet[id][note])};
      carnet[id]=resultat;Object.assign(carnet,C.charger(carnet));sauve();
      // Le mot de la fin parle du lendemain : il n'a de sens que la veille du festival.
      if(id==='karaoke'&&!api.past(id))finSoiree();else conclut(id);
    }
    function conclut(id){
      api.closeSheet();
      if(!api.past(id)){api.completeQuest(id,annonces[id]);return;}
      gains();son('page');api.toast('C’est noté dans le carnet de Hana.');
    }
    function finSoiree(){
      const {duo}=carnet.karaoke;
      api.parle(duo,apresDuo[duo],()=>conclut('karaoke'),'À demain !',{humeur:duo==='Ji-won'||duo==='So-yeon'?'douce':'rire'});
    }
    function accueille(id){suite(accueils[id],()=>commence(id),partants[id],{tenue:id==='photo'?tenue().id:null,autre:['Plus tard',api.closeSheet]});}
    // Au Kimchi House, chacune passe commande avant le service.
    function commence(id){
      if(id!=='restaurant'){ouvrir(id);return;}
      suite(C.plats.map(({ami})=>[ami,C.commandes[ami],{'Yu-jin':'ravie','So-yeon':'pensive','Ji-won':'douce','Hye-jin':'taquine','Na-ri':'ravie'}[ami]]),()=>ouvrir(id),'Passer en cuisine');
    }
    // Vrai si la rencontre a été prise en charge ici.
    function rencontre(cible){
      const lieu=api.piece(),id=lieu.id,parle=cible.type==='npc';
      if(parle&&enquete(lieu))return true;
      const activite=jeux[id]&&(parle||cible.prop?.questId===id);
      if(activite&&!api.past(id)&&api.disponible(id)){
        // La chanson est déjà dans le carnet : il ne manque que l'au revoir.
        if(id==='karaoke'&&carnet.karaoke)finSoiree();else accueille(id);
        return true;
      }
      if(parle||(activite&&api.past(id))){bavarde(lieu);return true;}
      return false;
    }
    // Une conversation avec un commerçant ou un habitant : ce qu'il a à dire ce jour-là, puis ce que Hana veut lui demander.
    function bavarde(lieu,plus=[]){
      const nom=lieu.room.npc.name,qui=Commerce.de(lieu.id),fait=jeux[lieu.id]&&api.past(lieu.id);
      const apres=fait?C.apres(lieu.id,carnet):lieu.id==='pets'&&etat('chat')==='fait'?quartier.nomDuChat()+' a encore vidé sa gamelle. Il s’assoit près de la porte. Je crois que c’est toi qu’il attend.':null;
      const liste=V.phrases(qui,{jour:api.jour(),fini:carnet.fin,danse:!!carnet.soir,reponse:carnet.voisins[qui],apres,invite:!C.invites.includes(qui)||carnet.invites.includes(qui)}),i=tours[qui]??0;tours[qui]=i+1;
      api.dialogue(nom,liste.length?liste[i%liste.length]:lieu.room.npc.line);
      for(const [label,action] of missionsDe(nom))api.bouton(label,action);
      if(V.gens[qui]&&!carnet.voisins[qui])api.bouton('Discuter un moment',()=>rencontreVoisin(qui));
      for(const [label,action] of boutique.vente(lieu))api.bouton(label,action,false);
      for(const [label,action] of plus)api.bouton(label,action,false);
      if(fait)api.bouton(refaire[lieu.id],()=>commence(lieu.id),false);
      api.bouton('À bientôt',api.closeSheet,false);
    }
    function rencontreVoisin(qui){
      const {nom,question,reponses}=V.gens[qui];
      questionne(nom,question,reponses,'Merci '+nom,id=>{
        const offre=C.apportDe(qui),energie=offre==='eclair'?C.reconforte(carnet,jour()):0;
        if(!energie)son('coeur');carnet.voisins[qui]=id;sauve();const gain=gains().map(g=>/^Ferveur\D*(\+\d+)/.exec(g)?.[1]).find(Boolean);
        return nom+' se souviendra de toi'+(offre==='prix'?' · Prix d’amie dans sa boutique':energie?' · Énergie +'+energie+' ⚡':'')+(gain?' · Ferveur '+gain:'');
      });
    }

    // --- Missions secondaires -----------------------------------------------
    // Une demande se note dans le journal, une trouvaille tinte. La réussite a sa propre musique.
    function change(id,valeur){if(valeur!=='fait')son(valeur==='demande'?'page':'conseil');carnet.secondaires[id]=valeur;sauve();}
    const secondaire=id=>C.secondaires.find(m=>m.id===id);
    // Une mission du festival n'est plus proposée une fois le spectacle dansé.
    const permise=id=>{const m=secondaire(id);return api.past(m.apres)&&!(m.festival&&(carnet.fin||carnet.soir));};
    const lien=nom=>C.liens(carnet,contexte())[nom];
    // Le lien ne « se renforce » que si un cœur s'est vraiment ouvert. Sinon, le dernier attend un cadeau.
    const renforce=(nom,avant)=>lien(nom)>avant?'Ton lien avec '+nom+' se renforce':nom+' s’en souviendra'+(carnet.cadeaux.includes(nom)?'':' · Le dernier cœur attend un cadeau');
    function reussit(id){
      const mission=secondaire(id),avant=mission.ami&&lien(mission.ami);
      change(id,'fait');api.closeSheet();api.accomplie(mission.nom,mission.effet||renforce(mission.ami,avant)+'.');
    }
    // Comment retrouver des forces aujourd'hui, selon ce que Hana a déjà mangé.
    const repos=()=>{const f=C.faim(carnet,jour());return f.includes('repas')?'Un repas ou une bonne nuit':f.length?'Un encas ou une bonne nuit':'Elle a déjà bien mangé aujourd’hui : une bonne nuit';};
    // Rendre un service coûte un éclair, au moment où Hana accepte. Trop fatiguée, elle reviendra : rien n'est perdu.
    function propose(id,qui,repliques,label,ensuite=api.closeSheet){
      if(!eclairs()){
        api.dialogue(null,'Hana aimerait aider '+qui+', mais elle n’a plus d’énergie. '+repos()+', et elle pourra revenir.');
        api.bouton('À bientôt',api.closeSheet);return;
      }
      suite(repliques,()=>{C.depense(carnet,jour());change(id,'demande');ensuite();},label+(jour()<5?' · 1 ⚡':''),{autre:['Plus tard',api.closeSheet]});
    }
    // Répliques : [nom, texte, expression]. options.autre ajoute une seconde réponse à la dernière.
    function suite(repliques,fin,label='Continuer',options={},i=0){
      const [nom,texte,humeur]=repliques[i],derniere=i===repliques.length-1;
      api.parle(nom,texte,()=>derniere?fin():suite(repliques,fin,label,options,i+1),derniere?label:'Continuer',{humeur,tenue:options.tenue});
      if(derniere&&options.autre)api.bouton(...options.autre,false);
    }
    // Une vraie question, plusieurs réponses. Le personnage s'en souviendra. note(id) garde la réponse et renvoie le message final.
    function questionne(nom,question,reponses,adieu,note){
      api.dialogue(nom,question[0],{humeur:question[1]});
      for(const r of reponses)api.bouton(r.texte,()=>{
        const message=note(r.id);
        api.parle(nom,r.reaction[0],()=>{api.closeSheet();api.toast(message);},adieu,{humeur:r.reaction[1]});
      });
    }
    function retient(quoi,nom,id){const avant=lien(nom);carnet[quoi][nom]=id;sauve();gains();if(lien(nom)>avant)son('coeur');return renforce(nom,avant);}
    function confie(nom){const {question,reponses}=C.confidences[nom];questionne(nom,question,reponses,'À bientôt',id=>retient('reponses',nom,id));}
    // Un moment à deux, réservé aux amitiés déjà solides.
    function seConfie(nom){
      const {recit,reponses}=C.secrets[nom],debut=recit.slice(0,-1).map(([texte,humeur])=>[nom,texte,humeur]);
      suite(debut,()=>questionne(nom,recit.at(-1),reponses,'Merci, '+nom,id=>retient('secrets',nom,id)));
    }
    const quartier=window.KoreaQuartier({api,carnet,suite,change,propose,reussit,sauve});
    const boutique=window.KoreaBoutique({api,carnet,suite,sauve,gains,contexte});
    function memoire(){
      api.openSheet('Le geste oublié','DREAM DANCE STUDIO','<div id="atelier"></div>');api.sheet.classList.add('atelier-ouvert');
      A.memoire($('#atelier'),{valider:()=>{change('geste','trouve');finGeste();}});
    }
    function finGeste(){
      suite([
        ['Ji-won','C’est lui. C’est exactement lui.','surprise'],
        ['Hana','Ma mère me le faisait refaire jusqu’à ce que j’arrête de compter.','emue'],
        ['Ji-won','Alors c’est avec ce geste que nous ouvrirons le spectacle.','douce']
      ],()=>reussit('geste'),'Avec plaisir');
    }
    // Propositions ajoutées à la conversation : [texte du bouton, action].
    function propositions(nom){
      if(!api.past(nom==='Yuna'?'cafe':'arcade'))return [];
      const parler=!carnet.reponses[nom]?[['Discuter un moment',()=>confie(nom)]]:!carnet.secrets[nom]&&C.liens(carnet,contexte())[nom]>=3?[['Rester un peu avec elle',()=>seConfie(nom)]]:[];
      return [...missionsDe(nom),...parler,...boutique.offrir(nom)];
    }
    function missionsDe(nom){
      const id=quartier.missionDe(nom)||{'Yuna':'barista','Hye-jin':'defi','Na-ri':'porte-bonheur','Ji-won':'geste'}[nom];
      if(!id||!permise(id)||etat(id)==='fait')return [];
      if(quartier.missionDe(nom))return quartier.missionsDe(nom);
      if(nom==='Yuna'){
        // Le passage du personnel ne s'ouvre que si Hana accepte.
        if(!etat('barista'))return [['Lui préparer un café',()=>propose('barista','Yuna',[['Yuna','Pour moi ? Personne ne m’a jamais préparé un café ici ! Entre par le passage au bout du comptoir, le poste espresso est libre.','rire']],'J’y vais',()=>{SakuraExpansion.authorize();api.closeSheet();})]];
        if(etat('barista')==='trouve')return [['Lui servir son espresso',()=>suite([
          ['Yuna','Attends… Il est meilleur que le mien. Ne le répète à personne !','rire'],
          ['Hana','Tu sers tout le quartier. Il était temps que quelqu’un s’occupe de toi.','douce']
        ],()=>reussit('barista'),'Santé !')]];
      }
      if(nom==='Hye-jin'&&etat('defi')!=='fait'){
        const gagne=()=>(api.studio.best||0)>=75,montre=()=>suite([['Hye-jin',api.studio.best+' % ! Bon. Une parole est une parole. Le solo du milieu est à toi, Hana.','fiere']],()=>reussit('defi'),'Marché conclu');
        // Hye-jin lance d'abord son défi. Si Hana a déjà fait mieux, elle peut le montrer aussitôt.
        if(!etat('defi'))return [['Un défi ?',()=>suite([['Hye-jin','Le solo du milieu, c’est le mien. Mais si tu fais 75 % à l’entraînement, je te le laisse. Tu es partante ?','taquine']],()=>{change('defi','demande');if(gagne())montre();else api.closeSheet();},gagne()?'Montrer ton score':'Pari tenu')]];
        if(gagne())return [['Montrer ton score',montre]];
      }
      if(nom==='Na-ri'){
        if(!etat('porte-bonheur'))return [['Tu as l’air inquiète',()=>propose('porte-bonheur','Na-ri',[
          ['Na-ri','J’ai perdu l’étoile argentée de mon téléphone. C’est mon porte-bonheur, je l’ai toujours sur moi !','triste'],
          ['Na-ri','L’autre soir, on est passées au Seoul Market, puis on a traîné dans la rue. Je ne sais plus où…','inquiete']
        ],'Je vais la chercher')]];
        if(etat('porte-bonheur')==='trouve')return [['Lui rendre son étoile',()=>suite([['Na-ri','Mon étoile ! Hana, tu es incroyable ! Cette fois, je l’accroche avec un double nœud.','ravie']],()=>reussit('porte-bonheur'),'De rien !')]];
      }
      if(nom==='Ji-won'&&etat('geste')==='trouve')return [['Lui remontrer le geste',finGeste]];
      // L'éclair est déjà payé : le geste se reprend où Hana l'a laissé.
      if(nom==='Ji-won'&&etat('geste')==='demande')return [['Reprendre le geste oublié',memoire]];
      if(nom==='Ji-won'&&etat('geste')!=='fait')return [['Parler du geste oublié',()=>propose('geste','Ji-won',[
        ['Ji-won','Ma grand-mère ouvrait les fêtes avec un enchaînement que personne n’a jamais noté. Je n’en connais que le début.','pensive'],
        ['Hana','Attends… Ma mère m’en avait appris un qui commence comme ça.','pensive']
      ],'Lui montrer',memoire)]];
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
        // Chercher l'étoile n'empêche ni de faire un achat, ni de discuter.
        api.bouton('Parler d’autre chose',()=>bavarde(lieu),false);
        return true;
      }
      return false;
    }
    // Appelé quand Hana termine un espresso au poste barista.
    function espresso(){
      if(etat('barista')==='demande'){change('barista','trouve');api.toast('L’espresso de Yuna est prêt. Va le lui servir !');return true;}
      if(!api.past('cafe'))return false;
      if(!C.pourboireDu(carnet,carnet.fin?5:api.jour())){api.toast('Espresso servi · Plus de pourboires pour aujourd’hui');return true;}
      // Un client passe toujours par là. Yuna laisse les pourboires à la personne qui a préparé le café.
      carnet.pourboires++;sauve();gains();api.toast('Espresso servi · Pourboire de '+C.typo(C.wons(C.pourboire)));return true;
    }
    function parole(nom,defaut){
      const liste=C.bavardage(nom,carnet,contexte());if(defaut&&(api.jour()<4||carnet.fin))liste.push(defaut);
      if(!liste.length)return null;
      const i=tours[nom]??0;tours[nom]=i+1;return liste[i%liste.length];
    }

    // --- Journal --------------------------------------------------------------
    const visibles=()=>C.secondaires.filter(m=>api.past(m.apres)&&(etat(m.id)==='fait'||permise(m.id)));
    function objectif(m){
      const e=etat(m.id),pas=quartier.etape(m.id);
      if(pas)return pas[0];
      if(m.id==='barista')return e==='trouve'?'Servir l’espresso à Yuna.':e?'Préparer un espresso au poste barista, derrière le comptoir.':'Parler à Yuna au Sakura Café.';
      if(m.id==='defi')return e?'Atteindre 75 % à l’entraînement, puis retrouver Hye-jin. Record actuel : '+(api.studio.best||0)+' %.':'Parler à Hye-jin au studio.';
      if(m.id==='porte-bonheur')return e==='trouve'?'Rapporter l’étoile à Na-ri, au studio.':e?'Refaire le trajet de Na-ri, en commençant par le Seoul Market.':'Parler à Na-ri au studio.';
      return 'Parler à Ji-won au studio.';
    }
    const endroit=m=>quartier.etape(m.id)?.[1]||(m.id==='porte-bonheur'&&etat(m.id)==='demande'?'Hongdae':m.lieu);
    // Ce que Hana cherche en ce moment, en dehors des missions principales. Les passants peuvent l'aider.
    const cherche=id=>C.invites.includes(id)?etat('invitations')==='demande'&&!carnet.invites.includes(id):id.startsWith('cadeau-')?boutique.cherche(id.slice(7)):etat(id)==='demande';
    // Quelqu'un attend Hana : un « ! » le signale dans la pièce.
    const signale=nom=>missionsDe(nom).length>0||(etat('porte-bonheur')==='demande'&&['Ara','Hyun'].includes(nom));
    // Ce qu'un service rapporte, et ce qu'il coûte. Le défi se paie déjà en entraînements.
    const recompense=m=>[m.ami&&'♥ '+m.ami,C.mercis[m.id]&&C.wons(C.mercis[m.id]),!carnet.soir&&!carnet.fin&&'Ferveur +1'].filter(Boolean).join(' · ');
    const cout=m=>!etat(m.id)&&m.id!=='defi'&&jour()<5?'Coûte 1 '+eclair+' · ':'';
    // Une mission secondaire peut être suivie comme une mission principale.
    const annexes=()=>visibles().filter(m=>etat(m.id)!=='fait').map(m=>({id:'annexe-'+m.id,name:m.nom,description:m.description,objective:objectif(m),location:endroit(m)}));
    function ongletSecondaires(bouton){
      const liste=visibles();
      if(!liste.length)return '<p class="journal-empty">Aucune mission secondaire disponible pour le moment.</p>';
      return '<div class="journal-list">'+liste.map(m=>{
        const fait=etat(m.id)==='fait';
        return '<details class="journal-entry'+(fait?' journal-entry-done':'')+'" data-secondaire="'+m.id+'"><summary><span class="entry-symbol" aria-hidden="true">'+(fait?'✓':'◇')+'</span><span class="entry-heading"><strong>'+m.nom+'</strong><span class="entry-location">'+(fait?m.lieu:endroit(m))+'</span></span><span class="entry-chevron" aria-hidden="true"></span></summary><div class="entry-description"><p>'+m.description+'</p>'+(fait?'<p>'+(m.effet||'Ton lien avec '+m.ami+' s’est renforcé.')+'</p>':'<p class="mission-goal">'+objectif(m)+'</p><p class="mission-gain">'+C.typo(cout(m)+'Rapporte '+recompense(m))+'</p>'+bouton('annexe-'+m.id,m.nom))+'</div></details>';
      }).join('')+'</div>';
    }
    function ongletCarnet(){
      const liens=C.liens(carnet,contexte()),souvenirs=[];
      if(carnet.photo)souvenirs.push('<figure><canvas data-souvenir="photo" width="480" height="340"></canvas><figcaption>Photo de l’équipe</figcaption></figure>');
      if(carnet.stationery)souvenirs.push('<figure><canvas data-souvenir="banniere" width="240" height="340"></canvas><figcaption>'+C.nomDe(C.mots,carnet.stationery.mot)+'</figcaption></figure>');
      if(carnet.flowers)souvenirs.push('<figure><canvas data-souvenir="fleurs" width="400" height="340"></canvas><figcaption>Bouquets de la scène</figcaption></figure>');
      const soir=carnet.soir?'<p class="carnet-soir"><strong>'+C.nomFin(carnet.soir)+'</strong> Festival des chamans · ferveur '+carnet.soir.ferveur+' %</p>':'';
      const liste=C.preparation(carnet,contexte()),elan=Math.min(100,C.elan(liste));
      const ferveur=carnet.fin?'':'<h3>Ferveur du festival</h3><div class="carnet-ferveur"><div role="img" aria-label="'+elan+' % avant la danse"><i style="width:'+elan+'%"></i></div><b>'+elan+' %</b></div><p class="carnet-note">'+C.typo('Les préparatifs et tes amies apportent jusqu’à '+C.avantDanse+' %. La danse fera le reste.')+(liste.length?'<br>'+liste.map(x=>x.texte+' <b>+'+x.points+'</b>').join(' · '):'')+'</p>';
      const connus=V.noms.filter(qui=>carnet.voisins[qui]);
      const voisinage='<h3>Voisins · '+connus.length+' sur '+V.noms.length+'</h3>'+(connus.length?'<ul class="carnet-voisins">'+connus.map(qui=>'<li>'+KoreaDialogue.portrait(V.gens[qui].nom,'neutre',Commerce.poses(qui))+'<span>'+V.gens[qui].nom+'</span>'+(C.apportDe(qui)==='prix'?'<small>Prix d’amie</small>':'')+'</li>').join('')+'</ul>':'<p class="carnet-note">Discute un moment avec les commerçants et les habitants : ils se souviendront de toi. Certains te feront un prix d’amie, les autres te redonneront un éclair, une fois par jour.</p>');
      return '<div class="carnet">'+soir+ferveur+'<h3>Liens</h3><ul class="carnet-liens">'+C.amis.map(nom=>'<li>'+portrait(nom)+'<div><strong>'+nom+'</strong><span class="coeurs" role="img" aria-label="Lien '+liens[nom]+' sur 5">'+'♥'.repeat(liens[nom])+'<i>'+'♥'.repeat(5-liens[nom])+'</i></span><small>'+C.niveau(liens[nom])+(liens[nom]===4&&!carnet.cadeaux.includes(nom)?C.typo(' · un cadeau ?'):'')+'</small></div><p class="lien-aide'+(liens[nom]>=5?' ouverte':'')+'">'+(liens[nom]>=5?'':'<b>À cinq cœurs</b> ')+C.typo(C.aides[nom])+'</p></li>').join('')+'</ul><p class="carnet-note">Le dernier cœur s’ouvre avec un cadeau bien choisi. Avant chaque danse, tu choisis deux amies à cinq cœurs pour t’aider.</p>'+boutique.carnetHtml()+voisinage+(souvenirs.length?'<h3>Souvenirs</h3><div class="carnet-souvenirs">'+souvenirs.join('')+'</div>':'')+'</div>';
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
      return {id:'grand-soir',name:'Le grand soir',description:'Tout le quartier est réuni au Playground pour le festival des chamans.',
        objective:carnet.soir?'Retrouver Yuna devant la scène.':'Rejoindre la troupe au Playground, tout au bout de la rue principale.',location:'Scène du Playground · Hongdae'};
    }
    function entrer(){
      if(carnet.fin){
        api.dialogue(null,'Les planches gardent la trace des pas. Il suffit de fermer les yeux pour entendre la foule.');
        api.bouton('Revivre le spectacle',entree);api.bouton('Revoir le lendemain',lendemain,false);api.bouton('Repartir',api.closeSheet,false);return;
      }
      if(carnet.soir){
        // Hana peut remonter sur scène avant de finir la soirée.
        api.dialogue(null,'Yuna te fait de grands signes. Sur scène, les lumières sont encore allumées.');
        api.bouton('Retrouver Yuna',apres);api.bouton('Danser encore',entree,false);return;
      }
      if(!api.costume()){
        api.parle('Seo-jin','Minji a apporté les trois costumes en coulisses. Choisis le tien, et reviens vite me voir !',()=>api.essayer(),'Choisir mon costume',{humeur:'surprise'});return;
      }
      coulisses();
    }
    function coulisses(){
      const id=tenue().id,duo=carnet.karaoke?.duo;
      // Deux inséparables au plus, parmi celles qui n'ont pas déjà quelque chose à dire.
      const parlent=['Yuna',duo,...C.secondaires.filter(m=>m.ami&&etat(m.id)==='fait').map(m=>m.ami)];
      const complices=C.inseparables(carnet,contexte()).filter(nom=>!parlent.includes(nom)).slice(0,2);
      suite([
        ['Seo-jin','Vous entendez ? Tout le quartier est là. On a travaillé pour ça, alors respirez et profitez.','sourire'],
        ['Seo-jin',C.reactions[id]['Seo-jin'],'surprise'],
        ...(etat('porte-bonheur')==='fait'?[['Na-ri','Mon étoile est accrochée à ma manche. Avec elle et avec toi, on ne risque rien !','ravie']]:[]),
        ...(etat('geste')==='fait'?[['Ji-won','On ouvre avec le geste de ta mère. Je te suis, Hana.','douce']]:[]),
        ...(etat('tapis')==='fait'?[['Yu-jin','Les tapis de Taeho sont en place. Au refrain, garde un œil en l’air !','ravie']]:[]),
        ...(etat('defi')==='fait'?[['Hye-jin','Le solo du milieu est à toi. Montre-leur.','fiere']]:[]),
        ...complices.map(nom=>[nom,...enCoulisses[nom]]),
        ...(duo&&duo!=='Yuna'?[[duo,'Après notre duo, plus rien ne me fait peur.','rire']]:[]),
        ['Hana','Ma mère adorait ces fêtes. Ce soir, je danse aussi pour elle.','emue'],
        ['Seo-jin','C’est à nous !','taquine']
      ],entree,'En place !',{tenue:id});
    }
    // Le dernier moment avant la danse : l'énergie, les deux amies qui aident, et la possibilité de reculer.
    function entree(){
      const reste=carnet.soir||carnet.fin?0:C.secondaires.filter(m=>m.festival&&permise(m.id)&&etat(m.id)!=='fait').length,manger=!carnet.fin&&eclairs()<C.energieMax&&C.faim(carnet,jour()).length>0;
      api.openSheet('Juste avant d’entrer','LE FESTIVAL DES CHAMANS','<div id="atelier"></div>');api.sheet.classList.add('atelier-ouvert');
      equipe($('#atelier'),'Suis les mouvements quand ils atteignent la ligne lumineuse. Quoi qu’il arrive, le spectacle ira jusqu’au bout.'+(reste?' Une fois sur scène, tu ne pourras plus finir les missions du festival. Il t’en reste '+reste+'.':''),manger?'Manger un peu t’en donnerait d’autres.':'');
      api.bouton('Entrer en scène',()=>spectacle());api.bouton('Mode lent',()=>spectacle(true),false);if(reste||manger)api.bouton('Pas encore',api.closeSheet,false);
    }
    // Avant chaque danse : ce que l'énergie va rattraper, et les amies qui aident. Les cartes ne se choisissent qu'à partir de trois.
    function equipe(host,consigne,conseil=''){
      const possibles=C.inseparables(carnet,contexte()),n=eclairs();
      function peint(focus){
        const choisies=C.equipe(carnet,contexte());
        host.innerHTML='<div class="atelier at-equipe"><p class="at-consigne">'+C.typo(consigne)+'</p><p class="eq-energie">'+eclairsHtml(n)+'<span>'+C.typo((n?n>1?'Tes éclairs rattraperont '+n+' pas ratés.':'Ton éclair rattrapera un pas raté.':'Sans éclair, aucun pas raté ne sera rattrapé.')+(conseil?' '+conseil:''))+'</span></p>'+
          (possibles.length?'<h3>'+(possibles.length>C.placesEquipe?'Choisis deux amies pour t’aider':possibles.length>1?'Elles t’aident':'Elle t’aide')+'</h3><div class="eq-amies" role="group" aria-label="Amies qui aident Hana">'+possibles.map(nom=>'<button type="button" data-equipe="'+nom+'" aria-pressed="'+choisies.includes(nom)+'"'+(possibles.length>C.placesEquipe?'':' disabled')+'>'+portrait(nom)+'<span><strong>'+nom+'</strong>'+C.typo(C.aides[nom])+'</span></button>').join('')+'</div>':'<p class="carnet-note">'+C.typo('Une amie à cinq cœurs pourrait t’aider pendant la danse.')+'</p>')+'</div>';
        host.querySelectorAll('[data-equipe]').forEach(b=>b.onclick=()=>{C.choisitAmie(carnet,contexte(),b.dataset.equipe);sauve();peint(b.dataset.equipe);});
        if(focus)host.querySelector('[data-equipe="'+focus+'"]').focus({preventScroll:true});
      }
      peint();
    }
    // Ce que l'énergie et les amies ont apporté pendant la danse qui vient de finir.
    const aidesRecues=r=>[...(r.rattrapes?[eclair+' '+r.rattrapes+' pas rattrapé'+(r.rattrapes>1?'s':'')]:[]),...Object.entries(r.apports||{}).filter(([nom])=>C.amis.includes(nom)).map(([nom,points])=>nom+' +'+points)];
    function spectacle(lent=false){
      const costume=tenue().id,liste=C.preparation(carnet,contexte()),elan=C.elan(liste),d=decor(),audio=api.audio();
      const proches=C.inseparables(carnet,contexte()),aides=C.equipe(carnet,contexte()),complice=aides[0];
      api.openSheet('Le festival des chamans','HONGDAE','<div class="spectacle"><canvas class="spectacle-scene" aria-label="Hana et la troupe sur la scène du festival"></canvas><div class="spectacle-jauge" role="img" aria-label="Ferveur du public"><span>Ferveur</span><div><i></i></div></div><p class="spectacle-voix" aria-live="polite"></p><div id="dance-game"></div></div>');
      api.sheet.classList.add('grand-soir');
      const canvas=$('.spectacle-scene'),voix=$('.spectacle-voix'),jauge=$('.spectacle-jauge i'),zone=$('.spectacle');
      let cible=elan/100,chaleur=.08,pas=null,horloge=0,derniereVoix='',envol=null;
      const annonce=[[0,'Les lumières s’éteignent. La place se tait.'],[2.2,etat('geste')==='fait'?'Le geste de ta mère ouvre la danse.':'La troupe s’élance.'],...(complice?[[4.6,surScene[complice]]]:[]),[7,C.reactions[costume].public],...(etat('invitations')==='fait'?[[10.8,'Au premier rang, M. Baek bat la mesure avec sa canne.']]:[]),
        [13.4,etat('defi')==='fait'?'Hye-jin s’efface. Le solo est à toi !':'La foule tape dans ses mains.'],...(etat('tapis')==='fait'?[[17.2,'Yu-jin compte jusqu’à deux…']]:[]),[20,d.lanternes?'Les lanternes se balancent au rythme de la musique.':'Les derniers rangs dansent aussi.'],...(etat('soiree')==='fait'?[[23.2,'Le Moon After Dark a coupé sa musique pour vous écouter.']]:[]),[26,proches.length>4?'Tes amies dansent toutes pour toi. Encore quelques pas !':'Encore quelques pas !']];
      S.preparer(costume);
      A.boucle(t=>{
        horloge=t;chaleur+=(cible-chaleur)*.035;
        const {c,w,h}=S.toile(canvas),piste=zone.querySelector('.dance-track');
        const libre=piste?Math.max(.45,piste.offsetTop/Math.max(1,zone.clientHeight)-.015):.7;
        // La scène occupe la place libre entre les annonces du haut et la piste de danse.
        const haut=(voix.offsetTop+30)/Math.max(1,zone.clientHeight),bas=libre-.045;
        S.festival(c,w,h,t,{...d,costume,ferveur:chaleur,pas:pas&&{lane:pas.lane,age:t-pas.t},salto:envol===null?null:t-envol,bas,haut:Math.max(.42,bas-haut)});
        jauge.style.width=Math.round(chaleur*100)+'%';
      });
      DreamStudio.rhythm($('#dance-game'),{slow:lent,volume:audio.enabled?Math.min(1,audio.levels.music*1.1):0,window:C.aisance(api.studio.xp),aides,eclairs:eclairs(),
        onStep:({lane,score})=>{if(lane!==null)pas={lane,t:horloge};cible=Math.min(1,(elan+Math.min(100,score/29)*C.danse)/100);},
        onTime:t=>{if(envol===null&&t>=18.45&&etat('tapis')==='fait')envol=horloge;const v=annonce.filter(([a])=>a<=t).at(-1)?.[1]||'';if(v!==derniereVoix){derniereVoix=v;voix.textContent=v;
          // La place se tait, puis le public réagit à chaque moment fort, de plus en plus fort.
          if(t>2)audio.joue('public',{vol:.45+.75*chaleur});}},
        onFinish:r=>{
          const f=C.ferveur(liste,r.accuracy);
          if(!carnet.soir||f>=carnet.soir.ferveur)carnet.soir={ferveur:f,precision:r.accuracy,fin:C.issue(f).id};
          sauve();audio.touche(C.issue(f).id==='soiree'?'public':'ovation');bilan(f,r,liste,costume);
        }});
    }
    function bilan(f,r,liste,costume){
      const issue=C.issue(f),plus=C.suivante(f),proches=C.inseparables(carnet,contexte()),aide=aidesRecues(r);
      // Ce qui manque pour une plus belle fin, et le moyen le plus proche d'y arriver.
      const manque=plus?'Encore '+(plus.des-f)+' % pour « '+plus.titre+' ». '+(C.ferveur(liste,95)>=plus.des?'Une danse plus précise peut suffire.':'La danse seule ne suffira pas : il faut aussi des amies proches et tout un quartier dans le public.')+(!carnet.fin&&eclairs()<C.energieMax&&C.faim(carnet,jour()).length?' Manger avant de danser aide aussi.':''):'';
      const apports=[{texte:'Ta danse',points:f-C.elan(liste)},...liste,{texte:'Le public venu par curiosité',points:C.curieux}];
      api.openSheet(issue.titre,'LE FESTIVAL DES CHAMANS','<div class="bilan"><canvas class="bilan-scene" aria-label="La scène à la fin du spectacle"></canvas><div class="bilan-texte"><div class="dance-result"><strong>'+f+' %</strong><span>de ferveur<br><small>Danse : '+r.accuracy+' % de précision</small></span></div><p>'+bilans[issue.id]+'</p>'+(manque?'<p class="bilan-manque">'+C.typo(manque)+'</p>':'')+
        (aide.length?'<p class="bilan-aides">Pendant la danse · '+C.typo(aide.join(' · '))+'</p>':'')+
        (proches.length?'<div class="bilan-amies" role="group" aria-label="Inséparables : '+proches.join(', ')+'">'+proches.map(portrait).join('')+'<span>Inséparable'+(proches.length>1?'s':'')+'</span></div>':'')+
        '<h3>Ce que vous avez apporté</h3><ul>'+apports.map(x=>'<li><span>'+x.texte+'</span><b>+'+x.points+'</b></li>').join('')+'</ul></div></div>');
      api.sheet.classList.add('bilan-ouvert');
      const canvas=$('.bilan-scene'),d=decor();
      A.boucle(t=>{const {c,w,h}=S.toile(canvas);S.festival(c,w,h,t,{...d,costume,ferveur:f/100,bas:.86,haut:.82});});
      if(carnet.fin)api.bouton('Terminer',api.closeSheet);else api.bouton('Retrouver Yuna',apres);
      api.bouton('Danser encore',entree,false);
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
        if(premiere)api.toast('Fin du chapitre 1 · Hongdae reste ouvert à la promenade');
      }});
    }

    applique();repere=mesure();
    return {carnet,rencontre,bavarde,gains,annexes,chat:quartier.chat,approcher:quartier.approcher,propositions,parole,espresso,cherche,vente:boutique.vente,bourse:boutique.bourse,eclairs,repos,depense:()=>{const paye=C.depense(carnet,jour());sauve();return paye;},equipe,aides:()=>C.equipe(carnet,contexte()),apports:aidesRecues,signale,
      // Pour les conseils : les amies inséparables, et la première qui n'attend plus qu'un cadeau.
      amities:()=>{const l=C.liens(carnet,contexte());return {inseparables:C.inseparables(carnet,contexte()),amie:C.amis.find(nom=>l[nom]===4&&!carnet.cadeaux.includes(nom))||null};},ongletSecondaires,ongletCarnet,peindreCarnet,ici,etiquette,tache,entrer,applique,
      // La trottinette du jour : son prix, si elle est déjà louée, et où Hana l'a laissée.
      trottinette:{get due(){return C.locationDue(carnet,jour());},get louee(){return C.louee(carnet,jour());},get place(){return C.garee(carnet,jour());},
        loue(){const prix=C.loue(carnet,contexte(),jour());if(prix!==null){sauve();repere=mesure();}return prix;},
        gare(place){carnet.trottinette.place=place&&{...place,x:Math.round(place.x),jour:jour()};sauve();}},
      get fini(){return carnet.fin;},
      get enCours(){return api.sheet.classList.contains('grand-soir')||KoreaRecit.actif;}};
  };
})();