// Conversations des commerçants et des habitants. Uniquement des textes.
// jours : une phrase par moment de l'histoire, dans l'ordre J-3, J-2, J-1, le soir du festival, après le festival.
// sans : les phrases à la place des précédentes tant que la personne n'a pas accepté son invitation (0 : J-3 … 4 : après).
// question : ce que la personne demande à Hana. Elle retient la réponse (rappel) et la ressort plus tard.
// Hana garde son secret : ses réponses peuvent le frôler, jamais le raconter.
(() => {
  'use strict';
  const gens={
    // --- Rue industrielle --------------------------------------------------------
    kangmin:{nom:'Kangmin',jours:[
      'Trois jours avant un festival, tout le monde veut un tatouage. Je dis non à tout le monde.',
      'J’ai dessiné une pivoine ce matin. Elle a mis deux heures à s’ouvrir.',
      'Demain, ferme les yeux avant de danser. Moi, je fais ça avant chaque trait.',
      'Je ferme tôt, ce soir. Je veux voir si tu danses comme tu marches.',
      'Trois personnes m’ont demandé une danseuse. J’ai répondu qu’elle bougeait trop.'],
      question:['Tu regardes le tigre, pas les fleurs. Pourquoi lui ?','pensive'],reponses:[
        {id:'seul',texte:'Il a l’air d’attendre quelqu’un.',reaction:['Je l’ai dessiné comme ça. Tu es la première à le voir.','douce'],rappel:'Le tigre attend toujours. Il a l’air moins seul depuis que tu passes.'},
        {id:'peur',texte:'Il me fait un peu peur.',reaction:['Tant mieux. Un tigre poli, c’est un chat.','rire'],rappel:'J’ai voulu adoucir le tigre. Il a refusé.'}]},
    doyun:{nom:'Do-yun',jours:[
      'Ici, on parle bas et on écoute fort. Tu as l’oreille pour ça.',
      'Le juke-box a choisi une ballade tout seul. Je ne discute jamais avec lui.',
      'La veille d’un grand jour, je sers de l’eau. C’est meilleur qu’on ne croit.',
      'J’ai baissé le son. On t’entendra mieux depuis la scène.',
      'Hier soir, mon bar était vide. Ils étaient tous devant toi. Je ne t’en veux pas.'],
      question:['Si le juke-box était à toi, tu mettrais quoi en premier ?','pensive'],reponses:[
        {id:'lent',texte:'Quelque chose de lent, pour m’asseoir.',reaction:['Le plus vieux disque de la machine, alors. Il craque, mais il prend son temps.','douce'],rappel:'J’ai remis ton morceau lent. Deux clients se sont arrêtés de parler.'},
        {id:'danse',texte:'De quoi pousser les tables.',reaction:['Pousse, pousse. Je les remettrai après.','rire'],rappel:'J’ai vissé les tables. On ne sait jamais, avec toi.'}]},
    rina:{nom:'Rina',jours:[
      'Tout ce qui est ici a déjà dansé une fois. Ça aide à choisir.',
      'J’ai retrouvé un billet de concert dans une poche. Mille neuf cent quatre-vingt-dix-neuf !',
      'Ne change rien à ta tenue de demain. Et si tu changes, viens me voir d’abord.',
      'J’ai sorti mon blouson argenté. Si tu me cherches dans la foule, tu me verras.',
      'On me demande des vêtements « comme la danseuse ». Je réponds que ça dépend surtout de la danseuse.'],
      question:['Tu gardes un vêtement que tu ne portes plus ?','sourire'],reponses:[
        {id:'garde',texte:'Un pull. Il est trop grand, mais il reste.',reaction:['Alors il sert encore. Les vêtements n’ont pas qu’un métier.','douce'],rappel:'J’ai un pull trop grand en rayon. Je l’ai mis de côté, on ne sait jamais.'},
        {id:'donne',texte:'Non. Je voyage léger.',reaction:['Courageuse. Moi, j’ai loué un garage.','rire'],rappel:'Mon garage est plein. J’ai pensé à toi et à ta petite valise.'}]},
    siwoo:{nom:'Siwoo',jours:[
      'Prends un disque au hasard. C’est souvent lui qui a raison.',
      'J’ai classé tout le bac par couleur. Les clients sont perdus, moi je suis ravi.',
      'Écoute ta musique une fois sans danser, ce soir. Tu entendras autre chose.',
      'J’ai apporté un enregistreur. Une première, ça se garde.',
      'J’ai réécouté la soirée. On t’entend rire juste avant la fin. Je n’ai pas coupé.'],
      question:['Le silence entre deux chansons, tu en penses quoi ?','pensive'],reponses:[
        {id:'aime',texte:'J’aime bien. On respire.',reaction:['Voilà. C’est la plus belle plage du disque, et personne ne la compte.','douce'],rappel:'J’ai laissé un silence de plus entre deux disques. Il est pour toi.'},
        {id:'long',texte:'Trop long. Je compte les secondes.',reaction:['Une vraie danseuse. Vous comptez tout.','rire'],rappel:'Quatre secondes, le silence. J’ai compté, à cause de toi.'}]},
    dasom:{nom:'Dasom',jours:[
      'On répète déjà derrière le rideau. Ça sonne mieux d’ici.',
      'Si tu as le trac, pose une main sur la scène. Le bois est toujours tiède.',
      'Demain, c’est toi sur scène et moi dans la salle. Ça me change.',
      'J’ai mis un mot sur la porte : « Partie applaudir. »',
      'Viens quand tu veux. La scène est petite, mais elle a demandé de tes nouvelles.'],
      question:['Juste avant de monter sur scène, tu fais quoi ?','sourire'],reponses:[
        {id:'respire',texte:'Je respire quatre fois, et j’y vais.',reaction:['Quatre, c’est bien. Les musiciens s’arrêtent à deux, et ça s’entend.','sourire'],rappel:'J’ai appris tes quatre respirations au groupe de vendredi. Ils ont joué juste.'},
        {id:'cherche',texte:'Je cherche un visage que je connais.',reaction:['Alors je me mettrai devant. Au milieu, avec les cheveux courts.','douce'],rappel:'Tu chercheras mon visage. Devant, au milieu. C’est promis.'}]},
    heo:{nom:'Mme Heo',jours:[
      'Chaque chose ici attend la bonne personne. Certaines attendent depuis longtemps.',
      'J’ai remonté la pendule du fond. Elle a sonné treize heures. Je la trouve généreuse.',
      'Demain, mets des chaussures que tu connais. Les neuves n’ont aucune mémoire.',
      'J’ai gardé ma jolie broche pour ce soir. Elle n’était pas sortie depuis des années.',
      'Mon petit-neveu m’a montré la vidéo. J’ai demandé à revoir les mains.'],
      question:['Tu tiens cette boîte comme si elle pouvait se réveiller. Pourquoi ?','pensive'],reponses:[
        {id:'histoire',texte:'Elle a sûrement une histoire.',reaction:['Deux. La vraie, et celle que je raconte aux clients pressés.','sourire'],rappel:'Je t’ai gardé la vraie histoire de la boîte. Elle est plus courte, mais plus jolie.'},
        {id:'casser',texte:'J’ai peur de la casser.',reaction:['Elle a survécu à trois déménagements et à mon mari. Serre-la donc.','rire'],rappel:'La boîte va bien. Elle demande quand tu reviens la serrer.'}]},
    sunwoo:{nom:'Sunwoo',jours:[
      'Deux voyageurs sont venus pour le festival. Je leur ai dit : « Attendez de voir Hana. »',
      'La troisième marche grince, maintenant la quatrième aussi. L’escalier apprend à chanter.',
      'J’ai dessiné le chemin du Playground sur la carte. Avec une étoile au bout.',
      'L’auberge est vide : ils sont tous partis te voir. J’arrive, je ferme.',
      'Les voyageurs ont prolongé d’une nuit. C’est de ta faute, merci !'],
      question:['Les gens écrivent d’où ils viennent sur mon tableau. Tu écrirais quoi, toi ?','sourire'],reponses:[
        {id:'mer',texte:'Un endroit où l’on entend la mer.',reaction:['Joli. Personne n’avait encore mis un bruit.','douce'],rappel:'J’ai ajouté la mer sur le tableau. Tout le monde demande qui l’a écrite.'},
        {id:'ici',texte:'Je laisserais une place vide.',reaction:['Alors je te la garde. Personne n’y collera rien.','douce'],rappel:'Ta place vide est toujours vide. Je surveille.'}]},
    danbi:{nom:'Danbi',jours:[
      'Le ruban rouge, c’est pour le courage. Le bleu, c’est pour quand on l’a perdu.',
      'J’ai accroché un éventail neuf. Il fait le même bruit qu’une page qu’on tourne.',
      'Noue ton ruban toi-même, demain. Un nœud fait par soi tient mieux.',
      'Je ne lis pas l’avenir, mais je parierais sur toi ce soir.',
      'Tu vois ? Je n’avais même pas besoin de regarder dans les rubans.'],
      question:['On me demande toujours demain. Toi, tu demanderais quoi ?','pensive'],reponses:[
        {id:'hier',texte:'Plutôt hier.',reaction:['Hier, je ne sais pas le lire. Mais je sais l’écouter.','douce'],rappel:'J’ai repensé à ton « hier ». J’ai mis un ruban de côté pour lui.'},
        {id:'meteo',texte:'S’il va pleuvoir.',reaction:['Enfin une question utile ! Non. Enfin, prends un parapluie.','rire'],rappel:'Pour la pluie, j’ai regardé par la fenêtre. C’est très fiable.'}]},
    minjae:{nom:'Minjae',jours:[
      'L’eau chaude est à gauche. Le courage aussi, rayon café.',
      'Cette nuit, quelqu’un a acheté quarante piles et un gâteau. Je n’ai rien demandé.',
      'Mange quelque chose de simple, demain. Un gimbap n’a jamais trahi personne.',
      'Je travaille, ce soir. Mais j’ai mis la radio, et la porte reste ouverte.',
      'On entendait les applaudissements d’ici. J’ai applaudi aussi, tout seul, à la caisse.'],
      question:['Ici, à trois heures du matin, on dit la vérité. Tu viens pour quoi, toi ?','sourire'],reponses:[
        {id:'lumiere',texte:'Pour la lumière. C’est allumé, et il y a quelqu’un.',reaction:['C’est à ça que sert ce magasin. Les nouilles, c’est un prétexte.','douce'],rappel:'La lumière est allumée, et il y a quelqu’un. Comme tu aimes.'},
        {id:'nouilles',texte:'Pour les nouilles, évidemment.',reaction:['Une cliente honnête. Le rayon du haut, alors. Celles qui piquent.','rire'],rappel:'Celles qui piquent sont revenues en rayon. Je t’ai prévenue.'}]},
    gaeul:{nom:'Gaeul',jours:[
      'Assieds-toi, debout tu gênes la fumée !',
      'On a déjà une table de dix pour le soir du festival. Ils se sont trompés de jour. Je les garde.',
      'Demain, tu manges ici avant ou après ? Après. Avant, tu danserais moins haut.',
      'Je finis mon service et je cours. Garde-moi une minute de musique !',
      'La table du fond porte ton nom, maintenant. Enfin, il est écrit à la craie.'],
      question:['Le meilleur morceau du grill, tu le manges en premier ou en dernier ?','sourire'],reponses:[
        {id:'dernier',texte:'En dernier. Je le surveille.',reaction:['Attention, moi je débarrasse vite.','rire'],rappel:'Ton meilleur morceau est encore sur le grill. Je n’ai rien débarrassé.'},
        {id:'donne',texte:'Je le donne à quelqu’un.',reaction:['Toi, tu as mangé avec des gens qui t’aimaient. Ça se voit.','douce'],rappel:'Une petite fille a donné son meilleur morceau à son père. J’ai pensé à toi.'}]},
    hajun:{nom:'Hajun',jours:[
      'Vide, cette salle fait peur. Pleine, elle fait du bien. Il n’y a que nous entre les deux.',
      'J’ai essayé toutes les lumières bleues. Il y en a onze, et elles sont toutes différentes.',
      'Ne regarde pas le public tout de suite, demain. Regarde la lumière, elle est de ton côté.',
      'J’ai prêté deux projecteurs au Playground. Prends-en soin, ils sont timides.',
      'Si un jour notre scène te tente, elle a la même hauteur que l’autre. J’ai mesuré.'],
      question:['Une salle de mille personnes, ou une de dix ?','pensive'],reponses:[
        {id:'dix',texte:'Dix. On voit les yeux.',reaction:['C’est la réponse des gens qui dansent pour de vrai.','sourire'],rappel:'Dix personnes, hier, au premier service. J’ai pensé que ça te plairait.'},
        {id:'mille',texte:'Mille. On ne voit plus personne.',reaction:['On se cache bien, derrière mille personnes. Je connais.','douce'],rappel:'Mille personnes samedi. Un bon endroit pour se cacher, si tu veux.'}]},
    // --- Hongdae ---------------------------------------------------------------
    minji:{nom:'Minji',jours:[
      'Les trois costumes sont repassés. Moi, un peu moins.',
      'J’ai renforcé les coutures de tes manches. On danse plus grand quand on n’a pas peur de craquer.',
      'Fil, aiguilles, épingles… Ma trousse est prête pour demain. J’y ai même mis du courage, si tu en manques.',
      'Ton costume t’attend en coulisses. Je viens de lui donner le dernier coup de fer.',
      'On m’a déjà commandé le même costume que le tien. Sept fois !'],
      question:['Tu regardes toujours la doublure avant le tissu. Qui t’a appris ça ?','pensive'],reponses:[
        {id:'mere',texte:'Ma mère. L’envers compte autant, disait-elle.',reaction:['Elle avait raison. J’aurais aimé la rencontrer.','douce'],rappel:'J’ai doublé ta manche en rouge. Personne ne le verra, sauf toi.'},
        {id:'dessous',texte:'Personne. J’aime savoir ce qu’il y a dessous.',reaction:['Alors tu ferais une bonne couturière. L’envers ne ment jamais.','sourire'],rappel:'L’envers ne ment jamais. J’y pense à chaque ourlet, maintenant.'}]},
    jun:{nom:'Jun',jours:[
      'Trois jours ! Il me faudrait trois semaines. Heureusement, j’ai du talent.',
      'Na-ri est passée essayer onze rouges à lèvres. Elle est repartie avec le premier.',
      'Demain, personne ne touche à son visage avant que je l’aie vu. Personne.',
      'Une retouche express, si tu veux. Après, je file : mes rouges à lèvres méritent un public.',
      'Ton maquillage a tenu jusqu’à la dernière note. Je vais faire encadrer mon pinceau.'],
      question:['Chaque fois que tu passes devant mon miroir, tu cherches quelque chose. Quoi ?','pensive'],reponses:[
        {id:'la',texte:'Je vérifie que je suis toujours là.',reaction:['Tu es là. Et très bien éclairée, si je peux me permettre.','douce'],rappel:'Je confirme : tu es toujours là.'},
        {id:'meche',texte:'Une mèche de travers.',reaction:['Il y en a une. Je n’osais pas te le dire.','rire'],rappel:'Ta mèche est encore de travers. Je commence à croire qu’elle le fait exprès.'}]},
    dae:{nom:'Dae',jours:[
      'Trois jours avant la fête, et j’ai déjà commandé trente kilos de riz. On ne plaisante pas avec les bénévoles.',
      'J’ai goûté la sauce onze fois depuis ce matin. Il faut bien que quelqu’un se dévoue.',
      'Demain, les grandes marmites partent à six heures. Si ta chambre sent le ragoût, c’est normal.',
      'Je ferme dans dix minutes. Ce soir, je suis au premier rang !',
      'Il ne reste plus un grain de riz. C’est à ça qu’on reconnaît une fête réussie.'],
      question:['Quel plat te ramène tout droit à la maison ?','sourire'],reponses:[
        {id:'soupe',texte:'La soupe de ma mère.',reaction:['Alors un jour, tu passeras derrière les fourneaux et tu me montreras. Une soupe comme ça, ça ne se perd pas.','douce'],rappel:'J’ai mis un bouillon de côté. Quand tu voudras me montrer la soupe de ta mère, il sera prêt.'},
        {id:'debout',texte:'Un ramyeon, mangé debout.',reaction:['Debout ? Assieds-toi tout de suite. Je te prépare quelque chose de sérieux.','surprise'],rappel:'Tu es assise ? Bien. Ici, personne ne mange debout.'}]},
    ara:{nom:'Ara',jours:[
      'Trois jours, douze stands, une seule caisse. Respire, Ara. Respire.',
      'On m’a acheté tout le papier de soie ce matin. Je soupçonne Mira.',
      'Demain, je ferme plus tôt. C’est la première fois en six ans, alors ne le répète pas trop fort.',
      'Encore un client et je baisse le rideau. Je ne vais pas rater ça !',
      'J’ai fait les comptes de la fête : pas une pile en trop. Je suis assez fière.'],
      question:['Tu recomptes toujours ta monnaie. Tu as connu des années difficiles ?','pensive'],reponses:[
        {id:'gaspiller',texte:'J’ai appris à ne rien gaspiller.',reaction:['C’est la meilleure des écoles. Si tu cherches quelques heures de travail, ma caisse du jeudi est libre.','sourire'],rappel:'La caisse du jeudi est toujours libre. Je dis ça, je ne dis rien.'},
        {id:'sure',texte:'C’est juste pour être sûre.',reaction:['Moi aussi, je compte deux fois. Entre gens prudents, il faut se serrer les coudes.','rire'],rappel:'Aujourd’hui, j’ai compté trois fois. C’est ton influence.'}]},
    sol:{nom:'Sol',jours:[
      'La salle du fond est réservée pour la veille du festival. Par Yuna, en majuscules.',
      'Un client a chanté la même ballade neuf fois. À la dixième, toute la file pleurait.',
      'J’ai vérifié les micros deux fois. Celui de droite siffle un peu, garde-le pour Na-ri.',
      'Ce soir, le meilleur micro du quartier n’est pas chez moi. Allez, file !',
      'Tout le monde a perdu sa voix au festival. C’est la semaine la plus calme de l’année.'],
      question:['Chacun a une chanson qu’il ne chante jamais devant les autres. Tu as la tienne ?','pensive'],reponses:[
        {id:'quelquun',texte:'Oui. Elle appartient à quelqu’un.',reaction:['Alors je ne la passerai jamais en fond sonore. Promis.','douce'],rappel:'Ta chanson n’est pas dans ma liste. J’ai vérifié, tu peux entrer tranquille.'},
        {id:'mal',texte:'Non. Je les chante toutes mal.',reaction:['Parfait ! Ce sont les pires voix qui font les meilleures soirées.','rire'],rappel:'On m’a demandé quand revenait « celle qui chante mal ». C’est de l’affection.'}]},
    bomi:{nom:'Bomi',jours:[
      'Je cherche la lumière pour l’affiche. Elle arrive vers dix-huit heures et repart sans dire au revoir.',
      'J’ai photographié la place pendant qu’on montait la scène. Les gens sourient sans le savoir.',
      'Cent vingt photos aujourd’hui. Quelqu’un cligne des yeux sur cent dix-neuf.',
      'Deux batteries, trois cartes mémoire et mes meilleures chaussures. Je vous rejoins au pied de la scène !',
      'J’ai une photo de toi, juste avant le premier pas. Elle est à toi quand tu veux.'],
      question:['Sur les photos, tu te places toujours au bord. Tu n’aimes pas qu’on garde une image de toi ?','pensive'],reponses:[
        {id:'oublie',texte:'Longtemps, j’ai préféré qu’on m’oublie.',reaction:['Alors je te préviendrai avant chaque photo. Et tu pourras toujours dire non.','douce'],rappel:'Tu vois, l’appareil est posé. Je préviens toujours avant.'},
        {id:'place',texte:'Je laisse la place aux autres.',reaction:['Mauvaise excuse ! La prochaine fois, tu es au milieu.','rire'],rappel:'Au milieu, j’ai dit ! Je n’oublie jamais un cadrage.'}]},
    minho:{nom:'Minho',jours:[
      'Le festival sera à deux minutes de ma porte. J’ai prévenu les murs.',
      'J’ai inventé un cocktail sans alcool pour la troupe. Il est violet. Na-ri a déjà choisi son nom.',
      'Ce soir, je ferme tôt. Demain, de toute façon, personne ne dormira.',
      'Au parc, la scène. Ici, la suite. Commence par la scène !',
      'On a rangé les verres au lever du soleil. Je ne regrette rien.'],
      question:['Un verre en dit long sur quelqu’un. Qu’est-ce que je te sers ?','taquine'],reponses:[
        {id:'matin',texte:'Quelque chose qui a le goût du matin.',reaction:['Yuzu, menthe, un nuage de miel. Je l’appellerai « Six heures ».','sourire'],rappel:'Un « Six heures » ? Il est à la carte, maintenant.'},
        {id:'eau',texte:'De l’eau. J’aime garder les idées claires.',reaction:['La commande la plus rare de la maison. Respect.','fiere'],rappel:'Une eau, avec une tranche de citron. J’ai fait un effort.'}]},
    yeri:{nom:'Yeri',jours:[
      'Na-ri a acheté trois fois le même album pour les cartes. Elle a eu trois fois la même.',
      'J’ai passé la chanson du spectacle en boucle. Les clients dansent entre les bacs.',
      'J’ai fabriqué un lightstick à ton nom. Enfin, à ton prénom. Le reste ne rentrait pas.',
      'Vingt lightsticks dans mon sac. On va te voir depuis la lune !',
      'On me réclame déjà les cartes de la troupe. Il faudrait peut-être en imprimer !'],
      question:['Dans une discographie, tu préfères les premiers albums ou les derniers ?','ravie'],reponses:[
        {id:'premiers',texte:'Les premiers. On entend qu’ils ont peur.',reaction:['Oh. Je ne les écouterai plus jamais pareil.','surprise'],rappel:'J’ai réécouté un premier album. Tu as raison, on entend la peur. Et le courage.'},
        {id:'derniers',texte:'Les derniers. Ils savent qui ils sont.',reaction:['C’est beau, ça. Je vais l’écrire sur une étiquette.','ravie'],rappel:'Ta phrase est sur l’étiquette du bac du fond. Les gens la prennent en photo !'}]},
    hyun:{nom:'Hyun',jours:[
      'Les équipes s’inscrivent pour le tournoi d’après-festival. Seule règle : pas de nom qui fasse pleurer l’arbitre.',
      'Na-ri a perdu contre un collégien. Elle a demandé sa revanche en chantant.',
      'Demain, j’éteins les serveurs à dix-huit heures. C’est historique.',
      'Écrans éteints, casques rangés. Je vais voir à quoi ressemble la vraie lumière.',
      'Trois joueurs m’ont réclamé un jeu de danse. C’est ta faute.'],
      question:['Quand tu perds une partie, tu recommences tout de suite ou tu fais une pause ?','taquine'],reponses:[
        {id:'encore',texte:'Je recommence.',reaction:['Le nom de la maison, c’est RESPAWN. Tu es chez toi.','fiere'],rappel:'Toujours prête à recommencer ? Prends le poste sept, il porte chance.'},
        {id:'etudie',texte:'Je cherche ce qui m’a fait perdre.',reaction:['Dangereux. Je ne jouerai jamais contre toi.','surprise'],rappel:'J’ai revu ma dernière partie, comme toi. J’avais tort depuis le début.'}]},
    // --- Rue résidentielle -------------------------------------------------------
    eun:{nom:'Eun',jours:[
      'Les gens achètent des stylos à bille pour écrire des messages importants. Ça me brise le cœur.',
      'J’ai sorti les grands pinceaux. Ils n’avaient pas vu la lumière depuis la dernière fête.',
      'J’écoute les passants lire la bannière à voix haute. C’est mon moment préféré de l’année.',
      'Je ferme la librairie. Les livres sauront bien se tenir une soirée.',
      'On m’a demandé de laisser la bannière en place. Elle restera jusqu’aux premières pluies.'],
      question:['Si je t’offrais un carnet vide, tu écrirais quoi sur la première page ?','pensive'],reponses:[
        {id:'date',texte:'La date d’aujourd’hui.',reaction:['Un carnet qui commence aujourd’hui. C’est le plus honnête de tous.','sourire'],rappel:'Et ton carnet ? La date d’aujourd’hui change tous les jours, tu sais.'},
        {id:'blanche',texte:'Rien. Je la laisserais blanche.',reaction:['Alors garde-la blanche. Une page blanche n’oublie rien : elle attend.','douce'],rappel:'Je t’ai gardé une page blanche. Elle ne s’impatiente pas.'}]},
    mira:{nom:'Mira',jours:[
      'Les camélias s’ouvrent toujours la veille des fêtes. Ne me demande pas qui les prévient.',
      'Les branches de cerisier sont arrivées ! Elles prennent toute la boutique, et je ne m’en plains pas.',
      'J’ai dormi trois heures. Les pivoines, huit. On voit bien qui commande ici.',
      'Un dernier coup d’eau et je cours. Garde un œil sur les bouquets du premier rang !',
      'J’ai retrouvé des pétales jusque dans mes chaussures. Quelle nuit !'],
      question:['On m’a commandé des fleurs pour quelqu’un qui part longtemps. Tu choisirais lesquelles ?','pensive'],reponses:[
        {id:'camelias',texte:'Des camélias. Pour la fidélité.',reaction:['C’est ce que j’aurais mis. On t’a attendue longtemps, toi aussi ?','douce'],rappel:'J’ai mis des camélias en vitrine. Ils tiennent mieux que les promesses.'},
        {id:'graines',texte:'Des graines. Pour le retour.',reaction:['Des graines ! Voilà une réponse de jardinière. Je t’en garde un sachet.','ravie'],rappel:'Ton sachet de graines est sous le comptoir. Il faudra leur trouver une fenêtre.'}]},
    jin:{nom:'Jin',jours:[
      'On m’a demandé vingt bancs pour la fête. J’en ai douze. Les autres s’assiéront sur mes principes.',
      'J’ai prêté mon établi aux organisateurs. Ils m’ont rendu de la sciure et un gâteau.',
      'Douze bancs, poncés à la main. Si quelqu’un renverse son verre dessus, je le saurai.',
      'Je vais m’asseoir sur mon propre banc. Depuis le temps que j’en rêve !',
      'Un banc est revenu avec des initiales gravées. J’ai décidé de trouver ça charmant.'],
      question:['Quand tu arrives dans un nouvel endroit, tu poses quoi en premier ?','pensive'],reponses:[
        {id:'sac',texte:'Rien. Je garde mon sac près de la porte.',reaction:['Alors je te fabriquerai un crochet. Un beau. Pour que le sac ait envie de rester.','douce'],rappel:'Ton crochet sèche dans l’atelier. Chêne clair, deux vis.'},
        {id:'lampe',texte:'Une lampe.',reaction:['Bonne réponse. Une pièce sans lampe, c’est une salle d’attente.','sourire'],rappel:'J’ai pensé à ta lampe en triant mes chutes de bois. À suivre !'}]},
    sora:{nom:'Sora',jours:[
      'Six petits mots sous ma porte à cause des essais de son. Et la fête n’a même pas commencé.',
      'Quelqu’un a laissé des branches de cerisier dans l’ascenseur. Personne ne s’est plaint. Un miracle !',
      'J’ai ciré le hall. Demain, tout le monde rentrera avec des confettis sous les semelles.',
      'Je ferme la loge à clé. Si un robinet fuit, il attendra demain.',
      'Des confettis jusqu’au cinquième étage. Je les laisse encore un peu.'],
      sans:{3:'Je garde la loge. Dès que la musique monte, c’est ici qu’on vient frapper.'},
      question:['Quarante boîtes aux lettres, et je connais l’écriture de chacun. La tienne ressemble à quoi ?','sourire'],reponses:[
        {id:'penchee',texte:'Petite et penchée.',reaction:['Une écriture qui marche contre le vent. Je vois très bien.','douce'],rappel:'Toujours contre le vent ? Tiens bon, ma grande.'},
        {id:'personne',texte:'Je n’écris plus à personne.',reaction:['Alors écris-moi. Une carte postale, même vide. Je l’accrocherai dans la loge.','douce'],rappel:'J’ai libéré une place sur le mur de la loge. Pour ta carte postale.'}]},
    jiyoon:{nom:'Jiyoon',jours:[
      'Tout le monde veut un balcon avec vue sur la scène. Je n’ai que des balcons sur cour.',
      'J’ai trois studios à faire visiter. Avec la musique des répétitions, ils paraissent plus grands.',
      'Demain, je n’ouvre que le matin. Même les clés ont droit à une soirée.',
      'Dernière visite annulée, par moi. On se retrouve devant la scène !',
      'On m’a demandé un appartement « à deux pas de la fête ». Je n’ai même pas eu à mentir.'],
      question:['Si je te trouvais l’endroit idéal, il aurait quoi ?','sourire'],reponses:[
        {id:'est',texte:'Une fenêtre vers l’est.',reaction:['Pour le lever du jour ? Je note. C’est rare, mais ça se trouve.','sourire'],rappel:'J’ai visité une chambre plein est ce matin. J’ai pensé à toi.'},
        {id:'porte',texte:'Une porte qui ferme bien.',reaction:['Deux verrous, alors. Et des voisins gentils, c’est encore plus solide.','douce'],rappel:'Deux verrous et des voisins gentils : je cherche toujours. Les voisins, tu les as déjà.'}]},
    jisoo:{nom:'Jisoo',jours:[
      'Quelqu’un vide le rayon des laits à la banane. J’ai réassorti trois fois. Je mène l’enquête.',
      'Mystère résolu pour les laits à la banane : c’est Yu-jin. Elle a même demandé une carte de fidélité.',
      'J’ai échangé ma nuit de demain contre trois samedis. Ça vaut le coup, non ?',
      'Plus que cinq minutes et je retire ce gilet. Cinq minutes !',
      'J’ai crié ton nom si fort au festival que les clients me parlent en chuchotant.'],
      question:['Entre nous, la caisse de nuit, c’est long. Tu fais quoi, toi, quand tu ne dors pas ?','pensive'],reponses:[
        {id:'marche',texte:'Je marche jusqu’au matin.',reaction:['Alors passe par ici ! C’est ouvert toute la nuit, et j’ai des ramyeon.','ravie'],rappel:'Si tu marches encore cette nuit, fais un crochet. Je garde deux bols.'},
        {id:'neons',texte:'Je compte les néons.',reaction:['Il y en a quarante-deux d’ici au carrefour. J’ai vérifié.','rire'],rappel:'Quarante et un néons, maintenant. Il y en a un qui a grillé.'}]},
    taeho:{nom:'Taeho',jours:[
      'Trois jours avant de danser, on dort huit heures. Ce n’est pas un conseil, c’est une consigne.',
      'Seo-jin m’envoie la troupe pour les étirements. Elles se plaignent en rythme, c’est déjà ça.',
      'La veille, on ne force pas. On marche, on boit, on respire.',
      'Chevilles, genoux, épaules. Dix minutes avant de monter sur scène, pas une de moins !',
      'Des courbatures ? C’est ton corps qui applaudit.'],
      question:['Tu as l’équilibre de quelqu’un qui a marché sur des rochers. Tu faisais de la montagne ?','pensive'],reponses:[
        {id:'annees',texte:'Oui. J’y ai passé des années.',reaction:['Ça se voit aux chevilles. La ville ne donne pas des appuis pareils.','fiere'],rappel:'Avec tes appuis, tu tiendrais sur un fil. Mais échauffe-toi d’abord.'},
        {id:'plus',texte:'Je n’y retournerai pas.',reaction:['Alors on travaillera en salle. Ici, le sol ne surprend personne.','douce'],rappel:'Le tapis du fond est à toi. Plat, stable, sans surprise.'}]},
    minseo:{nom:'Minseo',jours:[
      'La cuisine commune est à tout le monde. Mon dernier yaourt aussi, apparemment.',
      'J’ai collé un mot dans le couloir : « Merci de ne plus danser après minuit ». La chambre 104, c’est bien toi ?',
      'J’ai laissé une lampe allumée dans le couloir. Les veilles de fête, personne ne dort vraiment.',
      'Toutes les chambres sont vides. La mienne aussi, dans cinq minutes.',
      'Tu es rentrée si tard que j’ai laissé ton petit-déjeuner devant la porte.'],
      question:['Tu dors avec la lumière allumée. C’est le couloir qui t’inquiète ?','pensive'],reponses:[
        {id:'couloir',texte:'Ce n’est pas le couloir.',reaction:['Je ne demande pas. J’ajoute une veilleuse, et on n’en parle plus.','douce'],rappel:'La veilleuse marche ? Elle a la forme d’une lune. Avec ton nom, c’était tentant.'},
        {id:'oubli',texte:'J’oublie de l’éteindre.',reaction:['Tous les soirs ? D’accord. J’ai des ampoules de rechange, de toute façon.','sourire'],rappel:'J’ai changé ton ampoule. Celle-ci consomme moins, oublie-la tant que tu veux.'}]},
    jiho:{nom:'Jiho',jours:[
      'Un chien a aboyé en rythme avec la sono, ce matin. Je crois qu’il passe une audition.',
      'J’ai une perruche qui imite le sifflet de Seo-jin. Les clients se mettent en ligne sans comprendre.',
      'Demain, j’installe un coin calme pour les oreilles sensibles. Celles des chiens, surtout.',
      'Les animaux sont couchés, la radio joue tout bas. J’arrive !',
      'Personne n’a eu peur du bruit. Même la perruche a tenu jusqu’au rappel.'],
      question:['Les animaux viennent toujours vers toi dans la rue. Tu leur dis quoi ?','sourire'],reponses:[
        {id:'rien',texte:'Rien. Je ne bouge pas.',reaction:['C’est exactement ça. La plupart des gens en font trop.','sourire'],rappel:'Ne pas bouger… J’ai essayé avec la perruche. Elle m’a volé mon stylo.'},
        {id:'biscuits',texte:'Que je n’ai plus de biscuits.',reaction:['Menteuse ! Ta poche droite sent le poisson séché.','rire'],rappel:'Ta poche sent toujours le poisson séché. Ils ne te lâcheront jamais.'}]},
    eunji:{nom:'Eunji',jours:[
      'Dae fait les grands plats, moi les petits. On se dispute depuis dix ans et ça nous va très bien.',
      'J’ai préparé des gâteaux de riz pour la répétition. Compte-les : il en manque déjà deux.',
      'Demain midi, ce sera une soupe légère. On ne danse pas avec un ventre de pierre.',
      'La marmite est au chaud, la clé est dans ma poche. Passe devant, je te suis !',
      'Je t’ai gardé un bol. Après une nuit pareille, il faut du bouillon.'],
      question:['Tu manges vite, comme si on allait te retirer ton assiette.','inquiete'],reponses:[
        {id:'seule',texte:'J’ai longtemps mangé seule.',reaction:['Ici, on ne retire jamais une assiette. On la remplit.','douce'],rappel:'Assieds-toi. L’assiette ne bougera pas.'},
        {id:'bon',texte:'C’est surtout que c’est bon !',reaction:['Flatteuse. Tu auras une deuxième part, mais lentement !','rire'],rappel:'Lentement, j’ai dit !'}]},
    baek:{nom:'M. Baek',jours:[
      'De mon temps, la scène, c’étaient trois planches et une lampe à pétrole. On dansait quand même.',
      'Ils montent la scène à coups de marteau depuis l’aube. Le rythme n’est pas mauvais.',
      'Ce soir, je cire mes chaussures. On ne va pas à une fête avec des chaussures ternes.',
      'Ma casquette, ma canne, mes lunettes. Ne m’attends pas, j’arrive à mon pas.',
      'J’ai applaudi si fort que mes mains ont rajeuni.'],
      sans:{2:'J’ai retrouvé ma belle casquette au fond de l’armoire. Elle n’est pas sortie depuis des années.',3:'Allez, file ! Tu me raconteras.',4:'On m’a raconté votre danse trois fois. J’en ai demandé une quatrième.'},
      question:['À mon âge, on collectionne les regrets ou les histoires. Et toi, tu gardes quoi ?','pensive'],reponses:[
        {id:'deux',texte:'Les deux. Ils vont ensemble.',reaction:['Bien répondu. Les meilleures histoires commencent souvent par un regret.','douce'],rappel:'J’ai retrouvé une histoire qui va avec tes regrets. Elle finit bien.'},
        {id:'histoires',texte:'J’aimerais garder les histoires.',reaction:['Alors commence maintenant. Tiens, je t’en prête une pour démarrer.','sourire'],rappel:'Je t’ai prêté une histoire. Tu me la rendras avec une des tiennes.'}]},
    haeun:{nom:'Haeun',jours:[
      'Ma grand-tante disait qu’une maison écoute. Alors je lui parle doucement, la semaine des fêtes.',
      'J’ai changé le papier des panneaux. La lumière avait l’air fatiguée.',
      'On entend la scène d’ici. Les poutres vibrent un peu. Je crois que la maison aime ça.',
      'J’ai allumé la lampe de l’entrée. Quand on rentre tard, il faut que la maison nous reconnaisse.',
      'Je fredonne votre musique depuis le festival. La maison aussi, je crois.'],
      sans:{3:'J’ouvrirai les panneaux ce soir. D’ici, on entend bien la musique.',4:'On vous entendait jusqu’ici. J’ai laissé les panneaux ouverts jusqu’à la fin.'},
      question:['Tu restes toujours un moment devant le portail avant de sonner. Pourquoi ?','pensive'],reponses:[
        {id:'invite',texte:'J’ai peur de déranger.',reaction:['Alors je le dis une fois pour toutes : sonne quand tu veux, Hana.','douce'],rappel:'Tu ne déranges jamais, tu te souviens ?'},
        {id:'ecoute',texte:'J’écoute la maison.',reaction:['Elle dit du bien de toi. Elle ne le fait pas avec tout le monde.','sourire'],rappel:'La maison a craqué deux fois quand tu es arrivée. C’est bon signe.'}]}
  };
  const noms=Object.keys(gens);
  // Une réponse gardée dans la sauvegarde, si elle existe toujours.
  const reponseDe=(qui,id)=>gens[qui]?.reponses.find(r=>r.id===id)||null;
  // 0 : J-3, 1 : J-2, 2 : J-1, 3 : le grand soir, 4 : après le festival.
  const moment=(jour,fini)=>fini?4:Math.min(3,Math.max(0,jour-1));
  // Ce que la personne peut dire aujourd'hui, dans l'ordre où elle le dira.
  // danse : Hana vient de danser, mais la soirée n'est pas finie. Plus personne ne parle du spectacle comme d'une chose à venir.
  const apresDanse='Quelle danse ! File, Yuna te cherche devant la scène.';
  function phrases(qui,{jour=1,fini=false,danse=false,reponse=null,apres=null,invite=true}={}){
    const p=gens[qui];if(!p)return [];
    const soir=jour>=4&&!fini,m=moment(jour,fini);
    if(soir&&danse)return [!invite&&(p.sans?.[4]||p.sans?.[3])||apresDanse];
    return [apres&&!soir?apres:null,(!invite&&p.sans?.[m])||p.jours[m],soir?null:reponseDe(qui,reponse)?.rappel].filter(Boolean);
  }
  window.KoreaVoisins={gens,noms,reponseDe,phrases};
})();
