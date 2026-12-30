// La vie dans les pièces : les commerçants accueillent Hana, des clients passent, la troupe répète et bavarde.
// Rien ici ne bloque le joueur. Ce fichier décide qui fait quoi ; game.js dessine, passants.js affiche les bulles.
// Les personnages suivent les mêmes règles que Hana : de profil, pieds posés au sol, demi-tours progressifs.
(() => {
  'use strict';
  // --- Textes ----------------------------------------------------------------
  // Accueil de chacun : la première fois, puis quand il connaît Hana, puis quand elle lui a parlé d'elle.
  const saluts={
    yuna:['Hana ! Par ici !','Hana ! Je te fais un café ?','Hana ! Ta table est libre.'],
    minji:['Bienvenue ! Touche les tissus, ils sont là pour ça.','Hana ! Viens voir, j’ai du nouveau.','Te voilà ! Je pensais justement à toi.'],
    jun:['Bienvenue ! Ici, tout s’essaie.','Hana ! Cette lumière te va bien.','Hana ! Alors, quelles nouvelles ?'],
    dae:['Bienvenue ! Installe-toi où tu veux.','Hana ! Tu as faim, j’espère ?','Comme d’habitude, Hana ?'],
    ara:['Bienvenue ! Prends ton temps.','Bonjour, Hana ! Il te manque quelque chose ?','Ah, ma cliente préférée !'],
    sol:['Bienvenue ! Les micros sont déjà chauds.','Hana ! On chante, aujourd’hui ?','Hana ! La scène t’attendait.'],
    bomi:['Bienvenue ! Garde ce sourire.','Hana ! Ne bouge plus… Parfait !','Voilà mon modèle préféré !'],
    eun:['Bienvenue. Ici, on a tout son temps.','Bonjour, Hana. Je finis ma page.','Hana ! J’ai pensé à toi en rangeant.'],
    mira:['Bienvenue ! Respire, c’est offert.','Hana ! Sens-moi ces pivoines.','Hana ! Les fleurs te réclamaient.'],
    jin:['Bienvenue. Tu peux t’asseoir partout.','Bonjour, Hana. Essaie donc le canapé.','Hana ! Ta place est libre.'],
    sora:['Bonjour ! Tu cherches quelqu’un ?','Te revoilà, ma grande !','Ma grande ! Entre, entre.'],
    jiyoon:['Bienvenue ! Tu cherches un toit ?','Hana ! Toujours pas décidée ?','Hana ! Je cherche encore, promis.'],
    jisoo:['Bienvenue chez Haru Mart !','Coucou, Hana !','Hana ! Enfin quelqu’un à qui parler.'],
    taeho:['Salut ! L’échauffement d’abord.','Hana ! Prête à transpirer ?','Hana ! Le tapis du fond est libre.'],
    minseo:['Bonjour ! N’oublie pas ta clé.','Te revoilà, Hana !','Hana ! La cuisine est libre.'],
    jiho:['Bienvenue ! Doucement, il y en a qui dorment.','Hana ! La perruche t’a reconnue.','Hana ! Tout le monde t’attendait.'],
    eunji:['Entre, entre ! Le bouillon est chaud.','Hana ! Tu as mangé ?','Ta place est libre, Hana.'],
    baek:['Tiens, une visite !','Ah, Hana. Le feu est allumé.','Hana ! J’ai une histoire pour toi.'],
    haeun:['Bienvenue. Prends ton temps.','Entre, Hana.','Hana. La maison t’a entendue venir.'],
    minho:['Bienvenue au Moon After Dark.','Hana ! La piste est à toi.','Hana ! Je t’ai gardé un tabouret.'],
    yeri:['Bienvenue ! Les vinyles sont près de la porte.','Hana ! Tu tombes bien, il y a du nouveau.','Hana ! J’ai un morceau pour toi.'],
    hyun:['Salut ! Il reste des postes.','Hana ! Prête à rejouer ?','Hana ! Le poste sept est libre.']
  };
  const troupe={
    salut:['Hana ! Échauffe-toi, on reprend.','Te voilà ! On a gardé ta place.','Hana ! Écoute, la musique est prête.'],
    fete:['Hana ! On se retrouve au Playground !'],
    fini:['Hana ! La troupe est au complet.','Te voilà ! On danse, pour le plaisir ?'],
    compte:'Et cinq, six, sept, huit !',
    adieux:['À tout à l’heure !','Reviens danser !','À bientôt, Hana !']
  };
  const communs={
    retour:['Déjà de retour ?','Tu as oublié quelque chose ?','Encore toi ! Tant mieux.'],
    soir:['Bonsoir, Hana !','Bonsoir, Hana ! La journée a été longue ?'],
    fete:['Hana ! C’est le grand soir !','Tu n’es pas encore au Playground ?'],
    danse:['Hana ! Quelle danse !'],
    fini:['Voilà notre danseuse !','Hana ! On parle encore de ta danse.'],
    adieux:['À bientôt !','Reviens quand tu veux !','À bientôt, Hana !']
  };
  // Une question d'un client, une réponse du commerçant. Ils se vouvoient, contrairement à Hana.
  // rayons : les endroits où un client s'arrête, sur la largeur de la pièce. monde : combien de clients le jour, puis le soir.
  const pieces={
    fashion:{monde:[2,1],rayons:[.237,.345,.47,.595,.71],clients:[['Vous l’avez en plus petit ?','Je regarde derrière. Deux minutes !'],['Cette couleur me va, vous croyez ?','Elle vous attendait.'],['C’est pour un mariage.','Alors, on évite le blanc !']]},
    music:{monde:[1,1],rayons:[.21,.29,.37,.64,.71],clients:[['Quelque chose de léger, pour le jour ?','Celui-ci. On l’oublie en une minute.'],['C’est pour offrir.','Je vous fais un joli ruban.'],['Ce rouge, il tient longtemps ?','Plus longtemps que le café.']]},
    restaurant:{monde:[1,2],rayons:[.15,.32,.47,.6],clients:[['Deux kimchi jjigae à emporter !','Bien chauds, les voilà !'],['C’est très piquant ?','Un peu. Enfin… oui.'],['C’était délicieux !','Revenez avec vos amis !']]},
    market:{monde:[2,1],rayons:[.18,.27,.38,.5,.6],clients:[['Il reste du gimbap ?','Tout en bas. Il est de ce matin.'],['Je vous dois combien ?','Quatre mille deux cents wons.'],['Il me manque cent wons…','C’est bon pour cette fois !']]},
    karaoke:{monde:[1,2],rayons:[.17,.3,.43,.75],clients:[['On peut réserver pour ce soir ?','C’est noté. Apportez votre voix !'],['On a chanté faux pendant une heure…','C’est la règle de la maison !'],['Quelqu’un a trouvé mon écharpe ?','Sur la banquette. Comme hier.']]},
    photo:{monde:[1,1],rayons:[.17,.37,.52,.66,.75],clients:[['J’avais les yeux fermés…','On recommence, c’est offert !'],['Mes photos sont prêtes ?','Encore tièdes !'],['On tient à cinq, là-dedans ?','À sept. J’ai vérifié.']]},
    stationery:{monde:[1,1],rayons:[.17,.29,.41,.56,.64],clients:[['Un livre pour un long trajet ?','Celui-ci. Vous raterez votre arrêt.'],['Vous avez du papier à lettres ?','Toujours. Il ne manque que vous.'],['Je cherche un livre bleu…','C’est un bon début.']]},
    flowers:{monde:[1,1],rayons:[.17,.265,.34,.58,.68,.8],clients:[['Un bouquet pour me faire pardonner…','Un grand, alors !'],['Elles tiendront longtemps ?','Une semaine, si vous leur parlez.'],['C’est pour ma mère.','Des camélias. Elle comprendra.']]},
    furniture:{monde:[1,0],rayons:[.17,.27,.38,.48,.76],clients:[['Elle est solide, cette chaise ?','J’ai dansé dessus.'],['Vous livrez au troisième étage ?','Avec mon cousin, oui.']]},
    apartments:{monde:[1,1],rayons:[.17,.56,.74],clients:[['J’ai du courrier ?','Une carte postale ! Quelle chance.'],['L’ascenseur est réparé ?','Depuis ce matin. Croisons les doigts.']]},
    realty:{monde:[1,0],rayons:[.2,.29,.36,.5],clients:[['Vous avez quelque chose avec un balcon ?','Petit, mais plein sud.'],['C’est loin du métro ?','Quatre minutes. Trois en courant.']]},
    'local-market':{monde:[2,1],rayons:[.16,.26,.4,.55,.67],clients:[['Il reste du lait à la banane ?','Un seul ! Dépêchez-vous.'],['Un sachet, s’il vous plaît.','Tout de suite !'],['C’est ouvert toute la nuit ?','Oui. Et moi aussi, hélas.']]},
    gosiwon:{monde:[1,1],rayons:[.294,.41,.7,.9],clients:[['Il y a encore de l’eau chaude ?','Oui, mais faites vite !'],['Je sors ! Je rentrerai tard.','La lampe du couloir restera allumée.']]},
    pets:{monde:[1,0],rayons:[.18,.31,.44,.55],clients:[['Mon chat ne mange plus que le bleu…','Il a bon goût.'],['Il mord, le petit gris ?','Seulement les lacets.']]},
    'local-restaurant':{monde:[1,2],rayons:[.2,.55,.72,.82],clients:[['La même soupe que d’habitude !','Avec un couvercle bien fermé.'],['Je peux en emporter ?','Pour vous, toujours.'],['C’était comme chez ma grand-mère.','Alors revenez dimanche !']]},
    kverse:{monde:[2,1],rayons:[.16,.29,.43,.52,.66],clients:[['L’album est sorti ?','Ce matin. Il en reste trois.'],['Vous auriez la carte de… non, rien.','Deuxième tiroir. Je ne dirai rien.']]},
    respawn:{monde:[1,2],rayons:[.16,.28,.4,.53,.64],clients:[['J’ai perdu contre un enfant…','C’est mon champion. Normal.'],['À demain, même heure ?','Même poste, même chaise.']]}
  };
  // Pendant la pause, deux danseuses se parlent. [qui, sa phrase, qui répond, la réponse]
  const pauses={
    toujours:[
      ['Na-ri','Et si on ajoutait un saut ?','Ji-won','Et si on gardait nos genoux ?'],
      ['Ji-won','Tu comptes à voix haute, tu sais.','Na-ri','Pas du tout ! Cinq, six…'],
      ['Hye-jin','Tu as mangé mon gimbap ?','Yu-jin','Il m’a suivie tout seul.'],
      ['Yu-jin','Encore une fois, plus vite !','Hye-jin','Plus vite, ou plus juste ?'],
      ['Seo-jin','So-yeon, respire !','So-yeon','Je respire. C’est le sol qui monte.']],
    3:[['Hye-jin','C’est demain. Tu dors, toi ?','Yu-jin','D’un œil.'],['Na-ri','J’ai le trac jusque dans les cheveux.','Ji-won','Alors ils danseront aussi.']],
    5:[['Na-ri','On refait la fin ? Juste pour nous.','Ji-won','Toujours.'],['Yu-jin','Ma mère a filmé. On ne voit que son pouce.','Hye-jin','C’est son meilleur film !']]
  };

  // --- Outils ----------------------------------------------------------------
  const {sin,cos,PI,exp,abs,sign,min,max,sqrt,hypot}=Math;
  const borne=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,doux=t=>{t=borne(t,0,1);return t*t*(3-2*t);};
  const suit=(a,b,vif,dt)=>a+(b-a)*(1-exp(-vif*dt));
  let hasard=Math.random;
  const pioche=liste=>liste[Math.floor(hasard()*liste.length)],entre2=(a,b)=>a+(b-a)*hasard();
  const lecture=texte=>1.5+texte.length*.05;

  // --- Un corps ----------------------------------------------------------------
  // dir : 1 vers la droite. pose : quel dessin. Tout changement passe par un profil plus étroit, jamais d'un coup.
  const TOUR=.28,GESTE=.26;
  const acteur=(dir=1,pose=0,graine=0)=>({dir,pose,avant:{dir,pose},change:1,duree:TOUR,graine,t:0,penche:0,tete:0,appui:0,poids:.006,prochainAppui:4,hoche:0,incline:0,rythme:0});
  function vise(a,dir,pose=a.pose){
    if(a.change<1||(dir===a.dir&&pose===a.pose))return;
    a.avant={dir:a.dir,pose:a.pose};a.duree=dir!==a.dir?TOUR:GESTE;a.dir=dir;a.pose=pose;a.change=0;
  }
  function vu(a){
    const u=doux(a.change),b=u<.5?a.avant:a,creux=a.avant.dir!==a.dir?.42:.22;
    return {dir:b.dir*(1-(a.change<1?creux*sin(PI*u):0)),pose:b.pose};
  }
  function anime(a,dt,{penche=0,tete=0,rythme=0}={}){
    a.t+=dt;a.change=min(1,a.change+dt/a.duree);
    a.penche=suit(a.penche,penche,4,dt);a.tete=suit(a.tete,tete,4,dt);a.rythme=suit(a.rythme,rythme,1.6,dt);
    a.hoche=max(0,a.hoche-dt/.75);a.incline=max(0,a.incline-dt/1.25);
    // Personne ne reste planté : le poids passe d'une jambe à l'autre de temps en temps.
    if(a.t>a.prochainAppui){a.poids=-sign(a.poids)*entre2(.004,.008);a.prochainAppui=a.t+entre2(4,9);}
    a.appui=suit(a.appui,a.poids,1.8,dt);
  }
  // La forme du corps, en part de sa hauteur. temps : un battement de musique vaut 1.
  function corps(a,temps=0){
    const g=a.graine,tourne=a.change<1?sin(PI*doux(a.change)):0,r=a.rythme,b=temps+g*.02;
    return {
      souffle:sin(a.t*1.78+g),
      hanche:a.appui+r*.034*sin(PI*b),
      epaule:-a.appui*.4+.0022*sin(a.t*1.17+g)-r*.02*sin(PI*b-.5),
      tete:a.tete+.03*sin(PI*a.hoche)**2+r*.013*sin(PI*b-1.1),
      penche:a.penche+.15*sin(PI*a.incline)**2+.004*sin(a.t*.83+g*2),
      plie:.35*tourne+r*.95*(.5+.5*cos(2*PI*b))
    };
  }

  // --- La pièce ------------------------------------------------------------------
  let ici=null,derniers=[],nombre=0;
  const sorties=new Map(),felicites=new Set();
  const nuitTombe=m=>!!(m.couchant||m.nuit);
  // Combien de clients à la fois : plus le soir dans les restaurants, presque personne pendant la fête.
  function affluence(lieu,m={}){
    const p=pieces[lieu];if(!p)return 0;
    if(m.fete)return ['restaurant','market','local-market'].includes(lieu)?1:0;
    const n=p.monde[nuitTombe(m)?1:0];return m.matin?min(1,n):n;
  }
  function salut({qui,lieu,connue,amie,moment:m={},maintenant=0}){
    const [neuve,habituee,proche]=saluts[qui]||saluts.yuna;
    if(!connue&&!amie)return neuve;
    if(maintenant-(sorties.get(lieu)??-999)<40)return pioche(communs.retour);
    if(m.danse&&m.fete)return pioche(communs.danse);
    if(m.fete)return pioche(communs.fete);
    if(m.fini&&!felicites.has(qui)){felicites.add(qui);return pioche(communs.fini);}
    if(nuitTombe(m)&&hasard()<.35)return pioche(communs.soir);
    return amie?hasard()<.7?proche:habituee:habituee;
  }
  // porte, seuil : dans une pièce en volume, d'où viennent les clients (dehors, juste derrière la porte) et sur quelle ligne ils la passent. Ailleurs, ils arrivent par la sortie.
  // Hana entre. staff : où se tient le commerçant. voie(x) : jusqu'où on peut marcher au fond. stature(pied) : la taille d'un adulte.
  function entre(o){
    hasard=o.hasard||Math.random;
    const lieu=o.lieu,troupeIci=lieu==='arcade';
    ici={...o,porte:o.porte??o.sortie,seuil:o.seuil??o.fond,moment:o.moment||{},t:0,parole:null,file:[],places:new Map(),pas:new Map(),clients:[],service:null,suivant:entre2(3,9),accueil:null,regard:{fin:0,dir:1,tete:0,penche:0}};
    // Dans sa chambre, Hana est seule.
    if(!troupeIci&&!o.qui)return;
    const versPorte=o.sortie<o.staff?-1:1;
    if(troupeIci){
      ici.troupe=o.danseuses.map((d,i)=>({...acteur(1,0,i*1.7),nom:d.name,x:d.x*o.largeur,force:0}));
      ici.repet={phase:hasard()<.6?'danse':'pause',temps:0,fin:entre2(14,22),sens:1,virage:0,causerie:2.5};
      const m=ici.moment;ici.accueil={qui:0,texte:!o.connue?troupe.compte:pioche(m.fete?troupe.fete:m.fini?troupe.fini:troupe.salut),t:0,versHana:o.connue};
      return;
    }
    // Il était occupé : il se tourne vers la porte en entendant Hana.
    ici.clerk=acteur(hasard()<.7?-versPorte:versPorte,0,o.staff*.013);
    ici.regard={fin:9,dir:ici.clerk.dir,tete:.012,penche:.03};
    ici.accueil={texte:salut(o),t:0,versHana:true};
    const n=o.calme?0:affluence(lieu,ici.moment);
    if(n&&hasard()<.65)creeClient(true);
  }
  function sort(maintenant=0){if(ici)sorties.set(ici.lieu,maintenant);ici=null;}

  // --- Ce qui se dit ---------------------------------------------------------------
  const dire=(qui,texte)=>{const duree=lecture(texte);ici.parole={id:++nombre,qui,texte,reste:duree};return duree;};
  // Où est chacun, Hana comprise : la bulle montre celui qui parle et ne couvre personne. habit : le dessin d'un client.
  const personne=new Map();
  const situe=(qui,x,pied,hauteur,habit)=>ici?.places.set(qui,{x,pied,hauteur,habit});
  // À l'écran ou non, là où le jeu dessine vraiment cette personne : au fond d'une pièce, elle paraît plus près du milieu. x : sa place au sol, tant qu'elle n'a pas été dessinée.
  const voit=(s,qui,x)=>!s.visible||s.visible(ici.places.get(qui)?.x??x);
  const parole=()=>{const p=ici?.parole;return p&&ici.places.has(p.qui)?{...p,commerce:ici.qui}:null;};

  // --- Le commerçant ---------------------------------------------------------------
  // Où il regarde quand personne n'a besoin de lui : son travail, la porte, un rayon, un client, ou Hana qui passe.
  // Ce qu'on entend dans la pièce est joué par soundscape.js, là où ça se passe.
  const bruit=(moment,x)=>window.HongdaeAudio?.metier?.(ici.lieu,x,moment),porteClient=()=>window.HongdaeAudio?.door?.(ici.lieu,ici.sortie);
  function choisitRegard(s){
    const a=ici.clerk,porte=ici.sortie<ici.staff?-1:1,hana=s.px<ici.staff?-1:1,client=ici.clients.find(c=>c.alpha>.9),r=hasard();
    if(r<.42)bruit('travail',ici.staff);
    ici.regard=r<.42?{dir:a.dir,tete:.014,penche:.035,fin:ici.t+entre2(4,8)}
      :r<.62?{dir:porte,tete:0,penche:0,fin:ici.t+entre2(3,6)}
      :r<.86?{dir:client?sign(client.x-ici.staff)||1:-porte,tete:-.004,penche:.008,fin:ici.t+entre2(4,7)}
      :{dir:hana,tete:0,penche:.01,fin:ici.t+entre2(3,5)};
  }
  function ticCommercant(dt,s){
    const a=ici.clerk,dx=s.px-ici.staff,ecart=abs(dx)/ici.haut,vers=ecart<.02?a.dir:sign(dx)||1,pres=borne(1-(ecart-.1)/.24,0,1);
    let dir=a.dir,pose=0,penche=0,tete=0,rythme=0;
    const c=ici.service?.sert?ici.service:null,visite=s.client;
    if(ici.accueil?.dit||a.incline>0){dir=vers;pose=ici.accueil?.dit?1:0;penche=.02;}
    else if(c&&!(s.occupe&&pres>0)){dir=sign(c.x-ici.staff)||1;pose=c.sert.pose;penche=.03;}
    else if(pres>.05||s.occupe){dir=vers;penche=.045*pres;}
    else if(visite){dir=visite.x<ici.staff?-1:1;pose=visite.serving?window.KoreaCommercants.SERVICE:0;penche=.02;}
    else{
      if(ici.t>ici.regard.fin)choisitRegard(s);
      ({dir,tete,penche}=ici.regard);rythme=['karaoke','club','kverse'].includes(ici.lieu)?.42:0;
    }
    vise(a,dir,pose);anime(a,dt,{penche,tete,rythme});
  }

  // --- Les clients --------------------------------------------------------------------
  const visages=['lilac','denim','olive','rose','coat','tan','sage','coal'],tailles={lilac:.97,rose:.97,coat:.98,sage:.97,denim:1.02,olive:1.02,tan:1.01,coal:1.03};
  const comptoir=cote=>ici.staff+cote*ici.haut*(ici.comptoir?.25:.29);
  // Le fond de la pièce, puis son couloir à lui, en contournant le commerçant comme Hana.
  const piste=(c,x)=>{const fond=ici.voie(x),y=max(fond+ici.haut*.006,ici.fond+c.couloir);return ici.seuil===ici.fond?mix(ici.fond,min(y,ici.haut*.925),doux(abs(x-ici.sortie)/(ici.haut*.17))):mix(ici.seuil,min(y,ici.haut*.925),doux((x-ici.sortie)/(ici.haut*.3)));};
  function creeClient(deja=false){
    const pris=[ici.joueur,...ici.clients.map(c=>c.key),...derniers],libres=visages.filter(k=>!pris.includes(k)),key=pioche(libres);
    derniers=[...derniers,key].slice(-3);
    const p=pieces[ici.lieu],loin=p.rayons.filter(u=>abs(u*ici.largeur-ici.staff)>ici.haut*.36),choix=[...loin].sort(()=>hasard()-.5).slice(0,hasard()<.5?2:1).sort((a,b)=>a-b);
    const voisin=ici.clients[0],slot=voisin&&voisin.couloir<ici.haut*.03?1:0;
    const c={id:'client'+(++nombre),key,taille:tailles[key],couloir:ici.haut*(slot?.05:.016),decal:0,dir:ici.sortie<ici.staff?1:-1,x:ici.porte,foot:ici.seuil,vitesse:0,montee:0,chemin:0,pivot:0,alpha:0,
      etapes:[...choix.map(u=>({type:'rayon',x:u*ici.largeur,duree:entre2(3.5,7)})),...(hasard()<.75?[{type:'comptoir'}]:[]),{type:'porte'}],i:0,attente:0,sert:null,echange:pioche(p.clients)};
    if(deja){
      // Il était là avant Hana, assez loin de la porte.
      const ailleurs=loin.filter(u=>abs(u*ici.largeur-ici.sortie)>ici.haut*.62);if(!ailleurs.length)return;
      const u=pioche(ailleurs);c.etapes=[{type:'rayon',x:u*ici.largeur,duree:entre2(2,5)},...(hasard()<.8?[{type:'comptoir'}]:[]),{type:'porte'}];
      c.x=u*ici.largeur;c.foot=piste(c,c.x);c.alpha=1;c.dir=hasard()<.5?1:-1;
    }
    if(!deja)porteClient();
    ici.clients.push(c);return c;
  }
  const loinDuComptoir=s=>abs(s.px-ici.staff)>ici.haut*.5;
  // Deux clients ne se plantent pas au même endroit.
  const pris=(c,x)=>ici.clients.some(o=>o!==c&&(abs(o.x-x)<ici.haut*.2&&!o.vitesse||abs((o.etapes[o.i].x??o.x)-x)<ici.haut*.2));
  // Un autre rayon, ailleurs que là où il se trouve, avant de continuer.
  function flane(c,cote=()=>true){
    if(ici.service===c)ici.service=null;
    const u=pioche(pieces[ici.lieu].rayons.filter(u=>cote(u*ici.largeur)&&abs(u*ici.largeur-ici.staff)>ici.haut*.36&&abs(u*ici.largeur-c.x)>ici.haut*.15&&!pris(c,u*ici.largeur)))??c.x/ici.largeur;
    c.etapes.splice(c.i,0,{type:'rayon',x:u*ici.largeur,duree:entre2(3,5)});c.attente=0;c.regarde=false;
  }
  function suivante(c){c.i++;c.attente=0;c.regarde=false;}
  function ticClient(c,dt,s){
    const e=c.etapes[c.i],h=ici.stature(c.foot)*c.taille,allure=window.KoreaDemarche.vitesseMarche(h)*.72;
    if(e.type==='comptoir'&&!c.sert){
      const mien=ici.service===c;
      if(!mien){
        // Il attend son tour là où il est, va voir un autre rayon, puis reviendra une autre fois si Hana discute longtemps.
        c.attente+=dt;
        if(!ici.service&&!ici.accueil&&loinDuComptoir(s)&&!s.occupe){
          // Il se place du côté de la porte, par où il repartira.
          ici.service=c;e.cote=ici.sortie<ici.staff?-1:1;e.x=comptoir(e.cote);
        }
        else if(c.attente>5){if(c.patient)suivante(c);else{c.patient=true;flane(c);return;}}
      }else if(!loinDuComptoir(s)&&abs(c.x-e.x)>ici.haut*.16){
        // Hana est arrivée avant lui : il lui laisse la place et va regarder ailleurs.
        flane(c);return;
      }
    }
    if(e.type==='rayon'&&!e.vu){e.vu=true;if(abs(e.x-c.x)>ici.haut*.05&&pris(c,e.x)){c.etapes.splice(c.i,1);if(c.etapes[c.i].type==='porte')flane(c);return;}}
    const but=e.type==='porte'?ici.porte:e.x??c.x,dx=but-c.x,reste=abs(dx);
    c.pivot=max(0,c.pivot-dt);
    if(reste>.8){
      const sens=sign(dx);
      if(sens!==c.dir){c.dir=sens;c.vitesse=0;c.pivot=.2;}
      // Hana est sur son chemin : il ralentit et passe derrière elle, ou devant s'il n'y a pas la place.
      const h1=ici.haut*.062,base=piste(c,c.x+sens*ici.haut*.1),devant=(s.px-c.x)*sens,meme=abs(s.foot-base)<h1&&devant>-ici.haut*.05&&devant<ici.haut*.42;
      const fond=max(ici.voie(c.x),ici.voie(s.px)),derriere=max(fond,s.foot-h1),avantElle=min(ici.haut*.925,s.foot+h1);
      const vise=meme?(s.foot-derriere>=min(h1*.45,avantElle-s.foot)?derriere:avantElle)-base:0;
      c.decal=suit(c.decal,vise,meme?3.4:1.4,dt);
      // Pas la place de passer : il s'arrête avant elle, puis retourne regarder de son côté.
      const bloque=meme&&devant>ici.haut*.1&&max(s.foot-derriere,avantElle-s.foot)<h1*.4;
      if(bloque){
        c.vitesse=max(0,c.vitesse-allure/.42*dt);
        if(!c.vitesse&&(c.bloque=(c.bloque||0)+dt)>2.2){c.bloque=0;const g=sign(c.x-s.px);flane(c,x=>(x-s.px)*g>ici.haut*.2);return;}
      }else c.bloque=0;
      const v=allure*(meme?.72:1);
      if(!c.pivot&&!bloque)c.vitesse=min(c.vitesse+allure/.35*dt,v,allure*.14+sqrt(2*allure/.42*reste));
      // Monter ou descendre dans la pièce se fait en marchant : la longueur du pas ne change pas, seule sa direction.
      const cible=borne(base+c.decal,ici.voie(c.x),ici.haut*.925),biais=c.vitesse*.36;
      c.montee=suit(c.montee,borne((cible-c.foot)*4.5,-biais,biais),12,dt);
      const df=borne(c.montee,-biais,biais)*dt,pas=min(reste,sqrt((c.vitesse*dt)**2-(df/.43)**2));
      c.x+=sens*pas;c.foot=borne(c.foot+df,ici.fond,ici.haut*.925);c.chemin+=hypot(pas,df/.43)*c.dir;
      c.alpha=borne(abs(c.x-ici.porte)/(ici.haut*.045),0,1);
      return;
    }
    c.vitesse=c.montee=0;
    if(e.type==='porte'){c.fini=true;porteClient();return;}
    if(e.type==='rayon'){
      if(!c.attente&&ici.t>1.5)bruit('rayon',c.x);
      c.attente+=dt;
      // À mi-chemin, il regarde parfois de l'autre côté.
      if(!c.regarde&&c.attente>e.duree*.5){c.regarde=true;if(hasard()<.4)c.dir=-c.dir;}
      if(c.attente>e.duree)suivante(c);
      return;
    }
    if(ici.service!==c)return;
    c.dir=-e.cote;
    // Au comptoir : une question, une réponse, puis il laisse la place.
    const q=c.sert??={t:0,etape:0,pose:0};q.t-=dt;
    if(q.t>0)return;
    const presse=!loinDuComptoir(s)&&abs(s.px-ici.staff)<ici.haut*.42||s.occupe,muet=ici.parole||ici.accueil,entendu=voit(s,c.id,c.x)&&voit(s,'commercant',ici.staff);
    if(q.etape===0){q.t=.55;q.etape=1;}
    // Hors de l'écran, tout se passe sans bulle : une réponse sans sa question n'aurait pas de sens.
    else if(q.etape===1&&!entendu){q.pose=1;q.t=2.4;q.etape=3;bruit('service',ici.staff);}
    else if(q.etape===1){if(presse)q.etape=3;else if(!muet){q.t=dire(c.id,c.echange[0])+.35;q.etape=2;}}
    else if(q.etape===2){if(presse)q.etape=3;else if(!muet){q.pose=1;bruit('service',ici.staff);q.t=(entendu?dire('commercant',c.echange[1]):1.8)+.3;q.etape=3;}}
    else{q.pose=0;ici.service=null;c.sert=null;c.etapes=c.etapes.slice(0,c.i+1).concat({type:'porte'});suivante(c);}
  }
  function ticClients(dt,s){
    if(ici.calme||!pieces[ici.lieu])return;
    for(const c of ici.clients)ticClient(c,dt,s);
    const partis=ici.clients.filter(c=>c.fini);
    if(partis.length){
      ici.clients=ici.clients.filter(c=>!c.fini);for(const c of partis){if(ici.service===c)ici.service=null;ici.places.delete(c.id);ici.pas.delete(c.id);}
      ici.suivant=max(ici.suivant,ici.t+entre2(5,14));
    }
    // Personne n'entre pendant que Hana est sur le pas de la porte.
    if(ici.t>ici.suivant&&ici.clients.length<affluence(ici.lieu,ici.moment)&&abs(s.px-ici.sortie)>ici.haut*.45){creeClient();ici.suivant=ici.t+entre2(9,20);}
  }

  // --- La troupe ------------------------------------------------------------------------
  // La troupe répète toute ensemble, puis souffle un peu. battement : où en est la musique, si on l'entend.
  const forces=[.35,1,.72,.8,.95,1],vis=[0,2,1,-1,5,4],MESURE=.967;
  function ticTroupe(dt,s){
    const r=ici.repet,pos=s.musique;r.temps+=dt/MESURE;r.fin-=dt/MESURE;
    if(Number.isFinite(pos)){const but=(pos-.486)/MESURE,ecart=((but-r.temps)%2+3)%2-1;r.temps+=ecart*(1-exp(-dt*1.4));}
    if(s.danse){r.phase='danse';r.fin=max(r.fin,8);}
    if(r.fin<=0){r.phase=r.phase==='danse'?'pause':'danse';r.fin=r.phase==='danse'?entre2(22,34):entre2(11,16);r.causerie=1.6;r.virage=r.temps+8;}
    if(r.phase==='danse'&&r.temps>r.virage){r.sens=-r.sens;r.virage=r.temps+8;r.vague=0;}
    r.vague=(r.vague??9)+dt/MESURE;
    let proche=null;for(const a of ici.troupe)if(abs(s.px-a.x)<ici.haut*.24&&(!proche||abs(s.px-a.x)<abs(s.px-proche.x)))proche=a;
    ici.troupe.forEach((a,i)=>{
      const accueille=ici.accueil?.dit&&ici.accueil.qui===i&&ici.accueil.versHana,hana=a===proche||accueille||a.incline>0;
      let dir=a.dir,force,penche=0,tete=0;
      if(hana){dir=abs(s.px-a.x)<ici.haut*.02?a.dir:sign(s.px-a.x);force=.1;penche=.02;}
      else if(r.phase==='danse'){
        // Seo-jin garde un œil sur la troupe ; les autres se retournent l'une après l'autre.
        if(!i)dir=1;else if(r.vague>i*.11)dir=r.sens;
        force=forces[i];penche=.022*sin(PI*r.temps*.5)*force+.075*sin(PI*borne((r.temps-r.virage+2.2-i*.05)/2,0,1))**2*(i?1:.2);
      }else{
        force=i===3?.2:.12;
        if(i===3){penche=.05*sin(a.t*.8);dir=-1;}else dir=vis[i]>i?1:-1;
        if(!i)dir=1;
        if(ici.parole&&ici.parole.qui===a.nom)tete=.006*sin(a.t*5);
      }
      vise(a,dir,0);anime(a,dt,{penche,tete,rythme:force});
    });
    if(r.phase==='pause'&&!ici.accueil&&!s.occupe){
      r.causerie-=dt;
      if(ici.file.length&&!ici.parole&&r.causerie<=0){const [qui,texte]=ici.file.shift();r.causerie=dire(qui,texte)+.35;}
      else if(!ici.file.length&&r.causerie<=0&&!r.cause){
        const j=ici.moment.fini?5:ici.moment.jour,la=nom=>voit(s,nom,ici.troupe.find(a=>a.nom===nom).x),liste=[...pauses.toujours,...(pauses[j]||[]),...(pauses[j]||[])].filter(x=>la(x[0])&&la(x[2])&&(!proche||![x[0],x[2]].includes(proche.nom))),x=liste.length?pioche(liste):null;
        if(!x)r.causerie=.8;else{ici.file=[[x[0],x[1]],[x[2],x[3]]];r.cause=true;}
      }
    }else ici.file=[];
    if(r.phase==='danse')r.cause=false;
  }

  // --- Une image --------------------------------------------------------------------------
  // s : px, foot (Hana), visible(x) (à l'écran ou non), occupe (une conversation est ouverte), client (le visiteur du café), musique, danse, moment.
  function tic(dt,s){
    if(!ici||!(dt>0))return;
    dt=min(dt,.1);ici.t+=dt;if(s.moment)ici.moment=s.moment;
    if(ici.parole&&(ici.parole.reste-=dt)<=0)ici.parole=null;
    if(ici.accueil){
      // Il attend que Hana puisse le voir : dans une grande pièce, il est parfois hors de l'écran quand elle entre.
      const a=ici.accueil;if(a.dit||(ici.troupe?voit(s,ici.troupe[a.qui].nom,ici.troupe[a.qui].x):voit(s,'commercant',ici.staff)))a.t+=dt;
      if(s.occupe)ici.accueil=null;
      else if(!a.dit&&a.t>.42){a.dit=true;a.fin=a.t+dire(ici.troupe?ici.troupe[a.qui].nom:'commercant',a.texte);}
      else if(a.dit&&a.t>a.fin)ici.accueil=null;
    }
    if(ici.troupe)ticTroupe(dt,s);else if(ici.clerk){ticClients(dt,s);ticCommercant(dt,s);}
  }
  // Hana salue quelqu'un en arrivant : un signe de tête en retour. En partant : une petite révérence.
  const qui=nom=>ici?.troupe?ici.troupe.find(a=>a.nom===nom):ici?.clerk;
  function repond(nom){const a=qui(nom);if(a)a.hoche=1;}
  function aurevoir(nom){
    const a=qui(nom);if(!a)return;
    a.incline=1;ici.accueil=null;dire(ici.troupe?nom:'commercant',pioche(ici.troupe?troupe.adieux:communs.adieux));
  }
  const commercant=()=>ici?.clerk?{...vu(ici.clerk),corps:corps(ici.clerk,ici.t*1.55)}:null;
  const danseuse=nom=>{const a=ici?.troupe?.find(a=>a.nom===nom);return a?{...vu(a),corps:corps(a,ici.repet.temps)}:null;};
  function dessineClient(ctx,c,x,hauteur,lumiere){
    ctx.save();ctx.globalAlpha*=c.alpha;
    window.KoreaStreetLife.marcheur(ctx,c.id,c.key,x,c.foot,hauteur*c.taille,c.dir,lumiere,{sol:c.chemin,bouge:c.vitesse>0,lean:c.vitesse?0:.012,t:ici.t,carnet:ici.pas});
    ctx.restore();
  }
  // Les gestes d'un corps, pour ceux qui vivent ailleurs que derrière un comptoir (club.js).
  const outils={acteur,vise,vu,anime,corps};
  window.KoreaInterieurs={outils,saluts,communs,troupe,pieces,pauses,affluence,salut,entre,sort,tic,repond,aurevoir,commercant,danseuse,dessineClient,situe,parole,
    get presents(){return ici?.places||personne;},
    get clients(){return ici?.clients||[];},
    etat:()=>ici&&{lieu:ici.lieu,t:ici.t,accueil:!!ici.accueil,parole:ici.parole?.texte||null,dir:ici.clerk?.dir,pose:ici.clerk?.pose,sert:!!ici.service?.sert,phase:ici.repet?.phase,
      clients:ici.clients.map(c=>({key:c.key,x:c.x,foot:c.foot,alpha:c.alpha,etape:c.etapes[c.i].type,vitesse:c.vitesse}))}};
})();
