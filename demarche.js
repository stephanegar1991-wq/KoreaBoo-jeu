// La démarche : comment un personnage part, s'arrête et se retourne, et où chaque pied reste posé.
// Règle unique : un pied posé ne bouge plus sur le sol tant qu'il n'est pas relevé.
// Hana et les passants partagent ce module. Distances locales : 400 pour la hauteur du corps,
// positives devant lui, comme dans hana.js et walkers.js.
(() => {
  'use strict';
  const {ankle,stride,gaits:[MARCHE,COURSE]}=window.HanaMoon,tau=Math.PI*2,SOL=383;
  const repos={pres:12,loin:-11},noms=['pres','loin'];
  const borne=(v,a,b)=>Math.min(b,Math.max(a,v));
  const doux=t=>{t=borne(t,0,1);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const cycle=v=>(v%1+1)%1;
  // a : endroit du sol où le pied est posé. ex, ey, er : ce qui le sépare encore du cycle de marche.
  const pied=x=>({x,y:SOL,r:0,a:null,ex:0,ey:0,er:0,vol:null});
  const creer=()=>({mode:'neuf',dir:1,phase:0,arret:0,ampleur:1,pres:pied(repos.pres),loin:pied(repos.loin)});
  // Hauteur de la cheville quand la semelle, inclinée de r, touche juste le sol par le talon ou la pointe.
  const pose=r=>SOL+16*(1-Math.cos(r))+(r<0?14:-36)*Math.sin(r);
  // Une foulée plus lente est aussi plus courte : la cadence reste celle d'un vrai marcheur.
  const ampleur=rapport=>borne(Math.sqrt(Math.max(0,rapport)),.62,1.08);
  const vitesseMarche=hauteur=>hauteur*stride(0)*118/120;

  // --- Vitesse ---------------------------------------------------------------
  // v et cible en pixels par seconde, mesurés au sol. L'accélération et le freinage prennent
  // le temps d'un pas ; sans touche, Hana termine son pas au lieu de se figer.
  function pilote(etat,v,cible,{marche,course,k,dt,pivote=false}){
    const vitesse=Math.hypot(v.x,v.y),visee=Math.hypot(cible.x,cible.y);
    if(visee){
      etat.arret=0;
      const dx=cible.x-v.x,dy=cible.y-v.y,ecart=Math.hypot(dx,dy);if(ecart<.01)return cible;
      const contre=v.x*cible.x+v.y*cible.y<0,lance=vitesse>marche*.98;
      let a=contre?(lance?course/.3:marche/.13):visee>vitesse?(lance?(course-marche)/.4:marche/.23):(course-marche)/.32;
      if(!contre&&visee<=marche*1.01&&!lance)a=marche/.23;
      if(pivote&&!contre)a*=.5;
      const pas=Math.min(1,a*dt/ecart);
      return {x:v.x+dx*pas,y:v.y+dy*pas};
    }
    if(vitesse<marche*.02){etat.arret=0;return {x:0,y:0};}
    let a;
    if(vitesse>marche*1.03)a=(course-marche)/.24;
    else{
      if(!etat.arret){
        const d=distanceArret(etat)*k;
        etat.arret=borne(vitesse*vitesse/(2*Math.max(.01,d)),vitesse/.45,vitesse/.13);
      }
      a=etat.arret;
    }
    const reste=Math.max(0,vitesse-a*dt)/vitesse;
    return {x:v.x*reste,y:v.y*reste};
  }
  // Chemin qui reste pour que le corps finisse au-dessus du pied d'appui.
  function distanceArret({phase}){
    const c=cycle(phase/tau)%.5,devant=MARCHE.x-400*stride(0)*c;
    return c<.4?Math.max(26,devant-6):400*stride(0)*(.5-c)+70;
  }

  // --- Pieds -----------------------------------------------------------------
  const finAppui=pace=>mix(MARCHE.duty,COURSE.duty,doux(pace*3));
  const contact=(c,pace,m)=>m*mix(MARCHE.x-400*stride(0)*c,COURSE.x-400*stride(1)*c,pace);
  const cycleDe=(etat,nom)=>cycle(etat.phase/tau+(nom==='pres'?0:.5));
  function vise(etat,nom,pace){
    const [x,y,r]=ankle(etat.phase+(nom==='pres'?0:Math.PI),pace),m=etat.ampleur;
    return [x*m,SOL+(y-SOL)*m,r*m];
  }
  // Reprend la marche depuis la position réelle des pieds : celui de devant porte, l'autre part.
  function depart(etat,pace){
    const libres=noms.filter(n=>etat[n].y>SOL-3),choix=(libres.length?libres:noms).sort((a,b)=>etat[b].x-etat[a].x)[0];
    const c=borne((MARCHE.x-etat[choix].x/etat.ampleur)/(400*stride(0)),.02,.46);
    let phase=tau*(choix==='pres'?c:c-.5);
    phase+=tau*Math.ceil(Math.max(0,etat.phase-phase)/tau);
    etat.phase=phase;etat.mode='marche';
    for(const nom of noms){
      const f=etat[nom],[x,y,r]=vise(etat,nom,pace);
      f.ex=f.x-x;f.ey=f.y-y;f.er=f.r-r;f.vol=null;f.a=null;
    }
  }
  function avance(etat,{dt,x,dir,k,distance,vitesse,marche,pace,air=0,tourne=false,ampleur:m=1}){
    if(dt<=0)return etat;
    const bouge=vitesse>marche*.03;
    // Déplacé d'un coup, par une porte ou une scène : on repart d'une pose neuve.
    if(etat.x!==undefined&&Math.abs(x-etat.x)>distance+40*k)etat.mode='neuf';
    etat.x=x;
    if(etat.mode==='neuf'){
      etat.dir=dir;etat.ampleur=m;etat.mode=bouge?'marche':'repos';
      for(const nom of noms){
        const [fx,fy,fr]=bouge?vise(etat,nom,pace):[repos[nom],SOL,0];
        Object.assign(etat[nom],pied(fx),{y:fy,r:fr});
      }
    }
    etat.ampleur+=(m-etat.ampleur)*(1-Math.exp(-dt*5));
    const longueur=400*stride(pace)*etat.ampleur;
    // De face ou de dos, un autre dessin prend le relais : les pieds repartiront du repos.
    if(tourne||air>.02){
      etat.phase+=tau*distance/(k*longueur);etat.dir=dir;
      const suit=1-Math.exp(-dt/.045);
      for(const nom of noms){
        const f=etat[nom],[fx,fy,fr]=bouge&&!tourne?vise(etat,nom,pace):[repos[nom],SOL,0],part=tourne?1:suit;
        Object.assign(f,{x:mix(f.x,fx,part),y:mix(f.y,fy,part),r:mix(f.r,fr,part),a:null,ex:0,ey:0,er:0,vol:null});
      }
      etat.mode='libre';return etat;
    }
    if(etat.mode==='libre'){etat.dir=dir;if(bouge)depart(etat,pace);else etat.mode='repos';}
    if(dir!==etat.dir){
      // Le corps se retourne, pas les pieds : la jambe du fond passe devant et inversement.
      [etat.pres,etat.loin]=[etat.loin,etat.pres];etat.dir=dir;
      for(const nom of noms){const f=etat[nom];f.x=-f.x;f.r*=.3;f.vol=null;}
      if(etat.mode==='marche')depart(etat,pace);
    }
    const ralentit=etat.arret>0&&vitesse<marche*.42;
    if(etat.mode==='repos'&&vitesse>marche*.02&&!etat.arret)depart(etat,pace);
    else if(etat.mode==='marche'&&(ralentit||vitesse<marche*.02))etat.mode='repos';
    const monde=l=>x+dir*k*l,local=a=>(a-x)*dir/k;
    if(etat.mode==='marche'){
      const avant=noms.map(nom=>cycleDe(etat,nom));
      // La cadence se cale sur le pied d'appui : sans cela, un changement d'allure laisserait une jambe trop loin.
      let pas=distance/(k*longueur);
      const porteur=noms.filter(n=>etat[n].a!==null).sort((a,b)=>cycleDe(etat,a)-cycleDe(etat,b))[0];
      if(porteur){
        const ecart=(local(etat[porteur].a)-contact(cycleDe(etat,porteur)+pas,pace,etat.ampleur))/longueur;
        pas=Math.max(0,pas-borne(ecart,-.2,.2)*(1-Math.exp(-dt/.14))*Math.min(1,vitesse/marche));
      }
      etat.phase+=tau*pas;
      noms.forEach((nom,i)=>{
        const f=etat[nom],c=cycleDe(etat,nom),fin=finAppui(pace),[tx,ty,tr]=vise(etat,nom,pace);
        if(c<=fin){
          const appui=contact(c,pace,etat.ampleur);
          if(f.a===null||avant[i]>c)f.a=monde(appui+f.ex);
          f.ex=local(f.a)-appui;
          const calme=Math.exp(-dt/.045);f.ey*=calme;f.er*=calme;
        }else{
          f.a=null;
          const depuis=Math.max(avant[i],fin),reste=Math.max(0,(1-c)/Math.max(.0001,1-depuis));
          f.ex*=reste**1.6;f.ey*=reste**3.6;f.er*=reste**2.6;
        }
        f.x=tx+f.ex;f.r=tr+f.er;f.y=Math.min(pose(f.r),ty+f.ey);f.vol=null;
      });
      return etat;
    }
    // À l'arrêt : un pied après l'autre revient sous le corps, par un vrai petit pas.
    const frein=etat.arret>0?vitesse*vitesse/(2*etat.arret):0;
    for(const nom of noms){
      const f=etat[nom];
      if(f.vol){
        const w=f.vol;w.t=Math.min(1,w.t+dt/w.duree);
        const u=doux(w.t),haut=Math.sin(Math.PI*w.t);
        f.x=local(mix(w.de,w.vers,u));f.r=mix(w.r,0,doux(w.t*1.3))+w.talon*haut*(1-w.t);f.y=pose(f.r)-w.garde*(1-u)-w.arche*haut;
        if(w.t>=1){f.vol=null;f.a=w.vers;f.y=SOL;f.r=0;}
        continue;
      }
      if(pose(f.r)-f.y>3){leve(f,nom);continue;}
      if(f.a===null)f.a=monde(f.x);
      f.x=local(f.a);const calme=Math.exp(-dt/.05);f.r*=calme;f.y=mix(pose(f.r),f.y,calme);
    }
    if(!etat.pres.vol&&!etat.loin.vol){
      const loin=nom=>Math.abs(etat[nom].x-repos[nom]-frein/k),nom=loin('loin')>=loin('pres')?'loin':'pres';
      if(loin(nom)>9)leve(etat[nom],nom);
    }
    function leve(f,nom){
      const de=monde(f.x),vers=monde(repos[nom])+dir*frein,d=Math.abs(vers-de)/k,recule=(vers-de)*dir<0;
      f.a=null;f.vol={t:0,de,vers,garde:Math.max(0,pose(f.r)-f.y),r:f.r,duree:.19+Math.min(.16,d*.0017),arche:5+Math.min(13,d*.15),talon:recule?-.12:Math.min(.5,.1+d*.006)};
    }
    return etat;
  }
  // part : ce qu'on voit du pas de profil, moins large quand Hana monte ou descend dans une pièce.
  const vu=({x,y,r},part)=>part===1?[x,y,r]:[x*part,Math.min(pose(r*part),SOL+(y-SOL)*part),r*part];
  const pieds=(etat,part=1)=>({near:vu(etat.pres,part),far:vu(etat.loin,part)});
  const posee=etat=>etat.mode!=='marche'&&noms.every(n=>!etat[n].vol&&Math.abs(etat[n].x-repos[n])<9.5);

  // --- Passants --------------------------------------------------------------
  // Trajet avec une halte : on ralentit avant, on repart après, sans à-coup.
  // Renvoie la distance parcourue au bout de t secondes.
  function escale(t,vitesse,arret,pause,rampe=.9){
    const arrive=arret/vitesse+rampe/2,avant=arrive-t,apres=t-arrive-pause;
    if(avant>=rampe)return vitesse*t;
    if(avant>0)return arret-vitesse*avant*avant/(2*rampe);
    if(apres<=0)return arret;
    return arret+vitesse*(apres<rampe?apres*apres/(2*rampe):apres-rampe/2);
  }
  // Suit un passant d'une image à l'autre à partir de sa seule position, et se souvient de ses pieds.
  // sol : position mesurée dans le repère du trottoir. sens : direction voulue, 1 ou -1.
  const TOUR=.28;
  function suit(carnet,id,{t,sol,hauteur,sens,bouge=true,facteur=1}){
    let m=carnet.get(id);
    const ecoule=m?t-m.t:-1,k=hauteur/400,marche=vitesseMarche(hauteur);
    if(m&&ecoule===0)return m;
    if(!m||ecoule<0||ecoule>.5||Math.abs(sol-m.sol)>marche*3*ecoule+4){
      m={etat:creer(),sol,sens,tour:0,vitesse:bouge?marche*.72:0,poids:bouge?.85:0,dir:sens};
      let graine=0;for(const c of String(id))graine=(graine*31+c.charCodeAt(0))%997;
      m.etat.phase=tau*cycle(sol/(hauteur*.7)+graine/97);
      m.etat.ampleur=facteur*ampleur(.72);
      avance(m.etat,{dt:1e-4,x:sol,dir:sens,k,distance:0,vitesse:m.vitesse,marche,pace:0,ampleur:m.etat.ampleur});
      carnet.set(id,m);
    }else{
      const n=Math.min(24,Math.ceil(ecoule*60)),dt=ecoule/n,de=m.sol,pas=Math.abs(sol-de)/n;
      if(sens!==m.sens){m.sens=sens;m.tour=TOUR-m.tour;}
      for(let i=1;i<=n;i++){
        const v=pas/dt;
        m.vitesse+=(v-m.vitesse)*(1-Math.exp(-dt*10));m.tour=Math.max(0,m.tour-dt);
        const face=m.tour>TOUR/2?-m.sens:m.sens,a=facteur*ampleur(m.vitesse/marche);
        avance(m.etat,{dt,x:de+(sol-de)*i/n,dir:face,k,distance:pas,vitesse:v,marche,pace:0,ampleur:a});
        const vise=v>marche*.03?Math.min(1,a):0;
        m.poids+=(vise-m.poids)*(1-Math.exp(-dt*9));
      }
      const u=1-m.tour/TOUR;
      m.dir=(u<.5?-m.sens:m.sens)*(1-.4*Math.sin(Math.PI*u));
    }
    m.t=t;m.sol=sol;m.phase=m.etat.phase;m.pieds=pieds(m.etat);return m;
  }

  window.KoreaDemarche={creer,escale,suit,pilote,avance,pieds,posee,distanceArret,ampleur,vitesseMarche,repos,SOL};
})();
