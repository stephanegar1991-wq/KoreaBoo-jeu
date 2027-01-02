// Le parc derrière la rue résidentielle, en volume. Il suit le vrai parc de l'ancienne voie ferrée de Yeonnam-dong : une rangée de grands ginkgos,
// un petit ruisseau clair, une longue promenade de sable et de pavés, deux rails gardés dans leurs cailloux, une grande pelouse avec ses pruniers,
// ses magnolias et ses pins, puis une rue de petits cafés et Séoul qui continue.
// Tout est en mètres, avec la règle de metres.js : X part du bout gauche de la rue, h du sol, z du mur des façades. k=13/(13+z).
// PLAN donne les distances ; le sol dessiné par Tests/sol-rue-residentielle.cjs suit les mêmes. Ne jamais changer l'un sans l'autre.
// L'allée qui part du trottoir (AXE) reste libre jusqu'à la rue des cafés.
// Les maisons sont dans rue-calme.js, qui se sert des mêmes outils. La résidence Sodam regarde ce parc par ses fenêtres (« fenetre »).
window.KoreaParcCalme=(() => {
  'use strict';
  const {min,max,abs,floor,round,sin}=Math;
  const vide={boites:{},mesures:{},reliefs:{}},D=window.RueCalmePlanches||vide,G=window.GrandeRuePlanches||vide,I=window.IndustriellePlanches||vide;
  // ART : un point des anciens décors de cette rue. La résidence Sodam et les habitants comptent encore avec lui.
  const M=95.1,ART=1.57,HAUT=50.7;
  // Ces planches viennent des deux autres rues : cerisiers, immeubles lointains, objets des toits, murs de côté, plantes grimpantes.
  const AILLEURS={cerisiers:'grande-rue/arbres','ville-2':'grande-rue/ville-2','ville-2-soir':'grande-rue/ville-2-soir','ville-loin':'grande-rue/ville-loin','ville-loin-soir':'grande-rue/ville-loin-soir',toits:'grande-rue/toits',lierre:'grande-rue/lierre',dehors:'grande-rue/dehors',
    'cotes-ville':'industrielle/cotes','cotes-ville-soir':'industrielle/cotes-soir','meubles-ville':'industrielle/meubles-ville'};
  // Les boutiques et les maisons de la rue, vues par leurs vitrines : leurs dessins sont avec ceux de l'intérieur (boutique-volume.js).
  const SALLES={'dream-salle':['dream',window.PlanchesDream],'bloom-salle':['bloom',window.PlanchesBloom],'ongi-salle':['ongi',window.PlanchesOngi],'daon-salle':['daon',window.PlanchesDaon],'haru-salle':['haru',window.PlanchesHaru],'paw-salle':['paw',window.PlanchesPaw],
    'core-salle':['core',window.PlanchesCore],'jeongdam-salle':['jeongdam',window.PlanchesJeongdam],'residence-salle':['residence',window.PlanchesResidence],'villa-salle':['villa',window.PlanchesVilla],'sodam-salle':['sodam',window.PlanchesSodam]};
  for(const n of Object.keys(SALLES))if(!SALLES[n][1]?.boites.vitrine)delete SALLES[n];
  for(const [n,[d]] of Object.entries(SALLES))for(const s of ['','-soir'])AILLEURS[n+s]=`rooms/${d}/vitrine${s}`;
  const planches={...D.boites,...Object.fromEntries(Object.entries(SALLES).map(([n,[,p]])=>[n,p.boites.vitrine])),cerisiers:G.boites.arbres,'ville-2':G.boites['ville-2'],'ville-loin':G.boites['ville-loin'],toits:G.boites.toits,lierre:G.boites.lierre,dehors:G.boites.dehors,'cotes-ville':I.boites.cotes,'meubles-ville':I.boites['meubles-ville']};
  const mesures={...I.mesures,...G.mesures,...D.mesures},reliefs={...G.reliefs,...D.reliefs};
  const DOUBLES=['quartier','ville-2','ville-loin','cotes-ville'],SIMPLES=['arbres','arbres-bas','cerisiers','massifs','parc','toits','sol-parc','allee'];
  const NOMS=[...DOUBLES.flatMap(n=>[n,n+'-soir']),...SIMPLES].filter(n=>planches[n.replace('-soir','')]||n==='sol-parc'||n==='allee');
  const moteur=KoreaMetres({large:0,dossier:'assets/calme/',planches,noms:NOMS,ailleurs:Object.fromEntries(Object.entries(AILLEURS).map(([n,f])=>[n,'assets/'+f])),
    regle:{horizon:691.9,ligne:859.9,recul:13,metre:M,oeil:1.766},sous:{'sol-parc':[112,150,70]},
    encres:{arbres:{tronc:'#6a6484',prune:'#8a86b0',magnolia:'#94809e',pin:'#4c5e76',ginkgo:'#5d7270'},'arbres-bas':'#6a6484',cerisiers:{rose:'#947a9c',vert:'#5f6c74',tronc:'#6a6484'},massifs:'#6c7086',parc:{'lampadaire-allume':'#ffffff',borne:'#dcd0c4','':'#74728e'},toits:'#6c7098','sol-parc':'#566386',allee:'#7a7694',
      // Les objets de la rue (rue-calme.js). Une lampe, un livre dans une vitrine éclairée gardent leur couleur.
      auvents:'#a698a6',balcons:'#7c7a92',pentes:'#6a6a8c',rives:'#76728c',pots:'#8c8096',lierre:{ros:'#8e7a90',touffe:'#8e7a90',lierre:'#66746f',guirlande:'#726f76'},dehors:'#86869a',rue:{lanterne:'#ffffff',cone:'#ffffff',lampe:'#ffffff',interphone:'#a89eac','':'#8a8298'},poteaux:'#706a86',
      'vitrines-c':'#e4d8d6',complements:{'porte-villa':'#c8bac4',marches:'#7a7694','muret-perron':'#7a7694',arrosoir:'#7a7694','jardiniere-fleurs':'#7a7694','':'#e4d8d6'},salles:'#f4ece6',fonds:'#ffffff','meubles-ville':'#ffffff',trottoir:'#6e6c8a',chaussee:'#5c5f86'}});
  const {HORIZON,LIGNE,k,pied,vu,images,image,loin,pose,pan,bande,barre,ombre,ombrage,eclaire,nappe,ton,borne,calme,hasard,brume,seoul,moment,allumage}=moteur;
  const relief=KoreaRelief(moteur,reliefs,planches,{teinteNuit:[.5,.49,.64]});
  const outils=KoreaVolumes(moteur,relief,{planches,mesures,reliefs,cotes:['cotes',10,8.86],pendant:a=>a==='lierre',
    vivant:(a,id)=>a==='lierre'?1:a==='massifs'?/murette|buis|rocher/.test(id)?0:.8:a==='pots'?/jarre|seau-blanc|caisse|panier/.test(id)?0:.6:0,
    eclats:{frigo:[.6,1.1,'#b3edff',.28],lanterne:[.55,.8,'#ffc276',.8],cone:[.1,1.1,'#ffb45e',.75],'lampe-hanok':[.5,.8,'#ffc88a',.8],'lanterne-papier':[.5,1,'#ffd9a0',.6],suspension1:[.3,1,'#ffd49a',.6],suspension2:[.3,1,'#ffd49a',.6],'lampe-email':[.3,1,'#ffd49a',.6],'lampadaire-salon':[.12,1,'#ffd49a',.7],'lampe-table':[.25,.7,'#ffd49a',.7]}});
  const {fige}=outils,pret=()=>NOMS.every(n=>images[n]?.naturalWidth),resources=()=>NOMS.map(image);

  // --- Le plan --------------------------------------------------------------------------------------------
  const AXE=70.24;
  const PLAN={ginkgos:8.9,haie:10.4,eau:[12.55,14.25],promenade:[15.4,19.7],lampes:15.12,files:[16.4,18.7],bancs:20.15,voie:[21.6,24.4],pelouse:[25,42],bordure:42.7,rue:[43.6,47.2],cafes:48,quartier:80,tours:125,allee:1.84};
  // Les maisons de la rue, [X0, X1, hauteur sûre] : ce qu'elles cachent n'est pas dessiné. rue-calme.js les construit.
  const MAISONS=[[1.56,6.9,5.3],[7.8,14.45,8.4],[15.6,20.1,5.4],[20.66,27.45,7.2],[27.86,34.9,7.8],[35.5,41.1,8.3],[44.36,52.76,6.5],[57.33,65.26,7.4],[73.5,80.45,8.4],[82.03,88.48,6.9],[89.6,94.8,7.1],[94.95,103.1,2.1]];
  // De part et d'autre de l'allée, à intervalles réguliers, avec un peu de hasard : le parc ne change pas d'une visite à l'autre.
  function range(premier,pas,ecart=0,graine=1,de=-46,a=152){
    const l=[];for(const s of [-1,1])for(let i=0;;i++){const X=AXE+s*(premier+i*pas+(i?ecart*(2*hasard(i,graine+s)-1):0));if(X<de||X>a)break;l.push({X:+X.toFixed(2),i,s,n:hasard(i,graine*3+s)});}
    return l.sort((p,q)=>p.X-q.X);
  }

  // --- La ville derrière le parc -----------------------------------------------------------------------------
  // La rue des cafés donne sur la pelouse. Derrière, les immeubles du quartier, puis les grandes résidences de Séoul.
  const CAFES={
    'q-the':{tranche:[.045,.075],cotes:['cote-6','cote-6'],gouttiere:5.75,faitage:7.5,retrait:.22,toit:[]},
    'q-terrasses':{cotes:['cote-3','cote-3'],grille:true,toit:[['toit-terrasse',1.4,1.4],['toit-sortie',5,2.6]]},
    'q-villa':{cotes:['cote-6','cote-6'],toit:[['toit-cheminee',5,2],['toit-jarres',1,1.2]]},
    'q-pain':{cotes:['cote-2','cote-2'],toit:[['toit-clims',.8,1.5],['toit-antenne',3.2,2]]},
    'q-pilotis':{cotes:['cote-1','cote-1'],grille:true,toit:[['toit-bleu',6.6,1.8],['toit-etendage',2,1.4]]},
    'q-studio':{cotes:['cote-3','cote-3'],toit:[['toit-turbine',1.2,1.2],['toit-turbine',2.2,1.2]]},
    'q-balcons':{cotes:['cote-3','cote-3'],grille:true,toit:[['toit-sortie',4.4,2.2],['toit-terrasse',1,1.2]]},
    'q-brique':{cotes:['cote-3','cote-3'],toit:[['toit-sortie',.8,2],['toit-antenne',4.4,1.5]]}
  };
  const QUARTIER={'d-barre':{cotes:['cote-3','cote-3'],toit:[['toit-sortie',6,2],['toit-bleu',10.5,2.4]]},'d-mince':{cotes:['cote-3','cote-3'],toit:[['toit-clims',1.6,1.6]]},'d-gosiwon':{cotes:['cote-4','cote-4'],toit:[['toit-bleu',1,1.4]]},'d-retrait':{cotes:['cote-3','cote-3'],toit:[['toit-antenne',2,1.4]]}};
  // La maison de thé fait face à l'allée. Entre deux cafés, une petite rue ou un jardin laisse voir plus loin. Deux voisins n'ont jamais la même hauteur, et la suite est assez longue pour ne jamais montrer deux fois le même café.
  const SUITE=['q-the','q-pain','q-terrasses','q-villa','q-balcons','q-studio','q-brique','q-pilotis'].filter(n=>mesures[n]),VIDES=[4.6,6.2,3.4,8,4.2,7,4.8,7.2];
  const LOIN=['d-barre','d-gosiwon','d-retrait','d-mince'].filter(n=>mesures[n]);
  const serre=(l,a,b)=>l.filter(o=>o.X<b&&o.X+o.l>a);
  const rangs=({aligne})=>[
    {atlas:'ville-2',z:PLAN.quartier,p:6,bas:0,voile:.2,plan:QUARTIER,liste:LOIN.length?serre(aligne(LOIN,[7,9,6,11],AXE+6,190),-75,190):[]},
    {atlas:'quartier',z:PLAN.cafes,p:6,bas:0,voile:.1,fente:0,suit:true,avant:v=>{for(const o of JARDINS)arbre(v,o);},plan:CAFES,liste:SUITE.length?serre(aligne(SUITE,VIDES,AXE-3.6,160),-50,155):[]}
  ];
  // Ceux qui se promènent : deux files sur la promenade, quelques personnes devant les cafés. Très tard, il en reste deux.
  const tard=l=>l.night>.5&&l.sunPath<.2,vivant=l=>!tard(l),sec=l=>l.wet<.25&&vivant(l),jour=l=>l.night<.6&&l.wet<.25;
  const QUI=['coat','denim','lilac','tan','sage','olive','rose','coal'];
  const GENS=Array.from({length:20},(_,i)=>{const cafe=i>=14;return {id:'parc-'+i,n:i+1,qui:QUI[(i*3+(i>>3))%8],dir:i%2?-1:1,z:cafe?[44.6,46.2][i%2]:PLAN.files[i%2],v:1.02+.18*hasard(i,31),de:(i*.618+.07)%1,taille:1.62+.15*hasard(i,32),haut:0,pause:5,long:176,milieu:53,quand:i<2?()=>true:i%4===2?jour:i%4===3?sec:vivant};});
  const HALOS={'q-the':[[.42,1.6,'#ffc070',2.4],[.5,4.6,'#ffc88a',1.8]],'q-pain':[[.4,1.7,'#ffb860',2.4]],'q-terrasses':[[.5,1.7,'#ffc070',3.2]],'q-villa':[[.5,1.7,'#ffd09a',1.6]],'q-balcons':[[.5,1.7,'#ffb050',2.8]],'q-studio':[[.4,1.7,'#ffc88a',2.6]],'q-brique':[[.5,1.6,'#ffd09a',2.4]],'q-pilotis':[[.5,1.4,'#ffd09a',2]]};
  const BANDES=[21,11.8,7.6];
  const ville=KoreaVille(moteur,relief,{boites:planches,mesures,ZF:0,H:0,axe:AXE,maisons:MAISONS,plan:{nom:'parc',bandes:BANDES,rue:{h:0,bord:99,gens:PLAN.files,lampes:43.4,facades:PLAN.cafes},rangs,halos:HALOS,gens:GENS,chambres:{},lampes:[],poteaux:[],cotes:'cotes-ville',tranche:true,fente:[118,134,118]}});

  // Les grandes résidences : des tours de vingt étages. Le haut du dessin, puis ses étages répétés jusqu'en bas. h : leur hauteur, en mètres.
  const TOURS=['loin-1','loin-4','loin-1','loin-2','loin-4','loin-1','loin-4'].map((id,i)=>({id,X:-78+i*46+13*hasard(i,51),z:PLAN.tours+26*hasard(i,52),h:52+18*hasard(i,53)})).sort((a,b)=>b.z-a.z);
  // Au pied des tours, une colline de maisons et d'arbres en fleurs.
  const COLLINES=[-66,8,96,176];
  function lointain(v){
    seoul(v,430);brume(v,430,740,.3);
    const m=mesures['loin-3'];if(m)for(const X of COLLINES)pose(v,'ville-loin','loin-3',X,0,168,m[0]*1.3);
    for(const o of TOURS){
      const m=mesures[o.id],box=planches['ville-loin']?.[o.id];if(!m||!box)continue;const [l,t]=m;
      let h=o.h-t;pose(v,'ville-loin',o.id,o.X,h,o.z,l);
      // Les étages du milieu du dessin se suivent : le raccord tombe toujours entre deux étages.
      const pas=o.id==='loin-1'?[.236,.8815]:o.id==='loin-4'?[.187,.8715]:[.25,.8395],T=t*(pas[1]-pas[0]);
      for(h+=t*(1-pas[1]);h>-T;){h-=T;pose(v,'ville-loin',o.id,o.X,h,o.z,l,{t:T+.04,rang:pas});}
    }
    // La nuit, un voile plus épais : les tours restent loin, leurs fenêtres se fondent dans le soir.
    brume(v,250,740,.34+.26*v.lueur);
  }

  // --- Les arbres ----------------------------------------------------------------------------------------------
  // [côté de la tige, pente] des branches de chaque essence : deux dressées, une à gauche, une à droite.
  const PORT=Object.fromEntries(['face','bas','sombre'].map(f=>[f,[[0,82],[0,70],[1,14],[-1,8]]]));
  const ROSE={face:[[0,84],[0,72],[1,18],[-1,8]],bas:[[0,-8],[0,48],[1,18],[-1,8]],sombre:[[0,72],[1,18],[-1,8],[0,48]]},VERT={face:[[0,84],[0,70],[1,14],[-1,6]],bas:[[0,70],[1,14],[-1,6]],sombre:[[0,84],[0,70],[1,14],[-1,6]]};
  const FORET=planches.arbres&&planches.cerisiers?{...Object.fromEntries(['ginkgo','prune','magnolia','pin'].map(n=>[n,KoreaArbres(moteur,planches,mesures,'arbres',{branches:PORT,prefixe:n+'-'})])),
    cerisier:KoreaArbres(moteur,planches,mesures,'cerisiers',{branches:ROSE,prefixe:'rose-'}),vert:KoreaArbres(moteur,planches,mesures,'cerisiers',{branches:VERT,prefixe:'vert-'})}:null;
  const pres=(X,l)=>abs(X-AXE)<PLAN.allee+l;
  const ARBRES=[
    // La haute rangée de ginkgos : droits, serrés, juste derrière les maisons.
    ...range(4.7,7.4,.5,1).map(({X,n,i})=>({e:'ginkgo',tronc:n>.5?'tronc-ginkgo1':'tronc-ginkgo2',X,z:PLAN.ginkgos,haut:12.6+2.6*n,bas:3.9,rx:1.95,rz:.9,n:30,pointe:.8,taille:1.12,devant:8.25,miroir:!!(i%2)})),
    // Sur la pelouse : les cerisiers près de l'allée, le bois de pruniers blancs, les magnolias, les pins.
    ...range(6.6,14.6,1.6,2).map(({X,n,i})=>({e:'cerisier',tronc:n>.5?'tronc1':'tronc2',X,z:26.6+1.8*n,haut:6.6+1.2*n,bas:2.3,rx:2.9,rz:1.8,n:26,taille:1.35,miroir:!!(i%2)})),
    ...range(10.4,7.3,1.5,3).map(({X,n,i})=>({e:i%4===3?'magnolia':'prune',tronc:i%4===3?'tronc-magnolia':'tronc-prune',planche:i%4===3?undefined:'arbres-bas',X,z:33+5.5*n,haut:4.6+.9*n,bas:1.7,rx:2.3,rz:1.6,n:20,taille:1.12,miroir:n>.5})),
    ...range(4.6,18.2,2,4).map(({X,n,i})=>({e:'magnolia',tronc:'tronc-magnolia',X,z:30.4+n,haut:5.2+.6*n,bas:1.7,rx:1.9,rz:1.4,n:20,taille:1,miroir:!!(i%2)})),
    ...range(13.8,20.4,2,5).map(({X,n,i})=>({e:'pin',tronc:i%2?'tronc-pin2':'tronc-pin1',planche:'arbres-bas',X,z:24.9+.8*n,haut:i%2?6.4:4.7,bas:i%2?3:1.9,rx:i%2?1.5:2.1,rz:1.1,n:15,taille:1,miroir:n>.5})),
    // Devant les cafés, un arbre au vert tendre de temps en temps.
    ...range(7.2,12.4,1,6).map(({X,n,i})=>({e:'vert',tronc:i%2?'tronc3':'tronc4',X,z:43.4,haut:5.6+n,bas:2.4,rx:1.7,rz:1,n:16,taille:1.15,miroir:!!(i%2)}))
  ];
  const plante=cle=>({e,...o},i)=>({foret:FORET[e],e,...FORET[e].plante({graine:i+3,...o}),bas:o.bas,rx:o.rx,cle:cle+i}),PLANTES=FORET?ARBRES.map(plante('parc')):[];
  // Derrière les cafés, leurs jardins : des arbres feuillus jusqu'au sol, pour que rien ne montre le pied des immeubles.
  const JARDINS=FORET?range(2,4.1,.6,15).map(({X,n,i})=>({e:i%5===2?'cerisier':'vert',tronc:'tronc3',X,z:57+4*n,haut:4.2+1.4*n,bas:.2,rx:2.5,rz:1.2,n:15,taille:1.5})).map(plante('jardin')).sort((a,b)=>b.z-a.z):[];
  function arbre(v,o){
    const e=k(o.z)*M,x=vu(o.X,o.z,v.eye),r=(o.rayon+.5)*e;if(loin(v,x-r,x+r)||ville.cache(v,x-r,x+r,pied(o.haut+.3,o.z),o.z-1))return;
    const peint=v=>{ombre(v,o.X,o.z,.5,.3);ombrage(v,o.X,o.z-.4,o.rx+.7);o.foret.dessine(v,o);};
    // Au loin, les feuilles ne bougent que d'un point : l'arbre garde son dessin un court instant.
    fige(v,o.cle,o.X-o.rayon-.6,o.z,-.5,2*o.rayon+1.2,o.haut+1,peint,calme.matches?0:o.z<12?10:5,{genre:o.z>20?'lointain':o.z>9?'arbre':'mur'});
  }

  // --- Les objets du parc -------------------------------------------------------------------------------------------
  // [planche, dessin, X (milieu), z, taille, miroir, hauteur]. L'allée et les deux files de promeneurs restent libres.
  const O=[],met=(...o)=>O.push(o);
  // Au bord de l'eau : iris, herbes, cailloux et primevères, sur les deux rives.
  for(const [z,graine] of [[12.02,7],[14.78,8]])for(const {X,n,i} of range(3,1.75,.5,graine)){const id=['iris','herbes','rocher','iris','primeveres','herbes'][floor(n*5.99)];met('massifs',id,X,z,.72+.3*hasard(i,graine+20),n>.5);}
  // Entre les ginkgos : des buissons fleuris.
  for(const {X,n,i} of range(8.4,3.7,.7,9))if(i%2||n>.4)met('massifs',['azalees','spiree','hortensias','azalees-mauves'][floor(n*3.99)],X,9.7,.8+.3*n,!!(i%2));
  for(const s of [-1,1]){met('massifs',s<0?'azalees':'hortensias',AXE+s*3.2,9.6,.9);met('massifs',s<0?'spiree':'azalees-mauves',AXE+s*3.3,11.2,.85);}
  for(const {X} of range(3.1,10.4))met('parc','lampadaire',X,PLAN.lampes,1);
  for(const {X,i} of range(8.3,10.4))if(i%3<2)met('parc','banc',X,PLAN.bancs,1);
  for(const {X} of range(2.5,2.6))met('parc','borne-basse',X,19.92,.8);
  // Sur les rails, des bacs fleuris montés sur roues. Puis les bancs de pierre et la cabane de bois.
  for(const {X,i} of range(6.8,9.6,.8,10))met('parc','bac-rails',X,23,1,!!(i%2));
  for(const {X,n} of range(4.4,6.1,1.4,11))met('massifs',n>.5?'tulipes-parc':'primeveres',X,25.1,1,n>.7);
  for(const {X,n} of range(9.5,16,2,12))met('parc','banc-pierre',X,28.6+n,1);
  for(const {X,n,i} of range(3.6,4.9,1.1,13))met('massifs',['azalees','azalees-mauves','spiree','hortensias'][floor(n*3.99)],X,41.4-2*hasard(i,14),1,n>.5);
  met('parc','cabane',AXE+9.6,28.9,1);met('parc','nichoir',AXE+3.4,10.9,1);
  const HAUTS={lampadaire:3.12,'borne-basse':.7};
  function objet(v,[atlas,id,X,z,q=1,miroir,h=0]){
    const m=mesures[id];if(!m)return;const e=k(z)*M,x=vu(X,z,v.eye),L=m[0]*q*e;if(loin(v,x-L/2-60,x+L/2+60)||ville.cache(v,x-L/2,x+L/2,pied(m[1]*q+.2,z),z))return;
    if(!h)ombre(v,X,z,m[0]*q*(id==='lampadaire'?.2:.46),.3);
    // Une fleur se balance à peine, son pied reste planté.
    const s=calme.matches||atlas!=='massifs'||/rocher/.test(id)?0:.03*moteur.vent(X*90,v.t,v.l);
    if(s){const {c}=v,y=pied(h,z);c.save();c.transform(1,0,-s,1,s*y,0);pose(v,atlas,id,X-m[0]*q/2,h,z,m[0]*q,{miroir});c.restore();}else pose(v,atlas,id,X-m[0]*q/2,h,z,m[0]*q,{miroir});
    const n=v.lueur,H=HAUTS[id];if(!H||n<.02)return;
    if(id==='lampadaire'){
      // Les deux globes s'allument, et leur lumière se pose sur la promenade et sur l'eau.
      v.c.save();v.c.globalAlpha*=n;pose(v,'parc','lampadaire-allume',X-.75,3.9*.73,z,1.5,{t:3.9*.17,rang:[.1,.27]});v.c.restore();
      eclaire(v,X,H,z,2,'#ffc88a',.5*n);for(const d of [-.5,.5])eclaire(v,X+d,H,z,.62,'#fff0d0',.8*n);nappe(v,X,z+.5,2.9,'#ffc48a',.7*n);eclaire(v,X,-.05,13.3,.9,'#ffd09a',.34*n);
    }else{eclaire(v,X,H,z,.5,'#ffd8a0',.5*n);nappe(v,X,z-.1,.7,'#ffc48a',.4*n);}
  }
  // La passerelle : ses deux garde-corps longent l'allée au-dessus de l'eau. On en voit la face tournée vers nous.
  function passerelle(v){if(planches.parc?.passerelle)for(const s of [-1,1])for(const face of [-1,1])pan(v,'parc','passerelle',[AXE+s*1.86,AXE+s*1.86],0,12.05,14.75,1.02,{face,ombre:.08,net:false});}
  // Une bande qui s'arrête devant l'allée.
  const bordure=(v,atlas,id,z,t,ecart,ligne)=>{for(const [a,b] of [[-48,AXE-ecart],[AXE+ecart,154]])bande(v,atlas,id,a,b,0,z,ligne,t);};
  // Derrière les ginkgos, la haie est basse et coupée : on voit l'eau et la promenade. Devant les cafés, elle ferme la pelouse.
  const BUIS=range(5.9,8.6,.6,16).map(o=>o.X),HAIES=[[PLAN.haie,v=>{for(const X of BUIS)bande(v,'massifs','buis',X-1.7,X+1.7,0,PLAN.haie,3.4,.46);}],[PLAN.bordure,v=>bordure(v,'massifs','buis',PLAN.bordure,.8,2.3,3.9)]];

  // --- Le sol et l'eau ------------------------------------------------------------------------------------------------
  function sol(v){
    moteur.sol(v,'sol-parc',727,24);
    const img=images.allee,{c}=v;if(!img?.naturalWidth)return;const r=v.eye-AXE*M,q=LIGNE-HORIZON;
    c.save();c.transform(1,0,-r/q,1,AXE*M+r*LIGNE/q,0);c.drawImage(v.planche('allee'),-210,730);c.restore();
    if(!v.bande||v.bande[0]>PLAN.eau[0]&&v.bande[1]<PLAN.eau[1])eau(v);
    if(v.l.damp>.015){c.save();c.globalAlpha=.2*v.l.damp;c.fillStyle='#141b38';c.fillRect(v.gauche,727,v.droite-v.gauche,136);c.restore();}
  }
  // Le ruisseau coule doucement vers la droite : des reflets de ciel étirés par la perspective, jamais sur l'allée.
  function eau(v){
    const {c}=v,[z0,z1]=PLAN.eau,y0=pied(0,z1),y1=pied(0,z0),g=v.gauche,d=v.droite,clair=ton(v,[226,244,250]),fonce=ton(v,[74,116,124]),e=k(13.4)*M;
    c.save();c.beginPath();const a=vu(AXE-PLAN.allee,z0,v.eye),b=vu(AXE+PLAN.allee,z0,v.eye);c.rect(g,y0,max(0,min(a,d)-g),y1-y0);c.rect(max(b,g),y0,max(0,d-max(b,g)),y1-y0);c.clip();
    const A=floor(((g-v.eye)/e+v.eye/M)/.9)-1,B=((d-v.eye)/e+v.eye/M)/.9+1,t=v.t*.24;
    for(let i=floor(A-t);i<B-t;i++)for(let j=0;j<3;j++){
      const X=(i+t+hasard(i*3+j,71))*.9,z=z0+.15+(z1-z0-.3)*hasard(i*3+j,72),l=(.3+.7*hasard(i*3+j,73)),x=vu(X,z,v.eye),y=pied(0,z),f=.35+.4*sin(v.t*1.1+i*2.1+j);if(f<=0)continue;
      c.globalAlpha=f*(j?.8:.45);c.fillStyle=j?clair:fonce;c.fillRect(x,y,l*e,j===1?1.1:.7);
    }
    c.restore();
  }

  // --- Tout le parc -----------------------------------------------------------------------------------------------------
  // v : l'image en cours. gens : ceux que residential-life.js ajoute, à deux distances (les bancs, puis les coureurs). Tout est peint du plus loin au plus proche.
  const ALLURES=[20.1,17.6];
  let dernier=0;
  function vue(c,l,eye,left,right,{sombre,arret=false,libre=false}={}){
    const h={ombre:sombre??KoreaParc.penombre(l),or:l.gold,gris:l.over},lueur=allumage(l),v={c,l,h,t:arret||calme.matches?0:l.time,camera:left,view:right-left,eye,gauche:left-4,droite:right+4,lueur,neon:lueur,libre,garde:true,vit:min(14,abs(eye-dernier)),planche:nom=>moment(nom,h)};
    dernier=eye;return v;
  }
  const FILE=[...PLANTES.map(o=>[o.z,v=>arbre(v,o)]),...O.map(o=>[o[3],v=>objet(v,o)]),...HAIES,[13.4,passerelle]].sort((a,b)=>b[0]-a[0]);
  // Sur téléphone, le parc est partagé entre quelques calques (v.bande : sa profondeur) : chacun peint la partie du sol qui est à sa distance.
  const tranche=v=>{
    const b=v.bande;if(!b){sol(v);return;}const {c}=v,haut=b[0]>99?0:pied(0,b[0])-.6,bas=b[1]<0?2000:pied(0,b[1])+.6;
    c.save();c.beginPath();c.rect(v.gauche-20,haut,v.droite-v.gauche+40,bas-haut);c.clip();sol(v);c.restore();
  };
  function fond(v,gens){
    const ciel=v.ciel0;v.ciel0=w=>{ciel?.(w);lointain(w);};
    ville.peint(v,w=>[[w.bande?min(47.95,w.bande[0]):47.95,()=>tranche(w)],...FILE.map(([z,f])=>[z,()=>f(w)]),...gens?ALLURES.map(z=>[z,()=>gens(w,z)]):[]]);
    // Tout près des maisons, le sol suit le trottoir à chaque image : il le touche à l'entrée du parc.
    if(window.KoreaCalques?.actif)tranche({...v,bande:[BANDES.at(-1),-99]});
  }
  // Le même parc, dans les pixels des anciens décors : par les fenêtres de Sodam, on y est déjà, sans maison devant.
  function fenetre(c,l,eye,left,right,{calme:arret=false,ombre,gens}={}){
    if(!pret()||!KoreaParc.pret())return false;
    c.save();c.scale(1/ART,1/ART);c.translate(0,HAUT);fond(vue(c,l,eye*ART,left*ART,right*ART,{sombre:ombre,arret,libre:true}),gens&&((v,z)=>{c.save();c.translate(0,-HAUT);c.scale(ART,ART);gens(c,l,v.eye/ART,v.gauche/ART,v.droite/ART,z);c.restore();}));c.restore();return true;
  }
  return {plante:(o,i,cle)=>FORET?plante(cle)(o,i):null,arbre,objet,moteur,relief,ville,outils,planches,SALLES,mesures,reliefs,M,ART,HAUT,AXE,PLAN,MAISONS,NOMS,CAFES,SUITE,TOURS,GENS,ARBRES,PLANTES,OBJETS:O,PORT,pret,resources,vue,fond,fenetre,sol,lointain};
})();
