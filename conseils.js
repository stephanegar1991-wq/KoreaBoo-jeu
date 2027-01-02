// Petits conseils : chaque règle du jeu est expliquée une seule fois, en une phrase, au moment où elle devient utile.
// Rien n'est bloqué. Le conseil montre la partie de l'écran dont il parle, puis s'efface. Tout reste à relire dans le menu.
(() => {
  'use strict';
  const cle='koreaboo-hana-conseils',$=s=>document.querySelector(s);
  const C=window.KoreaCarnet;
  // si : le moment où le conseil devient utile. fini : le joueur a compris tout seul. cible : ce que le conseil montre.
  // dehors : le conseil attend la rue. Dans une pièce, il passerait devant les gens.
  // haut : le conseil reste en haut de l'écran, pour ne pas cacher Hana.
  // tactile : la même phrase pour un écran tactile. presse : passe devant les autres, parce que c'est maintenant que ça compte.
  // doigts : une règle qui n'existe que sur un écran tactile.
  // s : la situation de Hana, donnée par game.js. maison : 'chambre' ou 'couloir' quand elle est à Sodam Residence. prise : quelque chose est à portée de main.
  // Le premier matin, chaque touche arrive quand on en a besoin : marcher dans la chambre, sortir le téléphone quand il vibre, utiliser devant le bureau ou la porte,
  // suivre le losange dans le couloir, courir dans la rue, monter dans le bus à l'arrêt, parler au café.
  const liste=[
    {id:'marcher',titre:'Se promener',texte:'Garde la touche ← ou → enfoncée pour marcher.',tactile:'Garde le doigt sur une flèche, en bas de l’écran, pour marcher.',cible:'.cluster',haut:true,presse:true,
      si:s=>!s.fait('cafe'),fini:s=>s.marche>200},
    {id:'telephone',titre:s=>s.message?'Un message !':'Ton téléphone',
      texte:s=>s.message?'Ton téléphone vibre. Appuie sur T, ou clique ici, pour le sortir.':'Tes missions, tes messages et le plan du quartier sont ici. Appuie sur T, ou clique sur ce bouton.',
      tactile:s=>s.message?'Ton téléphone vibre. Touche ce bouton pour le sortir.':'Tes missions, tes messages et le plan du quartier sont ici. Touche ce bouton.',generiqueTitre:'Le téléphone de Hana',generique:'La touche T, ou le bouton en haut à droite, sort le téléphone. Tu y trouves tes messages, tes missions, le plan du quartier, tes amies et ton argent.',generiqueTactile:'Le bouton en haut à droite sort le téléphone. Tu y trouves tes messages, tes missions, le plan du quartier, tes amies et ton argent.',cible:'#mapButton',haut:true,presse:true,
      si:s=>s.vu('marcher')&&(s.message||s.fait('cafe')),fini:s=>s.telephone},
    {id:'utiliser',titre:'À portée de main',texte:'Une étiquette apparaît ? Clique dessus, ou appuie sur E. Les portes s’ouvrent de la même façon.',tactile:'Un bouton apparaît à droite ? Touche-le. Les portes s’ouvrent de la même façon.',cible:'#interactFloat',haut:true,presse:true,
      si:s=>!!s.maison&&s.prise&&!s.fait('cafe')&&s.vu('marcher'),fini:s=>s.usages>0||s.dehors},
    {id:'objectif',titre:'Où aller ?',texte:'Suis le losange doré : il mène à ta mission. Clique ici pour la relire.',tactile:'Suis le losange doré : il mène à ta mission. Touche ce cadre pour la relire.',generique:'Suis le losange doré : il mène à ta mission. Le cadre en haut à gauche te la rappelle.',cible:'#missionTracker',presse:true,
      si:s=>(s.dehors||s.maison==='couloir')&&!s.fait('cafe')&&s.vu('marcher'),fini:s=>!s.dehors&&s.maison!=='couloir'||s.temps>4&&s.avance>1000},
    {id:'courir',titre:'Courir',texte:'Appuie deux fois sur ← ou →, et garde la touche enfoncée. La touche Maj marche aussi.',tactile:'Touche deux fois la même flèche, et garde le doigt dessus.',cible:'.cluster',haut:true,presse:true,dehors:true,
      si:s=>!s.fait('cafe')&&s.vu('objectif'),fini:s=>s.course>260},
    {id:'bus',titre:'Le bus 01',texte:'Il relie la rue résidentielle et Hongdae. Quand ses portes sont ouvertes, appuie sur E pour monter.',tactile:'Il relie la rue résidentielle et Hongdae. Quand ses portes sont ouvertes, touche « Monter ».',cible:'#busBoard',presse:true,dehors:true,
      si:s=>s.arret&&s.pose&&!s.roule&&!s.fini,fini:s=>!s.arret},
    {id:'parler',titre:'Parler aux gens',texte:'Clique sur quelqu’un, ou approche-toi et appuie sur E.',tactile:'Approche-toi de quelqu’un, puis touche « Parler ».',presse:true,
      si:s=>!s.dehors&&!s.maison&&!s.fait('cafe'),fini:s=>s.conversations>0||s.dehors},
    {id:'fatigue',titre:'Hana est fatiguée',generiqueTitre:'Quand Hana est fatiguée',texte:'Un repas rend deux éclairs, un encas un seul, une bonne nuit deux. En attendant, les missions principales restent possibles.',cible:'#etatHana',presse:true,
      si:s=>s.eclairs===0&&!s.fini},
    {id:'chambre',titre:'Rentrer dormir',texte:'La journée est finie. À Sodam Residence, au bout du couloir, la porte 104 mène à la chambre de Hana. Son lit l’attend.',generique:'À la fin de la journée, rentre à Sodam Residence : au bout du couloir, la porte 104 mène à la chambre de Hana et à son lit.',cible:'#missionTracker',presse:true,dehors:true,
      si:s=>s.repos&&!s.fini},
    {id:'aide',titre:s=>s.inseparables.length>1?'Tes amies vont t’aider à danser':s.inseparables[0]+' va t’aider à danser',
      texte:s=>(s.inseparables.length>1?'Chacune aide à sa façon.':C.aides[s.inseparables[0]])+' Avant chaque danse, tu choisis deux amies.',generique:'À cinq cœurs, une amie peut t’aider pendant une danse. Tu en choisis deux avant de commencer.',generiqueTitre:'L’aide des amies',cible:'#mapButton',presse:true,
      si:s=>s.inseparables.length>0},
    {id:'soir',titre:'Avant d’entrer en scène',texte:'Ce soir, chaque éclair rattrapera un pas raté. Prends un repas et un encas avant de danser : tu peux monter jusqu’à cinq.',generiqueTitre:'Le soir du festival',generique:'Pendant la danse, chaque éclair rattrape un pas raté. Un repas et un encas avant de monter sur scène : tu peux aller jusqu’à cinq.',cible:'#etatHana',presse:true,
      si:s=>s.jour===4&&!s.danse&&!s.fini},
    {id:'choisir',titre:'À toi de choisir',texte:s=>s.missions>1?'Plusieurs missions t’attendent. Ouvre ton téléphone pour suivre celle que tu veux : le losange doré t’y mènera.':'Une mission t’attend. Ouvre ton téléphone et choisis de la suivre : le losange doré t’y mènera.',generique:'Quand plusieurs missions t’attendent, ouvre ton téléphone pour suivre celle que tu veux : le losange doré t’y mènera.',cible:'#mapButton',presse:true,dehors:true,
      si:s=>s.fait('cafe')&&s.missions>(s.suivie?1:0)},
    {id:'energie',titre:'L’énergie de Hana',texte:'S’entraîner ou rendre un service coûte un éclair. Une nuit en rend deux, sans dépasser trois. Pour en avoir plus, il faut manger.',cible:'#etatHana',dehors:true,
      si:s=>s.fait('cafe')&&!s.fini},
    {id:'zoom',doigts:true,titre:'Regarder de près',texte:'Pose deux doigts sur l’écran et écarte-les pour zoomer. Quand tu les lèves, la vue redevient normale.',dehors:true,
      si:s=>s.fait('cafe')&&!s.fini},
    {id:'playground',titre:'Le grand escalier',texte:'La place du Playground est en haut. Approche-toi des marches et appuie sur E pour monter.',tactile:'La place du Playground est en haut. Approche-toi des marches, puis touche « Monter ».',haut:true,presse:true,dehors:true,
      si:s=>s.lieu==='playground',fini:s=>s.lieu!=='playground'},
    {id:'fleche',titre:'Suis la flèche',texte:'Marche jusqu’au bout de la rue, du côté de la flèche : Hana continue toute seule dans le lieu suivant.',haut:true,dehors:true,
      si:s=>s.fleche==='vers'&&(s.fait('cafe')||s.lieu==='residential'),fini:s=>!s.fleche},
    {id:'trottinette',titre:'Des trottinettes à louer',texte:'Devant la borne, appuie sur E. Aujourd’hui, c’est offert, puis 1 000 ₩ par jour. Garde ← ou → pour rouler, et appuie sur ↓ pour descendre.',tactile:'Devant la borne, touche « Louer ». Aujourd’hui, c’est offert, puis 1 000 ₩ par jour. Garde le doigt sur une flèche pour rouler, et touche « Descendre » où tu veux.',generique:'La première journée est offerte, puis c’est 1 000 ₩ par jour. Descends où tu veux : la nuit, la trottinette retourne à sa borne.',haut:true,dehors:true,
      si:s=>s.borne&&s.fait('cafe')&&!s.roule,fini:s=>s.roule},
    {id:'sonner',titre:'Chez les voisins',texte:'On n’entre pas chez les gens : appuie sur E pour sonner. Si la personne est là, elle t’ouvre et vous parlez sur le pas de sa porte.',tactile:'On n’entre pas chez les gens : touche « Sonner ». Si la personne est là, elle t’ouvre et vous parlez sur le pas de sa porte.',haut:true,dehors:true,
      si:s=>s.sonnette&&s.fait('cafe'),fini:s=>!s.sonnette},
    {id:'pause',titre:'Faire une pause',texte:'Échap ouvre la pause : le son, l’image, les commandes. Ta partie s’enregistre toute seule.',tactile:'Ce bouton ouvre la pause : le son, l’image, les commandes. Ta partie s’enregistre toute seule.',cible:'#menuButton',dehors:true,
      si:s=>s.fait('cafe')&&!s.fini},
    {id:'ferveur',titre:'La ferveur du public',texte:'Chaque préparatif donne envie de venir au festival. Plus la ferveur est haute, plus la fin sera belle. Elle se lit dans ton téléphone, avec les missions.',cible:'#mapButton',dehors:true,
      si:s=>s.fait('arcade')&&!s.danse&&!s.fini},
    {id:'services',titre:'Quelqu’un a besoin de toi',texte:'Un « ! » au-dessus d’une personne ? Elle a quelque chose à te demander. Tu y gagnes des cœurs, de l’argent ou du public.',cible:'#mapButton',
      si:s=>s.fait('fashion')&&s.services>0&&!s.fini},
    {id:'argent',titre:'Ton porte-monnaie',texte:'Chaque jour, un repas et un encas te redonnent de l’énergie. Un cadeau, lui, touche une amie. Discute avec les commerçants : tu y gagnes un prix d’amie, ou un éclair.',cible:'#etatHana',dehors:true,
      si:s=>(s.fait('market')||s.fait('restaurant'))&&!s.fini},
    {id:'cadeau',titre:'Le dernier cœur',texte:s=>s.amie+' tient à toi. Un cadeau bien choisi ouvrira son dernier cœur, et elle pourra t’aider à danser.',generique:'Le cinquième cœur d’une amie s’ouvre avec un cadeau bien choisi. Elle peut alors t’aider à danser.',cible:'#mapButton',dehors:true,
      si:s=>!!s.amie&&!s.fini}
  ];
  const dit=(x,s)=>typeof x==='function'?x(s):x;

  // situation() : l'état du jeu. libre() : vrai si Hana se promène, sans fiche ni carte à l'écran.
  window.KoreaConseils=({situation,libre,loadJson,saveJson})=>{
    const lus=loadJson(cle,{vus:[]}).vus,vus=new Set(Array.isArray(lus)?lus.filter(id=>liste.some(c=>c.id===id)):[]);
    const carte=$('#conseil'),tactile=()=>matchMedia('(pointer:coarse)').matches;
    let actuel=null,reste=0,duree=1,attente=1.2,pause=0,marche=0,course=0,depart=0,ancien=null,conversations=0,usages=0;
    const vise=c=>{const n=c.cible&&$(c.cible);return n&&n.getClientRects().length?n:null;};
    // marche, course : les pas faits depuis le début. avance : ceux faits depuis que le conseil est là, et temps : depuis quand.
    const etat=()=>{const s=situation();return Object.assign(s,{marche,course,avance:marche-depart,temps:duree-reste,conversations,usages,vu:id=>vus.has(id)&&actuel?.id!==id});};
    const phrase=(c,s)=>C.typo(dit(tactile()&&c.tactile||c.texte,s));
    // À côté de ce qu'il montre : à droite s'il y a la place, sinon dessous, sinon au-dessus.
    function place(){
      const n=vise(actuel),l=innerWidth,h=innerHeight,w=carte.offsetWidth,t=carte.offsetHeight,m=10;
      // En haut, entre le nom du lieu et les boutons s'il y a la place : le décor et ses étiquettes restent visibles.
      const coins=[...document.querySelectorAll('.hud-location-stack>*,.hud .utility')].map(q=>q.getBoundingClientRect()).filter(r=>r.width);
      let x=(l-w)/2,y=Math.max(m,h*.12);
      if(coins.every(r=>r.right+m<x||r.left-m>x+w))y=Math.max(m,Math.min(...coins.map(r=>r.top),y));
      if(n&&!actuel.haut){
        // Rien ne passe devant la jauge ou la mission : le conseil se met à côté de tout le bloc.
        const r=n.getBoundingClientRect(),bloc=n.closest('.hud-location-stack')?.getBoundingClientRect(),droite=Math.max(r.right,bloc?.right||0),dessous=r.bottom+12+t<h*.8;
        // À droite du bloc, il part du haut : plus bas, il cacherait les étiquettes du décor.
        if(droite+14+w<=l-m&&dessous)[x,y]=[droite+14,bloc?.top??r.top];
        else[x,y]=[r.left+r.width/2-w/2,dessous?r.bottom+12:r.top-t-12];
      }
      carte.style.left=Math.round(Math.min(l-w-m,Math.max(m,x)))+'px';carte.style.top=Math.round(Math.min(h-t-m,Math.max(m,y)))+'px';
    }
    function montre(c,s){
      window.HongdaeAudio?.touche?.('conseil');actuel=c;depart=marche;vus.add(c.id);saveJson(cle,{vus:[...vus]});
      carte.querySelector('strong').textContent=C.typo(dit(c.titre,s));
      const texte=phrase(c,s);carte.querySelector('p').textContent=texte;
      reste=duree=4+texte.length*.065;carte.hidden=false;place();vise(c)?.classList.add('vise');
      requestAnimationFrame(()=>carte.classList.add('show'));
    }
    function ferme(delai=c=>c?.presse?1.5:14){
      if(!actuel)return;
      document.querySelectorAll('.vise').forEach(n=>n.classList.remove('vise'));carte.classList.remove('show');carte.hidden=true;
      attente=delai(actuel);actuel=null;
    }
    carte.querySelector('button').onclick=()=>ferme();
    addEventListener('resize',()=>{if(actuel)place();});
    // À chaque image. x : la position de Hana, pour savoir si elle a vraiment marché. court : elle est en train de courir.
    function tic(dt,x,court=false){
      if(ancien!==null&&Math.abs(x-ancien)<80){marche+=Math.abs(x-ancien);if(court)course+=Math.abs(x-ancien);}ancien=x;
      const ok=libre();
      if(actuel){
        // Une fiche s'ouvre : le conseil attend derrière, sans perdre son temps de lecture.
        carte.classList.toggle('attend',!ok);if(!ok)return;
        reste-=dt;const s=etat();
        // Hana entre quelque part avant la fin de la lecture : le conseil s'efface et reviendra dans la rue.
        if(actuel.dehors&&!s.dehors){if(reste>duree*.5){vus.delete(actuel.id);saveJson(cle,{vus:[...vus]});}ferme();}
        else if(reste<=0||actuel.fini?.(s))ferme();
        return;
      }
      if(!ok){pause=.6;return;}
      attente-=dt;pause-=dt;if(pause>0)return;pause=.4;
      const s=etat(),c=liste.find(c=>!vus.has(c.id)&&(!c.doigts||tactile())&&(c.presse||attente<=0)&&(c.presse?attente<=12.5:true)&&(!c.dehors||s.dehors)&&c.si(s)&&!c.fini?.(s));
      if(c)montre(c,s);
    }
    // Tout ce qui a déjà été expliqué, dans le menu.
    function html(){
      const s=situation(),ici=liste.filter(c=>!c.doigts||tactile()),bases=ici.filter(c=>['marcher','courir','utiliser','objectif','parler','telephone'].includes(c.id)),autres=ici.filter(c=>!bases.includes(c)&&vus.has(c.id));
      const ligne=c=>'<li><strong>'+C.typo(c.generiqueTitre||dit(c.titre,s))+'</strong><p>'+C.typo(tactile()&&c.generiqueTactile||c.generique||tactile()&&c.tactile||dit(c.texte,s))+'</p></li>';
      return '<ul class="conseils-liste">'+[...bases,...autres].map(ligne).join('')+'</ul>'+(autres.length<ici.length-bases.length?'<p class="carnet-note">D’autres conseils s’ajouteront ici au fil de l’histoire.</p>':'');
    }
    // Le joueur a trouvé tout seul : inutile de le lui expliquer.
    function acquis(id){if(actuel?.id===id)ferme();if(!vus.has(id)){vus.add(id);saveJson(cle,{vus:[...vus]});}}
    return {tic,html,ferme,acquis,connu:id=>vus.has(id)&&actuel?.id!==id,parle:()=>{conversations++;},utilise:()=>{usages++;},get actuel(){return actuel?.id||null;}};
  };
  window.KoreaConseils.liste=liste;
})();
