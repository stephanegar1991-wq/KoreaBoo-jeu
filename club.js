// La nuit du Moon After Dark : qui est là, comment chacun danse, et ce que montrent les écrans du DJ.
// Des adultes en tenue de soirée, chacun son propre dessin (assets/club), jamais des passants de la rue.
// salle-moon.js place chacun à sa vraie profondeur, parmi les meubles ; interieurs.js donne les mêmes gestes souples qu'aux commerçants.
(() => {
  'use strict';
  const {sin,cos,PI,floor,min,max,abs,hypot}=Math,TEMPS=60/96;
  // Mesuré par Tests/decors-club.cjs : axe des pieds sur la largeur, ratio = hauteur du dessin pour une personne de taille 1.
  // assis : ces personnes ont leur taille du sol au sommet de la tête, comparée à un adulte debout.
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
  // Où chacun se tient, en mètres : [qui, X, profondeur, côté]. La piste a deux rangs ; Hana passe toujours devant.
  const piste=[['emeraude',7.05,2.3,1],['argent',7.8,2.36,1],['onyx',8.55,2.3,-1],['soie',7.4,1.62,-1],['minuit',8.15,1.56,1],['velours',8.84,1.64,-1]];
  const assis=[['bar',2.3,1.86,1],['salon-lui',5.2,2.3,1],['salon-elle',6.42,2.3,-1]];
  const DJ=[10.2,3.12,-1];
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
    const pose=(qui,x,z,dir,role)=>{if(la.includes(qui))ici.gens.set(qui,{...O.acteur(dir,0,x*3.2),x,z,role,base:dir,suivant:2+hasard()*7});};
    for(const [q,x,z,d] of piste)pose(q,x,z,d,'danse');
    for(const [q,x,z,d] of assis)pose(q,x,z,d,q==='bar'?'bar':'salon');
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
      O.anime(a,dt,a.role==='danse'?{rythme:1,seul:true,penche:.02*sin(ici.t*.7+a.graine)}:a.role==='dj'?{rythme:.42,penche:a.pose?0:.02,oeuvre:a.pose?0:1}:{tete:.006*sin(ici.t*.9+a.graine),parle:ici.causeur===qui?1:0});
    }
  }

  // --- L'écran du DJ --------------------------------------------------------------------
  // Un mur de petites lampes : l'égaliseur, la lune qui se lève, puis des vagues. Rien ne clignote : tout glisse.
  const LAMPES=[34,25];
  const lisse=v=>{v=min(1,max(0,v));return v*v*(3-2*v);},calculs={
    egaliseur(x,y,t,f){const n=floor(x*22),b=.5+.5*cos(2*PI*t/TEMPS),niveau=.16+.34*(.5+.5*sin(n*1.7+t*2.1))*(.6+.4*sin(n*.61-t*1.3))+.3*b*(1-abs(x-.5)*1.5)*(f?.8:1);return 1-y<niveau?1-.45*(1-y)/niveau:0;},
    lune(x,y,t,f){const r=1.22,cx=(x-.5)*r,cy=y-.5+.03*sin(t*.8),d=hypot(cx,cy),c=hypot(cx-.14,cy+.06);if(!f&&d<.36&&c>.31)return 1;const onde=.5+.5*sin(d*24-t*2.4);return onde>.72?.5*(1-d*.9)*(onde-.72)/.28:0;},
    vagues(x,y,t){let v=0;for(let i=0;i<3;i++)v=max(v,1-abs(y-.5-.24*sin(x*5+t*(1.1+.3*i)+i*2)*cos(t*.37+i))*9);return max(0,v);}
  },ordre=['egaliseur','lune','egaliseur','vagues'];
  const TEINTES=[['#6ff3e6','#8f7dff','#ff6fd0'],['#ffe2a0','#ffb45e','#b56cff'],['#6ff3e6','#8f7dff','#ff6fd0'],['#5ad9ff','#7f86ff','#d56bff']];
  // x, y, w, h : sa place à l'image.
  function ecran(c,x,y,w,h,t){
    const duree=TEMPS*32,i=floor(t/duree)%ordre.length,u=t/duree%1,force=lisse(u*16)*lisse((1-u)*16),[nx,ny]=LAMPES,dx=w/nx,dy=h/ny,plan=[new Path2D(),new Path2D(),new Path2D()];
    for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){
      const v=calculs[ordre[i]]((a+.5)/nx,(b+.5)/ny,t,0);if(v<.12)continue;
      plan[v>.72?0:v>.4?1:2].rect(x+a*dx+dx*.14,y+b*dy+dy*.14,dx*.72,dy*.72);
    }
    const g=c.createLinearGradient(0,y+h,0,y);TEINTES[i].forEach((v,n)=>g.addColorStop(n/2,v));
    c.save();c.fillStyle=g;[.95,.55,.27].forEach((v,n)=>{c.globalAlpha=v*(.18+.82*force);c.fill(plan[n]);});c.restore();
  }
  // La boule à facettes : de petites taches de lumière glissent lentement sur le mur du fond et le sol, plus nombreuses près d'elle.
  // Leur dessin est fait une seule fois par couleur : un point net dans une lueur, une tache de lumière et non une poussière.
  const taches=['#ffc4ee','#bfe6ff','#ffe3b0'].map(encre=>()=>{const q=document.createElement('canvas').getContext('2d');q.canvas.width=q.canvas.height=80;q.fillStyle=encre;for(const [r,a] of [[38,.12],[20,1]]){q.globalAlpha=a;q.beginPath();q.arc(40,40,r,0,7);q.fill();}return q.canvas;}),gardees=[];
  function facettes(v,P,{L,Z,C},doux){
    const {c,t}=v;c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<64;i++){
      const u=(i*.61803+t*(.006+.002*(i%3)))%1,q=(i*.37139)%1,sol=q>.62,X=.4+u*(L-.8),z=sol?-.7+(q-.62)/.38*(Z+.5):Z-.02,h=sol?0:.5+q/.62*(C-.9),x=P.vu(X,z,v.eye),y=P.pied(h,z);if(P.loin(v,x-20,x+20))continue;
      const r=(.022+.018*((i*.733)%1))*P.k(z)*P.METRE,a=(doux?.2:.5)*(.6+.4*sin(t*.9+i*2.1))*lisse(min(u,1-u)*12)*(1-.55*min(1,abs(X-7.9)/6));
      const R=2*r*(sol?2:1),B=2*r*(sol?.5:1);c.globalAlpha=a;c.drawImage(gardees[i%3]??=taches[i%3](),x-R,y-B,2*R,2*B);
    }
    c.restore();
  }
  // Les projecteurs de la piste : trois grandes taches qui se croisent lentement au sol, et leurs faisceaux.
  function lumieres(v,P,o){
    const {halo,shaft}=window.HongdaeWeather,doux=window.KoreaSigns?.isSoft?.()??false,calme=P.calme.matches,t=calme?6:v.t,{c}=v,[X0,z0]=o.piste;
    [['#ff5fd2',.60,.31,7.1],['#6f7dff',.69,.23,8.9],['#4fe3da',.655,.17,8]].forEach(([encre,,w,depuis],i)=>{
      const X=X0+.75*sin(t*w+i*2),z=z0-.45+.3*cos(t*w*1.3+i),e=P.k(z)*P.METRE,x=P.vu(X,z,v.eye),y=P.pied(0,z),zs=2.1,xs=P.vu(depuis,zs,v.eye),ys=P.pied(o.C-.36,zs);if(P.loin(v,min(x,xs)-e,max(x,xs)+e))return;
      halo(c,x,y,1.15*e,.26*e,encre,doux?.26:.6);shaft(c,xs,ys,x-xs,y-ys,.62*e,encre,doux?.07:.17);
    });
    if(!calme)facettes(v,P,o,doux);
  }

  // --- Les personnes -----------------------------------------------------------------------
  function dessine(c,qui,a,x,pied,taille,lumiere){
    const O=window.KoreaInterieurs.outils,v=O.vu(a),g=gens[qui],img=image(qui,v.pose),l=img.naturalWidth;if(!l)return false;
    const corps=O.corps(a,ici.t/TEMPS/2),bas=a.role==='salon'||a.role==='bar',forme=window.KoreaStreetLife.souple(c,img,[0,0,l,img.naturalHeight,g.axe*l],taille*g.ratio,bas?{souffle:corps.souffle,tete:corps.tete,epaule:corps.epaule,penche:corps.penche*.35}:corps);
    const {hauteur,...reste}=forme;
    return window.KoreaStreetLife.figure(c,'service',0,x,pied,hauteur,v.dir,0,0,{...lumiere,...reste});
  }
  // v, P : le regard et les outils de la salle. place(z, dessin) : chacun est rangé parmi les meubles, à sa profondeur. lumiere(X, z, v) : celle de la salle. debout(rôle) : la hauteur du sol sous ses pieds.
  function personnes(v,P,place,lumiere,debout=()=>0){
    if(!ici)return;const situe=window.KoreaInterieurs.situe;
    for(const [qui,a] of ici.gens){
      const h=debout(a.role),e=P.k(a.z)*P.METRE,x=P.vu(a.x,a.z,v.eye),pied=P.pied(h,a.z),taille=P.TAILLE*e*(gens[qui].taille||1);
      situe('club-'+qui,x,pied,taille);if(P.loin(v,x-.7*e,x+.7*e))continue;
      place(a.z,w=>{
        if(!h)P.ombre(w,a.x,a.z,.3,.34);const peint=g=>dessine(g,qui,a,x,pied,taille,lumiere(a.x,a.z,w));
        // Ceux qui bougent à peine gardent leur dessin quelques images : le jeu reste fluide.
        if(a.role==='danse')peint(w.c);else P.repose(w,'club-'+qui,x,pied,taille,peint,{large:1.5,haut:1.14,sous:.06});
      });
    }
  }
  window.KoreaClub={gens,piste,assis,DJ,calculs,presents,entre,sort,tic,ecran,lumieres,personnes,resources,get dedans(){return ici?[...ici.gens.keys()]:[];}};
})();
