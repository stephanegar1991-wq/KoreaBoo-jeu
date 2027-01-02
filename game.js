(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.querySelector('.stage');
  const sheet = document.getElementById('sheet');
  const images = ['hongdae-street.webp', 'hongdae-street-east.webp', 'hongdae-street-west.webp'].map(file => {
    const image = new Image();
    image.fallback = `assets/${file}`;
    return image;
  });

  let cafeSequence=null;
  const rooms = {
    cafe: {
      wall: '#473047', accent: '#ffc27d', floor: '#6f485b', npc: { name: 'Yuna', role: 'Barista', x: .835, line: 'La rue veut organiser une soirée de quartier. Si chacun apporte une petite idée, Hongdae brillera à nouveau.' },
      props: [
        { name: 'Comptoir du café', type: 'counter', x: .67, y: .57, w: .23, h: .19, solid: true, questId: 'cafe', description: 'Yuna te sert une boisson et te parle de la fête de Hongdae.', action: 'Commander et discuter', result: 'Tu as rencontré Yuna et lancé les préparatifs du festival.' },
        { name: 'Table sous la fresque', type: 'table', verbe:'S’asseoir', x: .24, y: .67, w: .15, h: .09, solid: true, description: 'Une petite table sous des cerisiers peints sur le mur.' },
        {name:'Passage du personnel',type:'bar-passage',verbe:'Entrer au bar',description:'Le portillon mène derrière le comptoir.'},
        {name:'Coin salon',type:'lounge',verbe:'S’asseoir',description:'Deux fauteuils de velours se font face, près du grand bouquet de cerisier. Ils sont libres.'},
        {name:'Tablette de la vitrine',type:'window-seat',verbe:'S’asseoir',description:'Une tablette le long de la vitrine. D’ici, on voit toute la grande rue.'},
        {name:'Poste barista',type:'practice',verbe:'Faire un café',description:'Le poste de préparation des boissons.'}
      ]
    },
    fashion: {
      wall: '#43283f', accent: '#ff91c0', floor: '#603b58', npc: { name: 'Minji', role: 'Conseillère mode', x: .74, line: 'Seo-jin m’a parlé de toi. J’ai préparé trois costumes pour le festival.' },
      props: [
        { name: 'Costumes du festival', type: 'rack', verbe:'Essayer', questId: 'fashion', description: 'Essaie les trois costumes de scène.', action: 'Essayer les costumes', result: 'Tu as choisi une tenue pour le festival.' },
        { name: 'Miroir', type: 'mirror', verbe:'Se regarder', description: 'Vérifie ton style sous les lumières de la boutique.', action: 'Personnaliser mon personnage', customize: true },
        { name: 'Cabine d’essayage', type: 'cabine', verbe:'Entrer', description: 'Un rideau de velours rose et un crochet doré. Hana y essaie ses costumes de scène.' },
        { name: 'Caisse', type: 'counter', description: 'Le comptoir de la boutique.' }
      ]
    },
    music: {
      wall: '#302b57', accent: '#c4a0ff', floor: '#46416b', npc: { name: 'Jun', role: 'Conseiller beauté', x: .77, line: 'On essaie ta coiffure et ton maquillage avant la photo de groupe ?' },
      props: [
        { name: 'Coiffeuse', type: 'coiffeuse', verbe:'Essayer', questId: 'music', description: 'Avec Jun, essaie la coiffure et le maquillage de scène sous les lumières du miroir.', action: 'Faire les essais avec Jun', result: 'Tes essayages sont terminés. Direction Seoul Memories !' },
        { name: 'Mur des parfums', type: 'parfums', verbe:'Sentir', description: 'Fleur de cerisier, thé blanc, figue… Hana en sent un, puis un autre. Le premier lui rappelle le parc, un matin d’avril.' },
        { name: 'Caisse', type: 'counter', description: 'Le comptoir de la boutique.' }
      ]
    },
    restaurant: {
      wall: '#51323c', accent: '#ffad70', floor: '#73464d', npc: { name: 'Dae', role: 'Cuisinier', x: .77, line: 'Les bénévoles vont avoir besoin d’énergie. Je peux préparer un plat à partager.' },
      props: [
        { name: 'Comptoir du restaurant', type: 'counter', verbe:'Cuisiner', questId: 'restaurant', description: 'Organise le repas des bénévoles avec le chef Dae.', action: 'Préparer le repas du festival', result: 'Le restaurant préparera un grand plat à partager.' }
      ]
    },
    market: {
      wall: '#263f4c', accent: '#9ae1d0', floor: '#385764', npc: { name: 'Ara', role: 'Gérante', x: .78, line: 'Pour installer les stands, il faudra du ruban, des piles et quelques boissons pour l’équipe.' },
      props: [
        { name: 'Rayon des fournitures', type: 'shelves', verbe:'Choisir', questId: 'market', description: 'Rassemble le petit matériel nécessaire aux stands.', action: 'Préparer le sac de fournitures', result: 'Tu as réuni du ruban, des piles et des boissons.' }
      ]
    },
    karaoke: {
      wall: '#472750', accent: '#ff8fab', floor: '#62366a', npc: { name: 'Sol', role: 'Hôte du noraebang', x: .74, line: 'Bienvenue au Moon Karaoke ! Profite de la soirée avec tes amies.' },
      props: [
        { name: 'Micro de karaoké', type: 'karaoke', verbe:'Chanter', questId: 'karaoke', description: 'Retrouve tes amies la veille du festival.', action: 'Rejoindre le groupe', result: 'Une belle soirée entre amies.' }
      ]
    },
    arcade: {
      wall: '#283753', accent: '#ffd27d', floor: '#394a70', npc: { name: 'Seo-jin', role: 'Directrice du studio', x: .19, line: 'Viens rencontrer la troupe !' },
      props: [
        { name: 'Miroir de répétition', type: 'mirror', questId: 'arcade', description: 'Répète la chorégraphie avec Seo-jin.', action: 'Répéter la danse', result: 'La chorégraphie d’ouverture est prête.' }
      ]
    },
    photo: {
      wall: '#57304e', accent: '#ff9fc9', floor: '#754563', npc: { name: 'Bomi', role: 'Photographe', x: .76, line: 'Une fête, c’est aussi les souvenirs qu’on en garde. On fera une photo de toute l’équipe.' },
      props: [
        { name: 'Photo booth', type: 'photobooth', verbe:'Entrer', questId: 'photo', description: 'Retrouve les danseuses en costume pour la photo de groupe du festival.', action: 'Créer la photo souvenir', result: 'La photo de l’équipe est prête pour l’affiche.' }
      ]
    },
    stationery: {
      wall: '#34425b', accent: '#a9d8ff', floor: '#4a5b74', npc: { name: 'Eun', role: 'Libraire', x: .77, line: 'Une invitation écrite à la main donnera envie aux voisins de venir.' },
      props: [
        { name: 'Table de papeterie', type: 'desk', verbe:'Préparer', questId: 'stationery', description: 'Prépare la bannière de la scène.', action: 'Prendre le pinceau', result: 'La bannière du festival est prête.' }
      ]
    },
    flowers: {
      wall: '#35434b', accent: '#c8e9b5', floor: '#4d655b', npc: { name: 'Mira', role: 'Fleuriste', x: .76, line: 'Quelques fleurs et branches de cerisier transformeront la scène du Playground.' },
      props: [
        { name: 'Étal de bouquets', type: 'flowers', verbe:'Choisir', questId: 'flowers', description: 'Choisis les fleurs qui décoreront la scène du festival.', action: 'Préparer les décorations', result: 'Les fleurs de Mira décoreront la scène et les stands.' }
      ]
    }
  };

  const shops = [
    { id: 'cafe', name: 'Coffee Shop', short: 'Café', icon: '☕', segment: 0, x: .135, purpose: 'Rencontrer Yuna et lancer les préparatifs de la fête.', description: 'Un café chaleureux de Hongdae, lieu de rencontre des habitants.' },
    { id: 'fashion', name: 'Boutique de vêtements', short: 'Mode', icon: '✦', segment: 0, x: .348, purpose: 'Choisir et réserver un costume de scène avec Minji.', description: 'Une boutique indépendante avec des looks de Séoul et des accessoires.' },
    { id: 'music', name: 'Boutique de musique', short: 'Beauté', icon: '✧', segment: 0, x: .554, purpose: 'Essayer la coiffure et le maquillage du spectacle.', description: 'Une boutique de cosmétiques aux tons champagne.' },
    { id: 'restaurant', name: 'Restaurant', short: 'Restaurant', icon: '🍲', segment: 0, x: .923, purpose: 'Préparer le repas des bénévoles.', description: 'Un restaurant convivial où partager un plat chaud.' },
    { id: 'market', name: 'Supérette coréenne', short: 'Supérette', icon: '▣', segment: 1, x: .140, purpose: 'Rassembler les fournitures et boissons des stands.', description: 'Une supérette ouverte tard, remplie de snacks et de petits repas.' },
    { id: 'karaoke', name: 'Noraebang', short: 'Karaoké', icon: '♫', segment: 1, x: .339, purpose: 'Retrouver Yuna et les danseuses pour une soirée ensemble.', description: 'Des salles privées de karaoké aux micros lumineux.' },
    { id: 'arcade', name: 'Salle d’arcade', short: 'Danse', icon: '★', segment: 1, x: .686, purpose: 'Répéter la chorégraphie qui ouvrira le festival.', description: 'Un studio de danse éclairé par des néons bleus.' },
    { id: 'photo', name: 'Studio photo booth', short: 'Photo booth', icon: '▣', segment: 1, x: .897, purpose: 'Créer une photo souvenir pour l’affiche de la fête.', description: 'Un studio photo pour fabriquer des bandes de photos décorées.' },
    { id: 'stationery', name: 'Librairie-papeterie', short: 'Papeterie', icon: '✎', segment: 2, x: .204, purpose: 'Préparer les invitations et les affiches.', description: 'Carnets, cartes postales et matériel de dessin.' },
    { id: 'flowers', name: 'Fleuriste', short: 'Fleuriste', icon: '❀', segment: 2, x: .846, purpose: 'Décorer la scène et les stands avec des fleurs.', description: 'Une boutique de fleurs avec bouquets et branches de cerisier.' }
  ];

  // Chaque devanture ouvre son intérieur et ses objets d'histoire dédiés.
  for (const shop of shops) {
    shop.room = rooms[shop.id];
    shop.name = window.KoreaSigns.byId[shop.id].name;
  }

  const quests = shops.map(shop => ({ id: shop.id, title: shop.purpose }));
  const palette = {
    skin: ['#f1c7a7', '#e8b38f', '#c98768', '#87553f'],
    hair: ['#24202a', '#5a382b', '#d3a64a', '#9b6bd3', '#e36a8a'],
    outfit: ['#bb7caf', '#82b8b2', '#e68176', '#6886bb', '#e0b858']
  };
  const avatarDefaults = { name:'Hana Moon', look:4, skin:0, hair:0, dye:0, outfit:0, style:0, umbrella:0, edition:'hana' };
  const savedAvatar=loadJson('koreaboo-avatar',{});
  // Start the new lead in her original colours, retaining the old creation
  // as a separate slot and keeping quest and umbrella preferences intact.
  if(savedAvatar.name && !savedAvatar.edition)saveJson('koreaboo-avatar-before-hana',savedAvatar);
  function readAvatar(data) {
    const profile={...avatarDefaults};
    if(typeof data.name==='string' && data.name.trim())profile.name=data.name.trim().slice(0,14);
    for(const [key,max] of Object.entries({look:4,skin:3,hair:4,dye:5,style:3,outfit:4,umbrella:3})){
      const value=data[key];
      if(Number.isInteger(value)&&value>=(key==='umbrella'?-1:0)&&value<=max)profile[key]=value;
    }
    if(data.look==null&&!data.edition)profile.look=(profile.style+profile.outfit)%4;
    return profile;
  }
  const avatar=readAvatar(savedAvatar.edition?savedAvatar:{edition:'hana',umbrella:savedAvatar.umbrella});
  const portraitIndex=()=>Number.isInteger(avatar.look)&&avatar.look>=0&&avatar.look<=4?avatar.look:4;
  const story = loadJson('koreaboo-hongdae-story', { completed: [] });
  if (!Array.isArray(story.completed)) story.completed = [];
  story.completed = [...new Set(story.completed.filter(id => shops.some(shop => shop.id === id)))];
  const cafeOrderKey = 'koreaboo-hana-sakura-breakfast';
  const cafeMenu = [
    {id:'gilgeori',name:'Gilgeori Toast',ko:'길거리 토스트',description:'Sandwich grillé aux œufs et légumes · Americano',position:'0%'},
    {id:'injeolmi',name:'Injeolmi Toast',ko:'인절미 토스트',description:'Toast au gâteau de riz et à la poudre de soja · Café latte',position:'50%'},
    {id:'danpatppang',name:'Danpatppang',ko:'단팥빵',description:'Brioche aux haricots rouges sucrés · Thé',position:'100%'}
  ];
  const cafeLines = [
    ['Yuna','Voilà ta commande ! Au fait, tu te souviens que tu m’avais parlé des danses traditionnelles que ta mère t’avait apprises ?','sourire'],
    ['Hana','Oui… Pourquoi ?','neutre'],
    ['Yuna','Une habituée du café prépare un spectacle pour le festival des chamans. Une des danseuses ne pourra finalement pas participer. J’ai tout de suite pensé à toi.','sourire'],
    ['Hana','Moi ? Ça fait des années que je n’ai pas dansé devant quelqu’un.','inquiete'],
    ['Yuna','Tu pourrais au moins assister à une répétition au Dream Dance Studio. Ça ne t’engage à rien.','pensive'],
    ['Hana','Ma mère adorait ces fêtes traditionnelles… Ça me ferait plaisir de retrouver cette ambiance. D’accord, je vais passer les voir.','emue'],
    ['Yuna','Super ! Et si tu as envie de donner un coup de main, le Seoul Market et le Kimchi House cherchent aussi des bénévoles pour les préparatifs.','rire'],
    ['Hana','Je vais aller me renseigner. Ça me fera du bien de m’investir un peu dans la vie du quartier.','sourire']
  ];
  const savedCafe = loadJson(cafeOrderKey, {order:null,stage:'order',line:0});
  let cafeTutorial = {
    order:cafeMenu.some(meal=>meal.id===savedCafe.order)?savedCafe.order:null,
    stage:['order','table','dialogue'].includes(savedCafe.stage)?savedCafe.stage:'order',
    line:Number.isInteger(savedCafe.line)?Math.min(cafeLines.length-1,Math.max(0,savedCafe.line)):0
  };
  if(!cafeTutorial.order)cafeTutorial={order:null,stage:'order',line:0};
  const cafePending = () => !story.completed.includes('cafe');
  function cafeObjective() {
    if(scene!=='interior'||currentShop?.id!=='cafe'){
      if(cafeTutorial.stage!=='order')return 'Retourner au Sakura Café.';
      // Le premier matin, elle dit l'étape suivante : la porte, la rue, puis le bus ou la marche.
      const ici=scene==='interior'?currentShop?.id:scene;
      return {chambre:'Sortir et retrouver Yuna au Sakura Café.',gosiwon:'Rejoindre la rue, puis le Sakura Café.',residential:'Aller à Hongdae, en bus 01 ou à pied.'}[ici]||'Retrouver Yuna au Sakura Café.';
    }
    if(cafeTutorial.stage==='order')return 'Commander son petit-déjeuner auprès de Yuna.';
    return cafeTutorial.stage==='table'?'S’installer à la table sous la fresque.':'Reprendre la conversation à la table.';
  }
  function saveCafeTutorial(){saveJson(cafeOrderKey,cafeTutorial);refreshTrackedQuest();}


  const player = { x: 469, y: 0, vx: 0, vy: 0, w: 40, h: 90, onGround: true, dir: 1, walk: 0, idle: 0, anim: 'idle' };
  const keys = { left: false, right: false, up: false, down: false, jump: false, run: false };
  // La trottinette de Hana : à pied, ou en train de rouler. Voir trottinette.js.
  const T=window.KoreaTrottinette,trott=T.creer();
  const REF_WIDTH = 1920, REF_HEIGHT = 1080;
  let viewW = REF_WIDTH, viewH = REF_HEIGHT, dpr = 1, camera = 0, segmentW = REF_HEIGHT * 3, worldW = REF_HEIGHT * 9;
  let ground = 454, lastFrame = 0, toastTimer;
  let scene = 'street', currentShop = null, returnStreetX = 100, transition = null;

  const $ = selector => document.querySelector(selector);
  const welcome=$('#welcome'),params=new URLSearchParams(location.search);
  const routeProgressNode = $('#routeProgress');
  const nearbyNode = $('#nearby');
  const floatButton = $('#interactFloat');
  const {scenes:streets,routes}=window.HongdaeStreets;
  const streetLink=$('#streetLink'),streetWord=streetLink.querySelector('.door-word');
  // La scène du festival, en haut du grand escalier.
  const festivalStage={from:'place',stage:true,x:KoreaPlayground.monde(KoreaFete.MILIEU),radius:260};
  // Le jardin de la rue résidentielle, où vit le chat tigré.
  const garden={from:'residential',cat:true,x:streets.residential.places.find(p=>p.id==='garden').x,radius:200};
  function crossingHere(){
    if(!player.onGround||transition||HongdaeBus.busy)return null;
    const x=player.x+player.w/2;
    if(scene===festivalStage.from&&chapitre.ici()&&Math.abs(x-festivalStage.x)<=festivalStage.radius)return {...festivalStage,label:chapitre.etiquette()};
    if(scene==='residential'&&Math.abs(x-garden.x)<=garden.radius){const label=chapitre.chat();if(label)return {...garden,label};}
    return routes.find(r=>r.from===scene&&Math.abs(x-r.x)<=r.radius);
  }
  // Au bout d'une rue qui mène ailleurs, Hana continue toute seule : il suffit de marcher vers la flèche.
  // Les passages au milieu d'une rue (la traversée, le grand escalier) gardent leur bouton, sinon elle partirait en passant devant.
  const BOUT=24;
  function boutDeRue(sens){
    if(!sens||!player.onGround||transition||HongdaeBus.busy)return null;
    const debut=streets[scene]?.walkStart??0,fin=activeWorldWidth()-player.w;
    return (sens<0?player.x<=debut+BOUT:player.x>=fin-BOUT)?routes.find(r=>r.from===scene&&r.bout===sens):null;
  }
  // Le premier passage à prendre pour aller d'un lieu à un autre, même s'il y en a plusieurs à traverser.
  function cheminVers(de,vers){
    const vus=new Set([de]);let file=routes.filter(r=>r.from===de).map(r=>[r,r.to]);
    while(file.length){
      const [premier,ici]=file.shift();if(ici===vers)return premier;if(vus.has(ici))continue;vus.add(ici);
      file=[...file,...routes.filter(r=>r.from===ici).map(r=>[premier,r.to])];
    }
  }
  function showCrossing(route,zoom){
    streetLink.disabled=!route;streetLink.style.opacity='';
    streetLink.hidden=!route;

    if(!route)return;
    const label=route.shortLabel||route.label;
    if(streetWord.textContent!==label){
      const parts=label.split(' — ');
      if(parts.length===2){
        const verb=document.createElement('span');
        verb.className='verb';verb.textContent=parts[0];
        streetWord.replaceChildren(verb,' — '+parts[1]);
      }else streetWord.textContent=label;
    }
    streetLink.setAttribute('aria-label',route.label);
    // Quand un panneau du décor porte déjà le nom du lieu, c'est lui que l'on touche.
    streetLink.toggleAttribute('data-return',!!route.marker);
    const marker=route.marker;
    const px=zoom*stageWidth/viewW,py=zoom*stageHeight/viewH;
    if(marker){
      const w=Math.max(68,marker.width*px+6);
      streetLink.style.width=w+'px';
      streetLink.style.height=Math.max(44,marker.height*py+6)+'px';
      streetLink.style.left=clamp((marker.x-camera)*px,w/2,stageWidth-w/2)+'px';
      streetLink.style.top=(ground+marker.dy-streetTop)*py+'px';
    }else{
      streetLink.style.width=streetLink.style.height=streetLink.style.top='';
      const margin=Math.min(175,stageWidth/2);
      streetLink.style.left=clamp((route.x-camera)*px,margin,stageWidth-margin)+'px';
    }
  }
  streetLink.onclick=interact;

  // Geometry measured at the jambs of each painted facade, in world units.
  // Width, lintel, threshold.
  // Les portes de la grande rue sont celles de street-glass.js, relevées sur les façades.
  const linteau=shop=>entrances[shop.id]&&(shop.street||'street')==='street'?entrances[shop.id][1]:635;
  const entrances=Object.fromEntries(Object.entries(StreetGlass.portes).map(([id,p])=>[id,[p.w,p.y,p.y+p.h]]));
  const streetLayout=window.KoreaStreetLife.roadLayout;
  const touchScreen=matchMedia('(pointer:coarse), (hover:none)');
  let streetSpan=streetLayout.span, streetTop=-streetLayout.sky, walkLine=.77;
  const hints=$('#doorHints'),doorButtons=new Map();
  // Toutes les pièces sont en volume et donnent leurs propres mesures : player.x y est une vraie place, 290 points par mètre, et le jeu la projette à l'écran.
  const enVolume=(shop=currentShop)=>shop?KoreaPieces[shop.id]:undefined;
  const largeurPiece=(shop=currentShop)=>enVolume(shop).large,exitX=()=>enVolume().sortie;
  // Ce que l'écran montre d'une pièce : sa largeur, et le haut coupé quand la chambre est un peu plus étroite que l'écran.
  let vuePiece=REF_WIDTH,hautPiece=0;
  let stageWidth=0,stageHeight=0;
  let returnScene='street';
  const venues=[...shops];
  for(const place of streets.residential.places){
    if(place.id==='garden')continue;
    const existing=shops.find(s=>s.id===place.id&&s.segment===2);
    if(existing)Object.assign(existing,{street:'residential',world:place.x});
    else {
      const room=Venues.create(place.id,place.x,'residential',place.ko);
      if(['market','restaurant'].includes(room.id))room.id='local-'+room.id;
      venues.push(room);
    }
  }
  venues.push(Venues.create('club',10316,'street','문 애프터 다크'),
    Venues.create('respawn',6480+.203*3240,'street','리스폰 PC방'),
    Venues.create('kverse',6480+.8462*3240,'street','케이벌스'));
  // Les salles de la Rue industrielle.
  for(const place of streets.industrielle.places)if(KoreaPieces[place.id])venues.push(Venues.create(place.id,place.x,'industrielle',place.ko));
  // Les deux maisons du bout de la rue résidentielle : on n'y entre pas, on sonne (palier.js).
  const palier=window.KoreaPalier;
  for(const v of venues)v.sonne=palier.connait(v.id);
  for(const shop of [...venues,null]){
    const button=$('#doorTemplate').content.firstElementChild.cloneNode(true);
    button.hidden=true;button.disabled=true;
    button.dataset.door=shop?.id||'exit';
    button.setAttribute('aria-label',shop?(shop.sonne?'Sonner · ':'Entrer · ')+shop.name:'Sortir');
    if(shop?.sonne){button.querySelector('.door-word').textContent='Sonner';button.querySelector('.door-picture').innerHTML='<path d="M16 5a8 8 0 0 1 8 8v5l3 5H5l3-5v-5a8 8 0 0 1 8-8Z" fill="#b575e6" stroke="#f8e9ff" stroke-width="1.8" stroke-linejoin="round"/><path d="M12.500 25.500a3.600 3.600 0 0 0 7 0M16 5V2.500" fill="none" stroke="#fff5c3" stroke-width="2.200" stroke-linecap="round"/>';}
    if(!shop){
      button.classList.add('exit');
      button.querySelector('.door-word').textContent='Sortir';
    }
    button.onclick=()=>{
      if(menu.open||transition||sheet.classList.contains('open'))return;
      if(!shop)choisit(roomTargets()[0]);else if(scene!=='interior'&&nearestStreetShop()===shop)interact();
    };
    hints.appendChild(button);doorButtons.set(shop,button);
  }
  // La même étiquette que les portes, avec une trottinette : louer, reprendre ou descendre.
  const etiquette=$('#doorTemplate').content.firstElementChild.cloneNode(true);
  etiquette.hidden=true;etiquette.classList.add('trottinette');etiquette.dataset.door='trottinette';etiquette.onclick=()=>{if(!menu.open&&!transition&&!sheet.classList.contains('open'))interact();};
  etiquette.querySelector('.door-picture').innerHTML='<path d="M9 7h6l5 17M8 24h12" fill="none" stroke="#fff5ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="25" r="3.4" fill="none" stroke="#fff5ff" stroke-width="2.4"/><circle cx="23" cy="25" r="3.4" fill="none" stroke="#fff5ff" stroke-width="2.4"/>';
  hints.appendChild(etiquette);
  // Panneaux affichés au-dessus des portes : les bulles des passants montent au-dessus d'eux.
  const panneaux=[];
  function positionDoors(street,target,zoom,touch){
    const t=reducedMotion.matches?0:lastFrame/1000;
    panneaux.length=0;
    for(const [shop,button] of doorButtons){
      const x=((shop?shopWorldX(shop):street?-1e5:exitX())-camera)*zoom/viewW*stageWidth;
      const active=shop?target===shop:!street&&!cafeSequence&&[target,survol,vers].some(t=>t?.type==='exit');
      if(!shop)button.classList.toggle('loin',target?.type!=='exit');
      const hidden=touch||!active||!!transition||HongdaeBus.busy||(shop&&(shop.street||'street')!==scene)||street!==!!shop||x<0||x>stageWidth;
      if(button.hidden!==hidden)button.hidden=hidden;
      if(hidden)continue;
      if(button.disabled===!!active)button.disabled=!active;
      if(shop){const mot=button.querySelector('.door-word'),dit=motDePorte(shop);if(mot.textContent!==dit){mot.textContent=dit;button.setAttribute('aria-label',dit+' · '+shop.name);}}
      const y=shop?(linteau(shop)+34-streetTop)*stageHeight/streetSpan:stageHeight*.286;
      const bob=reducedMotion.matches?0:Math.sin(t*2.35+(shop?(shop.x||0):0)*4)*(active?1.25:1.9);
      const margin=active?Math.min(78,stageWidth/2):18;
      const cx=active?clamp(x,margin,stageWidth-margin):x;
      let cy=Math.min(y,stageHeight*(shop ? (ground-viewH*window.KoreaStreetLife.adultHeight-streetTop)/streetSpan : .33)-(active?26:21));
      // Dans une pièce, « Sortir » reste sous le nom du lieu et la mission.
      if(!shop)for(const r of coinsHud())if(r.y<stageHeight*.4&&Math.abs(cx-r.x)<r.w/2+80)cy=Math.max(cy,r.y+r.h/2+34);
      button.style.transform='translate3d('+cx.toFixed(2)+'px,'+(cy+bob).toFixed(2)+'px,0) translate(-50%,-50%)';
      panneaux.push({x:cx,y:cy,w:156,h:50});
    }
  }
  function placeEtiquette(c,zoom,touch){
    const cache=!c||c.muet||touch||!!transition||HongdaeBus.busy;if(etiquette.hidden!==cache)etiquette.hidden=cache;if(cache)return;
    if(etiquette.disabled)etiquette.disabled=false;
    const mot=etiquette.querySelector('.door-word');if(mot.textContent!==c.label){mot.textContent=c.label;etiquette.setAttribute('aria-label',c.label);}
    const x=(c.x-camera)*zoom/viewW*stageWidth,large=etiquette.offsetWidth||156,marge=Math.min(large/2+8,stageWidth/2);
    // Sous la pluie, l'étiquette monte au-dessus du parapluie de Hana.
    const ouvert=avatar.umbrella<0?0:HongdaeBus.cover*trott.parapluie*smooth(clamp(HongdaeWeather.evening(lastFrame/1000).umbrellaWet/.2,0,1));
    const y=stageHeight*(ground-viewH*window.KoreaStreetLife.adultHeight*((c.haut||1)+.31*ouvert)-streetTop)/streetSpan-26,cx=clamp(x,marge,stageWidth-marge);
    etiquette.style.transform='translate3d('+cx.toFixed(2)+'px,'+(y+(reducedMotion.matches?0:Math.sin(lastFrame/1000*2.35)*1.25)).toFixed(2)+'px,0) translate(-50%,-50%)';
    panneaux.push({x:cx,y,w:large,h:50});
  }
  // --- Dans les pièces : les mêmes étiquettes que les portes, sur les gens et sur les objets ---
  // On clique sur l'étiquette, sur la personne ou sur l'objet. De loin, Hana s'en approche d'abord. La touche E reste pour le plus proche.
  const DESSINS={
    parle:'<path d="M6 6h20q4 0 4 4v9q0 4-4 4H15l-7 5v-5H6q-4 0-4-4v-9q0-4 4-4Z" fill="#291040" stroke="#f1cdff" stroke-width="1.8" stroke-linejoin="round"/><g fill="#fff5c3"><circle cx="9.5" cy="14.5" r="2"/><circle cx="16" cy="14.5" r="2"/><circle cx="22.5" cy="14.5" r="2"/></g>',
    objet:'<path d="M16 2q1.7 12.3 14 14-12.3 1.7-14 14-1.7-12.3-14-14 12.3-1.7 14-14Z" fill="#b575e6" stroke="#f8e9ff" stroke-width="1.6" stroke-linejoin="round"/>',
    attend:'<circle cx="16" cy="16" r="13.5" fill="#291040" stroke="#ffd98a" stroke-width="2.4"/><path d="M16 8v9.5" fill="none" stroke="#ffe0a2" stroke-width="4.2" stroke-linecap="round"/><circle cx="16" cy="23.5" r="2.4" fill="#ffe0a2"/>',
    leve:'<path d="M16 27V6m-9 9 9-9 9 9" fill="none" stroke="#fff5ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    suite:'<path d="M9 5 26 16 9 27Z" fill="#b575e6" stroke="#f8e9ff" stroke-width="1.8" stroke-linejoin="round"/>'
  };
  const prises=new Map();
  // reperes : où est le signe de chacun dans la pièce. souris : où elle pointe. survol : ce qu'elle montre. vers : où Hana se rend d'elle-même.
  let reperes=[],souris=null,survol=null,vers=null,versBloque=0;
  const cleDe=t=>t?t.type+'-'+(t.npc||t.prop||{name:''}).name:'';
  const meme=(a,b)=>!!a&&!!b&&cleDe(a)===cleDe(b);
  // Au Sakura Café, chez Minji et chez Jun, s'adresser au comptoir, c'est parler à la personne. Ils sont côte à côte : une seule étiquette pour les deux.
  const auComptoir=t=>t?.prop?.type==='counter'&&['cafe','fashion','music'].includes(currentShop?.id);
  function pourEtiquette(t){return auComptoir(t)?roomTargets().find(q=>q.type==='npc')||t:t;}
  // Le mot de l'étiquette et du bouton tactile.
  function libelle(t){
    const type=t.prop?.type,commande=currentShop.id==='cafe'&&cafePending();
    if(t.type==='exit')return 'Sortir';
    if(type==='bar-passage'){
      return enBar()?'Sortir du bar':KoreaCafe.hasAccess()?'Entrer au bar':'Accès';
    }
    if(commande&&type==='table'&&cafeTutorial.order)return 'S’installer';
    if(commande&&(t.type==='npc'||type==='counter')&&cafeTutorial.stage!=='dialogue')return 'Commander';
    return t.type==='npc'||auComptoir(t)?'Parler':t.prop.verbe||'Regarder';
  }
  // Derrière le comptoir du café, on n'atteint que la machine, Yuna et la sortie du bar.
  function atteint(t){
    return enVolume().atteint(t,player.x+player.w/2,player.y+player.h);
  }
  // Qui ou quoi se trouve sous ce point de la pièce : une personne d'abord, puis un signe, puis un objet, puis la porte.
  function sousLePoint(x,y){
    const cibles=roomTargets().filter(atteint),gens=KoreaInterieurs.presents,V=enVolume(),dedans=t=>{const z=V.zone(t,camera+vuePiece/2);return z&&x>z[0]&&x<z[1]&&y>z[2]&&y<z[3];};
    // Un objet posé devant quelqu'un (un livre sur son comptoir) le cache à cet endroit : c'est lui que l'on touche.
    const pose=cibles.find(t=>t.type==='prop'&&V.CIBLES?.[t.prop.type]?.zone?.[4]<V.staff?.z&&dedans(t));if(pose)return pose;
    for(const t of cibles)if(t.type==='npc'){
      const p=gens.get(currentShop.id==='arcade'?t.npc.name:'commercant');
      if(p&&Math.abs(x-p.x)<Math.max(44,p.hauteur*.16)&&y>p.pied-p.hauteur*1.04&&y<p.pied+8)return t;
    }
    for(const r of reperes)if(Math.hypot(x-r.x,y-r.y)<38&&atteint(r.item))return r.item;
    return cibles.find(dedans)||null;
  }
  const libreDeCliquer=()=>scene==='interior'&&!!currentShop&&!transition&&!menu.open&&!sheet.classList.contains('open')&&welcome.hidden&&!scenette&&!cafeSequence&&!document.getElementById('streetLoading');
  // La place d'un point de l'écran dans la pièce, comme draw() la dessine.
  function dansLaPiece(e){
    const r=canvas.getBoundingClientRect(),zoom=clamp(viewW/activeWorldWidth(),1,1.07);
    return [(e.clientX-r.left)/r.width*viewW/zoom+camera,(e.clientY-r.top)/r.height*viewH/zoom+hautPiece];
  }
  // Un clic : assez près, Hana s'en sert tout de suite, sinon elle y va d'abord.
  function choisit(t){
    vers=null;if(!t||!libreDeCliquer())return;
    if(ecartVers(t)<viewH*.165){regarde(t);utilise(t);return;}
    vers=t;versBloque=0;
  }
  function regarde(t){const d=t.x-player.x-player.w/2;if(Math.abs(d)>viewH*.03&&!player.vx)face(Math.sign(d));}
  // Hana marche vers ce qu'on a choisi, et court si c'est loin. Elle s'arrête à une distance naturelle : un pas devant une personne, juste devant un objet.
  function guide(dt){
    const d=vers.x-player.x-player.w/2,loin=Math.abs(d),pres=viewH*(vers.type==='npc'?.135:.07);
    if(loin>pres){
      versBloque=Math.abs(player.vx)<4?versBloque+dt:0;
      if(versBloque>.9){vers=null;return null;}
      return {ix:Math.sign(d),vite:loin>viewH*.52};
    }
    if(Math.abs(player.vx)>viewH*.02)return {ix:0,vite:false};
    const t=vers;vers=null;
    if(libreDeCliquer()){regarde(t);utilise(t);}
    return null;
  }
  function suitSouris(street){
    const objet=!street&&souris&&libreDeCliquer()?souris.etiquette||sousLePoint(...dansLaPiece(souris)):null;
    survol=objet;
    const main=objet&&!souris.etiquette?'pointer':'';if(canvas.style.cursor!==main)canvas.style.cursor=main;
  }
  function etiquettePiece(cle){
    let b=prises.get(cle);
    if(!b){
      b=$('#doorTemplate').content.firstElementChild.cloneNode(true);b.classList.add('prise');b.dataset.prise=cle;b.hidden=true;
      b.onclick=()=>{if(menu.open||transition||sheet.classList.contains('open'))return;if(b.cible)choisit(b.cible);else interact();};
      hints.appendChild(b);prises.set(cle,b);
    }
    return b;
  }
  function videEtiquettes(){for(const b of prises.values())b.remove();prises.clear();reperes=[];survol=vers=null;}
  const etiquetee=t=>prises.get(cleDe(pourEtiquette(t)))?.hidden===false;
  function positionPrises(street,proche,zoom,touch){
    const vues=new Map(),moi=street?null:KoreaInterieurs.presents.get('Hana');
    const hana=moi&&{x:(moi.x-camera)*zoom/viewW*stageWidth,haut:(moi.pied-moi.hauteur-hautPiece)*zoom/viewH*stageHeight,r:moi.hauteur*.075*zoom/viewH*stageHeight};
    if(!street&&!touch&&currentShop&&!transition&&!decorSeul){
      if(scenette||cafeSequence?.phase==='seated'){
        const p=moi;
        if(p)vues.set('hana',{x:p.x,y:p.pied-p.hauteur*(cafeSequence?.86+(cafeSequence.seat?.monte||0):1.03),mot:scenette?'Continuer':'Se lever',dessin:scenette?'suite':'leve'});
      }else if(!cafeSequence)for(const brut of [proche,survol,vers]){
        if(!brut||brut.type==='exit')continue;
        const t=pourEtiquette(brut),cle=cleDe(t),r=reperes.find(q=>meme(q.item,t));if(!r||vues.has(cle))continue;
        const mot=libelle(t),nom=t.npc?.name||(auComptoir(t)?currentShop.room.npc.name:t.prop.name);
        // Chez Minji, sa caisse ne répète pas l'étiquette qu'elle porte déjà.
        if(auComptoir(t)&&vues.has('npc-'+nom))continue;
        vues.set(cle,{t,x:r.x,y:r.y,mot:mot==='Parler'?'Parler à '+nom:mot,nom,dessin:r.appelle?'attend':t.npc?'parle':'objet',loin:!meme(t,pourEtiquette(proche))});
      }
    }
    for(const [cle,b] of prises)if(!vues.has(cle)&&!b.hidden)b.hidden=true;
    for(const [cle,v] of vues){
      const b=etiquettePiece(cle),mot=b.querySelector('.door-word');b.cible=v.t;b.disabled=false;
      if(b.hidden||b.classList.contains('loin')!==!!v.loin)b.lue=0;
      if(mot.textContent!==v.mot){b.lue=0;mot.textContent=v.mot;b.setAttribute('aria-label',v.nom&&!v.mot.includes(v.nom)?v.mot+' · '+v.nom:v.mot);}
      if(b.dataset.dessin!==v.dessin){b.dataset.dessin=v.dessin;b.querySelector('.door-picture').innerHTML=DESSINS[v.dessin];}
      b.classList.toggle('loin',!!v.loin);if(b.hidden)b.hidden=false;
      // Relire la largeur à chaque image obligerait le navigateur à recalculer toute la page : seulement quand elle change, puis deux fois par seconde.
      if(!b.lue||Math.abs(lastFrame-b.lue)>500){b.lue=lastFrame||1;b.large=b.offsetWidth||156;}
      const large=b.large,marge=Math.min(large/2+8,stageWidth/2),x=(v.x-camera)*zoom/viewW*stageWidth;
      const cx=clamp(x,marge,stageWidth-marge);let cy=Math.max(30,(v.y-hautPiece)*zoom/viewH*stageHeight-(v.t?8:26));
      // Elle ne passe pas sous le nom du lieu, la mission ou les boutons du haut.
      for(const r of coinsHud())if(r.y<stageHeight*.4&&Math.abs(cx-r.x)<r.w/2+large/2&&cy-26<r.y+r.h/2)cy=r.y+r.h/2+32;
      // Ni devant le visage de Hana : elle monte au-dessus de sa tête, en douceur, et redescend quand elle s'éloigne.
      if(v.t&&hana&&Math.abs(cx-hana.x)<large/2+hana.r&&cy+24>hana.haut&&cy-24<hana.haut+hana.r*3.2)cy=Math.max(30,hana.haut-28);
      const la=lastFrame/1000;if(b.vuA&&la-b.vuA<.2&&!reducedMotion.matches)cy=b.cy+(cy-b.cy)*(1-Math.exp(-(la-b.vuA)*13));b.cy=cy;b.vuA=la;
      b.style.transform='translate3d('+cx.toFixed(2)+'px,'+(cy+(reducedMotion.matches?0:Math.sin(lastFrame/1000*2.35+v.x)*1.25)).toFixed(2)+'px,0) translate(-50%,-50%)';
      panneaux.push({x:cx,y:cy,w:large,h:50});
    }
  }
  // Le losange doré mène à la mission suivie : au-dessus de sa porte, ou au bord de l'écran du bon côté.
  // Quand elle est dans l'autre rue, il montre le passage pour y aller.
  // destination : un endroit choisi sur le plan du téléphone. Le losange y mène d'abord, jusqu'à ce que Hana y soit.
  let cible=null,destination=null,telephone=null;const repere=$('#repere');
  function viseMission(){
    if(destination){const {scene:rue,x,lieu}=destination.but;cible=lieu?{scene:rue,shop:venues.find(v=>v.id===lieu)}:{scene:rue,x};}
    else cible=ouEst(trackedMission());
  }
  function guideVers(lieu){destination=lieu||null;refreshTrackedQuest();}
  function arriveAuBut(){
    if(!destination||transition||HongdaeBus.busy)return;
    const {scene:rue,x,lieu}=destination.but,la=scene==='interior'?currentShop?.id===lieu||currentShop?.parent===lieu:scene===rue&&Math.abs(player.x+player.w/2-(lieu?shopWorldX(venues.find(v=>v.id===lieu)):x))<90;
    if(!la)return;
    const nom=destination.nom;guideVers(null);if(scene!=='interior'){audio.touche('conseil',{vol:.6});toast(nom+' · tu y es !');}
  }
  function ouEst(mission){
    if(!mission)return null;
    const [lieu,rue=lieu]=missionPlace(mission).split(' · '),shop=venues.find(v=>v.name===lieu);
    if(shop)return {scene:shop.street||'street',shop,lieu:shop.id,dort:mission.id==='festival-rest'};
    if(mission.id==='grand-soir')return {scene:festivalStage.from,x:festivalStage.x,lieu:'scene'};
    if(/jardin/.test(lieu))return {scene:'residential',x:garden.x,lieu:'jardin'};
    return {scene:/résidentielle/.test(rue)?'residential':/industrielle/.test(rue)?'industrielle':'street'};
  }
  // Le premier matin, l'arrêt du bus est tout près de la résidence et le café est loin : le losange mène au bus.
  // Si Hana part de l'autre côté, vers la flèche, il la suit : on peut aussi y aller à pied.
  const parLeBus=()=>scene==='residential'&&cible.scene!==scene&&auReveil()&&!T.attache(trott)&&player.x>shopWorldX(venues.find(v=>v.id===KoreaSodam.chambre.parent))-700;
  // Dans une pièce, quand la mission est ailleurs, il montre la porte. Le soir, à Sodam Residence, il mène à la chambre 104, puis au lit.
  function repereDedans(){
    if(!currentShop||scenette||cafeSequence||!enVolume().pret())return null;
    const V=enVolume(),lit=cible.dort&&{[KoreaSodam.chambre.parent]:'porte',[KoreaSodam.chambre.id]:'lit'}[currentShop.id];
    if(lit){const t=roomTargets().find(q=>q.prop?.type===lit);return t?V.repere(t,camera+vuePiece/2):null;}
    if(cible.shop===currentShop||[...doorButtons].some(([shop,bouton])=>!shop&&!bouton.hidden))return null;
    const porte=V.zone({type:'exit'},camera+vuePiece/2);return {x:(porte[0]+porte[1])/2,y:porte[2]};
  }
  function placeRepere(street,zoom){
    let x=null,dedans=null;
    if(cible&&!transition&&!HongdaeBus.busy&&!palier.etat.lieu){
      if(street)x=cible.scene===scene?cible.shop?shopWorldX(cible.shop):cible.x:parLeBus()?HongdaeBus.stops[scene].x:cheminVers(scene,cible.scene)?.x;
      else x=(dedans=repereDedans())?.x??null;
    }
    const ecran=x==null?0:(x-camera)*zoom/viewW*stageWidth,bord=24,cote=ecran<bord?-1:ecran>stageWidth-bord?1:0;
    // Le panneau « Entrer » prend la place du losange quand Hana est devant la porte.
    const cache=x==null||(!cote&&panneaux.some(q=>Math.abs(q.x-ecran)<90))||(!cote&&!streetLink.hidden&&Math.abs(x-player.x-player.w/2)<240);
    if(repere.hidden!==cache)repere.hidden=cache;if(cache)return;
    let haut=cible.scene===scene&&cible.shop?Math.min((linteau(cible.shop)+34-streetTop)*stageHeight/streetSpan,stageHeight*(ground-viewH*window.KoreaStreetLife.adultHeight-streetTop)/streetSpan-26):stageHeight*.42;
    if(!street){
      // Au-dessus de la porte ou du lit, et sous le nom du lieu et la mission.
      haut=Math.max(40,(dedans.y-hautPiece)*zoom/viewH*stageHeight-24);
      for(const r of coinsHud())if(r.y<stageHeight*.4&&Math.abs(ecran-r.x)<r.w/2+26)haut=Math.max(haut,r.y+r.h/2+30);
    }
    const y=cote?stageHeight*.5:haut,bob=reducedMotion.matches?0:Math.sin(lastFrame/1000*2.6)*3.5;
    if(repere.dataset.cote!==String(cote))repere.dataset.cote=cote;
    repere.style.transform='translate3d('+(cote<0?bord:cote>0?stageWidth-bord:ecran).toFixed(1)+'px,'+(y+(cote?0:bob)).toFixed(1)+'px,0) translate(-50%,-50%)';
    if(!cote)panneaux.push({x:ecran,y,w:44,h:44});
  }
  // Dans une pièce, qui attend Hana ? Un « ! » le dit. La réponse est gardée jusqu'au prochain changement de l'histoire.
  const attendus=new Map();
  function attend(nom){
    if(!attendus.has(nom)){
      const id=currentShop.id,ici=x=>availableJournalMissions().some(m=>m.id===x);
      attendus.set(nom,id==='arcade'?nom==='Seo-jin'&&(ici('arcade')||ici('rehearsal-return'))||chapitre.signale(nom):ici(id)||(id==='cafe'&&ici('cafe-return'))||chapitre.signale(nom));
    }
    return attendus.get(nom);
  }
  // Ce que les passants savent en parlant : le jour, le ciel, la rue et ce que Hana a déjà fait.
  function contextePassants(){
    const l=HongdaeWeather.evening(lastFrame/1000);
    return {jour:chapitre.fini?5:festival.day,rue:scene,fete:festival.day>festivalDays&&!chapitre.fini,
      matin:l.morning>.5,couchant:l.gold>.5&&l.over<.3,nuit:l.night>.5,pluie:l.wet>.12,mouille:l.damp>.15,
      spectacle:KoreaPetiteScene.maintenant().nom,carnet:chapitre.carnet,etat:id=>chapitre.carnet.secondaires[id],
      cherche:id=>availableJournalMissions().some(m=>m.id===id)||chapitre.cherche(id)};
  }
  function faitParler(street,zoom){
    if(!street){
      KoreaPassants.dedans({t:lastFrame/1000,parole:KoreaInterieurs.parole(),gens:KoreaInterieurs.presents,lieu:currentShop?.id,largeur:stageWidth,hauteur:stageHeight,evite:[...panneaux,...coinsHud()],
        libre:!transition&&!menu.open&&!sheet.classList.contains('open')&&welcome.hidden&&!scenette&&$('#conseil').hidden,
        ecran:(x,y)=>[(x-camera)*zoom/viewW*stageWidth,(y-hautPiece)*zoom/viewH*stageHeight]});
      return;
    }
    KoreaPassants.suit({t:lastFrame/1000,rue:scene,x:player.x+player.w/2,largeur:stageWidth,hauteur:stageHeight,evite:[...panneaux,...coinsHud()],contexte:contextePassants,
      hana:{x:player.x+player.w/2,pied:player.y+player.h,hauteur:viewH*window.KoreaStreetLife.adultHeight},
      libre:street&&!transition&&!HongdaeBus.busy&&!surPalier()&&!menu.open&&!sheet.classList.contains('open')&&welcome.hidden&&$('#conseil').hidden,
      ecran:(x,y)=>[(x-camera)*zoom/viewW*stageWidth,(y-streetTop)*stageHeight/streetSpan]});
  }

  // Ce qui est affiché par-dessus le décor : les bulles s'en écartent. Mesuré deux fois par seconde au plus.
  // Quand le panneau de mission s'ouvre ou se ferme, on le mesure aussitôt.
  let coins=[],coinsVus=-1e4;
  new ResizeObserver(()=>{coinsVus=-1e4;}).observe($('.hud-location-stack'));
  function coinsHud(){
    if(Math.abs(lastFrame-coinsVus)<500)return coins;coinsVus=lastFrame;
    const cadre=stage.getBoundingClientRect();
    coins=[...document.querySelectorAll('.hud-location-stack,.hud .utility,.cluster,#interactFloat,#nearby,#accomplie,#streetLink,#avis')].filter(n=>n.checkVisibility?.({opacityProperty:true,visibilityProperty:true})??true).map(n=>n.getBoundingClientRect()).filter(r=>r.width).map(r=>({x:(r.left+r.right)/2-cadre.left,y:(r.top+r.bottom)/2-cadre.top,w:r.width,h:r.height}));
    return coins;
  }
  // Sur un petit écran, au bord d'une pièce, le panneau de mission passe devant le visage de Hana et de celle qui l'accueille :
  // il devient presque transparent tant qu'elle est là.
  function degageVisage(street,zoom){
    let cache=false;
    if(!street&&currentShop&&!transition){
      const r=coinsHud()[0],pied=player.y+player.h,x=(player.x+player.w/2-camera)*zoom/viewW*stageWidth,tete=(pied-roomHeight(pied)-hautPiece)*zoom/viewH*stageHeight;
      cache=!!r&&r.x<stageWidth*.4&&r.y<stageHeight*.4&&x<r.x+r.w/2+10&&tete<r.y+r.h/2-4;
    }
    stage.classList.toggle('visage-dessous',cache);
  }
  // --- La vie des pièces (interieurs.js) ---
  // Le commerçant connaît Hana quand elle lui a déjà parlé. C'est gardé avec la partie.
  const visagesConnus=new Set([].concat(loadJson('koreaboo-hana-visages',[])));
  function faitConnaissance(shop){const qui=clerkOf(shop);if(qui&&!visagesConnus.has(qui)){visagesConnus.add(qui);saveJson('koreaboo-hana-visages',[...visagesConnus]);}}
  const momentIci=()=>{const c=contextePassants();return {jour:c.jour,fini:chapitre.fini,fete:c.fete,danse:!!chapitre.carnet.soir,matin:c.matin,couchant:c.couchant,nuit:c.nuit,pluie:c.pluie};};
  let momentVu=-1;
  function entreDans(shop){
    videEtiquettes();
    const id=shop.id,qui=clerkOf(shop),V=enVolume(shop),largeur=largeurPiece(shop),staff=V.staff?.x,voisin=!!chapitre.carnet.voisins[qui];
    momentVu=lastFrame;
    // Pendant que Hana traverse le couloir, sa chambre se prépare.
    if(id===KoreaSodam.chambre.parent)roomAssets('chambre');
    if(id===KoreaSodam.chambre.id)bureau.prepare();
    if(id==='club')KoreaClub.entre({moment:momentIci(),calme:reducedMotion.matches});else KoreaClub.sort();
    KoreaInterieurs.entre({lieu:id,qui,largeur,haut:viewH,staff,sortie:exitX(),fond:V.haut(),voie:()=>V.haut(),stature:roomHeight,porte:V.porteX,seuil:V.seuil??V.piedDe(0),
      danseuses:DreamStudio.dancers,joueur:playerLook(),calme:reducedMotion.matches,moment:momentIci(),maintenant:lastFrame/1000,
      connue:past(id)||voisin||visagesConnus.has(qui),amie:voisin||id==='cafe'&&past('cafe')});
  }
  // Les portes automatiques des boutiques en volume : dans la rue aussi, leur capteur voit Hana arriver à pied, et le livreur. Dans la salle, c'est tick qui s'en charge.
  function suitPorte(dt){
    const quartier={street:'hongdae',residential:'calme',industrielle:'industrielle'}[scene];if(!quartier||menu.open)return;const x=player.x+player.w/2,pied=!transition&&!T.attache(trott)&&!HongdaeBus.busy;
    for(const [id,rue] of Object.entries(KoreaVitrines))if(rue.quartier===quartier)KoreaPieces[id].coulisse(dt,transition?.vers===id||KoreaCourier.attendu===id||KoreaCourier.chez===id||pied&&rue.devant(x),rue.milieu(),reducedMotion.matches);
  }
  // La vie continue pendant une conversation ; elle s'arrête avec le menu.
  function vitDedans(dt){
    if(scene!=='interior'||!currentShop||menu.open||transition?.phase==='out')return;
    const V=enVolume(),px=player.x+player.w/2,foot=player.y+player.h;
    V?.tick(dt,px,foot,reducedMotion.matches);
    const neuf=Math.abs(lastFrame-momentVu)>1000;if(neuf)momentVu=lastFrame;
    KoreaClub.tic(dt);
    KoreaInterieurs.tic(dt,{px,foot,visible:x=>$('#conseil').hidden&&x>camera+viewH*.08&&x<camera+viewW-viewH*.08,occupe:sheet.classList.contains('open')||!!scenette,client:V?.staffAttention()||null,
      musique:audio.position('arcade'),danse:!!DreamStudio.active,moment:neuf?momentIci():null});
  }

  function lightEntrance(shop){
    if(!shop)return;
    const [width,top,floor]=entrances[shop.id],porte=StreetGlass.portes[shop.id],x=porte?.x??shopWorldX(shop),h=floor-top;
    // La porte est au fond de son cadre : elle glisse un peu moins vite que le mur, comme sa vitre.
    const recul=porte?.k??1,regard=camera+viewW*streetSpan/viewH*.5;
    ctx.save();ctx.translate(regard*(1-recul),660*(1-recul));ctx.scale(recul,recul);
    const progress=!transition||reducedMotion.matches?0:transition.phase==='out'
      ?clamp(transition.time/.32,0,1):clamp(1-transition.time/.36,0,1);
    const open=progress*progress*(3-2*progress);
    const near=1-Math.abs(x-player.x-player.w/2)/(viewH*.15);
    ctx.save();ctx.globalCompositeOperation='screen';
    ctx.globalAlpha=clamp(smooth(near*1.65)+open,0,1)*(window.KoreaSigns.isSoft() ? .56 : 1)*(1-.68*open);
    {
      // Le halo s'arrête sous le coffre de la porte automatique, jamais sur le bandeau ou le store.
      const V=enVolume(shop),haut=floor-h*V.PLAN.PORTE.haut/V.FACADE.porte[3];
      const ink=ctx.createLinearGradient(0,haut,0,floor);
      ink.addColorStop(0,'#ffd8914a');ink.addColorStop(.53,'#ffce700a');ink.addColorStop(1,'#ffcc6c63');
      ctx.fillStyle=ink;ctx.fillRect(x-width/2,haut,width,floor-haut);
      ctx.shadowColor='#ffc768';ctx.shadowBlur=8;ctx.strokeStyle='#ffde9896';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(x-width/2,floor);ctx.lineTo(x-width/2,haut);ctx.lineTo(x+width/2,haut);ctx.lineTo(x+width/2,floor);ctx.stroke();
    }
    ctx.shadowBlur=0;ctx.translate(x,floor+12);ctx.scale(width*(1.12+open*.4),38+open*40);
    const pool=ctx.createRadialGradient(0,0,0,0,0,1);
    pool.addColorStop(0,'#ffe7a4aa');pool.addColorStop(1,'#ffc46200');
    ctx.fillStyle=pool;ctx.fillRect(-1,-1,2,2);
    ctx.restore();ctx.restore();
  }

  function loadJson(key, fallback) {
    try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') }; }
    catch { return { ...fallback }; }
  }

  function saveJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch {
      // Keep playing in memory. Report a failed write after the action's own feedback.
      if(key!=='koreaboo-avatar-before-hana')queueMicrotask(()=>toast('Sauvegarde impossible · Modifications conservées pour cette session seulement.'));
    }
  }

  // Pendant un zoom à deux doigts (zoom.js), le décor se dessine plus finement si l'appareil suit.
  let zoomDoigts=null,finesse=1,finesseVoulue=1,rythme=.016;
  // Sur un grand écran, la toile garde un nombre de pixels raisonnable. Si l'appareil peine plus de trois secondes,
  // elle perd un peu de finesse, sans changer de taille ; si cela n'aide pas, elle la reprend et n'essaie plus.
  let pixelsMax=4.7e6,peine=0,essai=null,regle=false;
  // Un téléphone descend des marches, une à la fois, tant qu'il peine : d'abord ce qui vit au loin, puis la finesse, puis quelques passants.
  // Une finesse qui n'aide pas est rendue. Ce qu'il a fallu alléger est retenu trois jours : la partie suivante commence tout de suite fluide.
  const MARCHES=['leger','pixels','leger','pixels','leger','pixels'],APPAREIL='koreaboo-appareil';let marche=0;
  const surTelephone=()=>!!window.KoreaCalques?.telephone();
  // L'essai de la puce graphique (puce.js) part toujours de la pleine finesse, et ne laisse aucun souvenir au jeu normal.
  const souvenir=!/[?&](?:puce|essai)=/.test(location.search);
  {
    const vu=souvenir&&surTelephone()?loadJson(APPAREIL,{}):{};
    if(surTelephone())pixelsMax=1.05e6;
    if(Date.now()-vu.le<2592e5&&vu.marche>0){marche=Math.min(MARCHES.length,vu.marche);KoreaCalques.leger=Math.min(3,vu.leger||0);pixelsMax=Math.min(pixelsMax,Math.max(.5e6,vu.pixels||pixelsMax));}
  }
  function descend(dt){
    if(essai){
      if((essai.temps+=dt)<2.5)return;
      if(essai.quoi==='pixels'&&rythme>essai.rythme*.94){pixelsMax=essai.pixels;resize();}
      essai=null;peine=0;if(souvenir)saveJson(APPAREIL,{marche,leger:KoreaCalques.leger,pixels:pixelsMax,le:Date.now()});return;
    }
    peine=rythme>.024?peine+dt:0;if(peine<1.2)return;
    // Une image déjà petite garde sa finesse : on passe à la marche suivante.
    const pixels=canvas.width*canvas.height;while(pixels<=.55e6&&MARCHES[marche]==='pixels')marche++;if(marche>=MARCHES.length)return;
    const quoi=MARCHES[marche++];essai={temps:0,rythme,pixels:pixelsMax,quoi};
    if(quoi==='leger')KoreaCalques.leger++;else{pixelsMax=Math.max(.5e6,pixels*.72);resize();}
  }
  function allege(dt){
    if(regle||finesse!==1)return;
    // Dans une pièce, rien n'est rangé sur des calques : on ne juge que la rue.
    if(surTelephone()){if(window.KoreaCalques.actif)descend(dt);return;}
    const T={attend:3,essaie:4,pas:.68,bas:1.1e6};
    if(essai){
      if((essai.temps+=dt)<T.essaie)return;
      if(rythme>essai.rythme*.88){pixelsMax=essai.pixels;regle=true;resize();}
      essai=null;peine=0;return;
    }
    peine=rythme>.026?peine+dt:0;
    if(peine<T.attend)return;
    const pixels=canvas.width*canvas.height;
    if(pixels<T.bas*1.09){regle=true;return;}
    essai={temps:0,rythme,pixels:pixelsMax};pixelsMax=Math.max(T.bas,pixels*T.pas);resize();
  }
  function resize() {
    // Sa vraie taille, même si deux doigts sont en train de la grossir.
    const vue=canvas.getBoundingClientRect(),z=zoomDoigts?.z||1,rect={width:vue.width/z,height:vue.height/z};
    stageWidth=rect.width;stageHeight=rect.height;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(pixelsMax/Math.max(1,rect.width*rect.height)))*finesse;
    viewH = REF_HEIGHT;
    viewW = Math.max(1, Math.round(viewH*rect.width/Math.max(1,rect.height)));
    const w=Math.max(1,Math.round(rect.width*pixelRatio)),h=Math.max(1,Math.round(rect.height*pixelRatio));
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    dpr = Math.min(canvas.width / viewW, canvas.height / REF_HEIGHT);
    // Changer la taille de la toile remet tout à zéro : on redemande des contours lisses.
    ctx.imageSmoothingQuality='medium';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Les panoramas sont des images 3:1 : les afficher à leur vrai ratio espace les façades.
    const streetArt = images.find(image => image.naturalWidth && image.naturalHeight);
    const artAspect = streetArt ? streetArt.naturalWidth / streetArt.naturalHeight : 3;
    segmentW = viewH * artAspect;
    worldW = segmentW * (images.length + (window.KoreaStreetLife?.extraStreet() ?? 0));
    player.h = viewH * .17;
    player.w = player.h * .44;
    ground = viewH * .84;
    const phone=touchScreen.matches && Math.min(window.innerWidth,window.innerHeight)<=550;
    if(phone){
      // Frame the full roofline, leaving a few source pixels above the crop.
      // Anchor feet above the touch controls, independently of Hana's gait.
      const aboveFeet=streets.residential.heightAboveWalk-4;
      walkLine=clamp(1-66/Math.max(1,rect.height),.77,.85);
      streetSpan=aboveFeet/walkLine;
      streetTop=ground-aboveFeet;
    }else{
      walkLine=.77;
      streetSpan=streetLayout.span/1.2;
      streetTop=ground-.77*streetSpan;
    }
    if (scene !== 'interior' && player.onGround) player.y = ground - player.h;
  }
  for (const image of images) image.addEventListener('load', resize, { once: true });
  window.KoreaStreetLife?.props.forEach(image=>image.addEventListener('load',resize,{once:true}));
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  resize();

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function shopWorldX(shop) { return shop.world ?? shop.segment * segmentW + shop.x * segmentW; }
  function activeWorldWidth() { return streets[scene]?.width ?? (scene === 'street' ? worldW : largeurPiece()); }
  function questCount() { return story.completed.length; }
  // La rue et la place du Playground suivent l'avancement de l'histoire.
  function avancement(){window.HongdaeDistrict.progress(questCount(),festival.day);KoreaFete.avance(questCount());}

  // « ⚡ » devient l'éclair dessiné du jeu.
  function dessineEclairs(node){if(node.textContent.includes('⚡'))node.innerHTML=KoreaBoutique.enDessin(KoreaCarnet.typo(node.innerHTML));}
  function toast(message) {
    const node = $('#toast');
    node.textContent = message;
    dessineEclairs(node);
    node.classList.add('show');
    clearTimeout(toastTimer);
    // Le temps de lire : une annonce longue reste plus longtemps.
    toastTimer = setTimeout(() => node.classList.remove('show'), Math.max(2400,900+message.length*55));
  }

  function updateHud() {
    const edge=streets[scene]?.walkStart??0;
    const percent=Math.round((player.x-edge)/Math.max(1,activeWorldWidth()-player.w-edge)*100);
    const marker=scene+'-'+currentShop?.id+'-'+questCount()+'-'+festival.day+chapitre.fini+'-'+avatar.name+'-'+percent;
    if(updateHud.marker===marker)return;
    updateHud.marker=marker;
    const title = $('#sceneTitle');
    const hint = $('#sceneHint'),soir=festival.day>festivalDays&&!chapitre.fini;
    if(streets[scene]){
      title.textContent=streets[scene].title;
      hint.textContent=soir&&streets[scene].fete||streets[scene].indice||'Vers Hongdae · panneau à gauche';
      routeProgressNode.textContent=streets[scene].local+'  ·  '+percent+' %';
    }else if (scene === 'street') {
      title.textContent = 'Hongdae';
      hint.textContent = chapitre.fini?'Promène-toi dans le quartier':soir?'Rejoins la fête au Playground':'Prépare la fête du quartier';
      routeProgressNode.textContent = `홍대  ·  ${Math.round(player.x / Math.max(1, worldW - player.w) * 100)} %`;
    } else {
      title.textContent = currentShop.name;
      hint.textContent = 'Intérieur';
      routeProgressNode.textContent = 'Intérieur';
    }
    capitales(title);
  }
  // Un nom écrit tout en capitales (INK TIGER) se lit mal en écriture liée : il prend celle du texte.
  function capitales(n){const t=n.textContent;n.classList.toggle('capitales',/[A-Z]{2}/.test(t)&&t===t.toUpperCase());}

  function completeQuest(id, message) {
    if (id && !story.completed.includes(id)) {
      const mission=availableJournalMissions().find(m=>m.id===id);
      if(!mission){toast('Cette mission n’est pas encore disponible.');return;}
      const previouslyAvailable = new Set(availableJournalMissions().map(mission => mission.id));
      story.completed.push(id);
      const unlocked = availableJournalMissions().some(mission => !previouslyAvailable.has(mission.id));
      if (unlocked) markJournalNews();
      avancement();
      saveJson('koreaboo-hongdae-story', story);
      refreshTrackedQuest();
      updateHud();
      accomplie(mission.name,message,'reussite');
    } else {
      toast(message || 'Tu as déjà préparé cette partie de la fête.');
    }
  }

  // Carte de fin de mission : ce qu'elle a apporté, et où aller ensuite. Elle ne bloque jamais le jeu.
  let accomplieTimer;
  function accomplie(titre,texte,bruit='reussite-petite'){
    HongdaeAudio.touche(bruit);
    const carte=$('#accomplie'),gains=chapitre.gains(),suite=trackedMission()||availableJournalMissions()[0];
    const ligne=(balise,classe,contenu)=>{const n=document.createElement(balise);n.className=classe;n.textContent=contenu;return n;};
    clearTimeout(toastTimer);$('#toast').classList.remove('show');
    carte.replaceChildren(ligne('small','',KoreaCarnet.typo('Mission accomplie')),ligne('strong','',titre),ligne('p','',KoreaCarnet.typo(texte)),
      ...gains.map(g=>ligne('span','gain',KoreaCarnet.typo(g))),...(suite?[ligne('p','suite',KoreaCarnet.typo('Ensuite : '+suite.name+' · '+missionPlace(suite)))]:[]));
    carte.classList.add('show');clearTimeout(accomplieTimer);accomplieTimer=setTimeout(cacheAccomplie,7500);
  }
  function cacheAccomplie(){clearTimeout(accomplieTimer);$('#accomplie').classList.remove('show');}

  function nearestStreetShop() {
    if(!player.onGround)return null;
    let best = null, distance = Infinity;
    for (const shop of venues) {
      if((shop.street||"street")!==scene)continue;
      const d = Math.abs(player.x + player.w / 2 - shopWorldX(shop));
      if (d < distance) { best = shop; distance = d; }
    }
    return distance < viewH * .15 ? best : null;
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function drawStreetBackground(streetView,breezeTime=lastFrame/1000,petalTime=breezeTime) {
    const atmosphere = window.KoreaDreamsAtmosphere;
    const layered = atmosphere?.drawScenery(ctx, breezeTime, segmentW, viewH, camera, streetView);
    if(!layered){
      ctx.fillStyle = '#392d68';
      ctx.fillRect(camera,-180,streetView,181);
    }
    for (let i = 0; !layered && i < images.length; i++) {
      const image = images[i], left = i * segmentW;
      if(!image.src) image.src=image.fallback;
      if (image.complete && image.naturalWidth) {
        ctx.drawImage(image, left, 0, segmentW, viewH);
      } else {
        const gradient = ctx.createLinearGradient(0, 0, 0, viewH);
        gradient.addColorStop(0, '#392d68'); gradient.addColorStop(.58, '#ad6395'); gradient.addColorStop(1, '#51414e');
        ctx.fillStyle = gradient; ctx.fillRect(left, 0, segmentW, viewH);
      }
    }
    atmosphere?.drawPetals(ctx, petalTime, worldW, viewH, camera, streetView);
    ctx.fillStyle = 'rgba(45,34,43,.12)';
    ctx.fillRect(0, ground, worldW, streetLayout.bottom - ground);
  }

  function drawAvatar() {
    const x = player.x + player.w / 2;
    const scale = player.h / 90;
    const running = player.anim === 'run';
    const moving = player.anim === 'walk' || running;
    const bob = moving ? Math.abs(Math.sin(player.walk)) * (running ? 2 : 1.1) : Math.sin(player.idle * 2) * .6;
    const light = scene!=='interior' ? HongdaeDistrict.illumination(x) : null;
    const tint = color => {
      if (!color || !light?.alpha) return color;
      const base = parseInt(color.slice(1), 16), glow = parseInt(light.color.slice(1), 16);
      const channels = [16,8,0].map(shift => {
        const original = base >> shift & 255, reflected = glow >> shift & 255;
        return Math.round(original + (reflected - original) * light.alpha);
      });
      return 'rgb(' + channels.join(',') + ')';
    };
    const skin = tint(palette.skin[avatar.skin]), hair = tint(palette.hair[avatar.hair]), cloth = tint(palette.outfit[avatar.outfit]);
    const footY = player.y + player.h + bob;
    const step = moving ? Math.sin(player.walk) * (running ? 7 : 4) : Math.sin(player.idle * 1.8) * .4;
    ctx.save(); ctx.translate(x, footY); ctx.scale(player.dir < 0 ? -scale : scale, scale);
    ctx.fillStyle = 'rgba(30,24,32,.28)'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#352b35'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(-5, -33); ctx.lineTo(-7 + step, -7); ctx.moveTo(5, -33); ctx.lineTo(7 - step, -7); ctx.stroke();
    ctx.fillStyle = '#f8eee9'; ctx.beginPath(); ctx.ellipse(-7 + step, -5, 9, 4, 0, 0, Math.PI * 2); ctx.ellipse(7 - step, -5, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = cloth; ctx.beginPath(); ctx.moveTo(-13, -66); ctx.quadraticCurveTo(-16, -63, -14, -39); ctx.lineTo(14, -39); ctx.quadraticCurveTo(16, -60, 11, -66); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = skin; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(10, -61); ctx.lineTo(14 + step * .2, -43); ctx.stroke();
    ctx.fillStyle = skin; ctx.fillRect(1, -73, 9, 10); ctx.beginPath(); ctx.ellipse(4, -82, 13, 16, -.05, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(15, -83); ctx.lineTo(21, -80); ctx.lineTo(15, -77); ctx.fill();
    ctx.fillStyle = '#29212c'; ctx.beginPath(); ctx.ellipse(11, -84, 1.8, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e9878a'; ctx.globalAlpha = .55; ctx.beginPath(); ctx.ellipse(13, -77, 4, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(-9, -87); ctx.quadraticCurveTo(-12, -106, 4, -108); ctx.quadraticCurveTo(21, -106, 19, -91); ctx.lineTo(18, -76); ctx.quadraticCurveTo(12, -83, 9, -91); ctx.quadraticCurveTo(2, -83, -7, -82); ctx.closePath(); ctx.fill();
    if (avatar.style === 1) { ctx.beginPath(); ctx.ellipse(-4, -69, 5, 13, -.25, 0, Math.PI * 2); ctx.fill(); }
    else if (avatar.style === 2) { ctx.beginPath(); ctx.moveTo(6, -99); ctx.quadraticCurveTo(18, -113, 23, -98); ctx.lineTo(16, -92); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(4, -96, 8, 3.8, 5.1); ctx.stroke();
    ctx.restore();
  }

  const loader=window.KoreaLoading.create();
  // Silhouette choisie par le joueur, ou rien quand il joue Hana Moon.
  const playerLook=()=>['coat','tan','sage','coal'][portraitIndex()];
  const clerkOf=(shop=currentShop)=>KoreaCommercants.de(shop.id);
  const preloadedArt=new Map();
  function roomAssets(id){
    if(id==='arcade')return [...DreamStudio.resources,...KoreaPieces.arcade.resources()];
    const art=path=>{
      if(!preloadedArt.has(path)){const img=new Image();img.src='assets/'+path+'.webp';preloadedArt.set(path,img)}
      return preloadedArt.get(path);
    };
    const costumes=()=>festivalCostumes.map(c=>art('festival/'+c.image.replace('.webp','')));
    return [...KoreaPieces[id].resources(),...KoreaCommercants.resources(KoreaCommercants.de(id)),...(id==='cafe'?[art('quests/sakura-breakfast')]:id==='fashion'?costumes():id==='club'?KoreaClub.resources():id==='gym'?KoreaCoach.resources():[])];
  }
  function roomTargets(){
    const room=currentShop.room,V=enVolume();
    // Au studio, on parle à chacune des danseuses. Le lit de Hana n'attire l'œil que le soir, quand la journée est finie.
    return [{type:'exit'},...(V.troupe?DreamStudio.dancers.map(npc=>({type:'npc',npc})):[...room.props.filter(prop=>prop.type!=='lit'||festivalRestReady()).map(prop=>({type:'prop',prop})),...(room.npc?[{type:'npc',npc:room.npc}]:[])])].map(t=>({...t,x:V.cible(t)}));
  }
  function ecartVers(target){
    const x=player.x+player.w/2;
    return enVolume().ecart(target,x,player.y+player.h);
  }
  function nearestInteriorTarget(){
    if(!currentShop)return null;
    let best=null,dist=viewH*.165;
    for(const target of roomTargets()){
      if(!atteint(target))continue;
      const delta=ecartVers(target);
      if(delta<dist){best=target;dist=delta;}
    }
    return best;
  }
  // Une pièce en volume : elle place elle-même ses meubles, et chacun de nous à sa vraie profondeur.
  function dessineVolume(V){
    const viewW=vuePiece,eye=camera+viewW/2,foot=player.y+player.h,x=player.x+player.w/2,z=V.fondDe(foot),ou=(x,z)=>V.P.vu(x/V.P.METRE,z,eye),px=ou(x,z),gens=[],calme=reducedMotion.matches,s=V.staff,pose=cafeSequence?.pose;
    KoreaInterieurs.situe('Hana',px,foot,V.taille(foot));
    const a=s&&KoreaInterieurs.commercant();
    if(a){const sx=ou(s.x,s.z),haut=V.taille(s.foot);KoreaInterieurs.situe('commercant',sx,s.foot,haut);gens.push([s.z,v=>V.P.repose(v,'commercant-'+clerkOf(),sx,s.foot,haut,g=>KoreaCommercants.dessine(g,clerkOf(),sx,s.foot,haut,a.dir,V.lumiere(s.X,s.z,v),a.corps,a.pose),{large:1.1,haut:1.12,sous:.05})]);}
    if(V.guide)gens.push([1.25,v=>V.guide(v,x,foot)]);
    if(pose?.kind==='coffee')gens.push([2.86,v=>V.coffeeEffect(v,pose.time)]);
    // Les clients de passage. dehors : celui qui est encore de l'autre côté de la porte. doubles : ceux qu'un miroir peut montrer, [X, z, dessin].
    const dehors=[],doubles=[];
    for(const c of KoreaInterieurs.clients){
      const q=V.fondDe(c.foot),cx=ou(c.x,q),T=V.taille(c.foot);KoreaInterieurs.situe(c.id,cx,c.foot,T*c.taille,{key:c.key});
      const dessine=(v,g=ctx)=>KoreaInterieurs.dessineClient(g,c,cx,T,V.lumiere(c.x/V.P.METRE,q,v)),peint=v=>c.vitesse?dessine(v):V.P.repose(v,'client-'+c.id,cx,c.foot,T,g=>dessine(v,g),{large:.9,haut:1.12,sous:.06});
      ((V.miroir?V.large-c.x:c.x)<.09*V.P.METRE?dehors:gens).push([q,peint]);doubles.push([c.x/V.P.METRE,q,v=>dessine(v)]);
    }
    // La troupe du studio, chacune à sa place (salle-danse.js). Le miroir la montre aussi.
    if(V.troupe)for(const npc of DreamStudio.dancers){
      const [X,q]=V.troupe[npc.id],cx=ou(X*V.P.METRE,q),pied=V.piedDe(q),T=V.taille(pied)*.96,cadre={large:1.2,haut:1.14,sous:.06};KoreaInterieurs.situe(npc.name,cx,pied,T);
      const danse=(v,dos)=>g=>DreamStudio.draw(g,npc,cx,pied,T,V.lumiere(X,q,v),KoreaInterieurs.danseuse(npc.name)||{},dos);
      gens.push([q,v=>V.P.repose(v,'troupe-'+npc.id,cx,pied,T,danse(v),cadre)]);doubles.push([X,q,v=>V.P.repose(v,'reflet-'+npc.id,cx,pied,T,danse(v,true),{...cadre,rythme:12})]);
    }
    const hana=v=>window.KoreaStreetLife.drawPerson(ctx,KoreaStreetLife.people[portraitIndex()],px,foot,V.taille(foot),player.dir,player.walk,player.anim!=='idle',{...V.lumiere(x/V.P.METRE,z,v),vue:v},v.t,avatar,false,player.anim==='run',null,
      pose?{...movement,weight:0,turn:0,depth:0,pivot:0,cafeAction:pose}:movement);
    gens.push([z,hana]);doubles.push([x/V.P.METRE,z,hana]);
    if(!V.peint(ctx,{time:lastFrame/1000,camera,view:viewW,gens,dehors,doubles,seul:decorSeul,calme}))return;
    if(rythme<.024){const l=HongdaeWeather.evening(lastFrame/1000);KoreaLumiere.eclat(ctx,V.sombre?.30:.05+.25*l.night+.08*l.gold+.05*l.over);}
    reperes=[];if(decorSeul||scenette||cafeSequence)return;
    const orateur=KoreaInterieurs.parole()?.qui,choisi=nearestInteriorTarget();
    for(const item of roomTargets()){
      if(item.type==='exit'||!atteint(item))continue;
      const {x,y}=V.repere(item,eye),active=meme(item,choisi)||meme(item,vers),appelle=item.type==='npc'&&attend(item.npc.name);
      reperes.push({item,x,y,appelle});
      if(item.prop?.type==='bar-passage'||etiquetee(item)||item.type==='npc'&&orateur||!active&&Math.abs(x-px)>viewH*.26)continue;
      dessineSigne(item,x,y,active,appelle);
    }
  }
  function drawInteriorScene(){
    const V=enVolume();if(V.pret())dessineVolume(V);else{ctx.fillStyle='#1c141b';ctx.fillRect(0,0,activeWorldWidth(),viewH);}
  }
  // Le petit signe au-dessus d'une personne ou d'un objet : trois points, une étoile, ou « ! » quand on attend Hana.
  function dessineSigne(item,x,haut,active,appelle){
    const isStaff=item.type==='npc',t=reducedMotion.matches?0:lastFrame/1000;
    {
      ctx.save();ctx.translate(x,haut+4*Math.sin(t*1.9+item.x));
      const ink=appelle?'#ffe0a2':item.prop?.questId&&availableJournalMissions().some(m=>m.id===item.prop.questId)?'#ffe0a2':'#f1d8ff';
      const size=active?25:19;
      ctx.scale(size/20,size/20);
      ctx.shadowColor=active?'#ff8adc':'#b965ff';ctx.shadowBlur=active?9:4;
      ctx.fillStyle=active?'#793675f2':'#301a44ef';
      ctx.strokeStyle=appelle?'#ffd98a':active?'#ffdaed':'#daa3ff';ctx.lineWidth=appelle?2.4:1.8;
      ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.shadowBlur=0;ctx.fillStyle=ink;
      if(appelle){
        ctx.beginPath();ctx.roundRect(-2.4,-11,4.8,14,2.4);ctx.fill();ctx.beginPath();ctx.arc(0,8.6,2.8,0,Math.PI*2);ctx.fill();
      }else if(isStaff){
        for(const x of [-9,0,9]){
          ctx.beginPath();ctx.arc(x,0,2.4,0,Math.PI*2);ctx.fill();
        }
      }else{
        const r=item.prop?.questId?13:8;
        ctx.beginPath();ctx.moveTo(0,-r);
        for(let i=0;i<4;i++){ctx.quadraticCurveTo(2,-2,r,0);ctx.rotate(Math.PI/2)}
        ctx.fill();
      }
      ctx.restore();
    }
  }

  let introTime=0;
  function drawWelcome(dt){
    audio.titleAudio();
    const paused=menu.open||sheet.classList.contains('open')||document.hidden;
    if(!reducedMotion.matches&&!paused)introTime+=dt;
    const t=reducedMotion.matches?0:introTime;
    window.HanaWelcome.draw(t,stageWidth,stageHeight,reducedMotion.matches);
  }

  // Au bout d'une rue, la caméra ralentit puis s'arrête, au lieu de buter contre le bord.
  const adoucit=(d,s=170)=>d>=s?d:d<=-s?0:(d+s)**2/(4*s);
  const borde=(vise,fond)=>fond<700?clamp(vise,0,fond):vise<fond/2?adoucit(vise):fond-adoucit(fond-vise);
  function draw() {
    KoreaCalques.debut(canvas.width,scene!=='interior',camera,rythme);window.KoreaDeballe?.tic();KoreaLumiere.debut();palier.etat.cache=decorSeul;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    const width = activeWorldWidth();
    const street=scene!=='interior',district=streets[scene];
    // Sur un téléphone très allongé, la chambre est un peu plus étroite que l'écran : la vue se rapproche à peine.
    const zoom=street ? Math.max(viewH/streetSpan,district?viewW/width:0) : clamp(viewW/width,1,1.07);
    const visibleWidth=viewW/zoom;
    if(!street){vuePiece=visibleWidth;hautPiece=viewH*(1-1/zoom)*.35;}
    const vise=player.x + player.w / 2 - visibleWidth * (.48 - .13*trott.vue) + HongdaeBus.camera,fond=Math.max(0, width - visibleWidth);
    const bornes=street?null:enVolume().bornes(visibleWidth);
    camera = street?borde(vise,fond):clamp(vise,...bornes);
    ctx.save();
    ctx.scale(zoom,zoom);
    ctx.translate(-camera,street ? -streetTop-Math.min((movement.depth||0)*.31,Math.max(0,streetLayout.bottom-ground-(1-walkLine)*streetSpan)) : -hautPiece);
    const life = window.KoreaStreetLife;
    if (street) {
      const portrait = life?.people[portraitIndex()];
      window.HongdaeWeather.advance(lastFrame/1000);
      life?.beginFrame(width,portrait,lastFrame/1000,!!district);
      const time = lastFrame / 1000, x = player.x + player.w/2;
      let foot=player.y+player.h;
      // Au bord de la place, Hana est encore sur les dernières marches.
      if(scene==='place')foot+=KoreaPlayground.pente(x)*KoreaPlayground.METRE;
      // En trottinette, elle roule au bord du trottoir : plus près de nous, donc un peu plus grande.
      const roule=T.attache(trott),voie=roule?T.VOIES[scene]-ground:trott.ecart,grandeur=viewH*life.adultHeight*T.taille(ground+voie);
      foot+=voie;suisTrottinette(x,foot,voie);
      const montee=transition?.crossing?.montee;KoreaPlayground.hana=KoreaIndustrielle.hana=montee?montee.z:voie?2976/(foot-659)-12:0;
      if(!district){
        KoreaCourier.begin(HongdaeWeather.trafficTime(time),worldW,x,camera,visibleWidth,reducedMotion.matches,time);
        if(!roule)foot+=KoreaCourier.playerLane(x,ground)-ground;
        else foot+=trott.devie;
      }
      const shop=nearestStreetShop();
      if(district){
        district.background(ctx,ground,time,camera,visibleWidth,x,crossingHere());
        foot+=district.road.playerOffset||0;
      }
      else{
        KoreaCrossing.focus=smooth((375-Math.abs(x-HongdaeDistrict.crossing))/245);
        drawStreetBackground(visibleWidth);
        T.peintSol(ctx,'street',camera,visibleWidth,HongdaeWeather.evening(time));
        T.peintBorne(ctx,'street',camera,visibleWidth,HongdaeWeather.evening(time),life.enqueue);
        if(T.garee('street')!==null)life.enqueue(T.garee('street')+.5,()=>T.peintGaree(ctx,'street',camera,visibleWidth));
        lightEntrance(shop);
        KoreaPlayground.enseigne(ctx,ground,time,camera,visibleWidth,crossingHere()?.to==='playground');
        KoreaIndustrielle.enseigne(ctx,ground,time,camera,visibleWidth,crossingHere()?.to==='industrielle');
      }
      if(!player.onGround){
        ctx.fillStyle='#10233155';ctx.beginPath();ctx.ellipse(x,ground,32-(ground-foot)*.06,4,0,0,Math.PI*2);ctx.fill();
      }
      // Il faut ses deux mains pour rouler : elle replie son parapluie, et le rouvre en descendant.
      const abri=HongdaeBus.cover*trott.parapluie,cover=avatar.umbrella>=0&&abri>.001&&!roule?{id:avatar.umbrella,vx:player.vx,vy:player.vy,amount:abri}:null;
      const drawHero=seat=>{
        // The window clip and bus transform are active for this call.
        if(seat){
          const height=382;
          life.drawPerson(ctx,portrait,seat.x,seat.top+height,height,seat.dir,seat.phase,seat.walk,null,time,avatar,
            false,false,null,{weight:seat.walk?.52:0,turn:0,pace:0,air:0});
          return;
        }
        // Dans l'escalier, elle suit la même règle de profondeur que les marches.
        if(montee){
          const oeil=camera+visibleWidth/2;
          life.drawPerson(ctx,portrait,oeil+montee.k*(x-oeil),ground+montee.pied,viewH*life.adultHeight*montee.k,player.dir,player.walk,player.anim!=='idle',{crossing:true},time,avatar,false,false,cover,movement);
          return;
        }
        // En haut du grand escalier, le sol de la place cache ce qui est déjà plus bas que lui.
        const coupe=scene==='place'&&KoreaPlayground.coupe(ctx,ground,time,camera,visibleWidth,x);
        if (!portrait || !life.drawPerson(ctx,portrait,x,foot,grandeur,player.dir,player.walk,player.anim !== 'idle',null,time,avatar,!player.onGround,player.anim==='run',cover,movement)) {
        drawAvatar();
        }
        if(coupe)ctx.restore();
        if(roule)T.phares(ctx,x,foot,player.dir*(movement.pivot>movement.moitie?-1:1),HongdaeWeather.evening(time),trott.acc<-.2?-1:1);
      };
      if(district)T.peintGaree(ctx,scene,camera,visibleWidth,false);
      const paintBus=()=>HongdaeBus.draw(ctx,scene,ground,time,camera,visibleWidth,drawHero);
      if(!district){
        life.enqueue(ground+80,paintBus);
        life.pedestrians(ctx,time,worldW,viewH,camera,visibleWidth,foot+(movement.depth||0),false);
      }
      if(!HongdaeBus.busy&&!decorSeul)drawHero();
      if(district){district.ahead(ctx,HongdaeWeather.evening(time),ground,camera,visibleWidth);paintBus();}
      if(district)district.foreground(ctx,time,camera,visibleWidth,ground,x,streetSpan,walkLine);
      else{
        life?.pedestrians(ctx,time,worldW,viewH,camera,visibleWidth,foot+(movement.depth||0),true);
        window.KoreaDreamsAtmosphere?.finish(ctx,time,viewH,camera,visibleWidth);
      }
    } else drawInteriorScene();
    ctx.restore();
    updateHud();
    const velo=street?cibleTrottinette():null,occupee=trott.arret||!!palier.etat.lieu;
    const route=velo||occupee?null:crossingHere();
    const target = transition||route||velo||occupee||HongdaeBus.busy?null:street?nearestStreetShop():nearestInteriorTarget();
    const x=player.x+player.w/2;
    audio.updateAudio({street,walking:player.anim!=='idle'&&player.onGround,running:player.anim==='run',
      phase:player.walk,time:lastFrame/1000,x,residential:scene==='residential',parc:district?.parc&&!district.ateliers?scene:null,ateliers:!!district?.ateliers,
      room:currentShop?.id,largeur:street?0:largeurPiece(),voisin:returnScene,dialogue:KoreaDialogue.actif,transport:street?HongdaeBus.info(scene):null,parapluie:avatar.umbrella>=0&&HongdaeBus.cover*trott.parapluie>.5,
      trottinette:T.attache(trott)?{v:Math.abs(trott.v)/T.VITESSE,acc:trott.acc}:null,
      flock:district?.road.flock,concert:KoreaFete.etat().soir,
      traffic:district?district.road.rider:life.traffic(lastFrame/1000,worldW),
      cars:district?district.road.cars:street?life.vehicles(lastFrame/1000,worldW):[],
      paused:menu.open||sheet.classList.contains('open')});
    const touch=matchMedia('(pointer:coarse)').matches;
    suitSouris(street);
    positionDoors(street,target,zoom,touch);
    positionPrises(street,target,zoom,touch);
    showCrossing(route,zoom);
    // Arrêtée loin de tout, une touche suffit pour descendre. Devant une porte, l'étiquette de la porte reste la bonne.
    const pose=trott.mode==='roule'&&!trott.arret&&!velo&&!route&&!target&&trott.partie&&Math.abs(trott.v)<4?{x,label:'Descendre',haut:1.16}:velo;
    placeEtiquette(pose,zoom,touch);
    placeRepere(street,zoom);
    faitParler(street,zoom);
    degageVisage(street,zoom);
    HongdaeBus.ui(scene,player,transition||velo||occupee||menu.open||sheet.classList.contains("open"),interact);
    const hint=touch?'':'E · ';
    const cafeTable=!street&&currentShop?.id==='cafe'&&cafePending()&&target?.prop?.type==='table'&&cafeTutorial.order;
    const cafeCounter=!street&&currentShop?.id==='cafe'&&cafePending()&&(target?.type==='npc'||target?.prop?.type==='counter')&&cafeTutorial.stage!=='dialogue';
    const cafeAction=!street&&currentShop?.id==='cafe'?cafeSequence:null;
    const passage=!street&&currentShop?.id==='cafe'&&target?.prop?.type==='bar-passage';
    const passageText=passage&&enBar()?'Sortir du comptoir':KoreaCafe.hasAccess()?'Passer derrière le comptoir':'Accès réservé · demander à Yuna';
    const prompt=scenette?hint+'Continuer':cafeAction?(cafeAction.phase==='seated'?hint+'Se lever':cafeAction.label):!target?'':hint+(passage?passageText:cafeTable?'S’installer à table':cafeCounter?'Commander auprès de Yuna':street?target.name:target.type==='exit'?(currentShop.parent?'Retour dans le couloir':'Retour dans la rue'):target.type==='npc'?target.npc.name:target.prop.name);
    // À la souris, l'étiquette dit déjà tout : il ne reste en bas que ce que Hana est en train de faire au café.
    nearbyNode.hidden=street||(touch?!cafeAction&&target?.type==='exit':!cafeAction||cafeAction.phase==='seated'||!!scenette);
    if(nearbyNode.textContent!==prompt)nearbyNode.textContent=prompt;
    // Au doigt, le même bouton sert à louer, à reprendre et à descendre.
    const selle=touch&&street&&!transition?velo?velo.muet?'':velo.label:trott.mode==='roule'&&trott.partie&&!trott.arret&&!target&&!route?'Descendre':'':'';
    floatButton.hidden=!selle&&!cafeAction&&!scenette&&(!target||(!touch&&(street||target.type==='exit')));
    const actionDisabled=scenette||selle?false:cafeAction?cafeAction.phase!=='seated':!target;
    if(floatButton.disabled!==actionDisabled)floatButton.disabled=actionDisabled;
    const actionLabel = selle?selle:scenette?'Continuer':cafeAction?(cafeAction.phase==='seated'?'Se lever':'Patiente…'):street?target?motDePorte(target):'Entrer':target?libelle(target):'';
    if(floatButton.textContent!==actionLabel)floatButton.textContent=actionLabel;
    if (transition) {
      const duration=transitionLength();
      const p=clamp(transition.time/duration,0,1);
      const alpha=transition.phase==='wait'?0:transition.crossing&&!reducedMotion.matches?
        clamp(1-(transition.phase==='out'?duration-transition.time:transition.time)/.544,0,1):
        transition.phase==='out'?(transition.crossing?p:clamp((p-.58)/.42,0,1)):1-p;
      transition.loading.opacity(alpha*alpha*(3-2*alpha));
    }
  }

  const roomHeight=foot=>enVolume().taille(foot);
  const movement={weight:0,pace:0,air:0,vertical:0,landing:0,turn:0,drive:0,pivot:0,chemin:0,lat:1};
  // The length her stride is measured with. In a room built in depth her path is counted in real metres, so it never changes with the distance.
  const pasSelon=()=>enVolume().TAILLE;
  // Two steps per cycle. Keep the same cadence at every shop depth.
  const walkingSpeed=height=>height*window.HanaMoon.stride(0)*118/120;
  let landingTime=1,allure=KoreaDemarche.creer(true);
  function poseNeuve(){
    movement.weight=movement.pace=movement.landing=movement.air=0;
    for(const n of ['elan','frein','bras','bascule','basculeV','meche','mecheV','pointes','pointesV','nuque','nuqueV'])movement[n]=0;
    movement.pieds=null;allure=KoreaDemarche.creer(true);allure.phase=player.walk;
  }
  function advancePose(dt,distance,height,walkSpeed,runSpeed,landed=false,running=false){
    if(dt<=0)return;
    movement.pivot=Math.max(0,movement.pivot-dt);
    const speed=distance/dt;
    const weight=clamp(speed/walkSpeed,0,1);
    const follow=1-Math.exp(-dt*(weight>movement.weight?24:16));
    // The upper body eases in and out of the walk. The feet are placed by demarche.js.
    movement.weight+=(weight-movement.weight)*follow;
    const air=player.onGround?0:clamp((ground-player.y-player.h)/90,0,1);
    movement.air=air*air*(3-2*air);
    movement.vertical=player.onGround?0:clamp(player.vy/viewH,-1,1);
    landingTime=landed?0:landingTime+dt;
    movement.landing=landingTime<.2?Math.sin(Math.PI*landingTime/.2)**2:0;
    // A cutscene may have moved the cycle on its own: start again from its pose.
    if(Math.abs(player.walk-allure.phase)>1e-6){allure=KoreaDemarche.creer(true);allure.phase=player.walk;}
    // Indoors the path also goes in depth: the feet follow its length, not only its width.
    const cote=scene==='interior'||!!movement.guide,dir=movement.pivot>movement.moitie?-player.dir:player.dir;
    movement.chemin+=distance*dir;
    const {envie,ampleur}=KoreaDemarche.corps(movement,allure,{dt,dir,vitesse:speed,marche:walkSpeed,course:runSpeed,envie:running,sol:player.onGround});
    KoreaDemarche.avance(allure,{dt,distance,vitesse:speed,marche:walkSpeed,pace:movement.pace,air:movement.air,
      x:cote?movement.chemin:player.x+player.w/2,dir,k:height/400,tourne:movement.turn>.5,envie,glisse:movement.glisse||0,ampleur:ampleur*(movement.mesure||1)*(cote?1-.2*movement.pace:1)});
    // Going up or down a room she keeps the same flat profile, with a narrower step.
    const part=Math.hypot(movement.lat,.62*Math.sqrt(1-movement.lat**2));
    player.walk=allure.phase;movement.pieds=KoreaDemarche.pieds(allure,part);movement.foulee=allure.ampleur*part;
  }
  movement.pas=(dt,distance)=>{const height=viewH*KoreaStreetLife.adultHeight;advancePose(dt,distance,height,walkingSpeed(height),370);};
  // Marcher jusqu'à un point précis (la sonnette, le bus, le passage piéton) : la vitesse à l'image suivante, 0 quand elle est arrivée.
  movement.approche=(dt,reste,v,height=viewH*KoreaStreetLife.adultHeight)=>{
    const a=KoreaDemarche.approche(allure,{v,reste,marche:walkingSpeed(height),k:height/400,dt});movement.mesure=a.mesure;return a.v;
  };
  // Un menu ou une conversation s'ouvre : Hana finit son pas au lieu de rester un pied en l'air.
  function finitSonPas(dt){
    if(!player.onGround)return;
    const height=scene==='interior'?pasSelon(player.y+player.h):viewH*KoreaStreetLife.adultHeight,walkSpeed=walkingSpeed(height);
    movement.drive*=Math.exp(-dt*13);
    advancePose(dt,0,height,walkSpeed,scene==='interior'?walkSpeed*1.72:370);
  }
  // Dans une pièce, tout se compte en mètres : X depuis la façade, z la profondeur.
  function placeDedans(X,z){const V=enVolume();player.x=X*V.P.METRE-player.w/2;player.y=V.piedDe(z)-player.h;}
  // Changer de place sans montrer le chemin : s'asseoir, se lever, passer derrière le bar. dir : le côté où elle regarde.
  function vaDirect(X,z,dir=player.dir){resetKeys();placeDedans(X,z);player.dir=dir;player.vx=player.vy=0;player.anim='idle';poseNeuve();}
  const enBar=()=>currentShop?.id==='cafe'&&KoreaCafe.behind(player.x+player.w/2,player.y+player.h);
  function startPassage(){
    if(!KoreaCafe.hasAccess()){
      openSheet('Accès personnel','SAKURA CAFÉ','<p>Le portillon au bout du comptoir mène au poste barista. Parle d’abord avec Yuna, puis propose de lui préparer un café.</p>',[['Compris',{}]]);
      return;
    }
    // Elle est aussitôt de l'autre côté, et le portillon se referme derrière elle.
    const {passage}=KoreaCafe,sort=enBar();
    if(sort)vaDirect(passage.X,KoreaCafe.entree[1],-1);else vaDirect(passage.dedans,passage.derriere,-1);
    KoreaCafe.franchit();toast(sort?'Tu es de retour dans la salle.':'La machine à espresso est juste là · sortie par le portillon, à droite.');
  }
  function startCoffee(){
    if(!KoreaCafe.hasAccess()||!enBar())return;
    if(portraitIndex()!==4){audio.cafe();if(!chapitre.espresso())toast('Un espresso prêt à servir !');return;}
    const {poste}=KoreaCafe;vaDirect(poste.X,poste.z,1);audio.cafe();
    cafeSequence={phase:'coffee',label:'Préparation de l’espresso',pose:{kind:'coffee',time:0}};
  }
  // Elle est assise tout de suite, et debout tout de suite. Seul le trajet en bus montre ses gestes.
  function startSeat(key,done){
    if(portraitIndex()!==4){if(done)done();else toast('Tu profites de l’ambiance du café.');return;}
    const seat=KoreaCafe.seats[key];if(!seat)return;
    vaDirect(seat.X,seat.z,seat.dir);audio.joue('assise');
    cafeSequence={phase:'seated',label:'Se lever',seatKey:key,seat,pose:{kind:'sit',amount:1,time:0,assise:seat.assise,pieds:seat.pieds}};
    done?.();
  }
  function standCafe(){
    if(cafeSequence?.phase!=='seated')return;
    const {gauche,droite}={gauche:keys.left,droite:keys.right},{debout}=cafeSequence.seat;
    cafeSequence=null;vaDirect(debout,KoreaCafe.entree[1]);audio.joue('debout');
    // La flèche qui l'a fait lever la fait partir.
    keys.left=gauche;keys.right=droite;
  }
  function stepCafe(dt){
    const seq=cafeSequence;if(!seq||currentShop?.id!=='cafe')return false;
    player.vx=player.vy=0;player.onGround=true;player.anim='idle';movement.weight=0;
    const t=seq.pose.time+=dt;
    if(seq.phase==='seated'){if(keys.left||keys.right)standCafe();return true;}
    seq.label=t<1.6?'Hana prépare la machine':t<5?'Extraction de l’espresso':'Hana récupère la tasse';
    if(t>=6.5){cafeSequence=null;if(!chapitre.espresso())toast('Un espresso prêt à servir !');}
    return true;
  }
  // --- Les gestes de Hana (gestes.js) ---
  // Elle ne fait rien de spécial pendant une conversation, un voyage ou un trajet en bus.
  const geste=KoreaGestes.creer();
  let scenette=null,visite=null;
  const enGestes=()=>portraitIndex()===4&&!reducedMotion.matches;
  const danseuse=nom=>nom==='Yuna'||DreamStudio.dancers.some(d=>d.name===nom);
  // La personne la plus proche d'elle dans la pièce, et si elles se sont déjà parlé.
  function presence(){
    if(scene!=='interior'||!currentShop)return null;
    const px=player.x+player.w/2;let proche=null;
    for(const t of roomTargets())if(t.type==='npc'&&(!proche||Math.abs(t.x-px)<Math.abs(proche.x-px)))proche=t;
    if(!proche)return null;
    const nom=proche.npc.name,amie=danseuse(nom);
    return {nom,x:proche.x,ecart:proche.x-px,amie,connue:amie?past(nom==='Yuna'?'cafe':'arcade'):past(currentShop.id)||!!chapitre.carnet.voisins[clerkOf()]};
  }
  // Ce qu'elle peut faire en attendant : cela dépend du lieu, de l'heure et de la météo.
  function gestesPossibles(){
    if(cafeSequence)return ['telephone','meche','regarde','telephone'];
    const l=HongdaeWeather.evening(lastFrame/1000),dehors=scene!=='interior';
    // Sous le parapluie, une main est prise.
    if(dehors&&HongdaeBus.cover>.001&&l.umbrellaWet>.015)return ['appui','regarde','cheville'];
    if(!dehors&&['arcade','club','karaoke','kverse'].includes(currentShop.id))return ['mesure','mesure','cheville','appui','meche'];
    return ['meche','telephone','appui','regarde','cheville',...(dehors?['regarde']:[]),...(l.night>.5?['telephone','mesure']:[])];
  }
  function animeGestes(dt){
    const occupe=menu.open||sheet.classList.contains('open');
    // En trottinette, ses mains sont déjà prises.
    if(trott.mode!=='pied'){KoreaGestes.oublie(geste);movement.geste=null;return;}
    if(!enGestes()||transition||HongdaeBus.busy||movement.turn>.01||cafeSequence&&cafeSequence.phase!=='seated'){
      KoreaGestes.oublie(geste);movement.geste=null;scenette=null;
      if(transition)visite=null;return;
    }
    // Elle regarde son téléphone tant que le joueur le regarde, puis le range dans sa poche.
    if(telephone?.actif&&!scenette&&(cafeSequence||player.onGround&&player.anim==='idle')){
      if(geste.nom!=='telephone')KoreaGestes.joue(geste,'telephone');
      if(geste.t>3.3)geste.t=3.3;
      movement.geste=KoreaGestes.avance(geste,geste.t>=3.3?0:dt,{immobile:true});
      if(movement.geste)movement.geste.nuit=scene==='interior'?.25:clamp(HongdaeWeather.evening(lastFrame/1000).night,0,1);
      return;
    }
    if(occupe){if(!scenette)KoreaGestes.oublie(geste);movement.geste=scenette?movement.geste:null;return;}
    // Elle salue une fois en arrivant près de quelqu'un qu'elle connaît : la main pour une amie, la tête pour un commerçant.
    if(scene==='interior'&&!cafeSequence&&!scenette&&visite!==currentShop){
      const p=presence(),d=p?Math.abs(p.ecart)/viewH:9;
      if(p&&d<.2)visite=currentShop;
      else if(p?.connue&&d<.62&&p.ecart*player.dir>0&&player.anim!=='run'){visite=currentShop;KoreaGestes.joue(geste,p.amie?'salue':'hoche');KoreaInterieurs.repond(p.nom);}
    }
    const immobile=!!cafeSequence||player.anim==='idle'&&player.onGround&&movement.weight<.03&&KoreaDemarche.posee(allure);
    movement.geste=KoreaGestes.avance(geste,dt,{immobile,court:player.anim==='run',choix:scenette||palier.etat.lieu?null:gestesPossibles});
    if(movement.geste)movement.geste.nuit=scene==='interior'?.25:clamp(HongdaeWeather.evening(lastFrame/1000).night,0,1);
  }
  // En partant, elle s'incline devant un commerçant et fait signe à une amie. Trop près d'elle, un signe de tête suffit.
  function aurevoir(){
    if(cafeSequence||scenette||transition||menu.open||sheet.classList.contains('open'))return;
    const p=presence();if(!p)return;
    KoreaInterieurs.aurevoir(p.nom);if(!enGestes())return;
    if(Math.abs(p.ecart)>viewH*.03)face(Math.sign(p.ecart));
    KoreaGestes.joue(geste,!p.amie?'incline':Math.abs(p.ecart)<viewH*.18?'hoche':'salue');
  }
  // Une courte action jouée dans la pièce avant la suite de l'histoire : goûter un plat, tendre un cadeau.
  // Un appui ou une touche passe directement à la suite.
  function joueScene(nom,article,suite){
    closeSheet();
    if(!enGestes()||cafeSequence||transition||HongdaeBus.busy){suite();return;}
    const p=presence();
    // Pour offrir ou manger, il faut un peu de place entre elles. Elle recule d'un petit pas, sans se retourner.
    let recul=0;
    const place=viewH*(nom==='offre'?.25:.2);
    if(p&&currentShop.id!=='cafe'&&(nom==='offre'||Math.abs(p.ecart)<place)){
      const sens=Math.abs(p.ecart)>viewH*.02?Math.sign(p.ecart):player.dir,vise=clamp(p.x-sens*place,viewH*.12,activeWorldWidth()-viewH*.12);
      recul=clamp(vise-(player.x+player.w/2),-viewH*.24,viewH*.24);face(sens);
    }else if(p&&Math.abs(p.ecart)>viewH*.03)face(Math.sign(p.ecart));
    scenette={nom,article,recul,attente:0,suite};KoreaGestes.oublie(geste);resetKeys();
  }
  function finScene(){const s=scenette;if(!s)return;scenette=null;KoreaGestes.cesse(geste);geste.fin=null;s.suite();}
  function avanceScene(dt){
    const s=scenette;
    player.vx=player.vy=0;player.anim='idle';
    if(keys.left||keys.right||keys.up||keys.down){finScene();return;}
    if(Math.abs(s.recul)>.5){
      // Le corps recule d'un mouvement régulier, et chaque pied va se poser là où il sera, pas là où il était.
      const reste=Math.abs(s.recul),vise=Math.min(viewH*.15,Math.sqrt(2*viewH*.34*reste)+viewH*.004);
      s.allure=Math.min(vise,(s.allure||0)+viewH*.5*dt);
      const sens=Math.sign(s.recul),pas=sens*Math.min(reste,s.allure*dt);
      player.x+=pas;movement.chemin+=pas;s.recul-=pas;movement.glisse=sens*Math.min(Math.abs(s.recul),s.allure*.42);
    }else if(!geste.nom&&(s.attente+=dt)>.12&&(KoreaDemarche.posee(allure)||s.attente>.7))KoreaGestes.joue(geste,s.nom,{article:s.article,fin:finScene});
    finitSonPas(dt);movement.glisse=0;
  }
  // --- Les deux maisons où l'on sonne : palier.js décide de la porte et de l'habitant, ici Hana marche, sonne et parle -------------
  let chezQui=null,portraitsAttendus=0;
  // Tant que la personne n'est pas en train de rentrer, Hana reste devant la porte.
  const surPalier=()=>!!palier.etat.lieu&&palier.etat.phase!=='rentre';
  function sonne(shop){
    const m=palier.MAISONS[shop.id],R=KoreaRueCalme.moteur,elan=Math.abs(player.vx);
    if(palier.etat.lieu)return;
    chezQui=shop;portraitsAttendus=0;resetKeys();KoreaGestes.oublie(geste);
    palier.commence(shop.id,!!porteClose(shop));palier.but={x:R.monde(KoreaRueCalme.lieu[shop.id].X+m.hana[0]),ecart:R.pied(0,m.hana[1])-907};
    if(!palier.etat.absent){KoreaDialogue.prepare([shop.room.npc.name],clerkOf(shop));palier.resources(shop.id);}
    guideSes(true);trott.allure=elan;
  }
  function avancePalier(dt){
    const e=palier.etat,height=viewH*KoreaStreetLife.adultHeight;
    vers=null;player.vx=0;
    if(e.phase==='va'){if(guideHana(dt,palier.but,height,walkingSpeed(height))){face(-1);palier.phase('sonne');if(enGestes())KoreaGestes.joue(geste,'sonne',{fin:()=>{}});}return;}
    player.anim='idle';finitSonPas(dt);
    // La conversation est finie : elle s'incline, la personne rentre chez elle et referme sa porte.
    if(e.phase==='parle'){palier.phase('salue');if(enGestes())KoreaGestes.joue(geste,'incline',{fin:()=>{}});return;}
    // La porte ne s'ouvre que si le dessin de la personne est arrivé.
    if(e.phase==='attend'&&!e.absent&&palier.resources(e.lieu).some(i=>!i.complete)&&(portraitsAttendus+=dt)<6)return;
    vitPalier(dt,true);
  }
  function vitPalier(dt,devant=false){
    const e=palier.etat;if(!e.lieu||surPalier()!==devant)return;
    const x=shopWorldX(chezQui);
    palier.suit(dt,quoi=>{
      if(quoi==='sonnette')audio.sonnette(x);
      else if(quoi==='ouvre'||quoi==='ferme')audio.porte(quoi==='ouvre',x);
      else if(quoi==='parle'){faitConnaissance(chezQui);chapitre.bavarde(chezQui);}
      else if(quoi==='absent'){guideSes(false);toast(porteClose(chezQui)||'Personne ne répond.');}
    });
    if(devant&&e.phase==='rentre')guideSes(false);
  }
  // guide : Hana suit un chemin en longueur et en profondeur. Ses pieds restent où ils sont quand cela commence et quand cela finit.
  function guideSes(oui){
    if(!!movement.guide===oui)return;const x=player.x+player.w/2;
    if(oui)movement.chemin=x;else KoreaDemarche.decale(allure,x-movement.chemin,viewH*KoreaStreetLife.adultHeight/400);
    movement.guide=oui;
  }
  // --- La trottinette en location : trottinette.js dit comment elle roule --------------------------------------------------
  // On va droit au but, avec E ou un doigt : Hana loue et roule aussitôt, elle descend et marche aussitôt. Aucun geste à attendre.
  const DEBOUT=()=>T.VOIES[scene]-7-ground;
  function suisTrottinette(x,foot,voie){
    const l=HongdaeWeather.evening(lastFrame/1000);T.courant={nuit:l.night,gris:l.over,ecart:voie,voie:trott.voie||0,x,v:trott.v,pied:foot,mode:trott.mode,rangees:trott.rangees,garee:T.attache(trott)?null:chapitre.trottinette.place};
  }
  // Ce que Hana peut faire ici : reprendre la sienne, en louer une, ou rendre celle qu'elle conduit.
  function cibleTrottinette(){
    if(portraitIndex()!==4||!T.VOIES[scene]||transition||HongdaeBus.busy||!player.onGround||trott.arret)return null;
    const x=player.x+player.w/2,ici=chapitre.trottinette,place=ici.place,b=T.bornes[scene];
    if(trott.mode==='roule')return b&&T.pres(b,x)&&trott.rangees[scene].includes(0)?{x:b.x,borne:b,label:'Rendre la trottinette',muet:!trott.partie}:null;
    if(place?.scene===scene&&Math.abs(place.x-x)<60)return {x:place.x,label:'Reprendre'};
    if(b&&T.pres(b,x))return {x:b.x,borne:b,label:ici.louee?'Prendre une trottinette':KoreaCarnet.typo('Louer · '+(ici.due?KoreaCarnet.wons(ici.due):'gratuit'))};
    return null;
  }
  function loueTrottinette(){
    const ici=chapitre.trottinette,place=ici.place,rangee=trott.rangees[scene];
    if(ici.due>chapitre.bourse()){toast(KoreaCarnet.typo('Il te manque '+KoreaCarnet.wons(ici.due-chapitre.bourse())+' pour louer une trottinette aujourd’hui.'));return;}
    if(place?.scene===scene&&place.x>camera-60&&place.x<camera+viewW/Math.max(viewH/streetSpan,.01)+60){toast('Ta trottinette est garée juste à côté.');return;}
    if(!ici.louee){
      const prix=ici.loue();T.ecran={lieu:scene,etat:'ok'};trott.paye=1.8;
      if(prix){audio.touche('pieces',{vol:.6});toast(KoreaCarnet.typo('Trottinette à toi pour la journée · '+KoreaCarnet.wons(prix)));}else audio.touche('conseil',{vol:.7});
    }
    conseils.acquis('trottinette');
    // La plus proche du kiosque quitte sa place.
    rangee[Math.max(0,rangee.indexOf(1))]=0;monteTrottinette();
  }
  // Elle est dessus, prête à partir du côté où elle regarde.
  function monteTrottinette(){
    if(chapitre.trottinette.place)chapitre.trottinette.gare(null);
    Object.assign(trott,{mode:'roule',t:0,v:0,acc:0,elan:0,arret:false,partie:false,parapluie:0});Object.assign(trott.pied,{etape:'sol',appui:null,pos:[-11,T.TROTTOIR,0]});
    player.vx=0;movement.pivot=movement.weight=0;audio.geste('tissu',.7);audio.touche('declic',{vol:.7});
  }
  // Elle est à pied, juste à côté. borne : la trottinette y reprend la place libre la plus proche. Sinon, elle reste garée ici.
  function descendTrottinette(borne){
    const x=player.x+player.w/2;
    Object.assign(trott,{mode:'pied',v:0,acc:0,arret:false,ecart:DEBOUT()});player.vx=0;movement.monture=null;poseNeuve();
    audio.geste('tissu',.6);audio.touche('declic',{vol:.6});
    if(!borne){chapitre.trottinette.gare({scene,x,sens:player.dir});return;}
    const rangee=trott.rangees[scene];
    rangee[rangee.reduce((k,pris,i)=>pris||k>=0&&Math.abs(borne.places[k]-x)<=Math.abs(borne.places[i]-x)?k:i,-1)]=1;
  }
  function agitTrottinette(){
    if(trott.sans||scene==='interior')return false;
    const c=cibleTrottinette();
    if(trott.mode==='roule'){
      if(trott.arret)return true;
      const route=crossingHere();
      if(c)descendTrottinette(c.borne);
      // Elle fait ce que montrait l'étiquette : entrer, sonner, traverser, prendre le bus.
      else if(route&&!route.bout||nearestStreetShop()||HongdaeBus.pret(scene,player)){descendTrottinette();trott.sans=true;interact();trott.sans=false;}
      else trott.arret=true;
      return true;
    }
    if(!c)return false;
    if(c.borne)loueTrottinette();else monteTrottinette();
    return true;
  }
  // Elle va jusqu'à un point du trottoir, en longueur et en profondeur, à son pas.
  function guideHana(dt,{x,ecart},height,marche){
    const dx=x-player.x-player.w/2,dy=ecart-trott.ecart,reste=Math.hypot(dx,dy*4.6);
    const v=trott.allure=movement.approche(dt,reste,trott.allure||0,height),pas=v*dt,part=reste>.01?Math.min(1,pas/reste):1;
    if(Math.abs(dx)>5)face(Math.sign(dx));
    player.x+=dx*part;trott.ecart+=dy*part;player.anim=v?'walk':'idle';
    movement.lat+=((reste?Math.max(.35,Math.abs(dx)/reste):1)-movement.lat)*(1-Math.exp(-dt*12));movement.drive*=Math.exp(-dt*13);
    advancePose(dt,pas,height,marche,370);return !v;
  }
  function bougeTrottinette(dt){
    const x=player.x+player.w/2;
    trott.t+=dt;trott.sol=T.VOIES[scene];keys.jump=false;
    player.anim='idle';movement.weight=movement.pace=movement.drive=0;
    movement.pivot=Math.max(0,movement.pivot-dt);
    const entree=(keys.right?1:0)-(keys.left?1:0),suite=boutDeRue(Math.abs(trott.v)>20?Math.sign(trott.v):entree);
    // Au bout de la rue, si elle a encore de l'élan, elle passe : elle ne s'arrête jamais net.
    if(suite?.passage){trott.arret=false;player.vx=trott.v;changeStreet(suite,true);return;}
    const {debut=0,fin}=T.limites[scene],large=activeWorldWidth();
    const {v,tourne}=T.conduit(trott,{dt,entree,x,sens:player.dir,pivote:movement.pivot>0,debut:debut||-1e9,fin:fin?large+fin:1e9});
    if(tourne)face(tourne);
    // Elle vient de monter : l'étiquette attend qu'elle ait roulé un peu, ou deux secondes.
    if(Math.abs(v)>80||trott.t>2)trott.partie=true;
    const avant=player.x;player.x=clamp(player.x+v*dt,streets[scene]?.walkStart??0,large-player.w);player.vx=player.x===avant?0:v;if(v&&!player.vx)trott.v=0;
    // Le livreur traverse le trottoir : elle passe derrière lui, ou devant, sans à-coup.
    const loin=scene==='street'?[0,.18,.36].map(t=>KoreaCourier.playerLane(x+v*t,trott.sol)-trott.sol).reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a):0,vise=Math.min(4,loin);
    trott.devie+=clamp(vise-trott.devie,-150*dt,150*dt);
    // Au bout de la rue résidentielle, elle descend avant le panneau et continue à pied.
    if(debut&&entree<0&&!trott.v&&x<=debut+4&&scene==='residential')trott.arret=true;
    if(trott.arret&&Math.abs(trott.v)<1&&trott.pied.etape==='sol')descendTrottinette();
  }
  // Ce qui change doucement, même quand elle ne conduit pas : la vue, le parapluie, la place qu'on lui laisse.
  function suitTrottinette(dt){
    // Dès qu'elle part ailleurs, à pied, elle quitte le bord du trottoir.
    if(trott.lieu!==scene){trott.lieu=scene;if(!T.attache(trott))trott.ecart=0;}
    else if(transition&&!T.attache(trott))trott.ecart*=Math.exp(-dt*3.5);
    const dessus=T.attache(trott),glisse=(v,cible,rythme)=>v+(cible-v)*(1-Math.exp(-dt*rythme));
    trott.vue=glisse(trott.vue,trott.mode==='roule'?Math.sign(trott.v)*smooth(Math.abs(trott.v)/520):0,1.5);if(Math.abs(trott.vue)<.0005)trott.vue=0;
    trott.voie=clamp((trott.voie||0)+(dessus?2.4:-2.4)*dt,0,1);
    trott.parapluie=clamp(trott.parapluie+(dessus?-3.4:2.2)*dt,0,1);
    movement.monture=dessus?T.corps(trott,lastFrame/1000):null;
    // La borne montre la coche un instant.
    if(trott.paye&&(trott.paye=Math.max(0,trott.paye-dt))===0)T.ecran=null;
    // La borne se regarnit quand personne ne la regarde : une place libre, deux trottinettes.
    for(const [lieu,b] of Object.entries(T.bornes))if(lieu!==scene||Math.abs(b.x-player.x)>viewW)trott.rangees[lieu]=T.garnie();
    // Une autre silhouette choisie dans les réglages : elle continue à pied.
    if(trott.mode!=='pied'&&portraitIndex()!==4){Object.assign(trott,T.creer());T.ecran=null;movement.monture=null;poseNeuve();}
    // Mal garée, elle retourne à la borne dès qu'on ne la voit plus.
    const place=chapitre.trottinette.place;
    if(place&&!dessus&&!T.permis(place.scene,place.x)&&(place.scene!==scene||Math.abs(place.x-player.x)>viewW))chapitre.trottinette.gare(null);
  }
  function update(dt) {
    suitTrottinette(dt);
    player.idle += dt;
    animeGestes(dt);vitDedans(dt);suitPorte(dt);if(!menu.open)vitPalier(dt);
    if(!menu.open&&!sheet.classList.contains('open')&&!transition?.bus){
      HongdaeBus.advance(dt,scene,player,movement,(to,arrive)=>{
        resetKeys();
        startTransition({district:streets[to],bus:true},()=>{scene=to;arrive();if(cafePending())refreshTrackedQuest();canvas.setAttribute('aria-label',streets[to]?.title||'Rue de Hongdae explorable')});
        transition.bus=true;
      },ground,!!transition?.crossing,trafficNow());
    }
    if(HongdaeBus.busy&&!transition)return;
    if (transition||menu.open||sheet.classList.contains('open')) {
      vers=null;player.vx = 0; if(scene==='interior')player.vy=0; player.anim = 'idle';
      if(!transition&&T.attache(trott)){trott.v=0;trott.pied.appui=null;trott.pied.etape='sol';}
      else if(!transition&&!cafeSequence&&!HongdaeBus.busy)finitSonPas(dt);
      updateTransition(dt); return;
    }
    if(scenette){avanceScene(dt);updateTransition(dt);return;}
    if(surPalier()){avancePalier(dt);updateTransition(dt);return;}
    // Keep acceleration, jump height and foot contacts stable on slower screens.
    if(scene==='interior'&&currentShop?.id==='cafe'&&stepCafe(dt)){updateTransition(dt);return;}
    const steps=Math.ceil(dt*120);
    for(let i=0;i<steps&&!transition;i++)movePlayer(dt/steps);
    updateTransition(dt);
  }
  // She is always seen from the side. On foot she turns round at once, from one image to the next.
  // The kick scooter takes a moment: the drawing narrows, then opens on the other side.
  // Crossing the road and boarding the bus own their front and back views.
  const PIVOT=.24;
  movement.moitie=PIVOT/2;
  function face(dir){
    if(dir===player.dir)return;
    // On the scooter, changing her mind halfway plays the same turn backwards.
    movement.pivot=T.attache(trott)?PIVOT-movement.pivot:0;player.dir=dir;
  }
  function steer(dt,dx,depth,oldSpeed,speed){
    const distance=Math.hypot(dx,depth),frein=allure.frein;
    // Running, she plants a foot and brakes first: her body turns as it comes to a halt.
    if(frein?.virage){
      if(!frein.tourne&&frein.fin-frein.t<=1/60){frein.tourne=true;face(-player.dir);}
    }else if(dx)face(Math.sign(dx));
    const accel=clamp((speed-oldSpeed)/(dt*viewH*2.35),-1,1);
    movement.drive+=(accel-movement.drive)*(1-Math.exp(-dt*13));
    // Share of the way that goes sideways: 1 along the street, 0 straight up or down a room.
    movement.lat+=((distance?Math.abs(dx)/distance:1)-movement.lat)*(1-Math.exp(-dt*(distance?18:4)));
    movement.turn*=Math.exp(-dt*29);
    if(movement.turn<.02){movement.turn=0;movement.back=false}
  }
  function movePlayer(dt) {
    let running = keys.run || !!(sprintHold && keys[sprintHold.action]);
    if (scene !== 'interior') {
      if(trott.mode!=='pied'){bougeTrottinette(dt);return;}
      const input = (keys.right ? 1 : 0) - (keys.left ? 1 : 0),suite=boutDeRue(input);
      if(suite){changeStreet(suite,true);return;}
      const height=viewH*window.KoreaStreetLife.adultHeight;
      const walkSpeed=walkingSpeed(height);
      const speed=running?370:walkSpeed,oldSpeed=Math.abs(player.vx);
      // In the air she keeps her momentum. On the ground she speeds up and brakes over a step.
      if(player.onGround)player.vx=KoreaDemarche.pilote(allure,{x:player.vx,y:0},{x:input*speed,y:0},
        {marche:walkSpeed,course:370,k:height/400,dt,pivote:movement.pivot>0}).x;
      else if(input)player.vx+=(input*speed-player.vx)*(1-Math.exp(-dt*5));
      const nextX = clamp(player.x + player.vx * dt, streets[scene]?.walkStart??0, activeWorldWidth() - player.w);
      const dx=nextX-player.x,traveled=Math.abs(dx);
      player.x=nextX;
      // En s'éloignant de la trottinette, elle revient au milieu du trottoir, pas à pas.
      if(trott.ecart){trott.ecart*=Math.exp(-traveled/42);if(Math.abs(trott.ecart)<.15)trott.ecart=0;}
      if(!traveled)player.vx=0;
      steer(dt,dx,0,oldSpeed,Math.abs(player.vx));
      const airborne=!player.onGround;
      if (keys.jump && player.onGround) { player.vy = -viewH * 1.0; player.onGround = false; keys.jump = false; }
      player.vy += viewH * 2.7 * dt;
      player.y += player.vy * dt;
      if (player.y + player.h >= ground) { player.y = ground - player.h; player.vy = 0; player.onGround = true; }
      player.anim = traveled ? (Math.abs(player.vx)>walkSpeed*1.35 ? 'run' : 'walk') : 'idle';
      if(airborne&&player.onGround)audio.landing(HongdaeWeather.evening(lastFrame/1000).damp);
      advancePose(dt,traveled,height,walkSpeed,370,airborne&&player.onGround,running&&!!input);
    } else {
      // Dans une pièce comme dans la rue, Hana marche sur une seule ligne : celle de l'entrée, ou celle du bar au café.
      let ix=(keys.right?1:0)-(keys.left?1:0);
      // Une flèche rend aussitôt la main au joueur.
      if(ix)vers=null;
      else if(vers){const va=guide(dt);if(!va)return;({ix,vite:running}=va);}
      const stature=pasSelon(),walkSpeed=walkingSpeed(stature),runSpeed=walkSpeed*1.72,oldSpeed=Math.abs(player.vx);
      player.vx=KoreaDemarche.pilote(allure,{x:player.vx,y:0},{x:ix*(running?runSpeed:walkSpeed),y:0},
        {marche:walkSpeed,course:runSpeed,k:stature/400,dt,pivote:movement.pivot>0}).x;
      const x=player.x+player.w/2,foot=player.y+player.h,dx=enVolume().move(x,foot,x+player.vx*dt,foot).x-x,moved=Math.abs(dx);
      player.x+=dx;player.vy=0;if(!dx)player.vx=0;
      steer(dt,dx,0,oldSpeed,Math.abs(player.vx));player.onGround=true;
      player.anim=moved>.02?(moved/dt>walkSpeed*1.35?'run':'walk'):'idle';
      advancePose(dt,moved,stature,walkSpeed,runSpeed,false,running&&!!ix);
    }
  }
  const trafficNow=()=>HongdaeWeather.trafficTime(lastFrame/1000);
  const smooth=a=>{a=clamp(a,0,1);return a*a*(3-2*a)};
  // Ce passage finit-il par une vue de face ou de dos : la route de Hongdae, le grand escalier ?
  const deFace=walk=>walk.passage?!!walk.passage.entre.escalier:!streets[scene];
  // De côté, elle arrive en marchant : on lui rend la main sans l'arrêter, et elle finit son pas comme d'habitude.
  function vitesseArrivee(walk){
    if(reducedMotion.matches||deFace(walk))return 0;
    if(!walk.passage)return walkingSpeed(viewH*KoreaStreetLife.adultHeight);
    const sens=Math.sign(walk.pavement-walk.passage.entre.bord+player.w/2);
    if(walk.elan&&(walk.tenu||T.attache(trott)))return walk.elan*sens;
    return T.attache(trott)?0:walkingSpeed(viewH*KoreaStreetLife.adultHeight)*sens;
  }
  function endCrossing(){
    if(!transition?.crossing?.passage)KoreaCrossing.release(trafficNow());
    stage.classList.remove('crossing');
    movement.turn=movement.depth=0;movement.back=false;
    if(!transition?.crossing||deFace(transition.crossing))poseNeuve();
    player.anim='idle';movement.mesure=1;
  }
  function waitForRoad(dt){
    const tr=transition,walk=tr.crossing;
    const time=lastFrame/1000;
    HongdaeWeather.advance(time);
    const safe=!!walk.passage||KoreaCrossing.ready(time,trafficNow(),worldW,streets.residential);
    walk.elapsed+=dt;
    const height=viewH*KoreaStreetLife.adultHeight,marche=walkingSpeed(height),reste=walk.center-player.x;
    walk.v=movement.approche(dt,Math.abs(reste),walk.v,height);
    if(Math.abs(reste)>5&&walk.v)face(Math.sign(reste));
    const distance=walk.v*dt;player.x+=distance*(Math.sign(reste)||1);
    player.anim=walk.v?'walk':'idle';
    advancePose(dt,distance,height,marche,370);
    if(!safe||walk.v)return;
    tr.phase='out';tr.time=0;walk.phase=player.walk;
    if(!walk.passage&&!streets[scene])audio.crossing();
  }
  function depthStep(dt=0){
    const tr=transition,walk=tr.crossing;
    if(!walk||tr.phase==='wait'||reducedMotion.matches)return;
    if(walk.passage){pasDePassage(tr,walk,dt);return;}
    const u=clamp(tr.time/transitionLength(),0,1);
    movement.mesure=1;movement.pivot=0;movement.back=false;
    // The residential side is a lateral walk beneath the wooden arrow.
    // Keep both feet at pavement level and drive the gait by stride length.
    if(tr.phase==='in'){
      const last=player.x,height=viewH*KoreaStreetLife.adultHeight;
      player.x=walk.edge+(walk.pavement-walk.edge)*u;player.dir=1;
      movement.depth=movement.turn=0;
      player.anim='walk';
      const distance=Math.abs(player.x-last);
      if(distance<height)advancePose(dt,distance,height,walkingSpeed(height),370);
      return;
    }
    const progress=(u<.24?u*u/.48:u-.12)/.88;
    movement.depth=149*progress;
    // Elle s'est arrêtée à deux pas du milieu du passage : elle s'y remet en traversant.
    player.x+=(walk.center-player.x)*smooth(u/.4);
    movement.turn=u>.004?1:0;
    movement.weight=smooth(u/.21);
    player.anim=movement.weight>.08?'walk':'idle';
    player.walk=walk.phase+progress*1.35*Math.PI*2;
  }
  // Passer d'une rue à l'autre par un bout, monter ou descendre le grand escalier : aucune route à traverser, aucune attente.
  // Sur le côté, Hana marche à sa vitesse. Dans l'escalier, on la voit de dos en montant, de face en descendant.
  const ESCALIER={duree:4.2,part:.66,foulee:1.72};
  function pasDePassage(tr,walk,dt){
    const entree=tr.phase==='in',voie=entree?walk.passage.entre:walk.passage.sort,height=viewH*KoreaStreetLife.adultHeight;
    const u=clamp(tr.time/transitionLength(),0,1),p=entree?1-u:u,elan=!entree&&walk.elan||entree&&(walk.tenu||T.attache(trott)&&walk.elan);
    // De côté, elle arrive sans ralentir : c'est le jeu normal qui finit son pas. Dans l'escalier, elle ralentit en haut et en bas.
    const avance=elan||entree&&!voie.escalier?p:(p<.24?p*p/.48:p-.12)/.88;
    movement.depth=movement.pivot=0;movement.mesure=1;
    if(voie.escalier){
      const loin=ESCALIER.part*avance;walk.montee=KoreaPlayground.chemin(loin);
      movement.turn=p>.004?1:0;movement.back=!entree;movement.weight=smooth(p/.12);
      player.anim=movement.weight>.08?'walk':'idle';
      // Deux marches par pas : le pied tombe à chaque demi-tour de la foulée.
      const metres=KoreaPlayground.escalier.fond*(entree?ESCALIER.part-loin:loin);
      player.walk=walk.phase+metres/ESCALIER.foulee*Math.PI*2;
      return;
    }
    walk.montee=null;movement.turn=0;movement.back=false;
    const bord=voie.bord-player.w/2,la=entree?walk.pavement:walk.center,last=player.x;
    player.x=la+(bord-la)*avance;
    const sens=Math.sign(entree?la-bord:bord-la);if(entree)player.dir=sens;else face(sens);
    if(T.attache(trott)){player.anim='idle';trott.sol=T.VOIES[scene]||trott.sol;T.file(trott,{dt,distance:Math.min(60,Math.abs(player.x-last)),sens,vitesse:walk.elan||0});return;}
    const marche=walkingSpeed(height),court=elan&&walk.elan>marche*1.35;
    player.anim=court?'run':elan||entree||smooth(p/.24)>.08?'walk':'idle';
    const distance=Math.abs(player.x-last);
    if(distance<height)advancePose(dt,distance,height,marche,370,false,court);
  }
  function dureePassage(){
    const walk=transition.crossing,entree=transition.phase==='in',voie=entree?walk.passage.entre:walk.passage.sort;
    if(voie.escalier)return ESCALIER.duree;
    const loin=Math.abs(voie.bord-player.w/2-(entree?walk.pavement:walk.center)),marche=walkingSpeed(viewH*KoreaStreetLife.adultHeight);
    // Dans l'élan, elle garde sa vitesse. Si la touche est relâchée en route, elle finit d'entrer en marchant.
    if(walk.elan&&(!entree||walk.tenu||T.attache(trott)))return Math.max(.12,loin/Math.max(marche,walk.elan));
    return entree?loin/marche:clamp(loin/(.88*marche),.7,3.2);
  }
  // En arrivant dans le quartier résidentiel, le temps d'aller du bord jusqu'à la flèche à son pas.
  const dureeTrottoir=()=>Math.abs(transition.crossing.pavement-transition.crossing.edge)/walkingSpeed(viewH*KoreaStreetLife.adultHeight);
  // Les touches ou les doigts encore posés, dans le sens où elle avance.
  const encoreTenue=sens=>[...heldKeys.values(),...heldPointers.values()].some(h=>h.action===(sens<0?'left':'right'));
  function prendPassage(route,seule){
    const elan=seule?Math.abs(player.vx):0;
    const next=streets[route.to],vitesse=walkingSpeed(viewH*KoreaStreetLife.adultHeight),large=KoreaPlayground.escalier.bas-1.6;
    const center=route.sort.escalier?clamp(player.x,KoreaPlayground.monde(-large)-player.w/2,KoreaPlayground.monde(large)-player.w/2):player.x;
    const walk={passage:route,elapsed:0,v:0,center,start:player.x,phase:player.walk,pavement:route.arrival-player.w/2,elan:elan&&Math.max(elan,vitesse),seule};
    resetKeys(seule);stage.classList.add('crossing');
    startTransition({district:next},()=>{
      scene=route.to;player.x=walk.pavement;player.y=ground-player.h;player.vy=0;player.onGround=true;
      canvas.setAttribute('aria-label',next?.title||'Rue de Hongdae explorable');
      resetKeys(seule);poseNeuve();walk.phase=player.walk;walk.tenu=!!walk.elan&&!route.entre.escalier&&encoreTenue(route.bout);
      if(cafePending())refreshTrackedQuest();
    },walk);
    // Personne à laisser passer, rien à viser : elle ne marque aucun arrêt.
    if(walk.elan&&transition)transition.phase='out';
  }
  function transitionLength(){
    if(!reducedMotion.matches&&transition?.crossing?.passage)return dureePassage();
    return reducedMotion.matches ? .15 : transition?.crossing ? streets[scene]?dureeTrottoir():1.47 : scene==='street' ? .46 : .25;
  }
  function updateTransition(dt) {
    if (!transition) return;
    if(transition.phase==='wait'){waitForRoad(dt);return}
    transition.time += dt;
    if(transition.crossing){
      HongdaeWeather.advance(lastFrame/1000);
      if(!transition.crossing.passage)KoreaCrossing.ready(lastFrame/1000,trafficNow(),worldW,streets.residential);
      depthStep(dt);
    }
    if (transition.phase === 'out' && transition.time >= transitionLength()) {
      if(!transition.loading.ready)return;
      transition.apply(); transition.phase = 'in'; transition.time = 0;
      if(transition.crossing)depthStep();
    } else if (transition.phase === 'in' && transition.time >= transitionLength()) {
      const walk=transition.crossing,vitesse=walk?vitesseArrivee(walk):0;
      if(walk)endCrossing();
      transition.loading.close();
      transition = null;
      if(walk)reprend(vitesse);
    }
  }

  function startTransition(destination, apply, crossing=null) {
    if (transition) return;
    // La porte automatique du café s'entend quand elle s'ouvre : voir suitPorte.
    const porte=!crossing&&!destination.bus&&(destination.shop?.id||currentShop?.id);if(porte&&(!KoreaPieces[porte]||KoreaPieces[porte].fixe||destination.shop?.parent||currentShop?.parent))audio.door(destination.shop?.parent?destination.shop.id:porte);
    audio.prepareMusic(destination.district?destination.district.musique||'residential':destination.shop?.id);
    const loading=loader.travel(destination,()=>{
      if(destination.bus){HongdaeBus.cancel();player.y=ground-player.h;player.anim='idle';poseNeuve();movement.turn=0;movement.back=false}
      if(crossing){player.x=crossing.start;endCrossing()}
      transition=null;resetKeys();
    });
    if(palier.etat.lieu){palier.oublie();guideSes(false);}
    transition = { loading, apply, crossing, vers:destination.shop?.id, phase: crossing?'wait':'out', time: 0 };
  }
  // Arrivée de l'autre côté, elle continue si la touche est toujours enfoncée.
  function reprend(vitesse){
    for(const h of [...heldKeys.values(),...heldPointers.values()])if(h.action!=='jump')setKey(h.action,true);
    if(vitesse)player.vx=vitesse;
  }
  function changeStreet(route,seule=false){
    if(route.passage)return prendPassage(route,seule);
    const next=streets[route.to];
    // Si sa trottinette est garée là, elle traverse juste à côté.
    const garee=chapitre.trottinette.place,gene=garee?.scene===scene&&Math.abs(garee.x-route.x)<105;
    const center=(gene?garee.x+(garee.x>route.x?-105:105):route.x)-player.w/2;
    // Elle marche jusqu'au passage piéton, puis se tourne vers la route.
    const walk={elapsed:0,center,start:player.x,seule,v:player.vx*(center-player.x)<0?0:Math.abs(player.vx)};
    walk.pavement=route.arrival-player.w/2;
    walk.edge=next.entryX-player.w/2;
    resetKeys(seule);
    KoreaCrossing.request(trafficNow());
    stage.classList.add('crossing');
    startTransition({district:next},()=>{
      scene=route.to;
      player.x=route.arrival-player.w/2;
      player.y=ground-player.h;
      player.vy=0;player.onGround=true;player.dir=1;
      canvas.setAttribute('aria-label',next.title);
      resetKeys(seule);poseNeuve();if(cafePending())refreshTrackedQuest();
    },walk);
  }

  const heldPointers=new Map(), heldKeys=new Map();
  let lastTap=null,sprintHold=null;
  function pressDirection(action,source,event){
    const direction=action==='left'||action==='right';
    const start=event.timeStamp;
    const hold={action,source,start,direction};
    if(direction){
      if(lastTap?.action===action&&lastTap.source===source&&start-lastTap.end<=310&&!keys[action]){
        sprintHold=hold;
      }
      lastTap=null;
    }
    setKey(action,true);
    return hold;
  }
  function releaseDirection(hold,event){
    if(hold.direction){
      const ended=event.type==='keyup'||event.type==='pointerup';
      lastTap=ended&&sprintHold!==hold&&event.timeStamp-hold.start<=310
        ? {action:hold.action,source:hold.source,end:event.timeStamp}:null;
      if(sprintHold===hold)sprintHold=null;
    }
    releaseControl(hold.action);
  }
  // garde : d'une rue à l'autre, on se souvient des touches encore enfoncées. Voir reprend.
  function resetKeys(garde) {
    if(garde!==true){
      heldPointers.clear();
      heldKeys.clear();
      sprintHold=null;
    }
    lastTap=null;
    // The upper body and the feet settle on their own: see finitSonPas.
    movement.turn=movement.depth=movement.drive=movement.pivot=0;movement.back=false;
    landingTime=1;
    for (const key of Object.keys(keys)) keys[key] = false;
    player.vx=0;
    if(scene==='interior')player.vy=0;
    document.querySelectorAll('.pad.down').forEach(button => button.classList.remove('down'));
  }

  // Après la danse, ceux qui sont devant la scène ne sont plus chez eux. Voir fete.js.
  const porteClose=shop=>shop.id==='arcade'?KoreaFete.parti('troupe')&&'Le studio est fermé : toute la troupe est au Playground.'
    :KoreaFete.parti(clerkOf(shop))&&(shop.sonne?'Personne ne répond : ':'C’est fermé : ')+shop.room.npc.name+' est au Playground.';
  const motDePorte=shop=>shop.sonne?'Sonner':porteClose(shop)?'Fermé':'Entrer';
  function enterShop(shop) {
    if(shop.id==='arcade')for(const d of DreamStudio.dancers)KoreaTetes.danseuse(d.name);
    KoreaDialogue.prepare(shop.id==='arcade'?DreamStudio.dancers.map(d=>d.name):[shop.room.npc.name],clerkOf(shop));
    returnScene=scene;returnStreetX = clamp(shopWorldX(shop) - player.w / 2, 0, activeWorldWidth() - player.w);
    startTransition({shop,room:enVolume(shop).P.image('murs'),extra:roomAssets(shop.id)}, () => {
      cafeSequence=null; currentShop = shop; scene = 'interior'; if(shop.id==='cafe')stage.classList.add('sakura-room'); refreshTrackedQuest();
      player.vx = 0; player.vy = 0; player.onGround = true; stage.classList.add('inside'); resetKeys();poseNeuve();
      // Elle est tout de suite à l'intérieur, et le joueur la dirige aussitôt. La porte se referme derrière elle.
      const V=enVolume();V.reset(true);placeDedans(...V.entree);player.dir=V.miroir?-1:1;
      entreDans(shop);
    });
  }

  // La porte 104, dans un sens ou dans l'autre. Hana reste dans la résidence : la rue garde sa place.
  function changePiece(shop,sens){
    const V=enVolume(shop);
    KoreaDialogue.prepare(shop.room.npc?[shop.room.npc.name]:[],clerkOf(shop));
    startTransition({shop,room:V.P.image('murs'),extra:roomAssets(shop.id)},()=>{KoreaInterieurs.sort(lastFrame/1000);poseDans(shop,V.chambre||V.entree[0],sens);});
  }
  function poseDans(shop,X,sens){
    const V=enVolume(shop);currentShop=shop;refreshTrackedQuest();
    player.dir=sens;player.vx=player.vy=0;player.onGround=true;
    V.reset(false);placeDedans(X,V.entree[1]);
    resetKeys();poseNeuve();entreDans(shop);
  }
  let premierBus=false;
  function exitShop() {
    if(currentShop?.parent){changePiece(venues.find(v=>v.id===currentShop.parent),-1);return;}
    startTransition({district:streets[returnScene]}, () => {
      KoreaInterieurs.sort(lastFrame/1000);videEtiquettes();cafeSequence=null; scene = returnScene; currentShop = null; stage.classList.remove('sakura-room'); refreshTrackedQuest(); player.x = returnStreetX; player.y = ground - player.h;
      player.vx = 0; player.vy = 0; player.onGround = true; stage.classList.remove('inside'); resetKeys();poseNeuve();
      // Le premier matin, le bus arrive pendant que Hana marche vers l'arrêt, et il l'attend un peu.
      if(scene==='residential'&&auReveil()&&!premierBus){premierBus=true;HongdaeBus.rendezvous(9,24);}
    });
  }

  const sheetModes=['dialogue','vn-pret','vn-recit','studio-rhythm','style-fitting','atelier-ouvert','grand-soir','en-chant','bilan-ouvert','bureau-ouvert','telephone-ouvert'];
  // bruit : le papier qu'on entend quand la fiche s'ouvre. Une conversation s'ouvre sans bruit.
  function openSheet(title, tag, body, actions = [], bruit = 'feuille') {
    if(title&&!sheet.classList.contains('open'))HongdaeAudio.touche(bruit);
    DreamStudio.stop();KoreaAteliers.stop();KoreaDialogue.ferme();bureau.ferme();telephone?.ferme();
    clearTimeout(toastTimer);$('#toast').classList.remove('show');cacheAccomplie();
    sheet.classList.remove(...sheetModes);
    resetKeys();
    $('#sheetTitle').textContent = title;capitales($('#sheetTitle'));
    $('#sheetTag').textContent = tag;
    $('#sheetBody').innerHTML = body;
    const box = $('#sheetActions'); box.innerHTML = '';
    for (const [label, action] of actions) {
      const button = document.createElement('button'); button.textContent = label;
      if (!box.childElementCount) button.className = 'primary';
      button.addEventListener('click', () => {
        if(action?.cafeAction){closeSheet();if(action.cafeAction==='coffee')startCoffee();else startSeat(action.cafeAction);return;}
        if (action?.customize) { closeSheet(); openCustomize(); return; }
        closeSheet();
        if (typeof action === 'string') toast(action);
        else if (action?.message) toast(action.message);
      });
      box.appendChild(button);
    }
    ouvreFiche();
  }
  function ouvreFiche(){
    sheet.classList.add('open');stage.inert=true;
    // Au clavier, la fiche prend la main dès que ses boutons sont en place.
    setTimeout(()=>{
      if(!sheet.classList.contains('open')||KoreaDialogue.actif||sheet.contains(document.activeElement))return;
      ($('#sheetActions .primary:not(:disabled)')||sheet.querySelector('[role="tab"][aria-selected="true"]')||$('#closeSheet')).focus({preventScroll:true});
    },0);
  }

  function closeSheet() {
    DreamStudio.stop();KoreaAteliers.stop();KoreaDialogue.ferme();bureau.ferme();telephone?.ferme();sheet.classList.remove('open',...sheetModes);stage.inert=false;afficheEtat();
    if(!welcome.hidden){titre.rafraichit();titre.reprend();}
  }

  function interact() {
    if (transition || menu.open || !welcome.hidden || sheet.classList.contains('open')) return;
    vers=null;
    if(cafeSequence){if(cafeSequence.phase==='seated')standCafe();return;}
    if(scenette){finScene();return;}
    if(palier.etat.lieu){palier.etat.presse=true;return;}
    if(HongdaeBus.busy)return;
    if(agitTrottinette())return;
    if(HongdaeBus.board(scene,player)){conseils.acquis('bus');resetKeys();return}
    const route=crossingHere();
    if(route?.stage)return chapitre.entrer();
    if(route?.cat)return chapitre.approcher();
    if(route)return changeStreet(route);
    if (scene !== 'interior') {
      const shop = nearestStreetShop();
      if(shop)conseils.utilise();
      if(shop?.sonne)sonne(shop);
      else if (shop) {const absent=porteClose(shop);if(absent)toast(absent);else enterShop(shop);} else toast('Approche-toi de l’un des commerces pour entrer.');
      return;
    }
    const target = nearestInteriorTarget();
    if (!target) { toast(currentShop.room.npc?`${currentShop.room.npc.name} est là : approche-toi pour lui parler.`:'Approche-toi de l’armoire, du bureau ou de la porte.'); return; }
    utilise(target);
  }
  // Tout ce qu'on peut faire dans une pièce : la touche E, l'étiquette et le clic passent par ici.
  function utilise(target){
    // Chez Minji et chez Jun, la caisse, c'est la personne qui s'en occupe : l'étiquette dit déjà « Parler à ».
    if(auComptoir(target)&&currentShop.id!=='cafe')target=pourEtiquette(target);
    conseils.utilise();
    if (target.type === 'exit') { exitShop(); return; }
    if(target.type==='npc')faitConnaissance();
    if(currentShop.id==='cafe'&&(interactCafeTutorial(target)||interactSakuraExtra(target)))return;
    if(currentShop.id==='arcade'&&target.type==='npc'){interactStudio(target.npc);return;}
    if(currentShop.id==='fashion'&&interactFestivalCostumes(target))return;
    // Sodam Residence : la porte 104, puis la chambre de Hana.
    const usage={porte:()=>changePiece(KoreaSodam.chambre,1),lit:openFestivalRest,armoire:ouvreArmoire,bureau:bureau.ouvre}[target.prop?.type];
    if(usage&&(currentShop.parent||currentShop.id===KoreaSodam.chambre.parent)){usage();return;}
    if(chapitre.rencontre(target))return;
    if(target.prop?.questId&&!story.completed.includes(target.prop.questId)&&!availableJournalMissions().some(m=>m.id===target.prop.questId)){openSheet(target.prop.name,'EXPLORATION','<p>Tu pourras retrouver cette activité lorsque les préparatifs auront avancé.</p>');return;}
    const prop = target.prop;
    if(prop.customize)openSheet(prop.name,currentShop.name.toUpperCase(),`<p>${prop.description}</p>`,[[prop.action,{customize:true}],['Fermer',{}]]);
    // Une chose que l'on regarde seulement : ce que Hana en pense.
    else if(prop.description)openSheet(prop.name,currentShop.name.toUpperCase(),`<p>${prop.description}</p>`,[['Fermer',{}]]);
  }

  // Cafe tutorial: only a complete conversation awards the existing cafe quest.
  function interactCafeTutorial(target){
    const type=target.prop?.type;
    if(!cafePending()){
      if(target.type!=='npc'&&type!=='counter')return false;
      if(festivalNeedsBriefing()){openFestivalBriefing();return true;}
      dialogue('Yuna',chapitre.parole('Yuna')||'Installe-toi, la table sous la fresque est à toi.');
      for(const [label,action] of [...chapitre.propositions('Yuna'),...chapitre.vente(currentShop)])studioButton(label,action);
      studioButton('À bientôt',closeSheet);
      return true;
    }
    if(target.type==='npc'||type==='counter'){
      if(cafeTutorial.stage==='dialogue'){
        studioTalk('Yuna','Retrouvons-nous à la table sous la fresque.',closeSheet,'J’arrive',{humeur:'sourire'});
      }else if(cafeTutorial.order)openCafeMenu();
      else greetAtCafe();
      return true;
    }
    if(type==='table'){
      if(!cafeTutorial.order){
        openSheet('Table sous la fresque','SAKURA CAFÉ','<p>Commande d’abord ton petit-déjeuner auprès de Yuna.</p>');
      }else{
        cafeTutorial.stage='dialogue';
        saveCafeTutorial();
        startSeat('table',openCafeDialogue);
      }
      return true;
    }
    return false;
  }

  function interactSakuraExtra(target){
    const type=target.prop?.type;
    if(type==='bar-passage'){startPassage();return true;}
    if(type==='practice'){
      openSheet('Poste barista','ENTRAÎNEMENT LIBRE','<p>Place le porte-filtre, lance l’extraction et observe la mousse du lait. Yuna reste près de toi pour te guider.</p>',[['Préparer un espresso',{cafeAction:'coffee'}],['Fermer',{}]]);
      return true;
    }
    if(type==='table'||type==='lounge'||type==='window-seat'){
      openSheet(target.prop.name,'SAKURA CAFÉ','<p>'+target.prop.description+'</p>',[['S’asseoir',{cafeAction:type}],['Repartir',{}]]);
      return true;
    }
    return false;
  }

  function greetAtCafe(){studioTalk('Yuna','Salut Hana ! Tu prends quoi aujourd’hui ?',openCafeMenu,'Regarder la carte',{humeur:'rire'});}
  function openCafeMenu(){
    let selected=cafeTutorial.order;
    const cards=cafeMenu.map(meal=>`<button type="button" class="cafe-meal" data-meal="${meal.id}" aria-pressed="${selected===meal.id}">
      <span class="cafe-meal-photo" style="--meal-position:${meal.position}" aria-hidden="true"></span>
      <span class="cafe-meal-copy"><strong>${meal.name}</strong><span class="meal-ko" lang="ko">${meal.ko}</span><span class="meal-description">${meal.description}</span></span>
    </button>`).join('');
    openSheet('Sakura Café','PETIT-DÉJEUNER',`<div class="cafe-menu"><div class="cafe-meals" role="group" aria-label="Choisir le petit-déjeuner">${cards}</div></div>`);
    const confirm=document.createElement('button');
    confirm.type='button';confirm.className='primary';confirm.textContent='Commander';confirm.disabled=!selected;
    const meals=$('#sheetBody').querySelectorAll('[data-meal]');
    meals.forEach(button=>button.addEventListener('click',()=>{
      selected=button.dataset.meal;
      meals.forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.meal===selected)));
      confirm.disabled=false;
    }));
    confirm.addEventListener('click',()=>{
      if(!cafeMenu.some(meal=>meal.id===selected))return;
      cafeTutorial={order:selected,stage:'table',line:0};
      saveCafeTutorial();
      studioTalk('Yuna','Installe-toi à la table sous la fresque, je t’apporte ta commande.',closeSheet,'Merci Yuna !',{humeur:'sourire'});
    });
    $('#sheetActions').appendChild(confirm);
  }

  function openCafeDialogue(){
    if(!cafePending()||!cafeTutorial.order)return;
    const index=cafeTutorial.line;
    const [speaker,line,humeur]=cafeLines[index];
    studioTalk(speaker,line,()=>{
      if(index!==cafeTutorial.line||!cafePending())return;
      if(index===cafeLines.length-1){
        closeSheet();
        completeQuest('cafe','Tu as retrouvé Yuna et découvert le festival des chamans.');
      }else{
        cafeTutorial.line=index+1;
        saveCafeTutorial();
        openCafeDialogue();
      }
    },index===cafeLines.length-1?'Terminer':'Continuer',{humeur});
  }

  // Rehearsal progress and calendar are independent of the ambient day/night cycle.
  const studioKey='koreaboo-hana-studio';
  const studio=loadJson(studioKey,{stage:'intro',line:0,xp:0,best:0,practice:0});
  studio.stage=['intro','rhythm','after','done'].includes(studio.stage)?studio.stage:'intro';
  studio.line=Math.max(0,Math.trunc(Number(studio.line))||0);
  function saveStudio(){saveJson(studioKey,studio);refreshTrackedQuest();}
  function studioButton(label,action,primary=true){
    const button=document.createElement('button');button.type='button';button.textContent=label;dessineEclairs(button);if(primary)button.className='primary';button.onclick=label==='À bientôt'?()=>{action();aurevoir();}:action;$('#sheetActions').appendChild(button);return button;
  }
  // Une réplique dans la scène de dialogue. Les réponses s'ajoutent ensuite avec studioButton.
  function dialogue(speaker,line,options){
    if(KoreaDialogue.actif)$('#sheetActions').replaceChildren();
    else{openSheet('','','');sheet.classList.add('dialogue');conseils.parle();}
    KoreaDialogue.dit(speaker,line,options);
  }
  function studioTalk(speaker,line,action,label='Continuer',options){dialogue(speaker,line,options);studioButton(label,action);}
  // Photographie du lieu où se trouve Hana, pour le fond de la conversation.
  let decorSeul=false;
  function photoDecor(toile){
    decorSeul=true;
    try{
      draw();toile.width=960;toile.height=Math.max(1,Math.round(960*canvas.height/canvas.width));
      toile.getContext('2d').drawImage(canvas,0,0,toile.width,toile.height);
    }finally{decorSeul=false;draw();}
  }
  KoreaDialogue.installe({sheet,decor:photoDecor,
    avatar:playerLook,
    interlocuteur:()=>{const shop=scene==='interior'?currentShop:surPalier()?chezQui:null;return shop?.room.npc?{role:shop.room.npc.role,couleur:shop.room.accent,qui:clerkOf(shop)}:{};},
    lieu:()=>(scene==='interior'?currentShop.name:surPalier()?chezQui.name:streets[scene]?.nom||(streets[scene]?.parc?'Playground':'Hongdae'))+(festival.day<=festivalDays?' · J-'+daysBeforeFestival():chapitre.fini?'':' · Le grand soir')});
  function interactStudio(npc){
    if(!story.completed.includes('cafe')){studioTalk(npc.name,'Salut ! On prépare le festival. Passe d’abord voir Yuna au Sakura Café.',closeSheet,'À bientôt');return;}
    if(!story.completed.includes('arcade')){
      if(npc.name!=='Seo-jin'){studioTalk(npc.name,'Salut ! Seo-jin t’attend pour la répétition.',closeSheet,'À bientôt');return;}
      if(studio.stage==='rhythm')return studioPracticeMenu(false);
      if(studio.stage==='after')return studioDialogue(true);
      studioDialogue(false);return;
    }
    dialogue(npc.name,chapitre.parole(npc.name,npc.line));studioButton('S’entraîner',()=>studioPracticeMenu(true));
    for(const [label,action] of chapitre.propositions(npc.name))studioButton(label,action,false);
    studioButton('À bientôt',closeSheet,false);
  }
  function studioDialogue(after){
    const lines=after?DreamStudio.after:DreamStudio.lines;
    const index=Math.min(lines.length-1,studio.line);
    const [speaker,line,humeur]=lines[index];
    studioTalk(speaker,line,()=>{
      if(index===lines.length-1){
        if(after){studio.stage='done';studio.line=0;studio.joined=true;saveStudio();closeSheet();completeQuest('arcade','Hana a rejoint la troupe. Seoul Style est disponible !');}
        else {studio.stage='rhythm';studio.line=0;saveStudio();studioPracticeMenu(false);}
      }else {studio.line=index+1;saveStudio();studioDialogue(after);}
    },index===lines.length-1?(after?'Terminer':'Commencer'):'Continuer',{humeur});
  }
  function studioPracticeMenu(free){
    openSheet(free?'Entraînement libre':'Première répétition','DREAM DANCE STUDIO',`<p>Une courte initiation : suis les mouvements au bon moment. ${free?'Teste ton rythme et améliore ton record.':'Le résultat ne bloque pas la mission.'}</p><div id="equipe"></div><div class="studio-summary"><span>Danse · ${studio.xp||0} XP</span><span>Record · ${studio.best||0}%</span></div>`);
    sheet.classList.add('atelier-ouvert');
    const paye=coute(free),fatiguee=paye&&!chapitre.eclairs();
    chapitre.equipe($('#equipe'),fatiguee?'Hana est trop fatiguée pour s’entraîner. '+chapitre.repos()+' lui rendra des éclairs.':paye?'S’entraîner coûte un éclair. Tu progresses à chaque fois.':free&&!chapitre.fini?'La répétition de la troupe ne coûte pas d’énergie.':'Ici, chaque éclair rattrape un pas raté.');
    for(const [label,slow] of [['Commencer'+(paye?' · 1 ⚡':''),false],['Mode lent'+(paye?' · 1 ⚡':''),true]])studioButton(label,()=>startStudioRhythm(free,slow),!slow).disabled=fatiguee;
    if(fatiguee)studioButton('À bientôt',closeSheet,false);
  }
  // Un entraînement libre coûte un éclair. La première répétition et celle de la troupe font partie de l'histoire.
  const coute=free=>free&&!rehearsalPending()&&!chapitre.fini;
  function startStudioRhythm(free,slow){
    if(currentShop?.id==='arcade')player.dir=1;
    openSheet('Répétition','DREAM DANCE STUDIO','<div id="dance-game"></div>');
    sheet.classList.add('studio-rhythm');
    studioButton('Quitter la répétition',()=>{closeSheet();toast('Tu peux reprendre l’entraînement auprès de Seo-jin.');},false);
    DreamStudio.rhythm($('#dance-game'),{slow,window:KoreaCarnet.aisance(0),onStep:({lane})=>{if(lane!==null&&Math.random()<.3)audio.joue('crissement',{vol:.7,pan:(lane-1.5)*.15});},aides:chapitre.aides(),eclairs:chapitre.eclairs(),volume:audio.enabled?audio.levels.music*.8:0,onFinish:result=>{
      // L'éclair se paie à la fin : quitter en cours de route ne coûte rien.
      const paye=coute(free);if(paye)chapitre.depense();
      studio.xp=(studio.xp||0)+10+Math.round(result.accuracy/5);studio.best=Math.max(studio.best||0,result.accuracy);studio.practice=(studio.practice||0)+1;
      if(free&&rehearsalPending()){festival.rehearsed=true;if(festivalRestReady())markJournalNews();saveFestival();}
      if(!free){studio.stage='after';studio.line=0; }
      saveStudio();
      if(result.accuracy>=55)audio.touche('amis');
      openSheet('Répétition terminée','DREAM DANCE STUDIO',`<div class="dance-result"><strong>${result.rank}</strong><span>${result.accuracy}% de précision</span></div><div class="studio-summary"><span>${result.score} points</span><span>Combo max : ${result.best}</span><span>Danse : ${studio.xp} XP</span>${[...chapitre.apports(result),...(paye?['Énergie −1 '+KoreaBoutique.eclair]:[])].map(x=>`<span class="apport">${KoreaCarnet.typo(x)}</span>`).join('')}${chapitre.gains().map(g=>`<span>${g}</span>`).join('')}</div><p>${free?'Bien joué ! Tu peux revenir quand tu veux.':'Seo-jin est ravie de t’avoir fait danser avec les filles.'}</p>`);
      sheet.classList.add('atelier-ouvert');
      studioButton(free?'Terminer':'Retrouver Seo-jin',()=>free?closeSheet():studioDialogue(true));
    }});
  }
  function studioObjective(){if(studio.stage==='rhythm')return 'Participer à la première répétition au Dream Dance Studio.';if(studio.stage==='after')return 'Retrouver Seo-jin après la répétition.';return 'Rencontrer Seo-jin et les danseuses au Dream Dance Studio.';}

  // The chosen costume is part of the story save, independently of Hana's everyday avatar.
  // Each costume has its own full-resolution full-body illustration.
  const festivalCostumes=[
    {id:'lune-mystique',name:'La Lune mystique',description:'Hanbok traditionnel prune et bordeaux, broderies florales et clochette rituelle.',image:'lune-mystique.webp',color:'#bf8cae'},
    {id:'cinq-couleurs',name:'Les Cinq Couleurs sacrées',description:'Costume cérémoniel multicolore, coiffe traditionnelle et deux éventails.',image:'cinq-couleurs.webp',color:'#e6b968'},
    {id:'voile-defunts',name:'Le Voile des défunts',description:'Hanbok ivoire et gris, voile spectral, rubans rouges et clochettes de bronze.',image:'voile-defunts.webp',color:'#d9c2c0'}
  ];
  const chosenFestivalCostume=()=>festivalCostumes.find(c=>c.id===story.festivalCostume)||null;
  const fashionFittingKey='koreaboo-hana-seoul-style';
  let fittingIntroduced=loadJson(fashionFittingKey,{introduced:false}).introduced===true;
  const fittingAvailable=()=>story.completed.includes('fashion')||availableJournalMissions().some(m=>m.id==='fashion');
  const fashionDialogue=[
    ['Minji','Salut Hana ! Seo-jin m’a prévenue de ta venue. J’ai préparé trois costumes pour le spectacle.','sourire'],
    ['Hana','Super ! Je peux les essayer ?','sourire'],
    ['Minji','Bien sûr. Prends ton temps et choisis celui dans lequel tu te sens le mieux.']
  ];
  function fashionObjective(){return fittingIntroduced?'Essayer les costumes et choisir sa tenue de scène.':'Retrouver Minji chez Seoul Style.';}
  function interactFestivalCostumes(target){
    if(target.type!=='npc'&&!['rack','counter','cabine'].includes(target.prop?.type))return false;
    if(!fittingAvailable()){
      studioTalk('Minji','Bienvenue ! Reviens me voir après ta rencontre avec Seo-jin au studio. On choisira ton costume ensemble.',closeSheet,'À bientôt');
      return true;
    }
    // Une fois la tenue réservée, Minji a autre chose à raconter.
    if(target.type==='npc'&&chosenFestivalCostume()&&story.completed.includes('fashion'))chapitre.bavarde(currentShop,[['Revoir les costumes',()=>openFestivalFitting()]]);
    else if(fittingIntroduced||chosenFestivalCostume()||story.completed.includes('fashion'))openFestivalFitting();
    else openFashionDialogue(0);
    return true;
  }
  function openFashionDialogue(index){
    const [speaker,line,humeur]=fashionDialogue[index];
    studioTalk(speaker,line,()=>{
      if(index+1<fashionDialogue.length){openFashionDialogue(index+1);return;}
      fittingIntroduced=true;saveJson(fashionFittingKey,{introduced:true});refreshTrackedQuest();openFestivalFitting();
    },index===fashionDialogue.length-1?'Essayer les costumes':'Continuer',{humeur});
  }
  function costumeArt(costume){
    return `<img src="assets/festival/${costume.image}" alt="Hana portant ${costume.name}" width="1024" height="1536" decoding="async" draggable="false">`;
  }
  function openFestivalFitting(previewId){
    if(!fittingAvailable())return;
    let selected=festivalCostumes.find(c=>c.id===previewId)||chosenFestivalCostume()||festivalCostumes[0];
    const previouslyChosen=chosenFestivalCostume();
    const options=festivalCostumes.map(c=>`<button type="button" class="festival-costume-option" data-costume="${c.id}" aria-pressed="${c.id===selected.id}" style="--costume-accent:${c.color}"><span class="costume-option-art">${costumeArt(c)}</span><strong>${c.name}</strong>${previouslyChosen?.id===c.id?'<span class="costume-saved">Tenue réservée</span>':''}</button>`).join('');
    openSheet('Essayage du costume','SEOUL STYLE',`<div class="festival-fitting"><div class="costume-preview" id="costumePreview">${costumeArt(selected)}</div><div class="festival-fitting-details"><div class="costume-description" aria-live="polite"><h3 id="costumeName">${selected.name}</h3><p id="costumeDescription">${selected.description}</p></div><div class="costume-options" role="group" aria-label="Costumes à essayer">${options}</div></div></div>`);
    sheet.classList.add('style-fitting');
    const confirm=studioButton('Réserver cette tenue',()=>{
      if(!fittingAvailable())return;
      openCostumeConfirmation(selected);
    });
    studioButton('Revenir plus tard',closeSheet,false);
    const cards=[...$('#sheetBody').querySelectorAll('[data-costume]')];
    cards.forEach((card,i)=>{
      card.addEventListener('click',()=>{
        audio.touche('cintre');selected=festivalCostumes.find(c=>c.id===card.dataset.costume)||selected;
        $('#costumePreview').innerHTML=costumeArt(selected);
        $('#costumeName').textContent=selected.name;
        $('#costumeDescription').textContent=selected.description;
        cards.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.costume===selected.id)));
        confirm.textContent=previouslyChosen?.id===selected.id?'Conserver cette tenue':'Réserver cette tenue';
      });
      card.addEventListener('keydown',e=>{
        if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
        e.preventDefault();const next=cards[(i+(e.key==='ArrowRight'?1:-1)+cards.length)%cards.length];next.focus();next.click();
      });
    });
    confirm.textContent=previouslyChosen?.id===selected.id?'Conserver cette tenue':'Réserver cette tenue';
  }
  function openCostumeConfirmation(costume){
    // Hana porte la tenue pendant que Minji donne son avis.
    // Une fois le spectacle dansé, elle ne parle plus du festival comme d'une chose à venir.
    dialogue('Minji',chapitre.fini||chapitre.carnet.soir?'Parfait ! Je te la garde, pour la prochaine fois.':'Parfait ! Je te la mets de côté pour le festival.',{humeur:'sourire',tenue:costume.id,tous:true});
    studioButton('Réserver « '+costume.name+' »',()=>{
      if(!fittingAvailable()||!festivalCostumes.some(c=>c.id===costume.id))return;
      audio.touche('tissu',{vol:1.6});story.festivalCostume=costume.id;
      saveJson('koreaboo-hongdae-story',story);
      fittingIntroduced=true;saveJson(fashionFittingKey,{introduced:true});
      closeSheet();
      if(!story.completed.includes('fashion'))completeQuest('fashion','Tenue réservée : '+costume.name+'.');
      else {refreshTrackedQuest();toast('Tenue de scène réservée : '+costume.name+'.');}
    });
    studioButton('Continuer les essayages',()=>openFestivalFitting(costume.id),false);
  }

  // Days are narrative milestones, not a timer. Existing saves retain their progress.
  // The story opens three days before the festival: day 1 is J-3, day 3 is J-1.
  const festivalKey='koreaboo-hana-festival-calendar',festivalDays=3;
  const daysBeforeFestival=()=>festivalDays+1-festival.day;
  const past=id=>story.completed.includes(id);
  // Never skip a required day on older non-linear neighbourhood saves.
  const dayOneDone=['cafe','arcade','fashion','market','restaurant'].every(past);
  const dayTwoDone=dayOneDone&&past('flowers')&&past('stationery');
  const initialDay=!dayOneDone?1:dayTwoDone&&(past('photo')||past('music'))?3:2;
  const savedFestival=loadJson(festivalKey,{});
  if(savedFestival.day&&savedFestival.days!==festivalDays){
    // Former five-day saves: J-4 and J-3 now share a day, as do J-2 and J-1.
    const former=Math.min(5,Math.max(1,Math.trunc(Number(savedFestival.day))||1));
    const briefed=(Array.isArray(savedFestival.briefed)?savedFestival.briefed:[1]).map(day=>day===4?3:day);
    if(former>2)briefed.push(2);
    if(former>4)briefed.push(3);
    savedFestival.day=[1,2,2,3,3][former-1];
    savedFestival.briefed=[...new Set(briefed)];
  }
  const festival={day:initialDay,briefed:[1, ...(initialDay>1?[2]:[]), ...(initialDay>2?[3]:[])],rehearsed:initialDay>2,...savedFestival,days:festivalDays};
  festival.day=Math.min(!dayOneDone?1:!dayTwoDone||!festival.rehearsed?2:past('karaoke')?festivalDays+1:3,Math.max(1,Math.trunc(Number(festival.day))||1));
  festival.organized=festival.organized===true||past('market')||past('restaurant');
  if(!Array.isArray(festival.briefed))festival.briefed=[1];
  if(festival.day>2&&!festival.briefed.includes(2))festival.briefed.push(2);
  function saveFestival(){saveJson(festivalKey,festival);chapitre.applique();avancement();refreshTrackedQuest();}
  function festivalNeedsBriefing(){return festival.day<=festivalDays&&(festival.day===1 ? ['cafe','arcade','fashion'].every(past)&&!festival.organized : !festival.briefed.includes(festival.day));}
  const rehearsalPending=()=>festival.day===2&&!festivalNeedsBriefing()&&!festival.rehearsed;
  function festivalRestReady(){
    return !festivalNeedsBriefing()&&((festival.day===1&&['cafe','arcade','fashion','market','restaurant'].every(past))||(festival.day===2&&['stationery','flowers'].every(past)&&festival.rehearsed)||(festival.day===festivalDays&&past('karaoke')));
  }
  function festivalNextTask(){
    const soir=chapitre.tache();if(soir)return soir;
    if(festivalNeedsBriefing())return {id:'cafe-return',name:'Des nouvelles du festival',description:'Retrouver Yuna au Sakura Café pour connaître la suite des préparatifs.',objective:'Retourner au Sakura Café.',location:'Sakura Café · Hongdae'};
    if(festivalRestReady())return {id:'festival-rest',name:'Une journée bien remplie',description:festival.day===festivalDays?'Rentrer se reposer avant le grand soir.':'Rentrer se reposer avant la prochaine journée de préparatifs.',objective:'Se reposer dans sa chambre, porte 104, à Sodam Residence.',location:'Sodam Residence · Rue résidentielle'};
    if(rehearsalPending())return {id:'rehearsal-return',name:'Retrouver la troupe',description:'Participer à une nouvelle répétition au studio.',objective:'S’entraîner au Dream Dance Studio.',location:'Dream Dance Studio · Hongdae'};
    return null;
  }
  function openFestivalRest(){
    dialogue(null,festival.day===festivalDays?'Tout est prêt. Demain soir, Hana montera sur scène avec la troupe.':'Une journée de préparatifs bien remplie. Hana peut se reposer et reprendre demain.'+(chapitre.eclairs()?KoreaCarnet.typo(' Il lui reste '+KoreaCarnet.enEclairs(chapitre.eclairs())+' : assez pour aider quelqu’un ou s’entraîner avant de dormir.'):''));
    studioButton('Se reposer jusqu’à demain',()=>{
      if(!festivalRestReady())return;
      audio.touche('nuit');festival.day++;
      // Le grand soir est la seule mission restante : la suivre guide Hana jusqu'à la scène.
      if(festival.day>festivalDays){followedJournalQuest='grand-soir';saveJson(followKey,{id:'grand-soir'});}
      saveFestival();markJournalNews();refreshTrackedQuest();closeSheet();
      if(festival.day>festivalDays)passeLaNuit('Le grand soir est arrivé','La troupe t’attend au Playground',true);
      else passeLaNuit('Le lendemain matin','J-'+daysBeforeFestival()+' avant le festival',true);
    });studioButton('Continuer à explorer',closeSheet,false);
  }
  // Hana dort : l'écran s'éteint un instant, et la lumière a changé quand il se rallume. Rien n'est bloqué.
  function passeLaNuit(titre,texte,energie=false){
    const voile=$('#nuit');
    voile.firstElementChild.textContent=titre;voile.lastElementChild.textContent=texte;if(energie)voile.lastElementChild.insertAdjacentHTML('beforeend',' · '+KoreaBoutique.eclairsHtml(chapitre.eclairs()));
    voile.classList.remove('passe');void voile.offsetWidth;voile.classList.add('passe');
  }
  function openFestivalBriefing(){
    const day=festival.day;
    const line=day===1?'Ta tenue est réservée ? Parfait ! Ara a besoin d’aide au Seoul Market, et Dae prépare les repas au Kimchi House. Commence où tu veux.':day===2?'Salut Hana ! Les organisateurs ont besoin d’aide dans la rue résidentielle. Passe chez Dream Books et Bloom & Love quand tu veux. Et n’oublie pas la répétition avec Seo-jin au studio !':'Salut Hana ! Le festival, c’est demain ! Passe chez Glow Beauty pour les derniers essayages, puis retrouvez-vous chez Seoul Memories pour la photo. Et ce soir, rendez-vous au Moon Karaoke !';
    studioTalk('Yuna',line,()=>{if(day===1)festival.organized=true;else festival.briefed.push(day);saveFestival();markJournalNews();refreshTrackedQuest();closeSheet();toast('Nouvelles missions dans ton téléphone.');},'Merci Yuna !',{humeur:day===1?'sourire':'rire'});
  }

  // Carnet de Hana, activités jouables et soir du festival : voir chapitre.js.
  const chapitre=KoreaChapitre({sheet,studio,loadJson,saveJson,toast,openSheet,closeSheet,completeQuest,accomplie,past,
    bouton:studioButton,parle:studioTalk,dialogue,scene:joueScene,essayer:openFestivalFitting,rafraichir:refreshTrackedQuest,
    costume:chosenFestivalCostume,costumes:()=>festivalCostumes,jour:()=>festival.day,piece:()=>currentShop,audio:()=>audio,
    mission:id=>hanaJournalMissions.find(m=>m.id===id),disponible:id=>availableJournalMissions().some(m=>m.id===id)});

  // Le bureau de Hana, vu de près : voir bureau.js. Il montre où en est l'histoire, sans jamais la changer.
  const bureau=KoreaBureau.creer({sheet,ouvre:(titre,etiquette,corps)=>openSheet(titre,etiquette,corps,[],'assise'),
    lumiere:()=>HongdaeWeather.evening(lastFrame/1000),
    situation:()=>{
      const eclairs=chapitre.fini?null:chapitre.eclairs();
      return {fait:past,fini:chapitre.fini,eclairs,eclairsHtml:eclairs===null?'':KoreaBoutique.eclairsHtml(eclairs),inseparables:chapitre.amities().inseparables};
    }});

  // Les missions principales : ce que l'on en montre est à part de la façon dont on les termine.
  // The graph uses the same IDs as saved stories, so older saves remain compatible.
  const hanaJournalMissions = [
    {id:'cafe', name:'Un nouveau départ', description:'Prendre son petit-déjeuner et retrouver Yuna.', objective:'Retrouver Yuna au Sakura Café.', requires:[]},
    {id:'arcade', name:'Un pas vers la scène', description:'Rencontrer Seo-jin au studio et rejoindre le groupe de danse.', objective:'Rejoindre le groupe au Dream Dance Studio.', requires:['cafe']},
    {id:'fashion', name:'Entre tradition et élégance', description:'Choisir son costume traditionnel coréen pour le spectacle.', objective:'Choisir son costume chez Seoul Style.', requires:['cafe','arcade']},
    {id:'market', name:'Les préparatifs commencent', description:'Acheter les fournitures des stands en respectant le budget.', objective:'Acheter les fournitures au Seoul Market.', requires:['cafe']},
    {id:'restaurant', name:'À table, les bénévoles !', description:'Organiser les repas des bénévoles.', objective:'Organiser les repas au Kimchi House.', requires:['cafe']},
    {id:'stationery', name:'L’art du pinceau', description:'Participer à l’atelier de calligraphie et préparer les décorations.', objective:'Préparer les décorations à Dream Books.', requires:['cafe','market','restaurant']},
    {id:'flowers', name:'Une scène en fleurs', description:'Préparer les compositions florales pour la scène et les stands.', objective:'Préparer les fleurs chez Bloom & Love.', requires:['cafe','market','restaurant']},
    {id:'music', name:'Les derniers essayages', description:'Essayer sa coiffure et son maquillage pour la scène.', objective:'Essayer sa coiffure et son maquillage chez Glow Beauty.', requires:['cafe','arcade','fashion','market','restaurant','stationery','flowers']},
    {id:'photo', name:'Un souvenir à immortaliser', description:'Réaliser une photo promotionnelle en costume avec les autres danseuses.', objective:'Prendre la photo de groupe chez Seoul Memories.', requires:['cafe','arcade','fashion','market','restaurant','stationery','flowers','music']},
    {id:'karaoke', name:'Avant le grand jour', description:'Retrouver Yuna et les danseuses pour une soirée de détente la veille du festival.', objective:'Retrouver les danseuses au Moon Karaoke.', requires:['cafe','arcade','fashion','market','restaurant','stationery','flowers','music','photo']}
  ];
  // A fresh story starts with the café tracked; an explicit untrack is preserved.
  const followKey = 'koreaboo-hana-followed-quest';
  let followedJournalQuest = loadJson(followKey, {id:'cafe'}).id;

  function missionObjective(mission){
    return mission?.id==='cafe'?cafeObjective():mission?.id==='arcade'?studioObjective():mission?.id==='fashion'?fashionObjective():mission?.objective;
  }
  function availableJournalMissions() {
    const completed = new Set(story.completed);
    function dayAllowed(id){
      if(id==='market'||id==='restaurant')return festival.organized;
      if(id==='stationery'||id==='flowers')return festival.day>=2&&festival.briefed.includes(2);
      if(id==='music'||id==='photo')return festival.day>=3&&festival.briefed.includes(3);
      return id!=='karaoke'||festival.day>=3;
    }
    const missions=hanaJournalMissions.filter(mission => !completed.has(mission.id) && mission.requires.every(id => completed.has(id))&&dayAllowed(mission.id));
    const next=festivalNextTask();if(next)missions.push(next);return missions;
  }

  const newsKey = 'koreaboo-hana-journal-news';
  let journalNews = loadJson(newsKey, {pending:false}).pending === true;

  function markJournalNews() {
    journalNews = true;
    saveJson(newsKey, {pending:true});telephone?.affiche();
  }
  // Le joueur vient d'ouvrir l'appli Missions : plus rien de nouveau à signaler.
  function missionsVues(){if(!journalNews)return;journalNews=false;saveJson(newsKey,{pending:false});refreshTrackedQuest();}

  // La mission suivie peut être principale ou secondaire.
  const trackedMission = () => [...availableJournalMissions(),...chapitre.annexes()].find(item => item.id === followedJournalQuest);
  function missionPlace(mission) {
    if(mission.location)return mission.location;
    const shop = shops.find(item => item.id === mission.id);
    return `${shop.name} · ${shop.street === 'residential'?'Rue résidentielle':shop.street==='industrielle'?'Rue industrielle':'Hongdae'}`;
  }

  // Le ciel avance avec les missions du jour, jamais avec la montre du joueur.
  const heureDuRecit=()=>KoreaCarnet.heure({jour:festival.day,fini:chapitre.fini,fait:id=>id==='repetition'?festival.rehearsed:past(id)});
  function suisLeRecit(){HongdaeWeather.histoire(heureDuRecit());}
  // Où en est l'histoire, pour la carte du menu principal et de la pause : dix missions, la répétition, puis le spectacle.
  function situation(){
    const lit=!enJeu&&auReveil()&&KoreaSodam.chambre,h=heureDuRecit(),rue=lit?lit.street:scene==='interior'?currentShop.street||'street':scene,m=chapitre.fini?null:trackedMission()||availableJournalMissions()[0],e=chapitre.fini?null:chapitre.eclairs();
    let ancienne=false;try{ancienne=!!KoreaCarnet.ancienne(localStorage);}catch{}
    return {nouvelle:nouvelleHistoire(),ancienne,nom:avatar.name,moment:chapitre.fini?'Après le festival':festival.day>festivalDays?'Le grand soir':'J-'+daysBeforeFestival(),heure:h.libre?null:h.heure,
      lieu:lit?lit.name:scene==='interior'?currentShop.name:streets[scene]?.nom||(streets[scene]?.parc?'Playground':scene==='street'?'Hongdae':streets[scene].title),
      vue:{residential:'residential',industrielle:'industrielle'}[rue]||(streets[rue]?.parc?'playground':'hongdae'),
      titre:m?m.name:chapitre.fini?'Un beau souvenir':'Une pause dans le quartier',suite:m?missionObjective(m):'Promène-toi librement dans Hongdae.',
      faites:hanaJournalMissions.filter(x=>past(x.id)).length+(festival.rehearsed?1:0)+(chapitre.fini?1:0),total:hanaJournalMissions.length+2,
      poche:past('cafe')?(e===null?'<span>Porte-monnaie</span>':KoreaBoutique.eclairsHtml(e))+'<span>'+KoreaCarnet.typo(KoreaCarnet.wons(chapitre.bourse()))+'</span>':''};
  }
  // L'énergie et l'argent de Hana, toujours sous les yeux dès que l'histoire a vraiment commencé.
  let etatVu=null;
  function afficheEtat(){
    const n=$('#etatHana');n.hidden=!past('cafe');if(n.hidden)return;
    const e={eclairs:chapitre.fini?null:chapitre.eclairs(),argent:chapitre.bourse()},somme=KoreaCarnet.typo(KoreaCarnet.wons(e.argent));
    n.innerHTML=(e.eclairs===null?'':KoreaBoutique.eclairsHtml(e.eclairs))+'<b>'+somme+'</b>';
    n.setAttribute('aria-label','Ouvrir le téléphone · '+(e.eclairs===null?'':'Énergie '+e.eclairs+' sur '+KoreaCarnet.energieMax+' · ')+somme);
    // Un changement se voit au retour dans la rue, pas derrière une fiche.
    if(sheet.classList.contains('open'))return;
    const bruit=(k,plus,moins)=>{if(etatVu&&e[k]!==null&&etatVu[k]!==null&&e[k]!==etatVu[k]){const nom=e[k]>etatVu[k]?plus:moins;if(nom)HongdaeAudio.touche(nom,nom==='sourd'?{vol:.5}:{delai:.35});}};
    bruit('eclairs','energie','sourd');bruit('argent','pieces');
    const bouge=(k,noeud)=>{if(etatVu&&etatVu[k]!==e[k]&&noeud&&!reducedMotion.matches)noeud.animate([{transform:'none',filter:'none'},{transform:'scale(1.22)',filter:e[k]>etatVu[k]?'brightness(1.6) drop-shadow(0 0 7px #ffe29a)':'brightness(.65)',offset:.35},{transform:'none',filter:'none'}],{duration:900,easing:'ease-out'});};
    bouge('eclairs',n.querySelector('.eclairs'));bouge('argent',n.querySelector('b'));etatVu=e;
  }
  // L'énergie et l'argent mènent chacun à sa page du téléphone.
  $('#etatHana').onclick=e=>telephone.ouvre(e.target.closest('.eclairs')?'forme':'banque');
  function refreshTrackedQuest() {
    suisLeRecit();attendus.clear();afficheEtat();
    const available = availableJournalMissions();
    let mission = trackedMission();
    if (!mission && followedJournalQuest) {
      // La mission suivie est terminée : le losange mène à la suivante. Le téléphone permet d'en suivre une autre.
      mission = available[0];
      followedJournalQuest = mission?.id||null;
      saveJson(followKey, {id:followedJournalQuest});
    }
    viseMission();
    const tracker = $('#missionTracker');
    tracker.hidden = false;
    tracker.dataset.mode = mission||destination?'tracked':available.length?(journalNews?'new':'free'):'complete';
    const title = destination?.nom || mission?.name || (available.length
      ? (journalNews?'Nouvelles missions disponibles':'Exploration libre')
      : chapitre.fini?'Chapitre 1 terminé':'Missions du chapitre terminées');
    const objective = destination ? 'Le losange doré t’y mène.' : missionObjective(mission) || (available.length
      ? (journalNews?'Ouvre ton téléphone pour choisir la suite.':`${available.length} mission${available.length===1?'':'s'} disponible${available.length===1?'':'s'} dans ton téléphone.`)
      : chapitre.fini?'Se promener, ou revivre le spectacle.':'Consulter les missions terminées.');
    $('#trackerName').textContent = title;
    $('#trackerObjective').textContent = objective;
    $('#trackerIcon').textContent = destination?'⚑':mission?'◆':available.length?'◇':'✓';
    tracker.setAttribute('aria-label', `Ouvrir le téléphone · ${title}`);telephone?.affiche();
  }
  // Hana se promène : ni fiche, ni carte, ni scène à l'écran. C'est le moment d'un conseil ou d'un message.
  const libre=()=>welcome.hidden&&!transition&&!menu.open&&!sheet.classList.contains('open')&&!scenette&&!cafeSequence&&!HongdaeBus.busy&&!KoreaRecit.actif&&!$('#accomplie.show')&&!$('#nuit').getAnimations().some(a=>a.playState==='running');
  // Les conseils arrivent un par un, jamais en même temps qu'un message. Voir conseils.js.
  const conseils=KoreaConseils({loadJson,saveJson,libre:()=>libre()&&!telephone?.avis,
    situation:()=>({fait:past,message:!!telephone?.attend&&!telephone.deja,telephone:!!telephone?.deja,dehors:scene!=='interior',jour:festival.day,fini:chapitre.fini,danse:!!chapitre.carnet.soir,eclairs:chapitre.eclairs(),repos:festivalRestReady(),suivie:!!trackedMission(),missions:availableJournalMissions().length,
      services:chapitre.annexes().length,lieu:scene,maison:scene==='interior'&&{[KoreaSodam.chambre.id]:'chambre',[KoreaSodam.chambre.parent]:'couloir'}[currentShop?.id]||null,
      prise:scene==='interior'&&!!nearestInteriorTarget(),arret:!$('#busBoard').hidden,pose:player.anim==='idle',borne:!!T.bornes[scene]&&portraitIndex()===4&&Math.abs(T.bornes[scene].x-player.x)<700,roule:trott.mode!=='pied',sonnette:scene!=='interior'&&!palier.etat.lieu&&!!nearestStreetShop()?.sonne,fleche:scene!=='interior'&&routes.filter(r=>r.from===scene&&r.bout&&Math.abs(player.x-r.x)<620).map(r=>r.bout===player.dir?'vers':'pres')[0],...chapitre.amities()})});
  // Deux doigts grossissent le décor dans la rue et les pièces, ou toute la fiche pendant une conversation.
  zoomDoigts=KoreaZoom({
    quoi:()=>!welcome.hidden||menu.open||transition||document.getElementById('streetLoading')?null:sheet.classList.contains('open')?{id:'fiche',noeuds:[sheet]}:
      {id:'monde',noeuds:[canvas,$('#bulle'),$('#doorHints'),repere],coupe:canvas.clientHeight<stage.clientHeight-1},
    net:oui=>{finesseVoulue=oui&&rythme<.024?clamp(Math.sqrt(3e6/Math.max(1,canvas.width*canvas.height)),1,Math.min(1.5,Math.max(1,(window.devicePixelRatio||1)/2))):1;},
    calme:()=>reducedMotion.matches,utilise:()=>conseils.acquis('zoom')});
  $('#aideButton').onclick=()=>{menu.close();openSheet('Comment jouer','PETIT RAPPEL',conseils.html());sheet.classList.add('atelier-ouvert');studioButton('J’ai compris',closeSheet);};

  // --- Le téléphone de Hana (telephone.js) : les messages, les missions, le plan, les amies, l'argent --------------
  function ouvrable(){return !transition&&!menu.open&&welcome.hidden&&!sheet.classList.contains('open')&&!scenette&&!document.getElementById('streetLoading');}
  telephone=KoreaTelephone.creer({sheet,chapitre,loadJson,saveJson,libre:()=>libre()&&$('#conseil').hidden,peut:ouvrable,past,
    avisPeut:()=>welcome.hidden&&!menu.open&&!sheet.classList.contains('open'),
    calme:()=>reducedMotion.matches,ouvre:(titre,corps)=>openSheet(titre,'',corps,[],'declic'),ferme:closeSheet,
    ouvert:()=>conseils.acquis('telephone'),vues:missionsVues,
    son:nom=>{const bruit={range:'declic',tape:'tape',page:'tape',envoie:'tape',recoit:'conseil',coche:'clic'}[nom];if(bruit)audio.touche(bruit,nom==='recoit'?{vol:.5}:undefined);},
    vibre:()=>{audio.vibre();if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.([90,70,90]);},
    jour:()=>festival.day,fini:()=>chapitre.fini,heure:()=>HongdaeWeather.heure(lastFrame/1000),ciel:()=>HongdaeWeather.evening(lastFrame/1000),
    // Le téléphone se tient du côté où Hana n'est pas.
    cote:()=>{const r=activeWorldWidth(),zoom=scene==='interior'?clamp(viewW/r,1,1.07):Math.max(viewH/streetSpan,streets[scene]?viewW/r:0);return (player.x+player.w/2-camera)*zoom>viewW/2?'gauche':'droite';},
    // Avant la première image, le ciel n'est pas encore à l'heure de l'histoire : le regarder trop tôt le ferait partir du matin.
    messages:()=>({jour:festival.day,fini:chapitre.fini,danse:!!chapitre.carnet.soir,fait:past,briefe:festivalNeedsBriefing(),organise:festival.organized,repos:festivalRestReady(),repete:festival.rehearsed,
      leve:!cafePending()||!!cafeTutorial.order||conseils.connu('marcher'),commande:!!cafeTutorial.order,pluie:lastFrame>0&&HongdaeWeather.evening(lastFrame/1000).wet>.12,...chapitre.messages()}),
    missions:()=>{const libres=availableJournalMissions(),services=chapitre.services();return {suivie:trackedMission()||null,libres,services,toutes:[...libres,...services.filter(s=>!s.fait)],faites:hanaJournalMissions.filter(m=>past(m.id)).reverse(),nouvelles:journalNews};},
    objectif:missionObjective,lieuDe:missionPlace,endroit:ouEst,suivie:()=>trackedMission()?.id,costume:()=>chosenFestivalCostume()?.name,
    suit:id=>{destination=null;followedJournalQuest=followedJournalQuest===id?null:id;saveJson(followKey,{id:followedJournalQuest});refreshTrackedQuest();},
    guide:guideVers,destination:()=>destination,
    venue:id=>venues.find(v=>v.id===id),maison:KoreaSodam.chambre.parent,scene:()=>festivalStage,jardin:()=>garden,roule:()=>trott.mode!=='pied',
    place:()=>{const shop=scene==='interior'&&(currentShop.parent?venues.find(v=>v.id===currentShop.parent):currentShop);return {scene:shop?shop.street||'street':scene,x:shop?shopWorldX(shop):player.x+player.w/2,dir:player.dir,lieu:shop?shop.id:null};}});
  refreshTrackedQuest();

  // L'armoire de la chambre 104 : seulement les vêtements. Le nom, le teint et les cheveux restent dans « Personnaliser mon personnage ».
  // [nom, couleur du cadre], dans l'ordre des teintes de street-life.js. Chez Hana, seule la veste change de couleur.
  const teintesTenue=[['Originale','#c9b8d8'],['Rose prune','#d790b4'],['Vert d’eau','#8fcdb8'],['Corail','#f0a08c'],['Bleu denim','#93aede'],['Jaune safran','#e8c268']];
  function ouvreArmoire(){
    const portee=avatar.dye||0,hana=portraitIndex()===4;let choix=portee;
    const phrase=i=>i?(hana?'La même veste, en ':'La même tenue, en ')+teintesTenue[i][0].toLowerCase()+'.':hana?'Ta veste de cuir noire de tous les jours.':'Ta tenue de tous les jours.';
    // Hana de la tête à la taille dans les vignettes, en pied dans la grande vue.
    const peint=(toile,dye,taille,pied)=>{const pen=toile.getContext('2d');pen.imageSmoothingQuality='medium';pen.clearRect(0,0,toile.width,toile.height);KoreaStreetLife.drawPerson(pen,KoreaStreetLife.people[portraitIndex()],toile.width/2,pied,taille,1,0,false,null,0,{...avatar,dye});};
    const cartes=teintesTenue.map(([nom,couleur],i)=>`<button type="button" class="festival-costume-option" data-tenue="${i}" aria-pressed="${i===choix}" style="--costume-accent:${couleur}"><span class="costume-option-art"><canvas width="240" height="180" aria-hidden="true"></canvas></span><strong>${nom}</strong>${i===portee?'<span class="costume-saved">Portée</span>':''}</button>`).join('');
    openSheet('Mes vêtements','CHAMBRE 104 · L’ARMOIRE',`<div class="festival-fitting armoire"><div class="costume-preview"><canvas id="tenueVue" width="560" height="1040" role="img" aria-label="Hana avec cette tenue"></canvas></div><div class="festival-fitting-details"><div class="costume-description" aria-live="polite"><h3 id="tenueNom"></h3><p id="tenueTexte"></p></div><div class="costume-options" role="group" aria-label="Tenues de l’armoire">${cartes}</div></div></div>`,[],'cintre');
    sheet.classList.add('style-fitting');
    const porte=studioButton('',()=>{
      if(choix!==portee){audio.touche('tissu',{vol:1.6});avatar.dye=choix;saveJson('koreaboo-avatar',avatar);updateHud();}
      closeSheet();if(choix!==portee)toast('Nouvelle tenue : '+teintesTenue[choix][0]+'.');
    });
    studioButton('Fermer',closeSheet,false);
    const boutons=[...$('#sheetBody').querySelectorAll('[data-tenue]')],montre=()=>{
      peint($('#tenueVue'),choix,990,1022);$('#tenueNom').textContent=teintesTenue[choix][0];$('#tenueTexte').textContent=phrase(choix);
      boutons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choix)));porte.textContent=choix===portee?'Garder cette tenue':'Porter cette tenue';
    };
    boutons.forEach((b,i)=>{
      peint(b.querySelector('canvas'),i,430,442);b.addEventListener('click',()=>{audio.touche('cintre');choix=i;montre();});
      b.addEventListener('keydown',e=>{const pas={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];if(!pas)return;e.preventDefault();const suivant=boutons[(i+pas+boutons.length)%boutons.length];suivant.focus();suivant.click();});
    });
    montre();
  }

  function openCustomize(fromBoutique = false) {
    const select = (id, label, values, value) => `<label class="field">${label}<select id="${id}">${values.map((item, index) => `<option value="${index}" ${Number(value) === index ? 'selected' : ''}>${item}</option>`).join('')}</select></label>`;
    $('#sheetTitle').textContent = 'Personnaliser mon personnage';$('#sheetTitle').classList.remove('capitales');
    $('#sheetTag').textContent = fromBoutique ? 'CABINE D’ESSAYAGE' : 'TON AVATAR';
    resetKeys();
    $('#sheetBody').innerHTML = `<div class="fitting"><div class="look-preview"><div id="hanaPortrait" role="img" aria-label="Portrait original de Hana Moon"></div><canvas id="portrait" width="200" height="360" aria-label="Aperçu de la tenue"></canvas></div><div class="fields">
    <label class="field">Nom<input id="avatarName" maxlength="14"></label>
    ${select('look','Silhouette',['Manteau long','Veste et sac à dos','Robe à fleurs','Pardessus','Hana Moon'],portraitIndex())}
    ${select('skinColor','Teint',['Original','Pêche','Doré','Ébène'],avatar.skin)}
    ${select('hairColor','Reflets de cheveux',['Naturels','Châtain','Blond miel','Lavande','Rose'],avatar.hair)}
    ${select('outfitColor','Teinte de la tenue',teintesTenue.map(t=>t[0]),avatar.dye||0)}
    </div></div>`;
    $('#avatarName').value=avatar.name;
    const choice=()=>({look:+$('#look').value,skin:+$('#skinColor').value,hair:+$('#hairColor').value,dye:+$('#outfitColor').value});
    const preview=()=>{
      const life=window.KoreaStreetLife,look=choice(),pen=$('#portrait').getContext('2d');
      $('#hanaPortrait').hidden=look.look!==4||!!(look.skin||look.hair);
      pen.clearRect(0,0,200,360);
      // Juste après le réveil, cette silhouette peut encore être en route.
      const dessin=life.people[look.look];if(!dessin.naturalWidth){dessin.decode().then(()=>{if($('#portrait'))preview();},()=>{});return;}
      life.drawPerson(pen,life.people[look.look],100,345,325,1,0,false,null,0,look);
    };
    document.querySelectorAll('.fitting select').forEach(field=>field.onchange=()=>{audio.touche('tissu');preview();});
    preview();
    const previous=loadJson('koreaboo-avatar-before-hana',{});
    $('#sheetActions').innerHTML = '<button class="primary" id="saveAvatar">Enregistrer</button><button id="resetHana">Hana Moon</button>'+(previous.name?'<button id="previousAvatar">Ancien avatar</button>':'')+'<button id="cancelAvatar">Annuler</button>';
    function fit(profile){
      $('#avatarName').value=profile.name;
      $('#look').value=profile.look??((profile.style||0)+(profile.outfit||0))%4;
      $('#skinColor').value=profile.skin||0;
      $('#hairColor').value=profile.hair||0;
      $('#outfitColor').value=profile.dye||0;
      preview();
    }
    $('#resetHana').onclick=()=>fit(avatarDefaults);
    if(previous.name)$('#previousAvatar').onclick=()=>fit(readAvatar(previous));
    $('#saveAvatar').onclick = () => {
      avatar.name = $('#avatarName').value.trim() || avatarDefaults.name;
      Object.assign(avatar,choice());
      saveJson('koreaboo-avatar', avatar); closeSheet(); updateHud();
      toast('Ton personnage est prêt ✨');
    };
    $('#cancelAvatar').onclick = closeSheet;
    ouvreFiche();
  }

  function setKey(key, on) {
    if (!(key in keys)) return;
    if(key==='jump'&&on&&(scene==='interior'||!player.onGround))return;
    keys[key] = on;
    // Un appui bref sur ↓ suffit pour descendre de la trottinette.
    if(key==='down'&&on&&trott.mode==='roule')trott.arret=true;
    const button = document.querySelector(`[data-hold="${key}"]`);
    if (button) button.classList.toggle('down', on);
  }

  const bindings=new Map([
    ['arrowleft','left'],['a','left'],['q','left'],['arrowright','right'],['d','right'],
    ['arrowup','up'],['w','up'],['z','up'],['arrowdown','down'],['s','down'],
    ['shift','run'],[' ','jump']
  ]);
  function releaseControl(action) {
    if(heldPointers.has(action)||[...heldKeys.values()].some(hold=>hold.action===action))return;
    // A very quick tap can end between two frames. Let movePlayer consume it once.
    if(action==='jump')document.querySelector('[data-hold="jump"]')?.classList.remove('down');
    else setKey(action,false);
  }
  function keyDown(event) {
    if(menu.open||transition||document.getElementById('streetLoading'))return;
    if(event.key==='Escape'&&event.repeat)return;
    if(sheet.classList.contains('open')){
      // Échap repose d'abord l'objet que Hana regarde, puis quitte le bureau.
      if(telephone.actif){
        // Échap revient d'un écran, puis range le téléphone. T le range tout de suite.
        if(event.key==='Escape'){if(!telephone.recule())telephone.range();}
        else if(event.key.toLowerCase()==='t'&&!event.repeat)telephone.range();
      }else if(event.key==='Escape'&&!bureau.recule())closeSheet();
      return;
    }
    if(!welcome.hidden){
      if(event.key==='Escape'){event.preventDefault();openMenu();}
      // Le clavier retrouve la liste, même après un clic à côté.
      else if(event.target===document.body&&['Enter','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(event.key))titre.touche(event);
      return;
    }
    // Prevent this same Escape from dismissing the modal it just opened.
    if(event.key==='Escape'){event.preventDefault();openMenu();return;}
    if(event.altKey||event.metaKey||event.ctrlKey||event.target.matches?.('input,select,textarea'))return;
    const key = event.key.toLowerCase();
    if(key==='e'&&!event.repeat)interact();
    if(key==='t'&&!event.repeat){event.preventDefault();telephone.ouvre();return;}
    const action=bindings.get(key);
    if(!action)return;
    if(action!=='run')event.preventDefault();
    const id=event.code||key;
    if(event.repeat||heldKeys.has(id))return;
    heldKeys.set(id,pressDirection(action,id,event));
  }

  function keyUp(event) {
    const id=event.code||event.key.toLowerCase(),hold=heldKeys.get(id);
    if(!hold)return;
    heldKeys.delete(id);
    releaseDirection(hold,event);
  }

  document.addEventListener('keydown', keyDown);
  document.addEventListener('keyup', keyUp);
  window.addEventListener('blur', resetKeys);
  document.querySelectorAll('[data-hold]').forEach(button => {
    const key = button.dataset.hold;
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      if(event.button!==0||heldPointers.has(key)||menu.open||transition||!welcome.hidden||
        sheet.classList.contains('open')||document.getElementById('streetLoading'))return;
      button.setPointerCapture(event.pointerId);
      const hold=pressDirection(key,event.pointerType,event);
      hold.id=event.pointerId;
      heldPointers.set(key,hold);
    });
    function release(event){
      const hold=heldPointers.get(key);
      if(hold?.id!==event.pointerId)return;
      heldPointers.delete(key);
      releaseDirection(hold,event);
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,release);
  });
  floatButton.onclick = interact;
  // Dans une pièce, on peut cliquer directement sur quelqu'un ou sur un objet. Au doigt aussi.
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const b=e.target.closest?.('.prise,[data-door="exit"]');
    souris=b||e.target===canvas?{clientX:e.clientX,clientY:e.clientY,etiquette:b?b.cible||(b.dataset.door&&scene==='interior'&&currentShop?roomTargets()[0]:null):null}:null;
  });
  document.documentElement.addEventListener('pointerleave',()=>{souris=null;});
  canvas.addEventListener('click',e=>{
    if(!libreDeCliquer())return;
    const t=sousLePoint(...dansLaPiece(e));
    if(t)audio.touche('clic');
    choisit(t);
  });
  $('#mapButton').onclick=()=>telephone.ouvre();
  $('#missionTracker').onclick=()=>destination?telephone.ouvre('plan',destination.id):telephone.ouvre('missions');
  const umbrella=$('#umbrella');
  umbrella.value=String(avatar.umbrella);
  umbrella.onchange=()=>{
    avatar.umbrella=Number(umbrella.value);audio.touche(avatar.umbrella<0?'tissu':'parapluie-ouvre');
    saveJson('koreaboo-avatar',avatar);
  };
  const lightButton = $('#lightButton');
  function updateLightButton() {
    const soft = window.KoreaSigns.isSoft();
    lightButton.setAttribute('aria-pressed', String(soft));
    lightButton.textContent = soft ? 'Lumières douces' : 'Lumières vives';
  }
  lightButton.addEventListener('click', () => {
    window.KoreaSigns.toggle();
    updateLightButton();
  });
  updateLightButton();
  $('#closeSheet').onclick = closeSheet;
  // Seul un appui commencé et relâché sur le fond ferme la fiche : glisser hors de la carte ne fait rien perdre.
  let surLeFond=false;
  sheet.addEventListener('pointerdown', event => { surLeFond=event.target===sheet; });
  sheet.addEventListener('click', event => { if(event.target===sheet&&surLeFond){if(telephone.actif)telephone.range();else closeSheet();} });
  // Une touche encore tenue ne valide pas le bouton qui vient d'apparaître.
  sheet.addEventListener('keydown', event => { if(event.repeat&&(event.key==='Enter'||event.key===' ')&&event.target.closest('button'))event.preventDefault(); });

  const menu=$('#menu'),audio=window.HongdaeAudio;
  const soundButton=$('#soundButton'),titreSon=$('#titreSon');
  const titre=KoreaAccueil.titre(situation),pause=KoreaAccueil.pause(situation);
  let soundChosen=false,soundPending=false;
  async function toggleSound(){
    if(soundPending)return;
    soundPending=soundChosen=true;
    try{
      const enabled=await audio.toggleAudio();
      const label=enabled?'Couper le son':'Activer le son';
      for(const b of [soundButton,titreSon]){b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',label);}
      $('#mixButton').textContent=label;
    }catch{toast('Son indisponible · Appuie sur le bouton du son pour réessayer.');}
    finally{soundPending=false;}
  }
  function startSound(){if(!soundChosen)toggleSound();}
  stage.addEventListener('pointerdown',e=>{
    if(welcome.hidden&&!e.target.closest('.utility,#missionTracker,#streetLoading'))startSound();
  });
  // Sur le menu principal, la musique commence au premier clic ou à la première touche : le navigateur l'interdit avant.
  welcome.addEventListener('click',e=>{if(!e.target.closest('#titreSon'))startSound();},true);
  welcome.addEventListener('keydown',e=>{if(/^(Arrow|Enter$| $)/.test(e.key)&&!e.target.closest('#titreSon'))startSound();});
  document.addEventListener('keydown',e=>{
    if(!document.getElementById('streetLoading')&&welcome.hidden&&!sheet.classList.contains('open')&&!menu.open&&/^(arrow|[qzwasde]$| )/i.test(e.key))startSound();
  });
  soundButton.onclick=titreSon.onclick=$('#mixButton').onclick=toggleSound;
  for(const name of ['music','effects']){
    const slider=$('#'+name);
    slider.value=audio.levels[name]*100;
    const paintLevel=()=>{
      slider.style.setProperty('--level',slider.value+'%');
      slider.setAttribute('aria-valuetext',slider.value+' %');
      slider.nextElementSibling.textContent=slider.value+' %';
    };
    paintLevel();
    slider.oninput=()=>{paintLevel();audio.volume(name,+slider.value/100);startSound();};
  }
  function openMenu(){
    if(transition||sheet.classList.contains('open')||menu.open)return;
    // Celui qui ouvre la pause tout seul n'a plus besoin qu'on la lui montre.
    if(welcome.hidden)conseils.acquis('pause');
    audio.touche('clic');resetKeys();pause.ouvre(!welcome.hidden);
  }
  function showWelcome(show){
    resetKeys();
    welcome.hidden=!show;
    stage.classList.toggle('title',show);
    resize();
    if(show){
      drawWelcome(0);
      titre.montre();
    }else window.HanaWelcome.release();
  }
  const prologueKey='koreaboo-hana-prologue';
  let prologueVu=loadJson(prologueKey,{vu:false}).vu===true;
  function montrerPrologue(fin){
    resetKeys();
    KoreaRecit.projeter({nom:'Prologue de Hana',fin,muet:soundChosen&&!soundPending&&!audio.enabled});
  }
  // Le jeu se dessine seulement quand toutes les images du lieu sont là. Si le joueur va plus vite
  // que le téléchargement, l'écran de chargement prend le relais.
  let ruePrete=false;
  function devoiler(loading,fin){
    const screen=$('#streetLoading'),reveal=()=>{loading.close();fin?.();};
    if(reducedMotion.matches||!screen.animate)reveal();
    else screen.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out'}).finished.then(reveal,reveal);
  }
  function avecLaRue(suite){
    const pret=()=>{ruePrete=true;resize();if(welcome.hidden)draw();};
    if(ruePrete||loader.rueLa){if(!ruePrete)pret();suite();return;}
    resetKeys();
    loader.rue(loading=>{pret();devoiler(loading,suite);});
  }
  const nouvelleHistoire=()=>!prologueVu&&!story.completed.length&&!cafeTutorial.order;
  const retientPrologue=()=>{if(!prologueVu){prologueVu=true;saveJson(prologueKey,{vu:true});}};
  let debut=nouvelleHistoire(),enJeu=false;
  // Tant que Hana n'a pas commandé son petit-déjeuner, l'histoire commence chez elle, dans la chambre 104.
  const auReveil=()=>cafePending()&&!cafeTutorial.order;
  const LEVER=3.05;
  // Dans sa chambre, Hana est seule : ses dessins suffisent. Ceux des passants arrivent pendant qu'elle se lève.
  const deHana=()=>[KoreaStreetLife.people[portraitIndex()],...(window.HanaMoon?.angles?[HanaMoon.angles]:[])];
  // Ce qu'il faut pour le premier matin, dans l'ordre : sa chambre, les gens, le couloir, puis la rue devant la résidence.
  function pourLeReveil(){
    const rue=streets[KoreaSodam.chambre.street];if(!rue.image.src)rue.image.src=rue.src;
    return [...deHana(),...roomAssets(KoreaSodam.chambre.id),...KoreaStreetLife.people,...KoreaStreetLife.props,...roomAssets(KoreaSodam.chambre.parent),rue.image,...(rue.resources||[])];
  }
  // Hana est debout devant son lit. Le joueur la dirige dès que la chambre s'éclaire, puis son téléphone vibre : c'est Yuna.
  function reveille(){
    const chambre=KoreaSodam.chambre,residence=venues.find(v=>v.id===chambre.parent);let attendu=false;
    resetKeys();audio.prepareMusic(chambre.id);
    loader.travel({shop:chambre,room:enVolume(chambre).P.image('murs'),extra:roomAssets(chambre.id),gens:deHana()},null,loading=>{
      enJeu=ruePrete=true;resize();
      scene='interior';returnScene=residence.street;returnStreetX=shopWorldX(residence)-player.w/2;stage.classList.add('inside');
      poseDans(chambre,LEVER,-1);updateHud();
      if(enGestes())KoreaGestes.joue(geste,'meche');
      if(debut){
        debut=false;const voile=$('#nuit');
        voile.firstElementChild.textContent=KoreaCarnet.typo('J-'+daysBeforeFestival()+' · 8 h du matin');voile.lastElementChild.textContent='Sodam Residence, chambre 104';
        voile.classList.remove('passe');voile.classList.add('reveil');voile.addEventListener('animationend',()=>voile.classList.remove('reveil'),{once:true});
      }
      draw();
      if(attendu)devoiler(loading);else loading.close();
    });
    attendu=true;
  }
  function startGame(){
    showWelcome(false);
    const entre=()=>{startSound();if(!enJeu&&auReveil())reveille();else avecLaRue(()=>{enJeu=true;});};
    // Une nouvelle histoire s'ouvre sur le prologue. Les parties déjà commencées reprennent directement.
    if(nouvelleHistoire())montrerPrologue(()=>{retientPrologue();entre();});
    else entre();
  }
  function relancer(action){
    // La page repart d'un état propre, sans les raccourcis d'essai de l'adresse.
    try{action(localStorage);location.replace(location.pathname);}
    catch{closeSheet();toast('Sauvegarde inaccessible · Ta partie actuelle est conservée.');}
  }
  function openNewGame(){
    let ancienne=false;try{ancienne=KoreaCarnet.ancienne(localStorage);}catch{}
    openSheet('Nouvelle partie','RECOMMENCER L’HISTOIRE','<p>L’histoire de Hana reprendra depuis le prologue. Tes réglages et ton personnage ne changent pas.</p><p>Ta partie actuelle sera mise de côté : tu pourras la reprendre ici.</p>');
    studioButton('Garder ma partie',closeSheet);
    studioButton('Recommencer l’histoire',()=>relancer(KoreaCarnet.recommencer),false);
    if(ancienne)studioButton('Reprendre la partie précédente',()=>relancer(KoreaCarnet.reprendre),false);
  }
  $('#play').onclick=()=>{audio.touche('energie',{vol:.6});startGame();if(!KoreaRecit.actif)titre.lueur();};
  $('#setup').onclick=$('#menuButton').onclick=openMenu;
  $('#home').onclick=()=>{menu.close();showWelcome(true);};
  $('#resume').onclick=()=>{menu.close();startGame();};
  $('#dismiss').onclick=()=>menu.close();
  $('#journal').onclick=()=>{menu.close();telephone.ouvre();};
  $('#customButton').onclick=$('#titrePersonnage').onclick=()=>{menu.close();avecLaRue(()=>openCustomize(false));};
  $('#prologueButton').onclick=()=>montrerPrologue(retientPrologue);
  $('#newGameButton').onclick=openNewGame;
  $('#partiePrecedente').onclick=()=>relancer(KoreaCarnet.reprendre);
  const screenButton=$('#screenButton'),titreEcran=$('#titreEcran');
  screenButton.hidden=titreEcran.hidden=!document.fullscreenEnabled;
  screenButton.onclick=titreEcran.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{toast('Plein écran indisponible.');}
  };
  document.addEventListener('fullscreenchange',()=>{
    const mot=document.fullscreenElement?'Quitter le plein écran':'Plein écran';screenButton.textContent=mot;titreEcran.setAttribute('aria-label',mot);
    resize();
  });
  document.addEventListener('visibilitychange',()=>{
    previousFrame=0;
    resetKeys();
  });

  let previousFrame=0;
  let hiddenFrames=0;
  // ?mesure=1&meteo=sun : Hana court toute seule et un tableau dit ce qui ralentit cet appareil (mesure.js).
  const mesure=params.has('mesure')&&{pause:false,pret:()=>ruePrete&&!transition&&!$('#streetLoading'),taille:()=>[canvas.width,canvas.height],fige:oui=>{regle=oui;},
    pixels:n=>{const avant=pixelsMax;pixelsMax=n;resize();return avant;},court:oui=>{resetKeys();keys.run=keys.right=oui;},
    va:async(lieu,x)=>{const pose=()=>{scene=lieu;currentShop=null;player.x=x-player.w/2;player.y=ground-player.h;};if(scene===lieu)pose();else startTransition({district:streets[lieu]},pose);do await new Promise(r=>setTimeout(r,250));while(!mesure.pret());}};
  if(mesure){window.KoreaMesure=mesure;document.head.append(Object.assign(document.createElement('script'),{src:'mesure.js?v='+Date.now()}));}
  function frame(time) {
    if(mesure.pause){previousFrame=0;requestAnimationFrame(frame);return;}
    const transportDt=previousFrame?Math.min(.5,(time-previousFrame)/1000):0;
    const dt=Math.min(.066,transportDt);
    previousFrame=time;
    if(!welcome.hidden){
      if(!KoreaRecit.actif)drawWelcome(dt);
      requestAnimationFrame(frame);return;
    }
    // Le premier prologue a sa propre musique : celle du titre attend la fin du film (silence, dans soundscape.js).
    if(!ruePrete){audio.titleAudio();requestAnimationFrame(frame);return;}
    if(!menu.open&&!document.hidden&&!(transition?.phase==='out'&&transition.time>=transitionLength()&&!transition.loading.ready))lastFrame+=dt*1000;
    // Keep the fully opaque layer responsive without redrawing the hidden
    // street on every frame during a download or a network error.
    const covered=transition?.phase==='out'&&transition.time>=transitionLength()&&!transition.loading.ready;
    update(dt);arriveAuBut();telephone.tic(dt);conseils.tic(dt,player.x,player.anim==='run');
    zoomDoigts.veille();if(dt>0)rythme+=(dt-rythme)*.05;
    if(!covered&&!document.hidden)allege(dt);
    if(finesse!==finesseVoulue){finesse=finesseVoulue;resize();}
    if(!covered&&(!(chapitre.enCours||KoreaDialogue.actif)||(hiddenFrames=(hiddenFrames+1)%15)===0))draw();
    requestAnimationFrame(frame);
  }

  Promise.resolve(window.streetLifeReady).then(() => {
    updateHud();
    const life = window.KoreaStreetLife;
    if(!$('#streetLoading .load-failure').hidden)return;
    const demande=params.get('lieu'),lieu=demande==='festival'?festivalStage.from:demande,accueil=!lieu&&!params.has('meteo')&&!params.has('jouer');
    loader.launch(loading=>{
        ruePrete=enJeu=!accueil;
        resize();
        avancement();
        showWelcome(accueil);
        const pin=venues.find(v=>v.id===lieu);
        if(streets[pin?.street]){
          const district=streets[pin.street];
          loading.close();startTransition({district},()=>{scene=pin.street;player.x=pin.world-player.w/2;resetKeys()});
        }else if(pin)player.x=shopWorldX(pin)-player.w/2;
        const parc=streets[lieu]?.parc&&streets[lieu];
        if(parc){loading.close();startTransition({district:parc},()=>{scene=lieu;player.x=(Number(params.get('x'))||(demande==='festival'?festivalStage.x:routes.find(r=>r.to===lieu).arrival))-player.w/2;resetKeys()});}
        const point={bus:HongdaeBus.stops.street.x,passage:window.HongdaeDistrict.crossing,amis:1100,couple:4565,musique:6200,chat:7760,route:4720,'petite-scene':11970,metro:13250,club:10316,cerisier:2250}[lieu];
        if(Number.isFinite(point))player.x=point-player.w/2;
        if (lieu === 'moon-after-dark' && life?.extraStreet()) {
          player.x = images.length * segmentW + .026 * segmentW - player.w / 2;
        }
        // Paint the real first frame before the loading layer starts fading.
        if(welcome.hidden)draw();else drawWelcome(0);
        requestAnimationFrame(frame);
        if(parc||pin?.street==="residential")return;
        devoiler(loading,()=>{if(!welcome.hidden)titre.reprend();});
        if(accueil)loader.prepare(nouvelleHistoire()?KoreaRecit.precharge():null,auReveil()?pourLeReveil:null);
      },accueil);
  });
})();
