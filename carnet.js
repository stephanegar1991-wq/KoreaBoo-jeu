// Carnet de Hana : ce que le jeu retient de ses choix, et ce que ces choix changent.
// Uniquement des règles et des textes. L'affichage se trouve dans ateliers.js, scene.js et chapitre.js.
(() => {
  'use strict';
  const danseuses=['Seo-jin','Na-ri','Ji-won','So-yeon','Hye-jin','Yu-jin'];
  const amis=['Yuna',...danseuses];
  const V=window.KoreaVoisins;

  // Ce que chaque amie apporte pendant une danse, une fois inséparable de Hana. Les calculs sont dans danse.js.
  const aides={
    'Yuna':'Elle crie ton nom : tes deux premiers pas ratés comptent quand même.',
    'Seo-jin':'Elle te montre la bonne touche pendant les dix premiers pas.',
    'Na-ri':'Deux pas « étoile » apparaissent. Ils comptent double.',
    'Ji-won':'Après une erreur, le pas suivant est plus facile et compte comme parfait.',
    'So-yeon':'Elle suit ton rythme : les dix derniers pas pardonnent plus.',
    'Hye-jin':'Au milieu de la danse, chaque pas précis rapporte plus.',
    'Yu-jin':'Au refrain, sa figure emballe tout le monde : beaucoup de points d’un coup.'
  };
  const placesEquipe=2;

  // Seoul Market · les grands paquets laissent de quoi offrir quelque chose en plus.
  const budget=50000;
  const besoins=[
    {id:'ruban',nom:'Ruban',quantite:30,unite:' m'},
    {id:'piles',nom:'Piles',quantite:12,unite:''},
    {id:'boissons',nom:'Boissons',quantite:24,unite:''}
  ];
  const rayon=[
    {id:'ruban-10',besoin:'ruban',nom:'Ruban, 10 m',quantite:10,prix:3000},
    {id:'ruban-30',besoin:'ruban',nom:'Ruban, 30 m',quantite:30,prix:7500},
    {id:'piles-4',besoin:'piles',nom:'Piles, lot de 4',quantite:4,prix:4500},
    {id:'piles-12',besoin:'piles',nom:'Piles, lot de 12',quantite:12,prix:11000},
    {id:'boissons-6',besoin:'boissons',nom:'Boissons, pack de 6',quantite:6,prix:7000},
    {id:'boissons-24',besoin:'boissons',nom:'Boissons, carton de 24',quantite:24,prix:24000},
    {id:'lanternes',extra:true,nom:'Guirlande de lanternes',prix:7000,maximum:1},
    {id:'biscuits',extra:true,nom:'Biscuits pour l’équipe',prix:5000,maximum:1}
  ];
  const wons=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' ')+' ₩';
  // Un « ? » ou un « % » ne passe jamais seul à la ligne suivante.
  const typo=texte=>String(texte).replace(/ ([?!;:»%₩⚡])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
  function panier(choix={}){
    let total=0;const acquis={ruban:0,piles:0,boissons:0},extras=[];
    for(const article of rayon){
      const n=Math.max(0,Math.trunc(Number(choix[article.id]))||0);
      total+=n*article.prix;
      if(article.extra){if(n)extras.push(article.id);}
      else acquis[article.besoin]+=n*article.quantite;
    }
    const manque=besoins.filter(b=>acquis[b.id]<b.quantite).map(b=>b.id);
    return {total,reste:budget-total,acquis,manque,extras,pret:!manque.length&&total<=budget};
  }

  // Kimchi House · chaque danseuse passe commande, puis Hana retrouve à qui va chaque plat.
  const plats=[
    {id:'tteokbokki',nom:'Tteokbokki',description:'Gâteaux de riz, sauce très piquante',ami:'Yu-jin'},
    {id:'bibimbap',nom:'Bibimbap du jardin',description:'Riz, légumes et sésame, sans viande',ami:'So-yeon'},
    {id:'samgyetang',nom:'Samgyetang',description:'Soupe de poulet au ginseng, toute douce',ami:'Ji-won'},
    {id:'pajeon',nom:'Haemul pajeon',description:'Galette croustillante aux fruits de mer',ami:'Hye-jin'},
    {id:'kimchi',nom:'Kimchi jjigae',description:'Ragoût de kimchi et de porc, bien relevé',ami:'Na-ri'}
  ];
  const commandes={
    'Yu-jin':'J’ai répété toute la matinée. Il me faut des gâteaux de riz, et que ça pique !',
    'So-yeon':'Je ne mange ni viande ni poisson. Tu aurais quelque chose pour moi ?',
    'Ji-won':'J’ai pris froid hier soir. Une soupe bien chaude me ferait du bien.',
    'Hye-jin':'Pour moi, des fruits de mer. Et croustillant, de préférence !',
    'Na-ri':'Je rêve d’un ragoût qui réchauffe. Le kimchi, je ne m’en lasse pas !'
  };

  // Dream Books · un mot par bannière. Chaque trait suit l'ordre d'écriture du hangeul, sur une grille de 100.
  const boite=[[[32,67],[32,92]],[[32,67],[68,67],[68,92]],[[32,92],[68,92]]];
  const mots=[
    {id:'bom',ko:'봄',nom:'Printemps',lecture:'bom',traits:[
      [[33,9],[33,38]],[[67,9],[67,38]],[[33,22],[67,22]],[[33,38],[67,38]],
      [[50,44],[50,56]],[[14,56],[86,56]],...boite]},
    {id:'dal',ko:'달',nom:'Lune',lecture:'dal',traits:[
      [[17,14],[52,14]],[[17,14],[17,45],[54,45]],[[71,7],[71,55]],[[71,30],[89,30]],
      [[24,63],[74,63],[74,76]],[[24,76],[74,76]],[[24,76],[24,92],[79,92]]]},
    {id:'chum',ko:'춤',nom:'Danse',lecture:'chum',traits:[
      [[43,4],[58,8]],[[26,16],[74,16],[52,25],[25,40]],[[53,25],[77,40]],
      [[12,50],[88,50]],[[50,50],[50,61]],...boite]}
  ];
  const encres=[{id:'nuit',nom:'Encre de nuit',couleur:'#241a2e'},{id:'cinabre',nom:'Rouge cinabre',couleur:'#b3261e'},{id:'prune',nom:'Prune',couleur:'#6d2a63'}];

  // Bloom & Love · trois bouquets que l'on retrouve devant la scène.
  const fleurs=[
    {id:'cerisier',nom:'Cerisier',bouquet:'fleurs de cerisier',sens:'le renouveau'},
    {id:'pivoine',nom:'Pivoine',bouquet:'pivoines',sens:'la prospérité'},
    {id:'chrysantheme',nom:'Chrysanthème',bouquet:'chrysanthèmes',sens:'la longévité'},
    {id:'hortensia',nom:'Hortensia',bouquet:'hortensias',sens:'la gratitude'},
    {id:'camelia',nom:'Camélia',bouquet:'camélias',sens:'la fidélité'}
  ];
  const rubans=[{id:'or',nom:'Doré',couleur:'#e7b85c'},{id:'rouge',nom:'Rouge',couleur:'#b8293d'},{id:'bleu',nom:'Bleu',couleur:'#3f63b5'},{id:'blanc',nom:'Blanc',couleur:'#f4ead9'}];

  // Glow Beauty · la bonne réponse se lit sur l'illustration du costume choisi.
  const accessoires=[{id:'epingle',nom:'Épingle à breloque'},{id:'pampilles',nom:'Pampilles colorées'},{id:'bronze',nom:'Fleurs de bronze'}];
  const teintes=[{id:'rose',nom:'Rose poudré',couleur:'#bd7f86'},{id:'corail',nom:'Rouge corail',couleur:'#c8443f'},{id:'bordeaux',nom:'Bordeaux',couleur:'#7c1f30'}];
  const accords={
    'lune-mystique':{accessoire:'epingle',teinte:'rose'},
    'cinq-couleurs':{accessoire:'pampilles',teinte:'corail'},
    'voile-defunts':{accessoire:'bronze',teinte:'bordeaux'}
  };
  const harmonie=(costume,choix)=>{const juste=accords[costume]||accords['lune-mystique'];return Number(choix?.accessoire===juste.accessoire)+Number(choix?.teinte===juste.teinte);};

  // Seoul Memories.
  const fonds=[{id:'neons',nom:'Rue de Hongdae'},{id:'cerisiers',nom:'Cerisiers'},{id:'lune',nom:'Pleine lune'}];
  const cadres=[{id:'blanc',nom:'Blanc'},{id:'etoiles',nom:'Étoiles'},{id:'fleurs',nom:'Fleurs'}];
  const places=[{id:'gauche',nom:'À gauche'},{id:'centre',nom:'Au centre'},{id:'droite',nom:'À droite'}];

  // ami : la personne dont le lien se renforce. apres : la mission principale qui la rend disponible.
  // festival : n'a plus de sens une fois la fête passée.
  const secondaires=[
    {id:'barista',ami:'Yuna',nom:'Un café pour Yuna',description:'Yuna sert tout le quartier, mais personne ne lui prépare jamais rien.',lieu:'Sakura Café · Hongdae',apres:'cafe'},
    {id:'defi',ami:'Hye-jin',nom:'Le défi de Hye-jin',description:'Hye-jin laisse le solo du spectacle à Hana si elle atteint 75 % de précision à l’entraînement.',lieu:'Dream Dance Studio · Hongdae',apres:'arcade',festival:true},
    {id:'porte-bonheur',ami:'Na-ri',nom:'L’étoile de Na-ri',description:'Na-ri a perdu son porte-bonheur, sans savoir où.',lieu:'Dream Dance Studio · Hongdae',apres:'arcade'},
    {id:'geste',ami:'Ji-won',nom:'Le geste oublié',description:'Ji-won cherche un enchaînement ancien. Hana l’a appris avec sa mère.',lieu:'Dream Dance Studio · Hongdae',apres:'arcade',festival:true},
    {id:'tapis',ami:'Yu-jin',nom:'Un salto pour le refrain',description:'Yu-jin veut tenter un salto sur scène. Il lui faut des tapis, et quelqu’un pour convaincre Taeho.',lieu:'Dream Dance Studio · Hongdae',apres:'arcade',festival:true},
    {id:'chat',nom:'Le chat du jardin',description:'Le chat tigré du jardin ne touche plus à sa gamelle. Jiho compte sur la patience de Hana.',lieu:'Paw Prints · Rue résidentielle',apres:'arcade',effet:'Le chat du jardin a retrouvé l’appétit, et un nom.'},
    {id:'soiree',nom:'Deux fêtes, un seul soir',description:'Le DJ du Moon After Dark joue en même temps que la troupe, à deux minutes de la scène.',lieu:'Moon After Dark · Hongdae',apres:'fashion',festival:true,effet:'Le Moon After Dark a accepté d’attendre la fin du spectacle.'},
    {id:'invitations',nom:'Trois invitations',description:'Eun a écrit trois invitations à la main, pour trois voisins qui ne viennent jamais.',lieu:'Dream Books · Rue résidentielle',apres:'stationery',festival:true,effet:'Sora, M. Baek et Haeun ont accepté une place au premier rang.'}
  ];
  const invites=['sora','baek','haeun'];
  const chats=[{id:'dalnim',nom:'Dalnim',sens:'la lune'},{id:'gureum',nom:'Gureum',sens:'le nuage'},{id:'bam',nom:'Bam',sens:'la nuit, et la châtaigne'}];

  // --- Le porte-monnaie de Hana ---------------------------------------------
  // La somme n'est jamais stockée : elle se déduit des missions terminées et des achats. Une ancienne partie est donc
  // créditée de ce qu'elle a déjà gagné, et refaire une activité ne rapporte rien de plus.
  // Il est à part du budget du Seoul Market, qui appartient à l'association.
  // Les missions principales ne paient pas tous les cadeaux : Hana choisit à qui offrir, ou se régale. En aidant tout le
  // quartier et en préparant des espressos, elle peut tout offrir et bien manger le jour du festival.
  const poche=8000,parPlat=1000,pourboire=1000,pourboiresParJour=2;
  const salaires={market:5000,restaurant:5000,stationery:6000,flowers:6000,photo:6000};
  const mercis={barista:3000,chat:4000,soiree:6000,invitations:4000};
  // force : les éclairs d'énergie qu'il rend, un pour un encas ou une boisson, deux pour un vrai repas.
  // lieu : la boutique. ami : à qui ce cadeau fera plaisir, Hana doit le deviner. Tout le reste se mange ou se boit sur place.
  // avant : le prix jusqu'à la version 53. Un cadeau déjà acheté garde le prix payé ce jour-là.
  const articles=[
    {id:'latte',lieu:'cafe',nom:'Latte à la fleur de cerisier',prix:3000,force:1,texte:'Mousse rose et sirop de Yuna. À boire en regardant passer la rue.'},
    {id:'gimbap',lieu:'restaurant',nom:'Gimbap de Dae',prix:3500,force:2,texte:'Riz, légumes croquants et sésame. Coupé en dix, parti en cinq minutes.'},
    {id:'hotteok',lieu:'market',nom:'Hotteok tout chaud',prix:2000,force:1,texte:'Une galette fourrée au sucre brun et aux noix. Attention, ça brûle !'},
    {id:'samgak',lieu:'local-market',nom:'Samgak gimbap',prix:1500,force:1,texte:'Un triangle de riz au thon. Le repas des gens en retard.'},
    {id:'soupe',lieu:'local-restaurant',nom:'Soupe du jour',prix:4500,force:2,texte:'Légumes de saison et bouillon du matin. Eunji sert toujours trop.'},
    {id:'cocktail',lieu:'club',nom:'Cocktail du Moon',prix:3000,force:1,texte:'Raisin et citron vert, sans alcool. Violet jusqu’aux glaçons.'},
    {id:'cadre',lieu:'photo',ami:'Yuna',nom:'Cadre « montagne au matin »',prix:10000,avant:6000,texte:'Une photo de Bomi, avec de la brume et un peu de soleil. Pour un mur trop vide.'},
    {id:'cahier',lieu:'stationery',ami:'Seo-jin',nom:'Cahier à grandes pages',prix:8000,avant:5000,texte:'Assez de place pour des pas, des flèches et beaucoup de ratures.'},
    {id:'porte-cartes',lieu:'kverse',ami:'Na-ri',nom:'Porte-cartes à étoiles',prix:9000,avant:6000,texte:'Quarante pochettes pour ranger ses photocards sans les corner.'},
    {id:'jujube',lieu:'market',ami:'Ji-won',nom:'Thé au jujube',prix:9000,avant:5000,texte:'Dans une boîte en bois. Il réchauffe les gorges qui ont pris froid.'},
    {id:'couronne',lieu:'flowers',ami:'So-yeon',nom:'Couronne de fleurs séchées',prix:10000,avant:5000,texte:'Cueillies à l’aube, séchées à l’ombre. Elles garderont leur couleur.'},
    {id:'ecusson',lieu:'fashion',ami:'Hye-jin',nom:'Écusson brodé « tigre »',prix:7000,avant:4000,texte:'À coudre sur un blouson. Il a l’air féroce, mais il est tout doux.'},
    {id:'laits',lieu:'local-market',ami:'Yu-jin',nom:'Laits à la banane, par quatre',prix:7000,avant:5000,texte:'Le rayon se vide toujours avant midi. Quelqu’un doit les adorer.'}
  ];
  const article=id=>articles.find(a=>a.id===id);
  const gagne=(c,{fini=()=>false}={})=>poche+Object.entries(salaires).reduce((s,[id,n])=>s+(fini(id)?n:0),0)+(fini('restaurant')?parPlat*(c.restaurant?.justes.length||0):0)+
    Object.entries(mercis).reduce((s,[id,n])=>s+(c.secondaires[id]==='fait'?n:0),0)+pourboire*c.pourboires;
  // La trottinette : le premier jour est offert, les suivants se paient. Un jour payé vaut à toutes les bornes, jusqu'au soir.
  const prixTrottinette=1000,rues=['street','residential','playground','industrielle'];
  const louee=(c,jour)=>!!c.trottinette?.jours.includes(jour);
  const locationDue=(c,jour)=>!c.trottinette?.jours.length||louee(c,jour)?0:prixTrottinette;
  // Le relevé de la banque, dans le téléphone : d'où vient l'argent de Hana, et où il est parti. La différence est toujours sa bourse.
  const travaux={market:'Les fournitures du Seoul Market',restaurant:'Le service au Kimchi House',stationery:'La bannière de Dream Books',flowers:'Les bouquets de Bloom & Love',photo:'La photo de Seoul Memories'};
  function comptes(c,{fini=()=>false}={}){
    const recus=[{texte:'Ses économies',somme:poche}];
    for(const [id,n] of Object.entries(salaires))if(fini(id))recus.unshift({texte:travaux[id],somme:n+(id==='restaurant'?parPlat*(c.restaurant?.justes.length||0):0)});
    for(const [id,n] of Object.entries(mercis))if(c.secondaires[id]==='fait')recus.unshift({texte:secondaires.find(m=>m.id===id).nom,somme:n});
    if(c.pourboires)recus.unshift({texte:'Les pourboires du Sakura Café',somme:pourboire*c.pourboires});
    const depenses=[...c.achats.map(a=>({texte:article(a.id).nom,jour:a.jour,somme:a.prix})),...(c.trottinette?.jours||[]).slice(1).map(jour=>({texte:'Une journée de trottinette',jour,somme:prixTrottinette}))].reverse().sort((a,b)=>b.jour-a.jour);
    return {recus,depenses};
  }
  const bourse=(c,contexte)=>Math.max(0,gagne(c,contexte)-c.achats.reduce((s,a)=>s+a.prix,0)-prixTrottinette*Math.max(0,(c.trottinette?.jours.length||0)-1));
  // Rend le prix payé, ou null si Hana n'a pas assez.
  function loue(c,contexte,jour){
    const prix=locationDue(c,jour);if(bourse(c,contexte)<prix)return null;
    if(!louee(c,jour))c.trottinette.jours.push(jour);return prix;
  }
  // Celle qu'elle a laissée dans la rue. La nuit, toutes les trottinettes retournent à leur borne.
  const garee=(c,jour)=>{const p=c.trottinette?.place;return p&&p.jour===jour?p:null;};
  // Les clients laissent deux pourboires par jour, pas plus. Après le festival, il n'y a plus de limite.
  const pourboireDu=(c,jour)=>jour>=5||c.pourboires<pourboiresParJour*jour;
  // Le prix d'amie : un commerçant avec qui Hana a discuté un moment lui vend tout un cinquième moins cher.
  const vendeurs={restaurant:'dae',market:'ara','local-market':'jisoo','local-restaurant':'eunji',club:'minho',photo:'bomi',stationery:'eun',kverse:'yeri',flowers:'mira',fashion:'minji'};
  const prixAmi=(c,lieu)=>lieu==='cafe'?!!reponseDe(c,'Yuna'):!!c.voisins[vendeurs[lieu]];
  const prixDe=(c,a)=>prixAmi(c,a.lieu)?Math.round(a.prix*.8/500)*500:a.prix;
  // Ce qu'un voisin apporte à Hana après une vraie conversation : un prix d'amie, ou un éclair d'énergie s'il ne vend rien.
  const apportDe=qui=>Object.values(vendeurs).includes(qui)?'prix':'eclair';
  // Les cadeaux achetés qui attendent dans le sac, et les plats déjà goûtés.
  const sac=c=>articles.filter(a=>a.ami&&c.achats.some(x=>x.id===a.id)&&!c.cadeaux.includes(a.ami));
  const saveurs=c=>articles.filter(a=>!a.ami&&c.achats.some(x=>x.id===a.id));
  // L'énergie de Hana, en éclairs. Elle commence avec trois. Une nuit de sommeil en rend deux, sans jamais dépasser trois :
  // pour aller jusqu'à cinq, il faut manger. Chaque jour, un seul repas et un seul encas redonnent des forces, et la gentillesse
  // d'un voisin une seule fois. Rendre un service ou s'entraîner coûte un éclair. L'histoire principale ne coûte jamais rien :
  // personne n'est bloqué. Pendant une danse, chaque éclair qui reste rattrape un pas raté.
  const energieMax=5,energieMatin=3,energieNuit=2;
  const enEclairs=n=>n===1?'un éclair':(['aucun','un','deux','trois','quatre','cinq'][n]||n)+(n?' éclairs':' éclair');
  function eclairs(c,jour){
    if(jour>=5)return energieMax;
    if(!c.energie)return Math.min(energieMax,energieMatin+c.achats.filter(x=>x.jour===jour).reduce((s,x)=>s+(article(x.id).force||0),0));
    let n=c.energie.reste;for(let j=c.energie.jour;j<jour;j++)n=Math.max(n,Math.min(energieMatin,n+energieNuit));
    return n;
  }
  // Faux si Hana est trop fatiguée. Après le festival, plus rien ne se compte.
  function depense(c,jour){
    if(jour>=5)return true;
    const n=eclairs(c,jour);if(!n)return false;
    c.energie={...c.energie,jour,reste:n-1};return true;
  }
  // Le nombre d'éclairs vraiment gagnés.
  function regagne(c,jour,n){
    if(jour>=5)return 0;
    const avant=eclairs(c,jour);c.energie={...c.energie,jour,reste:Math.min(energieMax,avant+n)};return c.energie.reste-avant;
  }
  // Un voisin qui ne vend rien redonne du courage à Hana, une fois par jour.
  function reconforte(c,jour){
    if(jour>=5||c.energie?.voisin===jour)return 0;
    const n=regagne(c,jour,1);if(n)c.energie.voisin=jour;return n;
  }
  // Ce que Hana peut encore manger aujourd'hui : « repas », « encas », les deux, ou rien.
  const genre=a=>a.force>1?'repas':'encas';
  const faim=(c,jour)=>['repas','encas'].filter(g=>!c.achats.some(x=>x.jour===jour&&article(x.id).force&&genre(article(x.id))===g));
  // Pourquoi un article n'est pas en vente pour Hana en ce moment, ou null. Jour 5 : après le festival, plus de limite par jour.
  function refus(c,id,jour,contexte){
    const a=article(id);
    if(a.ami&&c.achats.some(x=>x.id===id))return c.cadeaux.includes(a.ami)?'offert':'sac';
    if(!a.ami&&jour<5&&c.achats.some(x=>x.id===id&&x.jour===jour))return 'goute';
    if(!a.ami&&jour<5&&!faim(c,jour).includes(genre(a)))return genre(a);
    return bourse(c,contexte)<prixDe(c,a)?'cher':null;
  }

  // Une confidence par personnage : sa question, trois réponses possibles pour Hana, et ce qu'il en retient.
  // Hana garde son secret. Ses réponses peuvent le frôler, jamais le raconter.
  const confidences={
    'Yuna':{question:['Dis, avant Hongdae, tu vivais où ? Tu n’en parles jamais.','pensive'],reponses:[
      {id:'montagne',texte:'En montagne. Longtemps.',reaction:['La montagne ? Voilà pourquoi tu regardes toujours le ciel ! Ici, il faut lever la tête un peu plus haut.','rire'],rappel:'J’ai cherché une photo de montagne pour le mur du café. Pour que tu te sentes chez toi.'},
      {id:'partout',texte:'Un peu partout. Jamais longtemps.',reaction:['Alors pose ta valise ici. Le café ouvre tôt, et tu as déjà ta table.','sourire'],rappel:'Toujours à Hongdae ? Tant mieux. Ta table commence à te connaître.'},
      {id:'aujourdhui',texte:'Je préfère te parler d’aujourd’hui.',reaction:['Va pour aujourd’hui. Et si un jour tu veux parler d’hier, je ferai du thé.','sourire'],rappel:'Le thé est prêt, si tu veux parler. Et si tu ne veux pas, il est bon quand même.'}]},
    'Seo-jin':{question:['À chaque fois qu’une porte s’ouvre, tu regardes la sortie. Pourquoi ?','pensive'],reponses:[
      {id:'habitude',texte:'Une vieille habitude.',reaction:['Garde-la. Une danseuse doit toujours savoir où elle est. Mais ici, personne ne te chassera.','douce'],rappel:'Aujourd’hui, tu n’as pas regardé la porte une seule fois.'},
      {id:'peur',texte:'J’ai peur qu’on vienne me chercher.',reaction:['Alors place-toi près de moi. Personne n’entre dans mon studio sans me dire bonjour.','inquiete'],rappel:'J’ai changé ta place dans la formation. De là, tu vois toute la salle.'},
      {id:'cafe',texte:'Je guette Na-ri. Elle me doit un café.',reaction:['Elle m’en doit onze. Fais la queue !','rire'],rappel:'Na-ri t’a remboursé ton café ? Moi non plus.'}]},
    'Na-ri':{question:['Si tu étais une chanson, tu serais laquelle ? Réponds vite, sans réfléchir !','ravie'],reponses:[
      {id:'berceuse',texte:'Une berceuse.',reaction:['Oh… Ma mère m’en chantait une tous les soirs. On en fera une version qui danse !','timide'],rappel:'J’ai posé un beat sur une berceuse. Ne le dis pas à Seo-jin, elle va vouloir le garder !'},
      {id:'refrain',texte:'Un refrain impossible à oublier.',reaction:['Ça, c’est moi ! Bon, d’accord, on partage.','taquine'],rappel:'Tu es dans ma tête depuis ce matin. Le refrain, je veux dire !'},
      {id:'silence',texte:'Le silence juste avant la musique.',reaction:['J’en ai la chair de poule ! C’est le meilleur moment, en vrai.','surprise'],rappel:'Maintenant, j’écoute le silence avant chaque morceau. C’est ta faute !'}]},
    'Ji-won':{question:['Dans la danse des masques, on dit qu’un masque montre ce que le visage n’ose pas dire. Tu y crois ?','pensive'],reponses:[
      {id:'cacher',texte:'Un masque sert surtout à se cacher.',reaction:['Parfois. Mais on choisit toujours celui que l’on porte. C’est déjà un aveu.','douce'],rappel:'J’ai repensé aux masques. Si tu en portes un, tu peux le poser ici.'},
      {id:'vrai',texte:'Oui. On danse plus vrai quand personne ne nous voit.',reaction:['C’est ce que disait ma grand-mère. Presque mot pour mot.','surprise'],rappel:'Ma grand-mère t’aurait gardée des heures à table. Elle aimait les gens qui parlent vrai.'},
      {id:'longtemps',texte:'J’en ai porté un trop longtemps.',reaction:['Alors je suis contente de voir ton visage, Hana.','douce'],rappel:'Tu as le visage reposé aujourd’hui. Ça te va bien.'}]},
    'So-yeon':{question:['Tu préfères l’aube ou le crépuscule ?','pensive'],reponses:[
      {id:'aube',texte:'L’aube. Tout est réparé.',reaction:['Réparé… C’est un joli mot pour un matin. Je vais danser avec.','douce'],rappel:'Je me suis levée pour voir l’aube. Tu avais raison, elle répare.'},
      {id:'crepuscule',texte:'Le crépuscule. J’apprends à l’aimer.',reaction:['Il y a des heures qu’on apprivoise. Je resterai avec toi, si tu veux.','douce'],rappel:'Tu regardes le soir tomber avec moi, un de ces jours ?'},
      {id:'midi',texte:'Midi. C’est l’heure de manger.',reaction:['Moi qui attendais un poème ! Je garde quand même ta réponse.','timide'],rappel:'Il est midi quelque part. Tu as mangé ?'}]},
    'Hye-jin':{question:['Dis-moi un truc que personne ne sait sur toi. N’importe quoi.','taquine'],reponses:[
      {id:'serrure',texte:'Je sais ouvrir n’importe quelle serrure.',reaction:['Ha ! Toi, je t’appelle le jour où Seo-jin perd ses clés.','rire'],rappel:'Seo-jin a encore perdu ses clés. J’ai failli donner ton nom.'},
      {id:'rire',texte:'Je n’avais pas ri depuis des années.',reaction:['Bon. Alors on a du retard à rattraper. Ne compte pas sur moi pour être sage.','fiere'],rappel:'Je t’ai entendue rire, l’autre fois. Ça fait un peu de retard en moins.'},
      {id:'toi',texte:'Toi d’abord.',reaction:['Je dors avec un tigre en peluche. Répète-le, et je nie tout.','crie'],rappel:'Le tigre s’appelle Général. Tu n’as rien entendu.'}]},
    'Yu-jin':{question:['Si tout Séoul te regardait pendant une minute, tu ferais quoi ?','neutre'],reponses:[
      {id:'danser',texte:'Je danserais.',reaction:['Bonne réponse ! Et moi, je ferais un salto juste derrière toi.','ravie'],rappel:'Une minute devant tout Séoul… J’ai déjà commencé la chorégraphie !'},
      {id:'pardon',texte:'Je demanderais pardon.',reaction:['Pardon ? Une minute, c’est long. Il te resterait du temps pour danser.','emue'],rappel:'Ta minute, je n’ai pas oublié. Je te garde la fin pour danser.'},
      {id:'cacher',texte:'Je me cacherais derrière toi.',reaction:['Vas-y, il y a de la place ! Mais je te pousse devant au refrain.','rire'],rappel:'La place derrière moi est toujours libre. Jusqu’au refrain !'}]}
  };
  // Un moment à deux, quand l'amitié est assez solide : ce que la personne confie, et ce que Hana répond.
  const secrets={
    'Yuna':{recit:[['J’ai ouvert ce café avec trois chaises et un prêt que je n’osais pas avouer à mes parents.','pensive'],['Il y a encore des matins où je me demande si je ne vais pas devoir le fermer.','inquiete']],reponses:[
      {id:'porte',texte:'Si tu fermes, je m’assois devant la porte.',reaction:['Alors je suis obligée de tenir. On ne met pas Hana à la rue !','rire'],rappel:'La porte est ouverte. Tu peux t’asseoir dedans, c’est mieux que devant !'},
      {id:'comptes',texte:'Montre-moi les comptes. On cherchera ensemble.',reaction:['On ne me l’avait jamais proposé. D’accord. Un de ces soirs, avec un gâteau.','emue'],rappel:'J’ai préparé les comptes. Je crois qu’à deux, ils feront moins peur.'}]},
    'Seo-jin':{recit:[['J’avais signé un contrat à l’étranger. La valise était prête. La veille du départ, ma cheville a cédé.','pensive'],['J’ai ouvert le studio pour ne plus y penser. Ça ne marche pas très bien.','triste']],reponses:[
      {id:'quartier',texte:'Tu fais danser tout un quartier, maintenant.',reaction:['Tout un quartier… Je n’avais jamais compté comme ça.','douce'],rappel:'« Tout un quartier »… Je me le répète, les matins difficiles.'},
      {id:'cheville',texte:'Et ta cheville, elle dit quoi aujourd’hui ?',reaction:['Elle annonce la pluie mieux que la météo. Et parfois, le soir, elle danse encore.','rire'],rappel:'Ma cheville annonce du beau temps. Je te tiens au courant.'}]},
    'Na-ri':{recit:[['On dit que je ris tout le temps. C’est pratique : personne ne me demande si ça va.','timide'],['J’ai passé douze auditions. Douze fois « merci, au suivant ».','triste']],reponses:[
      {id:'treize',texte:'La treizième, je viens avec toi.',reaction:['Tu tiendras une pancarte ? Avec des paillettes ? Promis ?','ravie'],rappel:'J’ai acheté les paillettes pour ta pancarte. Beaucoup trop de paillettes.'},
      {id:'va',texte:'Et toi, est-ce que ça va ?',reaction:['… Pas toujours. Mais là, oui. Merci de demander.','emue'],rappel:'Au fait, ça va. Je voulais te le dire avant que tu demandes !'}]},
    'Ji-won':{recit:[['Ma grand-mère est partie l’hiver dernier. Depuis, je répète ses gestes un par un, tous les matins.','triste'],['J’ai peur d’en perdre un, et que personne ne s’en aperçoive.','inquiete']],reponses:[
      {id:'deux',texte:'Apprends-les-moi. On sera deux à s’en souvenir.',reaction:['Deux, c’est déjà une tradition. Merci, Hana.','emue'],rappel:'Tu te rappelles la main gauche ? Moi aussi. Tu vois : elle n’est pas perdue.'},
      {id:'reste',texte:'Elle te les a donnés. Ils ne partiront pas.',reaction:['J’aimerais en être aussi sûre que toi. Je vais essayer.','douce'],rappel:'Ce matin, un geste est revenu tout seul. J’ai pensé à ce que tu m’as dit.'}]},
    'So-yeon':{recit:[['Avant, je dansais pour des salles pleines, et je ne voyais personne. Maintenant, je danse pour une seule personne à la fois.','pensive'],['Ces jours-ci, c’est souvent toi. Ça ne te dérange pas ?','timide']],reponses:[
      {id:'continue',texte:'Non. Continue.',reaction:['Alors je continue.','douce'],rappel:'J’ai dansé ce matin, la salle était vide. Enfin, presque : je pensais à toi.'},
      {id:'absente',texte:'Moi, je danse pour quelqu’un qui n’est plus là.',reaction:['Je l’avais deviné. Ça se voit quand tu lèves les yeux.','emue'],rappel:'Quand tu lèves les yeux en dansant, je lève les miens aussi. Comme ça, on est deux à regarder.'}]},
    'Hye-jin':{recit:[['J’ai quitté la maison à dix-sept ans, avec un sac et une enceinte. Pendant un an, j’ai dansé au carrefour.','neutre'],['Seo-jin passait tous les jours. Un soir, elle m’a tendu une clé du studio. Sans un mot.','pensive']],reponses:[
      {id:'reste',texte:'Et tu n’es plus jamais repartie.',reaction:['Où veux-tu que j’aille ? Ici, le sol est parfait.','fiere'],rappel:'Le sol est toujours parfait. Je viens de le vérifier avec l’épaule.'},
      {id:'sac',texte:'Moi aussi, je suis partie avec un sac.',reaction:['Je sais. On se reconnaît, entre nous. Tu peux le poser, maintenant.','douce'],rappel:'Ton sac, tu l’as posé ? Je vérifie, c’est tout.'}]},
    'Yu-jin':{recit:[['Ne le répète à personne : avant chaque saut, je ferme les yeux et je compte jusqu’à deux.','timide'],['Une fois, j’ai compté jusqu’à trois. J’ai eu tellement peur que je n’ai plus bougé.','inquiete']],reponses:[
      {id:'saute',texte:'Moi, j’ai sauté une fois sans compter.',reaction:['Et on t’a rattrapée ? … D’accord. La prochaine fois, ce sera moi.','emue'],rappel:'Si tu sautes, je suis en dessous. C’est dit.'},
      {id:'ensemble',texte:'Alors on comptera ensemble.',reaction:['Un, deux, et on y va ! Tu crois que ça marche aussi pour les examens ?','ravie'],rappel:'Un, deux… Tu vois, je compte mieux avec toi.'}]}
  };
  const secretDe=(c,nom)=>secrets[nom]?.reponses.find(r=>r.id===c.secrets?.[nom])||null;
  const reponseDe=(c,nom)=>confidences[nom]?.reponses.find(r=>r.id===c.reponses?.[nom])||null;

  const objet=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:null;
  const parmi=(liste,id,defaut=null)=>liste.some(x=>x.id===id)?id:defaut;
  const borne=(v,a,b)=>Math.min(b,Math.max(a,Math.round(Number(v))||0));
  // Une sauvegarde absente, ancienne ou abîmée donne toujours un carnet utilisable.
  function charger(donnees){
    const d=objet(donnees)||{},c={market:null,restaurant:null,stationery:null,flowers:null,music:null,photo:null,karaoke:null,secondaires:{},reponses:{},secrets:{},voisins:{},invites:[],chat:null,soir:null,fin:d.fin===true,achats:[],cadeaux:[],equipe:[],energie:null,pourboires:borne(d.pourboires,0,999),trottinette:{jours:[],place:null}};
    const m=objet(d.market);if(m)c.market={extra:['lanternes','biscuits'].includes(m.extra)?m.extra:null,reste:borne(m.reste,0,budget)};
    const r=objet(d.restaurant);if(r)c.restaurant={justes:Array.isArray(r.justes)?danseuses.filter(n=>r.justes.includes(n)):[]};
    const s=objet(d.stationery);if(s)c.stationery={mot:parmi(mots,s.mot,'bom'),encre:parmi(encres,s.encre,'nuit')};
    const f=objet(d.flowers);if(f)c.flowers={bouquets:[0,1,2].map(i=>parmi(fleurs,f.bouquets?.[i],'cerisier')),ruban:parmi(rubans,f.ruban,'or')};
    const b=objet(d.music);if(b)c.music={accessoire:parmi(accessoires,b.accessoire,'epingle'),teinte:parmi(teintes,b.teinte,'rose')};
    const p=objet(d.photo);if(p)c.photo={fond:parmi(fonds,p.fond,'neons'),cadre:parmi(cadres,p.cadre,'blanc'),place:parmi(places,p.place,'centre'),nettete:borne(p.nettete,0,100)};
    const k=objet(d.karaoke);if(k&&amis.includes(k.duo))c.karaoke={duo:k.duo,justesse:borne(k.justesse,0,100)};
    for(const {id} of secondaires){const etat=objet(d.secondaires)?.[id];if(['demande','trouve','fait'].includes(etat))c.secondaires[id]=etat;}
    const dites=objet(d.reponses)||{};for(const nom of amis)if(confidences[nom].reponses.some(r=>r.id===dites[nom]))c.reponses[nom]=dites[nom];
    const dits=objet(d.secrets)||{};for(const nom of amis)if(secrets[nom].reponses.some(r=>r.id===dits[nom]))c.secrets[nom]=dits[nom];
    const croises=objet(d.voisins)||{};for(const qui of V.noms)if(V.reponseDe(qui,croises[qui]))c.voisins[qui]=croises[qui];
    if(Array.isArray(d.invites))c.invites=invites.filter(x=>d.invites.includes(x));
    c.chat=parmi(chats,d.chat);
    if(Array.isArray(d.achats))for(const x of d.achats.slice(0,300)){
      const a=objet(x)&&article(x.id);
      if(a&&[1,2,3,4,5].includes(x.jour)&&!(a.ami&&c.achats.some(y=>y.id===a.id)))c.achats.push({id:a.id,jour:x.jour,prix:typeof x.prix==='number'?borne(x.prix,0,50000):a.avant??a.prix});
    }
    if(Array.isArray(d.cadeaux))c.cadeaux=amis.filter(nom=>d.cadeaux.includes(nom)&&c.achats.some(x=>article(x.id).ami===nom));
    if(Array.isArray(d.equipe))c.equipe=[...new Set(d.equipe)].filter(nom=>amis.includes(nom)).slice(-placesEquipe);
    const e=objet(d.energie);if(e&&[1,2,3,4].includes(e.jour)){c.energie={jour:e.jour,reste:borne(e.reste,0,energieMax)};if(e.voisin===e.jour)c.energie.voisin=e.jour;}
    const t=objet(d.trottinette);
    if(t&&Array.isArray(t.jours)){
      c.trottinette.jours=[1,2,3,4,5].filter(j=>t.jours.includes(j));
      const p=objet(t.place);
      if(p&&rues.includes(p.scene)&&c.trottinette.jours.includes(p.jour)&&Number.isFinite(p.x)&&p.x>0&&p.x<20000)c.trottinette.place={scene:p.scene,x:Math.round(p.x),sens:p.sens<0?-1:1,jour:p.jour};
    }
    // Une fin déjà obtenue reste acquise, même si les seuils ont changé depuis.
    const g=objet(d.soir);if(g){const f=borne(g.ferveur,0,100);c.soir={ferveur:f,precision:borne(g.precision,0,100),fin:parmi(fins,g.fin,f>=85?'inoubliable':f>=60?'triomphe':'soiree')};}
    return c;
  }

  // Les liens se déduisent de l'histoire : rien ne peut être compté deux fois.
  // Le cinquième cœur ne s'ouvre qu'avec un cadeau bien choisi.
  function liens(c,{fini=()=>false,studio={},costume=null}={}){
    const points=Object.fromEntries(amis.map(nom=>[nom,nom==='Yuna'?Number(fini('cafe')):Number(fini('arcade'))]));
    for(const nom of c.restaurant?.justes||[])points[nom]++;
    if(c.photo)for(const nom of danseuses)points[nom]++;
    if(c.karaoke){points.Yuna++;points[c.karaoke.duo]+=2;}
    for(const s of secondaires)if(s.ami&&c.secondaires[s.id]==='fait')points[s.ami]+=2;
    for(const nom of amis)points[nom]+=Number(!!reponseDe(c,nom))+Number(!!secretDe(c,nom));
    if(costume)points['Seo-jin']++;
    if((studio.best||0)>=75)points['Seo-jin']++;
    if(c.market?.extra==='biscuits')points['Yu-jin']++;
    if(c.market?.extra==='lanternes')points.Yuna++;
    if(c.flowers)points['So-yeon']++;
    for(const nom of c.cadeaux)points[nom]++;
    return Object.fromEntries(amis.map(nom=>[nom,Math.min(c.cadeaux.includes(nom)?5:4,points[nom])]));
  }
  const niveau=n=>n>=5?'Inséparables':n>=4?'Amies':n>=2?'Complices':n>=1?'Connaissances':'À rencontrer';
  function prochesDe(c,contexte){
    const l=liens(c,contexte);return [...amis].sort((a,b)=>l[b]-l[a]||amis.indexOf(a)-amis.indexOf(b));
  }
  const inseparables=(c,contexte)=>{const l=liens(c,contexte);return prochesDe(c,contexte).filter(nom=>l[nom]>=5);};

  // Les deux amies qui aident Hana pendant une danse : son dernier choix, complété par ses plus proches.
  function equipe(c,contexte){
    const possibles=inseparables(c,contexte);
    return [...new Set([...c.equipe.filter(nom=>possibles.includes(nom)),...possibles])].slice(0,placesEquipe);
  }
  // Une amie de plus prend la place de celle qui attend depuis le plus longtemps.
  function choisitAmie(c,contexte,nom){
    const e=equipe(c,contexte);if(!inseparables(c,contexte).includes(nom)||e.includes(nom))return e;
    c.equipe=[...e,nom].slice(-placesEquipe);return equipe(c,contexte);
  }

  // Ferveur du public avant même le premier pas : jusqu'à 55, dont 14 pour les amitiés. La danse apporte les 45 derniers.
  // La plus belle fin demande donc un quartier conquis, des amies proches et une danse réussie.
  const curieux=3,avantDanse=55,danse=.45;
  function preparation(c,contexte={}){
    const {studio={},costume=null}=contexte,liste=[],ajoute=(texte,points)=>{if(points>0)liste.push({texte,points});};
    // Une amie compte pour 1, une amie inséparable pour 2.
    ajoute('Tes amies à tes côtés',Object.values(liens(c,contexte)).reduce((somme,n)=>somme+Math.max(0,n-3),0));
    ajoute('Répétitions au studio',Math.min(6,Math.floor((studio.xp||0)/16)));
    ajoute('Coiffure et maquillage accordés au costume',costume&&c.music?2*harmonie(costume,c.music):0);
    ajoute('Bannière calligraphiée',c.stationery?3:0);
    ajoute('Fleurs de la scène',c.flowers?3:0);
    ajoute('Guirlande de lanternes',c.market?.extra==='lanternes'?3:0);
    ajoute('Biscuits partagés avec l’équipe',c.market?.extra==='biscuits'?3:0);
    ajoute('Bénévoles bien nourris',Math.round((c.restaurant?.justes.length||0)*.6));
    ajoute('Affiche avec la photo de groupe',c.photo?(c.photo.nettete>=70?3:1):0);
    ajoute('Complicité du duo au karaoké',c.karaoke?(c.karaoke.justesse>=60?2:1):0);
    ajoute('Services rendus dans le quartier',secondaires.filter(s=>c.secondaires[s.id]==='fait').length);
    ajoute('Voisins venus te voir danser',Math.min(3,Math.ceil(Object.keys(c.voisins).length/7)));
    return liste;
  }
  const elan=liste=>curieux+liste.reduce((somme,x)=>somme+x.points,0);
  const ferveur=(liste,precision)=>borne(elan(liste)+precision*danse,0,100);
  const fins=[{id:'inoubliable',titre:'Une nuit inoubliable',des:90},{id:'triomphe',titre:'Un beau triomphe',des:60},{id:'soiree',titre:'Une belle soirée',des:0}];
  const issue=n=>fins.find(f=>n>=f.des);
  const nomFin=soir=>(fins.find(f=>f.id===soir.fin)||issue(soir.ferveur)).titre;
  // La fin juste au-dessus, ou rien quand Hana a déjà la plus belle.
  const suivante=n=>fins.filter(f=>f.des>n).at(-1)||null;
  // L'expérience acquise au studio rend le tempo un peu plus indulgent sur scène.
  const aisance=xp=>.22+Math.min(.05,(Number(xp)||0)/2400);

  // L'heure du récit avance avec les missions du jour : petit-déjeuner le matin, préparatifs l'après-midi,
  // coucher de soleil quand il est temps de rentrer. La veille du festival, le karaoké se passe le soir.
  // heures : une de plus que d'étapes, dans l'ordre où elles sont terminées. tard : jusqu'où va la soirée si Hana traîne.
  const journees={
    1:{etapes:['cafe','arcade','fashion','market','restaurant'],heures:[8,9.5,11.5,14,16.5,18.9],tard:21},
    2:{etapes:['stationery','flowers','repetition'],heures:[8,11,14.5,18.9],tard:21},
    3:{etapes:['music','photo','karaoke'],heures:[8.5,12.5,20.2,22.5],tard:23.5}
  };
  function heure({jour=1,fait=()=>false,fini=false}={}){
    if(fini)return {jour:5,heure:8,libre:true};
    const j=journees[jour];if(!j)return {jour:4,heure:22,suite:22,libre:false};
    const n=j.etapes.filter(id=>fait(id)).length;
    return {jour,heure:j.heures[n],suite:j.heures[n+1]??j.tard,libre:false};
  }

  const reactions={
    'lune-mystique':{
      'Seo-jin':'La Lune mystique… Je garderai la scène dans le noir jusqu’à ton premier pas. Ils entendront ta clochette avant de te voir.',
      public:'Le public allume ses téléphones un par un. Toute la place ressemble à un ciel étoilé.'},
    'cinq-couleurs':{
      'Seo-jin':'Les Cinq Couleurs sacrées ! Garde tes éventails ouverts jusqu’à la dernière note, on doit les voir du fond du parc.',
      public:'Les enfants reconnaissent les cinq couleurs et agitent des rubans. Des pétales bleus, rouges, jaunes, blancs et noirs volent au-dessus de la foule.'},
    'voile-defunts':{
      'Seo-jin':'Avec le Voile des défunts, bouge lentement. Laisse danser le tissu, et la foule se taira.',
      public:'Les anciens du quartier se taisent les premiers. Puis toute la place retient son souffle, sous une pluie de pétales rouges.'}
  };

  // Petites phrases des personnages. Seules celles qui correspondent à l'histoire du joueur sont proposées.
  const nomDe=(liste,id)=>liste.find(x=>x.id===id)?.nom||'';
  function bavardage(nom,c,{fini=()=>false,studio={},costume=null,jour=1}={}){
    const p=[],dit=(vrai,texte)=>{if(vrai)p.push(texte);};
    const servi=c.restaurant?.justes.includes(nom),duo=c.karaoke?.duo===nom,fait=id=>c.secondaires[id]==='fait',centre=fleurs.find(x=>x.id===c.flowers?.bouquets[1]);
    if(jour>=4&&!c.fin){
      if(c.soir)return [nom==='Yuna'?'Te voilà ! Retourne vite devant la scène, je te rejoins.':'Quelle danse ! File, Yuna te cherche devant la scène.'];
      return [nom==='Yuna'?'Qu’est-ce que tu fais encore ici ? Tout le monde t’attend devant la scène, au Playground !':'C’est ce soir ! On se retrouve au Playground, devant la scène.'];
    }
    if(nom==='Yuna'){
      dit(c.fin,'Quelle soirée ! On m’en parle encore à chaque café.');
      dit(duo,'Notre duo au Moon Karaoke… Je n’ai plus de voix, mais je recommence quand tu veux !');
      dit(fait('barista'),'Ton espresso m’a fait tenir toute la journée. Tu as un talent caché !');
      dit(c.flowers,'Je suis passée devant la scène. Ces '+centre?.bouquet+', au centre… On s’arrête pour les regarder.');
      dit(c.market?.extra==='lanternes','Tu as trouvé des lanternes sans dépasser le budget ? Il faudra m’apprendre.');
      dit(c.restaurant,'Les bénévoles parlent encore du repas chez Dae.');
      dit(fini('cafe'),'Installe-toi, la table sous la fresque est à toi.');
    }
    if(nom==='Seo-jin'){
      dit(c.fin,'J’ai déjà reçu trois demandes pour la troupe. Tu nous as porté chance.');
      dit(costume&&!c.fin,'Minji m’a montré ton costume. J’ai déjà une idée pour ton entrée en scène.');
      dit((studio.best||0)>=85&&!c.fin,(studio.best||0)+' % à l’entraînement. Tu es prête, Hana.');
      dit((studio.best||0)>0&&(studio.best||0)<60,'Ne regarde pas tes pieds. Écoute, le corps suivra.');
      dit(fait('geste'),c.fin?'Le geste de ta mère, au tout début… Je n’avais jamais entendu Hongdae aussi silencieux.':'Ji-won m’a montré le geste de ta mère. On ouvrira la danse avec.');
      dit(c.stationery,'« '+(c.stationery?nomDe(mots,c.stationery.mot):'')+' » au-dessus de la scène… Un seul mot, c’est ce qu’il fallait.');
    }
    if(nom==='Na-ri'){
      dit(duo,'Notre duo, je l’ai enregistré. Non, je ne l’effacerai pas !');
      dit(fait('porte-bonheur'),'Mon étoile est revenue sur mon téléphone. Grâce à toi !');
      dit(c.photo,'J’ai mis notre photo en fond d’écran. J’ai fermé les yeux, mais tant pis !');
      dit(servi,'Tu t’es souvenue du kimchi jjigae ! J’en ai repris deux fois.');
    }
    if(nom==='Ji-won'){
      dit(duo,'Je ne chante jamais devant les autres. Avec toi, c’était facile.');
      dit(fait('geste'),c.fin?'Le geste de ta mère a ouvert la danse. Je crois qu’elle aurait été fière.':'Le geste de ta mère ouvrira la danse. Je crois qu’elle aurait aimé voir ça.');
      dit(servi,'Ta soupe m’a remise sur pied. Merci, Hana.');
      dit(costume==='lune-mystique','La Lune mystique… Ma grand-mère portait un hanbok de cette couleur.');
    }
    if(nom==='So-yeon'){
      dit(duo,'Quand tu as chanté, j’ai eu envie de danser. C’est rare.');
      dit(c.flowers,'Tu as mis des '+centre?.bouquet+' au centre de la scène. Pour '+centre?.sens+', non ?');
      dit(servi,'Tu as retenu que je ne mangeais pas de viande. Ça compte pour moi.');
      dit(costume==='voile-defunts',c.fin?'Ton voile bougeait comme de la fumée. J’ai suivi, sans réfléchir.':'Ton voile bouge comme de la fumée. J’adapterai mes gestes aux tiens.');
    }
    if(nom==='Hye-jin'){
      dit(duo,'Tu chantes comme tu danses, sans freiner. J’aime bien.');
      dit(fait('defi'),c.fin?'Le solo, je ne regrette pas de te l’avoir laissé. Enfin… pas trop !':'Tu as gagné. Le solo du milieu est à toi, ne me fais pas regretter !');
      dit(!c.fin&&c.secondaires.defi==='demande'&&(studio.best||0)>0,(studio.best||0)+' % ? Je t’attends à 75.');
      dit(servi,'La galette était parfaite. Croustillante, comme promis.');
    }
    if(nom==='Yu-jin'){
      dit(duo,'Tu couvrais ma voix. Prends-le comme un compliment.');
      dit(c.market?.extra==='biscuits','C’est toi qui as pensé aux biscuits ? Je t’adopte.');
      dit(servi,'Le tteokbokki m’a fait pleurer. C’était exactement ça.');
      dit(fait('tapis'),c.fin?'Tu as vu mon salto ? Taeho a applaudi le premier. Il dit que non, mais Bomi a une photo !':'Taeho veut poser les tapis lui-même. Il a dit « pour Hana », pas « pour toi » !');
      dit(costume==='cinq-couleurs',c.fin?'Les Cinq Couleurs sur un beat hip-hop. On l’a fait, et c’était encore mieux que dans ma tête !':'Les Cinq Couleurs sur un beat hip-hop. J’attends ça depuis toujours.');
    }
    dit(c.cadeaux.includes(nom),{
      'Yuna':'Ta montagne est au mur, juste au-dessus de ta table. Les clients demandent où c’est.',
      'Seo-jin':'Ton cahier est déjà à moitié plein. J’y ai même écrit une danse que je n’avais jamais osé noter.',
      'Na-ri':'Mes photocards ont enfin une maison ! La première page, c’est notre troupe.',
      'Ji-won':'Je bois ton thé tous les matins, avant de répéter. Ma voix va beaucoup mieux.',
      'So-yeon':'La couronne est au-dessus de mon miroir. Je la regarde avant chaque danse.',
      'Hye-jin':'L’écusson ? Cousu dans la doublure. Comme ça, personne ne le voit. Sauf toi.',
      'Yu-jin':'Il me reste un lait à la banane. Je le garde pour toi. Enfin… dépêche-toi quand même !'
    }[nom]);
    dit(reponseDe(c,nom),reponseDe(c,nom)?.rappel);
    dit(secretDe(c,nom),secretDe(c,nom)?.rappel);
    return p.filter(Boolean);
  }
  // Les commerçants se souviennent aussi du travail terminé.
  function apres(id,c){
    if(id==='market'&&c.market)return c.fin&&c.market.extra==='lanternes'?'Yuna m’a rapporté ta guirlande, enroulée avec soin. Je la garde pour l’an prochain.':c.market.extra==='lanternes'?'Les lanternes sont déjà parties vers la scène. Tu as bien calculé !':c.market.extra==='biscuits'?'Les biscuits n’ont pas tenu une heure. Les bénévoles te remercient !':c.fin?'Les stands ont tenu toute la nuit grâce à toi.':'Tout y était, au won près. Les stands sont montés grâce à toi.';
    if(id==='restaurant'&&c.restaurant)return c.restaurant.justes.length>=5?'Cinq commandes, cinq bons plats. Si tu cherches du travail, la porte est ouverte !':'Tout le monde a bien mangé. Reviens quand tu veux, le ragoût est encore chaud.';
    if(id==='stationery'&&c.stationery)return 'Ta bannière est accrochée au-dessus de la scène. « '+nomDe(mots,c.stationery.mot)+' », les passants lèvent la tête pour la lire.';
    if(id==='flowers'&&c.flowers)return c.fin?'Tes bouquets ont tenu toute la nuit. J’en ai fait sécher un, il est à toi.':'Je passe arroser tes bouquets chaque soir. Ils seront parfaits pour le festival.';
    if(id==='music'&&c.music)return c.fin?'On parle encore de ta coiffure dans la rue. Assieds-toi, on invente la suivante !':'Reviens me voir quand tu veux. Ton costume mérite qu’on y travaille encore.';
    if(id==='photo'&&c.photo)return c.photo.nettete>=70?'Ta photo est sur toutes les affiches du quartier. On vous reconnaît de loin !':'Elle est un peu floue, mais tout le monde y rit. C’est celle-là que je préfère.';
    if(id==='karaoke'&&c.karaoke)return 'La salle du fond réclame encore votre duo. Toi et '+c.karaoke.duo+', quand vous voulez !';
    return null;
  }

  // Nouvelle partie : seule l'histoire recommence. Les réglages et l'avatar restent en place,
  // et la partie remplacée est gardée pour pouvoir la reprendre.
  const precedente='koreaboo-partie-precedente';
  const deHistoire=cle=>cle==='koreaboo-hongdae-story'||cle==='koreaboo-sakura-training'||cle.startsWith('koreaboo-hana-');
  function extraire(memoire){
    const partie={};
    for(let i=0;i<memoire.length;i++){const cle=memoire.key(i);if(deHistoire(cle))partie[cle]=memoire.getItem(cle);}
    return partie;
  }
  function lire(texte){try{return objet(JSON.parse(texte));}catch{return null;}}
  const commencee=partie=>(lire(partie['koreaboo-hongdae-story'])?.completed||[]).length>0;
  const ancienne=memoire=>lire(memoire.getItem(precedente));
  function recommencer(memoire){
    const partie=extraire(memoire);
    // Une partie à peine ouverte ne remplace pas une vraie progression déjà mise de côté.
    if(commencee(partie)||!ancienne(memoire))memoire.setItem(precedente,JSON.stringify(partie));
    for(const cle of Object.keys(partie))memoire.removeItem(cle);
  }
  function reprendre(memoire){
    const retour=ancienne(memoire);if(!retour)return false;
    const partie=extraire(memoire);
    for(const cle of Object.keys(partie))memoire.removeItem(cle);
    for(const [cle,valeur] of Object.entries(retour))if(deHistoire(cle)&&typeof valeur==='string')memoire.setItem(cle,valeur);
    if(commencee(partie))memoire.setItem(precedente,JSON.stringify(partie));else memoire.removeItem(precedente);
    return true;
  }

  window.KoreaCarnet={articles,article,salaires,mercis,poche,parPlat,pourboire,pourboiresParJour,pourboireDu,gagne,bourse,comptes,prixTrottinette,louee,locationDue,loue,garee,sac,saveurs,vendeurs,prixAmi,prixDe,apportDe,energieMax,energieMatin,energieNuit,enEclairs,reconforte,genre,faim,eclairs,depense,regagne,aides,placesEquipe,equipe,choisitAmie,refus,recommencer,reprendre,ancienne:memoire=>{const p=ancienne(memoire);return !!p&&commencee(p);},amis,danseuses,budget,besoins,rayon,wons,typo,panier,plats,commandes,mots,encres,fleurs,rubans,accessoires,teintes,accords,harmonie,fonds,cadres,places,secondaires,invites,chats,confidences,reponseDe,secrets,secretDe,charger,liens,niveau,prochesDe,inseparables,preparation,curieux,avantDanse,danse,elan,ferveur,fins,nomFin,suivante,journees,heure,issue,aisance,reactions,bavardage,apres,nomDe};
})();
