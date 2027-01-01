(() => {
  'use strict';
  // La table de tous les bruitages, sans rien jouer : où chaque prise se trouve dans son fichier, son volume, et ce qu'on entend dans chaque lieu.
  // Un bruit n'existe que si sa source se voit ou se devine à l'écran. Le mixage est dans soundscape.js.
  // [début, durée] en secondes. Plusieurs prises d'un même son évitent la répétition.
  const sons={
    base:{
      'pas-bois':[[0.15,0.238],[0.438,0.223],[0.711,0.228],[0.989,0.243],[1.282,0.203],[1.535,0.243],[1.828,0.348],[2.226,0.218]],
      'pas-dalle':[[2.494,0.233],[2.7771,0.318],[3.1451,0.253],[3.448,0.273],[3.771,0.278],[4.099,0.243],[4.3921,0.198],[4.6401,0.243]],
      'pas-rue':[[4.9331,0.208],[5.1911,0.213],[5.4541,0.348],[5.8521,0.348],[6.2501,0.118],[6.4181,0.243],[6.7111,0.238],[6.9991,0.223]],
      'pas-pluie':[[7.2721,0.428],[7.7501,0.398],[8.1981,0.428],[8.6761,0.428],[9.1541,0.393],[9.5972,0.403],[10.0502,0.373],[10.4732,0.368]],
      'pas-cuir':[[10.8912,0.248],[11.1892,0.233],[11.4722,0.313],[11.8352,0.218],[12.1032,0.213],[12.3662,0.283],[12.6992,0.323],[13.0722,0.198]],
      'pas-gomme':[[13.3202,0.193],[13.5632,0.203],[13.8162,0.218],[14.0842,0.198],[14.3322,0.238],[14.6202,0.293],[14.9632,0.253]],tissu:[[15.2662,0.5],[15.8162,0.28],[16.1462,0.5],[16.6962,0.5]],
      clic:[[17.2462,0.138],[17.4342,0.138],[17.6222,0.138],[17.8102,0.138],[17.9983,0.138]],
      tape:[[18.1863,0.081],[18.3173,0.081],[18.4483,0.081],[18.5793,0.081],[18.7102,0.081],[18.8412,0.081],[18.9722,0.081],[19.1032,0.081]],'carnet-ouvre':[[19.2342,0.76]],
      'carnet-ferme':[[20.0442,0.9]],feuille:[[20.9942,0.68],[21.7242,0.64]],page:[[22.4142,0.56],[23.0242,0.47],[23.5442,0.52],[24.1142,0.56]],conseil:[[24.7242,1.1]],
      pieces:[[25.8742,0.6],[26.5242,0.65]],coeur:[[27.2242,2.2]],reussite:[[29.4742,2.7]],'reussite-petite':[[32.2242,1.7]],energie:[[33.9742,1.8],[35.8242,1.75]],sourd:[[37.6243,0.42]],
      snap:[[38.0943,0.215]],clap:[[38.3593,0.198],[38.6073,0.198],[38.8553,0.198],[39.1033,0.198],[39.3513,0.198]],'porte-clochette':[[39.5993,2.28],[41.9293,2.28]],
      'porte-ferme':[[44.2593,1.55],[45.8593,0.88]],'porte-bois-ouvre':[[46.7893,1.15],[47.9893,0.95]],'porte-bois-ferme':[[48.9893,0.96],[49.9993,0.85]],
      'porte-auto':[[50.8993,2.5],[53.4493,2.62]]
    },
    objets:{
      tasse:[[0.15,0.42],[0.62,0.24],[0.91,0.41]],bouquet:[[1.37,0.75],[2.17,0.62],[2.84,0.77],[3.66,0.78]],the:[[7.94,1.85]],shaker:[[9.84,1.75]],
      portable:[[11.64,1.02],[12.71,0.95],[13.71,1.14]],cintre:[[14.9,0.65],[15.6,1.2],[16.85,0.47]],caisse:[[17.37,2.26],[19.68,1.81]],panier:[[21.54,0.6],[22.19,0.65]],declic:[[22.89,0.29]],
      viseur:[[23.23,0.35]],trait:[[23.63,0.78],[24.46,0.76],[25.27,0.74],[26.06,0.64]],poudrier:[[26.75,0.39]],'pinceau-doux':[[27.19,0.31],[27.55,0.34],[27.94,0.24]],
      bouchee:[[28.23,0.75],[29.03,0.5]],gorgee:[[29.58,0.8],[30.43,0.43],[30.91,0.42]],cuillere:[[31.38,0.53],[31.96,0.36],[32.37,0.4],[32.82,0.53]],papier:[[33.4,1.9]],assise:[[35.35,1.3]],
      debout:[[36.7,1]],cafetiere:[[37.75,4.52]],crissement:[[42.32,0.36],[42.73,0.16],[42.94,0.26]],haltere:[[44.19,0.36],[44.6,0.3],[44.95,0.47]],
      moineau:[[45.47,0.22],[45.74,0.26],[46.05,0.22]],chat:[[46.32,0.83],[47.2,0.98],[48.23,0.67],[48.95,0.78]],chien:[[49.78,0.28]],'bus-arrive':[[50.11,4.95]],
      'bus-porte':[[55.11,1.4],[56.56,1.35]],'bus-part':[[57.96,5.9]],metro:[[63.91,6.95]],'parapluie-ouvre':[[70.91,0.75]]
    },
    large:{
      tonnerre:[[0.15,6.3],[6.5,5.85]],public:[[12.4,3.15],[15.6,3.1]],ovation:[[18.7501,7.95]],amis:[[26.7501,3.28]],nuit:[[30.0801,4.4]]
    }
  };
  // [durée de la boucle, volume qui met toutes les boucles à la même force].
  const boucles={
    aquarium:[12,0.733],'bus-ralenti':[8,0.684],cafe:[20,0.989],claviers:[14,0.759],clim:[12,1],festival:[16.60002,1],feu:[16,0.668],frigo:[12,0.668],guitare:[24,0.708],
    karaoke:[20,1.035],lounge:[20,1],mijote:[14,0.708],ordis:[12,0.646],parapluie:[14,0.733],pluie:[20,1],'quartier-jour':[24,0.902],'quartier-nuit':[24,0.902],resto:[20,1.012],
    ronron:[8,0.55],'roule-camion':[4.3,0.708],'roule-scooter':[8,0.7],'roule-velo':[8,0.708],'roule-voiture':[8,0.631],'rue-jour':[24,1.012],'rue-soir':[24,1.012],vent:[16,0.966],
    vitre:[14,0.684]
  };
  // Volume de chaque son, calculé pour rester à sa place : récompenses devant la musique, gestes et pas au même niveau, détails derrière.
  const mix={
    'pas-bois':0.844,'pas-dalle':0.805,'pas-rue':0.805,'pas-pluie':0.619,'pas-cuir':0.545,'pas-gomme':0.686,tissu:0.214,clic:0.313,tape:0.119,'carnet-ouvre':0.776,
    'carnet-ferme':0.955,feuille:0.195,page:0.925,conseil:0.668,pieces:0.776,coeur:1.38,reussite:1.496,'reussite-petite':1.175,energie:1.122,sourd:0.912,snap:0.776,clap:0.861,
    'porte-clochette':1.318,'porte-ferme':1.012,'porte-bois-ouvre':0.776,'porte-bois-ferme':0.716,'porte-auto':0.55,tasse:0.844,bouquet:0.514,the:0.805,
    shaker:0.545,portable:0.336,cintre:0.491,caisse:0.844,panier:0.64,declic:0.617,viseur:0.403,trait:0.692,poudrier:0.733,'pinceau-doux':0.452,bouchee:0.557,gorgee:0.633,
    cuillere:0.427,papier:0.508,assise:0.787,debout:0.532,cafetiere:0.532,crissement:0.372,haltere:0.508,moineau:0.252,chat:0.447,chien:0.417,'bus-arrive':0.944,
    'bus-porte':0.966,'bus-part':0.804,metro:0.214,'parapluie-ouvre':1.096,tonnerre:1.862,public:0.832,ovation:1.496,amis:1.216,nuit:1.365,laugh:0.237,giggle:3.548
  };
  // La musique baisse un instant quand une récompense sonne : [part gardée, durée].
  const creux={reussite:[.45,3],'reussite-petite':[.6,1.6],nuit:[.35,4],coeur:[.68,1.2],energie:[.72,1],conseil:[.75,1]};
  // Ces sons appartiennent à l'écran, pas au lieu : jamais d'écho.
  const ecran=['clic','tape','carnet-ouvre','carnet-ferme','feuille','conseil','pieces','coeur','reussite','reussite-petite','energie','sourd','snap','clap','public','ovation','amis','nuit'];

  // --- Les lieux -------------------------------------------------------------------
  // L'écho : [durée, aigus gardés, part]. Plus la pièce est grande et nue, plus il dure.
  const echos={
    rue:[.42,2300,.05],quartier:[.3,2000,.035],feutre:[.24,2400,.09],boutique:[.42,4200,.13],salle:[.58,3200,.13],
    studio:[.85,4300,.17],grande:[1.05,3800,.16],hall:[1.35,4600,.19]
  };
  // sol : ce que Hana a sous les pieds. porte : comment elle s'ouvre. lits : [boucle, force, place dans la pièce, portée], sans place si le bruit est partout.
  // metier : ce que le commerçant a dans les mains quand il travaille. service : ce qu'on entend quand il sert. rayon : ce que prend un client.
  const pieces={
    cafe:{sol:'bois',porte:'auto',echo:'salle',lits:[['cafe',.85]],metier:['tasse','the'],service:'tasse'},
    fashion:{sol:'bois',porte:'auto',echo:'boutique',lits:[['clim',0.48]],metier:['cintre'],service:'caisse',rayon:'cintre'},
    music:{sol:'dalle',porte:'auto',echo:'boutique',lits:[['clim',0.48]],metier:['pinceau-doux','poudrier'],service:'caisse'},
    restaurant:{sol:'bois',porte:'auto',echo:'salle',lits:[['resto',.8],['mijote',.75,.74,520]],metier:['cuillere','tasse'],service:'tasse'},
    market:{sol:'dalle',porte:'auto',echo:'grande',lits:[['frigo',.85,.6,620],['clim',0.56]],service:'caisse',rayon:'panier'},
    karaoke:{sol:'bois',porte:'auto',echo:'feutre',lits:[['karaoke',.6]]},
    arcade:{sol:'bois',porte:'auto',echo:'studio',lits:[['clim',0.4]]},
    photo:{sol:'bois',porte:'auto',echo:'boutique',lits:[['clim',0.4]],metier:['viseur'],service:'declic'},
    stationery:{sol:'bois',porte:'auto',echo:'feutre',lits:[['clim',0.32]],metier:['page'],service:'caisse',rayon:'page'},
    flowers:{sol:'dalle',porte:'auto',echo:'boutique',lits:[['frigo',.6,.22,460]],metier:['bouquet'],service:'caisse'},
    furniture:{sol:'bois',porte:'auto',echo:'feutre',lits:[['clim',0.29]],metier:['tissu']},
    apartments:{sol:'dalle',porte:'auto',echo:'hall',lits:[['frigo',.6,.72,430],['clim',0.4]]},
    realty:{sol:'bois',porte:'auto',echo:'boutique',lits:[['clim',0.48]],metier:['papier','page']},
    'local-market':{sol:'dalle',porte:'auto',echo:'boutique',lits:[['frigo',.85,.57,560],['clim',0.48]],service:'caisse',rayon:'panier'},
    gym:{sol:'gomme',porte:'auto',echo:'grande',lits:[['clim',0.8]],rayon:'haltere'},
    gosiwon:{sol:'bois',porte:'auto',echo:'salle',lits:[['frigo',.55,.727,430]],metier:['page']},
    chambre:{sol:'bois',porte:'bois',echo:'feutre',lits:[['clim',.2]]},
    pets:{sol:'bois',porte:'auto',echo:'boutique',lits:[['aquarium',.8,.66,460],['ronron',.55,.537,170]],metier:['chat'],service:'caisse'},
    'local-restaurant':{sol:'bois',porte:'auto',echo:'salle',lits:[['resto',.5],['mijote',.85,.76,520]],metier:['cuillere','tasse'],service:'tasse'},
    villa:{sol:'dalle',porte:'bois',echo:'salle',lits:[['feu',.9,.51,470]]},
    house:{sol:'bois',porte:'bois',echo:'feutre',lits:[],metier:['gorgee','tasse']},
    club:{sol:'dalle',porte:'auto',echo:'grande',lits:[['lounge',.85]],metier:['shaker'],service:'shaker'},
    kverse:{sol:'dalle',porte:'auto',echo:'boutique',lits:[['clim',0.48]],metier:['feuille'],service:'caisse',rayon:'feuille'},
    respawn:{sol:'dalle',porte:'auto',echo:'feutre',lits:[['ordis',.7],['claviers',.7]],metier:['clic']},
    // La Rue industrielle.
    ink:{sol:'dalle',porte:'auto',echo:'boutique',lits:[['clim',.4]],metier:['papier','page']},
    akma:{sol:'dalle',porte:'auto',echo:'salle',lits:[['lounge',.5],['cafe',.3]],metier:['shaker'],service:'shaker'},
    back:{sol:'dalle',porte:'auto',echo:'boutique',lits:[['clim',.45]],metier:['cintre'],service:'caisse',rayon:'cintre'},
    ghost:{sol:'dalle',porte:'auto',echo:'feutre',lits:[['clim',.3]],metier:['feuille'],service:'caisse',rayon:'feuille'},
    bam:{sol:'bois',porte:'auto',echo:'grande',lits:[['cafe',.45]],metier:['shaker'],service:'shaker'},
    godong:{sol:'bois',porte:'auto',echo:'feutre',lits:[['clim',.18]],metier:['tissu'],service:'caisse'},
    hostel:{sol:'dalle',porte:'auto',echo:'hall',lits:[['frigo',.5,.08,460],['clim',.3]],metier:['page']},
    uri:{sol:'bois',porte:'auto',echo:'feutre',lits:[],metier:['papier']},
    seven:{sol:'dalle',porte:'auto',echo:'boutique',lits:[['frigo',.85,.3,560],['clim',.45]],service:'caisse',rayon:'panier'},
    pig:{sol:'dalle',porte:'auto',echo:'salle',lits:[['resto',.85],['mijote',.6,.55,620]],metier:['tasse'],service:'tasse'},
    'iii-house':{sol:'dalle',porte:'auto',echo:'grande',lits:[['lounge',.6]],metier:['clic']}
  };
  // Une petite voix par personnage dans les conversations : toujours la même hauteur pour le même prénom.
  const graves=['Dae','Jin','Taeho','M. Baek','Minho','Sol','Jun','Eun','Hyun','Jiho','Minseo','Kangmin','Do-yun','Siwoo','Sunwoo','Minjae','Hajun'];
  function timbre(nom){
    if(!nom)return 1;
    let n=7;for(const c of nom)n=(n*31+c.codePointAt(0))%997;
    return (graves.includes(nom)?.68:1.02)+n%12*.024;
  }
  window.KoreaBanque={sons,boucles,mix,creux,ecran,echos,pieces,timbre};
})();
