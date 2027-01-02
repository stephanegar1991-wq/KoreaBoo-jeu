// Le décor des rues, sur téléphone (v107). Le repeindre en entier à chaque image demande trop à un petit appareil.
// Il est donc rangé sur quelques calques, du plus loin au plus proche. À chaque image, un seul est repeint, celui qui en a le plus besoin ;
// les autres gardent leur dessin et glissent à la vitesse exacte de leur distance. Hana, les passants, le bus et la pluie sont peints à chaque image, par-dessus.
// Sur un ordinateur rien ne change : tout est peint directement, à chaque image.
//   k : la vitesse du calque. 1 : il suit la rue, comme les façades. 0 : il reste immobile à l'écran, comme le ciel.
//   ecart : de combien cette vitesse change entre le milieu du calque et ses bords. Plus il est grand, plus le calque est repeint souvent quand Hana avance.
//   repos : combien de secondes il garde son dessin quand Hana ne bouge pas. C'est le rythme de ce qui y vit : feuilles, lampes, passants au loin.
//   de, a : la bande de hauteur qu'il occupe, quand il ne prend pas tout l'écran.
(() => {
  'use strict';
  const {min,max,abs,ceil,floor,round,sign}=Math,tactile=window.matchMedia?.('(pointer: coarse)');
  // GLISSE : de combien l'œil peut avancer, en unités du décor, avant qu'un calque soit repeint sans attendre son tour. Un calque presque plat va jusqu'à LOIN : son dessin reste juste.
  // TOLERE : l'écart permis, en points de l'écran du téléphone.
  const GLISSE=80,LOIN=260,TOLERE=1,portee=ecart=>min(LOIN,max(GLISSE,8/max(.01,ecart)));
  const calques=new Map();let oui=false,tour=0,attente=[],elus=new Set(),grain=1,force=null,oeil=NaN,elan=0,lenteur=1,leger=0;
  // Relire la taille de la fenêtre à chaque image obligerait le navigateur à recalculer toute la page : elle n'est relue que lorsqu'elle change.
  let large0=1,petit=false;
  const mesure=()=>{large0=max(1,window.innerWidth);petit=!!tactile?.matches&&min(window.innerWidth,window.innerHeight)<=550;};
  mesure();window.addEventListener?.('resize',mesure);tactile?.addEventListener?.('change',mesure);
  const telephone=()=>force??petit;
  // leger : de 0 à 3, ce que le jeu laisse de côté quand l'appareil peine (allege, dans game.js). 1 : ce qui vit au loin bouge moins souvent. 2 : moins de passants. 3 : les feuilles ne bougent plus.
  // PEINTS : combien de petits dessins gardés (un mur, un arbre, un passant arrêté, une salle) sont refaits dans la même image. Chacun coûte presque aussi cher qu'un grand : mieux vaut en refaire peu, chacun à son tour.
  // accorde(presse) : vrai si c'est son tour. presse : il a trop attendu, il passe devant les autres.
  const PEINTS=3;let compte=0,pris=0;
  const accorde=presse=>{if(compte!==tour){compte=tour;pris=0;}if(!presse&&pris>=PEINTS)return false;pris++;return true;};
  // pose(c, toile, …) : un dessin gardé a déjà la taille de l'écran. Le poser sans le réduire évite au téléphone d'en préparer plusieurs tailles.
  function pose(c,...reste){if(!oui){c.drawImage(...reste);return;}const q=c.imageSmoothingQuality;c.imageSmoothingQuality='low';c.drawImage(...reste);c.imageSmoothingQuality=q;}
  // Au début de chaque image (game.js). large : combien de points compte la toile du jeu. eye : le milieu de ce que l'on regarde. rythme : combien de secondes dure une image, en moyenne.
  // lenteur : 1 quand tout va bien, jusqu'à 4. Un appareil qui peine repeint alors moins souvent ce qui vit au loin : sinon, plus il ralentit, plus il aurait de travail.
  function debut(large=0,dehors=true,eye=0,rythme=0){
    lenteur=min(4,max(1,rythme/.022)*(1+.5*leger));
    oui=dehors&&telephone();tour++;grain=max(.5,large/large0);
    // elan : de combien l'œil avance par image. Un saut (un autre lieu, le bus) ne compte pas.
    const d=eye-oeil;oeil=eye;elan=abs(d)<140?d:0;
    attente.sort((a,b)=>b.retard-a.retard);elus=new Set(attente.slice(0,1).map(q=>q.q));attente=[];
    // Un calque que l'on ne regarde plus rend sa mémoire : un téléphone en a peu.
    if(tour%60===0)for(const [nom,q] of calques)if(tour-q.vu>90){q.c.canvas.width=q.c.canvas.height=1;calques.delete(nom);}
  }
  // c : le pinceau de l'écran, déjà placé dans la rue. camera, view : ce que l'on y voit. peint(c, camera, view, depuis, carnet) : dessine ce calque. depuis : combien d'images il a gardé son dessin.
  // carnet : ce que le calque veut retenir jusqu'à son prochain dessin. suit(glisse, carnet) : à chaque image, de combien il a glissé.
  function calque(nom,c,camera,view,{k=1,ecart=.1,repos=.2,de,a,temps=0,cle=''},peint,suit){
    if(!oui){peint(c,camera,view,1);return;}
    const m=c.getTransform(),eye=camera+view/2,W=c.canvas.width,H=c.canvas.height,glisse=portee(ecart),marge=k?ceil((glisse+8)*k*m.a)+1:0,
      y0=de===undefined?0:max(0,floor(m.d*de+m.f)),y1=a===undefined?H:min(H,ceil(m.d*a+m.f));if(y1<=y0)return;
    const w=W+2*marge,h=y1-y0;let q=calques.get(nom);if(!q)calques.set(nom,q={c:document.createElement('canvas').getContext('2d'),neuf:true});
    const neuf=q.neuf||tour-q.vu>2||q.w!==w||q.h!==h||abs(q.a-m.a)>1e-6||abs(q.f-m.f)>.6||q.y0!==y0||q.cle!==cle;q.avant=q.vu;q.vu=tour;
    const avance=eye-q.eye,loin=abs(avance);
    // Un calque est peint pour l'endroit où Hana arrive : tant qu'elle s'en approche, l'écart diminue tout seul.
    const retard=neuf||loin>glisse?99:max(avance*elan<0?0:ecart*loin*m.a/grain/TOLERE,abs(temps-q.temps)/repos/lenteur);
    if(neuf||loin>glisse||elus.has(q)){
      Q.journal?.(nom,neuf?q.neuf?'neuf':q.cle!==cle?'cle':tour-q.avant>2?'revient':'taille':loin>glisse?'loin':'tour');
      const g=q.c,depuis=neuf?1:tour-q.tour,plus=marge/m.a,devant=sign(elan)*min(abs(elan)*min(6,max(2,depuis))/2,glisse*.45);
      if(g.canvas.width!==w||g.canvas.height!==h){g.canvas.width=w;g.canvas.height=h;}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);}
      Object.assign(q,{neuf:false,carnet:[],w,h,a:m.a,e:m.e-devant*m.a,f:m.f,y0,eye:eye+devant,temps,cle,tour});
      g.save();g.imageSmoothingQuality=c.imageSmoothingQuality;g.setTransform(m.a,0,0,m.d,q.e+marge,m.f-y0);
      peint(g,camera+devant-plus,view+2*plus,depuis,q.carnet);g.restore();
    }else if(retard>.5)attente.push({q,retard});
    suit?.((1-k)*(eye-q.eye),q.carnet);
    // Le calque se pose toujours sur un point entier de l'écran : il reste aussi net que s'il venait d'être peint.
    c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingQuality='low';c.drawImage(q.c.canvas,round((1-k)*(eye-q.eye)*m.a+m.e-q.e)-marge,y0+round(m.f-q.f));c.restore();
  }
  // journal : pour outils/pieces/calques-rythme.cjs, qui veut savoir quel calque est repeint et pourquoi.
  const Q=window.KoreaCalques={journal:null,GLISSE,debut,calque,telephone,accorde,pose,get actif(){return oui;},get elan(){return elan;},get lenteur(){return lenteur;},get leger(){return oui?leger:0;},set leger(n){leger=n;},portee,get tour(){return tour;},set force(v){force=v;},calques};
})();
