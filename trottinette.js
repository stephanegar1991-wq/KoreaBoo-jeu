// Les trottinettes en location « 달리 ». Une borne par rue, une seule trottinette à la fois.
// Ce fichier décide où sont les bornes, comment la trottinette avance et où Hana met ses pieds et ses mains. hana.js dessine Hana,
// game.js mène la suite des gestes, carnet.js garde le prix et la place. Les dessins viennent de Tests/decors-trottinettes.cjs.
// Mesures du monde : 121,7 unités par mètre à hauteur de Hana. Mesures du corps : 400 unités pour ses 1,65 m, le sol à 399.
(()=>{
  'use strict';
  const {sin,cos,PI,abs,min,max,sqrt,sign,exp}=Math,tau=2*PI;
  const borne=(n,a=0,b=1)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t,doux=t=>{t=borne(t);return t*t*(3-2*t);};
  const METRE=1080*.186/1.65,PX=METRE/289,CORPS=400/(1080*.186)*PX,SOL=907.2;
  // La même règle que les passants : on grandit en s'approchant.
  const taille=y=>1+1.25*(y/1080-.84);

  // --- Les lieux -------------------------------------------------------------------------------------------------------------
  // On roule et on se gare au bord du trottoir, jamais sur la route ni devant une porte. La place du parc et les pièces sont à pied.
  const VOIES={street:940,residential:929,playground:936,industrielle:938};
  // x : le milieu de la borne. cote : le côté du kiosque. Les trottinettes attendent contre la façade, tournées vers la rue.
  const RANG=868,KIOSQUE=863,PLACE=67;
  const bornes={street:{x:10925,cote:1},residential:{x:4063,cote:1},industrielle:{x:5138,cote:1}};
  for(const b of Object.values(bornes))Object.assign(b,{kiosque:b.x+b.cote*105,places:[0,1,2].map(i=>b.x+b.cote*(50-PLACE*i)),sens:-b.cote});
  // La zone où l'on peut louer va des trottinettes jusqu'à un pas après le kiosque.
  const ZONE=130,pres=(b,x,plus=0)=>abs(x-b.x-b.cote*20)<ZONE+plus;
  // Jusqu'où l'on roule. Au bout de la rue résidentielle on traverse à pied : Hana descend avant le panneau.
  const limites={street:{},residential:{debut:390,fin:-100},playground:{fin:-100},industrielle:{debut:150}};
  // Personne ne laisse sa trottinette sur le passage piéton ou devant la porte du bus : dès qu'on ne la voit plus, elle retourne à la borne.
  const interdits={street:[[10660,240],[4880,150]],residential:[[5238,150]],playground:[],industrielle:[]};
  const permis=(lieu,x)=>!(interdits[lieu]||[]).some(([u,r])=>abs(x-u)<r);

  // --- La conduite -----------------------------------------------------------------------------------------------------------
  const VITESSE=740,ELAN=950,FREIN=900,LACHE=780,ROUE=36*PX;
  // Le guidon, le plateau et les pieds, dans l'espace du corps.
  const ANCRE=157.5,PONT=338.5,TROTTOIR=369,GUIDON=[(210-ANCRE)*CORPS,399-310*CORPS],PRES=22,LOIN=-36,DEBOUT=-11,CROCHET=[47,172,2.35];
  // Les places de chaque borne : 1, une trottinette attend. 0, la place est libre.
  const garnie=()=>[1,1,0];
  const creer=()=>({rangees:Object.fromEntries(Object.keys(bornes).map(lieu=>[lieu,garnie()])),but:null,mode:'pied',t:0,v:0,acc:0,roue:0,ecart:0,devie:0,vue:0,parapluie:1,arret:null,sortie:null,pied:{etape:'sol',appui:null,t:0,pos:[DEBOUT,TROTTOIR,0]}});
  // attache : Hana et sa trottinette ne font qu'un seul dessin.
  const attache=e=>e.mode==='monte'||e.mode==='roule'||e.mode==='descend';
  // Une image de conduite. x : le milieu de Hana. sens : son côté. entree : -1, 0 ou 1. Rend la nouvelle vitesse, et le côté où se tourner.
  function conduit(e,{dt,entree,x,sens,pivote,debut=-Infinity,fin=Infinity}){
    if(e.arret)entree=0;
    let v=e.v*sens;const avant=v,k=taille(e.sol||940)*.50225;
    if(v<1&&entree===-sens&&!pivote){e.v=0;e.pied.appui=null;return {v:0,tourne:entree};}
    const pousse=entree===sens&&!pivote;
    if(pousse)v+=ELAN*(1-.72*v/VITESSE)*(.35+.65*doux((e.elan=(e.elan||0)+dt)/.3))*dt;
    else{e.elan=0;v=max(0,v-(e.arret||entree?FREIN:LACHE)*dt);}
    // Elle freine à temps devant la fin de la voie.
    const reste=sens>0?fin-x:x-debut;v=min(v,VITESSE,sqrt(2*LACHE*max(0,reste)));if(v<1&&!pousse)v=0;
    e.acc+=((v-avant)/dt/ELAN-e.acc)*(1-exp(-dt*9));e.v=v*sens;e.roue+=v*dt/(ROUE*taille(e.sol||940));
    marche(e,{dt,x:x+v*sens*dt,sens,k,v,pousse});
    return {v:e.v,tourne:0};
  }
  // Le pied du côté du trottoir : il attend au sol, pousse pour partir, se range sur le plateau, puis se repose pour l'arrêt.
  function marche(e,{dt,x,sens,k,v,pousse}){
    const p=e.pied;
    if(p.appui===null){p.etape='sol';p.appui=x+DEBOUT*k*sens;}
    if(p.etape==='sol'){
      // Tant qu'il touche le sol, il ne glisse pas : c'est la trottinette qui avance.
      const c=(p.appui-x)*sens/k,r=.85*doux((-22-c)/66);
      // La chaussure plie aux orteils, comme en marchant.
      const {souplesse,appui}=window.HanaMoon,plie=souplesse(r),[dx,dy]=appui(r,plie);
      p.pos=[c+dx,TROTTOIR+dy,r,0,plie];
      if(c<-88){p.etape='retour';p.t=0;p.de=p.pos;}
    }else if(p.etape==='retour'){
      p.t+=dt/.34;const q=doux(p.t),u=borne(p.t);
      p.pos=[mix(p.de[0],LOIN,q)-7*sin(PI*u)*(1-u),mix(p.de[1],PONT,q)-13*sin(PI*u),mix(p.de[2],0,q)+.25*sin(PI*u),0,(p.de[4]||0)*(1-doux(3*u))];
      if(p.t>=1)p.etape='pont';
    }else if(p.etape==='pont'){
      p.pos=[LOIN,PONT,0];
      if(!pousse&&v<330){p.etape='descend';p.t=0;p.de=p.pos;}
    }else{
      const T=.22,frein=e.arret?FREIN:LACHE,f=max(0,v-frein*max(0,T-p.t*T));
      p.t+=dt/T;const q=doux(p.t),vise=min(46,DEBOUT+f*f/(2*frein)/k);
      p.pos=[mix(p.de[0],vise,q),mix(p.de[1],TROTTOIR,q)-5*sin(PI*borne(p.t)),-.16*sin(PI*borne(p.t))];
      if(p.t>=1){p.etape='sol';p.appui=x+p.pos[0]*k*sens;}
    }
  }
  // Entre deux rues, la trottinette file sans que personne ne la conduise.
  function file(e,{dt,distance,sens,vitesse}){
    e.v=vitesse*sens;e.acc*=exp(-dt*6);e.roue+=distance/(ROUE*taille(e.sol||940));
    if(vitesse>330)Object.assign(e.pied,{etape:'pont',pos:[LOIN,PONT,0]});else if(dt>0&&e.pied.etape!=='pont')e.pied.appui=null;
  }

  // --- La posture ------------------------------------------------------------------------------------------------------------
  const MONTE=1.05,DESCEND=.78;
  // Le bassin descend juste assez pour que la jambe la plus basse touche le sol sans se tendre.
  const portee=(p,shift)=>p[1]-sqrt(max(0,191.5**2-(p[0]-shift)**2)),haut=(a,b,k=7)=>{const h=borne(.5+(a-b)/(2*k));return mix(b,a,h)+k*h*(1-h);};
  function corps(e,time=0){
    const v=abs(e.v)/VITESSE,souffle=sin(time*1.9),prise=[...GUIDON];
    if(e.mode==='roule'){
      const loin=e.pied.pos,pres=[PRES,PONT,0],pousse=borne((loin[1]-PONT)/(TROTTOIR-PONT)),shift=mix(1.5,-5,pousse)+5*borne(e.acc,-1,1);
      const lean=mix(.085+.05*v,.05,pousse)+.075*borne(e.acc,-.9,1),hip=haut(155+.45*souffle*(1-v)+.7*v*sin(e.roue*.9),portee(loin,shift));
      return {pres,loin,shift,lean,hip,tete:-.78*lean+.012*souffle*(1-v),dessous:false,mains:{pres:[...prise,1],loin:[...prise,1]},casque:1,tient:0,
        meche:1+9*v+2.4*v*sin(time*9.1)+.8*sin(time*1.3),souleve:3.5*v+1.2*v*sin(time*7.3),roue:e.roue,vitesse:v};
    }
    // Monter, puis la même suite à l'envers pour descendre : le casque, le guidon, le pied.
    const u=e.mode==='descend'?1-borne(e.t/DESCEND):borne(e.t/MONTE),pas=borne((u-.54)/.3),q=doux(pas),sol=e.pied.pos[0];
    const pres=[mix(12,PRES,q)-9*sin(PI*pas),mix(TROTTOIR,PONT,q)-27*sin(PI*pas),.34*sin(PI*pas)*(1-pas)],loin=[mix(DEBOUT,sol,doux(u)),TROTTOIR,0];
    const shift=mix(0,-5,doux((u-.4)/.5)),lean=mix(.006*souffle,.05,doux((u-.3)/.6))+.05*sin(PI*borne(u/.3))*(u<.3);
    const pose=doux(u/.16),leve=doux((u-.16)/.3),guide=doux((u-.6)/.2);
    return {pres,loin,shift,lean,hip:mix(174.6,haut(155,portee(loin,shift)),doux((u-.35)/.5))+.5*souffle,tete:mix(.1*sin(PI*borne(u/.34)),-.039,doux((u-.3)/.5)),dessous:pas<.5,
      // La main la plus proche porte le casque, l'autre tient déjà le guidon.
      mains:{pres:[...prise,max(pose*(1-guide),guide)],loin:[...prise,doux(u/.28)]},casque:leve,tient:1-guide,meche:.6*sin(time*1.3),souleve:0,roue:e.roue,vitesse:0};
  }

  // --- Les dessins -----------------------------------------------------------------------------------------------------------
  const planche={profil:[0,0,345,330],face:[351,0,147,330],borne:[504,0,126,465],potelet:[636,0,42,240],casque:[684,0,292,262]};
  const calme=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  let dessin;
  const image=()=>{if(!dessin){dessin=new Image();dessin.src='assets/trottinettes.webp';}return dessin;};
  const pret=()=>{const i=image();return i.complete&&i.naturalWidth>0;};
  // La nuit, la peinture claire fonce comme le reste de la rue. Une seule planche teintée, refaite quand la lumière change.
  const teinte={cle:0,c:null};
  const nuance=()=>Math.round(12*borne((courant.nuit||0)+.35*(courant.gris||0)));
  function planchePeinte(){
    const n=nuance();if(!n)return image();
    if(teinte.cle!==n){
      teinte.c??=Object.assign(document.createElement('canvas'),{width:image().naturalWidth,height:image().naturalHeight}).getContext('2d');
      const c=teinte.c,{width:w,height:h}=c.canvas,f=n/12;c.globalCompositeOperation='copy';c.drawImage(image(),0,0);
      c.globalCompositeOperation='multiply';c.fillStyle='rgb('+[.47,.49,.66].map(k=>Math.round(255*mix(1,k,f))).join(' ')+')';c.fillRect(0,0,w,h);
      c.globalCompositeOperation='destination-in';c.drawImage(image(),0,0);teinte.cle=n;
    }
    return teinte.c.canvas;
  }
  // Tant que la planche n'est pas arrivée, on ne dessine rien : une toile vide bloquerait le jeu.
  const morceau=(c,nom,x,y,l,h)=>{if(!pret())return;const [a,b,w,t]=planche[nom];c.drawImage(planchePeinte(),a,b,w,t,x,y,l??w,h??t);};
  // Le casque, posé sur la tête de Hana ou accroché au guidon. Son milieu est celui de la tête.
  const CASQUE=.24/(3*.34);
  function casque(c,x,y,r,k=1){c.save();c.translate(x,y);c.rotate(r);c.scale(-k,k);morceau(c,'casque',-32.7,-34.3,292*CASQUE,262*CASQUE);c.restore();}
  // Les vis des roues tournent, puis se fondent en un cercle quand elle va vite.
  let jantes;
  function roues(c,angle,v){
    jantes??=[[43.5,292.5,'M35 290L43 284L68 281L76 300L43 301Z'],[308.7,292.5,'M293 252H308L317 288L316 301L305 303L299 298Z']].map(([x,y,d])=>{const p=new Path2D('M'+(x+23)+' '+y+'A23 23 0 1 0 '+(x-23)+' '+y+'A23 23 0 1 0 '+(x+23)+' '+y+'Z');p.addPath(new Path2D(d));return [x,y,p];});
    const net=1-doux((v-.12)/.3);
    for(const [x,y,zone] of jantes){
      c.save();c.clip(zone,'evenodd');c.translate(x,y);
      if(net<1){c.globalAlpha=.5*(1-net);c.strokeStyle='#a6a3a0';c.lineWidth=4.5;c.beginPath();c.arc(0,0,16.5,0,tau);c.stroke();}
      if(net>0){c.globalAlpha=net;for(let i=0;i<5;i++){const a=angle+i*tau/5;c.fillStyle='#17161a';c.beginPath();c.ellipse(16.5*cos(a),16.5*sin(a),5.4,3,a+PI/2,0,tau);c.fill();c.fillStyle='#b5b0aa';c.beginPath();c.ellipse(16.5*cos(a)-.5,16.5*sin(a)-.7,3.7,1.7,a+PI/2,0,tau);c.fill();}}
      c.restore();
    }
  }
  // La trottinette de profil, dans l'espace du corps de Hana.
  function profil(c,{roue=0,vitesse=0}={}){
    if(!pret())return;
    c.save();c.translate(0,399);c.scale(CORPS,CORPS);c.translate(-ANCRE,-330);morceau(c,'profil',0,0);roues(c,roue,vitesse);c.restore();
  }
  // Seule, elle passe par le même chemin que les personnes : même lumière, même ombre, même reflet que quand Hana est dessus.
  const toiles={};
  function toile(nom){
    const n=nuance();if(toiles[nom]?.nuance===n)return toiles[nom];if(!pret())return null;
    const t=document.createElement('canvas'),c=t.getContext('2d'),[,,w,h]=planche[nom],marge=nom==='profil'||nom==='face'?30:0;
    t.width=w+2*marge;t.height=h;t.pied=nom==='profil'?ANCRE+marge:nom==='face'?70+marge:w/2;c.imageSmoothingQuality='high';morceau(c,nom,marge,0);
    // Le casque attend au guidon.
    if(nom==='profil')casque(c,t.pied+CROCHET[0]/CORPS,h-(399-CROCHET[1])/CORPS,CROCHET[2],1/CORPS);
    if(nom==='face'){c.translate(marge+121,58);c.scale(.8,1);casque(c,0,0,CROCHET[2],1/CORPS);}
    t.nuance=n;return toiles[nom]=t;
  }
  // Ce qui touche le sol : le milieu et la demi-largeur, pour l'ombre.
  const assise=(nom,y)=>({profil:[19*CORPS/.8384*.5,60],face:[2,24],borne:[0,29],potelet:[0,10]}[nom]).map(n=>n*taille(y));
  function objet(c,nom,x,y,sens=1,large=1){
    const t=toile(nom);if(!t)return;
    window.KoreaStreetLife.figure(c,'hana',0,x,y,t.height*PX*taille(y),sens*large,0,0,{portrait:t,poseBox:[0,0,t.width,t.height,t.pied],assise:assise(nom,y)});
  }
  // De trois quarts à la borne, de profil au bord du trottoir. tour : 0, elle est rangée. 1, elle est prête à rouler.
  function tournante(c,x,y,sens,tour){
    const u=borne(tour);if(u<=0)return objet(c,'face',x,y,-sens);if(u>=1)return objet(c,'profil',x,y,sens);
    const f=doux((u-.45)/.1);c.save();
    if(f<1){c.globalAlpha=1-f*f;objet(c,'face',x,y,-sens,1+.35*u);}
    if(f>0){c.globalAlpha=1-(1-f)**2;objet(c,'profil',x,y,sens,mix(.42,1,doux(u)));}
    c.restore();
  }

  // --- La borne --------------------------------------------------------------------------------------------------------------
  // Le marquage est peint à plat : ses traits partent vers le même point que les joints des dalles.
  const HORIZON=659;
  function marquage(c,b,milieu,l){
    const X=(x,y)=>milieu+(x-milieu)*(y-HORIZON)/(RANG-HORIZON),[loin,pres]=[860,876],bords=[0,1,2,3].map(i=>b.places[0]+b.cote*(PLACE/2-PLACE*i));
    const pan=(a,d,y0,y1)=>{c.beginPath();c.moveTo(X(a,y0),y0);c.lineTo(X(d,y0),y0);c.lineTo(X(d,y1),y1);c.lineTo(X(a,y1),y1);c.closePath();c.fill();};
    const ombre=1-.62*l.night-.16*l.over,ton=(r,g,bl)=>'rgb('+[r,g,bl].map((n,i)=>Math.round(n*(ombre+(i===2?.1*l.night:0)))).join(' ')+')';
    c.save();c.globalAlpha=.72;c.fillStyle=ton(48,124,121);pan(min(...bords),max(...bords),loin,pres);
    c.globalAlpha=.86;c.fillStyle=ton(236,240,234);for(const x of bords)pan(x-1.6,x+1.6,loin,pres);pan(min(...bords)-1.6,max(...bords)+1.6,loin,loin+1.1);
    c.restore();
  }
  // L'écran n'a que des images : une trottinette qui roule, les ondes du paiement, puis la coche.
  function ecran(c,b,t,l,etat){
    const e=taille(KIOSQUE)*PX,nuit=borne(l.night+.4*l.over);
    c.save();c.translate(b.kiosque,KIOSQUE);c.scale(e,e);c.translate(-63,-465);
    // Le nom s'éclaire le soir.
    if(nuit>.03){c.save();c.globalCompositeOperation='screen';c.globalAlpha=.55*nuit;const [a,d]=planche.borne;c.drawImage(image(),a+10,d+12,106,124,10,12,106,124);c.restore();}
    c.beginPath();c.roundRect(28,153,70,99,4);c.clip();
    const g=c.createLinearGradient(0,153,0,252);g.addColorStop(0,'#123c46');g.addColorStop(1,'#0c2530');c.fillStyle=g;c.globalAlpha=.94;c.fillRect(28,153,70,99);c.globalAlpha=1;
    c.lineCap=c.lineJoin='round';c.strokeStyle='#8ff3e4';c.fillStyle='#8ff3e4';
    if(etat==='ok'){
      c.fillStyle='#2fbf8f';c.beginPath();c.arc(63,202,25,0,tau);c.fill();c.strokeStyle='#f3fffb';c.lineWidth=6.5;c.beginPath();c.moveTo(51,203);c.lineTo(60,212);c.lineTo(76,192);c.stroke();
    }else if(etat==='lit'){
      for(let i=0;i<3;i++){c.globalAlpha=.25+.75*doux(1-abs(((t*2.2-i*.33)%1+1)%1-.5)*2);c.lineWidth=5;c.beginPath();c.arc(63,222,13+i*12,-PI*.78,-PI*.22);c.stroke();}
      c.globalAlpha=1;c.beginPath();c.arc(63,222,4.5,0,tau);c.fill();
    }else{
      const x=calme.matches?63:28+((t*.27)%1)*130-30,cahot=calme.matches?0:sin(t*17)*.5;
      c.lineWidth=2;c.globalAlpha=.35;c.beginPath();c.moveTo(28,216);c.lineTo(98,216);c.stroke();
      for(let i=0;i<4;i++){const u=calme.matches?i*.25:1-((t*.9+i*.25)%1);c.beginPath();c.moveTo(28+u*82,224);c.lineTo(36+u*82,224);c.stroke();}
      c.globalAlpha=1;c.lineWidth=3.2;c.beginPath();c.moveTo(x-15,208+cahot);c.lineTo(x+10,208+cahot);c.lineTo(x+4,180+cahot);c.moveTo(x-1,180+cahot);c.lineTo(x+7,179+cahot);c.stroke();
      for(const d of [-15,12]){c.beginPath();c.arc(x+d,211,4.4,0,tau);c.stroke();}
      // La batterie de la trottinette qui attend.
      c.globalAlpha=.85;c.lineWidth=2;c.strokeRect(52,234,20,9);c.fillRect(54,236,16*(.55+.45*doux(calme.matches?1:(t*.4)%1.6)),5);c.fillRect(73,236.5,2.5,4);
    }
    c.restore();
    if(nuit>.03)window.HongdaeWeather.halo(c,b.kiosque,KIOSQUE-118*taille(KIOSQUE),58,70,'#6fdccf',.2*nuit);
  }
  // Ce que montre la borne : les trottinettes rangées, sans celle que Hana a prise.
  let courant={ecart:0,voie:0,x:-9999,v:0,mode:'pied'},ecranDe=null;
  const visible=(x,r,cam,view)=>x>cam-r&&x<cam+view+r;
  // plan : le sol d'abord, puis les objets, triés avec les passants dans la grande rue.
  function peintSol(c,lieu,cam,view,l){const b=bornes[lieu];if(b&&visible(b.x,190,cam,view)&&pret())marquage(c,b,cam+view/2,l);}
  function peintBorne(c,lieu,cam,view,l,ajoute=(y,d)=>d()){
    const b=bornes[lieu];if(!b||!visible(b.x,230,cam,view)||!pret())return;
    ajoute(KIOSQUE,()=>{objet(c,'borne',b.kiosque,KIOSQUE);ecran(c,b,l.time,l,ecranDe?.lieu===lieu?ecranDe.etat:null);});
    b.places.forEach((x,i)=>{
      if(!(courant.rangees?.[lieu]||garnie())[i])return;
      ajoute(RANG,()=>{objet(c,'face',x,RANG,-b.sens);temoin(c,x,RANG,l,i);});
    });
    ajoute(RANG+5,()=>objet(c,'potelet',b.x-b.cote*131,RANG+5));
  }
  // Une petite lumière verte : cette trottinette est libre.
  function temoin(c,x,y,l,i){
    const e=taille(y),a=(.35+.65*l.night)*(calme.matches?.8:.62+.38*sin(l.time*1.7+i*2));c.save();c.globalAlpha=a;c.fillStyle='#8dffc0';c.beginPath();c.arc(x-2*e,y-124*e,1.7*e,0,tau);c.fill();c.restore();
    if(l.night>.1)window.HongdaeWeather.halo(c,x-2*e,y-124*e,11,11,'#7dffb4',.45*a*l.night);
  }
  // Celle que Hana a laissée, ou celle qui sort de la borne. Toujours au bord du trottoir, donc devant elle.
  // devant : seulement si elle est plus près de nous que Hana, ou seulement si elle est derrière.
  function peintGaree(c,lieu,cam,view,devant){
    const g=courant.garee;if(!g||g.scene!==lieu||!visible(g.x,120,cam,view)||devant!==undefined&&garee(lieu)>courant.pied!==devant)return;
    tournante(c,g.x,g.y??VOIES[lieu],g.sens,g.tour??1);
  }
  const garee=lieu=>courant.garee?.scene===lieu?courant.garee.y??VOIES[lieu]:null;
  // Le phare et le feu arrière, quand la nuit tombe.
  function phares(c,x,y,sens,l,v){
    const n=borne(l.night+.5*l.over);if(n<.05)return;
    const e=taille(y)*PX,W=window.HongdaeWeather,X=u=>x+sens*(u-ANCRE)*e,Y=u=>y-(330-u)*e;
    W.halo(c,X(243),Y(21),26,22,'#fff0cf',.62*n);W.halo(c,X(243)+sens*150,y-2,150,13,'#ffe9bd',.3*n);
    W.halo(c,X(9),Y(264),v<0?24:15,v<0?17:11,'#ff4b3a',(v<0?.75:.42)*n);
  }

  // --- Les autres ------------------------------------------------------------------------------------------------------------
  // Un passant qui marche au bord du trottoir s'écarte devant la trottinette, et contourne celle qui est garée.
  function ecarte(lieu,x,y){
    const voie=VOIES[lieu];if(!voie)return y;let f=y;
    if(courant.voie>.001){
      const devant=(x-courant.x)*(sign(courant.v)||1),v=abs(courant.v),pres=devant>0?1-doux((devant-90-.28*v)/(130+.5*v)):1-doux((-devant-80)/170);
      f=mix(f,min(f,voie-26),pres*courant.voie);
    }
    const g=courant.garee;if(g&&g.scene===lieu&&(g.tour??1)>=1)f=mix(f,min(f,voie-24),1-doux((abs(x-g.x)-85)/110));
    // Devant la borne, on s'arrête un pas plus loin que les roues.
    const b=bornes[lieu];if(b)f=mix(f,max(f,RANG+20),1-doux((abs(x-b.x)-125)/90));
    return f;
  }
  window.KoreaTrottinette={VOIES,RANG,KIOSQUE,PLACE,bornes,garnie,pres,limites,permis,VITESSE,FREIN,LACHE,MONTE,DESCEND,SOL,METRE,PX,CORPS,ANCRE,GUIDON,PONT,TROTTOIR,CROCHET,planche,taille,
    creer,attache,conduit,file,corps,image,pret,assise,profil,casque,peintSol,peintBorne,peintGaree,garee,phares,ecarte,
    // game.js dit à chaque image où en est Hana : les rues, les passants et la borne suivent.
    get courant(){return courant;},set courant(n){courant=n;},set ecran(n){ecranDe=n;}};
})();
