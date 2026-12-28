// Dessins partagés : fleurs, calligraphie, scène du festival et photo de groupe.
// Les personnages et la scène viennent des illustrations existantes du projet.
(() => {
  'use strict';
  const {sin,cos,PI,min,max,abs,hypot,floor}=Math,TOUR=PI*2,C=window.KoreaCarnet;
  const unite=x=>max(0,min(1,x)),doux=x=>unite(x)**2*(3-2*unite(x));
  const calme=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const images=new Map();
  function image(chemin){
    if(!images.has(chemin))images.set(chemin,Object.assign(new Image(),{src:'assets/'+chemin}));
    return images.get(chemin);
  }
  const prete=img=>img.complete&&img.naturalWidth>0;
  const hasard=i=>(sin(71.37*i+3)*16783.21%1+1)%1;
  const costumeArt=id=>image('festival/scene/'+(C.accords[id]?id:'lune-mystique')+'.webp');
  // Au festival, chaque danseuse porte la version à ses couleurs du costume choisi par Hana.
  const danseuses=['Na-ri','Ji-won','So-yeon','Hye-jin','Yu-jin'];
  const tenueArt=(nom,id)=>image('festival/troupe/'+nom.toLowerCase()+'-'+(C.accords[id]?id:'lune-mystique')+'.webp');
  const RATIO={'lune-mystique':606/900,'cinq-couleurs':460/900,'voile-defunts':434/900};

  // --- Fleurs -------------------------------------------------------------
  function petales(c,n,rayon,largeur,recul,couleurs,tour=0){
    for(let i=0;i<n;i++){
      c.save();c.rotate(tour+i*TOUR/n);
      const g=c.createLinearGradient(0,-recul,0,-rayon);g.addColorStop(0,couleurs[0]);g.addColorStop(1,couleurs[1]);
      c.fillStyle=g;c.beginPath();c.moveTo(0,-recul);
      c.bezierCurveTo(largeur,-recul-(rayon-recul)*.35,largeur*.92,-rayon*1.02,0,-rayon);
      c.bezierCurveTo(-largeur*.92,-rayon*1.02,-largeur,-recul-(rayon-recul)*.35,0,-recul);
      c.fill();c.strokeStyle=couleurs[2];c.lineWidth=.035;c.stroke();c.restore();
    }
  }
  function disque(c,x,y,r,couleur){c.fillStyle=couleur;c.beginPath();c.arc(x,y,r,0,TOUR);c.fill();}
  function fleur(c,id,x,y,r,tour=0){
    c.save();c.translate(x,y);c.scale(r,r);
    if(id==='pivoine'){
      petales(c,8,1,.46,.1,['#c33c78','#f49ac0','#a32c6340'],tour);petales(c,7,.74,.38,.06,['#cf4a86','#ffb9d4','#a32c6340'],tour+.4);
      petales(c,6,.48,.29,.02,['#d95a92','#ffd6e6','#a32c6340'],tour+.1);disque(c,0,0,.13,'#ffe29a');
    }else if(id==='chrysantheme'){
      petales(c,18,1,.15,.1,['#d99423','#ffe6a0','#a6671540'],tour);petales(c,15,.74,.13,.08,['#dfa02f','#fff0bd','#a6671540'],tour+.2);
      petales(c,11,.46,.11,.02,['#e6ad3f','#fff8db','#a6671540'],tour+.1);disque(c,0,0,.11,'#c98a1e');
    }else if(id==='hortensia'){
      disque(c,0,0,.82,'#4a5fae');
      for(let i=0;i<15;i++){
        const a=i*2.4+tour,d=.2+.62*Math.sqrt(i/15);
        c.save();c.translate(cos(a)*d,sin(a)*d);c.scale(.33,.33);
        petales(c,4,1,.6,.05,[i%3?'#7b8fe0':'#a78ce0',i%3?'#cfdcff':'#e6d3ff','#3d4b9440'],a);disque(c,0,0,.16,'#fff5d1');c.restore();
      }
    }else if(id==='camelia'){
      petales(c,6,1,.62,.05,['#8e1226','#e2485a','#5e0a1980'],tour);petales(c,5,.66,.45,.03,['#a3172d','#f0697a','#5e0a1980'],tour+.5);
      for(let i=0;i<9;i++)disque(c,cos(i*TOUR/9)*.15,sin(i*TOUR/9)*.15,.05,'#ffd97a');
      disque(c,0,0,.1,'#f3b84a');
    }else{
      for(let i=0;i<5;i++){
        c.save();c.rotate(tour+i*TOUR/5);
        const g=c.createLinearGradient(0,0,0,-1);g.addColorStop(0,'#ec7fae');g.addColorStop(.5,'#ffc3dc');g.addColorStop(1,'#ffe9f2');
        c.fillStyle=g;c.beginPath();c.moveTo(0,-.05);c.bezierCurveTo(.62,-.3,.5,-.98,.12,-1);c.lineTo(0,-.84);c.lineTo(-.12,-1);c.bezierCurveTo(-.5,-.98,-.62,-.3,0,-.05);
        c.fill();c.strokeStyle='#d6659766';c.lineWidth=.035;c.stroke();c.restore();
      }
      for(let i=0;i<8;i++){const a=i*TOUR/8+.2;c.strokeStyle='#d85c8d';c.lineWidth=.035;c.beginPath();c.moveTo(0,0);c.lineTo(cos(a)*.33,sin(a)*.33);c.stroke();disque(c,cos(a)*.34,sin(a)*.34,.05,'#ffe08a');}
    }
    c.restore();
  }
  // Vase, feuillage, sept fleurs et ruban. (x, y) est le point posé au sol, h la hauteur totale.
  function bouquet(c,id,ruban,x,y,h,t=0){
    const nuance=C.rubans.find(r=>r.id===ruban)?.couleur||'#e7b85c',vent=calme?.matches?0:sin(t*1.1+x*.01)*.018;
    c.save();c.translate(x,y);c.scale(h/100,h/100);
    c.fillStyle='#0b061566';c.beginPath();c.ellipse(0,0,25,4,0,0,TOUR);c.fill();
    c.save();c.translate(0,-36);c.rotate(vent);
    for(let i=0;i<11;i++){
      const a=-PI/2+(i-5)*.27;c.save();c.rotate(a);c.fillStyle=i%2?'#2f6b4d':'#478a5b';
      c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(26,-8,48-abs(i-5)*2,0);c.quadraticCurveTo(26,8,4,0);c.fill();c.restore();
    }
    for(const [u,v,r] of [[-21,-14,11],[21,-14,11],[-12,-31,11.5],[13,-31,11.5],[0,-45,11],[-1,-17,14],[27,-29,7.5],[-27,-29,7.5]])fleur(c,id,u,v,r,u*.07+v*.03);
    c.restore();
    const g=c.createLinearGradient(-17,0,17,0);g.addColorStop(0,'#6fa292');g.addColorStop(.35,'#cfe5d6');g.addColorStop(1,'#4d7a6d');
    c.fillStyle=g;c.beginPath();c.moveTo(-11,-37);c.bezierCurveTo(-9,-31,-21,-27,-17,-12);c.quadraticCurveTo(-14,0,-9,0);c.lineTo(9,0);c.quadraticCurveTo(14,0,17,-12);c.bezierCurveTo(21,-27,9,-31,11,-37);c.closePath();c.fill();
    c.fillStyle=nuance;c.fillRect(-11.5,-35.5,23,4.6);
    c.beginPath();c.moveTo(0,-33);c.quadraticCurveTo(-14,-43,-14,-32);c.quadraticCurveTo(-13,-25,0,-33);c.quadraticCurveTo(14,-43,14,-32);c.quadraticCurveTo(13,-25,0,-33);c.fill();
    c.strokeStyle=nuance;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(0,-33);c.quadraticCurveTo(-5,-22,-8,-15);c.moveTo(0,-33);c.quadraticCurveTo(5,-21,7,-12);c.stroke();
    c.restore();
  }

  // --- Calligraphie -------------------------------------------------------
  // Points régulièrement espacés le long d'un trait, coins légèrement arrondis.
  const traces=new Map();
  function points(trait,n=44){
    if(traces.has(trait)&&traces.get(trait).length===n)return traces.get(trait);
    const longueurs=[0];
    for(let i=1;i<trait.length;i++)longueurs.push(longueurs[i-1]+hypot(trait[i][0]-trait[i-1][0],trait[i][1]-trait[i-1][1]));
    const total=longueurs.at(-1),liste=[];
    for(let i=0;i<n;i++){
      const d=total*i/(n-1);let k=1;while(k<trait.length-1&&longueurs[k]<d)k++;
      const u=(d-longueurs[k-1])/max(1e-6,longueurs[k]-longueurs[k-1]);
      liste.push([trait[k-1][0]+(trait[k][0]-trait[k-1][0])*u,trait[k-1][1]+(trait[k][1]-trait[k-1][1])*u]);
    }
    const lisse=liste.map((p,i)=>i&&i<n-1?[(liste[i-1][0]+2*p[0]+liste[i+1][0])/4,(liste[i-1][1]+2*p[1]+liste[i+1][1])/4]:p);
    traces.set(trait,lisse);return lisse;
  }
  function pinceau(c,trait,couleur,part=1){
    const p=points(trait),fin=max(1,Math.round((p.length-1)*unite(part)));
    c.strokeStyle=couleur;c.lineCap='round';c.lineJoin='round';
    for(let i=1;i<=fin;i++){
      const u=i/(p.length-1),largeur=8.6*(1.16-.34*sin(PI*min(1,u*1.15))-.22*doux((u-.82)/.18))+.35*sin(i*2.7);
      c.lineWidth=largeur;c.beginPath();c.moveTo(...p[i-1]);c.lineTo(...p[i]);c.stroke();
    }
    // L'attaque du pinceau laisse un peu plus d'encre.
    c.fillStyle=couleur;c.beginPath();c.ellipse(p[0][0],p[0][1],5.6,4.9,.6,0,TOUR);c.fill();
  }
  // avance = nombre de traits déjà écrits, la partie décimale est le trait en cours.
  function ecrire(c,mot,x,y,taille,couleur,avance=Infinity){
    const choix=C.mots.find(m=>m.id===mot)||C.mots[0];
    c.save();c.translate(x,y);c.scale(taille/100,taille/100);
    choix.traits.forEach((trait,i)=>{if(avance>i)pinceau(c,trait,couleur,avance-i);});
    c.restore();
  }
  function banniere(c,mot,encre,x,y,taille,t=0){
    const couleur=C.encres.find(e=>e.id===encre)?.couleur||'#241a2e',w=taille*1.02,h=taille*1.16;
    c.save();c.translate(x,y);c.rotate(calme?.matches?0:sin(t*.9)*.008);
    c.shadowColor='#0008';c.shadowBlur=taille*.09;c.shadowOffsetY=taille*.03;
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff8e6');g.addColorStop(1,'#efd9b4');
    c.fillStyle=g;c.fillRect(-w/2,0,w,h);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
    c.strokeStyle='#b9854a';c.lineWidth=max(1,taille*.012);c.strokeRect(-w/2+taille*.035,taille*.035,w-taille*.07,h-taille*.07);
    c.fillStyle='#5a3524';for(const v of [-taille*.028,h-taille*.03])c.fillRect(-w/2-taille*.045,v,w+taille*.09,taille*.058);
    ecrire(c,mot,-taille*.41,taille*.13,taille*.82,couleur);
    c.restore();
  }

  // --- Troupe -------------------------------------------------------------
  const bornes=[0,420,753,1090,1450,1770,2172],ordre=['Seo-jin','Na-ri','Ji-won','So-yeon','Hye-jin','Yu-jin'];
  // vol : hauteur du saut, tour : rotation du corps autour de sa taille. costume : celui de Hana ; sans lui, elle garde ses habits.
  function danseuse(c,nom,x,pied,h,rot=0,etire=1,vol=0,tour=0,costume=null){
    const art=costume&&danseuses.includes(nom)?tenueArt(nom,costume):null,enScene=art&&!(art.complete&&!art.naturalWidth);
    const planche=enScene?art:image('studio/dancers.webp');if(!prete(planche))return;
    const i=ordre.indexOf(nom),sx=enScene?0:bornes[i],w=enScene?art.naturalWidth:bornes[i+1]-sx,H=planche.naturalHeight,k=h/H;
    c.save();c.translate(x,pied);
    c.fillStyle='#0a051880';c.beginPath();c.ellipse(0,0,h*(enScene?.23:.15),h*.025,0,0,TOUR);c.fill();
    if(vol||tour){c.translate(0,-vol-h*.5);c.rotate(tour);c.translate(0,h*.5);}
    c.rotate(rot);c.scale(1/Math.sqrt(etire),etire);c.drawImage(planche,sx,0,w,H,-w*k/2,-H*k,w*k,H*k);c.restore();
  }
  function hana(c,costume,x,pied,h,rot=0,etire=1){
    const art=costumeArt(costume);if(!prete(art))return;
    const w=h*art.naturalWidth/art.naturalHeight;
    c.save();c.translate(x,pied);c.rotate(rot);c.scale(1/Math.sqrt(etire),etire);c.drawImage(art,-w/2,-h,w,h);c.restore();
  }
  function lueur(c,x,y,rx,ry,couleur,a){
    if(a<.004)return;
    c.save();c.globalCompositeOperation='screen';c.globalAlpha=min(1,a);c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,couleur);g.addColorStop(.45,couleur+'66');g.addColorStop(1,couleur+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }

  // --- Scène du festival --------------------------------------------------
  const TEMPO=.4835; // une pulsation du morceau de répétition
  const faisceaux={'lune-mystique':['#d9b8ff','#ffd3ee'],'cinq-couleurs':['#69a9ff','#ff6b62','#ffd968','#ffffff'],'voile-defunts':['#ff8b96','#e8d6ff']};
  // Le fond du spectacle est la place du Playground, photographiée dans le jeu par Tests/decors-spectacle.cjs.
  // gauche, haut, largeur, hauteur : le morceau de la place que montre l'image. toit : la hauteur du portique dans le parc. metres : la taille de son dessin.
  const CADRE={gauche:1461,haut:198,largeur:1400,hauteur:788,toit:528,metre:68.6,metres:3.62};
  function place(c,w,h,H,y0,t,m){
    const img=image('festival/parc-soir.webp');if(!prete(img))return;
    // Le parc a la même échelle que la scène, et la toile commence juste au-dessus du portique. L'image couvre toujours tout l'écran.
    const {haut,largeur,hauteur,toit,metre,metres}=CADRE,dessus=toit-haut,k=max(H/metres/metre,w*1.03/largeur,y0/dessus,(h-y0)/(hauteur-dessus));
    c.drawImage(img,w/2-largeur*k/2+m*sin(t*.06)*w*.012,y0-dessus*k,largeur*k,hauteur*k);
  }
  function plateau(c,H,L,x0,y0){
    const planche=window.HongdaeDistrict?.stageArt?.();
    if(planche)c.drawImage(planche,31,13,710,480,x0,y0,L,H);
    else{
      c.fillStyle='#7a4c2e';c.fillRect(x0,y0+H*.81,L,H*.17);c.strokeStyle='#8d7b86';c.lineWidth=H*.025;c.strokeRect(x0+L*.06,y0+H*.05,L*.88,H*.77);
    }
  }
  // s : {costume, mot, encre, bouquets, ruban, lanternes, ferveur 0..1, pas {lane, age}, salto (secondes depuis l'envol de Yu-jin), troupe, public, bas, haut}
  function festival(c,w,h,t,s={}){
    const m=calme?.matches?0:1,bas=s.bas??.9,H=min(h*(s.haut??.86),w*1.02*480/710),L=H*710/480,x0=(w-L)/2,y0=h*bas-H,ferveur=unite(s.ferveur??.2);
    const X=u=>x0+u*L,Y=v=>y0+v*H,temps=t/TEMPO,coup=m*abs(sin(temps*PI)),costume=C.accords[s.costume]?s.costume:'lune-mystique';
    c.fillStyle='#120b22';c.fillRect(0,0,w,h);
    place(c,w,h,H,y0,t,m);
    // Le parc recule dans l'ombre : toute la lumière va à la scène.
    const nuit=c.createLinearGradient(0,0,0,h);nuit.addColorStop(0,'#0c082066');nuit.addColorStop(.55,'#160c2b80');nuit.addColorStop(1,'#0a0617f2');
    c.fillStyle=nuit;c.fillRect(0,0,w,h);
    if(s.lanternes){
      const planche=window.HongdaeDistrict?.stageArt?.();
      for(const cote of [-1,1]){
        const lw=max(L*.5,w*.34),lh=lw*165/664,lx=cote<0?X(.03)-lw:X(.97),ly=Y(.03);
        if(planche)c.drawImage(planche,78,565,664,165,lx,ly,lw,lh);
        for(let i=0;i<4;i++)lueur(c,lx+lw*(.08+.27*i),ly+lh*(.35+.3*sin(PI*(.08+.27*i))),lw*.09,lw*.09,'#ffb867',.34+.08*sin(t*1.7+i));
      }
    }
    // Rideau de fond, derrière la troupe.
    const drap=c.createLinearGradient(0,Y(.08),0,Y(.82));drap.addColorStop(0,'#101a3af2');drap.addColorStop(1,'#2a1740f2');
    c.fillStyle=drap;c.fillRect(X(.075),Y(.06),L*.85,H*.79);
    lueur(c,X(.5),Y(.5),L*.42,H*.4,faisceaux[costume][0],.13+.2*ferveur+.05*coup);
    // Deux bannières de part et d'autre : Hana, au centre, ne cache jamais le mot choisi.
    if(s.mot)for(const u of [.322,.678])banniere(c,s.mot,s.encre,X(u),Y(.115),H*.185,t+u*9);
    plateau(c,H,L,x0,y0);
    const rayons=faisceaux[costume];
    [.262,.383,.617,.741].forEach((u,i)=>{
      const but=.5+.27*m*sin(t*(.5+.1*i)+i*1.9)*(.5+ferveur),couleur=rayons[i%rayons.length];
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=.1+.17*ferveur+.05*coup;
      const g=c.createLinearGradient(0,Y(.17),0,Y(.86));g.addColorStop(0,couleur);g.addColorStop(1,couleur+'00');
      c.fillStyle=g;c.beginPath();c.moveTo(X(u)-L*.008,Y(.17));c.lineTo(X(u)+L*.008,Y(.17));c.lineTo(X(but)+L*.1,Y(.87));c.lineTo(X(but)-L*.1,Y(.87));c.fill();c.restore();
      lueur(c,X(u),Y(.17),L*.035,L*.035,'#fff0c4',.8);
    });
    // La troupe reprend le pas de Hana avec un léger retard.
    const pas=s.pas&&m?s.pas:null,elan=(age,duree=.42)=>age>=0&&age<duree?sin(PI*age/duree):0;
    const suivi=pas?elan(pas.age-.09):0,sens=pas?(pas.lane===0?-1:pas.lane===3?1:0):0;
    const vole=m&&s.salto>=0&&s.salto<1.25;
    if(s.troupe!==false)[['Ji-won',.158],['Na-ri',.272],['So-yeon',.728],['Hye-jin',.842],['Yu-jin',.615]].sort((a,b)=>(Number(b[0]==='Yu-jin')-Number(a[0]==='Yu-jin'))*(vole?-1:1)).forEach(([nom,u],i)=>{
      const saut=(pas?.lane===2?.045:.012)*suivi+.008*coup;
      if(nom==='Yu-jin'&&vole){
        // Élan, envol, réception : elle plie les genoux avant et après, et se regroupe en l'air.
        const a=s.salto,p=unite((a-.25)/.75),plie=a<.25?sin(PI*a/.25):a>1?sin(PI*(a-1)/.25)*.8:0;
        danseuse(c,nom,X(u)+L*.05*sin(PI*p),Y(.832),H*.485,0,1-.1*plie-.3*sin(PI*p),H*.24*4*p*(1-p),-TOUR*p*p*(3-2*p),costume);return;
      }
      danseuse(c,nom,X(u)+sens*suivi*L*.018,Y(nom==='Yu-jin'?.832:.85)-H*saut,H*(nom==='Yu-jin'?.485:.51),m*(.014*sin(temps*PI/2+i*.7)+sens*suivi*.05),1-(pas?.lane===1?.05*suivi:0)-.008*coup,0,0,costume);
    });
    const e=pas?elan(pas.age):0;
    if(s.costume!==null){
      lueur(c,X(.5)+sens*e*L*.045,Y(.875),L*.17,H*.05,rayons[0],.55);
      hana(c,costume,X(.5)+sens*e*L*.045,Y(.892)-H*((pas?.lane===2?.075:.01)*e+.007*coup),H*(costume==='cinq-couleurs'?.66:.61),m*(.012*sin(temps*PI/2)+sens*e*.075),1-(pas?.lane===1?.075*e:0)-.006*coup);
    }
    if(s.bouquets)[[.2,.955,.25],[.5,1.0,.17],[.8,.955,.25]].forEach(([u,v,k],i)=>{if(s.bouquets[i])bouquet(c,s.bouquets[i],s.ruban,X(u),Y(v),H*k,t);});
    // La foule se tient au pied de la scène, quelle que soit la place laissée à l'interface.
    if(s.public!==false){const sol=min(h,y0+H*1.15);c.fillStyle='#0a0617';c.fillRect(0,sol-H*.02,w,h);foule(c,w,sol,H,t,ferveur,costume,m);}
    if(s.effets!==false)effets(c,w,h,H,t,ferveur,costume,m);
  }
  function foule(c,w,h,H,t,ferveur,costume,m){
    const r=H*.032,n=Math.ceil(w/(r*2.5))+1;
    for(let rang=0;rang<2;rang++)for(let i=-1;i<n;i++){
      const g=hasard(i*3+rang*91),x=(i+.5*rang+.35*g)*r*2.5,y=h-r*(rang?1.1:2.5)-r*.7*g-m*r*.45*abs(sin(t/TEMPO*PI+g*2))*(.3+ferveur);
      c.fillStyle=rang?'#1b1130':'#33204d';
      c.beginPath();c.arc(x,y,r,0,TOUR);c.fill();
      // Un liseré chaud, éclairé par la scène.
      c.strokeStyle=rang?'#ffcf9a3d':'#ffcf9a80';c.lineWidth=r*.13;c.beginPath();c.arc(x,y,r*.93,PI*1.12,PI*1.88);c.stroke();c.beginPath();c.ellipse(x,y+r*2.4,r*1.75,r*1.6,0,0,TOUR);c.fill();
      if(g<.2+ferveur*.55){
        const bras=m*sin(t/TEMPO*PI/2+g*9)*r*.6;
        c.strokeStyle=c.fillStyle;c.lineWidth=r*.62;c.lineCap='round';c.beginPath();c.moveTo(x+r*1.1,y+r*1.7);c.lineTo(x+r*1.45+bras,y-r*1.7);c.stroke();
        if(costume==='lune-mystique'){disque(c,x+r*1.45+bras,y-r*2.1,r*.24,'#fffbe6');lueur(c,x+r*1.45+bras,y-r*2.1,r*1.9,r*1.9,'#fff2c9',.35+.5*ferveur);}
        else if(costume==='cinq-couleurs'){c.strokeStyle=['#3f74d8','#d8353b','#f2c13d','#f7f3ea','#2a2230'][i%5<0?0:i%5];c.lineWidth=r*.28;c.beginPath();c.moveTo(x+r*1.45+bras,y-r*1.9);c.quadraticCurveTo(x+r*2.6+bras*2,y-r*3,x+r*2.1+bras*3,y-r*4.1);c.stroke();}
      }
    }
  }
  function effets(c,w,h,H,t,ferveur,costume,m){
    const n=floor((costume==='lune-mystique'?22:46)*ferveur*(m?1:.4));
    for(let i=0;i<n;i++){
      const g=hasard(i),q=hasard(i+400),duree=5+4*g,a=((m?t:3)/duree+q)%1,x=w*hasard(i*7+floor((m?t:3)/duree+q))+m*sin(t*1.3+i)*H*.03,s=H*(.008+.007*g);
      c.save();c.globalAlpha=sin(PI*a)*.9;
      if(costume==='lune-mystique'){c.translate(x,h*(1-a*.9));lueur(c,0,0,s*2.4,s*2.4,'#fff0c0',.8);}
      else{
        c.translate(x,h*(a*1.05-.05));c.rotate(i+m*t*(.6+g));c.scale(1,.35+.65*abs(cos(i+m*t*1.7)));
        c.fillStyle=costume==='voile-defunts'?(i%3?'#b81f36':'#e2525f'):['#4d84ea','#e04347','#f5c849','#fbf7ee','#3a2f42'][i%5];
        c.beginPath();c.ellipse(0,0,s*1.5,s*.75,0,0,TOUR);c.fill();
      }
      c.restore();
    }
  }

  // --- Photo de groupe ----------------------------------------------------
  function photo(c,w,h,p,costume){
    const marge=max(8,h*.045),bas=h*.15,iw=w-marge*2,ih=h-marge-bas;
    c.fillStyle=p.cadre==='etoiles'?'#2a1b4d':p.cadre==='fleurs'?'#ffe3ee':'#fffaf3';c.fillRect(0,0,w,h);
    c.save();c.beginPath();c.rect(marge,marge,iw,ih);c.clip();c.translate(marge,marge);
    const g=c.createLinearGradient(0,0,0,ih);
    if(p.fond==='lune'){g.addColorStop(0,'#17123d');g.addColorStop(.7,'#4b2d6e');g.addColorStop(1,'#a35f8b');}
    else if(p.fond==='cerisiers'){g.addColorStop(0,'#a9d3f2');g.addColorStop(.62,'#ffe1ec');g.addColorStop(1,'#f7b9cf');}
    else{g.addColorStop(0,'#1c1138');g.addColorStop(1,'#6b2f66');}
    c.fillStyle=g;c.fillRect(0,0,iw,ih);
    if(p.fond==='neons'){const f=image('loading/hongdae.webp');if(prete(f)){const k=max(iw/1280,ih/600);c.drawImage(f,(iw-1280*k)/2,ih-640*k,1280*k,720*k);}}
    if(p.fond==='lune'){
      lueur(c,iw*.5,ih*.3,ih*.62,ih*.62,'#ffe7bd',.55);disque(c,iw*.5,ih*.3,ih*.24,'#fff1cf');
      for(let i=0;i<46;i++)disque(c,iw*hasard(i),ih*.62*hasard(i+60),max(.6,ih*.004*hasard(i+9)),'#fff6df');
    }
    if(p.fond==='cerisiers')for(let i=0;i<58;i++){const u=hasard(i),v=hasard(i+77);fleur(c,'cerisier',iw*(i%2?u*.4:1-u*.4),ih*(.02+.36*v*v),ih*(.025+.03*hasard(i+31)),i);}
    const sol=c.createLinearGradient(0,ih*.86,0,ih);sol.addColorStop(0,'#1a0f2a00');sol.addColorStop(1,'#1a0f2a9c');c.fillStyle=sol;c.fillRect(0,ih*.8,iw,ih*.2);
    const k=min(ih*.82,iw*.5),centre=iw/2,pas=k*.235,rang=p.place==='gauche'?1:p.place==='droite'?5:3;
    const file=['Seo-jin','Ji-won','Na-ri','So-yeon','Hye-jin','Yu-jin'];let j=0;
    for(let i=0;i<7;i++)if(i!==rang)danseuse(c,file[j++],centre+(i-3)*pas*1.12,ih*(.955-.012*(i%2)),k*.92,0,1,0,0,costume);
    hana(c,costume,centre+(rang-3)*pas*1.12,ih*.99,k*.98);
    c.restore();
    if(p.cadre==='etoiles')for(let i=0;i<20;i++){const haut=i<10,x=w*(.03+.105*(i%10)),y=haut?marge*.5:h-bas*.45,r=marge*(.2+.16*hasard(i));if(!haut&&abs(x-w/2)<w*.24)continue;c.fillStyle='#ffe3a3';c.beginPath();for(let q=0;q<8;q++){const a=q*PI/4,l=q%2?r*.35:r*1.5;c.lineTo(x+cos(a)*l,y+sin(a)*l);}c.fill();}
    if(p.cadre==='fleurs')for(const [x,y,r,id] of [[.045,.9,.075,'pivoine'],[.105,.955,.05,'cerisier'],[.955,.9,.075,'pivoine'],[.895,.955,.05,'cerisier'],[.03,.05,.045,'cerisier'],[.97,.05,.045,'cerisier']])fleur(c,id,w*x,h*y,h*r,x*9);
    c.fillStyle=p.cadre==='etoiles'?'#ffe9c4':'#5b2b52';c.font=Math.round(bas*.52)+'px Playball, Georgia, serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText('Festival de Hongdae',w/2,h-bas*.5);
  }

  // Une toile nette, quelle que soit la densité de l'écran.
  function toile(canvas){
    const r=canvas.getBoundingClientRect(),d=min(2,window.devicePixelRatio||1),w=max(1,Math.round(r.width*d)),h=max(1,Math.round(r.height*d));
    if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
    return {c:canvas.getContext('2d'),w,h,d};
  }
  function preparer(costume){
    return [image('festival/parc-soir.webp'),image('studio/dancers.webp'),costumeArt(costume),...danseuses.map(nom=>tenueArt(nom,costume))];
  }
  // Attend les illustrations sans jamais bloquer le jeu si l'une d'elles manque.
  const charge=(costume,delai=15000)=>Promise.race([Promise.allSettled(preparer(costume).map(i=>i.decode())),new Promise(r=>setTimeout(r,delai))]);
  window.KoreaScene={image,prete,fleur,bouquet,points,ecrire,banniere,danseuse,faisceaux,festival,photo,toile,charge,preparer,CADRE,TEMPO,RATIO};
})();
