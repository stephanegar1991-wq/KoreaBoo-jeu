// La nuit du Moon After Dark : qui est là, comment chacun danse, et ce que montrent les écrans du DJ.
// Des adultes en tenue de soirée, chacun son propre dessin (assets/club), jamais des passants de la rue.
// venues.js appelle « peint » avant Hana ; interieurs.js donne les mêmes gestes souples qu'aux commerçants.
(() => {
  'use strict';
  const {sin,cos,PI,floor,min,max,abs,hypot}=Math,TEMPS=60/96;
  // Mesuré par Tests/decors-club.cjs : axe des pieds sur la largeur, ratio = hauteur du dessin pour une personne de taille 1.
  // assis : ces personnes ont leur taille en mètres, du sol au sommet de la tête.
  const gens=/*GENS*/{
    emeraude:{axe:0.544,ratio:1.044,taille:0.965},
    soie:{axe:0.465,ratio:1.004,taille:1.047},
    argent:{axe:0.483,ratio:1.009,taille:0.977},
    velours:{axe:0.439,ratio:1.01,taille:1.041},
    onyx:{axe:0.527,ratio:1.005,taille:0.988},
    minuit:{axe:0.49,ratio:1.004,taille:1.029},
    dj:{axe:0.392,ratio:1.015,taille:1.041},
    bar:{axe:0.296,ratio:1.004,taille:0.915},
    'salon-elle':{axe:0.735,ratio:1.004,taille:0.75},
    'salon-lui':{axe:0.71,ratio:1.01,taille:0.791}
  }/*FIN*/;
  // Où chacun se tient, sur la largeur et la hauteur de la pièce. La piste a deux rangs ; Hana passe toujours devant.
  const piste=[['emeraude',.551,.823,1],['argent',.643,.823,1],['onyx',.735,.823,-1],['soie',.597,.853,-1],['minuit',.689,.853,1],['velours',.780,.853,-1]];
  const assis=[['bar',375/2172,596/724,1],['salon-lui',817/2172,598/724,1],['salon-elle',1010/2172,598/724,-1]];
  const DJ=[1935/2172,610/724,-1],CABINE=370/724;
  const images=new Map();
  const image=(qui,i=0)=>{const f=qui+(i?'-b':'');if(!images.has(f))images.set(f,Object.assign(new Image(),{src:'assets/club/'+f+'.webp'}));return images.get(f);};
  const resources=()=>Object.keys(gens).flatMap(q=>[image(q),image(q,1)]);

  // Le jour, le DJ règle son prochain set et deux habitués répètent. La salle se remplit au coucher du soleil.
  // Le grand soir, presque tout le monde est au Playground.
  function presents(m={}){
    if(m.fete)return ['dj','bar','emeraude','soie'];
    return m.nuit||m.couchant?Object.keys(gens):['dj','argent','minuit'];
  }
  let ici=null;
  function entre({moment,hasard=Math.random,calme=false}={}){
    const O=window.KoreaInterieurs.outils,la=presents(moment);
    ici={t:hasard()*20,calme,hasard,gens:new Map()};
    const pose=(qui,x,y,dir,role)=>{if(la.includes(qui))ici.gens.set(qui,{...O.acteur(dir,0,x*37),x,y,role,base:dir,suivant:2+hasard()*7});};
    for(const [q,x,y,d] of piste)pose(q,x,y,d,'danse');
    for(const [q,x,y,d] of assis)pose(q,x,y,d,q==='bar'?'bar':'salon');
    pose('dj',...DJ,'dj');
    ici.causeur='salon-elle';
  }
  const sort=()=>{ici=null;};
  function tic(dt){
    if(!ici||ici.calme||!(dt>0))return;
    dt=min(dt,.1);ici.t+=dt;
    const O=window.KoreaInterieurs.outils,h=ici.hasard;
    for(const [qui,a] of ici.gens){
      a.suivant-=dt;
      let {dir,pose}=a;
      if(a.suivant<=0){
        if(a.role==='danse'){
          // Un geste dure quatre ou huit temps ; de temps en temps, la personne se tourne vers quelqu'un d'autre.
          pose=1-a.pose;a.suivant=TEMPS*(pose?4+4*floor(h()*2):8+4*floor(h()*2));if(!pose&&h()<.35)dir=-a.dir;
        }else if(a.role==='dj'){pose=1-a.pose;a.suivant=pose?TEMPS*6:TEMPS*(16+8*floor(h()*2));}
        else if(a.role==='bar'){pose=1-a.pose;a.suivant=pose?2.2+h():6+h()*6;}
        else{
          // Au salon, l'un raconte pendant que l'autre écoute.
          if(ici.causeur===qui){pose=1-a.pose;a.suivant=pose?3.4+h()*2:1.4;if(!pose)ici.causeur=qui==='salon-elle'?'salon-lui':'salon-elle';}
          else a.suivant=.6;
        }
      }
      O.vise(a,dir,pose);
      O.anime(a,dt,a.role==='danse'?{rythme:1,penche:.02*sin(ici.t*.7+a.graine)}:a.role==='dj'?{rythme:.42,penche:a.pose?0:.02}:{tete:.006*sin(ici.t*.9+a.graine)});
    }
  }

  // --- Les écrans du DJ --------------------------------------------------------------------
  // Deux murs de petites lampes : l'égaliseur, la lune qui se lève, puis des vagues. Rien ne clignote : tout glisse.
  const ecrans=[[1830,105,2110,335,10],[1770,392,2100,480,8.8]];
  const lisse=v=>{v=min(1,max(0,v));return v*v*(3-2*v);},calculs={
    egaliseur(x,y,t,f){const n=floor(x*22),b=.5+.5*cos(2*PI*t/TEMPS),niveau=.16+.34*(.5+.5*sin(n*1.7+t*2.1))*(.6+.4*sin(n*.61-t*1.3))+.3*b*(1-abs(x-.5)*1.5)*(f?.8:1);return 1-y<niveau?1-.45*(1-y)/niveau:0;},
    lune(x,y,t,f){const r=1.22,cx=(x-.5)*r,cy=y-.5+.03*sin(t*.8),d=hypot(cx,cy),c=hypot(cx-.14,cy+.06);if(!f&&d<.36&&c>.31)return 1;const onde=.5+.5*sin(d*24-t*2.4);return onde>.72?.5*(1-d*.9)*(onde-.72)/.28:0;},
    vagues(x,y,t){let v=0;for(let i=0;i<3;i++)v=max(v,1-abs(y-.5-.24*sin(x*5+t*(1.1+.3*i)+i*2)*cos(t*.37+i))*9);return max(0,v);}
  },ordre=['egaliseur','lune','egaliseur','vagues'];
  const TEINTES=[['#6ff3e6','#8f7dff','#ff6fd0'],['#ffe2a0','#ffb45e','#b56cff'],['#6ff3e6','#8f7dff','#ff6fd0'],['#5ad9ff','#7f86ff','#d56bff']];
  function peintEcrans(c,w,h,t){
    const k=w/2172,duree=TEMPS*32,i=floor(t/duree)%ordre.length,u=t/duree%1,force=lisse(u*16)*lisse((1-u)*16);
    c.save();c.scale(k,h/724);
    ecrans.forEach(([x0,y0,x1,y1,pas],f)=>{
      const nx=floor((x1-x0)/pas),ny=floor((y1-y0)/pas),dx=(x1-x0)/nx,dy=(y1-y0)/ny,plan=[new Path2D(),new Path2D(),new Path2D()];
      for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){
        const v=calculs[ordre[i]]((a+.5)/nx,(b+.5)/ny,t,f);if(v<.12)continue;
        plan[v>.72?0:v>.4?1:2].rect(x0+a*dx+dx*.14,y0+b*dy+dy*.14,dx*.72,dy*.72);
      }
      const g=c.createLinearGradient(0,y1,0,y0);TEINTES[i].forEach((v,n)=>g.addColorStop(n/2,v));
      c.fillStyle=g;[.95,.55,.27].forEach((v,n)=>{c.globalAlpha=v*(.18+.82*force);c.fill(plan[n]);});
    });
    c.restore();
  }
  // La boule à facettes : de petites taches de lumière glissent lentement sur les murs et le sol.
  function facettes(c,w,h,t,cam,view,doux){
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<72;i++){
      const u=((i*.61803+t*(.006+.002*(i%3)))%1),v=(i*.37139)%1,x=u*w,sol=v>.66,y=h*(sol?.83+(v-.66)*.48:.12+v*.62);
      if(x<cam-20||x>cam+view+20)continue;
      const r=h*(.0026+.002*((i*.733)%1)),a=(doux?.2:.5)*(.6+.4*sin(t*.9+i*2.1))*lisse(min(u,1-u)*12);
      c.fillStyle=['#ffc4ee','#bfe6ff','#ffe3b0'][i%3];
      // Un point net dans une lueur : une tache de lumière, pas une poussière.
      for(const [k,f] of [[1.9,.12],[1,1]]){c.globalAlpha=a*f;c.beginPath();c.ellipse(x,y,r*k*(sol?2.4:1),r*k*(sol?.55:1),0,0,2*PI);c.fill();}
    }
    c.restore();
  }

  // Sous les projecteurs, la piste se colore : trois grandes taches qui se croisent lentement.
  function pisteLumineuse(c,w,h,t,doux){
    const {halo}=window.HongdaeWeather;
    [['#ff5fd2',.60,.31],['#6f7dff',.69,.23],['#4fe3da',.655,.17]].forEach(([col,x,v],i)=>halo(c,w*(x+.055*sin(t*v+i*2)),h*(.885+.02*cos(t*v*1.3+i)),h*.36,h*.085,col,doux?.3:.72));
  }

  // --- Les personnes -----------------------------------------------------------------------
  function dessine(c,qui,a,x,pied,taille,lumiere){
    const O=window.KoreaInterieurs.outils,v=O.vu(a),g=gens[qui],img=image(qui,v.pose),l=img.naturalWidth;if(!l)return false;
    const corps=O.corps(a,ici.t/TEMPS/2),bas=a.role==='salon'||a.role==='bar',forme=window.KoreaStreetLife.souple(c,img,[0,0,l,img.naturalHeight,g.axe*l],taille*g.ratio,bas?{souffle:corps.souffle,tete:corps.tete}:corps);
    const {hauteur,...reste}=forme;
    return window.KoreaStreetLife.figure(c,'service',0,x,pied,hauteur,v.dir,0,0,{...lumiere,...reste});
  }
  // at(x) : la lumière de la pièce à cet endroit. stature(pied) : la taille d'un adulte debout sur cette ligne.
  function peint(c,w,h,t,{cam,view,lens,at,stature,calme}){
    const doux=window.KoreaSigns?.isSoft?.()??false,temps=calme?6:t;
    peintEcrans(c,w,h,temps);pisteLumineuse(c,w,h,temps,doux);if(!calme)facettes(c,w,h,t,cam,view,doux);
    if(!ici)return;
    const situe=window.KoreaInterieurs.situe,vu=x=>x>cam-h*.3&&x<cam+view+h*.3,file=[...ici.gens].sort((a,b)=>a[1].y-b[1].y);
    for(const [qui,a] of file){
      const pied=a.y*h,x=a.role==='danse'?lens.project(a.x*w,pied):a.x*w,taille=(a.role==='danse'?stature(pied):stature(lens.seam*h))*(gens[qui].taille||1);
      situe('club-'+qui,x,pied,taille);if(!vu(x))continue;
      const lumiere=at(x);
      if(a.role==='dj'){
        c.save();c.beginPath();c.rect(x-h,0,2*h,CABINE*h);c.clip();dessine(c,qui,a,x,pied,taille,{...lumiere,behindCounter:true});c.restore();
      }else dessine(c,qui,a,x,pied,taille,lumiere);
    }
  }
  window.KoreaClub={gens,piste,assis,DJ,CABINE,ecrans,calculs,presents,entre,sort,tic,peint,resources,get dedans(){return ici?[...ici.gens.keys()]:[];}};
})();
