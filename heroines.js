(() => {
  'use strict';
  // Les trois héroïnes, chacune avec sa vie. Ce fichier dit qui elles sont, où elles se tiennent sur l'image du titre,
  // et laquelle le joueur suit. accueil.js les montre, welcome.js les éclaire.
  // prete : son histoire se joue. Les autres se présentent seulement, avec « Bientôt ».
  // Une nouvelle histoire garde sa partie sous ses propres clés (« koreaboo-sira-… ») : jamais celles de Hana.
  const liste=[
    {id:'sira',prenom:'Sira',nom:'Sira Bayala',coreen:'시라',lieu:'Burkina Faso',lieuCoreen:'부르키나파소',pierre:'verte',vue:'assets/prologue/sira.webp',prete:false,
      phrase:'Scientifique, elle cherche à percer les secrets d’une pierre verte.'},
    {id:'hana',prenom:'Hana',nom:'Hana Moon',coreen:'하나',lieu:'Séoul',lieuCoreen:'서울',pierre:'blanche',vue:'assets/prologue/hana-nuit.webp',prete:true,
      phrase:'Une nouvelle vie à Hongdae, et un passé qu’elle ne raconte à personne.'},
    {id:'naia',prenom:'Naïa',nom:'Naïa Kermadec',coreen:'나이아',lieu:'Breizh',lieuCoreen:'브르타뉴',pierre:'noire',vue:'assets/prologue/naia.webp',prete:false,
      phrase:'Une jeune sorcière qui parle peu, au pays des tempêtes et des légendes.'}
  ];
  const de=id=>liste.find(h=>h.id===id)||null;
  // Leur contour sur l'image du titre, en points de l'image (1670 x 941). Tests/decors-heroines.cjs en tire les voiles d'ombre ;
  // la souris s'en sert pour savoir qui elle montre.
  const entreSiraEtHana='985 158L978 175 972 205 967 230 958 260 955 300 955 340 950 380 948 410 940 435 929 450 916 464 910 480 905 500 900 522 893 550 888 590 880 625 877 660 885 700 893 725 888 745 882 765 880 790 872 805 866 830 870 860 878 885 880 905 884 941';
  const entreHanaEtNaia='1430 941L1427 905 1422 870 1415 830 1411 800 1402 775 1397 740 1393 700 1388 660 1384 620 1378 580 1374 545 1368 515 1360 500 1348 492 1341 468 1333 444 1323 424';
  const formes={
    sira:'M'+entreSiraEtHana+' 537 941 541 920 552 880 560 850 572 810 590 785 607 760 613 725 616 680 621 640 624 600 621 560 623 540 630 510 642 490 656 477 668 467 664 445 657 420 656 402 660 392 653 378 656 364 664 350 667 334 659 325 657 312 661 304 669 297 681 284 686 265 695 254 706 240 718 225 723 212 736 208 750 200 752 188 768 182 770 165 785 155 805 150 825 140 835 125 855 118 880 118 896 114 920 120 942 122 956 131 954 143 940 140 932 144 952 150 970 152Z',
    hana:'M'+entreSiraEtHana+'L'+entreHanaEtNaia+'L1318 395 1310 360 1300 335 1292 310 1286 280 1279 250 1268 225 1255 195 1240 165 1220 140 1195 115 1170 97 1140 84 1110 77 1080 80 1050 87 1020 105 1000 130Z',
    naia:'M'+entreHanaEtNaia+'L1332 412 1331 398 1325 380 1315 370 1308 350 1300 322 1298 300 1305 285 1300 265 1305 250 1312 230 1318 215 1312 195 1320 180 1325 165 1335 140 1350 120 1370 105 1385 95 1410 85 1435 79 1465 78 1495 85 1520 95 1540 105 1560 125 1572 145 1590 165 1603 190 1612 215 1620 240 1628 270 1631 295 1622 320 1620 345 1606 352 1600 366 1620 388 1635 405 1645 430 1644 446 1650 480 1656 520 1665 570 1670 620V941Z'
  };
  // Celle que le joueur suit. Seule une histoire qui se joue est retenue : le jeu se rouvre toujours sur une partie.
  const cle='koreaboo-heroine';
  function suivie(memoire){try{const h=de(memoire.getItem(cle));return h?.prete?h.id:null;}catch{return null;}}
  function suit(memoire,id){if(!de(id)?.prete)return false;try{memoire.setItem(cle,id);}catch{}return true;}
  // De l'une à l'autre, dans l'ordre de l'image : on ne sort jamais du trio.
  const voisine=(id,pas)=>liste[(liste.findIndex(h=>h.id===id)+pas+liste.length)%liste.length].id;
  window.KoreaHeroines={liste,de,formes,cle,suivie,suit,voisine};
})();
