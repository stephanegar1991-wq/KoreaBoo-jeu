// Les habitants du quartier résidentiel, chez eux. De la rue, on ne voit que leur ombre qui traverse la pièce, de temps en temps.
// Ce fichier décide qui passe, quand et par où, et dessine l'ombre dans la pièce, à 90 cm derrière la vitre. rue-calme.js pose ensuite les rideaux, les reflets et le mur.
// Les places sont en points du dessin de la rue : 60,573 points font un mètre.
(() => {
  'use strict';
  const {sin,min,max,floor}=Math;
  const part=v=>max(0,min(1,v)),doux=v=>part(v)**2*(3-2*part(v));
  const hasard=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-floor(v);};
  // La règle de la rue : l'horizon est à 473, et tout rapetisse en s'éloignant. VITRE et PAS sont les places de la vitre et de la personne.
  const POINT=60.573,HORIZON=473,RECUL=13,VITRE=RECUL/(RECUL+.16),PAS=RECUL/(RECUL+.9),TAILLE=100;
  const reduit=(c,eye,k)=>{c.translate(eye*(1-k),HORIZON*(1-k));c.scale(k,k);};
  // X : le bord gauche de la maison. murs : les deux murs de côté de la pièce. sol : son plancher. vitres : [gauche, bas, droite, haut]. Tout est en mètres, comme dans rue-calme.js.
  // On entre et on sort par un mur de côté : l'ombre y passe comme par une porte, elle ne paraît jamais d'un coup.
  // arrets : un endroit où l'on a une raison de s'arrêter. gens : ceux qui vivent là. chambre : le numéro qui dit si la pièce est allumée la nuit.
  const chez=(id,lieu,X,murs,sol,vitres,{cycle,gens,arrets=[],chambre})=>({id,lieu,chambre,cycle,gens,taille:TAILLE,pied:580-sol*POINT,murs:murs.map(u=>(X+u)*POINT),de:(X+murs[0]-.32)*POINT,a:(X+murs[1]+.32)*POINT,arrets:arrets.map(u=>(X+u)*POINT),
    verre:vitres.map(([g,b,d,h])=>'M'+((X+g)*POINT).toFixed(1)+' '+(580-h*POINT).toFixed(1)+'H'+((X+d)*POINT).toFixed(1)+'V'+(580-b*POINT).toFixed(1)+'H'+((X+g)*POINT).toFixed(1)+'Z').join('')});
  const maisons=[
    chez('ongi','furniture',1.461,[.35,5.2],3.45,[[1.19,4.19,4.95,5.98]],{cycle:173,gens:['coal','rose'],arrets:[3.1]}),
    chez('residence-haut','apartments',7.701,[.12,2.8],5.62,[[.41,6.49,2.36,7.92]],{chambre:0,cycle:229,gens:['denim','lilac'],arrets:[1.4]}),
    chez('residence-coin','apartments',7.701,[2.9,5.36],5.62,[[3.34,6.49,4.98,7.92]],{chambre:3,cycle:311,gens:['sage','rose']}),
    chez('residence-bas','apartments',7.701,[.12,2.8],3.15,[[.41,4.04,2.36,5.47]],{chambre:1,cycle:263,gens:['coat','denim'],arrets:[1.5]}),
    chez('residence-cour','apartments',7.701,[2.9,5.36],3.15,[[3.34,4.04,4.98,5.47]],{chambre:2,cycle:283,gens:['coal','lilac']}),
    chez('daon','realty',15.477,[.2,4.56],3.5,[[.61,4.24,4.34,6.05]],{cycle:191,gens:['rose','coal'],arrets:[1.5,3.1]}),
    chez('haru','local-market',20.561,[.3,6.7],4.2,[[1.055,4.29,6.31,6.45]],{cycle:199,gens:['lilac','denim'],arrets:[2.4]}),
    ...[6.5,4.05].flatMap((h,j)=>[[.12,2.02,.609,1.755],[2.06,3.82,2.38,3.51],[3.86,5.7,4.145,5.27]].map(([a,b,g,d],i)=>
      chez('sodam'+(3*j+i),'gosiwon',35.41,[a,b],h-.8,[[g,h,d,h+1.25]],{chambre:3*j+i,cycle:409+61*((i*2+j*4)%7),gens:[['coat','denim'],['coal','rose'],['lilac','coat']][(i+j)%3],arrets:[(g+d)/2]}))),
    chez('dream-gauche','stationery',44.261,[.25,4.2],3.9,[[.864,4.74,3.28,6.16]],{chambre:2,cycle:251,gens:['tan','rose'],arrets:[2]}),
    chez('dream-droite','stationery',44.261,[4.3,8.35],3.9,[[5.17,4.74,7.61,6.16]],{chambre:3,cycle:293,gens:['lilac','coat'],arrets:[6.6]}),
    chez('bloom-gauche','flowers',57.237,[.2,4],3.9,[[.845,4.74,3.345,6.39]],{chambre:5,cycle:271,gens:['rose','sage'],arrets:[2.2]}),
    chez('bloom-droite','flowers',57.237,[4.1,7.95],3.9,[[5.136,4.74,7.627,6.39]],{chambre:4,cycle:313,gens:['denim','lilac'],arrets:[6.2]}),
    chez('paw-haut','pets',73.391,[.25,6.95],5.6,[[.77,6.41,4.28,7.85],[5.06,6.41,6.52,7.85]],{chambre:6,cycle:239,gens:['coat','coal'],arrets:[2.6]}),
    chez('paw-bas','pets',73.391,[.25,6.95],3.2,[[.77,4.15,4.28,5.38],[5.06,4.15,6.52,5.38]],{chambre:0,cycle:277,gens:['denim','rose'],arrets:[3.2]}),
    chez('jeongdam','local-restaurant',81.934,[.2,6.45],4.2,[[.66,5.01,2.92,6.55],[3.88,5.01,5.945,6.55]],{cycle:211,gens:['rose','denim']}),
    chez('villa-haut','villa',89.487,[.15,5.2],4.5,[[.36,5.4,2.23,6.65],[3.42,5.33,4.66,6.38]],{chambre:0,cycle:233,gens:['coal','lilac'],arrets:[1.3]}),
    chez('villa-bas','villa',89.487,[2.75,5.25],1.3,[[3.14,2.14,5.04,3.71]],{chambre:8,cycle:307,gens:['sage','coal'],arrets:[4]})
  ];
  const DEPART=.42;
  // Une marche de a vers b, qui part et s'arrête en douceur.
  function trajet(distance,v,u){
    const fin=distance/v+DEPART;
    if(u<=0)return 0;if(u>=fin)return distance;
    if(u<DEPART)return v*u*u/(2*DEPART);
    if(u>fin-DEPART)return distance-v*(fin-u)**2/(2*DEPART);
    return v*(u-DEPART/2);
  }
  const duree=(distance,v)=>distance/v+DEPART;
  // Le programme d'une personne pendant un tour : traverser, traverser en s'arrêtant, ou venir chercher quelque chose et repartir.
  function programme(m,rang,tour){
    const g=k=>hasard(rang*41.7+tour*7.31+k*3.77),v=m.taille*(.5+.07*g(6));
    // Un tour sur quatre, personne ne passe : on ne peut pas prévoir quand quelqu'un va paraître.
    if(g(0)<.25)return null;
    const sens=g(2)<.5?1:-1,[entree,sortie]=sens>0?[m.de,m.a]:[m.a,m.de],arret=m.arrets.length?m.arrets[floor(g(4)*m.arrets.length)]:null,envie=g(3);
    const etapes=arret===null||envie<.5?[{de:entree,vers:sortie}]:[{de:entree,vers:arret},{pause:3+3.500*g(5)},{de:arret,vers:envie<.8?sortie:entree}];
    let total=0;for(const e of etapes){e.debut=total;e.duree=e.pause??duree(Math.abs(e.vers-e.de),v);total+=e.duree;}
    return {v,etapes,total,debut:g(1)*max(0,m.cycle-total-2),qui:m.gens[floor(g(7)*m.gens.length)]};
  }
  // Où en est la personne à l'instant t ? Rien si la pièce est vide.
  function passage(m,t,rang=maisons.indexOf(m)){
    const heure=t+rang*37.9,tour=floor(heure/m.cycle);
    let p=m.memoire;if(p?.tour!==tour)p=m.memoire={tour,plan:programme(m,rang,tour)};
    const plan=p.plan;if(!plan)return null;
    const u=heure-tour*m.cycle-plan.debut;if(u<0||u>=plan.total)return null;
    let sens=1,x=0;
    for(const e of plan.etapes){
      if(e.pause){if(u<e.debut+e.duree)return {x,sens,bouge:false,qui:plan.qui,tour};continue;}
      sens=Math.sign(e.vers-e.de);x=e.de+sens*trajet(Math.abs(e.vers-e.de),plan.v,u-e.debut);
      if(u<e.debut+e.duree)return {x,sens,bouge:true,qui:plan.qui,tour};
    }
    return null;
  }
  // Une seule petite toile : l'ombre y est peinte, puis posée derrière la vitre. Elle est à peine plus fine que le décor, ce qui adoucit ses bords.
  const FIN=1.4,pas=new Map();let toile;
  const encre=nuit=>'rgb('+[[44,22],[34,15],[50,20]].map(([j,n])=>Math.round(j+(n-j)*nuit)).join(',')+')';
  function ombre(id,qui,taille,sens,t,sol,bouge,nuit){
    const w=Math.ceil(taille*.95*FIN),h=Math.ceil(taille*1.06*FIN);
    toile??=document.createElement('canvas');
    if(toile.width<w||toile.height<h){toile.width=max(toile.width,w);toile.height=max(toile.height,h);}
    const c=toile.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,toile.width,toile.height);
    c.setTransform(FIN,0,0,FIN,0,0);
    // airborne : pas d'ombre au sol, elle serait dans la pièce. muet : de la rue, on n'entend pas ses pas.
    KoreaStreetLife.marcheur(c,id,qui,w/FIN/2,taille*1.03,taille,sens,{airborne:true},{sol,bouge,t,carnet:pas,muet:true});
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';c.fillStyle=encre(nuit);c.fillRect(0,0,toile.width,toile.height);
    return {w,h};
  }
  const chemins=new Map();
  function chemin(d){let p=chemins.get(d);if(!p)chemins.set(d,p=new Path2D(d));return p;}
  // La lumière de la pièce est derrière la personne : l'ombre est franche la nuit, plus légère en plein jour, quand la vitre reflète le ciel.
  const force=l=>.5+.08*l.over*(1-l.night)+.26*l.night;
  function pose(c,m,l,t,q,eye,alpha=1){
    const {w,h}=ombre(m.id+q.tour,q.qui,m.taille,q.sens,t,q.x,q.bouge,l.night);
    c.save();const droit=c.getTransform();
    // On ne la voit que par sa fenêtre, et seulement entre les deux murs de sa pièce.
    reduit(c,eye,VITRE);c.clip(chemin(m.verre));c.setTransform(droit);
    reduit(c,eye,PAS);c.beginPath();c.rect(m.murs[0],-900,m.murs[1]-m.murs[0],2400);c.clip();
    c.globalAlpha=alpha*force(l);c.drawImage(toile,0,0,w,h,q.x-w/FIN/2,m.pied-m.taille*1.03,w/FIN,h/FIN);
    c.restore();
  }
  // Les pièces d'une seule maison. eye : le point que l'on regarde, dans la même unité que les places.
  function dessine(c,l,lieu,eye,t){
    for(const m of maisons){
      if(m.lieu!==lieu)continue;
      const q=passage(m,t);if(!q){if(pas.size>40)pas.clear();continue;}
      // La nuit, on ne voit une ombre que si la chambre est allumée. Très tard, presque tout le monde dort.
      const allume=m.chambre===undefined?1:StreetGlass.allumee(m.chambre,l);
      if(l.night>.35&&(allume<.6||hasard(q.tour*3.1+m.cycle)<(l.late??0)*.7))continue;
      pose(c,m,l,t,q,eye);
    }
  }
  // La même ombre pour quelqu'un que l'histoire de la rue fait entrer et sortir, comme la voisine du balcon. piece : la pièce où elle marche.
  function derriere(c,l,t,{piece,qui,x,sens,bouge,alpha=1},eye){
    pose(c,maisons.find(m=>m.id===piece),l,t,{tour:'-visite',qui,x,sens,bouge},eye,alpha);
  }
  window.KoreaSilhouettes={maisons,passage,dessine,derriere,trajet,duree,doux};
})();
