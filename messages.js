// Les messages que Hana reçoit sur son téléphone : qui écrit, quand, et ce qu'elle peut répondre. Aucun affichage ici (voir telephone.js).
// Un message sert toujours à quelque chose : où aller, qui a besoin d'elle, ou ce qui ferait plaisir à une amie.
// Les grandes nouvelles du festival se disent toujours au café, avec Yuna : le message invite seulement à venir les entendre.
// Répondre ne change ni l'argent, ni les cœurs, ni l'histoire. Aucun message ne parle du secret de Hana ni de ce qui arrivera plus tard.
// Ces textes sont une proposition à valider par Stefyuki et Nadia.
(() => {
  'use strict';
  const TROUPE=['Seo-jin','Na-ri','Ji-won','So-yeon','Hye-jin','Yu-jin'];
  // Les conversations : une par amie, et le groupe des danseuses.
  const FILS={troupe:{nom:'La troupe',membres:TROUPE}};
  const fil=id=>FILS[id]||{nom:id,membres:[id]};

  // de : la conversation. lignes : ce qui est écrit, et par qui dans un groupe. {id} devient le vrai nom du lieu.
  // si : le bon moment. passe : il est trop tard, le message n'a plus de sens. presse : il passe devant les autres, parce qu'il dit où aller.
  // quand : [jour, heure], pour une partie commencée avant l'arrivée du téléphone. choix : [ce que Hana répond, ce qu'on lui dit ensuite].
  // mission : celle que le message permet de suivre. lieu : ce qu'il montre sur le plan.
  const liste=[
    {id:'reveil',de:'Yuna',presse:true,quand:[1,8],mission:'cafe',lieu:'cafe',
      si:s=>s.leve&&!s.fait('cafe'),passe:s=>s.fait('cafe')||s.commande,
      lignes:['Coucou Hana ! Bien dormi ?','Ton petit-déj t’attend au {cafe}. J’ai gardé ta table, celle près de la fenêtre.'],
      choix:[['J’arrive !','Parfait ! Je fais chauffer le lait.'],['Encore cinq minutes…','Cinq, pas plus. Le fraisier part vite !']]},
    {id:'studio',de:'Yuna',presse:true,quand:[1,9.5],mission:'arcade',lieu:'arcade',
      si:s=>s.fait('cafe')&&!s.fait('arcade'),passe:s=>s.fait('arcade'),
      lignes:['Le {arcade}, c’est dans la même rue que moi, à côté du grand cerisier.','Demande Seo-jin. Elle fait un peu peur, mais seulement les cinq premières minutes.'],
      choix:[['J’y vais !','Tu me raconteras tout !'],['Et si je danse mal ?','Personne ne danse bien le premier jour. File !']]},
    {id:'groupe',de:'troupe',presse:true,quand:[1,11.5],mission:'fashion',lieu:'fashion',ajout:true,
      si:s=>s.fait('arcade')&&!s.fait('fashion'),passe:s=>s.fait('fashion'),
      lignes:[['Seo-jin','Bienvenue, Hana. Ici, on parle des répétitions. En théorie.'],['Yu-jin','BIENVENUE !!! En pratique, on parle surtout de ce qu’on mange.'],['Seo-jin','Passe chez {fashion} choisir ton costume. Minji est au courant.']],
      choix:[['Merci à toutes !',['Na-ri','Le dernier costume que j’ai choisi, je dormais encore. Prends ton temps !']],['Lequel me conseillez-vous ?',['So-yeon','Celui dans lequel tu respires bien.']]]},
    {id:'nouvelles-1',de:'Yuna',presse:true,quand:[1,14],mission:'cafe-return',lieu:'cafe',
      si:s=>s.jour===1&&s.briefe,passe:s=>s.jour>1||s.organise,
      lignes:['Ça y est, tu as ton costume ? J’ai hâte de voir ça.','Repasse au café quand tu peux : les organisateurs du festival cherchent de l’aide.'],
      choix:[['J’arrive.','Je te garde une part de gâteau.'],['Ils cherchent qui ?','Des gens motivés. J’ai donné ton nom. Enfin, le nôtre !']]},
    {id:'repos-1',de:'Yuna',presse:true,quand:[1,18.9],mission:'festival-rest',lieu:'gosiwon',
      si:s=>s.jour===1&&s.repos,passe:s=>s.jour>1,
      lignes:['Les bénévoles ont adoré leur repas. Merci pour aujourd’hui !','Rentre te reposer. Demain, on continue.'],
      choix:[['Bonne nuit, Yuna.','Bonne nuit ! Ferme bien ta fenêtre.']]},
    {id:'matin-2-pluie',de:'Yuna',presse:true,mission:'cafe-return',lieu:'cafe',sauf:'matin-2',
      si:s=>s.jour===2&&s.briefe&&s.pluie,passe:s=>s.jour>2||s.jour===2&&!s.briefe,
      lignes:['Bonjour ! Il pleut un peu ce matin, prends ton parapluie.','Et viens au café : j’ai des nouvelles du festival.'],
      choix:[['Le temps de m’habiller !','Pas de chaussures en toile, surtout.']]},
    {id:'matin-2',de:'Yuna',presse:true,quand:[2,8],mission:'cafe-return',lieu:'cafe',sauf:'matin-2-pluie',
      si:s=>s.jour===2&&s.briefe&&!s.pluie,passe:s=>s.jour>2||s.jour===2&&!s.briefe,
      lignes:['Bonjour ! Bien reposée ?','Viens au café quand tu es prête : j’ai des nouvelles du festival.'],
      choix:[['Le temps de m’habiller !','Prends ton temps. Le café est déjà chaud.']]},
    {id:'repetition',de:'troupe',presse:true,quand:[2,8.2],mission:'rehearsal-return',lieu:'arcade',
      si:s=>s.jour===2&&!s.briefe&&!s.repete,passe:s=>s.jour>2||s.repete,
      lignes:[['Seo-jin','Répétition au {arcade} aujourd’hui. Venez quand vous pouvez.'],['Hye-jin','J’y suis déjà.'],['Na-ri','Évidemment que tu y es déjà.']],
      choix:[['Je passe dans la journée.',['Seo-jin','On commence doucement. C’est promis.']],['Gardez-moi une place !',['Yu-jin','À côté de moi !! Devant le miroir !']]]},
    {id:'courbatures',de:'troupe',quand:[2,15],
      si:s=>s.jour===2&&s.repete,passe:s=>s.jour>2,
      lignes:[['Yu-jin','J’ai mal partout. C’est bon signe, non ?'],['So-yeon','C’est très bon signe.'],['Ji-won','Mangez quelque chose de chaud avant ce soir. Ça répare presque tout.']],
      choix:[['Moi aussi, j’ai mal partout.',['Hye-jin','Alors vous avez bien travaillé.']]]},
    {id:'repos-2',de:'Yuna',presse:true,quand:[2,18.9],mission:'festival-rest',lieu:'gosiwon',
      si:s=>s.jour===2&&s.repos,passe:s=>s.jour>2,
      lignes:['J’ai vu passer les fleurs de Mira. La scène va être magnifique.','File dormir. Demain, c’est déjà la veille du grand jour !'],
      choix:[['J’ai du mal à y croire.','Moi aussi. C’est pour ça que je te l’écris.']]},
    {id:'matin-3',de:'Yuna',presse:true,quand:[3,8.5],mission:'cafe-return',lieu:'cafe',
      si:s=>s.jour===3&&s.briefe,passe:s=>s.jour>3||s.jour===3&&!s.briefe,
      lignes:['C’est demain !!!','Viens au café, je te donne le programme de la journée.'],
      choix:[['Tu as dormi, au moins ?','Un peu. Entre deux listes.'],['J’arrive !','Ta tasse est prête.']]},
    {id:'photo',de:'troupe',presse:true,quand:[3,12.5],mission:'photo',lieu:'photo',
      si:s=>s.fait('music')&&!s.fait('photo'),passe:s=>s.fait('photo'),
      lignes:[['So-yeon','On se retrouve chez {photo} pour la photo de groupe. En costume.'],['Na-ri','J’ai déjà choisi ma pose. J’en ai choisi neuf.']],
      choix:[['Je vous rejoins.',['So-yeon','On t’attend pour commencer.']],['Neuf poses ?',['Na-ri','Dix, maintenant que tu m’y fais penser.']]]},
    {id:'karaoke',de:'troupe',presse:true,quand:[3,20],mission:'karaoke',lieu:'karaoke',
      si:s=>s.fait('photo')&&!s.fait('karaoke'),passe:s=>s.fait('karaoke'),
      lignes:[['Yu-jin','Ce soir, tout le monde au {karaoke} ! Interdiction de parler de la danse.'],['Seo-jin','D’accord. Sauf une dernière remarque.'],['Yu-jin','NON.']],
      choix:[['J’arrive !',['Yu-jin','Yuna est déjà là, elle a pris le micro !!']],['Je chante très mal, vous savez.',['Hye-jin','Nous aussi. C’est le principe.']]]},
    {id:'repos-3',de:'Seo-jin',presse:true,quand:[3,22.5],mission:'festival-rest',lieu:'gosiwon',
      si:s=>s.jour===3&&s.repos,passe:s=>s.jour>3,
      lignes:['Va dormir, maintenant. Tu connais la danse, et la danse te connaît.','Demain, on sera toutes là.'],
      choix:[['Merci, Seo-jin.','À demain. Ne révise pas dans ton lit.']]},
    {id:'grand-soir',de:'troupe',presse:true,quand:[4,18],mission:'grand-soir',lieu:'scene',
      si:s=>s.jour===4&&!s.danse&&!s.fini,passe:s=>s.danse||s.fini,
      lignes:[['Seo-jin','On est toutes au Playground. Il ne manque que toi.'],['Ji-won','Mange un peu avant de venir, la danse demande des forces.'],['Yu-jin','IL Y A DU MONDE PARTOUT !!!']],
      choix:[['J’arrive.',['Seo-jin','Respire. Et viens.']]]},
    {id:'lendemain',de:'troupe',
      si:s=>s.fini,passe:()=>false,
      lignes:[['Seo-jin','Repos aujourd’hui. C’est un ordre.'],['Na-ri','On peut quand même venir au studio ?'],['Seo-jin','… Oui.']],
      choix:[['Je viens aussi !',['Hye-jin','J’y suis déjà.']]]},
    {id:'table',de:'Yuna',lieu:'cafe',
      si:s=>s.fini&&s.recu('lendemain'),passe:()=>false,
      lignes:['Je n’ai toujours pas retrouvé ma voix. C’était magnifique.','Ta table t’attend au café, comme toujours.'],
      choix:[['Merci pour tout, Yuna.','C’est moi qui te remercie. Viens, je fais chauffer le lait.']]},

    // --- Quelqu'un a besoin de Hana --------------------------------------------------------
    {id:'aide-porte-bonheur',de:'Na-ri',mission:'annexe-porte-bonheur',lieu:'arcade',aide:'porte-bonheur',
      lignes:['Catastrophe ! J’ai perdu mon étoile porte-bonheur !','Je suis au studio. Tu peux venir ?'],
      choix:[['J’arrive !','Tu es la meilleure !!!'],['Où l’as-tu vue en dernier ?','Si je le savais, elle ne serait pas perdue ! Viens, je te raconte.']]},
    {id:'aide-defi',de:'Hye-jin',mission:'annexe-defi',lieu:'arcade',aide:'defi',
      lignes:['Passe au studio. J’ai un défi pour toi.'],
      choix:[['Quel genre de défi ?','Le genre qui se gagne.'],['J’accepte.','Tu ne sais même pas ce que c’est. J’aime bien.']]},
    {id:'aide-barista',de:'Na-ri',mission:'annexe-barista',lieu:'cafe',aide:'barista',apres:s=>s.fait('arcade'),
      lignes:['Question sérieuse. Yuna sert des cafés toute la journée.','Tu crois que quelqu’un lui en a déjà préparé un, à elle ?'],
      choix:[['C’est une très bonne question.','Je sais. J’en ai une par jour.']]},
    {id:'aide-geste',de:'Ji-won',mission:'annexe-geste',lieu:'arcade',aide:'geste',
      lignes:['Quand tu auras un moment, passe me voir au studio.','Je cherche un enchaînement très ancien. Je crois que tu pourrais m’aider.'],
      choix:[['Avec plaisir.','Merci. Il n’y a pas d’urgence, mais j’y pense tout le temps.']]},
    {id:'aide-chat',de:'Yuna',mission:'annexe-chat',lieu:'pets',aide:'chat',
      lignes:['Jiho, de {pets}, cherche quelqu’un de très patient.','C’est pour un chat. J’ai tout de suite pensé à toi.'],
      choix:[['Je dois le prendre comment ?','Comme un compliment ! Les chats ne se trompent jamais.']]},
    {id:'aide-tapis',de:'Yu-jin',mission:'annexe-tapis',lieu:'arcade',aide:'tapis',
      lignes:['J’ai une idée pour le refrain. Une idée qui SAUTE.','Il me manque deux choses : des tapis, et quelqu’un de convaincant. Viens au studio !'],
      choix:[['Je suis convaincante, moi ?','Tu viens de me faire douter. Donc oui !'],['C’est dangereux ?','Pas avec des tapis !']]},
    {id:'aide-soiree',de:'Seo-jin',mission:'annexe-soiree',lieu:'club',aide:'soiree',
      lignes:['Le {club} passe sa musique le même soir que nous, à deux minutes de la scène.','Tu parles bien aux gens. Tu irais voir Minho ?'],
      choix:[['Je m’en occupe.','Merci. Moi, j’aurais commencé par me fâcher.']]},
    {id:'aide-invitations',de:'Yuna',mission:'annexe-invitations',lieu:'stationery',aide:'invitations',
      lignes:['Eun a encore besoin de toi chez {stationery}.','Trois invitations écrites à la main, pour trois voisins qui ne viennent jamais.'],
      choix:[['Je vais les convaincre.','Si quelqu’un peut le faire, c’est toi.']]},

    // --- Ce qui ferait plaisir à une amie : le dernier cœur s'ouvre avec un cadeau -----------
    {id:'idee-Yuna',de:'Seo-jin',idee:'Yuna',lieu:'photo',lignes:['Tu as vu le mur vide du {cafe} ? Yuna cherche une belle photo à y accrocher.','Bomi en vend de très belles chez {photo}.']},
    {id:'idee-Seo-jin',de:'Na-ri',idee:'Seo-jin',lieu:'stationery',lignes:['Seo-jin note ses chorégraphies sur des serviettes en papier. Des serviettes !!','Il y a de grands cahiers chez {stationery}. Je dis ça comme ça.']},
    {id:'idee-Na-ri',de:'Yu-jin',idee:'Na-ri',lieu:'kverse',lignes:['Na-ri range ses photocards dans une boîte à chaussures.','J’ai vu de jolis porte-cartes chez {kverse}. Avec des étoiles !']},
    {id:'idee-Ji-won',de:'So-yeon',idee:'Ji-won',lieu:'market',lignes:['Ji-won tousse encore. Elle ne dira rien, tu la connais.','Ara vend du thé au jujube chez {market}. Ça lui ferait du bien.']},
    {id:'idee-So-yeon',de:'Ji-won',idee:'So-yeon',lieu:'flowers',lignes:['So-yeon garde toutes les fleurs qu’on lui donne, même fanées.','Chez {flowers}, il y a une couronne de fleurs séchées. Celle-là ne fanera pas.']},
    {id:'idee-Hye-jin',de:'Yu-jin',idee:'Hye-jin',lieu:'fashion',lignes:['Ne dis pas à Hye-jin que ça vient de moi : elle ADORE les tigres.','Minji a un écusson brodé chez {fashion}. Ce message va s’autodétruire.'],
      choix:[['Quel message ?','Exactement. Parfait. On ne s’est jamais parlé.']]},
    {id:'idee-Yu-jin',de:'Hye-jin',idee:'Yu-jin',lieu:'local-market',lignes:['Yu-jin a encore vidé le rayon des laits à la banane, chez {local-market}.','Si tu veux lui faire plaisir, tu sais quoi faire.']},

    // --- Un mot après le cadeau ------------------------------------------------------------
    {id:'merci-Yuna',de:'Yuna',merci:'Yuna',lignes:['La montagne est accrochée, juste au-dessus de ta table.','Tout le monde me demande où c’est. Je réponds que c’est un secret.']},
    {id:'merci-Seo-jin',de:'Seo-jin',merci:'Seo-jin',lignes:['Première page remplie. J’ai écrit ton prénom en haut.']},
    {id:'merci-Na-ri',de:'Na-ri',merci:'Na-ri',lignes:['Toutes mes photocards ont déménagé ! Elles te disent merci.','Oui, elles parlent.']},
    {id:'merci-Ji-won',de:'Ji-won',merci:'Ji-won',lignes:['Je n’ai presque plus mal à la gorge. Ton thé y est pour beaucoup.']},
    {id:'merci-So-yeon',de:'So-yeon',merci:'So-yeon',lignes:['La couronne est au-dessus de mon miroir. Je la regarde avant chaque répétition.']},
    {id:'merci-Hye-jin',de:'Hye-jin',merci:'Hye-jin',lignes:['L’écusson est cousu. Personne n’a fait de remarque.','Ils n’ont pas osé.']},
    {id:'merci-Yu-jin',de:'Yu-jin',merci:'Yu-jin',lignes:['Il m’en reste un sur quatre. Je le garde.','Enfin, j’essaie.']}
  ];
  // Les trois familles du bas ont toutes la même règle.
  for(const m of liste){
    if(m.aide){const plus=m.apres||(()=>true);m.si=s=>s.annexe(m.aide)===''&&plus(s);m.passe=s=>!['',null].includes(s.annexe(m.aide))||s.danse;}
    if(m.idee){m.si=s=>s.liens(m.idee)===4&&!s.cadeau(m.idee);m.passe=s=>s.cadeau(m.idee);}
    if(m.merci){m.si=s=>s.offert(m.merci);m.passe=()=>false;}
  }
  const par=Object.fromEntries(liste.map(m=>[m.id,m]));
  // Le prochain message à recevoir, ou rien. recus : les noms de code déjà reçus. Un message pressé passe devant.
  function suivant(s,recus){
    const la=new Set(recus),bons=liste.filter(m=>!la.has(m.id)&&!la.has(m.sauf)&&m.si({...s,recu:id=>la.has(id)})&&!m.passe(s));
    return bons.find(m=>m.presse)||bons[0]||null;
  }
  // Une partie commencée avant le téléphone : les messages du récit déjà passés sont là, et déjà lus.
  const anciens=s=>liste.filter(m=>m.quand&&m.quand[0]<=s.jour&&m.passe(s)).sort((a,b)=>a.quand[0]-b.quand[0]||a.quand[1]-b.quand[1]);
  // Les lignes d'un message, toujours sous la forme [qui, texte], avec les vrais noms des lieux.
  const nomme=(t,nom)=>t.replace(/\{([a-z-]+)\}/g,(_,id)=>nom(id));
  const lignes=(m,nom=id=>id)=>m.lignes.map(l=>Array.isArray(l)?[l[0],nomme(l[1],nom)]:[m.de,nomme(l,nom)]);
  const reponse=(m,i,nom=id=>id)=>{const r=m.choix?.[i]?.[1];return !r?null:Array.isArray(r)?[r[0],nomme(r[1],nom)]:[m.de,nomme(r,nom)];};
  window.KoreaMessages={liste,par,fil,FILS,TROUPE,suivant,anciens,lignes,reponse};
})();
