// Un personnage unique par lieu : la même personne dans la boutique et dans la conversation, jamais deux fois la même.
// Images : assets/commercants/<nom>.webp, et <nom>-2.webp pour la pose d'accueil. Tous regardent vers la droite.
// Pour donner un nouveau dessin à quelqu'un, remplacer son image, corriger ses axes et retirer sa « planche ».
(() => {
  'use strict';
  // Axes sur la largeur de l'image, de 0 à 1 : [tête, pieds]. planche : silhouette du quartier qui sait déjà respirer et tenir debout.
  const gens={
    yuna:{poses:[[.302,.376],[.307,.412]]},
    minji:{poses:[[.492,.511]]},
    jun:{poses:[[.448,.425],[.332,.364]]},
    dae:{poses:[[.539,.479],[.447,.379]],planche:'coal'},
    ara:{poses:[[.568,.557],[.446,.462]],planche:'sage'},
    sol:{poses:[[.455,.413],[.405,.411]]},
    bomi:{poses:[[.48,.559]]},
    eun:{poses:[[.555,.549],[.408,.525]]},
    mira:{poses:[[.276,.383]]},
    jin:{poses:[[.405,.324],[.384,.277]]},
    sora:{poses:[[.439,.294]],taille:.92},
    jiyoon:{poses:[[.464,.514],[.403,.468]],planche:'coat'},
    jisoo:{poses:[[.411,.497]]},
    taeho:{poses:[[.52,.495]]},
    minseo:{poses:[[.554,.445]],planche:'denim'},
    jiho:{poses:[[.614,.596],[.557,.467]],planche:'tan'},
    eunji:{poses:[[.483,.507],[.454,.504]]},
    baek:{poses:[[.387,.212]],taille:.95},
    haeun:{poses:[[.49,.554],[.663,.552]]},
    minho:{poses:[[.504,.496],[.383,.38]]},
    yeri:{poses:[[.532,.447]],planche:'lilac'},
    hyun:{poses:[[.487,.464]]},
    'renfort-elle':{poses:[[.277,.513]]},
    'renfort-lui':{poses:[[.616,.472]],planche:'olive'}
  };
  const lieux={
    cafe:'yuna',fashion:'minji',music:'jun',restaurant:'dae',market:'ara',karaoke:'sol',photo:'bomi',stationery:'eun',flowers:'mira',
    furniture:'jin',apartments:'sora',realty:'jiyoon','local-market':'jisoo',gym:'taeho',gosiwon:'minseo',pets:'jiho','local-restaurant':'eunji',
    villa:'baek',house:'haeun',club:'minho',kverse:'yeri',respawn:'hyun'
  };
  // Silhouettes proposées au joueur. Si Hana porte celle d'un commerçant, une autre personne tient la boutique.
  const avatars={coat:'jiyoon',tan:'jiho',sage:'ara',coal:'dae'};
  const remplace={jiyoon:'renfort-elle',ara:'renfort-elle',jiho:'renfort-lui',dae:'renfort-lui'};
  const de=(lieu,avatar)=>{const qui=lieux[lieu];return qui&&avatars[avatar]===qui?remplace[qui]:qui;};

  const fichier=(qui,i=0)=>'commercants/'+qui+(i?'-2':'');
  // Pour la scène de dialogue : [fichier, axe de la tête, taille par rapport à un corps entier].
  const poses=qui=>gens[qui].poses.map(([tete],i)=>[fichier(qui,i),tete,gens[qui].taille||1]);
  const images=new Map();
  function image(qui){
    if(!images.has(qui))images.set(qui,Object.assign(new Image(),{src:'assets/'+fichier(qui)+'.webp'}));
    return images.get(qui);
  }
  // Ce que la boutique doit attendre avant de s'ouvrir.
  const resources=qui=>!qui||qui==='yuna'||gens[qui].planche?[]:[image(qui)];
  function dessine(ctx,qui,x,pied,hauteur,dir,t,lumiere,penche){
    const vie=window.KoreaStreetLife,{planche,poses:[[,axe]],taille=1}=gens[qui];
    if(planche)return vie.stand(ctx,planche,x,pied,hauteur,dir,t,lumiere,penche);
    const img=image(qui);if(!img.naturalWidth)return false;
    const phase=x*.013+pied*.007,souffle=Math.sin(t*1.78+phase);
    return vie.figure(ctx,'service',0,x,pied,hauteur*taille*(1+.0035*souffle),dir,penche+.006*Math.sin(t*1.17+phase)+.002*souffle,0,
      {...lumiere,portrait:img,poseBox:[0,0,img.naturalWidth,img.naturalHeight,axe*img.naturalWidth]});
  }
  window.KoreaCommercants={gens,lieux,avatars,de,poses,resources,dessine};
})();
