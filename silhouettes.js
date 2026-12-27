// Les habitants du quartier résidentiel, chez eux. De la rue, on ne voit que leur ombre qui traverse la pièce, de temps en temps.
// Ce fichier décide qui passe, quand et par où, et dessine l'ombre. Les reflets, la pluie et la nuit viennent ensuite, avec les vitres (street-glass.js).
// Toutes les mesures sont en pixels du dessin de la rue.
(() => {
  'use strict';
  const {sin,min,max,floor}=Math;
  const part=v=>max(0,min(1,v)),doux=v=>part(v)**2*(3-2*part(v));
  const hasard=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-floor(v);};
  const grille=(xs,ys)=>xs.flatMap(([a,b])=>ys.map(([h,f])=>'M'+a+' '+h+'H'+b+'V'+f+'H'+a+'Z')).join('');
  const barres=(xs,ys,[a,b],[h,f])=>[...xs.map(x=>'M'+(x-.8)+' '+h+'h1.6V'+f+'h-1.6Z'),...ys.map(y=>'M'+a+' '+(y-.8)+'H'+b+'v1.6H'+a+'Z')];
  // verre : les carreaux. voile : les rideaux, où l'ombre devient légère. devant : ce qui est plus près de nous que la personne
  // (lampe et pots posés contre la vitre, fleurs du balcon). gens : ceux qui vivent là. de, a : les murs de la pièce.
  // arrets : un endroit où l'on a une raison de s'arrêter, devant les livres ou près de la lampe.
  const maisons=[
    {id:'ongi',de:138,a:404,taille:106,pied:347,cycle:113,gens:['coal','rose'],arrets:[238],
      verre:grille([[164,185],[189,214],[219,243],[246,270]],[[230,254],[257,290],[293,317]])+grille([[273,297],[300,324]],[[230,254]])+grille([[273,324]],[[257,290],[293,317]])+grille([[328,351],[355,378]],[[230,254],[257,290],[293,317]]),
      voile:'M160 228H208L204 268L197 290L200 318H160Z M320 228H380V318H320Z',
      devant:['M160 226H197L190 240L184 249L176 262L166 258L160 250Z','M292 268H308L316 288H286Z','M298 288H304V318H298Z','M164 318V298L171 281L181 278L187 296V318Z','M219 318V303H235L238 311L245 310L246 300L255 297L263 306L270 310H273V318Z',
        'M273 318V308L282 301L291 303V309L297.900 309V318Z','M304.100 318V308L313 304L322 304V318Z','M330 318L337 301L344 283L352 276L358 270L364 289L374 300V318Z']},
    {id:'residence-haut',de:478,a:622,taille:65,pied:218,cycle:149,gens:['denim','lilac'],arrets:[548],reflet:.8,
      verre:grille([[493,518],[523,547],[552,577],[581,605]],[[141,178],[182,184.500],[187.500,213]]),
      voile:'M493 140H516L515 160L510 180V214H493Z M583 140Q586 164 591 178L589 214H605V140Z',
      devant:['M502 130H514L512 146L508 161L503 158L505 146Z']},
    {id:'residence-bas',de:654,a:780,taille:67,pied:337,cycle:127,gens:['coat','denim'],arrets:[732],
      verre:grille([[669,691],[695,717],[721,741],[745,763]],[[254,299],[303,335]]),
      voile:'M669 262H688L687 285L680 300L688 336H669Z M747 258H764V336H747Z',
      devant:['M702 246H712L709 268H704Z','M700 281H712L716 298H696Z','M704 298H709L713 318H720V336H696V318H701Z','M720 303H764V336H720Z','M731 303L734 291L741 291L742 303Z','M746 303L750 284L764 269V303Z']},
    {id:'daon',de:956,a:1216,taille:102,pied:341,cycle:131,gens:['rose','coal'],arrets:[1016,1108],
      verre:grille([[980,1000],[1002,1025],[1031,1058],[1061,1089],[1097,1125],[1128,1152],[1159,1176],[1179,1194]],[[220,245],[249,287],[290,317]]),
      voile:'M978 218H1012L1008 250L1000 287L998 318H978Z M1166 218H1196V318H1186L1172 262Z',
      devant:['M976 214H994L991 236L986 240L980 236Z','M968 320V292L985 284L1000 289L1015 294L1026 302L1036 312V320Z','M1036.100 320L1032 303L1032 292L1037 275L1042 270L1048 277L1052 292L1050 304L1050 320Z','M1162 320L1166 285L1172 278L1185 270L1196 290V320Z']},
    {id:'haru',de:1440,a:1650,taille:104,pied:318,cycle:139,gens:['lilac','denim'],arrets:[1518],
      verre:grille([[1462,1497],[1500,1535],[1541,1580],[1584,1624]],[[200,318]]),
      voile:'M1592 198H1625V318H1614L1602 242Z',
      devant:['M1455 320V232L1470 221L1480 208L1491 221L1497 238L1494 262L1492 294V320Z','M1556 243H1572L1577 265H1549Z','M1561.500 265H1565V276H1561.500Z','M1590 266V247L1601 243L1608 252L1612 266Z','M1538 320V292L1546 281L1560 270L1575 266L1590 266.200L1612 266.200L1625 282V320Z','M1492.100 320V298L1505 293L1516 305V320Z',
        'M1455 273.500H1626V276.500H1455Z']},
    ...[2183.4,2291.7,2398.3].flatMap((x,i)=>[121.1,225.2,313.9].map((y,j)=>({id:'sodam'+(j*3+i),chambre:j*3+i,de:x-17,a:x+81,taille:57,pied:y+66,cycle:409+61*((i*2+j*4)%9),gens:[['coat','denim'],['coal','rose'],['lilac','coat']][(i+j)%3],arrets:[x+22],
      verre:grille([[x+2,x+28],[x+34.500,x+62]],[[y+1,y+25],[y+30,y+47]]),
      voile:'M'+x+' '+y+'h15l-3 24l-4 24h-8Z M'+(x+50)+' '+y+'h14v48h-7l-1 -20Z',devant:[]}))),
    {id:'paw',de:3070,a:3312,taille:79,pied:238,cycle:109,gens:['coat','coal'],arrets:[3226],
      verre:grille([[3091,3133],[3139,3199],[3251,3291]],[[142,198],[203,227]])+grille([[3205,3247]],[[142,227]]),
      voile:'M3090 140H3120L3114 178L3110 228H3090Z M3268 140H3292V228H3276L3277 204L3271 175Z',
      devant:['M3080 136H3117L3112 158L3105 152L3098 168L3092 188L3088 202H3080Z','M3141 228V214L3150 205L3158 201L3168 205L3181 219L3178 228Z','M3111 228V206L3118 203H3134V228Z']},
    {id:'jeongdam',de:3582,a:3932,taille:73,pied:282,cycle:121,gens:['rose','denim'],arrets:[],
      verre:grille([[3603,3637],[3643.500,3684],[3690,3723],[3794,3828],[3833,3872],[3877,3911]],[[189,269.500]]),
      voile:'M3600 188H3637L3635 215L3627 248V270H3600Z M3690 188H3724V270H3698L3695 245Z M3792 188H3829V270H3792Z M3876 188H3912V270H3876Z',voileFort:.62,
      devant:['M3598 272V238L3605 247L3612 245L3625 251L3636 256L3650 258L3665 262L3680 267L3690 272Z','M3646.500 218.500a10.500 8.700 0 1 0 21 0a10.500 8.700 0 1 0 -21 0Z','M3661 258V245L3667 236L3675 231L3684.500 234V262Z','M3838.500 219a10.500 8.700 0 1 0 21 0a10.500 8.700 0 1 0 -21 0Z','M3832 271V239L3840 235L3847 243L3850 249L3856 243L3862 235L3873 239V271Z',
        ...barres([3608.500,3614.500,3620,3625.500,3631,3649,3655,3672.500,3695.500,3701,3706.500,3712,3717.500],[197.500,203.500,248.500,254,259.500],[3602,3724],[188,270]),
        ...barres([3799.500,3805,3811,3816.500,3822,3838.500,3847.500,3860,3866.500,3882,3888,3893,3899,3905],[197.500,203.500,248.500,254,259.500],[3793,3912],[188,270])]},
    {id:'villa',de:4024,a:4310,taille:70,pied:263,cycle:137,gens:['coal','lilac'],arrets:[4092],reflet:.8,
      verre:grille([[4041,4072],[4077,4105],[4109,4139]],[[186,248]])+grille([[4224,4254],[4259,4290]],[[199,248]]),
      voile:'M4040 184H4073V249H4040Z M4115 184Q4118 214 4126 230L4122 249H4140V184Z M4222 198H4240L4236 249H4222Z M4275 198H4291V249H4272Z',
      devant:['M4030 252L4036 246L4045 242L4060 239L4075 245L4104 250V252Z']}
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
  const tout='M-9000 -9000H19000V19000H-9000Z';
  // La lumière de la pièce est derrière la personne : l'ombre est franche la nuit, plus légère en plein jour, quand la vitre reflète le ciel.
  const force=(m,l)=>(.5+.08*l.over*(1-l.night)+.26*l.night)*((m.reflet??1)+(1-(m.reflet??1))*l.night);
  function pose(c,m,l,t,q){
    const {w,h}=ombre(m.id+q.tour,q.qui,m.taille,q.sens,t,q.x,q.bouge,l.night),a=force(m,l);
    const place=()=>c.drawImage(toile,0,0,w,h,q.x-w/FIN/2,m.pied-m.taille*1.03,w/FIN,h/FIN);
    c.save();c.clip(chemin(m.verre));
    for(const d of m.devant)c.clip(chemin(tout+d),'evenodd');
    c.save();c.clip(chemin(tout+m.voile),'evenodd');c.globalAlpha=a;place();c.restore();
    c.clip(chemin(m.voile));c.globalAlpha=a*(m.voileFort??.42);place();
    c.restore();
  }
  function dessine(c,l,gauche,droite,t){
    for(const m of maisons){
      if(m.a<gauche||m.de>droite)continue;
      const q=passage(m,t);if(!q){if(pas.size>40)pas.clear();continue;}
      // La nuit, on ne voit une ombre que si la chambre est allumée. Très tard, presque tout le monde dort.
      const allume=m.chambre===undefined?1:StreetGlass.allumee(m.chambre,l);
      if(l.night>.35&&(allume<.6||hasard(q.tour*3.1+m.cycle)<(l.late??0)*.7))continue;
      pose(c,m,l,t,q);
    }
  }
  // La même ombre pour quelqu'un que l'histoire de la rue fait entrer et sortir, comme la voisine du balcon.
  function derriere(c,l,t,{id,qui,x,pied,taille,sens,bouge,alpha=1}){
    const {w,h}=ombre(id,qui,taille,sens,t,x,bouge,l.night);
    c.save();c.globalAlpha=alpha*force({},l);c.drawImage(toile,0,0,w,h,x-w/FIN/2,pied-taille*1.03,w/FIN,h/FIN);c.restore();
  }
  window.KoreaSilhouettes={maisons,passage,dessine,derriere,trajet,duree,doux};
})();
