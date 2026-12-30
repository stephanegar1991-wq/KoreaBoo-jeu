// La démarche : comment un personnage part, s'arrête et se retourne, et où chaque pied reste posé.
// Règle unique : un pied posé ne bouge plus sur le sol tant qu'il n'est pas relevé.
// Hana et les passants partagent ce module. Distances locales : 400 pour la hauteur du corps,
// positives devant lui, comme dans hana.js et walkers.js.
(() => {
  'use strict';
  const {ankle,stride,souplesse,appui,gaits:[MARCHE,COURSE]}=window.HanaMoon,tau=Math.PI*2,SOL=383;
  const repos={pres:12,loin:-11},noms=['pres','loin'];
  const borne=(v,a,b)=>Math.min(b,Math.max(a,v));
  const doux=t=>{t=borne(t,0,1);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const cycle=v=>(v%1+1)%1;
  const autre=nom=>nom==='pres'?'loin':'pres';
  // a : endroit du sol où le pied est posé. ex, ey, er : ce qui le sépare encore du cycle de marche.
  // flou : le bas du pantalon, large, traîne derrière la jambe qui avance et la dépasse quand elle se pose.
  // p : de combien la chaussure plie aux orteils. Ils restent à plat quand le talon se lève, puis quittent le sol en dernier.
  const pied=x=>({x,y:SOL,r:0,p:0,a:null,ex:0,ey:0,er:0,vol:null,flou:0,elan:0,vu:null});
  // souple : seule Hana a une chaussure qui plie. Le dessin des passants est d'une seule pièce.
  const creer=(souple=false)=>({souple,mode:'neuf',dir:1,phase:0,arret:0,ampleur:1,pres:pied(repos.pres),loin:pied(repos.loin)});
  // Hauteur de la cheville quand la semelle, inclinée de r, touche juste le sol par le talon ou la pointe.
  const pose=(r,p=0)=>SOL+appui(r,p)[1];
  // Une foulée plus lente est aussi plus courte : la cadence reste celle d'un vrai marcheur.
  const ampleur=rapport=>borne(Math.sqrt(Math.max(0,rapport)),.62,1.08);
  const vitesseMarche=hauteur=>hauteur*stride(0)*118/120;

  // --- Vitesse ---------------------------------------------------------------
  // v et cible en pixels par seconde, mesurés au sol. L'accélération et le freinage prennent
  // le temps d'un pas ; sans touche, Hana termine son pas au lieu de se figer.
  function pilote(etat,v,cible,{marche,course,k,dt}){
    const vitesse=Math.hypot(v.x,v.y),visee=Math.hypot(cible.x,cible.y);
    if(visee){
      etat.arret=0;
      const dx=cible.x-v.x,dy=cible.y-v.y,ecart=Math.hypot(dx,dy);if(ecart<.01)return cible;
      const contre=v.x*cible.x+v.y*cible.y<0,lance=vitesse>marche*.98;
      // Faire demi-tour en courant : freiner sur un pied, puis repartir en poussant dessus.
      if(contre&&(etat.mode==='marche'&&!etat.frein||etat.mode==='frein'&&!etat.frein.virage)&&vitesse>marche*SEUIL&&Math.abs(v.x)>vitesse*.7&&v.x*cible.x<0)freinage(etat,vitesse,k,true);
      if(etat.frein&&!etat.frein.fini){
        if(contre&&etat.frein.virage){
          const reste=vitesse-etat.frein.a*k*dt;
          if(reste>marche*.02)return {x:v.x*reste/vitesse,y:v.y*reste/vitesse};
          etat.frein.fini=true;return {x:0,y:0};
        }
        // Elle change d'avis en plein freinage : la course reprend d'où en sont ses pieds.
        etat.frein=null;if(etat.mode==='frein')reprend(etat);
      }
      // Une course se lance en poussant : l'accélération monte avec la première poussée, puis s'éteint.
      if(!contre&&visee>marche*1.05&&visee>vitesse){
        const part=vitesse/course,force=course*(1.3+.75*Math.min(1,part/.35))*(1-.55*part*part),pas=Math.min(1,force*dt/ecart);
        return {x:v.x+dx*pas,y:v.y+dy*pas};
      }
      // Pour changer de côté en marchant, elle s'arrête en une fraction de pas : la touche répond tout de suite.
      let a=contre?(lance?course/.3:marche/.07):visee>vitesse?(lance?(course-marche)/.4:marche/.23):(course-marche)/.32;
      if(!contre&&visee<=marche*1.01&&!lance)a=marche/.23;
      const pas=Math.min(1,a*dt/ecart);
      return {x:v.x+dx*pas,y:v.y+dy*pas};
    }
    if(vitesse<marche*.02){etat.arret=0;if(etat.frein?.virage)etat.frein.fini=true;else etat.frein=null;return {x:0,y:0};}
    if(!etat.frein&&vitesse>marche*SEUIL&&etat.mode==='marche')freinage(etat,vitesse,k,false);
    let a;
    if(etat.frein)a=etat.frein.a*k;
    else if(vitesse>marche*1.03)a=(course-marche)/.24;
    else{
      if(!etat.arret){
        const d=distanceArret(etat)*k;
        etat.arret=borne(vitesse*vitesse/(2*Math.max(.01,d)),vitesse/.6,vitesse/.13);
      }
      a=etat.arret;
    }
    const reste=Math.max(0,vitesse-a*dt)/vitesse;
    return {x:v.x*reste,y:v.y*reste};
  }
  // Arrêter une course : le pied qui arrive se pose loin devant, le corps s'assied derrière lui, puis
  // passe au-dessus du dernier appui pendant que l'autre pied le rejoint. Tout est prévu dès qu'on
  // freine : où et quand chaque pied se pose, et la décélération qui amène le corps au bon endroit.
  const SEUIL=1.25,PENTE=.3;
  function freinage(etat,v,k,virage){
    const pres=cycleDe(etat,'pres'),loin=cycleDe(etat,'loin'),nom=pres>loin?'pres':'loin',c=Math.max(pres,loin);
    const u=v/k,taille=borne(u/740,.6,1.05),vif=Math.max(.02,(1-c)*400*stride(etat.pace)*etat.ampleur/(u*1.2));
    const deux=vif<(virage?.1:.17),t=deux||virage?vif:vif*1.15,fin=deux?t+.25:t,dernier=deux?autre(nom):nom;
    const l=u*fin+(virage?26:62)*taille,a=(l-Math.sqrt(l*l-(u*fin)**2))/(fin*fin),d=u*u/(2*a);
    const corps=s=>u*s-a*s*s/2,sol=x=>etat.x+etat.dir*k*x,bout=d+(virage?44*taille:repos[dernier]);
    // Un pied qui touche déjà le sol y reste ; un pied encore en l'air a le temps d'aller plus loin.
    const f=etat[nom],ici=f.x-roule(f.r,f.p)-corps(t);
    const appuis=[{nom,de:0,a:t,c,l:deux?mix(ici,70*taille,borne(t/.1,0,1)):bout-corps(t)}];
    if(deux)appuis.push({nom:dernier,de:t,a:fin,c:.5,l:bout-corps(fin)});
    for(const e of appuis)e.sol=sol(corps(e.a)+e.l);
    etat.frein={t:0,a,virage,appuis,i:0,pose:fin,fin:u/a,force:borne((u-300)/380,.3,1)};
    if(etat.mode==='frein')reprend(etat);
    etat.arret=a*k;etat.mode='frein';vole(etat,appuis[0]);
  }
  // Ce qui sépare le pied de sa trajectoire habituelle au moment où il part se poser.
  function vole(etat,e){
    const f=etat[e.nom],[x,y,r]=viseA(etat,e.c,etat.pace);
    e.ex=f.x-x;e.ey=f.y-y;e.er=f.r-r;f.a=null;f.vol=null;
  }
  // Chemin qui reste pour que le corps finisse au-dessus du pied d'appui.
  // Si l'autre pied est déjà passé devant, il se pose où il allait et le corps vient au-dessus : il ne recule jamais.
  function enRoute(etat){return etat.mode==='marche'?noms.find(n=>etat[n].a===null&&etat[n].x>-20):undefined;}
  function cheminArret(etat){
    const c=cycle(etat.phase/tau)%.5,devant=MARCHE.x-400*stride(0)*c,nom=enRoute(etat);
    return Math.max(26,devant-6,nom?etat[nom].x+8-repos[nom]:0);
  }
  function distanceArret(etat){etat.depose=enRoute(etat)||null;return cheminArret(etat);}

  // Marcher jusqu'à un point précis, du même pas du début à la fin : dès le départ, ses pas sont un peu plus longs ou plus courts
  // pour que le dernier pied se pose au bon endroit, puis elle s'arrête comme quand on lâche la touche.
  // reste : le chemin qui reste, en pixels. Renvoie sa vitesse et la taille de ses pas ; v vaut 0 quand elle est arrivée.
  function approche(etat,{v,reste,marche,k,dt}){
    // Une fois arrêtée, elle est arrivée : elle ne refait jamais un petit pas pour finir.
    const suite=etat.vise!==undefined&&Math.abs(etat.vise-reste)<12*k,ici=etat.mesure||1;
    if(!v&&(reste<20*k||suite&&reste<80*k)){etat.vise=undefined;etat.mesure=1;return {v:0,mesure:1};}
    etat.vise=reste;
    const freine=()=>({v:pilote(etat,{x:v,y:0},{x:0,y:0},{marche,course:marche*2,k,dt}).x,mesure:ici});
    if(etat.arret&&v)return freine();
    const plein=200*stride(0)*k,appui=MARCHE.x*k,c=cycle(etat.phase/tau)%.5,but=reste+6*k;
    // S'arrêter sur le pied déjà posé, ou faire encore n pas : le choix qui tombe le plus juste, avec les pas les plus naturels.
    const court=(1-2*c)*plein+appui,n=Math.max(0,Math.floor((but-court)/plein));let mesure=1,rate=Infinity;
    for(const pas of [n,n+1]){
      const long=court+pas*plein,m=borne(but/long,.78,1.16),e=Math.abs(but-m*long)+Math.abs(m-1)*20*k;
      if(e<rate){rate=e;mesure=m;}
    }
    // Le pied en l'air peut se poser dès maintenant et l'amener juste au but : c'est là qu'elle freine.
    if(v>marche*.35&&reste<=cheminArret(etat)*k){const a=freine();if(etat.arret)etat.arret=borne(v*v/(2*Math.max(k,reste)),v/.68,v/.13);return a;}
    etat.mesure=ici+(mesure-ici)*(1-Math.exp(-dt*18));
    return {v:v>marche?Math.max(marche,v-(marche*1.2)*dt/.3):Math.min(marche,v+marche/.23*dt),mesure:etat.mesure};
  }

  // --- Pieds -----------------------------------------------------------------
  const finAppui=pace=>mix(MARCHE.duty,COURSE.duty,doux(pace*3));
  const contact=(c,pace,m)=>m*mix(MARCHE.x-400*stride(0)*c,COURSE.x-400*stride(1)*c,pace);
  const cycleDe=(etat,nom)=>cycle(etat.phase/tau+(nom==='pres'?0:.5));
  function viseA(etat,c,pace){
    const [x,y,r]=ankle(tau*c,pace),m=etat.ampleur;
    return [x*m,SOL+(y-SOL)*m,r*m];
  }
  const vise=(etat,nom,pace)=>viseA(etat,cycleDe(etat,nom),pace);
  // Une semelle inclinée roule sur le talon ou sur la pointe, qui eux ne bougent pas.
  const roule=(r,p=0)=>appui(r,p)[0];
  // Au sol, les orteils plient avec le talon qui se lève. En l'air, la chaussure se redresse vite.
  const plie=(etat,f,dt,sol)=>{f.p=etat.souple?mix(sol?souplesse(f.r):0,f.p,Math.exp(-dt/(sol?.02:.055))):0;};
  // Le cycle continue où il en est, et chaque pied le rejoint depuis l'endroit où il se trouve.
  function reprend(etat){
    etat.mode='marche';
    for(const nom of noms){
      const f=etat[nom],[x,y,r]=vise(etat,nom,etat.pace);
      f.ex=f.x-x;f.ey=f.y-y;f.er=f.r-r;f.vol=null;f.a=null;
    }
  }
  // Reprend la marche depuis la position réelle des pieds : celui de devant porte, l'autre part.
  function depart(etat,pace){
    const libres=noms.filter(n=>etat[n].y>SOL-3),choix=[...(libres.length?libres:noms)].sort((a,b)=>etat[b].x-etat[a].x)[0];
    const c=borne((mix(MARCHE.x,COURSE.x,pace)-etat[choix].x/etat.ampleur)/(400*stride(pace)),.02,finAppui(pace)*.77);
    let phase=tau*(choix==='pres'?c:c-.5);
    phase+=tau*Math.ceil(Math.max(0,etat.phase-phase)/tau);
    etat.phase=phase;etat.pace=pace;reprend(etat);
  }
  // glisse : pour un petit pas en arrière, où sera le corps quand le pied se posera, en pixels du décor.
  function avance(etat,o){
    bougePieds(etat,o);tissu(etat,o);return etat;
  }
  function tissu(etat,{dt,x,dir,k}){
    if(dt<=0)return;
    for(const nom of noms){
      const f=etat[nom],la=x/k+dir*f.x,v=f.vu===null||Math.abs(la-f.vu)>60?0:(la-f.vu)*dir/dt;f.vu=la;f.v=v;
      const n=Math.ceil(dt*120),pas=dt/n;
      for(let i=0;i<n;i++){f.elan+=((borne(-.0085*v,-13,9)-f.flou)*676-20*f.elan)*pas;f.flou+=f.elan*pas;}
      f.flou=borne(f.flou,-15,9);
    }
  }
  function bougePieds(etat,{dt,x,dir,k,distance,vitesse,marche,pace,air=0,tourne=false,ampleur:m=1,envie=false,glisse=0}){
    if(dt<=0)return etat;
    etat.pace=pace;
    const bouge=vitesse>marche*.03;
    // Déplacé d'un coup, par une porte ou une scène : on repart d'une pose neuve.
    if(etat.x!==undefined&&Math.abs(x-etat.x)>distance+40*k)etat.mode='neuf';
    etat.x=x;
    if(etat.mode==='neuf'){
      etat.frein=null;etat.dir=dir;etat.ampleur=m;etat.mode=bouge?'marche':'repos';
      for(const nom of noms){
        const [fx,fy,fr]=bouge?vise(etat,nom,pace):[repos[nom],SOL,0];
        Object.assign(etat[nom],pied(fx),{y:fy,r:fr});
      }
    }
    if(!etat.frein)etat.ampleur+=(m-etat.ampleur)*(1-Math.exp(-dt*5));
    const longueur=400*stride(pace)*etat.ampleur;
    // De face ou de dos, un autre dessin prend le relais : les pieds repartiront du repos.
    if(tourne||air>.02){
      etat.frein=null;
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
      for(const nom of noms){const f=etat[nom];f.x=-f.x;f.r*=.3;f.p*=.3;f.vol=null;f.flou=-f.flou;f.elan=-f.elan;}
      // Après un freinage, le dernier pied posé se retrouve derrière : c'est lui qui pousse.
      if(etat.mode==='frein'){etat.frein=null;etat.ampleur=.95;depart(etat,pace);}
      else if(etat.mode==='marche')depart(etat,pace);
    }
    const ralentit=etat.arret>0&&(vitesse<marche*.42||etat.depose);
    if(etat.mode==='repos'&&vitesse>marche*.02&&!etat.arret){if(envie)etat.ampleur=m;depart(etat,pace);}
    else if(etat.mode==='marche'&&(ralentit||vitesse<marche*.02&&!envie))etat.mode='repos';
    const monde=l=>x+dir*k*l,local=a=>(a-x)*dir/k;
    const frein=etat.frein;
    if(frein){
      frein.t+=dt;
      // Un mur ou une conversation l'arrête net, ou elle ne repart plus : elle repose ses pieds.
      if(vitesse<marche*.02&&(frein.t<frein.fin-.1||frein.fini&&!envie)||frein.t>frein.fin+.3){
        etat.frein=null;if(etat.mode==='frein')etat.mode='repos';
      }
    }else if(etat.mode==='frein')etat.mode='repos';
    if(etat.mode==='frein'){
      let e=frein.appuis[frein.i];
      while(e&&frein.t>=e.a){
        const f=etat[e.nom];
        f.a=e.sol;f.r=-PENTE;f.p=0;f.y=pose(f.r);f.x=local(f.a)+roule(f.r);
        const pose_=e;e=frein.appuis[++frein.i];
        etat.phase+=tau*cycle(1-cycleDe(etat,pose_.nom)+1e-9);
        if(e)vole(etat,e);
        else if(frein.virage)vole(etat,frein.tenu={nom:autre(pose_.nom),de:frein.t,c:.5});
        else etat.mode='repos';
      }
      if(etat.mode==='frein'){
        const appuye=(nom,depuis)=>{
          const f=etat[nom],l=local(f.a),s=frein.t-depuis;
          f.r=s<.09?-PENTE*(1-doux(s/.09)):.5*doux((-l-22)/70);plie(etat,f,dt,true);f.x=l+roule(f.r,f.p);f.y=pose(f.r,f.p);
        };
        if(e){
          const f=etat[e.nom],avant=cycleDe(etat,autre(e.nom)),w=borne((frein.t-e.de)/(e.a-e.de),0,1),b=doux(w),c=Math.min(.99999,e.c+(1-e.c)*w);
          etat.phase+=tau*Math.max(0,c-cycleDe(etat,e.nom));
          const [tx,ty,tr]=viseA(etat,c,pace),[fx,,fr]=viseA(etat,.99999,pace),but=mix(e.l,local(e.sol),w**3)+roule(-PENTE);
          plie(etat,f,dt,false);
          f.x=tx+mix(e.ex,but-fx,b);f.r=tr+mix(e.er,-PENTE-fr,b);f.y=Math.min(pose(f.r,f.p),ty+e.ey*(1-w)**2);
          if(frein.i)appuye(autre(e.nom),frein.appuis[0].a);else enCycle(autre(e.nom),avant);
        }else{
          // Demi-tour : l'autre jambe reste repliée sous elle jusqu'à ce que le corps ait tourné.
          const h=frein.tenu,f=etat[h.nom],w=borne((frein.t-h.de)/Math.max(.08,frein.fin-h.de),0,1),b=doux(w),[tx,ty,tr]=viseA(etat,mix(h.c,.72,b),pace);
          plie(etat,f,dt,false);
          f.x=tx+h.ex*(1-b);f.r=tr+h.er*(1-b);f.y=Math.min(pose(f.r,f.p),ty+h.ey*(1-b));
          appuye(autre(h.nom),frein.pose);
        }
        return etat;
      }
    }
    function enCycle(nom,avant){
      const f=etat[nom],c=cycleDe(etat,nom),fin=finAppui(pace),[tx,ty,tr]=vise(etat,nom,pace);
      if(c<=fin){
        const appui=contact(c,pace,etat.ampleur);
        if(f.a===null||avant>c)f.a=monde(appui+f.ex);
        f.ex=local(f.a)-appui;
        const calme=Math.exp(-dt/.045);f.ey*=calme;f.er*=calme;
        f.r=tr+f.er;plie(etat,f,dt,true);f.x=appui+f.ex+roule(f.r,f.p);f.y=pose(f.r,f.p)+Math.min(0,f.ey);f.vol=null;return;
      }
      {
        if(f.a!==null){
          // La pointe vient de quitter le sol : la suite part exactement de là.
          const [sx,sy,sr]=viseA(etat,fin,pace),r=sr+f.er;
          f.ex+=contact(fin,pace,etat.ampleur)+roule(r,f.p)-sx;f.ey+=pose(r,f.p)-sy;f.a=null;
        }
        const depuis=Math.max(avant,fin),reste=Math.max(0,(1-c)/Math.max(.0001,1-depuis));
        f.ex*=reste**1.6;f.ey*=reste**3.6;f.er*=reste**2.6;
      }
      plie(etat,f,dt,false);f.x=tx+f.ex;f.r=tr+f.er;f.y=Math.min(pose(f.r,f.p),ty+f.ey);f.vol=null;
    }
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
      noms.forEach((nom,i)=>enCycle(nom,avant[i]));
      return etat;
    }
    // À l'arrêt : un pied après l'autre revient sous le corps, par un vrai petit pas.
    const chemin=glisse?glisse*dir:etat.arret>0?vitesse*vitesse/(2*etat.arret):0;
    for(const nom of noms){
      const f=etat[nom];
      if(f.vol){
        const w=f.vol;w.t=Math.min(1,w.t+dt/w.duree);
        const u=doux(w.t),haut=Math.sin(Math.PI*w.t);
        f.x=local(mix(w.de,w.vers,u)+w.elan*w.t*(1-w.t)**2);f.r=mix(w.r,0,doux(w.t*1.3))+w.talon*haut*(1-w.t);plie(etat,f,dt,false);f.y=pose(f.r,f.p)-w.garde*(1-u)-w.arche*haut;
        if(w.t>=1){f.vol=null;f.a=w.vers;f.y=SOL;f.r=0;}
        continue;
      }
      if(pose(f.r,f.p)-f.y>3||f.a===null&&etat.depose===nom){leve(f,nom);continue;}
      if(f.a===null)f.a=monde(f.x-roule(f.r,f.p));
      // Tant que le corps avance encore, le talon du pied resté derrière se soulève.
      const calme=Math.exp(-dt/.05),l=local(f.a),tient=etat.depose?.5*doux((-l-22)/70):0;
      f.r=tient+(f.r-tient)*calme;plie(etat,f,dt,true);f.x=l+roule(f.r,f.p);f.y=mix(pose(f.r,f.p),f.y,calme);
    }
    if(!etat.pres.vol&&!etat.loin.vol){
      const loin=nom=>Math.abs(etat[nom].x-repos[nom]-chemin/k),nom=loin('loin')>=loin('pres')?'loin':'pres';
      if(loin(nom)>9)leve(etat[nom],nom);
    }
    function leve(f,nom){
      const de=monde(f.x),vers=monde(repos[nom])+dir*chemin,d=Math.abs(vers-de)/k,recule=(vers-de)*dir<0,v=f.v||0;
      f.a=null;f.vol={t:0,de,vers,elan:0,garde:Math.max(0,pose(f.r,f.p)-f.y),r:f.r,duree:.19+Math.min(.16,d*.0017),arche:5+Math.min(13,d*.15),talon:recule?-.12:Math.min(.5,.1+d*.006)};
      // Ce pied était en route : il garde son élan et se pose.
      if(etat.depose===nom&&!recule&&v>60){etat.depose=' ';const w=f.vol;w.duree=borne(2.2*d/v,.1,.3);w.elan=dir*k*Math.min(3*d,v*w.duree);w.arche=Math.min(3,d*.05);w.talon=0;}
    }
    return etat;
  }
  // part : ce qu'on voit du pas de profil, moins large quand Hana monte ou descend dans une pièce.
  const vu=({x,y,r,flou,p},part)=>part===1?[x,y,r,flou,p]:[x*part,Math.min(pose(r*part,p*part),SOL+(y-SOL)*part),r*part,flou*part,p*part];
  // --- Corps -----------------------------------------------------------------
  // Le haut du corps suit l'effort : il part avant les pieds au démarrage, s'assied en arrière pour
  // freiner, bascule un peu vers l'avant à l'arrêt, puis retrouve son souffle.
  // Renvoie la taille du pas et l'envie de courir, que avance() attend.
  function corps(m,etat,{dt,dir,vitesse,marche,course,envie=false,sol=true}){
    m.cale=envie&&vitesse<marche*.02?(m.cale||0)+dt:0;envie=envie&&m.cale<.12;
    const part=borne((vitesse-marche)/(course-marche),0,1),p=etat.frein,lance=envie||p?.virage;
    const but=lance?Math.max(part,mix(.86,1,borne(vitesse/course,0,1))):part;
    m.pace=envie&&m.weight<.12?but:mix(m.pace,but,1-Math.exp(-dt*(lance?11:17)));
    if(m.pace<.0001)m.pace=0;if(m.pace>.9999)m.pace=1;
    // Après un demi-tour, se pencher en arrière est devenu se pencher vers l'avant.
    if(m.sensCorps===-dir){m.elan=Math.max(m.elan||0,m.frein||0);m.frein=0;for(const n of ['bascule','basculeV','meche','mecheV','pointes','pointesV','nuque','nuqueV'])m[n]=-(m[n]||0);}
    m.sensCorps=dir;
    const elan=sol&&envie&&!p?borne(1.12*(1-vitesse/course),0,1):0,frein=sol&&p?p.force*borne((p.fin-p.t-.04)/.3,0,1):0;
    const suit=(nom,cible,monte,baisse)=>{m[nom]=mix(m[nom]||0,cible,1-Math.exp(-dt*(cible>(m[nom]||0)?monte:baisse)));};
    const ressort=(nom,cible,f,amorti)=>{const v=nom+'V';m[v]=(m[v]||0)+((cible-(m[nom]||0))*f*f-2*amorti*f*(m[v]||0))*dt;m[nom]=(m[nom]||0)+m[v]*dt;};
    suit('elan',elan,20,6);suit('frein',frein,15,13);suit('bras',p&&!p.virage?p.force*borne((p.fin-p.t)/.3,0,1):0,13,6);
    // En s'arrêtant de marcher, son buste continue un peu vers l'avant, puis se redresse.
    const calage=sol&&!p&&!envie&&etat.arret>0&&vitesse>marche*.04?1:0;
    ressort('bascule',.2*elan-.09*frein+.05*calage,13,.42);ressort('meche',8*elan-10*frein-2.5*calage,10,.32);
    // Les pointes des cheveux suivent plus tard et plus loin. La tête, lourde, reste en arrière au départ et plonge un peu à l'arrêt.
    ressort('pointes',9*elan-11*frein-3*calage,7.2,.24);ressort('nuque',.07*frein-.045*elan+.03*calage,11,.38);
    m.souffle=borne((m.souffle||0)+dt*(m.pace>.7&&vitesse>marche*1.3?.35:-.2),0,1);
    m.respire=(m.respire||0)+dt*(1.93+3.2*m.souffle);
    return {envie,ampleur:lance?borne(vitesse/(course*.96),.6,1):1};
  }

  // Le repère du sol change (d'une ligne droite à un chemin guidé, et retour) : les pieds posés suivent, rien ne bouge à l'écran.
  function decale(etat,d,k){
    if(etat.x===undefined||!d)return;etat.x+=d;
    for(const nom of noms){const f=etat[nom];if(f.a!==null)f.a+=d;if(f.vol){f.vol.de+=d;f.vol.vers+=d;}if(f.vu!==null)f.vu+=d/k;}
    for(const e of etat.frein?.appuis||[])e.sol+=d;
  }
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

  window.KoreaDemarche={creer,escale,suit,pilote,approche,avance,corps,pieds,posee,decale,distanceArret,ampleur,vitesseMarche,repos,SOL};
})();
