// Le Playground de Hongdae (홍익문화공원), au bout droit de la grande rue. Deux lieux :
// « playground », le pied du parc avec le grand escalier, et « place », en haut, avec la scène sous la toile.
// Tout est en mètres, relevé sur le vrai parc : X depuis le milieu du lieu, h la hauteur, z la distance derrière la ligne où marche Hana.
// Une seule règle, celle de metres.js, donne à la fois la taille, la hauteur sur l'image et la vitesse. Ne jamais régler l'une sans les autres.
// Tout est en volume. playground-volumes.js construit les bâtiments, l'escalier et la scène ; playground-ville.js les immeubles, les arbres et les massifs. Ici : le plan, et l'ordre dans lequel tout se dessine.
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
  // [x, y, largeur, hauteur] dans chaque planche, donnés par Tests/decors-playground.cjs et Tests/decors-playground-relief.cjs.
  // Les arbres, les massifs, les immeubles lointains et les objets des toits viennent des autres rues : le quartier est le même partout.
  const vide={boites:{},mesures:{},reliefs:{}},R=window.PlaygroundRelief||vide,G=window.GrandeRuePlanches||vide,I=window.IndustriellePlanches||vide,D=window.RueCalmePlanches||vide,DOSSIER='assets/playground/';
  const planches={...window.PlaygroundPlanches,...R.boites,arbres:D.boites.arbres,'arbres-bas':D.boites['arbres-bas'],massifs:D.boites.massifs,cerisiers:G.boites.arbres,toits:G.boites.toits,'ville-2':G.boites['ville-2'],'ville-loin':G.boites['ville-loin'],'salles-ville':I.boites['salles-ville'],'meubles-ville':I.boites['meubles-ville']};
  const mesures={...I.mesures,...G.mesures,...D.mesures,...R.mesures},reliefs={...G.reliefs,...R.reliefs};
  const AILLEURS={arbres:'calme/arbres','arbres-bas':'calme/arbres-bas',massifs:'calme/massifs',cerisiers:'grande-rue/arbres',toits:'grande-rue/toits','ville-2':'grande-rue/ville-2','ville-2-soir':'grande-rue/ville-2-soir','ville-loin':'grande-rue/ville-loin','ville-loin-soir':'grande-rue/ville-loin-soir',
    'salles-ville':'industrielle/salles-ville','meubles-ville':'industrielle/meubles-ville'};
  const NOMS=[...Object.keys(planches),'ville-2-soir','ville-loin-soir','sol-place','sol-rue'],NUIT='#7e7ba0';
  const moteur=KoreaMetres({large:4200,dossier:DOSSIER,planches,noms:NOMS,ailleurs:Object.fromEntries(Object.entries(AILLEURS).map(([n,f])=>[n,'assets/'+f])),
    encres:{mobilier:'#5c628e','sol-place':'#4b5684','sol-rue':'#525078',ateliers:'#8c86a4',maisonnettes:'#8c86a4',centre:'#8c86a4',toilettes:NUIT,cotes:NUIT,pierre:'#74728e',toile:'#8f86a4',tour:'#6c7098',ville:'#76729a',lettrage:'#d8ccd4',salles:'#f4ece6',meubles:'#f0e4dc','salles-ville':'#ffffff','meubles-ville':'#ffffff',
      arbres:{tronc:'#6a6484',prune:'#8a86b0',magnolia:'#94809e',pin:'#4c5e76',ginkgo:'#5d7270'},'arbres-bas':'#6a6484',cerisiers:{rose:'#947a9c',vert:'#5f6c74',tronc:'#6a6484'},massifs:'#6c7086',toits:'#6c7098'},
    lueurs:{toile:[['toile',.1,.5],['dossier',0,.3],['contremarche1',0,.24],['contremarche2',0,.24]]},sous:{'sol-place':[166,84,76]},
    // En haut, ceux qui partent vers la gauche prennent l'escalier : ils descendent avec les marches.
    cage:(v,ground,o,X)=>!!o.haut&&cage(v,ground,X,o.z),place:(o,x,X,y)=>o.haut?y+pente(monde(X))*METRE*k(o.z):KoreaTrottinette.ecarte('playground',x,y)});
  const {HORIZON,LIGNE,RECUL,OEIL,METRE,LARGE,MILIEU,calme,borne,ease,hasard,k,pied,monde,vu,image,feuillage,pret,ajoute,vent,ton,loin,pose,bande,trace,plat,face,barre,ombre,socle,
    ombrage,garde,eclaire,nappe,lampadaire,TETE,sol,mouille,petalesAuSol,petales,passant,derriere,debout,lumieres,soleil,premierPlan}=moteur;
  const relief=KoreaRelief(moteur,reliefs,planches,{teinteNuit:[.5,.49,.64]}),{fige}=KoreaVolumes(moteur,relief,{planches,mesures,reliefs});
  // Un bâtiment profond glisse plus qu'un mur : il refait son dessin plus souvent.
  const V=KoreaPlaygroundVolumes(moteur,relief,{planches,mesures,reliefs,chambre:(...a)=>N.basse.ville.chambre(...a),fige:(v,nom,X,z,bas,l,haut,peint,rythme)=>fige(v,nom,X,z,bas,l,haut,peint,rythme,{pas:5,genre:'volume',voisins:2})});
  const N=KoreaPlaygroundVille(moteur,relief,{planches,mesures,reliefs,fige,volumes:V,HAUT});
  // De combien le regard avance d'une image à l'autre : les dessins gardés s'en servent pour se relayer.
  let dernier=0;
  function regard(...suite){const v=moteur.regard(...suite);v.garde=true;v.vit=min(14,abs(v.eye-dernier));dernier=v.eye;v.ecrans=[];return v;}
  const PIERRE=[166,162,166];
  // Du plus loin au plus proche : [distance, peint].
  const range=liste=>{for(const [,peint] of liste.sort((a,b)=>b[0]-a[0]))peint();};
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

  // --- Les gens ----------------------------------------------------------------------------------------------------
  // vivant : le quartier reste animé tard, jusqu'au plus profond de la nuit.
  const sec=l=>l.wet<.2,vivant=l=>!(l.night>.5&&l.sunPath<.25)&&l.wet<.6,toujours=()=>true,enJournee=l=>l.night<.7&&l.wet<.5;

  // --- Le pied du parc --------------------------------------------------------------------------------------------------
  const flaquesRue=[[-13,.9,1],[-6.8,-1,1.3],[1.7,1.4,1.1],[7.6,-.6,1.2],[13.9,1.1,.9],[-10,-3.4,1.5],[4,-3.7,1.7],[15,-3.2,1.3]];
  const lampesRue=[[-5.85,3.7,true],[5.85,3.7,false],[-11.7,3.7,false],[11.4,3.7,true]];
  // Les ateliers partagés : [nom, X, hauteur du terrain, z, largeur, hauteur, profondeur, sol]. Derrière les deux plus bas, le terrain monte.
  const cubes=[['orange',-11,1.6,8.5,4.4,3.1,2.4],['rose',6.6,1.6,8.5,4.4,3.1,2.4],['jaune',-15.4,.9,6.4,3.4,2.8,2.6,[8.2,1.6]],['vert',12,.9,6.4,3.4,2.8,2.6,[8.2,1.6]]];
  // Quatre terrasses, de la plus haute à la plus basse. Chaque mur est planté dans l'herbe de la terrasse d'avant et s'arrête contre la bordure de l'escalier.
  const limon=z=>V.mesureEscalier(escalier,HAUT).large(z)+V.LIMON-.06;
  const TERRASSES=[{z:11,b:1.58,t:1.42,mur:'mur-haut'},{z:8.2,b:.88,t:.72,suite:11},{z:6.1,b:.5,t:.4,suite:8.2},{z:4.2,b:0,t:.52,suite:6.1}].map(o=>({...o,de:limon(o.z)}));
  // Rien ne pousse sous un atelier, ni contre ses murs.
  const nu=(X,z)=>cubes.every(([,x,,q,l,,p])=>X<x-.75||X>x+l+.75||z<q-.12||z>q+p+.5);
  // Devant le nom du village, l'herbe reste basse : on le lit toujours.
  const nom=X=>X>-21.6&&X<-16.6;
  const FLEURS=['azalees','spiree','hortensias','azalees-mauves','azalees'],BASSES=['primeveres','iris','tulipes-parc','azalees-mauves','herbes'];
  const MASSIFS=TERRASSES.slice(1).map((o,i)=>[-1,1].map(s=>N.parterre({de:s<0?-36:o.de+.5,a:s<0?-o.de-.5:36,h:o.b+o.t,z:[[9.1,10.5],[6.65,7.7],[4.75,5.6]][i],pas:[1.5,1.32,1.12][i],ids:i?[...BASSES,...FLEURS.slice(0,i<2?4:1)]:FLEURS,graine:11+i*7+s,taille:[1,.8,.72][i],libre:nu}).map(p=>!i&&nom(p[1])?['primeveres',p[1],p[2],9.2+.5*(p[3]-9),1,p[5]]:p)));
  const BASSE=N.plante('bas',[['vert',-34,22,7.6],['ginkgo',-29.4,20.5,10.4],['ginkgo',-11,22.6,9.8],['cerisier',-2.2,20.4,7],['vert',2.6,24.4,7.2],['cerisier',10.6,17.4,7.4],['ginkgo',16.4,19.4,10.2],['cerisier',22.6,16.8,7],['vert',28,20,7.6],['ginkgo',34.4,18.4,9.8],['pin',-8.9,16.4,5.4],['pin',19.6,14.6,5]].map(([e,X,z,t])=>[e,X,z,t,{sol:HAUT}]));
  const DEVANT=N.plante('devant',[['cerisier',14.7,9.9,5.4,{sol:1.6}],['cerisier',-14.2,9.9,5.8,{sol:1.6}],['vert',18.7,5.2,5.2,{sol:.52}],['vert',-22.6,5.2,5,{sol:.52}]]);
  // Tout un côté de l'escalier, du haut vers le bas.
  function cote(v,s){
    const ici=o=>o.X*s>0,[A,B,C,E]=TERRASSES,arbres=h=>DEVANT.filter(o=>ici(o)&&abs(o.sol-h)<.1).map(o=>[o.z,()=>N.arbre(v,o)]),fleurs=i=>MASSIFS[i][s<0?0:1].map(o=>[o[3],()=>N.touffe(v,o)]),boites=h=>cubes.filter(o=>o[1]*s>0&&o[2]===h).map(o=>[o[3],()=>V.atelier(v,o)]);
    V.terrasse(v,s,A);
    if(s<0){V.lettres(v,'n-parc',-20.75,2.06,11,3.35,{d:.12});if(v.lueur>.02)eclaire(v,-19.1,2.4,10.9,2.5,'#fff0d8',.35*v.lueur);}
    V.terre(v,s,B);range([...fleurs(0),...arbres(1.6),...boites(1.6)]);V.terrasse(v,s,B);
    V.terre(v,s,C);range([...fleurs(1),...boites(.9)]);V.terrasse(v,s,C);
    V.terre(v,s,E);range([...fleurs(2),...arbres(.52)]);V.terrasse(v,s,E);
  }
  // Le ciel. Sur téléphone, il est sur le calque des immeubles les plus lointains (calques.js). Rend faux tant que le décor n'est pas là.
  function ciel(v,ground){
    const {c,l}=v,plein=pret(),peint=w=>KoreaParc.ciel(w.c,w.camera,w.view,l,ground+HORIZON-LIGNE);
    if(!plein||!window.KoreaCalques?.actif)peint({c,camera:v.camera,view:v.view});else v.ciel0=w=>{w.c.save();w.c.translate(0,LIGNE-ground);peint(w);w.c.restore();};
    return plein;
  }
  // Un calque pour ce qui est entre loin et pres, en mètres. Sur ordinateur, c'est peint tout de suite.
  const tranche=(v,nom,loin,pres,repos,peint)=>moteur.calque(v,nom,{k:(k(loin)+k(pres))/2,ecart:(k(pres)-k(loin))/2+.01,repos,a:pied(0,pres)+24},peint);
  function fondRue(ctx,ground,time,camera,view,playerX,montre){
    const v=regard(ctx,ground,time,camera,view),{l}=v;HongdaeDistrict.resetLights(l);
    if(!ciel(v,ground))return;
    ctx.save();ctx.translate(0,ground-LIGNE);
    // Hongdae derrière le parc, puis la place vue d'en bas : ses arbres, la scène et sa toile, les deux maisonnettes.
    N.basse.peint(v,v=>[...BASSE.map(o=>[o.z,()=>N.arbre(v,o)]),[toileA.z+5.9,()=>V.haubans(v,toileA,HAUT)],[toileA.z+4.5,()=>V.estrade(v,{...toileA,bas:scene.bas,haut:scene.haut},HAUT)],
      [toileA.z+1.5,()=>{for(const X of [.4,toileA.l-.5])V.mat(v,toileA.x+X,HAUT,3.72,toileA.z+1.5);V.toile(v,toileA,HAUT,'toile-basse');V.guirlande(v,toileA,HAUT);fete('appel',v,toileA.x+toileA.l/2,HAUT+3.9,toileA.z+2,.85);}],
      [14.01,()=>V.maison(v,'bleue',-7.3,HAUT,14)],[14,()=>V.maison(v,'ocre',4.3,HAUT,14)],
      [12.2,()=>{for(const [a,b] of [[-40,-8.1],[8.1,40]])bande(v,'massifs','buis',a,b,HAUT-.05,12.2,3.4,.72);}],
      [11.3,()=>{garde(v,-40,-limon(11.3)-.1,HAUT,11.3);garde(v,limon(11.3)+.1,40,HAUT,11.3);}]]);
    // Le trottoir de briques rouges va jusqu'au pied du premier muret. L'escalier et les terrasses sont posés dessus.
    sol(v,'sol-rue',pied(0,4.25),2.4);mouille(v,pied(0,4.2),flaquesRue);
    // De l'intérieur de l'escalier, sa bordure cache un peu les terrasses ; de l'extérieur, ce sont elles qui la cachent.
    tranche(v,'pg-terrasses',11,4,.12,v=>{const avant=[-1,1].filter(s=>V.dedans(v,escalier,s));for(const s of avant)cote(v,s);V.escalier(v,escalier,HAUT);for(const s of [-1,1])if(!avant.includes(s))cote(v,s);});
    socle(v,-40,34.6,4.2,.4,.85);socle(v,5.4,34.6,4.2,.4,.85);socle(v,-5,10,4,.3,.6);
    for(const [X,z,r] of [[-19.6,2.3,3.1],[-13.6,1.5,2.4],[-8.6,.7,2.2],[8.9,1.2,2.3],[15.4,2,3],[19.4,.9,2.4]])ombrage(v,X,z,r);
    for(const [X,z,m] of lampesRue)lampadaire(v,X,z,0,m);
    fete('habille');fete('entree',v);
    V.banc(v,9.4,3.2);if(couple(v,ground,'couple-escalier',10.6,3.12))ombre(v,10.6,3.1,.7,.2);
    corbeille(v,7,3.5);V.borne(v,-8.3,3.4);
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
  function corbeille(v,X,z){ombre(v,X+.275,z,.34,.3);pose(v,'mobilier','corbeille',X,0,z,.55);}
  // Deux amis assis côte à côte, déjà dessinés pour la grande rue.
  function couple(v,ground,id,X,z){
    const B=window.HongdaeBlock,sheet=B?.sheets.benchdate,x=vu(X,z,v.eye);if(!sheet?.naturalWidth||loin(v,x-90,x+90)||!KoreaStreetLife.present(id,sec(v.l)&&vivant(v.l)))return false;
    const f=[0,1,2,1,0,3,4,3][floor(v.t/2.6)%8],[sx,sy,w,q,axe]=B.atlas.benchdate[f],H=1.29*k(z)*METRE;
    HongdaeWeather.litPose(v.c,x,pied(0,z),130,130,c=>c.drawImage(sheet,sx,sy,w,q,x-axe*H/q,pied(0,z)-H,w*H/q,H),monde(X),false,.3);return true;
  }
  // La place, en mètres. pergola : { X, l, z, p, t }. rond : la bordure ronde et son ginkgo.
  const PERGOLA={X:-12.1,l:5.4,z:6.1,p:1.8,t:2.6},ROND={X:-14.6,z:5,r:1.95};
  const [GINKGO]=N.plante('rond',[['ginkgo',ROND.X,ROND.z,7.9,{sol:.2,bas:2.4}]]);
  const PARTERRE=[[-1.2,.75,.62],[-.55,1.05,.7],[.35,1.15,.66],[1.1,.7,.6],[-1.35,-.35,.62],[-.8,-1,.66],[.05,-1.3,.7],[.85,-1,.62],[1.35,-.3,.6]].map(([x,z,q],i)=>[['primeveres','azalees-mauves','iris','herbes','tulipes-parc'][i%5],ROND.X+x,.2,ROND.z+z,q,!!(i%2)]);
  // Derrière la place : la pelouse et sa haie, puis la rue qui longe le parc.
  const HAUTE=N.plante('haut',[['ginkgo',-31,19.4,10],['vert',-25.6,17.4,7],['cerisier',-19.6,18.6,7.4],['vert',-13,20.8,7.4],['cerisier',-8.4,17.2,6.8],['ginkgo',-2.6,21.6,10.2],['pin',3.6,17.6,5.6],['cerisier',9,18.8,7],['vert',14.6,21.4,7.4],['ginkgo',26,18,9.8],['cerisier',30.6,16.6,6.8],['pin',36,18,5.6]]);
  const BOSQUETS=[...N.parterre({de:-38,a:38,h:0,z:[15,16.2],pas:2.7,ids:['azalees','spiree','hortensias','rocher'],graine:31}),...N.parterre({de:-38,a:38,h:0,z:[22,23.6],pas:3.6,ids:['spiree','azalees-mauves','bambous','hortensias'],graine:43})];
  const BORDURE=N.parterre({de:-38,a:38,h:0,z:[12.35,12.85],pas:1.35,ids:['primeveres','iris','azalees-mauves','herbes','tulipes-parc'],graine:57,taille:.66,libre:X=>![[-21.9,-14],[8.4,14],[15.2,24.5]].some(([a,b])=>X>a&&X<b)});
  // L'arrivée de l'escalier : une ouverture dans la place. Les marches descendent vers la gauche.
  function ouverture(v){
    const {c}=v,{bord,de,a,marche,n}=tremie,p=HAUT/escalier.n;if(max(vu(bord+1,a,v.eye),vu(bord+1,de,v.eye))<v.gauche)return;
    c.save();c.beginPath();for(const [X,z] of [[-24,de],[bord,de],[bord,a],[-24,a]])c.lineTo(vu(X,z,v.eye),pied(0,z));c.closePath();c.clip();
    // Le mur du fond de la cage, puis chaque marche, de la plus basse à la plus haute.
    face(v,-24,-3,9,3,a,ton(v,PIERRE,.7));bande(v,'pierre','mur-haut',-24,bord,-1.46,a,10,1.46);bande(v,'pierre','mur-haut',-24,bord,-2.94,a,10,1.48);
    for(let i=n+8;i>=1;i--){const X=bord-marche*i;plat(v,X,marche+.01,-i*p,de,a,ton(v,PIERRE,1.12-.026*i));barre(v,[[X+marche,-i*p,de],[X+marche,-i*p,a]],ton(v,PIERRE,.62-.01*i),.018);}
    const g=c.createLinearGradient(vu(bord,1,v.eye),0,vu(bord-3.4,1,v.eye),0);g.addColorStop(0,'#1b1e3300');g.addColorStop(1,'#1b1e3377');c.fillStyle=g;c.fillRect(v.gauche,700,vu(bord,a,v.eye)-v.gauche,420);
    c.restore();
    // La bande jaune à picots prévient que l'escalier commence, comme partout à Séoul.
    plat(v,bord+.3,.6,0,de,a,ton(v,[214,170,74]));
    c.save();c.fillStyle=ton(v,[240,204,112]);for(let i=0;i<15;i++)for(let j=0;j<3;j++){const z=de+.16+i*.3,x=vu(bord+.42+j*.18,z,v.eye),r=.036*k(z)*METRE;c.beginPath();c.ellipse(x,pied(0,z),r,r*.4,0,0,7);c.fill();}c.restore();
    plat(v,bord,.3,0,de,a,ton(v,PIERRE,1.24));plat(v,-24,24+bord,0,de-.28,de,ton(v,PIERRE,1.24));
    bande(v,'pierre','couronne',-24,bord,-.1,a+.02,10,.14);garde(v,-24,bord,0,a);
  }
  // Le sol de la place cache ce qui est plus bas que lui : dans l'escalier, on ne voit les jambes que par l'ouverture.
  // X, z : où marche la personne, en mètres. Vrai : le pinceau est limité, il faut le rendre (restore) après le dessin.
  function cage(v,ground,X,z){
    const {c}=v,{bord,de,a}=tremie,u=(bord-X)/AVANCE;if(u<=0||loin(v,vu(X,z,v.eye)-90,vu(X,z,v.eye)+90))return false;
    // L'ombre au sol s'en va petit à petit pendant que la personne passe le bord.
    const h=ground-LIGNE,bas=pied(0,z)+h+2+90*max(0,1-u),x0=v.gauche-600;
    c.save();c.beginPath();c.rect(x0,h-600,v.view+1200,bas-h+600);
    c.moveTo(vu(-24,a,v.eye),pied(0,a)+h);for(const [x,y] of [[bord,a],[bord,de],[-24,de]])c.lineTo(vu(x,y,v.eye),pied(0,y)+h);c.closePath();c.clip();return true;
  }
  // Devant l'ouverture, la rambarde passe par-dessus ceux qui sont dans l'escalier.
  function rebord(v){
    const {bord,de}=tremie;if(vu(bord,de,v.eye)<v.gauche)return;
    // Un garde-corps de chaque côté : personne ne tombe dans l'escalier.
    garde(v,-24,bord,0,de);
  }
  function fondPlace(ctx,ground,time,camera,view,playerX,montre){
    const v=regard(ctx,ground,time,camera,view),{l}=v;HongdaeDistrict.resetLights(l);
    if(!ciel(v,ground))return;
    ctx.save();ctx.translate(0,ground-LIGNE);
    // Hongdae, la rue qui longe le parc, la pelouse et ses arbres.
    N.haute.peint(v,v=>[[900,()=>N.dehors(v,{z0:13.8,haie:24.6,rue:26.2,z:43})],[24.6,()=>N.haie(v,24.6)],...HAUTE.map(o=>[o.z,()=>N.arbre(v,o)]),...BOSQUETS.map(o=>[o[3],()=>N.touffe(v,o)])]);
    sol(v,'sol-place',pied(0,14),4.8);mouille(v,pied(0,13.6),flaquesPlace);
    tranche(v,'pg-haie',13.7,12.3,.12,v=>{garde(v,-40,40,0,13.7);N.haie(v,13.2,0,.62);for(const o of BORDURE)N.touffe(v,o);});
    for(const [X,z,r] of [[-13.6,3.4,3.4],[-19.5,6.6,2.6],[-8.6,9.4,2.6],[9.6,5.6,2.6],[13.3,2.4,2.2],[21,3.2,3]])ombrage(v,X,z,r);
    // Les bâtiments, la scène, la pergola, l'arbre rond et les objets, du plus loin au plus proche.
    range([
      [11.02,()=>tranche(v,'pg-maisons',11.4,8.2,.16,v=>{V.maison(v,'ocre',-21.4,0,11);V.maison(v,'bleue',-17.4,0,11);V.centre(v,15.6,0,9.2);V.toilettes(v,8.8,0,8.2);})],
      ...lampesPlace.map(([X,z,m])=>[z,()=>lampadaire(v,X,z,0,m)]),
      // Une artiste peint devant les ateliers.
      [8.45,()=>peintre(v,ground)],[8.4,()=>{ombre(v,-18.05,8.4,.4,.24);pose(v,'mobilier','chevalet',-18.7,0,8.4,.95);}],
      [scene.z+5.9,()=>{V.haubans(v,scene,0);fete('appel',v,scene.x+scene.l/2,3.9,scene.z+4.6);}],
      [scene.z+1.4,()=>{
        V.estrade(v,scene);fete('fond',v);fete('devantScene',v,danseurs(v,ground));
        for(const X of [.4,scene.l-.5])V.mat(v,scene.x+X,scene.bas,3.3,scene.z+1.5);V.toile(v,scene,0,'toile-haute');V.guirlande(v,scene,0);
      }],
      [PERGOLA.z,()=>tranche(v,'pg-pergola',7.9,4.2,.1,v=>{V.pergola(v,PERGOLA,v=>{V.banc(v,PERGOLA.X+1.5,PERGOLA.z+1);if(couple(v,0,'couple-pergola',PERGOLA.X+2.7,PERGOLA.z+.95))ombre(v,PERGOLA.X+2.7,PERGOLA.z+.9,.7,.2);});
        V.rond(v,ROND,v=>GINKGO&&N.arbre(v,GINKGO),(v,s)=>{for(const o of PARTERRE)if((o[3]-ROND.z)*s>0)N.touffe(v,o);});})],
      [7.9,()=>corbeille(v,7.35,7.9)],[8.9,()=>V.borne(v,13.95,8.9)],[4.4,()=>V.banc(v,18.75,4.4)]
    ]);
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
    ahead(ctx,l,ground,camera,view){const v=moteur.regard(ctx,ground,l.time,camera,view);for(const o of gens)if(o.z<moteur.hana)passant(v,ground,o);if(gens===gensRue)KoreaTrottinette.peintGaree(ctx,'playground',camera,view,true);},
    foreground(ctx,time,camera,view,ground,playerX,span,walkLine){
      const v=moteur.regard(ctx,ground,time,camera,view);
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
  // Le pied arrière reste sur la place un court instant : elle ne commence à descendre qu'une fois le bord passé.
  const AVANCE=.3,pente=x=>max(0,(monde(tremie.bord)-x)/METRE-AVANCE)*HAUT/escalier.n/tremie.marche;
  const coupe=(c,ground,time,camera,view,x)=>cage(moteur.regard(c,ground,time,camera,view),ground,(x-MILIEU)/METRE,0);

  const calmeRoute=()=>({cars:[],rider:null,flock:null,playerOffset:0});
  const parc=o=>({local:'홍대 놀이터',width:LARGE,parc:true,vue:'playground',musique:'stroll',road:calmeRoute(),heightAboveWalk:LIGNE,places:[],src:DOSSIER+'cotes.webp',
    get image(){return moteur.images.cotes??=new Image();},get resources(){return resources();},...o});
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
  window.KoreaPlayground={HORIZON,LIGNE,RECUL,OEIL,METRE,LARGE,MILIEU,HAUT,k,pied,vu,monde,escalier,tremie,scene,cubes,lampesRue,lampesPlace,gensRue,gensPlace,chemin,pente,coupe,enseigne,ENSEIGNE,resources,pret,routes,
    // Le milieu de la toile de la scène, vu d'en bas ou d'en haut.
    toileX:lieu=>lieu==='playground'?toileA.x+toileA.l/2:scene.x+scene.l/2,
    set hana(z){moteur.hana=z;},outils:{ton,pose,barre,ombre,socle,eclaire,nappe,trace,loin,vent,ajoute},
    planches,mesures,reliefs,volumes:V,ville:N,arbres:{bas:BASSE,devant:DEVANT,haut:HAUTE},massifs:{bas:MASSIFS.flat(2),haut:[...BOSQUETS,...BORDURE]},pergola:PERGOLA,rond:ROND,toileA};
})();
