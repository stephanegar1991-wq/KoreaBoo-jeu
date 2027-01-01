// Les deux maisons du bout de la rue résidentielle : Hana sonne, la personne ouvre, elles parlent sur le pas de la porte, puis la porte se referme.
// On n'entre jamais chez elles. Ce fichier décide de tout ce qui se passe et dessine l'habitant ; rue-calme.js ouvre la porte, game.js fait marcher Hana.
// Tout est en mètres, comme dans rue-calme.js : X depuis le bord gauche de la maison, h depuis le trottoir, z depuis le mur (z<0 avance vers nous).
window.KoreaPalier=(() => {
  'use strict';
  const {min,max,sin}=Math;
  const doux=t=>{t=min(1,max(0,t));return t*t*(3-2*t);};
  // sonnette : l'interphone, au mur, à hauteur de main. hana : où elle se tient pour sonner et parler. seuil : où l'habitant se tient. fond : d'où il arrive.
  const MAISONS={
    villa:{qui:'baek',sonnette:[2.72,1.15],hana:[3.15,-.62],seuil:[1.5,.74],fond:1.5,h:1.02},
    house:{qui:'haeun',sonnette:[6.84,1.15],hana:[7.27,-.62],seuil:[5,.36],fond:1,h:0}
  };
  // va : elle marche jusqu'à la sonnette. parle : la conversation. Entre les deux, tout dure le temps écrit ici, en secondes.
  const DUREE={sonne:1.05,attend:.85,ouvre:1.05,salue:1.2,rentre:1.3};
  const SUITE={sonne:'attend',attend:'ouvre',ouvre:'parle',salue:'rentre',rentre:null};
  // Ce que l'on entend, et quand.
  const BRUITS={sonne:[[.42,'sonnette']],ouvre:[[.02,'ouvre']],rentre:[[.62,'ferme']]};
  // porte : de 0 (fermée) à 1 (grande ouverte). avance : de 0 (dans la maison) à 1 (sur le seuil).
  const etat={lieu:null,phase:null,t:0,porte:0,avance:0,presse:false,absent:false,cache:false};
  const connait=id=>id in MAISONS,maison=()=>MAISONS[etat.lieu];
  function commence(id,absent=false){Object.assign(etat,{lieu:id,phase:'va',t:0,porte:0,avance:0,presse:false,absent});}
  function phase(nom){Object.assign(etat,{phase:nom,t:0,presse:false});}
  function oublie(){Object.assign(etat,{lieu:null,phase:null,t:0,porte:0,avance:0,presse:false,absent:false});}
  // presse : un appui abrège l'attente, sans rien couper. dit : reçoit chaque bruit, puis « parle », « absent » ou « fin ».
  function suit(dt,dit=()=>{}){
    const e=etat;if(!e.lieu||!(e.phase in DUREE))return;
    const avant=e.t;e.t+=dt*(e.presse?3:1);
    for(const [quand,bruit] of BRUITS[e.phase]||[])if(avant<=quand&&e.t>quand)dit(bruit);
    if(e.phase==='ouvre'){e.porte=doux(e.t/.7);e.avance=doux((e.t-.3)/.7);}
    if(e.phase==='rentre'){e.avance=1-doux(e.t/.7);e.porte=1-doux((e.t-.45)/.7);}
    if(e.t<DUREE[e.phase])return;
    if(e.phase==='attend'&&e.absent){oublie();dit('absent');return;}
    const suite=SUITE[e.phase];
    if(suite)phase(suite);else oublie();
    if(suite==='parle')dit('parle');else if(!suite)dit('fin');
  }
  // La personne est à sa porte : elle n'est plus dans son salon.
  const dehors=qui=>!!etat.lieu&&!etat.absent&&etat.porte>0&&maison().qui===qui;
  const ouverture=id=>etat.lieu===id?etat.porte:0;

  // L'habitant, à sa vraie place et à sa vraie taille. Il s'avance de sa pièce jusqu'au seuil, tourné vers la sonnette.
  function habitant(v,b,moteur){
    if(etat.lieu!==b.id||etat.absent||etat.cache||etat.porte<.03)return;
    const {qui,seuil:[u,z1],fond,h}=maison(),{k,vu,pied,METRE}=moteur,z=fond+(z1-fond)*etat.avance;
    // Deux petits pas : le corps monte et descend à peine, les pieds suivent le sol.
    const marche=etat.avance>0&&etat.avance<1,pas=marche?sin(etat.avance*Math.PI*2)**2:0,x=vu(b.X+u,z,v.eye),y=pied(h,z),T=1.65*k(z)*METRE;
    const salut=etat.phase==='salue'?sin(Math.PI*min(1,etat.t/1)):0,vie=window.KoreaVie.debout(v.t,window.KoreaVie.graine(qui)),corps={...vie,penche:.02+.13*salut,tete:vie.tete+.02*salut,plie:max(.25*pas,vie.plie)};
    const C=window.KoreaCommercants,geste=(etat.phase==='parle'||etat.phase==='ouvre')&&C.gens[qui].poses[1]&&C.image(qui,1).naturalWidth?1:0,img=C.image(qui,geste),{poses,taille=1}=C.gens[qui];if(!img.naturalWidth)return;
    const peint=c=>{
      // Le même dessin que dans la conversation, posé sur le sol de l'entrée.
      const {portrait,poseBox:[sx,sy,w,q,pivot],hauteur}=window.KoreaStreetLife.souple(c,img,[0,0,img.naturalWidth,img.naturalHeight,poses[geste][1]*img.naturalWidth],T*taille,corps,window.KoreaCommercants.paupieres?.('commercants/'+qui+(geste?'-'+(geste+1):''),window.KoreaVie.paupiere(v.t,window.KoreaVie.graine(qui)))),e=hauteur/q;
      c.save();c.fillStyle='#101e2b61';c.beginPath();c.ellipse(x,y,T*.17,T*.022,0,0,7);c.fill();c.imageSmoothingQuality='high';c.drawImage(portrait,sx,sy,w,q,x-pivot*e,y-hauteur,w*e,hauteur);c.restore();
    };
    if(window.HongdaeWeather?.litPose)HongdaeWeather.litPose(v.c,x,y+T*.06,T*1.1,T*1.18,peint,x);else peint(v.c);
  }
  return {MAISONS,DUREE,etat,connait,maison,commence,phase,suit,oublie,dehors,ouverture,habitant,resources:id=>window.KoreaCommercants.resources(MAISONS[id].qui)};
})();
