// Un personnage unique par lieu : la même personne dans la boutique et dans la conversation, jamais deux fois la même.
// Images : assets/commercants/<nom>.webp, et <nom>-2.webp pour la pose d'accueil. Tous regardent vers la droite.
// Pour donner un nouveau dessin à quelqu'un, remplacer ses images et corriger ses axes.
(() => {
  'use strict';
  // Axes sur la largeur de l'image, de 0 à 1 : [tête, pieds], pour chaque pose. taille : par rapport à un adulte moyen.
  const gens={
    yuna:{poses:[[.378,.441],[.422,.475],[.415,.492],[.249,.281]]},
    minji:{poses:[[.507,.412],[.376,.306]]},
    jun:{poses:[[.525,.436],[.362,.301]]},
    dae:{poses:[[.499,.429],[.363,.31]],taille:1.02},
    ara:{poses:[[.496,.441],[.389,.346]]},
    sol:{poses:[[.4,.372],[.422,.408]]},
    bomi:{poses:[[.422,.428],[.397,.403]]},
    eun:{poses:[[.446,.388],[.471,.415]]},
    mira:{poses:[[.357,.324],[.389,.357]]},
    jin:{poses:[[.523,.467],[.532,.476]]},
    sora:{poses:[[.591,.583],[.445,.439]],taille:.95},
    jiyoon:{poses:[[.511,.415],[.363,.294]]},
    jisoo:{poses:[[.495,.486],[.411,.403]],taille:.97},
    taeho:{poses:[[.549,.479],[.578,.545]],taille:1.04},
    minseo:{poses:[[.575,.51],[.434,.386]]},
    jiho:{poses:[[.445,.459],[.384,.398]]},
    eunji:{poses:[[.394,.392],[.482,.48]],taille:.96},
    baek:{poses:[[.653,.538],[.454,.374]],taille:.93},
    haeun:{poses:[[.464,.449],[.379,.366]]},
    minho:{poses:[[.541,.522],[.361,.35]]},
    yeri:{poses:[[.568,.522],[.429,.396]]},
    hyun:{poses:[[.502,.434],[.389,.337]]},
    // La Rue industrielle.
    kangmin:{poses:[[.516,.436],[.447,.377]],taille:1.03},
    rina:{poses:[[.57,.539],[.629,.601]],taille:.97},
    heo:{poses:[[.488,.504],[.37,.382]],taille:.94},
    sunwoo:{poses:[[.478,.362],[.345,.262]]},
    danbi:{poses:[[.486,.491],[.391,.394]],taille:.98},
    minjae:{poses:[[.571,.501],[.515,.449]]},
    hajun:{poses:[[.513,.422],[.328,.27]],taille:1.03},
    // Deux personnages de Nadia, le disquaire et la serveuse de la rue : ils travaillent maintenant à l'intérieur.
    doyun:{poses:[[.545,.554],[.347,.369]],taille:1.05},
    dasom:{poses:[[.546,.487],[.546,.523]],taille:.98},
    siwoo:{poses:[[.567,.518],[.391,.35]],taille:1.02},
    gaeul:{poses:[[.502,.499],[.294,.292]],taille:.97}
    //AXES
  };
  const lieux={
    cafe:'yuna',fashion:'minji',music:'jun',restaurant:'dae',market:'ara',karaoke:'sol',photo:'bomi',stationery:'eun',flowers:'mira',
    furniture:'jin',apartments:'sora',realty:'jiyoon','local-market':'jisoo',gym:'taeho',gosiwon:'minseo',pets:'jiho','local-restaurant':'eunji',
    villa:'baek',house:'haeun',club:'minho',kverse:'yeri',respawn:'hyun',
    ink:'kangmin',akma:'doyun',back:'rina',ghost:'siwoo',bam:'dasom',godong:'heo',hostel:'sunwoo',uri:'danbi',seven:'minjae',pig:'gaeul','iii-house':'hajun'
  };
  const de=lieu=>lieux[lieu];

  // Yuna a deux dessins de plus : pensive, puis de profil quand elle sert au comptoir.
  const SERVICE=3;
  const fichier=(qui,i=0)=>'commercants/'+qui+(i?'-'+(i+1):'');
  // Pour la scène de dialogue : [fichier, axe de la tête, taille par rapport à un corps entier].
  const poses=qui=>gens[qui].poses.slice(0,SERVICE).map(([tete],i)=>[fichier(qui,i),tete,gens[qui].taille||1]);
  const images=new Map();
  // Une pose que quelqu'un n'a pas : son dessin au repos.
  function image(qui,i=0){
    const f=fichier(qui,gens[qui].poses[i]?i:0);
    if(!images.has(f))images.set(f,Object.assign(new Image(),{src:'assets/'+f+'.webp'}));
    return images.get(f);
  }
  // Ce que la boutique doit attendre avant de s'ouvrir : la personne au repos, puis celle qui accueille.
  const resources=qui=>!qui?[]:(qui==='yuna'?[0,1,SERVICE]:[0,1]).map(i=>image(qui,i));
  // Les yeux qui se ferment (paupieres.js) : le morceau de visage à poser sur le dessin. etat : 1 à moitié, 2 fermés.
  const calme=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let feuille;
  function paupieres(f,etat){
    const p=window.KoreaPaupieres?.[f];if(!p)return null;
    feuille??=Object.assign(new Image(),{src:'assets/dialogue/paupieres.webp'});
    if(!etat||calme?.matches||!feuille.naturalWidth)return null;
    const [x,y,w,h,px,py]=p;return [feuille,x+(etat-1)*(w+2),y,w,h,px,py];
  }
  // corps : comment la personne se tient en ce moment, donné par interieurs.js. Les pieds ne bougent jamais.
  function dessine(ctx,qui,x,pied,hauteur,dir,lumiere,corps,pose=0){
    if(!gens[qui].poses[pose]||!image(qui,pose).naturalWidth)pose=0;
    const {poses,taille=1}=gens[qui],img=image(qui,pose),l=img.naturalWidth;if(!l)return false;
    const {hauteur:h,...forme}=window.KoreaStreetLife.souple(ctx,img,[0,0,l,img.naturalHeight,poses[pose][1]*l],hauteur*taille,corps,paupieres(fichier(qui,pose),corps?.yeux));
    return window.KoreaStreetLife.figure(ctx,'service',0,x,pied,h,dir,0,0,{...lumiere,...forme});
  }
  window.KoreaCommercants={gens,lieux,de,poses,image,resources,dessine,paupieres,SERVICE};
})();
