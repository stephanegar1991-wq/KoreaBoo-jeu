// La fête au Playground : ce qui est monté sur la place, quel jour, et qui est là le grand soir.
// Ce que Hana a choisi (bannière, bouquets, lanternes, costume) et les gens qu'elle a invités se voient ici, avant le spectacle.
// Tout est en mètres et passe par les outils de playground.js : une seule règle donne la taille, la hauteur et la vitesse.
(() => {
  'use strict';
  const {sin,cos,min,max,PI,round}=Math,{k,pied,vu,monde,scene,METRE,LIGNE,outils}=window.KoreaPlayground;
  const {ton,pose,barre,ombre,socle,eclaire,nappe,trace,loin,vent}=outils;
  const MILIEU=scene.x+scene.l/2;

  // --- Où en est la fête ----------------------------------------------------------------------------
  // jour : 1 = J-3, 4 = le grand soir. missions : combien sont terminées. choix : donné par chapitre.js.
  let choix={},jour=1,missions=0;
  const prepare=(c,j)=>{choix=c;jour=j;},avance=n=>{missions=n;};
  // La scène se monte à J-2, les caisses disparaissent à J-1, le stand ouvre quand les fleurs et la bannière sont prêtes.
  // Après le festival, la scène reste montée : Hana peut y revivre le spectacle.
  function etat(){
    const montee=missions>=5&&jour>=2;
    return {jour,choix,montee,caisses:montee&&jour===2,stand:montee&&missions>=7,soir:missions>=10&&jour>=4&&!choix.fini};
  }

  // --- Les mesures ----------------------------------------------------------------------------------
  // Le portique de lumières tient sous la toile, au fond du plancher du haut. Son dessin est assemblé une seule fois.
  const COTES=[227,229],TRAVEE=254,DESSIN=[COTES[0]+3*TRAVEE+COTES[1],411];
  const portique={l:9.2,x:MILIEU-4.6,z:scene.z+4.1,h:scene.haut,t:9.2*DESSIN[1]/DESSIN[0]};
  const pas=portique.l/DESSIN[0],lampes=[184,271,437,525,691,779,945,1034].map(x=>[portique.x+x*pas,portique.h+portique.t-82*pas,portique.z-.05]);
  // Chacune a sa place, la même que pendant le spectacle. Au milieu, celle de Hana reste libre.
  const troupe=[['Ji-won',.158],['Hye-jin',.842],['Na-ri',.272],['So-yeon',.728],['Yu-jin',.615]].map(([nom,u],i)=>[nom,portique.x+u*portique.l,scene.z+(i>1?1.9:2.2)]);
  // Les poteaux des guirlandes, de part et d'autre de la scène : jamais devant elle.
  const poteaux=[[-11.9,4.5],[-7.3,4.7],[7.75,4.7],[11.5,4.7],[18.1,4.7],[23,4.7]],ATTACHE=3.36;
  const mats=[[scene.x+.4,3.72,scene.z+1.5],[scene.x+scene.l-.5,3.72,scene.z+1.5]];
  const haut=i=>[poteaux[i][0],ATTACHE,poteaux[i][1]];
  const fils=[[haut(0),haut(1),.62],[haut(1),mats[0],.2],[mats[1],haut(2),.2],[haut(2),haut(3),.66],[haut(3),haut(4),.56],[haut(4),haut(5),.66]];
  // Le stand est entre les toilettes et le centre de création : l'entrée de chacun reste dégagée.
  const stand={x:12.9,z:5.7,l:3.4};
  const fanions=[[-6.72,3.8],[6.52,3.8]];

  // --- Le public ------------------------------------------------------------------------------------
  // [dessin, X, z, taille, tenue]. Le milieu reste dégagé : c'est par là que Hana rejoint la troupe.
  // Les premiers viennent toujours, les suivants quand le quartier a envie de venir (la ferveur). Personne ne se voit en double.
  const foule=[
    ['denim',-5.8,4.2,1.77,{dye:1,hair:3,skin:0}],['olive',5.9,3.6,1.73,{dye:2,hair:1,skin:0}],['lilac',-6.3,3.5,1.66,{dye:4,hair:2,skin:0}],
    ['rose',7.8,4,1.64,{dye:3,hair:4,skin:0}],['tan',-7.4,4.3,1.75,{dye:2,hair:0,skin:1}],['denim',6.7,2.5,1.78,{dye:4,hair:1,skin:0}],
    ['coal',-5.5,2.5,1.78,{dye:5,hair:1,skin:0}],['lilac',8.7,3.2,1.65,{dye:1,hair:4,skin:0}],['rose',-8.2,3.4,1.67,{dye:2,hair:0,skin:1}],
    ['tan',7.7,2.1,1.76,{dye:5,hair:2,skin:0}],['sage',-6.9,2.1,1.68,{dye:3,hair:3,skin:0}],['coal',9.7,2.5,1.79,{dye:1,hair:4,skin:0}],
    ['denim',-9.1,2.6,1.75,{dye:5,hair:0,skin:1}],['rose',10.7,3.4,1.66,{dye:4,hair:2,skin:0}],['olive',-10.1,3.3,1.71,{dye:5,hair:4,skin:0}],
    ['sage',11.6,2.4,1.67,{dye:5,hair:0,skin:0}],['tan',-10.9,2.3,1.77,{dye:3,hair:1,skin:0}]
  ];
  // Deux curieux regardent le stand.
  const badauds=[['olive',13.6,5,1.7,{dye:3,hair:3,skin:0}],['sage',15.1,4.9,1.66,{dye:4,hair:1,skin:0}]];
  // Les gens du quartier qui ont promis de venir : au premier rang, contre la scène. Chacun garde son propre dessin.
  const promis=[
    {qui:'yuna',X:-1.6,z:3.9},{qui:'bomi',X:3.7,z:4.1},{qui:'jiyoon',X:4.8,z:4.5},
    {qui:'baek',X:-2.5,z:4.7,si:c=>c.invites?.includes('baek')},{qui:'haeun',X:-3.4,z:4.2,si:c=>c.invites?.includes('haeun')},{qui:'sora',X:2.8,z:4.7,si:c=>c.invites?.includes('sora')},
    {qui:'eun',X:-5,z:4.7,si:c=>c.faits?.includes('invitations')},{qui:'taeho',X:6.8,z:4.7,si:c=>c.faits?.includes('tapis')}
  ];
  const venus=()=>promis.filter(p=>!p.si||p.si(choix));
  // Après la danse, ils sont tous devant la scène : plus personne n'est chez soi jusqu'au lendemain.
  // Avant la danse, leurs portes restent ouvertes : Hana peut encore finir une mission, offrir un cadeau ou s'entraîner.
  const parti=qui=>!!choix.danse&&etat().soir&&(qui==='troupe'||venus().some(p=>p.qui===qui));
  // Combien de passants s'arrêtent, selon la ferveur : de neuf à tous.
  const combien=(ferveur=0)=>9+round((foule.length-9)*min(1,max(0,(ferveur-20)/45)));

  // --- Les dessins ----------------------------------------------------------------------------------
  // Tout vient de la planche du festival et des choix de Hana, réunis sur une toile : elle suit la lumière du parc comme le reste.
  const boites={portique:[0,0,...DESSIN],rideau:[1222,0,300,411],stand:[0,415,635,497],poteau:[640,415,76,467],caisses:[720,415,142,100],ampli:[866,415,107,97],
    lanterne0:[720,520,50,57],lanterne1:[775,520,50,54],lanterne2:[830,520,50,54],bouquet0:[720,585,150,220],bouquet1:[875,585,150,220],bouquet2:[1030,585,150,220],banniere:[1190,415,250,262]};
  let cle='';
  function atlas(){
    const {mot,encre,bouquets,ruban}=choix,neuve=[mot,encre,bouquets,ruban].join('/');
    if(cle===neuve&&cle)return true;
    const src=window.HongdaeDistrict?.stageArt?.();if(!src)return false;
    const a=document.createElement('canvas');a.width=1524;a.height=914;
    const c=a.getContext('2d'),colle=(x,y,w,h,u,v)=>c.drawImage(src,x,y,w,h,u,v,w,h);
    // Les deux montants avec leurs rideaux et leurs enceintes, sans le plancher de la planche.
    for(const [x,w,u,p,q] of [[31,COTES[0],0,50,101],[512,COTES[1],DESSIN[0]-COTES[1],617,103]]){
      c.save();c.beginPath();c.rect(u,0,w,379);c.rect(u+p-x,379,q,33);c.clip();colle(x,13,w,411,u,0);c.restore();
    }
    // Entre les deux, la même travée, retournée une fois sur deux : les barres se rejoignent toujours.
    for(let i=0;i<3;i++){c.save();c.translate(COTES[0]+TRAVEE*(i+i%2),0);c.scale(i%2?-1:1,1);c.drawImage(src,258,13,TRAVEE,112,0,0,TRAVEE,112);c.restore();}
    // La toile de fond : le même bleu nuit et le même violet que pendant le spectacle, en plis souples.
    {const [x,y,w,h]=boites.rideau,g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#1b2a58');g.addColorStop(1,'#41265f');c.fillStyle=g;c.fillRect(x,y,w,h);
      for(let i=0;i<w;i++){const s=sin(i*.21)+.5*sin(i*.087+1);c.fillStyle=s>0?`rgba(150,140,220,${(.13*s).toFixed(3)})`:`rgba(6,6,26,${(-.26*s).toFixed(3)})`;c.fillRect(x+i,y,1,h);}}
    colle(840,512,635,497,0,415);colle(27,533,76,467,640,415);colle(1250,299,142,100,720,415);colle(1132,303,107,97,866,415);
    for(const [i,x,y,h] of [[0,99,590,57],[1,189,627,54],[2,284,650,54]]){
      const [u,v]=boites['lanterne'+i];c.save();c.beginPath();c.ellipse(u+25,v+h/2,25,h/2,0,0,7);c.clip();colle(x,y,50,h,u,v);c.restore();
    }
    const S=window.KoreaScene;
    if(bouquets)bouquets.forEach((f,i)=>{if(f){const [x,y,w,h]=boites['bouquet'+i];S.bouquet(c,f,ruban,x+w/2,y+h-8,206,0);}});
    if(mot){const [x,y,w]=boites.banniere;S.banniere(c,mot,encre,x+w/2,y+8,214,0);}
    outils.ajoute('fete',a,boites,soiree(a));cle=neuve;return true;
  }
  // Le soir, ce qui est sur la scène reste éclairé : les projecteurs sont juste au-dessus. Le stand a sa lampe, les lanternes brillent.
  const encresSoir={portique:'#b7a6c4',rideau:'#a996d2',stand:'#b89c9a',poteau:'#5d6590',caisses:'#a08fae',ampli:'#a08fae',lanterne:'#ffe6cc',bouquet:'#d2bccb',banniere:'#ecd6c4'};
  function soiree(jour){
    const a=document.createElement('canvas'),c=a.getContext('2d');a.width=jour.width;a.height=jour.height;c.drawImage(jour,0,0);c.globalCompositeOperation='multiply';
    for(const [nom,[x,y,w,h]] of Object.entries(boites)){c.fillStyle=encresSoir[nom.replace(/\d/,'')];c.fillRect(x-2,y-2,w+4,h+4);}
    c.globalCompositeOperation='destination-in';c.drawImage(jour,0,0);return a;
  }
  // Ce qu'il faut avoir chargé avant de monter sur la place, le grand soir.
  function resources(){
    if(!etat().soir)return [];
    return [...window.KoreaScene.preparer(choix.costume),...venus().map(p=>window.KoreaCommercants.image(p.qui))];
  }
  // Les tenues du public se préparent une par une, avant d'être vues.
  let image=0;
  function habille(){if(etat().soir&&++image%6===0)for(const [qui,,,,tenue] of [...foule,...badauds])if(!faites.has(qui+tenue.dye+tenue.hair)){if(window.KoreaStreetLife.tenue(qui,tenue))faites.add(qui+tenue.dye+tenue.hair);return;}}
  const faites=new Set();

  // --- La scène --------------------------------------------------------------------------------------
  // Après le plancher, avant les danseurs : la toile de fond, la bannière, puis le portique et ses projecteurs.
  function fond(v){
    const e=etat();if(!e.montee||!atlas())return;
    const p=portique;
    pose(v,'fete','rideau',p.x+.35,p.h,p.z+.14,p.l-.7,{t:p.t-.3});
    if(e.soir)eclaire(v,MILIEU,p.h+1.7,p.z,4.6,teintes()[0],.34+.07*sin(v.t*1.1));
    // Deux bannières, comme pendant le spectacle : Hana, au centre, ne cachera jamais le mot choisi.
    if(choix.mot)for(const u of [-1.64,1.64])pose(v,'fete','banniere',MILIEU+u-.58,2.18,p.z-.02,1.16);
    pose(v,'fete','portique',p.x,p.h,p.z,p.l,{t:p.t});
    if(v.lueur>.02)for(const [i,[X,h,z]] of lampes.entries())eclaire(v,X,h,z,.42,'#ffe2ae',v.lueur*(.7+.1*sin(v.t*1.3+i*1.7)));
    if(!e.caisses)return;
    // À J-2, tout n'est pas encore déballé. Rien devant ceux qui répètent.
    for(const [nom,X,h,z,l] of [['caisses',-5.7,scene.bas,scene.z+.7,1.03],['ampli',5.75,scene.bas,scene.z+.7,.78],['caisses',-1.4,0,scene.z-.45,1.03]]){socle(v,X,l,z,.34,.3,h);pose(v,'fete',nom,X,h,z,l);}
  }
  const teintes=()=>window.KoreaScene.faisceaux[choix.costume]||window.KoreaScene.faisceaux['lune-mystique'];
  // Un faisceau part d'un projecteur et s'arrête sur le plancher.
  function faisceau(v,i,X,z,couleur,force){
    const [x0,h,z0]=lampes[i],a=vu(x0,z0,v.eye),b=vu(X,z,v.eye),y=pied(h,z0),sol=pied(scene.haut,z);if(loin(v,min(a,b)-90,max(a,b)+90))return;
    window.HongdaeWeather.shaft(v.c,a,y,b-a,sol-y,86,couleur,force);
    window.HongdaeWeather.halo(v.c,b,sol,70,9,couleur,force*.8);
  }
  // Devant les danseurs : les lumières, puis les bouquets au bord du plancher du bas.
  function devantScene(v,repetition){
    const e=etat();if(!e.montee||!atlas())return;
    const encres=teintes(),z=scene.z+2.2;
    if(e.soir)for(const [j,i] of [0,2,5,7].entries())faisceau(v,i,MILIEU+(j-1.5)*1.7+1.5*sin(v.t*(.5+.09*j)+j*1.9),z,encres[j%encres.length],.5*max(.25,v.lueur));
    else if(repetition&&v.lueur>.05)for(const [i,X] of [[2,MILIEU-1.9],[5,MILIEU+1.3]])faisceau(v,i,X,z,'#ffd79a',.34*v.lueur);
    if(choix.bouquets)for(const [i,X,l] of [[0,-2.05,.66],[1,MILIEU-.23,.46],[2,2.4,.66]])if(choix.bouquets[i])pose(v,'fete','bouquet'+i,X,scene.bas,scene.z+.42,l);
  }
  // La troupe en costume attend Hana. Chacune se balance à son rythme. Sans costume choisi, elles gardent leurs habits.
  function danseuses(v){
    if(!etat().soir)return false;
    const S=window.KoreaScene,{c}=v;
    for(const [i,[nom,X,z]] of troupe.entries()){
      const x=vu(X,z,v.eye),H=1.7*k(z)*METRE;if(loin(v,x-90,x+90))continue;
      S.danseuse(c,nom,x,pied(scene.haut,z),H,.016*sin(v.t*(1.3+.13*i)+i*1.9),1-.006*(1+sin(v.t*2.1+i)),0,0,choix.costume);
    }
    // Seo-jin attend au bord du plancher, du côté des marches.
    const z=scene.z+.7,x=vu(-4.15,z,v.eye);
    S.danseuse(c,'Seo-jin',x,pied(scene.bas,z),1.7*k(z)*METRE,.012*sin(v.t*1.1),1-.005*(1+sin(v.t*1.8)));
    return true;
  }

  // --- La place ---------------------------------------------------------------------------------------
  const FANIONS=[[36,124,121],[255,238,206],[232,150,172],[229,192,116]],AMPOULES=['#ffa44c','#ffe6ab','#8fe6d6','#ffcb72'];
  // Un fil entre deux points : il pend sous son poids. Dessous, des ampoules, des fanions et, si Hana les a choisies, des lanternes.
  function fil(v,[X0,h0,z0],[X1,h1,z1],creux){
    const long=Math.hypot(X1-X0,z1-z0),a=vu(X0,z0,v.eye),b=vu(X1,z1,v.eye);if(loin(v,min(a,b)-20,max(a,b)+20))return;
    const {c}=v,place=u=>[X0+(X1-X0)*u,h0+(h1-h0)*u-creux*4*u*(1-u),z0+(z1-z0)*u],vers=u=>{const [X,h,z]=place(u);return [vu(X,z,v.eye),pied(h,z),k(z)*METRE];};
    const ligne=[];for(let i=0;i<=22;i++)ligne.push(place(i/22));barre(v,ligne,ton(v,[74,62,60]),.022);
    const n=max(3,round(long/.46));
    c.save();
    for(let i=1;i<n;i++){
      const u=(i-.5)/(n-1),[x,y,e]=vers(u),g=.16*vent(X0*90+i*30,v.t,v.l);
      // Les ampoules juste au-dessus gardent un peu de couleur aux fanions, même la nuit.
      c.fillStyle=ton(v,FANIONS[i%4],1+.75*v.lueur*v.h.ombre);c.beginPath();c.moveTo(x-.12*e,y+.02*e);c.lineTo(x+.12*e,y+.02*e);c.lineTo(x+g*.12*e,y+.31*e);c.closePath();c.fill();
    }
    c.restore();
    for(let i=1;i<n;i++){
      const u=i/n,[X,h,z]=place(u),[x,y,e]=vers(u);
      c.fillStyle=v.lueur>.05?'#fff0cd':ton(v,[236,228,206]);c.beginPath();c.ellipse(x,y+.07*e,.034*e,.046*e,0,0,7);c.fill();
      if(v.lueur>.05)eclaire(v,X,h-.07,z,.42,AMPOULES[i%4],v.lueur*(.6+.12*sin(v.t*1.6+i*2.3)));
    }
    if(choix.lanternes)for(let i=0,m=max(1,round(long/1.45));i<m;i++){
      const u=(i+.5)/m,[X,h,z]=place(u),g=.05*vent(X*90,v.t,v.l);
      pose(v,'fete','lanterne'+i%3,X-.2+g,h-.52,z,.4);if(v.lueur>.05)eclaire(v,X+g,h-.3,z,.72,['#ff9a4a','#66d8c4','#ffdf9a'][i%3],.6*v.lueur);
    }
  }
  // Le stand a un mètre et quelques de profondeur : du côté d'où l'on arrive, on voit le bout de la table, la pente de la toile et le poteau du fond.
  function flancStand(v){
    const {x,l,z}=stand,fond=z+1.15,gauche=vu(x+l/2,z,v.eye)>v.eye,X=gauche?x+.17:x+l-.17,A=x+l*.51,T=(h,f)=>ton(v,h,f);if(loin(v,vu(x-1,z,v.eye),vu(x+l+1,z,v.eye)))return;
    ombre(v,X,(z+fond)/2,.5,.22);barre(v,[[X,0,fond],[X,2.12,fond]],T([112,78,50],.9),.06);
    trace(v,[[X,0,z],[X,0,fond],[X,.68,fond],[X,.68,z]],T([244,220,184],gauche?.9:.8));
    const B=X+(A-X)*.5;trace(v,[[B,2.3,z],[B,2.3,fond],[A,2.64,fond],[A,2.64,z]],T([250,234,208],gauche?1:.92));trace(v,[[X,2.12,z],[X,2.12,fond],[B,2.3,fond],[B,2.3,z]],T([250,234,208],gauche?.97:.89));
    trace(v,[[X,1.98,z],[X,1.98,fond],[X,2.16,fond],[X,2.16,z]],T([244,222,188],gauche?.86:.78));
  }
  function place(v){
    const e=etat();if(!e.montee||!atlas())return;
    if(e.stand){
      flancStand(v);socle(v,stand.x+.1,stand.l-.2,stand.z,.42,.6);pose(v,'fete','stand',stand.x,0,stand.z,stand.l);
      if(v.lueur>.02){eclaire(v,stand.x+1.7,1.6,stand.z,2.1,'#ffc27a',.5*v.lueur);nappe(v,stand.x+1.7,stand.z-.5,2.2,'#ffc27a',.5*v.lueur);}
    }
    for(const f of fils)fil(v,...f);
    for(const [X,z] of poteaux){ombre(v,X,z,.4,.3);pose(v,'fete','poteau',X-.29,0,z,.58,{t:3.6});}
  }
  // Le grand soir, tout le quartier est là. Personne ne se place devant le milieu de la scène.
  const encre=v=>({alpha:.2*v.l.night+.06*v.l.over,color:'#332a58'});
  function gens(v,ground){
    const e=etat();if(!e.soir)return;
    const L=window.KoreaStreetLife,liste=[...foule.slice(0,combien(choix.ferveur)).map((p,i)=>[...p,i]),...badauds.map((p,i)=>[...p,40+i])].map(([qui,X,z,t,tenue,i])=>({i,qui,X,z,t,tenue})).concat(venus().map((p,i)=>({...p,i,t:1.68,nom:true}))).sort((a,b)=>b.z-a.z);
    const temps=v.t*112/60,pluie=v.l.umbrellaWet>.02;
    for(const p of liste){
      const x=vu(p.X,p.z,v.eye),H=p.t*k(p.z)*METRE,y=pied(0,p.z);if(loin(v,x-80,x+80))continue;
      const dir=p.X>13||p.X<MILIEU?1:-1,b=temps*PI-p.i*.23-(p.nom?.6:0),{c}=v;
      // Sous la pluie, chacun ouvre son parapluie et reste. Le premier rang est à l'abri de la toile.
      if(pluie&&!p.nom){
        const portrait=L.tenue(p.qui,p.tenue);L.marcheur(c,'foule'+p.i,p.qui,x,y,H,dir,{portrait,...L.manche({rain:{id:p.i%4,amount:1}},p.tenue),...encre(v)},{bouge:false,lean:.012*sin(b)});
        window.KoreaPassants?.vu('foule'+p.i,x,ground+y-LIGNE,H,{key:p.qui,image:portrait});continue;
      }
      ombre(v,p.X,p.z,.32,.28);c.save();c.translate(0,y);
      if(p.nom){
        window.KoreaPassants?.vu('invite'+p.i,x,ground+y-LIGNE,H,null);
        window.KoreaCommercants.dessine(c,p.qui,x,0,H,dir,encre(v),{souffle:sin(v.t*1.78+p.i),hanche:.016*sin(b),epaule:-.01*sin(b-.5),penche:.012,tete:.004*sin(b)});
      }else{
        const portrait=L.tenue(p.qui,p.tenue);
        window.KoreaPassants?.vu('foule'+p.i,x,ground+y-LIGNE,H,{key:p.qui,image:portrait});
        L.groove(c,p.qui,x,0,H,dir,b,{portrait,nom:'foule'+p.i,...encre(v)});
      }
      c.restore();
    }
  }

  // --- Vu d'en bas ------------------------------------------------------------------------------------
  // Deux faisceaux montent de la scène dans le ciel : du pied de l'escalier, on sait où aller.
  function appel(v,X,h,z,force=.4){
    if(!etat().soir||v.lueur<.05)return;
    const {c}=v,encres=teintes();
    // La toile rougeoie par-dessous, puis les faisceaux se croisent au-dessus d'elle.
    eclaire(v,X,h-1.2,z,7,encres[0],.5*force*v.lueur);
    for(const s of [-1,1]){c.save();c.translate(vu(X+s*2.2,z,v.eye),pied(h-.6,z));c.rotate(PI+s*.34+.22*sin(v.t*.42+s));window.HongdaeWeather.shaft(c,0,0,0,900,190,encres[s>0?0:1],force*v.lueur);c.restore();}
  }
  // Au pied de l'escalier, deux fanions du festival. Le même dessin que dans la grande rue.
  function entree(v){
    if(!etat().montee)return;
    // Le lampadaire est juste à côté : le soir, on lit encore les fanions.
    const {c}=v,clair=1+1.15*v.lueur*v.h.ombre,ton=(o,encre,f=1)=>outils.ton(o,encre,f*clair);
    for(const [X,z] of fanions){
      const x=vu(X,z,v.eye),e=k(z)*METRE;if(loin(v,x-60,x+60))continue;
      ombre(v,X,z,.24,.3);barre(v,[[X,0,z],[X,2.62,z]],ton(v,[52,62,74]),.055);
      const g=.03*vent(X*90,v.t,v.l),cadre=(m,encre)=>trace(v,[[X-.44+m,1+m,z],[X+.44-m+g*.3,1+m,z],[X+.44-m,2.5-m,z],[X-.44+m,2.5-m,z]],encre);
      cadre(0,ton(v,[19,53,71]));cadre(.05,ton(v,[229,192,116]));cadre(.08,ton(v,[36,124,121]));
      const Y=h=>pied(h,z),mot=(t,h,p,encre)=>{c.fillStyle=encre;c.font='bold '+(p*e).toFixed(1)+'px "Malgun Gothic", sans-serif';c.fillText(t,x,Y(h));};
      c.save();c.textAlign='center';c.fillStyle=ton(v,[255,180,101],1.05);c.beginPath();c.arc(x,Y(1.72),.23*e,0,7);c.fill();
      mot('♪',1.6,.36,ton(v,[22,54,75]));mot('홍대 축제',2.14,.165,ton(v,[255,244,207],1.02));mot('LIVE',1.2,.2,ton(v,[255,244,207],1.02));c.restore();
      if(v.lueur>.02)eclaire(v,X,1.75,z,.95,'#ffb554',.42*v.lueur);
    }
  }

  window.KoreaFete={MILIEU,portique,lampes,troupe,poteaux,fils,stand,fanions,foule,badauds,promis,venus,parti,combien,prepare,avance,etat,resources,habille,fond,devantScene,danseuses,place,gens,appel,entree};
})();
