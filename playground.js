// Le Playground de Hongdae (홍익문화공원), au bout droit de la grande rue. Deux lieux :
// « playground », le pied du parc avec le grand escalier, et « place », en haut, avec la scène sous la toile.
// Tout est en mètres, relevé sur le vrai parc : X depuis le milieu du lieu, h la hauteur, z la distance derrière la ligne où marche Hana.
// Une seule règle, celle de metres.js, donne à la fois la taille, la hauteur sur l'image et la vitesse. Ne jamais régler l'une sans les autres.
(() => {
  'use strict';
  const {sin,min,max,abs,floor,round,PI}=Math;

  // --- Les mesures ---------------------------------------------------------------------------
  const HAUT=3; // la place est trois mètres au-dessus de la rue
  // L'escalier : 18 marches de 17 cm. Il se resserre en montant.
  const escalier={bas:5,haut:3.7,z:4,fond:12.4,n:18};
  // Sur la place, l'arrivée de l'escalier est une ouverture dans le sol, à gauche.
  const tremie={bord:-15.7,de:-1.15,a:3.3,marche:.3,n:10};
  const scene={x:-6,l:13,z:5.2,bas:.42,haut:.85};
  const toileA={x:-25.6,l:13,z:15};

  // --- Les dessins ----------------------------------------------------------------------------
  // [x, y, largeur, hauteur] dans chaque planche, donnés par Tests/decors-playground.cjs.
  const planches=window.PlaygroundPlanches||{},DOSSIER='assets/playground/';
  const NOMS=[...Object.keys(planches),'batiments-soir','lointains-soir','sol-place','sol-rue'];
  const moteur=KoreaMetres({large:4200,dossier:DOSSIER,planches,noms:NOMS,
    encres:{mobilier:'#565f8c',vegetal:'#4a5784','sol-place':'#4b5684','sol-rue':'#525078'},
    lueurs:{mobilier:[['toile',.1,.5],['dossier',0,.3],['contremarche',0,.24]]},sous:{'sol-place':[166,84,76]},
    // En haut, ceux qui partent vers la gauche prennent l'escalier : ils descendent avec les marches.
    place:(o,x,X,y)=>o.haut?y+pente(monde(X))*METRE*k(o.z):KoreaTrottinette.ecarte('playground',x,y)});
  const {HORIZON,LIGNE,RECUL,OEIL,METRE,LARGE,MILIEU,calme,borne,ease,hasard,k,pied,monde,vu,images,image,feuillage,pret,ajoute,vent,ton,regard,loin,pose,flanc,bande,trace,plat,face,barre,ombre,socle,
    ombrage,arbre,plantes,cypres,garde,eclaire,nappe,lampadaire,TETE,seoul,brume,verdure,sol,mouille,petalesAuSol,petales,passant,derriere,debout,lumieres,soleil,premierPlan}=moteur;
  const resources=()=>[...NOMS.map(image),feuillage(),KoreaPanneaux.image(),...KoreaParc.resources(),...fete('resources')||[]];
  // Ce que fete.js ajoute sur la place les jours de fête.
  const fete=(quoi,...suite)=>window.KoreaFete?.[quoi](...suite);

  // --- Les panneaux à flèche ------------------------------------------------------------------------------------
  // Le poteau de chaque panneau. Les flèches sont dessinées par panneaux.js, les mêmes que dans la rue résidentielle.
  // Au bout de la grande rue, il se tient juste avant la cabine photo et sa flèche passe au-dessus d'elle.
  const ENSEIGNE=13880,FLECHES={street:[ENSEIGNE,1,-402],playground:[240,-1,-290],place:[monde(tremie.bord)+196,-1,-290]};
  const repere=lieu=>KoreaPanneaux.repere(...FLECHES[lieu]);
  const panneau=(c,lieu,pied,l,montre)=>{const [x,sens,dy]=FLECHES[lieu];KoreaPanneaux.pose(c,{x,sens,dy,pied,l,montre});};
  function enseigne(c,ground,time,camera,view,montre){
    if(ENSEIGNE+230<camera||ENSEIGNE-40>camera+view)return;
    panneau(c,'street',ground-6,HongdaeWeather.evening(time),montre);
  }

  // --- La scène du festival --------------------------------------------------------------------------------------
  const BOIS=[150,84,68],BOIS2=[176,104,84],BLANC=[240,238,232],ROSE=[216,84,148],PIERRE=[166,168,172];
  function mat(v,X,h,t,z,epais=.23){const box=planches.mobilier?.montant;if(box)pose(v,'mobilier','montant',X-epais/2,h,z,epais,{t});}
  // La toile ondule doucement : chaque tranche monte et descend un peu, ses deux pointes restent fixées au mât.
  function voile(v,x,l,h,z){
    const box=planches.vegetal&&planches.mobilier?.toile;if(!box)return;
    const [sx,sy,w,q]=box,e=k(z)*METRE,L=(l+1)*e,H=L*q/w,a=vu(x-.5,z,v.eye),b=pied(h+3.45,z);if(loin(v,a,a+L))return;
    const img=v.planche('mobilier'),n=calme.matches?1:28,{c}=v,force=(.5+1.5*v.l.wind+v.l.gust)*e*.012;
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,libre=min(1,min(abs(u-.24),abs(u-.7))*5),d=n>1?force*libre*sin(v.t*1.7-u*9)+force*.5*libre*sin(v.t*2.9+u*14):0;
      c.drawImage(img,sx+w*i/n,sy,w/n,q,a+L*i/n-.25,b-H,L/n+.7,H+d);
    }
  }
  function haubans(v,x,l,h,z){
    // Le mât est derrière la toile. Ses deux câbles tiennent les pointes.
    const c=x+l*.52,s=ton(v,[226,224,220]);barre(v,[[c,h+8.4,z],[x-.3,h+3.9,z-1.8]],s,.03);barre(v,[[c,h+8.4,z],[x+l+.3,h+4,z-1.8]],s,.03);
    mat(v,c,h,8.7,z,.36);
  }
  function estrade(v){
    const {x,l,z,bas,haut}=scene,z1=z+.2,z2=z+1.3,fond=z+4.4;
    socle(v,x+.2,l-.4,z1,.5,.8);
    // Le dossier de bois au fond, les deux planchers, puis leurs contremarches.
    pose(v,'mobilier','dossier',x+1.1,haut,fond+.15,l-2.2,{t:.86});
    plancher(v,x+1.1,l-2.2,haut,z2,fond,BOIS2);pose(v,'mobilier','contremarche',x+1.1,bas,z2,l-2.2,{t:haut-bas+.01});
    // La lumière du soir sous la toile.
    if(v.lueur>.02){nappe(v,x+l/2,z+2.8,5.2,'#ffc48d',.5*v.lueur,haut);for(const X of [x+3.2,x+l-3.2])nappe(v,X,z+2.6,2,'#ff9fc4',.32*v.lueur,haut);}
    plancher(v,x+.2,l-.4,bas,z1,z2,BOIS2);
    for(const X of [x+1.5,x+l-3.3])gradin(v,X,bas,z+.98,z2);
    pose(v,'mobilier','contremarche',x+.2,0,z1,l-.4,{t:bas+.01});
    for(const X of [x+1.5,x+l-3.3])gradin(v,X,0,z-.14,z1);
  }
  // Une petite marche de bois pour monter sur la scène, dans le même bois que les planchers.
  function gradin(v,X,h,z0,z1){
    socle(v,X,1.8,z0,.4,.4,h);plancher(v,X,1.8,h+.21,z0,z1,BOIS2);pose(v,'mobilier','contremarche',X,h,z0,1.8,{t:.22,part:[.05,.19]});
  }
  function plancher(v,X,l,h,z0,z1,encre){
    const {c}=v,a=pied(h,z0),b=pied(h,z1),g=c.createLinearGradient(0,b,0,a);g.addColorStop(0,ton(v,encre,.78));g.addColorStop(1,ton(v,encre,1.12));
    c.save();c.fillStyle=g;c.beginPath();for(const [P,z] of [[X,z0],[X+l,z0],[X+l,z1],[X,z1]])c.lineTo(vu(P,z,v.eye),pied(h,z));c.closePath();c.fill();c.clip();
    // Les lames courent de gauche à droite ; quelques joints partent vers le fond.
    c.strokeStyle=ton(v,[96,48,40]);c.globalAlpha=.42;c.lineWidth=.8;
    for(let i=1,n=round((z1-z0)/.42);i<n;i++){const y=pied(h,z0+(z1-z0)*i/n);c.beginPath();c.moveTo(v.gauche,y);c.lineTo(v.droite,y);c.stroke();}
    for(let P=X+1.3;P<X+l;P+=2.1){c.beginPath();c.moveTo(vu(P,z0,v.eye),a);c.lineTo(vu(P,z1,v.eye),b);c.stroke();}
    if(v.l.damp>.02){c.globalAlpha=.2*v.l.damp;c.fillStyle='#c9dbee';c.fillRect(v.gauche,b,v.droite-v.gauche,a-b);}
    c.restore();
  }
  // Une guirlande de petites lampes au bord de la toile, allumée le soir.
  function guirlande(v,x,l,h,z){
    const {c}=v,e=k(z)*METRE,n=26,courbe=u=>h+3.62-.34*sin(PI*((u*3)%1));
    c.save();c.strokeStyle=ton(v,[92,78,74]);c.lineWidth=1.1;c.beginPath();for(let i=0;i<=78;i++)c.lineTo(vu(x+l*i/78,z,v.eye),pied(courbe(i/78),z));c.stroke();
    for(let i=0;i<=n;i++){
      const u=i/n,X=x+l*u,g=vu(X,z,v.eye),y=pied(courbe(u),z)+2.5;c.fillStyle=v.lueur>.05?'#fff0cd':ton(v,[232,226,208]);c.beginPath();c.arc(g,y,.034*e,0,7);c.fill();
      if(v.lueur>.05)eclaire(v,X,courbe(u)-.03,z,.4,'#ffcf8f',v.lueur*(.62+.12*sin(v.t*1.7+i*2.1)));
    }
    c.restore();
  }

  // --- Les gens ----------------------------------------------------------------------------------------------------
  // vivant : le quartier reste animé tard, jusqu'au plus profond de la nuit.
  const sec=l=>l.wet<.2,vivant=l=>!(l.night>.5&&l.sunPath<.25)&&l.wet<.6,toujours=()=>true,enJournee=l=>l.night<.7&&l.wet<.5;

  // --- Le pied du parc --------------------------------------------------------------------------------------------------
  const flaquesRue=[[-13,.9,1],[-6.8,-1,1.3],[1.7,1.4,1.1],[7.6,-.6,1.2],[13.9,1.1,.9],[-10,-3.4,1.5],[4,-3.7,1.7],[15,-3.2,1.3]];
  const lampesRue=[[-5.85,3.7,true],[5.85,3.7,false],[-11.7,3.7,false],[11.4,3.7,true]];
  function murets(v,z,b,t,de){
    // De part et d'autre de l'escalier, chaque terrasse a son mur et son couronnement. Son bout rentre vers l'escalier.
    for(const s of [-1,1]){
      const X0=s>0?de:-38,X1=s>0?38:-de;
      bande(v,'mobilier','muret',X0,X1,b,z,5.4,t,[0,min(1,t/1.35)]);
      // Le bout du mur ne se voit que du côté de l'escalier.
      if(s<0?v.eye>monde(-de):v.eye<monde(de))flanc(v,'mobilier','muret',s*de,b,z,z+1.2,t,[0,.16],.16);
    }
  }
  function marches(v){
    const e=escalier,p=HAUT/e.n,g=(e.fond-e.z)/e.n,large=i=>e.bas+(e.haut-e.bas)*i/e.n,box=planches.mobilier?.marche;if(!box)return;
    for(let i=e.n-1;i>=0;i--){
      const l=large(i),z=e.z+g*i;
      // Le dessus de la marche ne se voit que sous le regard.
      if((i+1)*p<OEIL)plat(v,-l,2*l,(i+1)*p,z,z+g+.02,ton(v,PIERRE,1.17));
      bande(v,'mobilier','marche',-l,l,i*p,z,8.2+.7*hasard(i,31),p+.012,[0,1]);
      // Chaque marche garde un peu d'ombre à son pied : on les compte toutes.
      face(v,-l,i*p,2*l,.034,z,'#23263f',.3);
      // Le limon de pierre, de chaque côté, monte avec les marches.
      for(const s of [-1,1]){const X=s>0?l:-l-.34;bande(v,'mobilier','muret',X,X+.34,i*p,z,5.4,p+.36,[0,.4]);face(v,X-.03,i*p+p+.31,.4,.07,z,ton(v,PIERRE,1.22));}
    }
    // Les mains courantes.
    for(const s of [-1,1]){
      const ligne=[];for(let i=0;i<=e.n;i+=3){const X=s*(large(i)-.16),z=e.z+g*i;ligne.push([X,i*p+.95,z]);if(i<e.n)barre(v,[[X,i*p+.1,z],[X,i*p+.95,z]],ton(v,[70,72,80]),.035);}
      barre(v,ligne,ton(v,[84,86,96]),.05);
    }
    if(v.lueur>.02)for(const i of [2,7,12])for(const s of [-1,1])eclaire(v,s*large(i),i*p+.3,e.z+g*i,.8,'#ffc98f',.42*v.lueur);
  }
  const cubes=[['orange',-11,1.6,8.5,4.4,3.1],['rose',6.6,1.6,8.5,4.4,3.1],['jaune',-15.4,.9,6.4,3.4,2.8],['vert',12,.9,6.4,3.4,2.8]];
  function cube(v,[nom,X,b,z,l,t]){
    socle(v,X+.1,l-.2,z,.4,.5,b);
    for(const [P,u] of [[X+.12,[0,.11]],[X+l-.12,[.89,1]]])if((P<X+l/2)===(vu(P,z,v.eye)>vu(P,z+2.2,v.eye)===false))flanc(v,'batiments',nom,P,b,z,z+2.2,t*.8,u,.24);
    pose(v,'batiments',nom,X,b,z,l,{t});
    if(v.lueur>.02){eclaire(v,X+l/2,b+1.4,z,2.1,'#ffc88f',.3*v.lueur);nappe(v,X+l/2,z-.5,2.1,'#ffc88f',.26*v.lueur,b-.4);}
  }
  function maison(v,nom,X,b,z){
    // On voit le côté gauche d'une maison placée à droite du regard, et l'inverse.
    if(monde(X)>v.eye)flanc(v,'batiments',nom,X+.02,b,z,z+2.6,2.12,[.02,.12],.26);
    if(monde(X+3)<v.eye)flanc(v,'batiments',nom,X+2.98,b,z,z+2.6,2.12,[.88,.98],.26);
    if(b===0)socle(v,X,3,z);
    pose(v,'batiments',nom,X,b,z,3,{t:3});
    if(v.lueur>.02){eclaire(v,X+1.5,b+1.1,z,1.9,'#ffc88f',.34*v.lueur);if(!b)nappe(v,X+1.5,z-.7,1.8,'#ffc88f',.4*v.lueur);}
  }
  function fondRue(ctx,ground,time,camera,view,playerX,montre){
    const v=regard(ctx,ground,time,camera,view),{l}=v;HongdaeDistrict.resetLights(l);
    KoreaParc.ciel(ctx,camera,view,l,ground+HORIZON-LIGNE);
    if(!pret())return;
    ctx.save();ctx.translate(0,ground-LIGNE);
    seoul(v,300);brume(v,430,690,.3);
    // Les immeubles de Hongdae derrière le parc, puis la tour aux triangles.
    pose(v,'lointains','beige',-7,0,54,24);pose(v,'lointains','gris',14,0,62,64);pose(v,'lointains','beige',36,0,50,24,{miroir:true});pose(v,'lointains','gris',-70,0,66,64,{miroir:true});brume(v,470,690,.24);
    tourAuxTriangles(v,-37,30);
    // En haut, sur la place : les arbres, la toile de la scène, les maisonnettes.
    for(const [id,X,z,t,m] of [['rond1',-33,24,7.4],['ginkgo1',-14.5,22,9.4],['cerisier0',-4.4,24,6.8],['rond0',2.2,25,6.2],['cerisier1',12.4,21,7.4,true],['ginkgo0',19.6,20,9.6],['rond1',27.5,22,7.2,true],['ginkgo2',35,21,9]])arbre(v,id,X,HAUT,z,t,{miroir:!!m});
    haubans(v,toileA.x,toileA.l,HAUT,toileA.z+3);for(const u of [.03,.3,.7,.96])mat(v,toileA.x+toileA.l*u,HAUT,4.3,toileA.z+1.6);
    voile(v,toileA.x,toileA.l,HAUT,toileA.z);for(const X of [.4,toileA.l-.5])mat(v,toileA.x+X,HAUT,3.9,toileA.z-.1);
    guirlande(v,toileA.x,toileA.l,HAUT,toileA.z-.15);
    fete('appel',v,toileA.x+toileA.l/2,HAUT+3.9,toileA.z+2,.85);
    maison(v,'maisonBleue',-7.3,HAUT,14);maison(v,'maisonOrange',4.3,HAUT,14);
    face(v,-40,0,80,HAUT,13.3,ton(v,PIERRE,.6));cypres(v,-38,-8,HAUT-.05,13.2,1.75,1.5);cypres(v,8,38,HAUT-.05,13.2,1.75,1.5);
    garde(v,-38,-escalier.haut-.4,HAUT,12.9);garde(v,escalier.haut+.4,38,HAUT,12.9);
    // Les terrasses, du haut vers le bas : le mur, puis les plantes devant lui.
    murets(v,11,1.5,1.5,escalier.haut+.32);
    pose(v,'mobilier','lettres',-20.75,1.92,10.95,3.35);
    if(v.lueur>.02)eclaire(v,-19.1,2.4,10.9,2.5,'#fff0d8',.35*v.lueur);
    plantes(v,-38,-4.4,1.6,9.9,.62);plantes(v,4.4,38,1.6,9.9,.62);
    murets(v,8.2,.8,.8,4.2);
    // Derrière le premier limon, la pierre continue : aucun vide entre l'escalier et les murets.
    for(const s of [-1,1])face(v,s<0?-5.75:4.45,-.5,1.3,1.5,5.7,ton(v,PIERRE,.62));
    marches(v);
    arbre(v,'cerisier1',14.9,1.6,9.2,5.6,{force:1.2});arbre(v,'cerisier0',-14.5,1.6,9.2,6,{miroir:true,force:1.2});
    for(const o of cubes.slice(0,2))cube(v,o);
    plantes(v,-38,-5.1,.9,7.5,.55);plantes(v,5.1,38,.9,7.5,.55);
    murets(v,6.1,.4,.5,5.1);
    for(const o of cubes.slice(2))cube(v,o);
    arbre(v,'ginkgo2',18.6,.5,5.3,6.6,{force:1.1});arbre(v,'rond1',-22.6,.5,5.3,4.8,{force:1.1});
    plantes(v,-38,-5.6,.45,4.8,.5);plantes(v,5.6,38,.45,4.8,.5);
    // Le trottoir de briques rouges, puis le premier muret posé dessus.
    sol(v,'sol-rue',pied(0,4.25),2.4);mouille(v,pied(0,4.2),flaquesRue);
    murets(v,4.2,0,.52,5.4);
    socle(v,-40,34.6,4.2,.4,.85);socle(v,5.4,34.6,4.2,.4,.85);socle(v,-5,10,4,.3,.6);
    for(const [X,z,r] of [[-19.6,2.3,3.1],[-13.6,1.5,2.4],[-8.6,.7,2.2],[8.9,1.2,2.3],[15.4,2,3],[19.4,.9,2.4]])ombrage(v,X,z,r);
    for(const [X,z,m] of lampesRue)lampadaire(v,X,z,0,m);
    fete('habille');fete('entree',v);
    banc(v,9.4,3.2);if(couple(v,ground,'couple-escalier',10.6,3.12))ombre(v,10.6,3.1,.7,.2);
    for(const [nom,X,z,l] of [['corbeille',7,3.5,.55],['borne',-8.3,3.4,.8]]){ombre(v,X+l/2,z,l*.62,.3);pose(v,'mobilier',nom,X,0,z,l);}
    lumieres(v,lampesRue.map(([X,,m])=>[X+(m?-1:1)*TETE,'#ffcf9b',.09,250]));
    petalesAuSol(v,70,-3.6,3.6);
    soleil(v,[-14,-3.5,8.2,17]);
    ctx.restore();
    panneau(ctx,'playground',ground-6,l,montre?.to==='street');
    if(montre?.to==='place')invite(v,ground);
    derriere(v,ground,gensRue);
    HongdaeWeather.drops(ctx,camera,view,l,0);petales(v);
  }
  // Une lueur glisse sur les marches quand Hana peut monter.
  function invite(v,ground){
    const {c}=v,e=escalier,p=HAUT/e.n,g=(e.fond-e.z)/e.n;c.save();c.translate(0,ground-LIGNE);c.globalCompositeOperation='screen';
    for(let i=0;i<e.n;i++){const l=e.bas+(e.haut-e.bas)*i/e.n,a=calme.matches?.4:max(0,sin(v.t*2.6-i*.42))**3;if(a<.02)continue;
      c.globalAlpha=.34*a;c.strokeStyle='#ffe2ae';c.lineWidth=2;c.beginPath();const y=pied((i+1)*p,e.z+g*i);c.moveTo(vu(-l,e.z+g*i,v.eye),y);c.lineTo(vu(l,e.z+g*i,v.eye),y);c.stroke();}
    c.restore();
  }
  const gensRue=[
    {id:'parc1',qui:'lilac',n:1,dir:1,z:1.5,v:1.12,de:.1,pause:16,taille:1.66,quand:vivant},
    {id:'parc2',qui:'tan',n:2,dir:-1,z:2.3,v:1.24,de:.62,pause:21,taille:1.76,quand:toujours},
    {id:'parc3',qui:'olive',n:3,dir:1,z:.75,v:1.2,de:.45,pause:34,taille:1.72,quand:enJournee},
    {id:'parc4',qui:'coat',n:4,dir:-1,z:-.8,v:1.16,de:.83,pause:30,taille:1.7,quand:vivant}];

  // --- La place ------------------------------------------------------------------------------------------------------------
  const flaquesPlace=[[-12.6,1.2,1.1],[-7.4,3.4,1.2],[-1,2.2,1.5],[4.9,.7,1.1],[10.2,3.8,1.4],[16.2,1.7,1.2],[-4,-3.2,1.6],[8.6,-3.4,1.5]];
  const lampesPlace=[[-9.2,8.6,false],[8.1,7.7,false],[14.9,8,false]];
  function tourAuxTriangles(v,X,z){
    if(monde(X)>v.eye)flanc(v,'lointains','tour',X+.05,0,z,z+13,22.5,[0,1],.12);
    if(monde(X+14)<v.eye)flanc(v,'lointains','tour',X+13.95,0,z,z+13,22.5,[0,1],.12);
    pose(v,'lointains','tour',X,0,z,14,{t:22.5});
  }
  function banc(v,X,z,h=0){socle(v,X+.1,2.2,z+.16,.34,.42,h);pose(v,'mobilier','banc',X,h,z,2.4);}
  // Deux amis assis côte à côte, déjà dessinés pour la grande rue.
  function couple(v,ground,id,X,z){
    const B=window.HongdaeBlock,sheet=B?.sheets.benchdate,x=vu(X,z,v.eye);if(!sheet?.naturalWidth||loin(v,x-90,x+90)||!KoreaStreetLife.present(id,sec(v.l)&&vivant(v.l)))return false;
    const f=[0,1,2,1,0,3,4,3][floor(v.t/2.6)%8],[sx,sy,w,q,axe]=B.atlas.benchdate[f],H=1.29*k(z)*METRE;
    HongdaeWeather.litPose(v.c,x,pied(0,z),130,130,c=>c.drawImage(sheet,sx,sy,w,q,x-axe*H/q,pied(0,z)-H,w*H/q,H),monde(X),false,.3);return true;
  }
  function pergola(v){
    const X=-12.1,l=5.4,z=6.1,fond=1.8,t=2.6;
    pose(v,'mobilier','pergola',X,0,z+fond,l,{t});
    // Le toit plat relie les deux cadres : on le voit par-dessous.
    const {c}=v;c.save();c.fillStyle=ton(v,ROSE,.62);c.beginPath();for(const [P,q] of [[X,z],[X+l,z],[X+l,z+fond],[X,z+fond]])c.lineTo(vu(P,q,v.eye),pied(t-.09,q));c.closePath();c.fill();c.restore();
    for(let i=0;i<7;i++)barre(v,[[X+.3+i*.8,t-.1,z],[X+.3+i*.8,t-.1,z+fond]],ton(v,ROSE,.84),.05);
    banc(v,X+1.5,z+1);if(couple(v,0,'couple-pergola',X+2.7,z+.95))ombre(v,X+2.7,z+.9,.7,.2);
    pose(v,'mobilier','pergola',X,0,z,l,{t});
  }
  function arbreRond(v){
    const X=-14.6,z=5,box=planches.mobilier?.rond;if(!box)return;const l=3.9,t=l*box[3]/box[2];
    ombre(v,X,z-.86,1.9,.34);pose(v,'mobilier','rond',X-l/2,-.02,z-1,l);
    arbre(v,'ginkgo1',X,t*.42,z-.4,7.9,{force:1.25});
  }
  // L'arrivée de l'escalier : une ouverture dans la place. Les marches descendent vers la gauche.
  function ouverture(v){
    const {c}=v,{bord,de,a,marche,n}=tremie,p=HAUT/escalier.n;if(vu(bord,a,v.eye)<v.gauche)return;
    c.save();c.beginPath();for(const [X,z] of [[-24,de],[bord,de],[bord,a],[-24,a]])c.lineTo(vu(X,z,v.eye),pied(0,z));c.closePath();c.clip();
    // Le mur du fond de la cage, puis chaque marche, de la plus basse à la plus haute.
    face(v,-24,-3,9,3,a,ton(v,PIERRE,.7));bande(v,'mobilier','muret',-24,bord,-2.4,a,5.4,2.4,[.1,1]);
    for(let i=n+8;i>=1;i--){const X=bord-marche*i;plat(v,X,marche+.01,-i*p,de,a,ton(v,PIERRE,1.12-.026*i));barre(v,[[X+marche,-i*p,de],[X+marche,-i*p,a]],ton(v,PIERRE,.62-.01*i),.018);}
    const g=c.createLinearGradient(vu(bord,1,v.eye),0,vu(bord-3.4,1,v.eye),0);g.addColorStop(0,'#1b1e3300');g.addColorStop(1,'#1b1e3377');c.fillStyle=g;c.fillRect(v.gauche,700,vu(bord,a,v.eye)-v.gauche,420);
    c.restore();
    // La bande jaune à picots prévient que l'escalier commence, comme partout à Séoul.
    plat(v,bord+.3,.6,0,de,a,ton(v,[214,170,74]));
    c.save();c.fillStyle=ton(v,[240,204,112]);for(let i=0;i<15;i++)for(let j=0;j<3;j++){const z=de+.16+i*.3,x=vu(bord+.42+j*.18,z,v.eye),r=.036*k(z)*METRE;c.beginPath();c.ellipse(x,pied(0,z),r,r*.4,0,0,7);c.fill();}c.restore();
    plat(v,bord,.3,0,de,a,ton(v,PIERRE,1.24));
    garde(v,-24,bord,0,a);
  }
  // Devant l'ouverture, le sol repasse par-dessus ceux qui sont encore dans l'escalier.
  function rebord(v){
    const {c}=v,{bord,de}=tremie;if(vu(bord,de,v.eye)<v.gauche)return;
    const bas=pied(0,-6.3)+420,coin=vu(bord,-6.3,v.eye);
    c.save();c.beginPath();c.moveTo(v.gauche-400,pied(0,de));c.lineTo(vu(bord,de,v.eye),pied(0,de));c.lineTo(coin,pied(0,-6.3));c.lineTo(coin,bas);c.lineTo(v.gauche-400,bas);c.closePath();c.clip();
    sol(v,'sol-place',pied(0,14),4.8);mouille(v,pied(0,13.6),flaquesPlace);
    plat(v,-24,24+bord,0,de-.28,de,ton(v,PIERRE,1.24));c.restore();
    // Un garde-corps de chaque côté : personne ne tombe dans l'escalier.
    garde(v,-24,bord,0,de);
  }
  function rampe(v,z){
    const {bord}=tremie,p=HAUT/escalier.n,pente=p/tremie.marche,encre=ton(v,[70,72,80]);
    for(let X=bord+.1;X>bord-4;X-=1.1){const h=min(0,(X-bord)*pente);barre(v,[[X,h,z],[X,h+.95,z]],encre,.04);}
    barre(v,[[bord+.34,.95,z],[bord,.95,z],[bord-4,.95-4*pente,z]],ton(v,[96,98,108]),.055);
  }
  function fondPlace(ctx,ground,time,camera,view,playerX,montre){
    const v=regard(ctx,ground,time,camera,view),{l}=v;HongdaeDistrict.resetLights(l);
    KoreaParc.ciel(ctx,camera,view,l,ground+HORIZON-LIGNE);
    if(!pret())return;
    ctx.save();ctx.translate(0,ground-LIGNE);
    // Au loin : Séoul, l'université, un long bâtiment gris, puis la tour aux triangles.
    seoul(v,900);brume(v,430,690,.3);
    pose(v,'lointains','fac',-140,0,150,84,{t:60});brume(v,470,700,.26);
    pose(v,'lointains','gris',-34,0,75,64);pose(v,'lointains','gris',62,0,80,64,{miroir:true});pose(v,'lointains','beige',36,0,46,24);brume(v,520,720,.2);
    tourAuxTriangles(v,19,40);
    const {c}=v;c.fillStyle=ton(v,[126,160,92]);c.fillRect(v.gauche,pied(0,40),v.droite-v.gauche,pied(0,13.8)-pied(0,40)+2);
    verdure(v,25);
    for(const [id,X,z,t,m] of [['ginkgo0',-30,20,9.4],['rond0',-22.5,22,7.4],['cerisier0',-14.8,19,7],['rond1',-8.4,21,6.4,true],['ginkgo2',9.4,22,7.4],['cerisier1',28.6,16,6.4,true],['ginkgo1',35,19,9]])arbre(v,id,X,0,z,t,{miroir:!!m});
    sol(v,'sol-place',pied(0,14),4.8);mouille(v,pied(0,13.6),flaquesPlace);
    garde(v,-40,40,0,13.6);cypres(v,-38,38,0,13.1,1.9,1.45);
    socle(v,-40,80,13.5,.25,.6);
    for(const [X,z,r] of [[-13.6,3.4,3.4],[-19.5,6.6,2.6],[-8.6,9.4,2.6],[9.6,5.6,2.6],[13.3,2.4,2.2],[21,3.2,3]])ombrage(v,X,z,r);
    // Les ateliers d'artistes, le centre de création et les toilettes.
    maison(v,'maisonOrange',-21.4,0,11);maison(v,'maisonBleue',-17.4,0,11);
    batiment(v,'centre',15.6,9.2,8.5,5,3.4);batiment(v,'toilettes',8.8,8.2,4.8,3.5,2.6);
    if(v.lueur>.02){eclaire(v,18.4,1.6,9.1,2.6,'#ffc88f',.4*v.lueur);nappe(v,18.4,8.4,2.6,'#ffc88f',.42*v.lueur);eclaire(v,11.2,2.1,8.1,1.9,'#fff2dc',.34*v.lueur);nappe(v,11.2,7.6,2.3,'#ffe8c8',.3*v.lueur);}
    for(const [X,z,m] of lampesPlace)lampadaire(v,X,z,0,m);
    // Une artiste peint devant les ateliers.
    ombre(v,-18.05,8.4,.4,.24);pose(v,'mobilier','chevalet',-18.7,0,8.4,.95);
    peintre(v,ground);
    // La scène, sous la toile.
    haubans(v,scene.x,scene.l,0,scene.z+5.2);for(const u of [.05,.31,.7,.95])mat(v,scene.x+scene.l*u,0,4.3,scene.z+4.8);
    fete('appel',v,scene.x+scene.l/2,3.9,scene.z+4.6);
    estrade(v);fete('fond',v);
    fete('devantScene',v,danseurs(v,ground));
    for(const X of [.4,scene.l-.5])mat(v,scene.x+X,0,3.9,scene.z+1.5);
    voile(v,scene.x,scene.l,0,scene.z+1.6);guirlande(v,scene.x,scene.l,0,scene.z+1.5);
    pergola(v);arbreRond(v);
    for(const [nom,X,z,l] of [['corbeille',8.1,4.8,.55],['borne',13.7,6.2,.8]]){ombre(v,X+l/2,z,l*.62,.3);pose(v,'mobilier',nom,X,0,z,l);}banc(v,18.75,4.4);
    fete('place',v);fete('habille');fete('gens',v,ground);
    ouverture(v);
    lumieres(v,[[scene.x+scene.l/2,'#ffbf8c',.085,520],[11.2,'#ffe3c0',.05,300],[18.4,'#ffc88f',.06,320],[-9.2,'#ffcf9b',.05,280]]);
    petalesAuSol(v,90,-3.6,7);
    soleil(v,[-12,-1.5,10,18]);
    ctx.restore();
    panneau(ctx,'place',ground-26,l,montre?.to==='playground');
    // Le grand soir, personne ne traverse le public.
    derriere(v,ground,fete('etat')?.soir?gensPlace.filter(o=>o.z<2):gensPlace);
    HongdaeWeather.drops(ctx,camera,view,l,0);petales(v);
  }
  function batiment(v,nom,X,z,l,t,fond){
    if(monde(X)>v.eye)flanc(v,'batiments',nom,X+.04,0,z,z+fond,t*(nom==='toilettes'?1:.86),[.01,.13],.26);
    if(monde(X+l)<v.eye)flanc(v,'batiments',nom,X+l-.04,0,z,z+fond,t*(nom==='toilettes'?1:.86),[.87,.99],.26);
    socle(v,X,l,z,.45,.9);pose(v,'batiments',nom,X,0,z,l,{t});
  }
  function peintre(v,ground){debout(v,ground,'peintre','sage',-17.35,8.45,0,1.68,-1,l=>enJournee(l)&&sec(l));}
  // Des habitants viennent répéter sur la scène. Elle reste libre quand il pleut et tard le soir. Le grand soir, la troupe y attend Hana.
  function danseurs(v,ground){
    if(fete('danseuses',v))return false;
    const S=window.KoreaPetiteScene,joue=['danse','guitare'].includes(S.programme(v.l)),temps=v.t*S.TEMPO/60,z=scene.z+2.9,h=scene.haut,e=k(z)*METRE;
    for(const [i,[id,qui,X,t,tenue]] of [['danse1','denim',-1.6,1.76,{dye:3,hair:4,skin:0}],['danse2','rose',1.7,1.67,{dye:4,hair:3,skin:0}]].entries()){
      const x=vu(X,z,v.eye);if(loin(v,x-70,x+70)||!KoreaStreetLife.present(id,joue))continue;
      ombre(v,X,z,.34,.3,h);v.c.save();v.c.translate(0,pied(h,z));
      KoreaStreetLife.repete(v.c,qui,x,0,t*e,i?-1:1,temps,{portrait:KoreaStreetLife.tenue(qui,tenue),nom:id,alpha:.12*v.l.night,color:'#5c3f58'});v.c.restore();
    }
    // Quelques personnes s'arrêtent pour les regarder, plus nombreuses le soir. Elles portent d'autres couleurs que les passants.
    const soir=v.l.day+v.l.morning<.35;
    for(const [i,[qui,X,Z,t,tenue]] of publicPlace.entries()){
      const x=vu(X,Z,v.eye),q=k(Z)*METRE,id='parc2'+i;if(loin(v,x-70,x+70)||!KoreaStreetLife.present(id,joue&&(soir||i<2)))continue;
      const image=KoreaStreetLife.tenue(qui,tenue),y=ground+pied(0,Z)-LIGNE;
      window.KoreaPassants?.vu(id,x,y,t*q,{key:qui,image});
      ombre(v,X,Z,.32,.26);v.c.save();v.c.translate(0,pied(0,Z));
      KoreaStreetLife.groove(v.c,qui,x,0,t*q,X<scene.x+scene.l/2?1:-1,temps*PI-i*.19,{portrait:image,nom:id,alpha:.3*v.l.night+.06*v.l.over,color:'#2a305c'});v.c.restore();
    }
    return joue;
  }
  const publicPlace=[['tan',-5.3,4.3,1.76,{dye:4,hair:3,skin:0}],['lilac',5.9,4.4,1.66,{dye:2,hair:0,skin:2}],['coal',-4.4,3.9,1.78,{dye:2,hair:0,skin:1}],['rose',5.1,3.8,1.65,{dye:5,hair:1,skin:0}],['sage',6.9,4,1.68,{dye:1,hair:4,skin:0}]];
  const gensPlace=[
    {id:'parc5',haut:true,qui:'rose',n:1,dir:1,z:1.7,v:1.08,de:.2,pause:18,taille:1.65,quand:vivant},
    {id:'parc6',haut:true,qui:'coal',n:2,dir:-1,z:3.1,v:1.18,de:.7,pause:24,taille:1.77,quand:toujours},
    {id:'parc7',haut:true,qui:'denim',n:3,dir:-1,z:.8,v:1.22,de:.48,pause:36,taille:1.75,quand:enJournee},
    {id:'parc8',haut:true,qui:'sage',n:4,dir:1,z:-.85,v:1.14,de:.9,pause:32,taille:1.68,quand:vivant}];

  const devant=(gens,avant,branches,fleurs)=>({
    ahead(ctx,l,ground,camera,view){const v=regard(ctx,ground,l.time,camera,view);for(const o of gens)if(o.z<moteur.hana)passant(v,ground,o);if(gens===gensRue)KoreaTrottinette.peintGaree(ctx,'playground',camera,view,true);},
    foreground(ctx,time,camera,view,ground,playerX,span,walkLine){
      const v=regard(ctx,ground,time,camera,view);
      if(avant&&pret()){ctx.save();ctx.translate(0,ground-LIGNE);avant(v);ctx.restore();}
      HongdaeWeather.drops(ctx,camera,view,v.l,1);premierPlan(v,ground,span,walkLine,branches,fleurs);HongdaeWeather.drops(ctx,camera,view,v.l,2);
    }
  });

  // --- Monter et descendre l'escalier -----------------------------------------------------------------------------------------
  // p : la part du chemin, de la ligne de marche jusqu'en haut. Hana rapetisse et s'élève selon la même règle que le décor.
  function chemin(p){
    const e=escalier,z=e.fond*borne(p),n=(z-e.z)/((e.fond-e.z)/e.n),marche=floor(n);
    const h=n<=0?0:min(HAUT,(marche+ease((n-marche)*1.7))*HAUT/e.n);
    return {z,h,k:k(z),pied:pied(h,z)-LIGNE};
  }
  // Au bord de la place, elle finit de monter les dernières marches : ses pieds sont plus bas que le sol. x est une place dans la rue, le résultat est en mètres.
  const pente=x=>max(0,monde(tremie.bord)-x)/METRE*HAUT/escalier.n/tremie.marche;

  const calmeRoute=()=>({cars:[],rider:null,flock:null,playerOffset:0});
  const parc=o=>({local:'홍대 놀이터',width:LARGE,parc:true,vue:'playground',musique:'stroll',road:calmeRoute(),heightAboveWalk:LIGNE,places:[],src:DOSSIER+'batiments.webp',
    get image(){return images.batiments??=new Image();},get resources(){return resources();},...o});
  const playground=parc({title:'Playground',indice:'Monte par le grand escalier',fete:'La troupe t’attend en haut de l’escalier',walkStart:52,entryX:-60,background:fondRue,
    ...devant(gensRue,null,[320,1240,2990,3860],[640,1500,2660,3540])});
  const place=parc({title:'Playground',indice:'Descendre · escalier à gauche',fete:'Rejoins la troupe devant la scène',walkStart:monde(tremie.bord)+34,entryX:-60,background:fondPlace,
    ...devant(gensPlace,rebord,[700,1560,2700,3780],[980,1900,2860,3700])});
  const bout=14256;
  const routes=[
    {from:'street',to:'playground',passage:true,bout:1,x:bout-44,radius:118,sort:{bord:bout+70},entre:{bord:-60},arrival:300,marker:repere('street'),label:'Aller — Playground',shortLabel:'Playground'},
    {from:'playground',to:'street',passage:true,bout:-1,x:150,radius:150,sort:{bord:-60},entre:{bord:bout+70},arrival:bout-190,marker:repere('playground'),label:'Retour — Rue principale',shortLabel:'Rue principale'},
    {from:'playground',to:'place',passage:true,x:MILIEU,radius:470,sort:{escalier:true},entre:{bord:-60},arrival:monde(tremie.bord)+290,label:'Monter — Playground'},
    {from:'place',to:'playground',passage:true,bout:-1,x:monde(tremie.bord)+110,radius:150,sort:{bord:-60},entre:{escalier:true},arrival:MILIEU,marker:repere('place'),label:'Descendre — Rue du parc',shortLabel:'Descendre'}
  ];
  Object.assign(window.HongdaeStreets.scenes,{playground,place});
  window.HongdaeStreets.routes.push(...routes);
  window.KoreaPlayground={HORIZON,LIGNE,RECUL,OEIL,METRE,LARGE,MILIEU,HAUT,k,pied,vu,monde,escalier,tremie,scene,cubes,lampesRue,lampesPlace,gensRue,gensPlace,chemin,pente,enseigne,ENSEIGNE,resources,pret,routes,
    // Le milieu de la toile de la scène, vu d'en bas ou d'en haut.
    toileX:lieu=>lieu==='playground'?toileA.x+toileA.l/2:scene.x+scene.l/2,
    set hana(z){moteur.hana=z;},outils:{ton,pose,barre,ombre,socle,eclaire,nappe,trace,loin,vent,ajoute}};
})();
