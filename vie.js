// La façon de bouger de chacun : comment il marche, comment il attend, comment il danse. Aucun dessin ici, seulement des mouvements.
// Le corps articulé des passants s'en sert dans toutes les rues, street-life.js et interieurs.js pour les dessins d'une pièce.
// Tout dépend seulement de l'heure et de la personne : rien à garder en mémoire, et deux images au même instant sont identiques.
// Les distances sont en unités du corps (400 de haut, regard vers la droite) ; celles de debout() en part de la hauteur.
(() => {
  'use strict';
  const {sin,cos,PI,abs,floor,min,max}=Math,tau=2*PI;
  const doux=t=>t<=0?0:t>=1?1:t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
  // Une graine stable, tirée du nom de la personne : elle ne change pas quand on marche à côté d'elle.
  const graines=new Map();
  function graine(nom){
    let g=graines.get(nom);if(g!==undefined)return g;
    let h=2166136261;for(const c of String(nom)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
    h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;g=(h>>>0)/4294967296*97;graines.set(nom,g);return g;
  }
  const tire=(g,n)=>{const v=sin(g*127.1+n*311.7)*43758.5453;return v-floor(v);};
  // Une valeur tenue un moment, puis une autre : valeur(n) est celle du n-ième moment. Le passage est doux, et dépasse un peu avant de se poser.
  function palier(t,g,duree,passage,valeur){
    const q=t/duree+tire(g,3)*50,n=floor(q),u=(q-n)*duree/passage;
    if(u>=1.5)return valeur(n);
    const e=doux(u/1)+.055*sin(PI*min(1,max(0,(u-.62)/.88)))*(u>.62?1:0);
    return mix(valeur(n-1),valeur(n),e);
  }
  // Une respiration : on inspire plus vite qu'on n'expire.
  const souffle=(t,g,vif=1)=>{const a=t*1.62*vif+g*2.3;return sin(a+.42*sin(a));};

  // --- Marcher ---------------------------------------------------------------------------------------------------------------
  // bras : l'élan des bras. epaules : combien elles tournent. rebond : la hauteur du pas. penche : le buste en avant. pas : la longueur du pas. meche : des cheveux longs. pan : une robe ou un manteau.
  const ALLURES={
    lilac:{bras:1.1,epaules:1.25,rebond:1.15,penche:.4,pas:.98,meche:1},
    denim:{bras:1.15,epaules:1.3,rebond:1.2,penche:1.8,pas:1.03},
    olive:{bras:.78,epaules:.7,rebond:.9,penche:3,pas:.97},
    rose:{bras:1,epaules:1.1,rebond:1.25,penche:0,pas:.97,meche:1.25},
    coat:{bras:.8,epaules:.85,rebond:.85,penche:.5,pas:1.02,meche:1.1,pan:1},
    tan:{bras:.72,epaules:.75,rebond:.95,penche:2.4,pas:1},
    sage:{bras:.9,epaules:.9,rebond:1,penche:.2,pas:.94,meche:1,pan:1.15},
    coal:{bras:.68,epaules:.95,rebond:.72,penche:-.6,pas:1.05,pan:.9},
    service:{bras:0,epaules:.3,rebond:.55,penche:0,pas:.93,pan:.6},
    courier:{bras:.9,epaules:.9,rebond:1,penche:2,pas:1.02},
    dogwalker:{bras:.6,epaules:.7,rebond:1,penche:.6,pas:.97},
    couple:{bras:0,epaules:.35,rebond:.8,penche:.4,pas:.9,pan:.7},partner:{bras:0,epaules:.35,rebond:.8,penche:.4,pas:.9}
  };
  const NEUTRE={bras:1,epaules:1,rebond:1,penche:0,pas:1,meche:0,pan:0};
  const allures=new Map();
  // Deux personnes dans la même veste ne marchent pas pareil : chacune s'écarte un peu de ce modèle, toujours de la même façon.
  function allure(cle,nom=''){
    const id=cle+'/'+nom;let a=allures.get(id);if(a)return a;
    a={...NEUTRE,...ALLURES[cle]};const g=a.g=graine(id);
    if(nom){const v=(n,e)=>1+e*(2*tire(g,n)-1);a.bras*=v(11,.22);a.epaules*=v(12,.25);a.rebond*=v(13,.2);a.pas*=v(14,.045);a.penche+=1.3*(2*tire(g,15)-1);}
    allures.set(id,a);return a;
  }
  // phase : où en est le pas, le talon de devant touche le sol à 0. force : 0 à l'arrêt, 1 au plein pas.
  // Les épaules tournent à l'opposé du bassin, la tête reste presque immobile, les cheveux et le tissu suivent en retard.
  function marche(phase,force=1,a=NEUTRE){
    const elan=cos(phase-.18),pas=sin(2*phase-.4);
    return {
      rebond:a.rebond,bras:a.bras,
      bassin:1.7*cos(phase)*force,
      hanche:(.8*pas+.3*cos(phase))*force,
      epaule:a.penche*force-(2.1*elan*a.epaules+.5*pas)*force,
      tete:a.penche*1.25*force-(.6*elan*a.epaules-.7*sin(2*phase+.9))*force,
      nuque:-.28*(2+2*cos(2*phase-.42))*force*a.rebond,
      souffle:0,
      meche:a.meche*force*(.85*sin(2*phase-1.9)+.45*sin(phase-.9)),
      pan:a.pan*force*5*sin(2*phase-1.1)
    };
  }

  // --- Attendre --------------------------------------------------------------------------------------------------------------
  // Ce que chacun fait de ses mains de temps en temps. telephone : il le tient déjà, et le regarde souvent.
  const MAINS={tan:'telephone',lilac:'sac',rose:'sac',sage:'sac',denim:'poche',olive:'bretelle',coal:'poche',coat:'sac'};
  // Debout, le poids passe d'une jambe à l'autre : la hanche glisse, le genou libre se détend, les épaules compensent. Le regard se pose ailleurs, puis revient.
  function attente(t,g=0,cle=''){
    const poids=palier(t,g,7.5+4*tire(g,1),1.15,n=>(n&1?1:-1)*(.55+.45*tire(g,n+40)));
    const suite=palier(t-.22,g,7.5+4*tire(g,1),1.35,n=>(n&1?1:-1)*(.55+.45*tire(g,n+40)));
    const regard=palier(t,g+5,3.6+2.6*tire(g,2),.55,n=>{const r=tire(g+5,n);return r<.34?0:r<.62?1:r<.8?-.7:.35;});
    const s=souffle(t,g),geste=MAINS[cle],cycle=geste==='telephone'?15:23;
    // Un geste de la main proche : il monte, reste un instant, redescend.
    const main=geste?palier(t,g+9,cycle/3,.8,n=>((n%3+3)%3===0?1:0)*(tire(g+9,floor(n/3))<(geste==='telephone'?.85:.6)?1:0)):0;
    const [lever,coude]=geste==='telephone'?[.34,1.5]:geste==='bretelle'?[.1,2.42]:geste==='sac'?[.02,2.5]:[-.1,.5];
    const vers=geste==='telephone'?main:0;
    return {
      rebond:1,bras:1,bassin:0,
      hanche:2.3*poids,bas:.5*abs(poids),
      epaule:-1.5*suite+.5*s,
      tete:-.7*suite+3.1*mix(regard,1.1,vers)+.35*sin(t*.57+g),
      nuque:2.3*max(0,mix(regard,1.25,vers))-.9*max(0,-regard),
      souffle:s,
      libre:{pres:max(0,-poids),loin:max(0,poids)},
      pres:{lever:.018*s+.03*suite+lever*main,coude:.03*s+coude*main},
      loin:{lever:.016*s-.03*suite,coude:.03*s},
      meche:.22*sin(t*1.1+g)+.3*(poids-suite),pan:1.1*(poids-suite)+.5*sin(t*.9+g)
    };
  }

  // --- Danser ----------------------------------------------------------------------------------------------------------------
  // temps : un battement de la musique vaut 1. Quatre figures de huit temps, l'une après l'autre ; g décale deux danseurs.
  // jambes : où sont les pieds (phase) et de combien ils s'écartent (force), pour la marche articulée.
  const accent=t=>{const u=t-floor(t);return u<.3?doux(u/.3):1-doux((u-.3)/.7);};
  function danse(temps,g=0){
    const figure=floor(temps/8+4+g)%4,u=temps-floor(temps/8)*8,entre=min(doux(u/.6),doux((8-u)/.6)),b=temps*PI,tape=accent(temps),contre=cos(b);
    const base={haut:true,rebond:1,bras:.4,bassin:0,hanche:3.4*sin(b),epaule:-2.6*sin(b-.5),tete:2.2*sin(b-1),nuque:2.4*tape,souffle:0,bas:7.5*tape,meche:1.1*sin(b-1.2),pan:5*sin(b-.8),libre:{pres:.35*max(0,contre),loin:.35*max(0,-contre)}};
    let plus;
    if(figure===0)plus={phase:b,force:.5,pres:{lever:.5+.3*contre,coude:1.2},loin:{lever:.5-.3*contre,coude:1.2}}; // des pas marqués, les poings à hauteur de taille
    else if(figure===1){const o=PI*temps*.5;plus={phase:b*.5,force:.22,hanche:7*sin(o-1.5),epaule:6*sin(o-.5),tete:7*sin(o),pres:{lever:.55+.35*sin(o-.9),coude:.5+.4*sin(o-1.3)},loin:{lever:.55+.35*sin(o-1.5),coude:.5+.4*sin(o-1.9)}};} // une onde, de la tête aux genoux
    else if(figure===2)plus={phase:b,force:.34,pres:{lever:1.5+.5*tape*(contre>0?1:0),coude:1.35-.9*tape*(contre>0?1:0)},loin:{lever:1.5+.5*tape*(contre>0?0:1),coude:1.35-.9*tape*(contre>0?0:1)}}; // un bras tendu devant, puis l'autre
    else plus={phase:b*.5,force:.3,hanche:5*sin(b*.5),epaule:-5*sin(b*.5),pres:{lever:2.75+.18*sin(b),coude:.4+.25*tape},loin:{lever:2.35-.18*sin(b),coude:.5+.25*tape}}; // les deux bras en l'air
    const m=(x,y)=>({lever:mix(.45,x.lever,y),coude:mix(.9,x.coude,y)});
    return {...base,...plus,pres:m(plus.pres,entre),loin:m(plus.loin,entre)};
  }
  // Le public d'un concert : on balance, on tape dans ses mains, on lève un bras. temps : en battements. entrain : de 0 à 1.
  function public_(temps,g=0,entrain=1){
    const envie=tire(g,floor(temps/16+tire(g,6)*9)),u=(temps/16+tire(g,6)*9)%1*16,entre=min(doux(u/1.2),doux((16-u)/1.2))*entrain,b=temps*PI,tape=accent(temps);
    const r={haut:true,rebond:1,bras:.3,bassin:0,hanche:2.5*sin(b*.5),epaule:-1.7*sin(b*.5-.6),tete:2*sin(b*.5-1)+1.4*tape,nuque:2*tape,souffle:0,bas:4*tape,meche:.8*sin(b*.5-1.4),pan:3*sin(b*.5-1),libre:{pres:.5*max(0,sin(b*.5)),loin:.5*max(0,-sin(b*.5))}};
    if(envie<.34){const c=.5+.5*cos(2*b);r.pres={lever:(.62+.1*c)*entre,coude:(1.62+.16*c)*entre};r.loin={lever:(.72-.12*c)*entre,coude:(1.5-.16*c)*entre};} // il applaudit en mesure
    else if(envie<.52)r.pres={lever:(2.92+.14*sin(b))*entre,coude:(.18+.2*tape)*entre}; // un bras levé
    else if(envie<.62){r.pres={lever:(2.95+.13*sin(b))*entre,coude:.22*entre};r.loin={lever:(2.5-.13*sin(b))*entre,coude:.3*entre};}
    else r.pres={lever:.03*sin(b*.5),coude:.18+.06*tape};
    return r;
  }

  // --- Un dessin d'une pièce ---------------------------------------------------------------------------------------------------
  // Pour KoreaStreetLife.souple : quelqu'un qui attend, debout ou assis, sans jambes articulées.
  function debout(t,g=0,{assis=false,vif=1}={}){
    const v=attente(t*vif,g),k=1/400;
    return {souffle:v.souffle,tete:(assis?1.5:1.15)*v.tete*k*.75,...(assis?{epaule:.9*v.epaule*k,penche:.012*max(0,v.nuque)}:{hanche:v.hanche*k*.8,epaule:v.epaule*k,plie:.06*abs(v.hanche)/2.3})};
  }
  // Les paupières : 0 ouvertes, 1 à moitié, 2 fermées. Toutes les deux à six secondes, parfois deux fois de suite, jamais en même temps que le voisin.
  function paupiere(t,g=0){
    const q=t/3.7+tire(g,11)*50,n=floor(q),u=(q-n)*3.7,debut=.25+tire(g,n*1.7+5)*2.7,bat=e=>e<0||e>=.19?0:e<.045||e>=.125?1:2;
    if(tire(g,n*2.3+9)<.12)return 0;
    return bat(u-debut)||(tire(g,n*3.1+2)<.17?bat(u-debut-.3):0);
  }
  // D'une façon de bouger à une autre, sans à-coup.
  function mele(a,b,t){
    if(t<=0)return a;if(t>=1)return b;
    const r={};for(const c of new Set([...Object.keys(a),...Object.keys(b)])){
      const x=a[c],y=b[c];
      r[c]=typeof x==='object'||typeof y==='object'?mele(x||{},y||{},t):mix(x||0,y||0,t);
    }
    return r;
  }
  window.KoreaVie={accent,graine,allure,marche,attente,danse,public:public_,debout,paupiere,mele,souffle,palier,ALLURES};
})();
