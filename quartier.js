// Missions secondaires du quartier : invitations, chat du jardin, tapis de Yu-jin, fête du Moon After Dark.
// Ici, on avance en écoutant les gens. Une mauvaise réponse fait réagir, puis se retire : personne ne reste bloqué.
(() => {
  'use strict';
  const C=window.KoreaCarnet;
  const nomDuChat=carnet=>C.chats.find(x=>x.id===carnet.chat)?.nom||'Le chat';
  // Les trois voisins qui ne viennent jamais : leur accueil, leur excuse, et la réponse qui les touche.
  const voisins={
    'Sora':{id:'sora',lieu:'Sora, à la Résidence Hongdae',accueil:['Une invitation ? Avec mon nom écrit à la main…','surprise'],
      excuse:['Quarante appartements, et une seule paire d’oreilles. Dès que la musique monte, c’est à ma porte qu’on frappe. Je ferais mieux de rester ici.','inquiete'],
      choix:[
        {texte:'Mettez des bouchons d’oreille.',reaction:['J’en ai déjà. Alors les gens frappent plus fort.','taquine']},
        {texte:'Et si vous invitiez ceux qui se plaignent ?',juste:true,reaction:['Eux ? Ha ! Au moins, ils sauront à qui se plaindre. Donne, je l’affiche dans l’ascenseur.','rire']},
        {texte:'On jouera tout doucement.',reaction:['Avec Na-ri dans la troupe ? Ne me fais pas rire.','rire']}]},
    'M. Baek':{id:'baek',lieu:'M. Baek, dans la villa en briques',accueil:['Pour moi ? Attends, je cherche mes lunettes. On ne m’écrit plus si souvent.','surprise'],
      excuse:['C’est gentil. Mais je resterai deux heures debout, au fond, à regarder des dos. Ces fêtes ne sont plus de mon âge.','pensive'],
      choix:[
        {texte:'Vous nous entendrez de votre fenêtre.',reaction:['De ma fenêtre, je ne vois que des arbres. Ils dansent très mal.','taquine']},
        {texte:'Il y aura surtout de la K-pop.',reaction:['Voilà une raison de plus pour rester près du feu.','neutre']},
        {texte:'Je vous garde une chaise au premier rang.',juste:true,reaction:['Au premier rang ? … Alors je sortirai ma belle casquette.','ravie']}]},
    'Haeun':{id:'haeun',lieu:'Haeun, au hanok',accueil:['L’écriture d’Eun ! Je la reconnaîtrais entre mille.','sourire'],
      excuse:['Ma famille dansait à cette fête, autrefois. Je n’y suis jamais retournée. J’ai peur de ne plus rien reconnaître.','triste'],
      choix:[
        {texte:'Moi, je danse pour ma mère. Viens pour eux.',juste:true,reaction:['Pour eux… D’accord. Garde-moi une place, je viendrai avant la musique.','emue']},
        {texte:'Tout a changé, et c’est mieux comme ça.',reaction:['Peut-être. Mais ce n’est pas ce que j’avais besoin d’entendre.','pensive']},
        {texte:'Personne ne t’oblige.',reaction:['Je sais. Et pourtant, tu es venue jusqu’ici.','douce']}]}
  };

  window.KoreaQuartier=({api,carnet,suite,change,propose,reussit,sauve})=>{
    const etat=id=>carnet.secondaires[id];
    // Accepter un service coûte un éclair d'énergie : voir propose dans chapitre.js.
    const lance=(id,repliques,label)=>()=>propose(id,repliques[0][0],repliques,label);
    // Une question ouverte. Les réponses maladroites disparaissent après la réaction qu'elles méritent.
    function convainc(nom,[texte,humeur],choix,fin,merci){
      api.dialogue(nom,texte,{humeur});
      for(const c of choix)api.bouton(c.texte,()=>c.juste?api.parle(nom,c.reaction[0],fin,merci,{humeur:c.reaction[1]}):convainc(nom,c.reaction,choix.filter(x=>x!==c),fin,merci));
    }
    function invite(nom){
      const v=voisins[nom];
      suite([[nom,...v.accueil]],()=>convainc(nom,v.excuse,v.choix,()=>{
        carnet.invites=C.invites.filter(x=>x===v.id||carnet.invites.includes(x));
        const tous=carnet.invites.length===C.invites.length;
        if(tous)carnet.secondaires.invitations='trouve';
        sauve();api.closeSheet();
        api.toast(tous?'Les trois voisins viendront. Eun attend de tes nouvelles !':'Invitation acceptée · '+carnet.invites.length+' sur 3');
      },'À très vite !'));
    }

    // Propositions de chaque personne : [texte du bouton, action].
    const propositions={
      'Yu-jin':()=>{
        if(!etat('tapis'))return ['Tu prépares quelque chose ?',lance('tapis',[
          ['Yu-jin','J’ai une idée. Au refrain, je fais un salto au milieu de la scène !','ravie'],
          ['Yu-jin','Mais pour Seo-jin, c’est « pas de tapis, pas de salto ». Taeho en a plein, chez Core Fit. Sauf qu’il ne me prête plus rien depuis l’histoire du rameur…','timide']
        ],'Je vais lui parler')];
        if(etat('tapis')==='trouve')return ['Lui parler des tapis',()=>suite([
          ['Yu-jin','Deux tapis ? Il a dit oui ? À MOI ?','surprise'],
          ['Hana','Il a dit oui à « échauffement, tapis, salto ». Dans cet ordre.','sourire'],
          ['Yu-jin','Dans cet ordre, promis ! Oh, j’ai tellement hâte !','rire']
        ],()=>reussit('tapis'),'Marché conclu')];
      },
      'Taeho':()=>etat('tapis')==='demande'&&['Demander les tapis de Yu-jin',()=>convainc('Taeho',
        ['C’est Yu-jin qui t’envoie ? Elle saute d’abord et elle réfléchit après. Je prête mes tapis si on fait les choses dans l’ordre. C’est quoi, l’ordre ?','pensive'],[
          {texte:'Les tapis, le saut, puis l’échauffement.',reaction:['Et les chevilles, on les ramasse après ? Réfléchis encore.','surprise']},
          {texte:'S’échauffer, poser les tapis, puis sauter.',juste:true,reaction:['Voilà. Deux tapis, et je viens les poser moi-même.','fiere']},
          {texte:'Demander à Seo-jin, puis espérer.',reaction:['L’espoir, ce n’est pas un échauffement.','taquine']}
        ],()=>{change('tapis','trouve');api.closeSheet();api.toast('Taeho prête ses tapis. Yu-jin t’attend au studio !');},'Merci, coach !')],
      'Jiho':()=>{
        if(!etat('chat'))return ['Tu as l’air soucieux',lance('chat',[
          ['Jiho','Le chat tigré du jardin ne touche plus à sa gamelle depuis quelques jours. Tout ce remue-ménage, sans doute.','inquiete'],
          ['Jiho','Moi, il me voit et il pense « vaccin ». Tu veux bien essayer ? Prends un morceau de poisson séché.','sourire']
        ],'Je vais le voir')];
        if(etat('chat')==='trouve')return ['Le chat a mangé !',()=>suite([['Jiho','Il a tout mangé ? Tu es restée sans bouger, c’est ça ? Personne ne sait faire ça.','surprise']],nomme)];
      },
      'Minho':()=>{
        if(!etat('soiree'))return ['Un souci avec le festival ?',lance('soiree',[
          ['Minho','Un problème de calendrier. '+(api.jour()>3?'Ce soir':'Le soir du festival')+', mon DJ joue en même temps que vous. Et le Playground est à deux minutes de ma porte.','pensive'],
          ['Minho','Il ne déplace jamais un set. Mais il achète tous ses disques chez Yeri, au K-VERSE. Si quelqu’un connaît son point faible, c’est elle.','taquine']
        ],'Je vais voir Yeri')];
        if(etat('soiree')==='trouve')return ['Lui confier le vinyle',()=>suite([
          [null,'Minho disparaît derrière la cabine avec le disque. La musique s’arrête. Puis elle reprend, tout autrement.'],
          ['Minho','Il l’a remis trois fois sans dire un mot. Et il a décidé : son set commencera après votre rappel. Avec ce disque.','surprise'],
          ['Hana','Deux fêtes, un seul soir. Et personne ne se marche sur les pieds.','sourire']
        ],()=>reussit('soiree'),'Parfait !')];
      },
      'Yeri':()=>etat('soiree')==='demande'&&['Parler du DJ du Moon',()=>suite([
        ['Yeri','Le DJ du Moon After Dark ? Il me réclame le même vinyle depuis deux ans : des percussions anciennes, remixées. Je l’ai retrouvé hier !','ravie']
      ],()=>convainc('Yeri',['Je te le confie si tu l’écoutes vraiment. Là, au tout début : un tambour en forme de sablier. Tu connais son nom ?','taquine'],[
        {texte:'Le gayageum.',reaction:['Ça, c’est la cithare à douze cordes ! Elle arrive au deuxième morceau.','rire']},
        {texte:'Le daegeum.',reaction:['La grande flûte en bambou ? Presque. Enfin… non !','rire']},
        {texte:'Le janggu.',juste:true,reaction:['Exactement ! Dis au DJ que c’est un cadeau de la troupe. Il ne pourra plus rien vous refuser.','ravie']}
      ],()=>{change('soiree','trouve');api.closeSheet();api.toast('Tu as le vinyle. Rapporte-le à Minho, au Moon After Dark !');},'Merci Yeri !'))],
      'Eun':()=>{
        if(!etat('invitations'))return ['Des lettres à porter ?',lance('invitations',[
          ['Eun','J’ai écrit trois invitations à la main. Pour trois voisins qui ne viennent jamais.','sourire'],
          ['Eun','Sora, à la Résidence Hongdae. M. Baek, dans la villa en briques. Et Haeun, au hanok.'],
          ['Eun','Chacun trouvera une bonne raison de dire non. Écoute-la bien avant de répondre.','pensive']
        ],'Je m’en occupe')];
        if(etat('invitations')==='trouve')return ['Ils viendront tous les trois',()=>suite([
          ['Eun','Tous les trois ? Même M. Baek ?','surprise'],
          ['Hana','Il veut une chaise au premier rang.','sourire'],
          ['Eun','Je la lui porterai moi-même. Merci, Hana. Une fête, ça commence par les gens qu’on va chercher.','douce']
        ],()=>reussit('invitations'),'Avec plaisir')];
      }
    };
    for(const nom of Object.keys(voisins))propositions[nom]=()=>etat('invitations')==='demande'&&!carnet.invites.includes(voisins[nom].id)&&['Lui remettre son invitation',()=>invite(nom)];
    const mission={'Yu-jin':'tapis','Taeho':'tapis','Jiho':'chat','Minho':'soiree','Yeri':'soiree','Eun':'invitations','Sora':'invitations','M. Baek':'invitations','Haeun':'invitations'};

    function nomme(){
      api.dialogue('Jiho','Il lui faut un nom, maintenant. Tu l’as bien mérité : choisis !',{humeur:'sourire'});
      const mots={dalnim:'Dalnim ? Avec Hana Moon, ça fait deux lunes dans le quartier !',gureum:'Gureum… Ça lui va bien. Il passe, et personne ne le retient.',bam:'Bam ! Un seul mot pour la nuit et la châtaigne. Il a les deux dans le pelage.'};
      for(const {id,nom,sens} of C.chats)api.bouton(nom+' · '+sens,()=>{
        carnet.chat=id;sauve();api.parle('Jiho',mots[id],()=>reussit('chat'),'Bienvenue, '+nom,{humeur:'ravie'});
      });
    }
    // --- Au jardin -----------------------------------------------------------
    // Texte de l'enseigne lumineuse, ou rien si le chat n'attend pas Hana.
    const chat=()=>etat('chat')==='demande'?'Approcher le chat':etat('chat')==='fait'?'Caresser '+nomDuChat(carnet):null;
    function approcher(){
      window.HongdaeAudio?.joue?.('chat',{delai:.5});
      if(etat('chat')==='fait'){
        api.parle(null,nomDuChat(carnet)+' vient frotter sa tête contre la main de Hana, puis reprend sa ronde comme si de rien n’était.',api.closeSheet,'À bientôt');return;
      }
      convainc(null,['Le chat tigré est là. Il surveille Hana, et le chemin le plus court pour s’enfuir.'],[
        {texte:'Lui tendre le poisson tout de suite',reaction:['Il recule d’un pas. Le poisson sent bon, mais la main va trop vite.']},
        {texte:'L’appeler',reaction:['Ses oreilles se couchent. On l’a déjà trop appelé, ces derniers jours.']},
        {texte:'S’accroupir et ne plus bouger',juste:true,reaction:['Une minute passe. Puis deux. Le chat s’assoit, à un mètre d’elle.']}
      ],()=>suite([['Hana','Moi aussi, je regarde toujours la sortie en premier. Prends ton temps.','douce']],
        ()=>convainc(null,['Le museau du chat frémit. Il a senti le poisson.'],[
          {texte:'Avancer la main pour le caresser',reaction:['Il s’éloigne d’un mètre, très digne. Puis il se rassoit.']},
          {texte:'Poser le poisson et regarder ailleurs',juste:true,reaction:['Un petit bruit croquant. Quand Hana tourne la tête, il ne reste plus une miette.']}
        ],()=>{window.HongdaeAudio?.joue?.('bouchee',{vol:.6});change('chat','trouve');api.closeSheet();api.toast('Le chat a mangé. Jiho sera soulagé !');},'Bon appétit')),'Continuer');
    }

    const seule=nom=>{const p=propositions[nom]?.();return p?[p]:[];};
    // Prochaine étape d'une mission en cours : ce qu'il faut faire, et où.
    function etape(id){
      const e=etat(id),reste=Object.values(voisins).filter(v=>!carnet.invites.includes(v.id)).map(v=>v.lieu);
      if(id==='tapis')return !e?['Parler à Yu-jin au studio.']:e==='demande'?['Convaincre Taeho de prêter ses tapis.','Core Fit · Rue résidentielle']:['Annoncer la bonne nouvelle à Yu-jin.'];
      if(id==='chat')return !e?['Parler à Jiho chez Paw Prints.']:e==='demande'?['Approcher le chat tigré, sans lui faire peur.','Le jardin · Rue résidentielle']:['Dire à Jiho que le chat a mangé.'];
      if(id==='soiree')return !e?['Parler à Minho au Moon After Dark.']:e==='demande'?['Demander conseil à Yeri.','K-VERSE · Hongdae']:['Rapporter le vinyle à Minho.'];
      if(id==='invitations')return !e?['Parler à Eun chez Dream Books.']:e==='demande'?['Convaincre '+reste.join(' · ')+'.','Rue résidentielle']:['Donner la bonne nouvelle à Eun.'];
      return null;
    }
    return {missionsDe:nom=>seule(nom),missionDe:nom=>mission[nom],chat,approcher,etape,nomDuChat:()=>nomDuChat(carnet)};
  };
  window.KoreaQuartier.voisins=voisins;
})();
