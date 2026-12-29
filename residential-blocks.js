// Les adresses de la rue résidentielle, en points du dessin de la rue (60,573 points font un mètre). Elles ne changent jamais : les missions, les sons et les habitants comptent avec elles.
// Les maisons elles-mêmes sont construites en mètres dans rue-calme.js, au même endroit.
(() => {
  'use strict';
  // passage : la librairie et la fleuriste. debut et width : leur part de la rue. origine : le zéro des places qui les concernent.
  // Une adresse placée après le début de ce passage est comptée sans lui : residential.js ajoute sa largeur.
  const passage={debut:2554,width:1406,origine:2582,recul:28},addedWidth=2672;
  // Un repère seulement : aucune action. La villa n'a pas de porte ouverte, et le jardin est l'entrée du parc.
  const places=[
    ['furniture','온기 가구',290,'Ongi Furniture'],['apartments','홍대 레지던스',660,'Résidence Hongdae'],['realty','다온 부동산',1135,'Daon Realty'],
    ['market','하루 마트',1478,'Haru Mart'],['gym','코어핏',1910,'Core Fit'],['gosiwon','소담 고시원',2325,'Sodam Residence'],['garden','공원',2791],
    ['pets','발자국',3358,'Paw Prints'],['restaurant','정담 밥상',3739,'Jeongdam Table'],['villa','벽돌집',4106],['house','한옥',4643]
  ].map(([id,ko,x,en])=>({id,ko,x,en,door:id==='villa'||id==='garden'?null:{x,y:580}}));
  window.ResidentialBlocks={passage,places,addedWidth};
})();
