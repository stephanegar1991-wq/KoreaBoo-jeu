// Les passants parlent quand Hana passe près d'eux : une petite bulle, une seule à la fois.
// Ce qu'ils disent dépend du jour, du ciel, de la rue et de ce que Hana a déjà fait. Certaines phrases aident pour une mission.
(() => {
  'use strict';
  const C=window.KoreaCarnet;
  const bouquet=c=>C.fleurs.find(f=>f.id===c.carnet.flowers?.bouquets[1])?.bouquet;
  const mot=c=>C.mots.find(m=>m.id===c.carnet.stationery?.mot)?.nom;
  const avant=[1,2,3],apres=[5];

  // t : la phrase, ou une fonction. j : jours possibles (1 = J-3, 4 = le grand soir, 5 = après le festival).
  // ou : la rue. de : réservée à ces personnes. si : condition. indice : aide pour quelque chose que Hana cherche en ce moment.
  const phrases=[
    // L'heure et le temps qu'il fait
    {t:'Un café, et j’ouvre les deux yeux.',ou:'street',si:c=>c.matin},
    {t:'Ça sent déjà le café, devant le Sakura.',ou:'street',si:c=>c.matin},
    {t:'Si tôt, la rue est à nous !',j:avant,si:c=>c.matin},
    {t:'Les oiseaux font plus de bruit que les voitures, ici.',ou:'residential',si:c=>c.matin&&!c.pluie},
    {t:'Regarde ce ciel ! Tout est doré.',si:c=>c.couchant},
    {t:'La rue est belle, à cette heure-ci.',si:c=>c.couchant},
    {t:'Les enseignes s’allument une par une. J’adore ça.',ou:'street',si:c=>c.couchant||c.nuit},
    {t:'Je rentre. Mes pieds ont fini leur journée.',j:avant,si:c=>c.nuit},
    {t:'Chut… Il y a des fenêtres qui dorment déjà.',ou:'residential',j:avant,si:c=>c.nuit},
    {t:'Trois gouttes, et tout le monde court !',si:c=>c.pluie},
    {t:'Pourvu que ça s’arrête avant le festival.',j:avant,si:c=>c.pluie},
    {t:'La pluie fait briller les enseignes. Je ne me plains pas.',ou:'street',si:c=>c.pluie},
    {t:'Attention à la flaque, juste là !',si:c=>c.mouille},
    {t:'Enfin, ça se lève ! Ça va sécher vite.',si:c=>c.mouille&&!c.pluie&&!c.nuit},

    // Le festival approche
    {t:'Un festival dans trois jours ? Je n’ai rien à me mettre !',j:[1]},
    {t:'Des tambours et de la K-pop sur la même scène… Je demande à voir.',j:[1,2]},
    {t:'Ma grand-mère dansait à cette fête. Elle serait contente.',j:avant},
    {t:'Trois jours pour tout préparer ? Courage à la troupe !',j:[1]},
    {t:'Une vraie fête de quartier. Ça nous avait manqué.',j:avant},
    {t:'Plus que deux jours ! J’ai déjà choisi ma place.',j:[2]},
    {t:'Cette année, le festival est au Playground. En haut du grand escalier !',j:[1],ou:['street','residential']},
    {t:'La scène se monte, au Playground. Tout au bout de la rue !',j:[2],ou:'street'},
    {t:'Regarde ce portique ! Hier encore, il n’y avait que des pigeons.',j:[2],ou:'place'},
    {t:'C’est demain ! Je ne tiens plus en place.',j:[3]},
    {t:'Demain, je pars plus tôt du travail. Rien ne me fera rater ça.',j:[3]},
    {t:'J’ai prévenu toute ma famille. Il faudra se serrer.',j:[2,3]},

    // Ce que Hana a déjà préparé
    {t:c=>'« '+mot(c)+' », en grand, au-dessus de la scène. Ça donne envie d’entrer.',j:[2,3],si:c=>mot(c)},
    {t:'Une bannière écrite au pinceau ! On n’en voit plus beaucoup.',j:[2,3],si:c=>mot(c)},
    {t:c=>'Tu as vu les '+bouquet(c)+' devant la scène ? Superbe.',j:[2,3],si:c=>bouquet(c)},
    {t:'Des lanternes, en plus ! Ils ont pensé à tout.',j:[2,3],si:c=>c.carnet.market?.extra==='lanternes'},
    {t:'Attends… C’est toi, sur l’affiche ?',j:[3],si:c=>c.carnet.photo},
    {t:'Le repas des bénévoles sentait bon jusque dans la rue !',j:[1,2],ou:'street',si:c=>c.carnet.restaurant},
    {t:'M. Baek a ressorti sa belle casquette. Il se passe quelque chose.',j:avant,ou:'residential',si:c=>c.carnet.invites.includes('baek')},
    {t:c=>'Le chat tigré a un nom, maintenant : '+C.chats.find(x=>x.id===c.carnet.chat)?.nom+'. Il se laisse même regarder !',ou:'residential',si:c=>c.carnet.chat},

    // Les boutiques
    {t:'J’entre chez K-VERSE juste pour regarder. C’est ce que je dis toujours.',ou:'street',si:c=>!c.fete},
    {t:'Chez Dae, prends le kimchi jjigae. Tu me remercieras.',ou:'street',si:c=>!c.fete},
    {t:'Neuf photos au Seoul Memories, et j’ai les yeux fermés sur huit.',ou:'street',si:c=>!c.fete},
    {t:'Une partie chez RESPAWN, et je rentre. Une seule.',ou:'street',si:c=>!c.fete&&!c.matin},
    {t:'Eun trouve toujours le bon livre. Même quand on ne sait pas ce qu’on cherche.',ou:'residential',si:c=>!c.fete},
    {t:'Taeho m’a fait courir une heure. Je ne sens plus mes jambes.',ou:'residential',si:c=>!c.fete},
    {t:'Bloom & Love sent bon jusqu’au coin de la rue.',ou:'residential',si:c=>!c.fete},
    {t:'La soupe d’Eunji répare tout. Même les lundis.',ou:'residential',si:c=>!c.fete},
    {t:'Manger avant de danser, ça change tout. Demande à la troupe !',j:avant},
    {t:'Au Sakura Café, le pourboire va à la personne qui prépare le café. J’aime bien l’idée.',ou:'street',si:c=>!c.fete},
    {t:'Le bus relie les deux rues. Pratique, quand on est en retard !',si:c=>!c.fete},

    // Le grand soir
    {t:'C’est ce soir ! La rue ne tient plus en place.',j:[4],si:c=>!c.carnet.soir},
    {t:'Regarde la lune ! Pleine, exprès pour ce soir.',j:[4],si:c=>c.nuit&&!c.pluie},
    {t:'Tout le quartier monte au Playground. On y va ?',j:[4],ou:['street','residential'],si:c=>!c.carnet.soir},
    {t:'Tu vois les lumières, là-haut ? Ça va commencer !',j:[4],ou:'playground',si:c=>!c.carnet.soir},
    {t:'C’était toi, sur scène ? J’en ai encore des frissons.',j:[4],si:c=>c.carnet.soir},
    {t:'Bravo ! Toute la place tapait des mains !',j:[4],si:c=>c.carnet.soir},
    // Le public, devant la scène du Playground.
    {t:'Je garde une place pour mon frère. Il est en retard. Comme toujours.',de:'foule',si:c=>!c.carnet.soir},
    {t:'J’ai le trac pour elles, et je n’ai même pas de pas à retenir.',de:'foule',si:c=>!c.carnet.soir},
    {t:'Tu as vu ces costumes ? On dirait que le tissu respire.',de:'foule'},
    {t:c=>'« '+mot(c)+' »… Un seul mot, et tout est dit.',de:'foule',si:c=>mot(c)},
    {t:c=>'D’ici, on sent les '+bouquet(c)+'. Les meilleures places, je te dis !',de:'foule',si:c=>bouquet(c)&&!c.pluie},
    {t:'Pluie ou pas, je ne bouge pas d’ici.',de:'foule',si:c=>c.pluie},
    {t:'Encore ! Encore ! … Pardon, j’ai crié dans ton oreille ?',de:'foule',si:c=>c.carnet.soir},

    // Après le festival
    {t:'Quelle nuit ! J’ai dormi trois heures, et je souris encore.',j:apres,si:c=>c.matin},
    {t:'C’est toi qui as dansé ! Ma fille refait tes gestes dans le salon.',j:apres},
    {t:'Le quartier n’avait pas dansé comme ça depuis longtemps.',j:apres},
    {t:'On recommence l’an prochain ? Dis oui !',j:apres},
    {t:'J’ai encore la musique dans la tête.',j:apres},
    {t:'Ton costume, sous les lumières… Personne ne parlait plus.',j:apres},

    // Un coup de pouce, tant que Hana n'a discuté avec aucun commerçant
    {t:'Discute un moment avec les commerçants. Ils gâtent les habituées !',ou:'street',si:c=>!Object.keys(c.carnet.voisins).length},

    // Quelques personnes ont leurs propres phrases
    {t:'Non, on ne tire pas ! … Pardon, je parle au chien.',de:'laisse'},
    {t:'C’est lui qui choisit le chemin. Moi, je tiens la laisse.',de:'laisse'},
    {t:'La pluie, il adore ça. Moi, un peu moins.',de:'laisse',si:c=>c.pluie},
    {t:'Il a encore aboyé en rythme. On l’inscrit au festival ?',de:'laisse',j:avant},
    {t:'Ne bouge plus… Parfait !',de:'photographe',si:c=>!c.pluie},
    {t:'Encore une. La lumière tourne vite.',de:'photographe',si:c=>!c.nuit&&!c.pluie},
    {t:'La dernière ? Tu as dit ça il y a dix photos.',de:'modele',si:c=>!c.pluie},
    {t:'C’est mon bon profil, au moins ?',de:'modele',si:c=>!c.pluie},
    {t:'Je danse déjà, alors que je suis encore dans la file.',de:'file'},
    {t:'On m’a dit que le DJ avait un nouveau disque.',de:'file',si:c=>c.etat('soiree')==='fait'},
    {t:'La troupe d’abord, le Moon ensuite. Quelle soirée !',de:'file',j:[4]},

    // Le public de la petite scène. spectacle : danse ou guitare.
    {t:'Regarde ses pieds. Pas un bruit, et toujours sur le temps.',de:'public',si:c=>c.spectacle==='danse'},
    {t:'Elle danse ici presque chaque jour. Je fais un détour exprès.',de:'public',si:c=>c.spectacle==='danse'},
    {t:'J’essaie de retenir le pas. J’en suis au deuxième.',de:'public',si:c=>c.spectacle==='danse'},
    {t:'Je devais juste passer. Ça fait trois chansons que je reste.',de:'public',si:c=>c.spectacle==='guitare'},
    {t:'D’habitude, il joue devant RESPAWN. Ici, on l’entend mieux.',de:'public',si:c=>c.spectacle==='guitare'},
    {t:'Chut… C’est ma préférée.',de:'public',si:c=>c.spectacle==='guitare'},
    {t:'Un spectacle sur le chemin du retour. C’est pour ça que j’aime Hongdae.',de:'public',si:c=>c.nuit},
    {t:'Encore une, et on va au Moon. Promis.',de:'public',si:c=>c.nuit},

    // La rue industrielle, la rue piétonne des clubs.
    {t:'Pas une seule voiture, ici. On peut marcher au milieu de la rue !',ou:'industrielle'},
    {t:'Rendez-vous au lapin doré ? Comme d’habitude, alors.',ou:'industrielle'},
    {t:'Avant, ici, on fabriquait des vis. Maintenant, on fabrique du bruit.',ou:'industrielle'},
    {t:'GHOST TRACK a retrouvé le disque préféré de ma mère. J’ai un peu pleuré.',ou:'industrielle'},
    {t:'Chez INK TIGER, il faut réserver trois mois avant. Ça laisse le temps d’avoir peur.',ou:'industrielle',si:c=>!c.nuit},
    {t:'J’ai perdu ma voix chez BAM SORI hier soir. Aucun regret.',ou:'industrielle'},
    {t:'Chez PIG & SOJU, il faut venir tôt. Ou très tard.',ou:'industrielle',si:c=>c.couchant||c.nuit},
    {t:'La file du III HOUSE n’avance pas. Mais elle danse déjà.',ou:'industrielle',si:c=>c.nuit&&!c.pluie},
    {t:'Un tteokbokki sous la tente pendant qu’il pleut… Je ne demande rien d’autre.',ou:'industrielle',si:c=>c.pluie},

    // Le Playground : le pied de l'escalier (playground) et la place, en haut (place).
    {t:'Rendez-vous sur les marches ? Comme tout le monde, alors !',ou:'playground'},
    {t:'La vue est mieux d’en haut. Courage, il n’y a que dix-huit marches.',ou:'playground'},
    {t:'Le cube jaune expose des aquarelles, cette semaine.',ou:'playground',si:c=>!c.nuit},
    {t:'C’est ici que Hongdae a appris à danser, tu savais ?',ou:['playground','place']},
    {t:'Les cerisiers perdent leurs pétales. Il faut en profiter maintenant.',ou:['playground','place'],si:c=>!c.nuit&&!c.pluie},
    {t:'Sous la toile, on reste au sec. Bonne idée, cette scène.',ou:'place',si:c=>c.pluie},
    {t:'Le soir, quand les guirlandes s’allument, je ne rentre plus.',ou:'place',si:c=>c.nuit||c.couchant},
    {t:'Je viens ici pour ne rien faire. C’est tout un art.',ou:'place',si:c=>!c.nuit},
    {t:'Un peu plus de rose dans le ciel… Voilà.',de:'peintre'},
    {t:'Je peins la même tour depuis un mois. Elle, elle ne bouge pas.',de:'peintre'},

    // Indices · missions principales
    {indice:'cafe',t:'Yuna ouvre toujours la première, au Sakura Café.',ou:'street'},
    {indice:'arcade',t:'Ça danse au Dream Dance Studio ! Passe voir, la porte est ouverte.',ou:'street'},
    {indice:'fashion',t:'Minji a trois costumes en vitrine, chez Seoul Style. Impossible de choisir !',ou:'street'},
    {indice:'market',t:'Au Seoul Market, prends les grands paquets. On y gagne toujours.',ou:'street'},
    {indice:'restaurant',t:'Quand on commande à plusieurs, je retiens d’abord qui aime le piquant.',ou:'street'},
    {indice:'cafe-return',t:'Yuna te cherchait ! Elle est au Sakura Café.'},
    {indice:'stationery',t:'Dream Books ? C’est dans la rue résidentielle.',ou:'street'},
    {indice:'stationery',t:'Au pinceau, on lève la main entre deux traits. C’est tout le secret.',ou:'residential'},
    {indice:'flowers',t:'Pour des fleurs, va voir Mira, dans la rue résidentielle.',ou:'street'},
    {indice:'flowers',t:'Mira dit que chaque fleur a un sens. Je lui en demande un par semaine.',ou:'residential'},
    {indice:'rehearsal-return',t:'On t’attend au studio, non ? J’entends la musique d’ici.',ou:'street'},
    {indice:'music',t:'Chez Glow Beauty, Jun regarde le costume avant de choisir une couleur.',ou:'street'},
    {indice:'photo',t:'Pour une photo nette, il faut attendre le bon moment. Et ne pas rire.',ou:'street'},
    {indice:'karaoke',t:'Au karaoké, pars pile sur la note, et tiens-la jusqu’au bout. Sans forcer !',ou:'street'},
    {indice:'festival-rest',t:'Il se fait tard. Une bonne nuit, et tout ira mieux demain.',si:c=>!c.matin},
    {indice:'grand-soir',t:'La scène ? Au Playground, tout au bout de la rue principale. Dépêche-toi !',ou:['street','residential'],si:c=>!c.carnet.soir},
    // Indices · missions secondaires
    {indice:'porte-bonheur',t:'L’autre soir, chez RESPAWN, une fille criait plus fort que son jeu.',ou:'street'},
    {indice:'barista',t:'Le poste barista ? On y entre par le bout du comptoir.',ou:'street'},
    {indice:'defi',t:'Pour danser juste, attends que le mouvement touche la ligne. Pas avant.',ou:'street'},
    {indice:'chat',t:'Ce chat tigré ? Il vient quand on ne le regarde pas.',ou:'residential'},
    {indice:'soiree',t:'Le DJ du Moon ? Toujours chez K-VERSE, à fouiller les vinyles.'},
    {indice:'tapis',t:'Avec Taeho, c’est l’échauffement d’abord. Toujours !',ou:'residential'},
    {indice:'sora',t:'À la Résidence, les voisins grincheux frappent toujours chez Sora.',ou:'residential'},
    {indice:'baek',t:'M. Baek ne reste plus longtemps debout. Ses genoux, tu comprends.',ou:'residential'},
    {indice:'haeun',t:'Haeun parle souvent de sa famille. Ils dansaient bien, il paraît.',ou:'residential'},
    // Indices · ce qui ferait plaisir aux amies
    {indice:'cadeau-Yuna',t:'Il manque quelque chose au mur du Sakura Café. Une montagne, peut-être ?',ou:'street'},
    {indice:'cadeau-Seo-jin',t:'La directrice du studio note ses pas sur des serviettes en papier !'},
    {indice:'cadeau-Na-ri',t:'Na-ri range ses photocards dans une boîte à chaussures. Quel dommage !',ou:'street'},
    {indice:'cadeau-Ji-won',t:'Un thé au jujube, et on oublie le froid. Ils en ont au Seoul Market.',ou:'street'},
    {indice:'cadeau-So-yeon',t:'Des fleurs séchées, ça se garde toute une vie. Mira en prépare.',ou:'residential'},
    {indice:'cadeau-Hye-jin',t:'Hye-jin coud des écussons sur tous ses blousons. Il lui manque un tigre.',ou:'street'},
    {indice:'cadeau-Yu-jin',t:'Yu-jin a encore vidé le rayon de lait à la banane, chez Haru Mart.',ou:'residential'}
  ];

  const texte=(p,c)=>typeof p.t==='function'?p.t(c):p.t;
  // Ce qu'une personne peut dire ici et maintenant. cherche(id) : Hana a besoin de cet indice.
  const possibles=(c,famille='passant')=>phrases.filter(p=>
    (p.de?p.de===famille:famille!=='file')&&(!p.ou||[].concat(p.ou).includes(c.rue))&&(!p.j||p.j.includes(c.jour))&&(!p.indice||c.cherche(p.indice))&&(!p.si||p.si(c)));
  // Une phrase déjà entendue ne revient pas tant qu'il en reste d'autres. Les indices passent souvent devant.
  function choisit(c,famille,dites,hasard=Math.random){
    let liste=possibles(c,famille);if(!liste.length)return null;
    let neuves=liste.filter(p=>!dites.has(p));
    if(!neuves.length){for(const p of liste)dites.delete(p);neuves=liste;}
    const propres=neuves.filter(p=>p.de),indices=neuves.filter(p=>p.indice&&!p.indice.startsWith('cadeau'));
    liste=propres.length&&hasard()<.75?propres:indices.length&&hasard()<.6?indices:neuves;
    const p=liste[Math.floor(hasard()*liste.length)];dites.add(p);return texte(p,c);
  }

  // --- La bulle ---------------------------------------------------------------
  // street-life.js signale chaque piéton dessiné. bulle.js dessine la bulle : elle suit la personne qui parle, montre son visage
  // et ne couvre ni un autre visage, ni un panneau, ni un bouton.
  const vus=new Map(),dites=new Set(),repos=new Map();
  const famille=id=>/^(laisse|photographe|modele|peintre)$/.exec(id)?.[0]||(/^(file|public|foule)\d/.exec(id)?.[1]||'passant');
  const parlant=/^(rue\d|maison\d|parc\d|ind-p\d|file\d|public\d|foule\d|laisse$|photographe$|modele$|cliente-photo$|peintre$)/;
  let bulle=null,parle=null,prochaine=5,rueAvant=null,avantT=0;
  // habit : {key, image}, le dessin que porte cette personne, pour montrer le même visage.
  function vu(id,x,pied,hauteur,habit){vus.set(id,{x,pied,hauteur,habit});}
  function prete(){
    if(!bulle){const calque=document.querySelector('#bulle');if(calque)bulle=new window.Bulle(calque);}
    return bulle;
  }
  function tait(){
    if(!parle)return;
    parle=null;bulle.fermer();
  }
  function ouvre(id,phrase,qui){parle={id};bulle.dire({texte:C.typo(phrase),...qui});}
  // La tête et le corps d'une personne, à leur place sur l'écran.
  function situe(p,ecran){
    const [x,haut]=ecran(p.x,p.pied-p.hauteur),bas=ecran(p.x,p.pied)[1],h=bas-haut;
    return {x,y:haut+h*.07,r:h*.075,corps:[x-h*.13,haut,x+h*.13,bas]};
  }
  // gens : tous ceux qu'on voit, Hana comprise. evite : panneaux et boutons, {x, y, w, h} autour de leur milieu.
  function pose(id,gens,dt,{ecran,largeur,hauteur,evite=[],lieu}){
    const autres=[];
    for(const [nom,p] of gens)if(nom!==id&&p.hauteur){const q=situe(p,ecran);if(q.x>-q.r&&q.x<largeur+q.r)autres.push(q);}
    // Sur un téléphone tenu debout, le bas de l'écran appartient aux commandes.
    bulle.placer(dt,{tete:situe(gens.get(id),ecran),autres,plan:lieu,marges:[0,0,Math.max(0,bulle.calque.clientHeight-(hauteur||1e9)),0],
      eviter:evite.map(e=>[e.x-e.w/2,e.y-e.h/2,e.x+e.w/2,e.y+e.h/2])});
  }
  // Une fois par image, après le dessin de la rue. ecran(x, y) donne la place sur l'écran. hana : {x, pied, hauteur}.
  function suit({t,libre,x,rue,contexte,ecran,largeur,hauteur,evite,hana}){
    if(!prete())return;
    const dt=t-avantT;avantT=t;
    if(!libre||rue!==rueAvant||dt<0||dt>2){
      tait();if(rue!==rueAvant||dt<0)prochaine=t+5;else prochaine=Math.max(prochaine,t+3);
      rueAvant=rue;vus.clear();return;
    }
    if(!parle&&t>=prochaine){
      // Assez près pour l'entendre, assez loin pour qu'on ne croie pas que c'est Hana qui parle.
      let choix=null,pres=330;
      for(const [id,p] of vus){
        if(!parlant.test(id))continue;
        const [px]=ecran(p.x,0),d=Math.abs(p.x-x);
        if(d>105&&d<pres&&px>largeur*.08&&px<largeur*.92&&t-(repos.get(id)??-99)>25){pres=d;choix=id;}
      }
      const phrase=choix&&choisit(contexte(),famille(choix),dites);
      if(phrase){
        const {habit}=vus.get(choix);
        ouvre(choix,phrase,habit&&window.KoreaTetes?.passant(habit));parle.fin=t+2.4+phrase.length*.055;repos.set(choix,t);
      }else prochaine=t+1;
    }
    if(parle){
      const p=vus.get(parle.id),px=p?ecran(p.x,0)[0]:0;
      if(!p||t>parle.fin||px<-10||px>largeur+10){tait();prochaine=t+9+Math.random()*5;}
      else{if(hana)vus.set('hana',hana);pose(parle.id,vus,dt,{ecran,largeur,hauteur,evite,lieu:rue});}
    }
    vus.clear();
  }
  // Dans une pièce, interieurs.js décide qui parle. parole : {id, qui, commerce, texte}, ou rien. gens : où est chacun.
  let pret=0;
  function visageDe({qui,commerce,texte},gens){
    const V=window.KoreaTetes,habit=gens.get(qui).habit;if(!V)return {};
    return habit?V.passant(habit):qui==='commercant'?V.commercant(commerce):{...V.danseuse(qui),fort:/sept, huit/.test(texte)};
  }
  function dedans({t,libre,parole,gens,ecran,largeur,hauteur,evite,lieu}){
    if(!prete())return;
    const dt=Math.max(0,t-avantT);avantT=t;prochaine=Math.max(prochaine,t+3);
    const px=parole?ecran(gens.get(parole.qui).x,0)[0]:0,visible=libre&&parole&&px>-10&&px<largeur+10;
    // Le temps que la bulle précédente s'efface, la suivante attend.
    if(parle&&(!visible||parle.id!==parole.id)){tait();pret=t+.24;}
    if(!visible||t<pret&&!parle)return;
    if(!parle)ouvre(parole.id,parole.texte,visageDe(parole,gens));
    pose(parole.qui,gens,dt,{ecran,largeur,hauteur,evite,lieu});
  }
  window.KoreaPassants={phrases,texte,possibles,choisit,vu,suit,dedans,tait};
})();
