// Les gestes de Hana : ce qu'elle fait quand elle attend, et quand elle mange, boit, offre ou salue.
// Toujours de profil, avec les bras, la tête et les pieds de hana.js. Aucune image de plus : les objets sont dessinés ici.
// Distances locales : 400 pour la hauteur du corps, x positif devant elle, comme dans hana.js et demarche.js.
(() => {
  'use strict';
  const tau=Math.PI*2,{sin,cos,PI}=Math;
  const borne=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
  // Un geste part et arrive sans à-coup, comme une vraie main.
  const doux=t=>{t=borne(t,0,1);return t*t*t*(10-15*t+6*t*t);};

  // --- Bras ------------------------------------------------------------------
  // Longueur du bras et distance du coude à la prise, main fermée ou main ouverte.
  const BRAS=52.75,POING=59,DOIGTS=70,epaules={pres:[-11,88],loin:[7,88]};
  // Angles du bras pour que la main arrive en (x, y). La bouche est en (19, 47), l'oreille en (-7, 36).
  function vers(x,y,avant=POING,cote='pres'){
    const [ex,ey]=epaules[cote],dx=x-ex,dy=y-ey,d=borne(Math.hypot(dx,dy),Math.abs(BRAS-avant)+3,BRAS+avant-2);
    const haut=Math.atan2(dx,dy)-Math.acos(borne((BRAS*BRAS+d*d-avant*avant)/(2*BRAS*d),-1,1));
    let bas=Math.atan2(dx-BRAS*sin(haut),dy-BRAS*cos(haut));if(bas<haut)bas+=tau;
    return [-haut,bas-haut];
  }
  // Un bras à null est libre : il pend, balance ou repose sur la cuisse, comme hana.js le décide.
  const repos={pres:null,loin:null,tete:0,buste:0,bassin:0,haut:0,talon:0,talonLoin:0};

  // --- Gestes ----------------------------------------------------------------
  // cles : [seconde, ce qui change]. Une valeur reste la même tant qu'aucune clé ne la modifie.
  // tete et buste : penchés vers l'avant si positifs. bassin : poids porté vers l'avant. haut : corps qui monte.
  // bruits : [seconde, son, force], au moment où la main ou le pied arrive.
  // talon : positif, elle se lève sur la pointe. Négatif, la pointe se lève. objet : visible entre deux instants.
  const poche=[.5,.62],mesure=[];
  for(let i=0;i<7;i++){const t=.75+i*.52;mesure.push([t-.2,{talon:-.3,tete:-.02}],[t,{talon:0,tete:.07}]);}
  const gestes={
    // En attendant
    meche:{duree:2.7,main:'ouverte',cles:[[0,{}],[.6,{pres:vers(17,30,DOIGTS),tete:.05}],[.8,{pres:vers(14,29,DOIGTS)}],[1.25,{pres:vers(-9,37,DOIGTS),tete:.08}],[1.6,{pres:vers(-3,47,DOIGTS),tete:-.02}],[2.1,{pres:[-.3,1.75]}],[2.6,{pres:repos.pres,tete:0}],[2.7,{}]]},
    telephone:{duree:5.6,bruits:[[.45,'tissu',.7],[2.05,'tape'],[2.75,'tape'],[4.85,'tissu',.6]],main:'poing',lueur:[.95,4.35],objet:{id:'telephone',de:.4,a:4.95},cles:[[0,{}],[.4,{pres:poche}],[1,{pres:vers(37,86),tete:.27,buste:.03}],[1.9,{pres:vers(37,85)}],[2.05,{pres:vers(37,87.5)}],[2.6,{pres:vers(37,86),tete:.29}],[2.75,{pres:vers(37,88)}],[3.4,{pres:vers(37.500,86),tete:.26}],[4.3,{pres:vers(37,86),tete:.23}],[4.9,{pres:poche,tete:0,buste:0}],[5.5,{pres:repos.pres}],[5.6,{}]]},
    appui:{duree:4.6,cles:[[0,{}],[.7,{bassin:8,haut:-2.5,buste:-.035,tete:.02,pres:[.02,.2]}],[2.2,{}],[3,{bassin:-6,haut:-2,buste:.02,tete:-.02,pres:[.12,.14]}],[3.9,{}],[4.6,{bassin:0,haut:0,buste:0,tete:0,pres:repos.pres}]]},
    regarde:{duree:3.6,cles:[[0,{}],[.7,{tete:-.2,buste:-.035,bassin:3}],[1.7,{}],[2.2,{tete:-.13}],[2.8,{}],[3.6,{tete:0,buste:0,bassin:0}]]},
    mesure:{duree:4.4,bruits:Array.from({length:7},(_,i)=>[.75+i*.52,'pied']),cles:[[0,{}],[.3,{pres:[-.02,.34]}],...mesure,[4,{pres:[-.02,.34],tete:0}],[4.4,{pres:repos.pres}]]},
    // Une danseuse échauffe ses chevilles sans y penser.
    cheville:{duree:3.9,cles:[[0,{}],[.5,{talon:.72,bassin:-4,tete:.05,pres:[.02,.24]}],[.95,{talon:.38}],[1.4,{talon:.78}],[1.85,{talon:.36,tete:.1}],[2.3,{talon:.76}],[2.8,{talon:.4,tete:.03}],[3.3,{talon:0,bassin:0}],[3.9,{pres:repos.pres,tete:0}]]},
    // Avec les autres. Ces gestes se font aussi en marchant.
    salue:{duree:1.9,bruits:[[.3,'tissu',.8]],main:'ouverte',marche:true,cles:[[0,{}],[.42,{pres:[-1.2,1.74],tete:-.04}],[.6,{pres:[-1.2,2]}],[.8,{pres:[-1.2,1.6]}],[1,{pres:[-1.2,2]}],[1.2,{pres:[-1.16,1.68]}],[1.75,{pres:repos.pres,tete:0}],[1.9,{}]]},
    hoche:{duree:.95,marche:true,cles:[[0,{}],[.32,{tete:.19,buste:.03}],[.48,{}],[.95,{tete:0,buste:0}]]},
    incline:{duree:1.7,bruits:[[.25,'tissu',.7]],cles:[[0,{}],[.5,{buste:.3,tete:.16,bassin:-9,pres:[-.34,.16],loin:[-.3,.16]}],[.85,{}],[1.5,{buste:0,tete:0,bassin:0,pres:repos.pres,loin:repos.loin}],[1.7,{}]]},
    // Elle prend sur le comptoir, goûte deux fois, et finit.
    mange:{duree:3.5,bruits:[[1.22,'bouchee'],[2.57,'bouchee']],main:'poing',objet:{de:.38,a:2.95},bouchees:[1.2,2.55],cles:[[0,{}],[.4,{pres:vers(54,104),buste:.05,tete:.08}],[1,{pres:vers(34,61),buste:.01,tete:.05}],[1.2,{pres:vers(32,60),tete:.09}],[1.65,{pres:vers(38,78),tete:.03}],[1.85,{tete:.06}],[2.05,{tete:.02}],[2.4,{pres:vers(34,61),tete:.05}],[2.55,{pres:vers(32,60),tete:.09}],[2.95,{pres:vers(33,66),tete:.03}],[3.4,{pres:repos.pres,tete:0,buste:0}],[3.5,{}]]},
    boit:{duree:3.9,bruits:[[1.35,'gorgee'],[2.4,'gorgee'],[3.45,'tasse',.8]],main:'poing',objet:{de:.38,a:3.5},penche:[[.95,0],[1.25,-.62],[1.7,-.75],[2,0],[2.3,-.7],[2.8,-.95],[3.1,0]],cles:[[0,{}],[.4,{pres:vers(54,104),buste:.05,tete:.08}],[.95,{pres:vers(37,64),buste:0,tete:.02}],[1.25,{pres:vers(34,57),tete:-.05}],[1.7,{tete:-.09}],[2.05,{pres:vers(38,72),tete:.01}],[2.3,{pres:vers(34,57),tete:-.06}],[2.8,{tete:-.12,buste:-.02}],[3.1,{pres:vers(40,76),tete:0,buste:0}],[3.5,{pres:vers(54,104),buste:.05,tete:.06}],[3.9,{pres:repos.pres,buste:0,tete:0}]]},
    // Le bol dans une main, la cuillère dans l'autre.
    soupe:{duree:4.2,bruits:[[.85,'cuillere'],[1.32,'gorgee',.8],[2,'cuillere'],[2.47,'gorgee',.8],[3.7,'tasse']],main:'poing',objet:{id:'cuillere',de:.38,a:3.75},bol:[.38,3.75],penche:[[.85,.5],[1.25,-.1],[1.6,-.1],[2,.5],[2.4,-.1],[2.75,-.1],[3.1,.5]],cles:[[0,{}],[.4,{pres:vers(52,102),loin:vers(56,104,POING,'loin'),buste:.05,tete:.08}],[.85,{pres:vers(50,80),loin:vers(58,100,POING,'loin'),buste:.03,tete:.12}],[1.35,{pres:vers(42,51),tete:.07}],[1.6,{tete:.04}],[2,{pres:vers(50,80),tete:.12}],[2.5,{pres:vers(42,51),tete:.07}],[2.75,{tete:.04}],[3.15,{pres:vers(44,82),tete:.04}],[3.75,{pres:vers(54,104),loin:vers(56,104,POING,'loin'),buste:.05,tete:.06}],[4.2,{pres:repos.pres,loin:repos.loin,buste:0,tete:0}]]},
    // À la borne des trottinettes : le téléphone contre le lecteur, puis de nouveau dans la poche.
    paie:{duree:1.5,bruits:[[.24,'tissu',.7],[.86,'declic']],main:'poing',objet:{id:'telephone',de:.24,a:1.26},cles:[[0,{}],[.26,{pres:poche}],[.76,{pres:vers(50,172),buste:.05,tete:.17}],[1.02,{}],[1.28,{pres:poche,buste:0,tete:.03}],[1.5,{pres:repos.pres,tete:0}]]},
    // Un cadeau se tend à deux mains, en inclinant un peu la tête.
    offre:{duree:2.2,bruits:[[.35,'papier',.8]],main:'ouverte',objet:{id:'cadeau',de:.12,a:1.6},cles:[[0,{}],[.3,{pres:[-.35,.95],loin:[-.35,.95]}],[.8,{pres:[-1.05,.42],loin:[-1.02,.42],buste:.1,tete:.1,bassin:-3}],[1.6,{}],[2.2,{pres:repos.pres,loin:repos.loin,buste:0,tete:0,bassin:0}]]}
  };
  // Chaque clé reçoit toutes ses valeurs une fois pour toutes.
  for(const g of Object.values(gestes)){let v={...repos};g.cles=g.cles.map(([t,c])=>[t,v={...v,...c}]);}
  const suit=(cles,t)=>{let i=1;while(i<cles.length-1&&cles[i][0]<t)i++;const [a,b]=[cles[i-1],cles[i]];return [a[1],b[1],doux((t-a[0])/(b[0]-a[0]))];};
  const entre=(a,b,u)=>Array.isArray(a)?a.map((n,i)=>mix(n,b[i],u)):mix(a,b,u);

  // La pose à un instant du geste. poids : 0, elle n'a pas commencé. 1, le geste décide de tout.
  function pose(nom,t,poids=1,article=null){
    const g=gestes[nom],[a,b,u]=suit(g.cles,t),p={nom,poids,main:g.main,tient:{}};
    for(const n of Object.keys(repos)){
      const bras=n==='pres'||n==='loin';
      if(bras)p.tient[n]=poids*mix(a[n]?1:0,b[n]?1:0,u);
      p[n]=bras&&!(a[n]&&b[n])?a[n]||b[n]||[0,0]:entre(a[n],b[n],u);
    }
    const o=g.objet,visible=(de,fin)=>doux((t-de)/.12)*(1-doux((t-fin+.12)/.12));
    if(o&&t>=o.de&&t<=o.a){
      const [x,y,v]=g.penche?suit(g.penche,t):[0,0,0];
      p.objet={id:o.id||article,alpha:visible(o.de,o.a)*poids,penche:mix(x,y,v),reste:g.bouchees?1-g.bouchees.filter(n=>t>n).length/g.bouchees.length:1,t:t-o.de};
      if(p.objet.reste<=0)p.objet=null;
    }
    if(g.bol&&t>=g.bol[0]&&t<=g.bol[1])p.bol=visible(...g.bol)*poids;
    if(g.lueur)p.lueur=doux((t-g.lueur[0])/.4)*(1-doux((t-g.lueur[1])/.3))*poids;
    return p;
  }

  // --- Le fil des gestes -----------------------------------------------------
  // Un geste à la fois. En attendant, elle en commence un de temps en temps, jamais deux fois le même de suite.
  const creer=()=>({nom:null,t:0,poids:0,lache:false,attente:0,prochain:4.5,dernier:null,article:null,fin:null});
  function joue(e,nom,{article=null,fin=null}={}){
    Object.assign(e,{nom,t:0,poids:0,lache:false,article,fin,attente:0,dernier:nom});
  }
  function cesse(e){e.lache=true;e.attente=0;}
  function oublie(e){Object.assign(e,{nom:null,poids:0,lache:false,fin:null,attente:0,prochain:4.5});}
  // immobile : elle attend, les deux pieds posés. court : elle court. choix : donne les gestes possibles ici, un nom répété revient plus souvent.
  function avance(e,dt,{immobile,court=false,choix=null},hasard=Math.random){
    if(e.nom){
      const g=gestes[e.nom];
      if(!immobile&&(!g.marche||court)&&!e.fin)e.lache=true;
      if(!e.lache)for(const [quand,nom,force] of g.bruits||[])if(e.t<quand&&e.t+dt>=quand)window.HongdaeAudio?.geste?.(nom,force);
      e.t+=dt;
      e.poids=borne(e.poids+(e.lache?-dt/.16:dt/.14),0,1);
      if(e.t>=g.duree||e.lache&&e.poids<=0){
        const fin=e.fin;oublie(e);e.prochain=7+hasard()*6;fin?.();return null;
      }
      return pose(e.nom,e.t,doux(Math.min(e.poids,(g.duree-e.t)/.2)),e.article);
    }
    if(!immobile){e.attente=0;e.prochain=4+hasard()*2;return null;}
    e.attente+=dt;
    if(e.attente<e.prochain)return null;
    const libres=(typeof choix==='function'?choix():choix||[]).filter(n=>n!==e.dernier);if(!libres.length){e.attente=0;return null;}
    joue(e,libres[Math.floor(hasard()*libres.length)]);return null;
  }

  // --- Objets ----------------------------------------------------------------
  // Dessinés autour de la prise, du même trait sombre que Hana. x vers l'avant.
  const trait=(p,l=1.3,c='#2b1822')=>{p.strokeStyle=c;p.lineWidth=l;p.stroke();};
  const forme=(p,d,c,l)=>{const s=new Path2D(d);p.fillStyle=c;p.fill(s);if(l){p.strokeStyle='#2b1822';p.lineWidth=l;p.stroke(s);}};
  // Une bouchée en moins, du côté de la bouche.
  const morsure=(p,reste,x,y,r)=>{if(reste<1){p.save();p.globalCompositeOperation='destination-out';p.beginPath();p.arc(x,y,r,0,tau);p.arc(x+r*.75,y-r*.8,r*.7,0,tau);p.fill();p.restore();}};
  const objets={
    telephone(p){p.rotate(.42);forme(p,'M-2.600 -23H1.400Q2.600 -23 2.600 -21.500V7Q2.600 8.500 1.400 8.500H-2.600Z','#1c1822',1);forme(p,'M-3.400 -21.500H-2V7H-3.400Z','#bfe3ff');},
    latte(p){forme(p,'M4 -8Q12 -9 11 -2Q10 3 4 2','#0000');p.beginPath();p.arc(5,-3,5,-1.300,1.300);trait(p,2.600,'#f4e3da');forme(p,'M-9 -11H6L4.500 4Q4 6.500 1.500 6.500H-4.500Q-7 6.500 -7.500 4Z','#fff4ec',1.200);forme(p,'M-8.800 -11.500Q-1.500 -15 5.800 -11.500L5.600 -9.500Q-1.500 -7.500 -8.600 -9.500Z','#f4a9c0',.8);},
    cocktail(p){forme(p,'M-8 -17H6L4.500 5Q4.500 6.500 3 6.500H-5Q-6.500 6.500 -6.500 5Z','#efe4ff70',1);forme(p,'M-7.500 -11H5.500L4.300 4.500H-6.300Z','#9a5bd6d8');forme(p,'M7 -21.500A4.200 4.200 0 1 1 6.900 -21.500Z','#b9e07c',.9);},
    gimbap(p,o){p.translate(-3,-5);p.beginPath();p.arc(0,0,7.500,0,tau);p.fillStyle='#22332d';p.fill();trait(p,.8);p.beginPath();p.arc(0,0,5.600,0,tau);p.fillStyle='#fffaf0';p.fill();for(const [x,y,c] of [[-1.500,-1.500,'#f08a3c'],[1.900,-.8,'#5fa35b'],[0,2,'#ffcf5e']]){p.beginPath();p.arc(x,y,1.700,0,tau);p.fillStyle=c;p.fill();}},
    hotteok(p){p.translate(-2,-6);p.beginPath();p.ellipse(0,0,10.500,9.500,.2,0,tau);p.fillStyle='#e2a452';p.fill();trait(p,1.100);p.beginPath();p.ellipse(-1,-1.500,6,4.800,.2,0,tau);p.fillStyle='#c98338';p.fill();forme(p,'M-9 1L10.500 -1L8 12H-5Z','#fbf3e2',1);},
    samgak(p){p.translate(-2,-5);forme(p,'M-1 -11Q1 -13 3 -10L11 5Q12 8 9 8H-9Q-12 8 -10.500 5Z','#fffaf0',1.100);forme(p,'M-4 -1H6V8H-4Z','#20352f');},
    cuillere(p){p.beginPath();p.moveTo(3,2);p.lineTo(-9,-3);trait(p,3,'#2b1822');p.beginPath();p.moveTo(3,2);p.lineTo(-9,-3);trait(p,1.700,'#d9dbe6');p.beginPath();p.ellipse(-11.500,-4,4,2.300,.35,0,tau);p.fillStyle='#e6e8f0';p.fill();trait(p,.9);p.beginPath();p.ellipse(-11.500,-4.500,2.700,1.200,.35,0,tau);p.fillStyle='#e8b767';p.fill();},
    bol(p){forme(p,'M-13 -8H15Q14 6 5 7.500H-3Q-12 6 -13 -8Z','#40313d',1.200);forme(p,'M-12.500 -8.500Q1 -12.500 14.500 -8.500Q1 -5.500 -12.500 -8.500Z','#e8b767',.8);},
    cadeau(p){forme(p,'M-12 -10H12V9H-12Z','#f6cadb',1.200);forme(p,'M-13.500 -13H13.500V-6.500H-13.500Z','#fbdde8',1.200);forme(p,'M-2.500 -13H2.500V9H-2.500Z','#8b4fb0');forme(p,'M0 -13Q-11 -21 -9.500 -14Q-6 -12 0 -13Q11 -21 9.500 -14Q6 -12 0 -13Z','#a566cb',.9);}
  };
  // La vapeur d'un plat chaud, qui monte sans se presser.
  function vapeur(p,t,x,y){
    p.save();p.strokeStyle='#fff6ea';p.lineCap='round';p.lineWidth=1.500;
    for(let i=0;i<2;i++){const u=(t*.55+i*.5)%1;p.globalAlpha=.4*sin(PI*u)*p.globalAlpha;p.beginPath();p.moveTo(x+i*5,y-u*14);p.quadraticCurveTo(x+i*5+3*sin(t*2+i),y-5-u*14,x+i*5,y-9-u*14);p.stroke();}
    p.restore();
  }
  let feuille;
  function objet(p,o,x,y){
    if(!o||!objets[o.id]||o.alpha<.01)return;
    p.save();p.globalAlpha*=o.alpha;p.translate(x,y);
    if(['latte','hotteok','bol'].includes(o.id))vapeur(p,o.t||0,-3,-14);
    p.rotate(o.penche||0);
    if(o.reste<1&&typeof document!=='undefined'){
      // La bouchée s'enlève sur une feuille à part, sinon elle percerait aussi la veste.
      feuille??=Object.assign(document.createElement('canvas'),{width:160,height:160});
      const f=feuille.getContext('2d');f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,160,160);f.setTransform(2.500,0,0,2.500,80,80);
      f.save();objets[o.id](f,o);f.restore();morsure(f,o.reste,-10,-9,5.500);
      p.drawImage(feuille,-32,-32,64,64);
    }else objets[o.id](p,o);
    p.restore();
  }
  window.KoreaGestes={gestes,repos,vers,pose,creer,joue,cesse,oublie,avance,objet,objets,epaules,BRAS,POING,DOIGTS};
})();
