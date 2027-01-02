// La rue résidentielle dans le jeu : ses passages, ses adresses, et l'ordre dans lequel tout est peint.
// Les maisons et le sol sont dans rue-calme.js, le parc et la ville dans parc-calme.js, les habitants dans residential-life.js.
// Outdoor destinations share Hongdae's controls, projection and clock.
(() => {
  'use strict';
  // Les places de cette rue sont en points de son dessin : le pied des façades est à 580, la ligne où marche Hana à 610, la bordure à 629.
  const blocks=window.ResidentialBlocks,{passage}=blocks,cut=passage.debut,extra=passage.width;
  const H=724,scale=1.57,width=(2172+blocks.addedWidth+extra)*scale,pathY=610;
  // BASE : parc-calme.js compte ses hauteurs depuis le haut d'un écran où Hana marche à 907.
  const BASE=907;
  const life=ResidentialLife.create(scale,pathY,2172+blocks.addedWidth+extra);
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  // L'écran de chargement attend cette image, la première dont la rue a besoin.
  const image=new Image();
  // Le panneau vers Hongdae se tient contre le pilier de la boutique de meubles, entre sa vitrine et sa porte :
  // il ne cache ni le nom, ni la porte, et laisse libre la bande podotactile.
  const FLECHE=[256*scale,-1,-294],marker=KoreaPanneaux.repere(...FLECHE);
  const panneau=(c,ground,l,montre)=>KoreaPanneaux.pose(c,{x:FLECHE[0],sens:FLECHE[1],dy:FLECHE[2],pied:ground-12,l,montre});
  // Mira arrose les tulipes de sa vitrine. Son vélo de livraison attend à droite de sa porte.
  const MIRA=3562,VELO=3888;

  // --- La lumière que la rue pose sur le trottoir et sur les gens ------------------------------------------------
  // Les lampes elles-mêmes sont dessinées avec leur maison. [x, y, pied, rayon, couleur]
  const amber='#ffbe75',paper='#ffdb9a',cool='#badaff',white='#eaf6ff';
  const fittings=[
    [83,322,610,121,amber],[951,447,580,62,amber],[1216,447,580,62,amber],...[600,648,697,745].map(x=>[x,408,578,58,paper]),
    [2249,449,549,52,amber],[2399,449,549,52,amber],[3984,392,590,104,amber],[4399,392,590,104,amber],[4834,461,580,62,paper],
    ...[5051,5165,5278].map(x=>[x,322,580,74,amber]),[5512,400,580,70,paper],[5973,474,580,62,amber],[6128,474,580,62,amber]
  ];
  // La lumière des vitrines : [milieu, demi-largeur, couleur].
  const shopWindows=[
    [268,123,amber],[670,72,paper],[1074,113,paper],[1460,141,white],[1905,124,cool],[2325,48,paper],[2937,179,'#ffe0ab'],[3732,148,'#ffd3b4'],
    [4623,118,'#ffe9c2'],[5164,151,'#ffb467'],[6047,73,amber]
  ];
  // Ce que chaque lampe donne aux passants et à Hana. À refaire à chaque image, même quand la rue garde son dessin.
  function allumees(l){
    HongdaeDistrict.resetLights(l);
    for(const [x,r,color] of shopWindows)HongdaeDistrict.registerLight(x*scale,color,.014+.089*l.night+.014*l.over,147*scale,false,r*scale);
    for(const [x,,base,r,color] of fittings)if(base>=578)HongdaeDistrict.registerLight(x*scale,color,(.184*l.night+.045*l.over+.012)*.51,(r+64)*scale);
  }
  function lightStreet(ctx,ground,l,camera,view){
    const weather=HongdaeWeather,start=camera/scale,end=(camera+view)/scale;
    ctx.save();ctx.translate(0,ground-pathY*scale);ctx.scale(scale,scale);
    for(const [x,r,color] of shopWindows){
      // La nuit, chaque vitrine étend sa lumière devant elle, sur les dalles.
      if(x>start-r-160&&x<end+r+160)weather.halo(ctx,x,588,r*1.35,17+5*l.damp,color,(.30*l.night+.05*l.over)*(1+.35*l.damp));
    }
    for(const [x,y,base,r,color] of fittings){
      const flux=.184*l.night+.045*l.over+.012;
      if(x>=start-250&&x<=end+250)weather.fixture(ctx,x,y,base,color,r,flux*.72,l);
    }
    for(const x of [461,856,1680,2161,2543,3390,4160,4903,5420,5824]){
      if(x<start-590||x>end+590)continue;
      const energy=l.strength*(1-.65*l.over);
      weather.shaft(ctx,x,0,277*l.angle,787,172,'#ffe4a9',energy*(.067+.052*l.gold));
      weather.halo(ctx,x+212*l.angle,604,122,21,'#ffd989',.081*energy);
    }
    if(l.flash>.002)weather.halo(ctx,start+.71*(end-start),0,end-start,755,'#c7e9ff',.37*l.flash);
    ctx.restore();
  }

  // --- Toute la rue, du plus loin au plus près -----------------------------------------------------------------------
  const vue=(ctx,light,camera,view)=>KoreaParcCalme.vue(ctx,light,camera+view/2,camera,camera+view,{arret:quiet.matches});
  // Ceux du parc, à la distance z, dans les points du dessin de la rue.
  const parc=(v,z)=>KoreaRueCalme.enArt(v,c=>life.promenade(c,v.l,v.eye/scale,v.gauche/scale,v.droite/scale,z));
  // Tant qu'une planche manque, on ne voit que le ciel : rien n'est dessiné à moitié. La demander suffit à la faire venir.
  const pret=()=>{const l=[KoreaParc,KoreaParcCalme,KoreaRueCalme];if(l.every(o=>o.pret()))return true;for(const o of l)o.resources();return false;};
  function background(ctx,ground,time,camera,view,playerX,available){
    const light=HongdaeWeather.evening(time);
    // Sur téléphone, le ciel est sur le calque le plus lointain, et ce qui ne bouge pas devant les maisons sur celui des façades (calques.js).
    const calques=!!window.KoreaCalques?.actif,plein=pret(),ciel=w=>KoreaParc.ciel(w.c,w.camera,w.view,light,ground+(KoreaParc.HORIZON-pathY)*scale);
    if(!calques||!plein)ciel({c:ctx,camera,view});
    if(!plein)return;
    allumees(light);
    const proche=(x,a=camera,l=view)=>x*scale>a-140&&x*scale<a+l+140;
    const devant=(c,a,l)=>{
      lightStreet(c,ground,light,a,l);
      KoreaTrottinette.peintSol(c,'residential',a,l,light);KoreaTrottinette.peintBorne(c,'residential',a,l,light);
      if(a<FLECHE[0]+60)panneau(c,ground,light,available?.to==='street');
      HongdaeBus.stop(c,ground,light);
      if(proche(VELO,a,l)){c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);KoreaDreamsAtmosphere.floristBike(c,VELO,586,68);c.restore();}
    };
    ctx.save();ctx.translate(0,ground-BASE);
    const v=life.habite(vue(ctx,light,camera,view)),remonte=f=>w=>{w.c.save();w.c.translate(0,BASE-ground);f(w);w.c.restore();};
    if(calques)v.ciel0=remonte(ciel);
    KoreaParcCalme.fond(v,quiet.matches?null:parc);
    const apres=remonte(w=>devant(w.c,w.camera,w.view));
    KoreaRueCalme.peint(v,{habite:life.habite,apres:w=>{KoreaRueCalme.poteau(w);apres(w);}});
    if(!calques)KoreaRueCalme.poteau(v);
    ctx.restore();
    if(!calques)devant(ctx,camera,view);
    ctx.save();ctx.translate(0,ground-pathY*scale);ctx.scale(scale,scale);
    // Elle ne les arrose ni sous la pluie, ni la nuit.
    if(proche(MIRA)&&KoreaStreetLife.present('mira-dehors',light.wet<.2&&light.night<.5))
      HongdaeWeather.litPose(ctx,MIRA,585,162,134,q=>{HongdaeDistrict.florist(q,light.time,MIRA,585,113,quiet.matches,light);},MIRA*scale);
    ctx.restore();
    life.behind(ctx,ground,light,camera,view,quiet.matches,playerX);
    HongdaeWeather.drops(ctx,camera,view,light,0);
    if(quiet.matches)return;
    ctx.save();
    for(let i=0;i<48;i++){
      const age=(time*(.063+i%4*.012)+i*.173)%1;
      const x=(i*349+age*248+32*Math.sin(i+time*1.65))%width;
      if(x<camera-15||x>camera+view+15)continue;
      ctx.save();ctx.translate(x,ground-801+age*799);
      ctx.rotate(i+time*1.4);ctx.globalAlpha=.76*Math.sin(Math.PI*age)*(1-.8*light.night);
      ctx.fillStyle=i%2?'#f3a9c4':'#ffdce8';
      ctx.beginPath();ctx.ellipse(0,0,5,1.8+.9*Math.cos(time*2+i),0,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function foreground(ctx,time,camera,view,ground=pathY*scale,playerX,span=H*scale,walkLine=.77){
    const light=HongdaeWeather.evening(time);
    // Le poteau de l'entrée est au bord du trottoir, plus près de nous que Hana : on passe derrière lui.
    if(camera<240&&pret()){ctx.save();ctx.translate(0,ground-BASE);KoreaRueCalme.poteau(vue(ctx,light,camera,view),true);ctx.restore();}
    HongdaeWeather.drops(ctx,camera,view,light,1);
    life.front(ctx,ground,light,camera,view,span,quiet.matches,walkLine);
    HongdaeWeather.drops(ctx,camera,view,light,2);
  }
  // Les coureurs et la lectrice du parc se voient aussi par les fenêtres de Sodam.
  KoreaParc.gens=life.promenade;
  // RENTRE : revenue dans la grande rue, Hana est déjà sur le trottoir, à deux cents points du passage piéton. Elle finit d'arriver en marchant, comme depuis les autres rues.
  const crossing=HongdaeDistrict.crossing,arrival=190*scale,RENTRE=200;
  const residential={title:'Rue résidentielle',local:'주택가',width,image,
    ahead:life.ahead,road:life.road,heightAboveWalk:pathY*scale,
    // The accessible sidewalk ends at the sign, before the lamp plinth (x=64).
    walkStart:90*scale,entryX:38*scale,
    places:[...blocks.places.map(({id,ko,en,x})=>({id,ko,en,x:(x+(x>=cut?extra:0))*scale})),
      {id:'stationery',x:(passage.origine+355)*scale},{id:'flowers',x:(passage.origine+1150)*scale}],
    get resources(){return [...KoreaParc.resources(),...KoreaParcCalme.resources(),...KoreaRueCalme.resources(),...life.resources()];},
    src:'assets/calme/trottoir.webp',background,foreground};
  window.HongdaeStreets={
    scenes:{residential},
    routes:[
      {from:'street',to:'residential',x:crossing,arrival,radius:206,label:'Traverser — Rue résidentielle'},
      {from:'residential',to:'street',bout:-1,passage:true,x:94*scale,sort:{bord:-60},entre:{bord:crossing+RENTRE},arrival:crossing,radius:87*scale,marker,
       label:'Retour — Rue principale',shortLabel:'Rue principale'}
    ]
  };
})();
