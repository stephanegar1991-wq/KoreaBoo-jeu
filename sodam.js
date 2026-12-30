// Sodam Residence, d'après les décors de Nadia : ce que montrent ses fenêtres, et la chambre 104 de Hana.
// Les deux pièces sont en volume : salle-sodam.js (le couloir) et salle-chambre.js.
(() => {
  'use strict';
  const calme=matchMedia('(prefers-reduced-motion: reduce)'),{sin,min,round}=Math,mix=(a,b,t)=>a+(b-a)*t;
  const feuillage=Object.assign(new Image(),{src:'assets/residential/feuillage-printemps.webp'});

  // --- Le parc, derrière la résidence -------------------------------------------------------
  // C'est le parc de la rue, construit par parc-calme.js : mêmes arbres, mêmes lampadaires, même ville, même temps.
  // Vu de derrière la résidence, il commence un peu plus loin que vu de la rue : tout est « loin » fois plus petit.
  const PARC={loin:.5,branche:1.6};
  // Une branche de cerisier tout près de la vitre, prise dans le feuillage de la rue.
  let brin;
  function branche(){
    const f=feuillage;if(brin||!f.naturalWidth)return brin;
    const k=f.naturalWidth/1254;brin=document.createElement('canvas');brin.width=420;brin.height=round(420*514/619);
    brin.getContext('2d').drawImage(f,0,0,619*k,514*k,0,0,brin.width,brin.height);return brin;
  }
  // lieu : la hauteur des yeux, un mètre sur le mur, la distance de la caméra à ce mur. face : l'endroit du parc qu'on a devant soi.
  function parc(c,lieu,[x,y,X,Y],face,centre,l,t){
    const {oeil,metre,recul}=lieu,milieu=(x+X)/2,ecart=calme.matches?0:centre-milieu;
    // Le parc est vu bien droit, à hauteur des yeux. Quand la caméra avance d'un mètre, le regard avance d'un mètre dans le parc.
    const k=metre/KoreaParc.METRE*PARC.loin,regard=face+ecart/metre*KoreaParc.METRE,ombre=KoreaParc.penombre(l);
    c.save();c.beginPath();c.rect(x,y,X-x,Y-y);c.clip();
    const air=c.createLinearGradient(0,y,0,oeil),mele=(jour,soir)=>'rgb('+[0,1,2].map(i=>round(mix(mix(jour[i],[255,190,150][i],.8*l.gold),soir[i],ombre))).join(',')+')';
    air.addColorStop(0,mele([190,222,248],[52,58,112]));air.addColorStop(1,mele([234,243,247],[96,82,142]));
    c.fillStyle=air;c.fillRect(x,y,X-x,Y-y);
    c.save();c.translate(milieu+ecart,oeil);c.scale(k,k);c.translate(-regard,-KoreaParc.HORIZON);
    KoreaParcCalme.fenetre(c,l,regard,regard+(x-milieu-ecart)/k,regard+(X-milieu-ecart)/k,{ombre,calme:calme.matches,gens:KoreaParc.gens});
    c.restore();
    const dessin=branche(),vent=calme.matches?0:sin(t*.9)*(.25+l.wind),nuit=min(.86,.80*l.night+.25*l.over),pres=recul/(recul+PARC.branche);
    if(dessin){
      const w=.95*metre*pres,h=w*dessin.height/dessin.width;
      c.save();c.translate(X+3+ecart*(1-pres)*.9,y+4);c.rotate(vent*.012);c.scale(-1,1);if(nuit>.01)c.filter='brightness('+(1-.55*nuit).toFixed(2)+')';c.drawImage(dessin,0,0,w,h);c.restore();
    }
    // La vitre : la pluie dehors, le reflet chaud de la pièce la nuit, un éclat de ciel le jour.
    if(l.wet>.01){c.save();c.translate(x,y);c.scale(.2,.2);HongdaeWeather.windowRain(c,(X-x)/.2,(Y-y)/.2,t,l,x,.7);c.restore();}
    c.globalCompositeOperation='screen';
    const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,'#fff0d600');g.addColorStop(.36,'#fff0d6');g.addColorStop(.44,'#fff0d633');g.addColorStop(.47,'#fff0d6aa');g.addColorStop(.52,'#fff0d600');
    c.globalAlpha=.05+.07*l.night+.05*l.direct;c.fillStyle=g;c.fillRect(x,y,X-x,Y-y);
    if(l.flash>.002){c.globalAlpha=.6*l.flash;c.fillStyle='#d6ecff';c.fillRect(x,y,X-x,Y-y);}
    c.restore();
  }
  // Les images qu'il faut à une fenêtre de la résidence.
  const dehors=()=>[...KoreaParc.resources(),...KoreaParcCalme.resources(),feuillage];
  // Hana passe du couloir à sa chambre par la porte 104, sans repasser par la rue.
  const chambre={id:'chambre',name:'Chambre 104',ko:'104호',street:'residential',parent:'gosiwon',room:{npc:null,props:[
    {name:'Choisir une tenue',verbe:'S’habiller',type:'armoire'},{name:'Regarder le bureau',verbe:'Regarder',type:'bureau'},{name:'Se reposer',verbe:'Se reposer',type:'lit'}]}};
  window.KoreaSodam={vue:parc,dehors,chambre};
})();
