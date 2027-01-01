// Qui habite ou travaille dans chaque pièce, et ce que cette personne dit à Hana. Les salles sont dans salle-*.js.
window.Venues=(()=>{
  const data={
    furniture:['Ongi Furniture','Jin','Ébéniste','Chaque meuble est fabriqué en petite série. Tu peux regarder les finitions près du canapé.'],
    apartments:['Résidence Hongdae','Sora','Gardienne','Tu trouveras les boîtes aux lettres à gauche et les ascenseurs au fond du hall.'],
    realty:['Daon Realty','Jiyoon','Agente immobilière','Les studios près de la résidence se libèrent souvent à la rentrée.'],
    market:['Haru Mart','Jisoo','Caissière','On vient de recevoir des boissons au yuzu.'],
    gym:['Core Fit','Taeho','Coach','Pense à bien t’échauffer avant de monter sur les tapis.'],
    gosiwon:['Sodam Residence','Minseo','Responsable du goshiwon','Le couloir dessert les chambres. La petite cuisine est commune.'],
    pets:['Paw Prints','Jiho','Soigneur','Tu as vu le chat près du jardin ? Je lui laisse toujours de l’eau dehors.'],
    restaurant:['Jeongdam Table','Eunji','Restauratrice','Installe-toi. Le bouillon mijote depuis ce matin.'],
    villa:['Villa en briques','M. Baek','Habitant','Une visite ? Attends, j’arrive à mon pas. La rue est belle, en fin de journée.'],
    house:['Hanok','Haeun','Habitante','J’ai entendu la sonnette. Les panneaux de papier laissent passer tous les bruits de la rue.'],
    club:['Moon After Dark','Minho','Barman','La piste est à toi. Le DJ règle son prochain set.'],
    kverse:['K-VERSE','Yeri','Disquaire','Les nouveautés sont arrivées ce matin. Les fans échangent leurs cartes le week-end.'],
    respawn:['RESPAWN','Hyun','Gérant du PC Bang','Les habitués se retrouvent ici pour jouer en équipe après les cours.'],
    // --- La Rue industrielle ---
    ink:['INK TIGER','Kangmin','Tatoueur','Le premier dessin est toujours gratuit. C’est le deuxième qui engage.'],
    akma:['AKMA BAR','Do-yun','Barman','Ici, on baisse la voix quand une ballade commence. C’est la seule règle.'],
    back:['BACKSTREET','Rina','Friperie et Y2K','Chaque blouson a déjà eu une vie. À toi de lui en donner une deuxième.'],
    ghost:['GHOST TRACK','Siwoo','Disquaire','Un disque rayé raconte deux histoires : la sienne, et celle de la personne qui l’a trop écouté.'],
    bam:['BAM SORI','Dasom','Barmaid','Ce soir, trois groupes. Le premier chante faux, mais il y croit.'],
    godong:['GODONG','Mme Heo','Antiquaire','Ne touche pas à l’horloge. Elle retarde depuis 1961, et c’est très bien comme ça.'],
    hostel:['HOSTEL','Sunwoo','Réceptionniste','Les clés sont au tableau, le café est chaud, et l’escalier grince à la troisième marche.'],
    uri:['URI SINDANG','Danbi','Éventails et porte-bonheur','Chaque nœud veut dire quelque chose. Celui que tu regardes souhaite un bon voyage.'],
    seven:['24 SEVEN','Minjae','Équipe de nuit','Les ramyeon sont à gauche, l’eau chaude aussi. Le silence, c’est après trois heures.'],
    pig:['PIG & SOJU','Gaeul','Serveuse','Installe-toi où tu peux. La viande arrive avant toi.'],
    'iii-house':['III HOUSE','Hajun','Barman et régisseur','Les balances commencent dans une heure. Profites-en, la piste est vide.']
  };
  // La porte de la chambre de Hana est dans le couloir de Sodam.
  const props={gosiwon:[{name:'Chambre 104',verbe:'Entrer',type:'porte'}],
    // La Rue industrielle : ce que Hana peut regarder. Chaque type est une cible de la salle (salle-*.js).
    ink:[{name:'Livre de dessins',type:'portfolio',verbe:'Regarder',description:'Des grues, des vagues, une pivoine à moitié ouverte. Sur la dernière page, il n’y a qu’un trait. Hana le trouve parfait comme ça.'},
      {name:'Le grand tigre',type:'tigre',verbe:'Regarder',description:'Il a les yeux dorés et l’air d’attendre. Plus on s’éloigne, plus il regarde.'},
      {name:'Vitrine des bijoux',type:'bijoux',verbe:'Regarder',description:'Des anneaux d’argent, des petites lunes, une étoile toute seule. Hana touche le lobe de son oreille.'}],
    akma:[{name:'Juke-box',type:'jukebox',verbe:'Écouter',description:'Un bras descend, un disque craque, puis une voix douce remplit le bar. Personne n’a rien choisi.'},
      {name:'Jeu de fléchettes',type:'cible',verbe:'Regarder',description:'Tous les trous sont autour de la cible. Presque aucun dedans.'}],
    back:[{name:'Cabine d’essayage',type:'cabine',verbe:'Regarder',description:'Un rideau de velours et un miroir un peu penché. Ici, tout le monde paraît plus grand de deux centimètres.'},
      {name:'Vieux téléviseur',type:'tele',verbe:'Regarder',description:'L’image saute, puis un clip des années deux mille revient. Hana connaît la chorégraphie. Comment la connaît-elle ?'}],
    ghost:[{name:'Poste d’écoute',type:'ecoute',verbe:'Écouter',description:'Hana met le casque. La rue disparaît. Il reste une guitare, et quelqu’un qui respire avant de chanter.'},
      {name:'Bacs de vinyles',type:'bacs',verbe:'Chercher',description:'Des centaines de pochettes, et la même poussière douce. Hana en sort une, juste pour la couleur.'}],
    bam:[{name:'La petite scène',type:'scene',verbe:'Regarder',description:'Le bois est rayé par des années de pieds et de micros. De près, elle est à peine plus haute qu’une marche.'},
      {name:'Programme',type:'programme',verbe:'Lire',description:'Vendredi, un groupe. Samedi, une guitare. Dimanche, c’est ouvert à tout le monde.'}],
    godong:[{name:'Le grand coffret de verre',type:'vitrine',verbe:'Regarder',description:'Un globe ancien et des cercles de laiton. Les pays ont changé de nom, mais la mer est toujours à sa place.'},
      {name:'Masque de bois',type:'masque',verbe:'Regarder',description:'Il rit de tout son visage. Si on penche la tête, il a l’air de réfléchir.'}],
    hostel:[{name:'Carte de Séoul',type:'carte',verbe:'Regarder',description:'Le fleuve coupe la ville en deux. Tout autour, des photos de gens qui sont repartis.'},
      {name:'Canapé du salon',type:'canape',verbe:'Regarder',description:'Le cuir garde la forme de ceux qui attendaient un bus, une amie, ou seulement le matin.'},
      {name:'L’escalier des dortoirs',type:'escalier',verbe:'Regarder',description:'« Dortoirs », dit le panneau. Seuls les voyageurs qui ont une clé montent.'}],
    uri:[{name:'Éventails peints',type:'eventails',verbe:'Regarder',description:'Trois éventails ouverts comme trois fenêtres. Aucun n’a deux fois la même fleur.'},
      {name:'Le tigre et la pie',type:'tigre',verbe:'Regarder',description:'Une peinture comme on en accrochait au Nouvel An. Le tigre louche un peu. La pie se moque de lui.'}],
    seven:[{name:'Réfrigérateurs',type:'frigos',verbe:'Regarder',description:'Lait à la banane, thé, café, triangles de riz. Leur ronron est le bruit le plus calme de la rue.'},
      {name:'Coin des ramyeon',type:'ramens',verbe:'Regarder',description:'On verse l’eau, on pose ses baguettes sur le couvercle, et on attend trois minutes. Les plus longues de la journée.'}],
    pig:[{name:'Table à grill',type:'grill',verbe:'Regarder',description:'Les braises respirent sous la grille. La hotte avale la fumée, mais pas l’odeur.'},
      {name:'Réfrigérateur à soju',type:'soju',verbe:'Regarder',description:'Des dizaines de bouteilles vertes, bien rangées. Dans la vitre, Hana voit surtout la rue derrière elle.'}],
    'iii-house':[{name:'La scène du DJ',type:'dj',verbe:'Regarder',description:'Trois barres de lumière, et un silence énorme. On dirait que la salle retient son souffle.'},
      {name:'Vestiaire',type:'vestiaire',verbe:'Regarder',description:'Huit casiers, dix cintres, trois manteaux. Quelqu’un est déjà là, ou n’est jamais reparti.'}]
  };
  function create(id,x,street,ko){
    const [name,person,role,line]=data[id];
    return {id,name,ko,street,world:x,room:{npc:{name:person,role,line},props:props[id]||[]}};
  }
  return {create};
})();
