// La Rue industrielle (공업 거리), au bout gauche de la grande rue : d'anciens ateliers devenus tatoueur, bars, disquaire et club.
// Plan de Nadia (06_Contributions/KoreaBoo_Rue_Industrielle_Prompt_Codex.txt), coté dans Tests/maquette-rue-industrielle.cjs.
// Tout est en mètres et passe par metres.js : une seule règle donne la taille, la hauteur et la vitesse. Ne jamais régler l'une sans les autres.
// L'ambiance est celle des illustrations de Nadia : une rue étroite et sombre, même en plein jour, où ressortent les vitrines, les lampes et les néons.
// C'est la rue des clubs de Hongdae, en pleine ville : des immeubles serrés derrière les boutiques, et très peu de ciel.
// Elle est piétonne : ni voiture, ni bus, ni bordure. Un seul pavage, et au milieu passent des vélos, des trottinettes et des skateurs.
// Aucune fleur ni plante en pot : seulement des arbres verts.
// x : depuis le bout gauche de la rue. h : la hauteur. z : la distance derrière la ligne où marche Hana. Les façades sont à ZF.
(() => {
  'use strict';
  const {sin,min,max,abs,floor,round,PI}=Math;
  // Les salles où l'on entre, vues par leurs vitrines : leurs dessins sont avec ceux de l'intérieur (boutique-volume.js). L'identifiant d'une salle est celui de son bâtiment, sauf le club, dont la salle s'appelle iii-house.
  const SALLES=Object.fromEntries(['Ink','Akma','Back','Ghost','Bam','Godong','Hostel','Uri','Seven','Pig','House3'].map(n=>[n.toLowerCase(),window['Planches'+n]]).filter(([,p])=>p?.boites.vitrine).map(([d,p])=>[d+'-salle',[d,p]]));
  const planches={...window.IndustriellePlanches?.boites,noctambules:window.NoctambulesPlanches?.boites,...Object.fromEntries(Object.entries(SALLES).map(([n,[,p]])=>[n,p.boites.vitrine]))},mesures={...window.IndustriellePlanches?.mesures,...window.NoctambulesPlanches?.mesures};

  // --- Le plan, de droite (Hongdae) à gauche. l : largeur. H : hauteur. r : retrait derrière les façades. -------------------------
  const ZF=4.17;
  const LIEUX=[{id:'entree',l:6.5},{id:'ink',l:6.6,H:6.6,cote:'brique',atlas:'facades-1'},{id:'akma',l:5,H:5.35,cote:'beton',atlas:'facades-1'},{id:'lapin',l:7.6,r:5},
    {id:'back',l:7.2,H:5.95,cote:'beton',atlas:'facades-2'},{id:'ghost',l:6.8,H:6.45,cote:'brique',atlas:'facades-2'},{id:'cour',l:2.4,r:3},
    // De BAM SORI à URI, l'ordre est celui de l'image de Nadia (KoreaBoo_Rue3_02_Insolite.png).
    {id:'uri',l:6.4,H:3.5,cote:'beton',atlas:'facades-4'},{id:'fente',l:1.2,r:6},{id:'hostel',l:5.8,H:7.7,cote:'beton',atlas:'facades-4'},{id:'godong',l:7.2,H:6.4,cote:'carreaux',atlas:'facades-3'},{id:'escalier',l:5.2,r:16},{id:'bam',l:7.6,H:7.3,cote:'brique',atlas:'facades-3'},
    {id:'jardin',l:4,r:3},{id:'seven',l:7,H:5.2,cote:'beton',atlas:'facades-5'},{id:'livraison',l:1.6,r:6},
    {id:'pig',l:7.6,H:4.62,cote:'brique',atlas:'facades-5'},{id:'tente',l:7.2,r:3.4},{id:'club',l:15.4,H:6.4,cote:'brique',atlas:'facades-6'},{id:'fin',l:9}];
  const LONG=LIEUX.reduce((s,o)=>s+o.l,0),DEMI=LONG/2;
  {let x=LONG;for(const o of LIEUX){x-=o.l;o.x=x;}}
  const lieu=Object.fromEntries(LIEUX.map(o=>[o.id,o]));

  // --- Les dessins ------------------------------------------------------------------------------------------------------------------
  const DOSSIER='assets/industrielle/',FACADES=['facades-1','facades-2','facades-3','facades-4','facades-5','facades-6'];
  const DOUBLES=[...FACADES,...Object.keys(SALLES),'murs','ruelle','etage','ville-1','ville-2','ville-loin','cotes','toits','tours'],SIMPLES=['bamcham','salles','salles-ville','meubles-ville','meubles','mobilier','trottoir','lapin','gens','roule','choses','tables','convives','noctambules','arbres'];
  const NOMS=[...DOUBLES,...DOUBLES.map(n=>n+'-soir'),...SIMPLES,'sol','sol-soir'];
  const moteur=KoreaMetres({large:round(LONG*1080*.186/1.65),dossier:DOSSIER,planches,noms:NOMS,ailleurs:Object.fromEntries(Object.entries(SALLES).flatMap(([n,[d]])=>['','-soir'].map(s=>[n+s,`assets/rooms/${d}/vitrine${s}`]))),
    encres:{bamcham:'#ffffff',salles:'#ffffff','salles-ville':'#ffffff','meubles-ville':'#ffffff',tables:'#ffffff',choses:'#b4aec6',mobilier:'#565f8c',trottoir:'#565f8c',arbres:'#5a6494',roule:'#9a9cc4',meubles:'#a8928c',lapin:'#7a7496'},sous:{sol:[118,106,116]},abri:.24,neons:.55,mur:ZF,
    lampe:{haut:4.2,mat:.5,tete:0,tetes:[-.42,.42],ampoule:3.46,verre:[.5,.168,.5,.045]},
    place:(o,x,X,y)=>KoreaTrottinette.ecarte('industrielle',x,y)});
  const {HORIZON,LIGNE,METRE,LARGE,MILIEU,calme,borne,ease,hasard,k,pied,vu,images,image,feuillage,pret,ton,regard,loin,pose,pan,perle,trace,plat,face,barre,ombre,socle,ombrage,
    eclaire,nappe,lampadaire,seoul,brume,sol,mouille,passant,derriere,lumieres,soleil,premierPlan,repose,casier,dansSaCase,refait,etat,plan,etale}=moteur;
  // Tout ce qui est accroché aux murs est en relief : relief.js, mesuré dans Tests/relief-rue-industrielle.cjs.
  const relief=KoreaRelief(moteur,window.IndustriellePlanches?.reliefs||{},window.IndustriellePlanches?.boites||{}),{cadre,mur:enRelief}=relief;
  // Le moteur compte depuis le milieu du lieu, le plan depuis le bout gauche.
  const M=x=>x-DEMI,monde=x=>MILIEU+M(x)*METRE;
  // Les arbres de la rue. x, z : le pied. haut : la hauteur. bas : où commencent les feuilles. rx, rz : le rayon de la cime.
  // Ceux du fond poussent derrière les maisons, plus loin que leurs murs. Les autres restent entre les murs de leur cour : aucune feuille ne traverse rien.
  const ARBRES=[];
  {const loin=(ou,x,z,haut,rx,plus)=>ARBRES.push({tronc:'tronc1',x:lieu[ou].x+x,z:ZF+z,haut:min(8.9,haut+.9),bas:4.75,rx,rz:min(rx,z-6.6,1.9),n:19,taille:1.3,cache:[ZF+3,2.8],devant:ZF+6.65,graine:ARBRES.length+3,...plus}),
    ginkgo={tronc:'tronc2',pointe:.85,n:20,taille:1.15},pres=(ou,x,z,plus)=>ARBRES.push({x:lieu[ou].x+x,z:ZF+z,n:20,graine:ARBRES.length+3,...plus});
    const mural={cache:[ZF+5,4.7]};loin('lapin',1.2,8.8,7.6,2,mural);loin('lapin',5,9,8.3,2.1,{...mural,miroir:true});loin('lapin',8.8,9.2,8.6,1.5,{...ginkgo,...mural});loin('cour',1.1,8.7,6.8,1.7,{tronc:'tronc3'});loin('jardin',3.1,8.7,6.8,1.8,{miroir:true});
    loin('tente',1.1,8.9,8,1.4,ginkgo);loin('pig',6.7,9,8.6,2.1,{devant:ZF+7.7,cache:[ZF+6,4.4]});loin('entree',2.6,8.7,8.2,1.5,ginkgo);loin('entree',9.2,8.7,7,1.9);loin('fin',-2.8,8.7,8.4,1.5,ginkgo);loin('fin',6.2,8.8,7,1.9,{miroir:true});
    // Le jardin et la place du lapin : entre deux murs, devant le mur du fond.
    pres('jardin',2,1.55,{tronc:'tronc1',haut:5.3,bas:2.2,rx:1.45,rz:1.3,gauche:lieu.jardin.x+.4,droite:lieu.jardin.x+3.6,devant:ZF+.15,mur:[ZF+3,3.2]});
    pres('lapin',1.35,3.7,{tronc:'tronc3',haut:4.3,bas:2.2,rx:1.15,rz:1.05,n:18,gauche:lieu.lapin.x+.3,droite:lieu.lapin.x+2.75,mur:[ZF+5,4.8]});
    // Aux deux bouts, contre le mur : la lampe et le panneau restent devant l'arbre.
    pres('entree',5.5,-.42,{tronc:'tronc1',haut:5.6,bas:2.35,rx:1.55,rz:1.3,devant:ZF-.56,mur:[ZF,3.35],miroir:true});
    pres('fin',2,-.42,{tronc:'tronc3',haut:5.1,bas:2.35,rx:1.5,rz:1.3,droite:lieu.fin.x+4,devant:ZF-.56,mur:[ZF,3.45]});}
  const foret=KoreaArbres(moteur,planches,mesures),PLANTES=ARBRES.map(({x,gauche=-1e9,droite=1e9,...o})=>foret.plante({...o,X:M(x),gauche:M(gauche),droite:M(droite)}));
  // Ceux du fond d'abord ; ceux des cours attendent leur tour, du plus loin au plus proche.
  // Sur téléphone, chaque arbre garde son dessin, refait quelques fois par seconde pour le vent.
  const feuillu=(v,o)=>{
    if(!window.KoreaCalques?.actif){foret.dessine(v,o);return;}const x=vu(o.X,o.z,v.eye),r=(o.rayon+.3)*k(o.z)*METRE;
    etale(v,'arbre '+o.X,{a:[o.X,o.z],b:[o.X+1,o.z],h:[0,o.haut+.5],bouts:[x-r,x+r],marge:4,pas:14,rythme:o.z<ZF+4?4:0,genre:'arbre'},w=>foret.dessine(w,o));
  };
  const arbresLoin=v=>PLANTES.forEach(o=>{if(o.z>ZF+6)feuillu(v,o);}),arbresPres=v=>PLANTES.forEach(o=>{if(o.z<ZF+6)plusTard(v,o.z,()=>feuillu(v,o));});
  // Un arbre a son carré de terre et l'ombre de ses feuilles.
  const terre=(v,i,l=1.1)=>{const o=ARBRES.filter(o=>o.z<ZF+6)[i];plat(v,M(o.x)-l/2,l,.02,o.z-.48,min(o.z+.48,o.z<ZF?ZF-.03:99),ton(v,[96,72,60]));ombrage(v,M(o.x+.3),max(1.6,o.z-1.4),o.rx+.9);};
  const resources=()=>[...NOMS.map(image),...window.KoreaNoctambules?[KoreaNoctambules.image()]:[],KoreaTrottinette.image(),feuillage(),KoreaPanneaux.image(),window.ResidentialRoad.velo(),...KoreaParc.resources()];
  const melange=(v,jour,soir,f=1)=>{const n=v.h.ombre;return 'rgb('+jour.map((c,i)=>round(borne((c+(soir[i]-c)*n)*f,0,255))).join()+')';};
  // marge : ce qui dépasse d'un lieu, en mètres. Un arbre loin derrière un mur se voit bien avant le mur : sans elle, il apparaîtrait d'un coup.
  const visible=(v,x,l,z=ZF,marge=0)=>!loin(v,vu(M(x)-marge,z,v.eye),vu(M(x+l)+marge,z,v.eye));

  // --- Les pièces derrière les vitres --------------------------------------------------------------------------------------------------
  // Une vraie boîte : le mur du fond, les côtés, le plafond et le sol fuient vers l'horizon de la rue. La façade, dessinée après, cache ce qui dépasse.
  // de, a : les murs de côté, depuis le bord gauche du bâtiment. bas, haut : le sol et le plafond. p : la profondeur. quoi : [meuble, x, hauteur du pied, z, largeur].
  const BOIS=[[128,84,58],[150,98,62]],PIERRE=[[150,142,138],[150,128,120]],NOIR=[[58,50,58],[60,36,58]];
  const PIECES={
    ink:[{salle:'tatouage',de:.2,a:6.3,bas:0,haut:2.75,p:3.4,sol:PIERRE,mur:[[214,204,192],[222,176,132]],quoi:[['fauteuil',1.9,0,2,1.53],['desserte',3.3,0,1.7,.73]]},
      {salle:'etage-ink',de:.3,a:6.1,bas:3.1,haut:5.75,p:3,sol:BOIS,mur:[[196,180,168],[208,150,104]]}],
    akma:[{salle:'rock',de:.3,a:4.7,bas:0,haut:2.75,p:3.6,sol:BOIS,mur:[[112,62,56],[146,54,46]],quoi:[['mange',1.6,0,1.4,1.45]]}],
    back:[{salle:'friperie',de:.2,a:7,bas:0,haut:2.8,p:3.4,sol:BOIS,mur:[[220,208,194],[226,184,140]],quoi:[['buste',.75,0,.9,.68],['jeans',1.35,0,1.4,1.33],['tringle',5,0,1.2,1.53]]}],
    ghost:[{salle:'disques',de:.2,a:6.6,bas:0,haut:2.8,p:3.4,sol:BOIS,mur:[[132,88,62],[166,102,62]],quoi:[['bac',.9,0,1.3,1.53],['ecoute',2.6,0,1,.8]]},
      {salle:'etage-ghost',de:.4,a:4.2,bas:3.3,haut:5.85,p:3,sol:BOIS,mur:[[150,112,88],[190,122,72]]}],
    bam:[{salle:'concert',de:1.6,a:7.1,bas:0,haut:2.5,p:4.6,sol:NOIR,mur:[[48,52,92],[84,40,66]],nu:true,vie:'bar'},{salle:'scene-bam',de:2.2,a:7.05,bas:3.75,haut:6.05,p:3.4,sol:NOIR,mur:[[62,48,84],[92,30,104]],nu:true,vie:'scene'}],
    godong:[{salle:'antiquites',de:.3,a:6.9,bas:0,haut:2.7,p:4,sol:BOIS,mur:[[212,196,178],[150,88,46]],nu:true,quoi:[['horloge',.78,.06,.7,.62,'choses'],['commode',3.62,.06,.9,1.5,'choses'],['etagere',2.12,.06,.8,1.1,'choses'],['papier',5.95,.06,1.4,.45,'choses']]}],
    hostel:[{salle:'accueil',de:2.4,a:4.8,bas:.27,haut:2.6,p:4,sol:BOIS,mur:[[216,198,178],[176,112,64]],nu:true}],
    uri:[{salle:'voyance',de:2.6,a:6.1,bas:0,haut:2.5,p:3,sol:BOIS,mur:[[120,80,58],[156,86,52]],quoi:[['lampe',3,0,1.2,.53]]}],
    seven:[{salle:'superette',de:.2,a:6.8,bas:0,haut:2.75,p:4,sol:[[206,208,212],[222,228,234]],mur:[[222,226,230],[236,242,246]],quoi:[['presentoir',.9,0,1.5,1.73],['presentoir',4.7,0,1.7,1.73]]}],
    club:[{salle:'hall',de:.35,a:4,bas:0,haut:4.6,p:5,part:[0,.36],sol:NOIR,mur:[[52,40,64],[98,42,128]]},{salle:'hall',de:4.4,a:15.1,bas:0,haut:6,p:6,sol:NOIR,mur:[[48,38,60],[92,40,126]],sansVitre:'bas'}]
  };
  function piece(v,o,q){
    const {c}=v,a=o.x+q.de,l=q.a-q.de,fond=ZF+q.p,t=q.haut-q.bas,A=M(a),B=M(a+l);
    c.save();c.beginPath();c.rect(vu(A,ZF,v.eye),pied(q.haut,ZF),l*k(ZF)*METRE,t*k(ZF)*METRE);c.clip();
    // Le mur du fond garde ses proportions : on n'en montre que la largeur de la pièce.
    const box=planches.salles?.[q.salle];
    if(box){
      let part=q.part;if(!part){const u=min(1,l*box[3]/(t*box[2]));part=[.5-u/2,.5+u/2];}
      pose(v,'salles',q.salle,A,q.bas,fond,l,{t,part});
    }
    const [,teinte]=q.mur,mur=melange(v,teinte,teinte,.82),dessous=melange(v,teinte,teinte,.6);
    if(q.haut>2.04)plat(v,A,l,q.haut,ZF,fond,dessous);
    if(q.bas<2.04){
      plat(v,A,l,q.bas,ZF,fond,melange(v,q.sol[1],q.sol[1],.86));
      // Le reflet doux du fond sur le sol de la boutique.
      const g=c.createLinearGradient(0,pied(q.bas,fond),0,pied(q.bas,ZF));g.addColorStop(0,q.vie?'rgba(255,150,190,.2)':'rgba(255,238,214,.3)');g.addColorStop(1,'rgba(20,18,40,.34)');trace(v,[[A,q.bas,ZF],[B,q.bas,ZF],[B,q.bas,fond],[A,q.bas,fond]],g);
    }
    for(const X of [A,B])if((X===A)===(vu(X,ZF,v.eye)<vu(X,fond,v.eye)))cloison(v,X,q,fond,X===A?mur:melange(v,teinte,teinte,.7),teinte);
    // Un peu d'ombre là où les murs se rejoignent.
    face(v,A,q.bas,l,.05,fond,'#14121f',.32);
    for(const [id,x,h,z,large,atlas='meubles'] of [...q.quoi||[]].sort((m,n)=>n[3]-m[3])){if(h<.1)ombre(v,M(o.x+x+large/2),ZF+z,large*.52,.34);pose(v,atlas,id,M(o.x+x),h,ZF+z,large);}
    if(q.vie==='scene')scene(v,o);
    // De jour, une boutique est plus sombre que la rue ; le soir, elle éclaire.
    const x0=vu(A,ZF,v.eye),y0=pied(q.haut,ZF),w=l*k(ZF)*METRE,H=t*k(ZF)*METRE,jour=1-v.h.ombre;
    c.globalAlpha=.08*jour+.03*v.l.over;c.fillStyle='#161c38';c.fillRect(x0,y0,w,H);c.globalAlpha=1;
    c.save();if(q.vie)c.globalAlpha=.55;vitre(v,x0,y0,w,q.sansVitre==='bas'?H*.6:H,jour);c.restore();
    c.restore();
  }
  // Un mur de côté : une plinthe, un soubassement plus sombre, une baguette et deux cadres. Tout fuit vers le fond, et la lampe du milieu l'éclaire.
  function cloison(v,X,q,fond,encre,[r,g,b]){
    const {c}=v,t=q.haut-q.bas,pan=(z0,z1,h0,h1,quoi,alpha)=>trace(v,[[X,h0,z0],[X,h1,z0],[X,h1,z1],[X,h0,z1]],quoi,alpha),fonce=(f,a=1)=>`rgba(${round(r*f)},${round(g*f)},${round(b*f)},${a})`;
    pan(ZF,fond,q.bas,q.haut,encre);pan(ZF,fond,q.bas,q.bas+.95,fonce(.5),.55);pan(ZF,fond,q.bas+.95,q.bas+1.01,fonce(1.05));pan(ZF,fond,q.bas,q.bas+.12,fonce(.3));pan(ZF,fond,q.haut-.1,q.haut,fonce(.42));
    if(!q.nu)for(const [u,w,h,encre] of [[.2,.24,.62,'#c9a56a'],[.58,.2,.5,'#8d4a44']]){const p=fond-ZF,z=ZF+p*u,y=q.bas+1.3;if(h+1.3>t-.15)continue;pan(z,z+p*w,y,y+h,fonce(.26));pan(z+.05,z+p*w-.05,y+.05,y+h-.05,encre,.62);pan(z+p*w*.3,z+p*w*.7,y+h*.25,y+h*.7,fonce(.36),.7);}
    // Plus sombre près de la vitre, plus claire au milieu de la pièce.
    const a=vu(X,ZF,v.eye),d=vu(X,fond,v.eye),o=c.createLinearGradient(a,0,d,0);o.addColorStop(0,'rgba(20,16,30,.5)');o.addColorStop(.5,'rgba(255,196,128,.13)');o.addColorStop(1,'rgba(20,16,30,.34)');pan(ZF,fond,q.bas,q.haut,o);
  }
  // La scène de BAM SORI, derrière la grande baie de l'étage : un guitariste, et le public devant lui, en ombres. Vus d'en bas, leurs pieds sont cachés.
  function scene(v,o){
    if(!v.monde||v.fermee)return;const z=ZF+2.7,x=o.x+4.62,b=.85+.15*sin(v.t*1.3);
    eclaire(v,M(x),5.3,z+.4,2.6,'#ff5aa8',.6*b);personne(v,'guitare',x,z,{h:4.02,atlas:'convives',assis:true});
    for(const [u,encre] of [[-1.5,'#b05cff'],[1.4,'#ffb070']])eclaire(v,M(x+u),5.5,z-.3,1.7,encre,.42);
    if(KoreaStreetLife.present('ind-public',soir(v.l)))for(const [n,h,q,f] of [[7,5.02,1.5,'#3a1c58'],[8,4.94,.8,'#1f1236']])silhouettes(v,o.x+2.35,o.x+6.95,n,h,ZF+q,f);
  }
  function silhouettes(v,x0,x1,n,haut,z,encre){
    const {c}=v,e=k(z)*METRE;c.save();c.fillStyle=encre;
    for(let i=0;i<n;i++){
      const X=x0+(x1-x0)*(i+.5+.5*(hasard(i,n)-.5))/n,h=haut+.16*(hasard(i,n+3)-.5)+(calme.matches?0:.016*sin(v.t*2.2+i*1.9)),x=vu(M(X),z,v.eye),y=pied(h,z);
      c.beginPath();c.ellipse(x,y+.12*e,.098*e,.125*e,0,0,7);c.fill();
      c.beginPath();c.moveTo(x-.26*e,y+1.3*e);c.bezierCurveTo(x-.27*e,y+.36*e,x-.1*e,y+.34*e,x-.045*e,y+.2*e);c.lineTo(x+.045*e,y+.2*e);c.bezierCurveTo(x+.1*e,y+.34*e,x+.27*e,y+.36*e,x+.26*e,y+1.3*e);c.closePath();c.fill();
    }
    c.restore();
  }
  // Trois personnages de Nadia travaillent dans leur salle : la barmaid (Dasom) au BAM SORI, le barman (Do-yun) à l'AKMA BAR, et l'habitué blond discute avec Dasom (habitues, salle-bam.js).
  const COMPTOIR={barmaid:'bam',barman:'akma',blond:'bam'};
  // Le reflet de la rue sur une vitre : deux bandes claires penchées, qui glissent un peu quand on passe devant.
  function vitre(v,x,y,w,h,jour){
    const {c}=v,f=.05+.08*jour*(1-.5*v.l.over),d=(v.eye-x)*.12;
    c.save();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,`rgba(206,226,240,${(f*1.15).toFixed(3)})`);g.addColorStop(.6,`rgba(206,226,240,${(f*.2).toFixed(3)})`);g.addColorStop(1,'rgba(206,226,240,0)');
    c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle=`rgba(236,244,250,${(f*.62).toFixed(3)})`;
    for(const [u,l] of [[.16,46],[.3,16],[.7,60]]){const q=x+((u*w+d)%w+w)%w;c.beginPath();c.moveTo(q,y);c.lineTo(q+l,y);c.lineTo(q+l-h*.34,y+h);c.lineTo(q-h*.34,y+h);c.closePath();c.fill();}
    c.restore();
  }

  // --- Les bâtiments ----------------------------------------------------------------------------------------------------------------------
  // Un mur de face, à ses vraies proportions : on n'en montre que la largeur et la hauteur demandées. part : de gauche à droite. bas : où l'on commence, en hauteur.
  function deFace(v,atlas,id,X,h,z,l,{t,part:[a,b]=[0,1],bas=0,nu=false}={}){
    const m=mesures[id];if(!m)return;const [L,T]=m,e=l/((b-a)*L),y=min(T,bas+t/e);
    enRelief(v,cadre({A:[X,z],B:[X+l,z],x:[a*L,b*L],h:[bas,y],bas:h,haut:t,nu,dessin:[0,0,L,T]}),atlas,id,()=>pose(v,atlas,id,X,h,z,l,{t,part:[a,b],rang:[1-y/T,1-bas/T]}));
  }
  // Un mur de biais ou vu par la tranche. A et B : ses bords gauche et droit, [X, z]. x, y : la partie du dessin, en mètres.
  function deBiais(v,atlas,id,A,B,h,t,{x,y,ombre=.2,nu=false,etage=false,entre,quoi}={}){
    const m=mesures[id];if(!m)return;const [L,T]=m;x??=[0,L];y??=[0,T];
    enRelief(v,cadre({A,B,x,h:y,bas:h,haut:t,ombre,nu,etage,dessin:[0,0,L,T]}),atlas,id,()=>pan(v,atlas,id,[A[0],B[0]],h,A[1],B[1],t,{part:[x[0]/L,x[1]/L],rang:[1-y[1]/T,1-y[0]/T],ombre,entre}),quoi);
  }
  // Le côté d'un bâtiment ne se voit que d'un bord, au-dessus du voisin ou dans une ruelle. Un étage après l'autre, chacun à la vraie taille du dessin.
  // suite : la même maison, au-delà du mur bas qui ferme la cour.
  const FOND_COTE=6.5;
  function cote(v,o,X,voisin,suite=false){
    // Dans la ruelle en escalier, les murs ont leur propre dessin.
    const H=o.H,r=voisin?.r??6,de=voisin?.H||(suite?2.6:0),p=suite?FOND_COTE-r:r,z=suite?ZF+r:ZF,m=mesures[o.cote];if(H-de<.15||voisin?.id==='escalier'||!m||suite&&(voisin?.H||r>=5))return;
    const [L,T]=m,gauche=X===o.x,Y=M(X)+(gauche?.05:-.05),pres=[Y,z],fond=[Y,z+p],[A,B]=gauche?[fond,pres]:[pres,fond],long=min(L,p);
    // Au fond d'une cour étroite, on choisit le bout du mur où les objets sont entiers.
    const x=suite?o.cote==='beton'?[L-r-long,L-r]:[3.05,3.05+long]:p<4?o.cote==='beton'?[L-long,L]:[0,min(long,3.05)]:[0,long];
    // Au-dessus du premier étage, le haut du mur se répète : les tuyaux droits continuent, sans second coude ni second climatiseur.
    const rang=o.cote==='beton'?1.42:1.65,peint=v=>{
    // Tout le mur d'abord, puis tout ce qu'il porte : aucun étage ne coupe le tuyau de celui d'en dessous.
    for(const quoi of suite?['mur']:['mur','objets'])for(let bas=0,i=0;bas<H-.1;i++){
      const fin=min(H,bas+(i?rang:T)),d=max(bas,de),haut=i?T-.2:fin;if(fin-d>.05)deBiais(v,'murs',o.cote,A,B,d,fin-d,{x,y:[haut-(fin-d),haut],etage:!!i,nu:suite,quoi});bas=fin;
    }};
    // Sur téléphone, le mur garde son dessin et s'étire (etale, dans metres.js) : il ne se décolle jamais de sa façade.
    if(window.KoreaCalques?.actif)etale(v,'cote '+[o.id,X,suite],{a:pres,b:fond,h:[de,H],face:gauche?-1:1,marge:64,genre:'flanc'},peint);else peint(v);
  }
  const SALLE_DE={club:'iii-house'};
  function batiment(v,o){
    // L'étage du PIG & SOJU est en retrait : on le voit avant la façade.
    dedans(v,o);devant1(v,o);
  }
  // coupe : sur téléphone, les pièces glissent derrière leur vitre à chaque image, et la façade a son calque (calques.js).
  function dedans(v,o,coupe){
    if(o.id==='pig'&&visible(v,o.x,o.l,ZF,4.5))etage(v,o);
    if(!visible(v,o.x,o.l,ZF,.6))return;
    // Au rez-de-chaussée, la vraie salle où l'on entre ; à l'étage, une pièce que l'on ne voit que d'ici. Au club, la vraie salle se voit par la porte, et le haut du hall par les grandes arches.
    const salle=window.KoreaVitrines?.[SALLE_DE[o.id]||o.id];for(const q of PIECES[o.id]||[])if(!(salle&&q.bas<2&&o.id!=='club'))piece(v,o,q);salle?.peint(v,coupe&&'salle');
    if(o.id==='ink')tigre(v,o);
    if(o.id==='pig')grillades(v,o);
  }
  function devant1(v,o){
    if(!visible(v,o.x,o.l,ZF,.6))return;if(v.calque)window.KoreaVitrines?.[SALLE_DE[o.id]||o.id]?.peint(v,'cadre');
    // La façade et tout ce qu'elle porte. Les objets dépassent un peu de ses bords : le cadre est plus large qu'elle.
    const m=mesures[o.id];if(m)enRelief(v,cadre({A:[M(o.x-1),ZF],B:[M(o.x+o.l+1),ZF],x:[-1,o.l+1],h:[-.1,12],bas:-.1,dessin:m}),o.atlas,o.id,()=>{if(o.id==='pig')baies(v,o);pose(v,o.atlas,o.id,M(o.x)+m[0],m[1],ZF,m[2],{t:m[3]});});
    socle(v,M(o.x),o.l,ZF,.42,.8);
  }
  // Le grand tigre de néon, dans la vitrine d'INK TIGER.
  function tigre(v,o){
    const box=planches.lapin?.eteint;if(!box)return;
    const t=1.92,l=t*box[2]/box[3],X=M(o.x+2.3)-l/2;
    pose(v,'lapin','eteint',X,.27,ZF+.34,l,{t});
    if(v.neon>.02){
      const f=calme.matches?1:.94+.06*sin(v.t*7.3)*sin(v.t*2.1);
      v.c.save();v.c.globalAlpha*=min(1,v.neon*1.5)*f;const b=planches.lapin.allume,e=k(ZF+.34)*METRE;v.c.drawImage(images.lapin,...b,vu(X,ZF+.34,v.eye),pied(.27,ZF+.34)-t*e,l*e,t*e);v.c.restore();
      eclaire(v,M(o.x+2.3),1.25,ZF,1.7,'#ff3b34',.55*v.neon*f);
    }
  }

  // --- Le PIG & SOJU ---------------------------------------------------------------------------------------------------------------------------
  // Le modèle est « 3e rue 3.png » de Nadia : presque toute la façade est ouverte. Derrière, c'est la vraie salle où l'on entre (salle-pig.js) ; seules les tables rondes et leurs clients sont peints ici, car ils bougent.
  // x : depuis le bord gauche du bâtiment. z : la distance derrière la façade. gens : [qui, écart à droite, écart vers le fond]. Les trois tables de droite sont celles que l'on voit en entrant ; les trois de gauche sont de notre côté de la salle.
  const SALLE={de:.3,a:7.3,bas:.17,haut:3.06,p:11.4,ouvert:[.56,7.05]};
  const TABLES=[{x:2.05,z:1.3,gens:[['convive1',-.86,0],['convive2',.86,0]]},{x:5.2,z:3.65,gens:[['convive5',.06,.78],['convive3',-.84,0],['convive4',.84,0]]},
    {x:2,z:3.9,gens:[['convive6',-.86,0],['convive7',.86,0],['convive10',.02,-.8]]},{x:2.3,z:6.4,gens:[['convive8',-.86,0],['convive9',.86,0]]},{x:6,z:6,gens:[]},{x:4.9,z:8.15,gens:[]}];
  // Quelqu'un d'assis au fond de la salle : il respire, et la lumière chaude suffit.
  function assis(v,id,x,h,z){
    const box=planches.convives?.[id],m=mesures[id];if(!box||!m)return;
    const [sx,sy,w,q,axe]=box,e=k(z)*METRE,H=m[1]*e,s=H/q,r=calme.matches?1:1+.004*sin(v.t*1.6+x*5),X=vu(M(x),z,v.eye),y=pied(h,z);
    ombre(v,M(x),z,.34,.3,h);v.c.save();v.c.imageSmoothingQuality='high';v.c.drawImage(images.convives,sx,sy,w,q,X-axe*s,y-H*r,w*s,H*r);v.c.restore();
  }
  function grillades(v,o){
    const {c}=v,S=SALLE,g=vu(M(o.x+S.ouvert[0]),ZF,v.eye),d=vu(M(o.x+S.ouvert[1]),ZF,v.eye),y0=pied(S.haut,ZF),y1=pied(S.bas,ZF)+1,servi=v.monde&&!v.fermee;if(!planches['pig-salle'])return;
    c.save();c.beginPath();c.rect(g,y0,d-g,y1-y0);c.clip();
    for(const q of [...TABLES].sort((a,b)=>b.z-a.z))table(v,o,q,servi);
    // Toute la salle baigne dans la même lumière ; très tard, elle s'éteint presque.
    if(v.fermee){c.globalAlpha=.5;c.fillStyle='#120f24';c.fillRect(g,y0,d-g,y1-y0);c.globalAlpha=1;}else eclaire(v,M(o.x+3.8),1.9,ZF+4.4,5.2,'#ff9c48',.14);
    c.restore();
  }
  // Une table ronde : le plateau d'inox, la grille et ses braises, la hotte. Les mesures sont celles de salle-pig.js.
  const PLATEAU=.776,RAYON=.65;
  function disque(v,X,h,z,r,encre,bord){const {c}=v,e=k(z)*METRE;c.fillStyle=encre;c.beginPath();c.ellipse(vu(X,z,v.eye),pied(h,z),r*e,max(.6,(pied(h,z-r)-pied(h,z+r))/2),0,0,7);c.fill();if(bord){c.strokeStyle=bord;c.lineWidth=1.2;c.stroke();}}
  function table(v,o,q,servi){
    const h=SALLE.bas,z=ZF+q.z,X=M(o.x+q.x),plein=servi&&q.gens.length>0,devant=q.z<2,A='pig-salle',met=(n,dx,dz,b,l,t)=>pose(v,A,n,X+dx-l/2,h+b,z+dz,l,{t});
    const pose1=([id,dx,dz])=>devant?(ombre(v,X+dx,z+dz,.36,.32,h),personne(v,id,o.x+q.x+dx,z+dz,{h,atlas:'convives',assis:true,sombre:false})):assis(v,id,o.x+q.x+dx,h,z+dz),siege=(dx,dz)=>{ombre(v,X+dx,z+dz,.24,.3,h);met('tabouret',dx,dz,0,.4,.48);};
    if(plein)for(const p of q.gens)if(p[2]>0)pose1(p);if(!plein)for(const dx of [-.42,.42])siege(dx,.8);
    ombre(v,X,z,.62,.42,h);met('grill',0,0,0,1.3,.76);disque(v,X,h+PLATEAU,z,RAYON,ton(v,[172,174,180]),ton(v,[214,216,222]));disque(v,X,h+PLATEAU+.004,z,.31,ton(v,[64,56,58]),ton(v,[196,198,204]));disque(v,X,h+PLATEAU+.006,z,.25,plein?'#a04a26':ton(v,[88,70,64]));
    if(plein){met('soju',-.4,.1,PLATEAU,.08,.3);met('banchan',.34,-.1,PLATEAU,.5,.08);}
    if(plein){for(const p of q.gens)if(!p[2])pose1(p);eclaire(v,X,h+.86,z,.5,'#ff7a2c',.4+.07*sin(v.t*5.1+q.x)*sin(v.t*2.3));vapeur(v,o.x+q.x,h+.95,z,.95);}
    else for(const dx of [-.42,.42])siege(dx,-.72);
    // La hotte descend jusqu'au-dessus du grill ; son tube monte au plafond.
    pose(v,A,'hotte',X-.23,h+1.42,z,.46,{t:1.3});pose(v,A,'hotte',X-.23,h+2.7,z,.46,{rang:[.02,.42],t:.5});face(v,X-.115,h+2.69,.23,.03,z,ton(v,[84,82,88]));
    if(plein)for(const p of q.gens)if(p[2]<0)pose1(p);
  }
  // Le temps où les baies sont tirées : la salle et la rue suivent la même règle (devanture.js).
  const baiesTirees=l=>KoreaStreetLife.present('ind-baies',l.wet>.3||!vivant(l))||!vivant(l);
  // La nuit très tard et sous la pluie, les baies vitrées sont fermées : on voit toujours la salle derrière.
  function baies(v,o){
    const z=ZF+.17,n=6,x0=.56,L=(7.04-x0)/n,h=SALLE.bas,t=2.79,noir=ton(v,[44,44,54]),{c}=v;
    if(!v.baies){for(let i=0;i<3;i++)face(v,M(o.x+6.98-i*.09),h,.05,t,z-.1,i%2?ton(v,[58,58,70]):noir);return;}
    const glisse=window.KoreaPieces?.pig?.course()||0;
    for(const i of [0,1,4,5,2,3]){
      const X=M(o.x+x0+i*L+(i===2?-glisse:i===3?glisse:0)),a=vu(X,z,v.eye),w=L*k(z)*METRE,y=pied(h+t,z),H=t*k(z)*METRE;
      c.save();c.beginPath();c.rect(a,y,w,H);c.clip();c.fillStyle='rgba(150,176,206,.1)';c.fillRect(a,y,w,H);vitre(v,a,y,w,H,1-v.h.ombre);c.restore();
      for(const [x,b,l,q] of [[0,0,.055,t],[L-.055,0,.055,t],[0,0,L,.3],[0,t-.07,L,.07],[0,1.02,L,.05]])face(v,X+x,h+b,l,q,z,noir);
      face(v,X+(i%2?.09:L-.12),h+.95,.03,.32,z-.03,ton(v,[196,170,120]));
    }
  }
  // L'étage est en retrait derrière la terrasse, avec un parasol à droite, comme sur l'image de Nadia.
  // La pièce vitrée de la terrasse : on la voit d'en bas, donc son plafond, ses lampes et le haut de ses étagères. Mesures en mètres, depuis son coin.
  const BAIE={salle:'bar-v',part:.18,vue:[.1,.06,4.22,2.3],de:.05,a:4.35,bas:0,haut:2.45,p:2.8,cote:[150,92,50],plafond:[108,68,44],quoi:[...[.75,2.2,3.65].map(x=>['l-cafe',x,1]),['v-cafe',1.4,1],['v-cafe',3.3,1.2]]};
  function etage(v,o){
    const h=4.62,z=ZF+2.7,m=mesures.baie,L=m?.[0]||4.4,H=m?.[1]||2.7;
    for(const [x,cote] of [[.12,-1],[.12+L,1]]){const pres=[M(o.x+x),z],loin=[M(o.x+x),z+3];deBiais(v,'murs','brique',...(cote<0?[loin,pres]:[pres,loin]),h,H-.1,{x:[0,3],y:[4.4-(H-.1),4.4],ombre:.24,nu:true});}
    quartier.chambre(v,{z},Object.assign(BAIE.ici??={},{X:M(o.x+.12),bas:h}),BAIE);pose(v,'etage','baie',M(o.x+.12),h,z,L);
    for(let i=0;i<5;i++){const e=k(z)*METRE;vitre(v,vu(M(o.x+.24+i*.86),z,v.eye),pied(h+2.35,z),.74*e,2.27*e,.6*(1-v.h.ombre));}
    eclaire(v,M(o.x+.12+L/2),h+1.3,z,2.6,'#ffb868',.28*v.neon);
    const p=mesures.parasol,gens=v.monde&&!v.fermee&&KoreaStreetLife.present('ind-terrasse',sec(v.l));
    const petite=x=>{face(v,M(x-.4),h+.7,.8,.05,ZF+1.15,ton(v,[150,92,56]));for(const u of [-.3,.26])face(v,M(x+u),h,.05,.7,ZF+1.15,ton(v,[96,58,40]));};
    if(p)pose(v,'etage','parasol',M(o.x+6)-p[0]/2,h,ZF+1.5,p[0]);
    if(gens)for(const [id,x] of [['terrasse1',1.5],['terrasse2',2.75],['grillade1',5.1],['grillade2',6.8]])personne(v,id,o.x+x,ZF+1.15,{h});petite(o.x+5.95);
    guirlande(v,[o.x+.2,h+2.35,z-.1],[o.x+4.6,h+2.3,z-.1],7,.16,'#ffc274');
  }

  // --- Entre les bâtiments ------------------------------------------------------------------------------------------------------------------
  const PAVE=[134,120,118];
  const mur=(v,o,id,h,t,{part,x=o.x,l=o.l,r=o.r,nu}={})=>deFace(v,'murs',id,M(x),h,ZF+r,l,{t,part,nu});
  // La pierre qui couvre le haut d'un mur.
  const chaperon=(v,x,h,l,z)=>{for(let u=0;u<l-.01;u+=6){const q=min(6,l-u);pose(v,'ruelle','peint',M(x+u),h,z,q+.01,{t:.17,part:[.02,.02+q/6.5],rang:[0,.026]});}};
  // plusTard : dessiné après les côtés des bâtiments, du plus loin au plus proche.
  const plusTard=(v,z,peint)=>v.cours.push([z,peint]);
  const range=(v,id,x,z,...reste)=>plusTard(v,z,()=>objet(v,id,x,z,...reste));
  const objet=(v,id,x,z,l,{h=0,miroir=false,atlas='mobilier',pas=.5}={})=>{if(!h)ombre(v,M(x+l/2),z-.03,l*pas,.32);pose(v,atlas,id,M(x),h,z,l,{miroir});};
  function guirlande(v,[x0,h0,z0],[x1,h1,z1],n,creux,couleur='#ffcf8f'){
    const {c}=v,point=u=>[M(x0+(x1-x0)*u),h0+(h1-h0)*u-creux*4*u*(1-u),z0+(z1-z0)*u];if(loin(v,min(vu(M(x0),z0,v.eye),vu(M(x1),z1,v.eye)),max(vu(M(x0),z0,v.eye),vu(M(x1),z1,v.eye))))return;
    c.save();c.strokeStyle=ton(v,[70,60,66]);c.lineWidth=1.2;c.beginPath();for(let i=0;i<=24;i++){const [X,h,z]=point(i/24);c.lineTo(vu(X,z,v.eye),pied(h,z));}c.stroke();
    for(let i=0;i<n;i++){
      const [X,h,z]=point((i+.5)/n),e=k(z)*METRE,x=vu(X,z,v.eye),y=pied(h,z)+3;
      c.fillStyle='#fff0cd';c.beginPath();c.ellipse(x,y,.034*e,.044*e,0,0,7);c.fill();
      eclaire(v,X,h-.03,z,.42,couleur,v.neon*(.6+.12*sin(v.t*1.7+i*2.1)));
    }
    c.restore();
  }
  // La place du lapin, un peu en retrait, comme sur l'image de Nadia : la grande fresque en hauteur, le lapin doré à taille humaine devant elle, les arbres derrière le mur.
  function placeLapin(v){
    const o=lieu.lapin;if(!visible(v,o.x,o.l,ZF,9))return;
    face(v,M(o.x),0,o.l,4.72,ZF+o.r,ton(v,[104,92,88]));for(const i of [1,0])pose(v,'ruelle','peint',M(o.x),i*.62,ZF+o.r,o.l,{t:.63,part:[i*.04,.96+i*.04],rang:[.905,.985],miroir:!i});face(v,M(o.x),0,o.l,1.25,ZF+o.r,'#262a44',.42);face(v,M(o.x),1.24,o.l,.09,ZF+o.r-.03,ton(v,[140,126,120]));pose(v,'murs','fille',M(o.x),1.3,ZF+o.r,o.l,{t:3.26});chaperon(v,o.x,4.58,o.l,ZF+o.r-.02);
    socle(v,M(o.x),o.l,ZF+o.r,.5,.8);
    for(const x of [1.6,3.8,6])eclaire(v,M(o.x+x),2.9,ZF+o.r,2.1,'#ffd0a4',.3*v.neon);
    terre(v,1);
    const box=mesures.lapin;if(box){const z=ZF+2.3,l=1.5;ombre(v,M(o.x+3.8),z-.18,l*.56,.42);pose(v,'lapin','lapin',M(o.x+3.8)-l/2,0,z,l);
      eclaire(v,M(o.x+3.8),1.2,z,1.2,'#ffcf86',.3*v.neon);nappe(v,M(o.x+3.8),z-.6,2.4,'#ffd79a',.4*v.neon);
      if(v.l.strength>.2&&!calme.matches)eclaire(v,M(o.x+3.64),1.62,z,.34,'#fff3cf',.4*v.l.strength*(.5+.5*sin(v.t*.9)));}
    for(const x of [.5,5.55])range(v,'banc',o.x+x,ZF+1.05,1.5);
    guirlande(v,[o.x,4.7,ZF+.2],[o.x+o.l,4.9,ZF+3.4],15,.26);guirlande(v,[o.x,4.9,ZF+3.6],[o.x+o.l,4.6,ZF+.2],15,.26);
  }
  function courette(v){
    const o=lieu.cour;if(!visible(v,o.x,o.l,ZF,7))return;
    mur(v,o,'carreaux',0,3.1,{part:[.385,.908]});socle(v,M(o.x),o.l,ZF+o.r,.5,.7);
    range(v,'palette',o.x+1.15,ZF+2.6,1.2,{atlas:'trottoir'});range(v,'casiers',o.x+1.7,ZF+1.7,.52,{atlas:'trottoir'});
  }
  // La ruelle en escalier de l'image de Nadia. Elle s'ouvre large sur la rue, puis se resserre et monte entre deux maisons.
  // Dix-huit marches, et l'on arrive dans une autre ruelle, juste au-dessus des yeux : ses immeubles y posent leur pied (ville-relief.js).
  // La fresque se voit donc de face en passant, et l'on devine tout l'escalier derrière. z : depuis les façades. h : la hauteur d'une marche.
  // volees : [première marche, nombre, profondeur d'une marche]. Entre les deux, un palier devant la porte de l'atelier. gauche, droite : le pied des murs, [z, x].
  const ESCALIER={h:.18,volees:[[1.4,7,.28],[4.5,11,.3]],bout:9.3,gauche:[[0,0],[6.5,1.95],[9.3,2.1]],droite:[[0,5.2],[6.5,4.6],[9.3,4.42]]};
  // NEZ : où commence chaque marche. niveau : la hauteur du sol à la distance z.
  const NEZ=ESCALIER.volees.flatMap(([z,n,g])=>Array.from({length:n},(_,i)=>z+i*g)),niveau=z=>ESCALIER.h*NEZ.filter(m=>m<=z+1e-6).length;
  // Le limon : la bordure de pierre qui monte le long des deux murs, dix centimètres au-dessus des marches. Elle suit chaque mur, avec son angle, et le palier.
  const LIMON=[[1.28,.2],[3.08,1.36],[4.2,1.36],[6.5,2.74],[7.5,3.34],[9.3,3.34]],Q=.1,HAUT=niveau(ESCALIER.bout);
  // [côté, de z, à z, dessin, pied du mur, hauteur, morceau du dessin, ombre]
  const MURS=[[-1,6.5,9.3,'m1',2.4,5,[0,.57],.2],[1,6.5,9.3,'m3',2.4,5,[0,.57],.2],[-1,0,6.5,'peint',0,7.3,[0,1],.04],[1,0,6.5,'face',0,6.4,[0,1],.06]];
  const rive=(cote,z)=>{const l=cote<0?ESCALIER.gauche:ESCALIER.droite;let i=0;while(i<l.length-2&&z>l[i+1][0])i++;const [a,x]=l[i],[b,y]=l[i+1];return x+(y-x)*borne((z-a)/(b-a));};
  // Le perron de la porte de l'atelier : deux petites marches posées sur le palier. [débord depuis le mur, de z, à z, hauteur du bas]
  const PERRON=[[.8,3.13,4.4,1.26],[.45,3.17,4.34,1.44]];
  // Ceux qui montent : ils étaient déjà dans l'escalier quand on arrive. En haut, ils traversent la ruelle et entrent dans la maison d'en face.
  // Dans l'escalier, un pied reste posé pendant que l'autre jambe pousse.
  // APPUIS : où se pose chaque pas, [z, hauteur]. Sur le palier, on fait deux pas de plus.
  const APPUIS=[[1.15,0],...NEZ.flatMap((z,i)=>i===6?[[3.25,1.26],[3.74,1.26],[4.22,1.26]]:[[z+.15,(i+1)*ESCALIER.h]])];
  const MONTENT=[['monte1',9,2.7],['monte2',3,3.3]],PAS=.68;
  // Hongdae derrière la rue. La maison à pignon fait face à l'escalier : c'est là que vont ceux qui montent.
  const AXE=M(lieu.escalier.x+3.28),quartier=KoreaVille(moteur,relief,{boites:planches,mesures,ZF,H:HAUT,axe:AXE,maisons:LIEUX.filter(o=>o.H).map(o=>[M(o.x),M(o.x+o.l),o.H]).sort((a,b)=>a[0]-b[0])}),RANGS=quartier.RANGS;
  let montee=null;
  function monteurs(v,o){
    if(!montee)return;const s0=(v.t-montee.t)/PAS,n=APPUIS.length;
    for(const [id,de,x] of MONTENT){
      const s=s0+de,i=floor(s);if(i>=n)continue;const [z,h]=APPUIS[i];personne(v,id+'-'+(1+i%2),o.x+x+(3.28-x)*i/n,ZF+z,{h,atlas:'convives',assis:true,etire:1+.1*ease(s-i)});
    }
  }
  // Une fois en haut : [distance, dessin], pour les ranger avec les passants de la ruelle.
  function arrives(v){
    if(!montee||v.t<montee.t)return [];const s0=(v.t-montee.t)/PAS,n=APPUIS.length,z0=ZF+NEZ.at(-1)+.15,z1=quartier.RUE.facades-.05,o=lieu.escalier;
    return MONTENT.map(([id,de])=>[z0+(s0+de-n)*.62,id,floor(s0+de)]).filter(([z])=>z>=z0&&z<z1).map(([z,id,i])=>[z,()=>{const {c}=v;c.save();c.globalAlpha*=borne((z1-z)/.6);personne(v,id+'-'+(1+i%2),o.x+3.28,z,{h:HAUT,atlas:'convives',assis:true});c.restore();}]);
  }
  function ruelle(v){
    const o=lieu.escalier,e=ESCALIER;if(!visible(v,o.x,o.l,ZF,1)){montee=null;return;}
    if(!montee||v.t-montee.vu>1||v.t<montee.t)montee=KoreaStreetLife.present('ind-monte',ouvert(v.l))?{t:v.t,vu:v.t}:null;if(montee)montee.vu=v.t;
    const X=M(o.x),H=HAUT,entre=[vu(X,ZF,v.eye)-1,vu(X+o.l,ZF,v.eye)+1];
    const {c}=v,coupe=()=>{c.save();c.beginPath();c.rect(entre[0],-900,entre[1]-entre[0],2600);c.clip();};
    const paroi=([cote,z0,z1,nom,h,t,part,ombre],quoi,w=v)=>{const pres=[X+rive(cote,z0),ZF+z0],loin=[X+rive(cote,z1),ZF+z1],L=mesures[nom]?.[0]||5;deBiais(w,'ruelle',nom,...(cote<0?[pres,loin]:[loin,pres]),h,t,{x:part.map(u=>u*L),ombre,entre:w===v?entre:undefined,quoi});};
    // Un tuyau dépasse du mur : il passe devant les marches qui sont plus loin que lui.
    const tuyau=nom=>{coupe();paroi(MURS.find(m=>m[3]===nom),q=>q.v);c.restore();};
    coupe();
    for(const mur of MURS){
      const [cote,z0,,nom,h,t]=mur,a=rive(cote,z0);
      // La face de la maison du dessus, derrière le mur le plus proche.
      if(z0){const l=cote<0?a+.4:o.l+.4-a,x=cote<0?X-.4:X+a;deFace(v,'ruelle',nom,x,h+t*.4,ZF+z0,l,{t:t*.6,part:cote<0?[.62-l/5,.62]:[.02,.02+l/5],bas:mesures[nom][1]*.4});pose(v,'ruelle',cote<0?'peint':'face',x-.05,h+t-.05,ZF+z0-.02,l+.1,{t:.17,part:[.1,.1+(l+.1)/6.5],rang:[0,.026]});face(v,x,h+t*.4,l,t*.6,ZF+z0,'#1c2340',.24);}
      if(window.KoreaCalques?.actif)etale(v,'paroi '+nom,{a:[X+a,ZF+z0],b:[X+rive(cote,mur[2]),ZF+mur[2]],h:[h,h+t],face:-cote,marge:64,pas:24,genre:'flanc'},w=>paroi(mur,undefined,w));else paroi(mur);
    }
    c.restore();
    // Le limon de pierre, contre chaque mur : sa tranche, puis son dessus. Les marches, dessinées après, s'arrêtent contre lui.
    for(const cote of [-1,1])for(let i=1;i<LIMON.length;i++){
      const [z0,l0]=LIMON[i-1],[z1,l1]=LIMON[i],a=X+rive(cote,z0),b=X+rive(cote,z1),A=a-cote*Q,B=b-cote*Q;
      trace(v,[[a,l0,ZF+z0],[A,l0,ZF+z0],[B,l1,ZF+z1],[b,l1,ZF+z1]],ton(v,[170,138,130]));
      c.save();if(i===1){c.beginPath();for(const [x,h,z] of [[A,0,z0],[A,9,z0],[B,9,z1],[B,0,z1]])c.lineTo(vu(x,ZF+z,v.eye),pied(h,ZF+z));c.clip();}
      pan(v,'ruelle','peint',[A,B],[l0-.5,l1-.5],ZF+z0,ZF+z1,.5,{part:[z0/13,z1/13],face:-cote,entre,rang:[.905,.985],ombre:.1});c.restore();
      barre(v,[[A,l0,ZF+z0],[B,l1,ZF+z1]],ton(v,[84,66,68]),.014);
      if(i===1)pose(v,'ruelle','peint',min(a,A),0,ZF+z0,Q,{t:l0,part:[.1,.12],rang:[.93,.985]});
    }
    // Les marches, de la plus haute à la plus basse. Au-dessus des yeux, on ne voit que leur devant ; plus bas, on voit aussi leur dessus.
    for(let i=NEZ.length-1;i>=0;i--){
      const z=NEZ[i],h=i*e.h,z2=(NEZ[i+1]??ESCALIER.bout)+.02,a=rive(-1,z)+Q,b=rive(1,z)-Q,l=b-a,r=i*5%12,u=.02+(.94-l/5)*hasard(i,9);
      if(h+e.h<2.04)trace(v,[[X+a,h+e.h,ZF+z],[X+b,h+e.h,ZF+z],[X+rive(1,z2)-Q,h+e.h,ZF+z2],[X+rive(-1,z2)+Q,h+e.h,ZF+z2]],ton(v,[150,122,116]));
      pose(v,'ruelle','marches',X+a,h,ZF+z,l,{t:e.h+.012,part:[max(0,u),min(1,max(0,u)+l/5)],rang:[(r+.03)/12,(r+.97)/12]});
      if(i===6)perron(v,X);if(i===16)tuyau('m1');
    }
    // La main courante est tenue par le mur, après la porte : rien ne la gêne et elle ne gêne personne.
    {const l=[],h=z=>2.26+(z-4.5)*.6;for(const z of [4.75,6.5,7.75])l.push([X+rive(1,z)-.13,h(z),ZF+z]);for(const z of [4.95,6.2,7.55])barre(v,[[X+rive(1,z),h(z)-.07,ZF+z],[X+rive(1,z)-.13,h(z)-.02,ZF+z]],ton(v,[52,52,62]),.03);barre(v,l,ton(v,[52,52,62]),.05);barre(v,l.map(([x,h,z])=>[x,h+.012,z]),ton(v,[128,128,142]),.018);}
    // L'ombre bleue du soir monte avec l'escalier.
    {const g=c.createLinearGradient(0,pied(H,ZF+7.5),0,pied(0,ZF+1.4)),bord=cote=>LIMON.map(([z,h])=>[X+rive(cote,z),h-.1,ZF+z]);g.addColorStop(0,'rgba(34,40,96,.24)');g.addColorStop(.6,'rgba(34,40,96,.1)');g.addColorStop(1,'rgba(34,40,96,0)');trace(v,[...bord(-1),...bord(1).reverse()],g);}
    monteurs(v,o);
    // Le tuyau de la façade est plus près de nous que tous ceux qui montent.
    tuyau('face');
    // Les lanternes aux murs, les suspensions vertes, les câbles et le caisson des ateliers.
    const lumiere=(id,x,h,z,r,force)=>{const m=mesures[id];if(!m)return;pose(v,'choses',id,X+x-m[0]/2,h,ZF+z,m[0]);eclaire(v,X+x,h+m[1]*.4,ZF+z,r,'#ffb450',force*v.neon);};
    lumiere('lanterne',rive(1,8.9)-.13,5.35,8.9,1.2,.7);lumiere('lanterne',rive(-1,6.7)+.15,4.6,6.7,1.4,.75);
    for(const [z,h,x,gauche,droite] of [[7.4,6.05,3.15,6.9,6.9],[3.3,6.05,3.35,6.75,6.2]]){const m=mesures.suspension;barre(v,[[X+rive(-1,z),gauche,ZF+z],[X+x,h+.62,ZF+z],[X+rive(1,z),droite,ZF+z]],ton(v,[40,38,50]),.03);if(m){lumiere('suspension',x,h,z,1.7,.7);nappe(v,X+x,ZF+z,1.4,'#ffc070',.34*v.neon,niveau(z));}}
    for(const [z,a,b,creux] of [[1.1,6.9,6.1,.55],[2.1,6.5,6.3,.5],[4.6,6.8,6.2,.45],[5.6,6.3,6,.4]]){const l=[],g=rive(-1,z),d=rive(1,z);for(let i=0;i<=12;i++){const u=i/12;l.push([X+g+(d-g)*u,a+(b-a)*u-creux*4*u*(1-u),ZF+z]);}barre(v,l,ton(v,[40,38,50]),.03);}
    {const m=mesures.caisson,z=.75,x=rive(1,z);if(m){face(v,X+x-.12,3.2+m[1]-.12,.14,.05,ZF+z,ton(v,[52,52,62]));pose(v,'choses','caisson',X+x-.1-m[0],3.2,ZF+z,m[0]);eclaire(v,X+x-.1-m[0]/2,3.7,ZF+z,1.1,'#ffe6c4',.3*v.neon);}}
    nappe(v,X+2.6,ZF+.5,2.4,'#ffb870',.55*v.neon);
  }
  function perron(v,X){
    for(const [d,z0,z1,h] of PERRON){
      const b=X+rive(1,z0),a=b-d;pan(v,'ruelle','marches',[a,a],h,ZF+z0,ZF+z1,.18,{face:-1,part:[.1,.1+(z1-z0)/5],rang:[.01,.08],ombre:.22});
      trace(v,[[a,h+.18,ZF+z0],[b,h+.18,ZF+z0],[X+rive(1,z1),h+.18,ZF+z1],[a,h+.18,ZF+z1]],ton(v,[160,132,126]));
      pose(v,'ruelle','marches',a,h,ZF+z0,d,{t:.19,part:[.3,.3+d/5],rang:[.086,.164]});
    }
  }
  function passages(v){
    let o=lieu.fente;if(visible(v,o.x,o.l,ZF,1)){mur(v,o,'brique',0,4.6,{part:[.3,.5]});if(v.lueur>.02)eclaire(v,M(o.x+.6),2.6,ZF+5.6,1.5,'#ffb877',.55*v.lueur);range(v,'poubelles',o.x-.02,ZF+4.4,1.24);}
    o=lieu.livraison;if(visible(v,o.x,o.l,ZF,1)){mur(v,o,'brique',0,4.67,{part:[.1,.36]});if(v.lueur>.02)eclaire(v,M(o.x+.8),2.7,ZF+5.6,1.6,'#d8ecff',.5*v.lueur);range(v,'cartons',o.x+.3,ZF+1.4,1.07);}
    o=lieu.jardin;if(visible(v,o.x,o.l,ZF,7)){
      mur(v,o,'beton',0,3,{part:[.3,.94]});chaperon(v,o.x,2.9,o.l,ZF+o.r-.02);socle(v,M(o.x),o.l,ZF+o.r,.45,.7);
      terre(v,0);
      range(v,'poubelle',o.x+.25,ZF+1.6,.64,{atlas:'trottoir'});range(v,'banc',o.x+1.25,ZF+.75,1.5);
    }
  }
  // --- BAMCHAM (밤참) ----------------------------------------------------------------------------------------------------------------------------------
  // La tente de l'image validée de Nadia (01_References_Validees/11_BAMCHAM.png) : mêmes objets, mêmes places. Devant et à droite, elle est ouverte : rien ne la ferme.
  // x : depuis le bord gauche du lieu. d : la distance derrière les poteaux de devant, qui sont à z. h : la hauteur. Tout est en mètres.
  // Le toit descend vers le fond : c'est pour cela que l'on voit le dessous de la toile, comme sur l'image.
  const BAMCHAM={z:3.6,de:.35,a:6.85,p:2.9,avant:2.6,arriere:2.1,faite:3.28,milieu:1.45,
    comptoir:{x:1.8,l:3.4,h:.82,tablette:.35,devant:.55,inox:.85,fond:1.35},caisse:{x:5.22,h:.85,d:.7,p:.5},table:{x:.55,l:1,h:.72,d:.55,p:.6},frigo:{x:1.62,d:2.08,h:1.62,p:.65,tourne:.54},
    etageres:{x:2.02,l:2.3,d:2.52,p:.32,h:[1.2,1.62]},
    // Un tabouret sous chaque prix, puis les deux de la petite table.
    tabourets:[[2.34,-.12],[3.12,-.12],[3.89,-.12],[4.66,-.12],[.86,.16],[1.26,1.42]],
    // [dessin, x du milieu, d, h du pied]
    objets:[['bc-cuilleres',2,1.08,.82],['bc-tteokbokki',2.5,1.12,.82],['bc-odeng',3.18,1.12,.82],['bc-marmite',3.82,1.33,.82],['bc-sundae',3.84,1.1,.82],['bc-bouilloire',4.28,1.34,.82],['bc-pots',4.74,1.33,.82],['bc-pajeon',4.52,1.08,.82],['bc-piques',4.95,1,.82],
      ['bc-bol',2.24,.9,.82],['bc-sauces',3.04,.9,.82],['bc-bolet',4.1,.9,.82],['bc-pot',5.33,.95,.85],['bc-coffret',5.56,1,.85],['bc-terminal',5.79,.92,.85],
      ['bc-baguettes',.88,.82,.72],['bc-mouchoirs',1.07,.86,.72],['bc-tasse',1.27,.82,.72],['bc-panier',1.24,2.5,1.62],['bc-faitout',1.6,2.52,1.62]],
    nourriture:['bc-tteokbokki','bc-odeng','bc-sundae','bc-pajeon','bc-sauces'],
    // Ce qui pend au mur du fond : [dessin, x du milieu, h du bas]
    mur:[['bc-torchon',4.54,1.37],['bc-louches',4.82,1.39],['bc-photo',5.23,1.36],['bc-calendrier',5.72,1.12],['bc-herbes',6.14,1.38]],
    // Les grosses ampoules : [x, d, h de la douille]. Les petites pendent à un fil qui suit les barres du toit : [x, d].
    petites:[[[1.42,.75],[1.1,1.45],[.82,2.1],[.62,2.65]],[[5.4,.75],[5.78,1.45],[6.12,2.1],[6.42,2.65]],[[4.4,2.78],[5.36,2.78]]],
    ampoules:[[2.3,.06,2.56],[2.6,.5,2.46],[4.88,.06,2.56],[1.7,1.1,2.4]],
    // Quatre barres soutiennent la toile, du milieu vers les coins : [x devant, x derrière, d derrière]
    barres:[[1.4,.41,1.45],[2.05,.41,2.9],[4.95,6.79,2.9],[5.75,6.79,1.45]],
    cuisiniere:[5.14,1.8],clients:[['cliente',0],['client',3]]};
  const BZ=d=>BAMCHAM.z+d,bcToit=d=>BAMCHAM.avant+(BAMCHAM.arriere-BAMCHAM.avant)*d/BAMCHAM.p,TUBE=[118,116,124];
  // Une surface large, en pente ou couchée : le toit, le dessous de la toile, le dessus du comptoir. Sur un tel plan, la hauteur à l'image suit exactement la distance :
  // il est donc peint une seule fois, vu bien en face, puis penché autour de l'œil. La perspective est exacte, et le jeu reste fluide.
  // [h0, z0] : le bord proche. [h1, z1] : le bord lointain. rang : le morceau du dessin, du haut (le bord lointain) vers le bas.
  const inclines=new Map();
  function incline(v,id,cle,X,l,[h0,z0],[h1,z1],{rang=[0,1],part=[0,1]}={}){
    const box=planches.bamcham?.[id];if(!box)return;
    const k0=k(z0),k1=k(z1),y0=pied(h0,z0),y1=pied(h1,z1),A=vu(X,z0,v.eye),B=vu(X,z1,v.eye),haut=min(y0,y1),T=abs(y1-y0),W=max(k0,k1)*l*METRE;if(T<.5||loin(v,min(A,B),max(A+k0*l*METRE,B+k1*l*METRE)))return;
    const {c}=v,E=MILIEU+(X+l/2)*METRE,S=Math.ceil(min(1.6,max(.75,c.getTransform().a))*8)/8,jour=[v.h.ombre,v.h.or,v.h.gris].map(a=>round(a*28)).join()+' '+S+' '+etat();let q=inclines.get(cle);if(!q)inclines.set(cle,q={jour:''});
    const tourne=refait(q,q.jour!==jour,'dessin',2),w=tourne||!q.w?Math.ceil((W+2)*S):q.w,n=tourne||!q.h?Math.ceil((T+2)*S):q.h;
    if(casier(q,w,n)||tourne){
      q.jour=jour;const [x,y,L,H]=box,img=v.planche('bamcham'),N=max(8,Math.ceil(T/2)),sx=x+L*part[0],sw=L*(part[1]-part[0]);
      dansSaCase(q,[w/(W+2),0,0,n/(T+2),-(E-W/2-1)*w/(W+2),-(haut-1)*n/(T+2)],c.imageSmoothingQuality,p=>{
        for(let i=0;i<N;i++){const t=i/N,u=(i+.5)/N,g=1/N,r=rang[0]+(rang[1]-rang[0])*(rang[1]<rang[0]?t+g:t),de=pied(h1+(h0-h1)*t,z1+(z0-z1)*t),a=pied(h1+(h0-h1)*(t+g),z1+(z0-z1)*(t+g)),q=k(z1+(z0-z1)*u)*l*METRE;p.drawImage(img,sx,y+H*r,sw,H*abs(rang[1]-rang[0])/N,E-q/2,min(de,a)-.3,q,abs(a-de)+.6);}
      });
    }
    const s=-(v.eye-E)*(k1-k0)/(y1-y0),e=(v.eye-E)*(1-k0)-s*y0;c.save();c.transform(1,0,s,1,e,0);c.drawImage(q.c.canvas,q.x,q.y,q.w,q.h,E-W/2-1,haut-1,W+2,T+2);c.restore();
  }
  // Un tube d'acier, avec son reflet.
  const tube=(v,points,epais=.05)=>{barre(v,points,ton(v,[52,48,58]),epais);barre(v,points.map(([X,h,z])=>[X,h+epais*.16,z]),ton(v,TUBE),epais*.42);};
  const bc=(v,id,x,h,z,plus)=>{const m=mesures[id];if(m)pose(v,'bamcham',id,M(x)-m[0]/2,h,z,m[0],plus);};
  const force=v=>v.fermee?.42:1;
  // Une ampoule pend à sa douille ; h est le haut du câble.
  function ampoule(v,id,x,h,z,rayon,eclat){const m=mesures[id];if(!m)return;bc(v,id,x,h-m[1],z);eclaire(v,M(x),h-m[1]*.76,z,rayon,'#ffbf6c',eclat*v.neon*force(v)*(.95+.05*sin(v.t*1.9+x*5)));}
  // La paroi de gauche : la bâche, ses deux fenêtres souples, ses tubes. De l'autre côté, on en voit l'envers.
  function paroi(v,cote){
    const B=BAMCHAM,X=M(lieu.tente.x+B.de+.06),z0=BZ(.05),z1=BZ(B.p);
    plan(v,'bc-paroi'+cote,X,[0,B.avant],[z0,z1],cote,r=>{
      const {c}=r;c.save();c.beginPath();for(const [h,z] of [[0,z0],[B.avant,z0],[B.arriere,z1],[0,z1]])c.lineTo(vu(X,z,r.eye),pied(h,z));c.closePath();c.clip();
      pan(r,'bamcham','bc-paroi',[X,X],0,z0,z1,B.avant,{face:cote,part:[0,1],ombre:cote>0?0:.3});c.restore();
      if(cote>0)for(const d of [B.milieu,B.p-.04])tube(r,[[X,0,BZ(d)],[X,bcToit(d),BZ(d)]],.055);
    });
  }
  // Le fond, le toit vu de dessous et tout ce qui est derrière les poteaux, du plus loin au plus proche.
  function tente(v){
    const o=lieu.tente;if(!visible(v,o.x,o.l,ZF,.6))return;
    const B=BAMCHAM,{c}=v,x=u=>o.x+u,F=BZ(B.p),l=B.a-B.de,file=[],met=(d,peint)=>file.push([BZ(d),peint]),ouverte=KoreaStreetLife.present('ind-bamcham-ouvert',!v.fermee),dedans=vu(M(x(B.de)),F,v.eye)>vu(M(x(B.de)),BZ(0),v.eye);
    mur(v,o,'brique',0,2.8,{part:[.02,.98],nu:true});chaperon(v,o.x,2.72,o.l,ZF+o.r-.02);socle(v,M(o.x),o.l,ZF+o.r,.5,.8);
    // Le sol est celui de la rue. Sous la toile, il est à l'ombre, puis les ampoules le réchauffent.
    plat(v,M(x(B.de)),l,0,BZ(0),F,'#1d1830',.3);nappe(v,M(x(3.6)),BZ(1.2),3.4,'#ffa956',.5*v.neon*force(v));
    pose(v,'bamcham','bc-mur',M(x(B.de)),0,F,l,{t:B.arriere+.02});face(v,M(x(B.de)),0,l,.5,F,'#140c18',.3);
    incline(v,'bc-dessous','bc-dessous',M(x(B.de)),l,[B.avant,BZ(0)],[B.arriere,F],{rang:[1,0]});
    for(const [a,b,d] of B.barres)tube(v,[[M(x(a)),B.avant-.03,BZ(.02)],[M(x(b)),bcToit(d)-.02,BZ(d)]],.04);tube(v,[[M(x(B.de)),B.arriere-.02,F-.02],[M(x(B.a)),B.arriere-.02,F-.02]],.045);
    for(const u of [B.a-.06])tube(v,[[M(x(u)),0,F-.04],[M(x(u)),B.arriere,F-.04]],.055);
    if(dedans)paroi(v,1);
    // Les étagères : deux vraies planches entre leurs montants.
    const E=B.etageres;
    met(E.d+E.p,()=>{for(const h of E.h){plat(v,M(x(E.x)),E.l,h,BZ(E.d),BZ(E.d+E.p),ton(v,[112,72,46]));face(v,M(x(E.x)),h-.2,E.l,.16,BZ(E.d+E.p)-.01,'#120a14',.34);}});
    met(E.d+.13,()=>{for(const [i,id] of ['bc-bas','bc-haut'].entries())bc(v,id,x(E.x+E.l/2),E.h[i],BZ(E.d+.13));});
    met(E.d,()=>{for(const h of E.h)pose(v,'bamcham','bc-planche',M(x(E.x)),h-.055,BZ(E.d),E.l,{t:.06});for(const u of [E.x,E.x+E.l-.05])face(v,M(x(u)),.6,.05,B.arriere-.62,BZ(E.d),ton(v,[84,54,38]));});
    met(B.p-.05,()=>{tube(v,[[M(x(4.36)),1.82,F-.06],[M(x(5.02)),1.82,F-.06]],.022);for(const [id,u,h] of B.mur)bc(v,id,x(u),h,F-.05);});
    // Le vieux réfrigérateur est une vraie boîte : le menu est collé sur son côté droit, comme sur l'image. Il est tourné de trente degrés vers la table.
    const R=B.frigo,rm=mesures['bc-frigo'],co=Math.cos(R.tourne),si=sin(R.tourne);
    if(rm)met(R.d+.3,()=>{
      const P=(a,b)=>[M(x(R.x))-a*rm[0]*co+b*R.p*si,BZ(R.d)+a*rm[0]*si+b*R.p*co],[A,B1,C1,D1]=[P(1,0),P(0,0),P(0,1),P(1,1)];
      ombre(v,B1[0]-.1,B1[1]+.12,.46,.5);trace(v,[A,B1,C1,D1].map(([X,z])=>[X,.03,z]),'#120c18',.75);
      {const p=P(.12,0),q=P(0,.12),F=[p,B1,q];trace(v,[...F.map(([X,z])=>[X,.06,z]),...F.reverse().map(([X,z])=>[X,R.h-.012,z])],ton(v,[150,112,84]));}
      pan(v,'bamcham','bc-frigo-cote',[B1[0],C1[0]],0,B1[1],C1[1],R.h,{ombre:.05});pan(v,'bamcham','bc-frigo',[A[0],B1[0]],0,A[1],B1[1],R.h,{ombre:0});
      trace(v,[A,B1,C1,D1].map(([X,z])=>[X,R.h-.01,z]),ton(v,[206,184,150]));
    });
    // La cuisinière est derrière ses plats, là où elle ne cache ni les étagères ni le calendrier.
    if(ouverte)met(B.cuisiniere[1],()=>personne(v,'cuisiniere',x(B.cuisiniere[0]),BZ(B.cuisiniere[1]),{sombre:false}));
    // Le comptoir : l'inox au fond, la tablette de bois devant, et les planches en retrait pour les genoux.
    const C=B.comptoir,cm=mesures['bc-comptoir'],CX=M(x(C.x)),tranche=.12;
    met(C.fond,()=>{
      if(!cm)return;const t=C.h/(1-0)*1;
      ombre(v,CX+C.l/2,BZ(C.devant),C.l*.5,.4);
      for(const [X,cote] of [[CX+.058,-1],[CX+C.l-.058,1]])pan(v,'bamcham','bc-comptoir',[X,X],0,BZ(C.devant),BZ(C.fond),C.h*(1-tranche),{face:cote,part:[.2,.45],rang:[.46,1],ombre:.26});
      incline(v,'bc-inox','bc-inox',CX+.03,C.l-.06,[C.h,BZ(C.inox)],[C.h,BZ(C.fond)]);
      face(v,CX+.05,0,C.l-.1,C.h*(1-tranche),BZ(C.devant)+.01,'#1a1016');
      pose(v,'bamcham','bc-comptoir',CX,0,BZ(C.devant),C.l,{t:t*(1-tranche),rang:[tranche,1]});
      // L'ombre de la tablette sur les planches.
      {const y0=pied(C.h*(1-tranche),BZ(C.devant)),y1=pied(C.h*(1-tranche)-.2,BZ(C.devant)),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(16,8,16,.5)');g.addColorStop(1,'rgba(16,8,16,0)');trace(v,[[CX+.05,C.h*(1-tranche),BZ(C.devant)],[CX+C.l-.05,C.h*(1-tranche),BZ(C.devant)],[CX+C.l-.05,C.h*(1-tranche)-.2,BZ(C.devant)],[CX+.05,C.h*(1-tranche)-.2,BZ(C.devant)]],g);}
    });
    met(C.inox-.02,()=>{
      incline(v,'bc-plateau','bc-plateau',CX,C.l,[C.h,BZ(C.tablette)],[C.h,BZ(C.inox)]);
      for(const [X,cote] of [[CX,-1],[CX+C.l,1]])pan(v,'bamcham','bc-comptoir',[X,X],C.h*(1-tranche),BZ(C.tablette),BZ(C.inox),C.h*tranche,{face:cote,part:[0,.12],rang:[0,tranche],ombre:.2});
      pose(v,'bamcham','bc-comptoir',CX,C.h*(1-tranche),BZ(C.tablette),C.l,{t:C.h*tranche,rang:[0,tranche]});
    });
    // La caisse vert olive, à droite du comptoir.
    const Q=B.caisse,qm=mesures['bc-caisse'];
    if(qm)met(Q.d+Q.p,()=>{const X=M(x(Q.x)),D=X+qm[0];ombre(v,X+qm[0]/2,BZ(Q.d)+.04,.38,.42);pan(v,'bamcham','bc-caisse-cote',[D-.01,D-.01],0,BZ(Q.d),BZ(Q.d+Q.p),Q.h,{face:1,ombre:.14});incline(v,'bc-plateau','bc-dessus-caisse',X,qm[0],[Q.h,BZ(Q.d)],[Q.h,BZ(Q.d+Q.p)],{part:[.1,.3]});pose(v,'bamcham','bc-caisse',X,0,BZ(Q.d),qm[0],{t:Q.h});});
    // Quand la tente est fermée, la nourriture est rangée ; la vaisselle reste.
    for(const [id,u,d,h] of B.objets)if(ouverte||!B.nourriture.includes(id))met(d,()=>bc(v,id,x(u),h,BZ(d)));
    if(ouverte)for(const [u,h,f] of [[2.6,1,1],[3.32,1.02,.9],[3.94,1.05,.82]])met(1.04,()=>vapeur(v,x(u),h,BZ(1.04),f));
    // La petite table rouge : deux croix de tubes, et son plateau par-dessus.
    const T=B.table,TX=M(x(T.x));
    met(T.d+T.p,()=>{ombre(v,TX+T.l/2,BZ(T.d+T.p/2),.62,.36);pose(v,'bamcham','bc-pieds',TX,0,BZ(T.d+T.p),T.l,{t:T.h});});
    met(T.d+T.p/2+.02,()=>{incline(v,'bc-table','bc-table',TX,T.l,[T.h,BZ(T.d)],[T.h,BZ(T.d+T.p)]);});
    met(T.d,()=>pose(v,'bamcham','bc-pieds',TX,0,BZ(T.d),T.l,{t:T.h}));
    for(const [u,d] of B.tabourets.slice(4))met(d,()=>{ombre(v,M(x(u)),BZ(d),.24,.34);bc(v,'bc-tabouret',x(u),0,BZ(d));});
    // Le rideau du fond, noué à son poteau : le côté droit reste ouvert sur la rue.
    met(B.p-.12,()=>bc(v,'bc-rideau-f',x(B.a-.36),0,BZ(B.p-.12),{t:bcToit(B.p-.12)}));
    for(const [,peint] of file.sort((a,b)=>b[0]-a[0]))peint();
    if(!dedans)paroi(v,-1);
    // Les barres de côté, la retombée de toile à droite et leurs petites ampoules.
    const D=M(x(B.a-.04)),G=M(x(B.de+.06));
    for(const f of [1,-1])pan(v,'bamcham','bc-dessous',[D,D],[B.avant-.27,B.arriere-.24],BZ(0),F,.26,{face:f,part:[.02,.46],rang:[.5,.82],ombre:.06});tube(v,[[D,B.avant-.02,BZ(0)],[D,B.arriere-.02,F]]);if(dedans)tube(v,[[G,B.avant-.02,BZ(0)],[G,B.arriere-.02,F]]);
    for(const fil of B.petites){
      barre(v,fil.slice(1).flatMap(([b,d],i)=>{const [a,c]=fil[i];return [0,.25,.5,.75,1].map(t=>[M(x(a+(b-a)*t)),bcToit(c+(d-c)*t)-.05-.2*t*(1-t),BZ(c+(d-c)*t)]);}),ton(v,[44,38,46]),.012);
      for(const [u,d] of fil)ampoule(v,'bc-lampion',x(u),bcToit(d)-.04,BZ(d),.34,.55);
    }
    for(const [u,d,h] of B.ampoules)if(d>.1)ampoule(v,'bc-ampoule',x(u),h,BZ(d),.8,.6);
    // Toute la tente baigne dans la même lumière chaude. Très tard, une seule lampe veille.
    eclaire(v,M(x(3.4)),1.5,BZ(1.6),3.1,'#ff9a48',.2*v.neon*force(v));if(v.fermee)trace(v,[[M(x(B.de)),0,BZ(0)],[M(x(B.de)),B.avant,BZ(0)],[M(x(B.a)),B.avant,BZ(0)],[M(x(B.a)),0,BZ(0)]],'#120f24',.42);
    guirlande(v,[o.x,4.4,ZF],[o.x+o.l,4.5,ZF+.3],16,.24);
  }
  // Ce qui est au bord du trottoir : le toit, la bannière, les poteaux et leurs rideaux noués, les quatre tabourets et ceux qui y sont assis.
  function tenteDevant(v){
    const o=lieu.tente;if(!visible(v,o.x,o.l,ZF,.6))return;
    const B=BAMCHAM,x=u=>o.x+u,tm=mesures['bc-toit'],z=BZ(0),clients=KoreaStreetLife.present('ind-bamcham',soir(v.l));
    if(tm){
      const l=6.9,X=M(x(3.6)-l/2),bas=B.avant-.1,h=.2,u=1-60/290;
      // La retombée des deux côtés, puis la pente du toit jusqu'aux trois pointes, puis la retombée, tout devant.
      for(const [Y,f] of [[X,-1],[X+l,1]])pan(v,'bamcham','bc-toit',[Y,Y],[bas,bas-.45],z-.05,BZ(B.p),h,{face:f,part:[.3,.72],rang:[u,1],ombre:.18});
      incline(v,'bc-toit','bc-toit',X,l,[bas+h,z-.05],[B.faite,BZ(B.milieu)],{rang:[0,u]});
      pose(v,'bamcham','bc-toit',X,bas,z-.05,l,{t:h+.004,rang:[u,1]});
    }
    tube(v,[[M(x(B.de)),B.avant-.13,z],[M(x(B.a)),B.avant-.13,z]],.055);
    for(const [u,d,h] of B.ampoules)if(d<.1)ampoule(v,'bc-ampoule',x(u),h-.08,BZ(d)-.06,.85,.7);
    // La bannière de tissu bouge à peine : elle pend à ses passants.
    {const m=mesures['bc-banniere'],box=planches.bamcham?.['bc-banniere'];if(m&&box){const {c}=v,Z=z-.1,e=k(Z)*METRE,X=vu(M(x(3.86)),Z,v.eye),y=pied(B.avant+.03,Z),g=calme.matches?0:(.006+.016*v.l.wind)*sin(v.t*1.15)+.004*sin(v.t*2.3);c.save();c.transform(1,0,g,1,-g*y,0);c.drawImage(v.planche('bamcham'),...box,X-m[0]*e/2,y,m[0]*e,m[1]*e);c.restore();}}
    const P=[['bc-rideau-g',B.de,BAMCHAM_POTEAU[0]],['bc-rideau-d',B.a,BAMCHAM_POTEAU[1]]];
    for(const [id,u,p] of P){const m=mesures[id];if(!m)continue;ombre(v,M(x(u)),z,.32,.4);pose(v,'bamcham',id,M(x(u))-m[0]*p,0,z,m[0],{t:B.avant-.06});}
    for(const [i,[u,d]] of B.tabourets.slice(0,4).entries()){
      const qui=clients&&B.clients.find(q=>q[1]===i);if(qui)personne(v,qui[0],x(u),BZ(d),{sombre:false});else{ombre(v,M(x(u)),BZ(d),.25,.36);bc(v,'bc-tabouret',x(u),0,BZ(d));}
    }
  }
  // Où est le poteau dans le dessin de chaque rideau, de gauche à droite.
  const BAMCHAM_POTEAU=[.32,.71];
  // Un peu de vapeur au-dessus des marmites. Le vent la penche.
  function vapeur(v,x,h,z,f){
    if(calme.matches)return;const {c}=v,e=k(z)*METRE,nuage=perle('#fff0e2');c.save();
    for(let i=0;i<6;i++){const u=(v.t*.27+i/6+x)%1,X=M(x)+(.09*sin(v.t*.9+i*2)+.3*v.l.wind)*u,r=(.13+.24*u)*e;c.globalAlpha=.24*f*sin(PI*u);c.drawImage(nuage,vu(X,z,v.eye)-r,pied(h+u*.62,z)-r,2*r,2*r);}
    c.restore();
  }
  // Les deux bouts de la rue : un mur d'usine à gauche, un mur peint du côté de Hongdae.
  function bouts(v){
    let o=lieu.entree;
    if(visible(v,o.x,o.l+7,ZF,7)){
      for(const i of [0,1])deFace(v,'murs','brique',M(o.x+i*2.99),0,ZF,3,{t:2.8,part:[.48,.98],nu:true});for(const i of [1,2])deFace(v,'murs','brique',M(o.x+i*5.98),0,ZF,6,{t:2.8});
      const m=mesures.notes;if(m)pose(v,'murs','notes',M(o.x+.35),.62,ZF-.02,5.5,{t:1.62,part:[.06,.94]});
      chaperon(v,o.x,2.72,18,ZF-.05);socle(v,M(o.x),18,ZF,.42,.8);
      terre(v,2,1.2);
      objet(v,'armoire',o.x+.35,ZF-.5,1,{atlas:'trottoir'});
    }
    o=lieu.fin;
    if(visible(v,o.x-9,o.l+9,ZF,7)){
      const m=mesures.portail,L=m?m[0]:9.1;
      // À gauche, le mur continue : ces deux coupes tombent là où les briques se suivent.
      for(const d of [3,2,1])deFace(v,'murs','portail',M(o.x-d*L*.245),0,ZF,L*.245+.01,{t:3.1,part:[.7467,.9917]});deFace(v,'murs','portail',M(o.x),0,ZF,L,{t:3.1});
      socle(v,M(o.x-18),27,ZF,.42,.8);ecran(v,o.x+4.2);
      terre(v,3);
    }
  }
  // Un seul écran lumineux, discret, au-dessus du mur du club. Les mêmes calculs que les écrans du Moon After Dark : rien ne clignote.
  function ecran(v,x){
    const {c}=v,z=ZF-.12,l=3.7,t=2.08,h=3.75,e=k(z)*METRE,a=vu(M(x),z,v.eye),b=pied(h,z);if(loin(v,a,a+l*e))return;
    for(const u of [.5,l-.6])face(v,M(x+u),3,.1,.8,z+.03,ton(v,[62,62,74]));
    face(v,M(x-.07),h-.07,l+.14,t+.14,z+.02,ton(v,[44,42,56]));face(v,M(x),h,l,t,z,'#120f22');
    const calculs=window.KoreaClub?.calculs;if(!calculs)return;
    const n=44,m=25,temps=calme.matches?6:v.t*.72,duree=22,i=floor(temps/duree)%3,u=temps/duree%1,force=ease(u*14)*ease((1-u)*14),f=[calculs.vagues,calculs.lune,calculs.egaliseur][i],plan=[new Path2D(),new Path2D(),new Path2D()],dx=l*e/n,dy=t*e/m;
    for(let p=0;p<n;p++)for(let q=0;q<m;q++){const w=f((p+.5)/n,(q+.5)/m,temps,0);if(w>.12)plan[w>.72?0:w>.4?1:2].rect(a+p*dx+dx*.13,b-(m-q)*dy+dy*.13,dx*.74,dy*.74);}
    const g=c.createLinearGradient(0,b,0,b-t*e);[['#5ad9ff','#8f7dff','#ff6fd0'],['#ffe2a0','#ff9f6e','#b56cff'],['#6ff3e6','#8f7dff','#ff6fd0']][i].forEach((s,j)=>g.addColorStop(j/2,s));
    c.save();c.fillStyle=g;[.9,.5,.24].forEach((w,j)=>{c.globalAlpha=w*(.15+.85*force)*(.62+.38*v.h.ombre);c.fill(plan[j]);});c.restore();
    eclaire(v,M(x+l/2),h+t/2,z,2.6,'#9a7dff',.34*v.neon);nappe(v,M(x+l/2),ZF-1.4,2.8,'#a58bff',.3*v.neon);
  }

  // --- Devant les façades ----------------------------------------------------------------------------------------------------------------------
  const LAMPES=[[125.5,3.5],[108.9,3.5],[94.42,3.5],[78.05,3.5],[59.5,3.5],[47.6,3.5],[31.66,3.5],[21.6,3.5],[8.7,3.5]];
  const POTEAUX=[[121.15,3.85],[101.95,3.85],[86.4,3.85],[71.8,3.85],[51.6,3.85],[39.3,3.85],[24.2,3.85]];
  // [objet, x, z, largeur] : tout ce qui est posé sur le trottoir reste contre les façades. Devant, on marche.
  const OBJETS=[['livraison',121.85,3,1.78],['compteurs',119.85,3.85,.85],['ardoise1',110.1,3.2,.58],['tonneau',113.1,3.65,.68],['portant',99.4,3.4,1.45],['ardoise2',96.75,3.1,.58],['poubelle',93.85,3.7,.62],
    ['casiers',87.7,3.75,.52],['fut',85.3,3.75,.58],['boissons',76.55,3.75,.98],['incendie',78.5,3.3,.34],['ardoise-bam',52.85,3.2,.62],
    ['poubelle',47.95,3.75,.62],['ardoise-pig',38.62,3.1,.64],['fut',23.2,3.7,.58],['palette',10.1,3.85,1.2]];
  // Les portes, mesurées sur les dessins, en mètres depuis le bord gauche du bâtiment : rien ni personne ne reste devant.
  const PORTES={ink:[4.1,5.55],akma:[1.8,3.2],back:[3,4.35],ghost:[3.93,5.3],bam:[3.7,5.4],godong:[5.45,6.8],hostel:[2.75,4.45],uri:[.87,2.45],seven:[2.93,4.55],pig:[3.25,4.35],club:[8.35,11.25]};
  // Aux deux bouts, des bornes d'acier empêchent les voitures d'entrer, et un panneau le dit. On passe entre elles à pied, à vélo ou en trottinette.
  const ENTREES=[126.1,1.7],BORNES=[2.6,.42,-1.95,-3,-4.3],PIETONS=[[128,3.3],[1,3.3]];
  function plot(v,x,z){const m=mesures.plot;if(!m||!visible(v,x-.2,.4,z))return;ombre(v,M(x),z,.17,.32);pose(v,'roule','plot',M(x)-m[0]/2,0,z,m[0]);}
  const atlasDe=id=>['choses','tables','trottoir'].find(n=>planches[n]?.[id])||'mobilier';
  function cables(v){
    const file=[[LONG+5,6.2,ZF-.3],...POTEAUX.map(([x,z])=>[x,6.42,z-.05]),[-5,6.2,ZF-.3]];
    for(let i=1;i<file.length;i++){
      const [a,h0,z0]=file[i-1],[b,h1,z1]=file[i];if(!visible(v,b,a-b,3.9,1))continue;
      for(let j=0;j<3;j++){const l=[];for(let n=0;n<=18;n++){const u=n/18;l.push([M(a+(b-a)*u),h0+(h1-h0)*u-j*.16-(.32+.07*j)*4*u*(1-u)+(calme.matches?0:.012*v.l.wind*sin(v.t*1.3+u*5+j)),z0+(z1-z0)*u]);}barre(v,l,ton(v,[46,44,56]),j?.018:.026);}
    }
  }
  function devantures(v){
    for(const [x,z] of POTEAUX)if(visible(v,x-.7,1.4,z)){const m=mesures.poteau;if(m){ombre(v,M(x),z,.24,.34);pose(v,'mobilier','poteau',M(x)-m[0]/2,0,z,m[0]);}}
    cables(v);
    for(const [id,x,z,l] of [...OBJETS].sort((a,b)=>b[2]-a[2]))if(visible(v,x,l,z))objet(v,id,x,z,l,{atlas:atlasDe(id)});
    for(const [x,z] of LAMPES)lampadaire(v,M(x),z);
    for(const [x,z] of PIETONS){const m=mesures.panneau;if(m&&visible(v,x-.4,.8,z)){ombre(v,M(x),z,.2,.32);pose(v,'roule','panneau',M(x)-m[0]/2,0,z,m[0]);}}
    for(const x of ENTREES)plot(v,x,BORNES[0]);
    // La file du club est guidée par des cordons rouges entre des poteaux de laiton.
    const o=lieu.club,z=2.42,xs=[.9,2.5,4.1,5.7,7.1];
    if(visible(v,o.x,9,z)){
      for(let i=1;i<xs.length;i++){const l=[];for(let n=0;n<=12;n++){const u=n/12;l.push([M(o.x+xs[i-1]+(xs[i]-xs[i-1])*u),.86-.2*4*u*(1-u),z]);}v.cordons=l;barre(v,l,ton(v,[134,28,44]),.05);barre(v,l.map(([X,h,q])=>[X,h+.012,q]),ton(v,[196,70,82]),.016);}
      const m=mesures.file;if(m)for(const x of xs){ombre(v,M(o.x+x),z,.2,.3);pose(v,'mobilier','file',M(o.x+x)-m[0]/2,0,z,m[0]);}
    }
  }

  // --- Les gens ----------------------------------------------------------------------------------------------------------------------------------
  // Chacun a son dessin (assets/industrielle/gens.webp, et noctambules.webp pour les personnages de Nadia). Ils restent à leur place et respirent ; le jeu ajoute la lumière.
  // sens : -1 retourne le dessin. quand : à quelle heure cette personne est là.
  const sec=l=>l.wet<.25,vivant=l=>!(l.night>.5&&l.sunPath<.2),ouvert=l=>sec(l)&&vivant(l),jour=l=>l.night<.6&&sec(l),soir=l=>l.night+l.gold>.45&&vivant(l);
  const DEBOUT=[
    {id:'guitariste',x:52.35,z:2.75,quand:ouvert},{id:'rockeur',x:89.1,z:2.8,quand:ouvert},{id:'photographe',x:103.4,z:2.9,quand:jour},{id:'collectionneuse',x:67.9,z:2.8,sens:-1,quand:jour},
    {id:'voyageur',x:73.5,z:2.85,quand:ouvert},{id:'musicienne',x:58.85,z:2.75,sens:-1,quand:l=>soir(l)&&sec(l)},
    // Les personnages de Nadia, là où ils ont une raison d'être : deux tatoués devant INK TIGER, une cliente près du portant
    // de la friperie, une habituée de la voyante, et un styliste en bas de l'escalier des ateliers. Ceux qui travaillent sont dans leur salle (COMPTOIR).
    ...[['tigre',116.35,2.9,1,ouvert],['robeNoire',117.35,2.95,-1,ouvert],['lolita',99.1,2.8,1,ouvert],['gothique',82.75,2.9,-1,ouvert],['asymetrique',63.3,3,1,ouvert]].map(([id,x,z,sens,quand])=>({id,x,z,sens,quand,atlas:'noctambules'})),
    // Le couple de l'image de Nadia s'est arrêté devant la salle ouverte.
    {id:'curieux1',x:31.85,z:3,atlas:'convives',quand:l=>soir(l)&&sec(l)},{id:'curieux2',x:32.5,z:3.12,atlas:'convives',quand:l=>soir(l)&&sec(l)},
    ...[0,1,2,3,4,5].map(i=>({id:'file'+(i+1),x:lieu.club.x+6.75-i*1.02,z:2.95,quand:l=>soir(l)&&sec(l)})),
    {id:'portier',x:lieu.club.x+7.65,z:3.15,quand:soir},{id:'portiere',x:lieu.club.x+11.7,z:3.15,quand:soir}
  ];
  // Une personne posée à x, à la distance z. Elle respire, déplace son poids et tourne à peine la tête : personne n'est figé.
  function personne(v,id,x,z,{h=0,sens=1,assis=/^(cliente|client|grillade.|musicienne)$/.test(id),sol=null,atlas='gens',large=.36,etire=1,sombre=true,teinte='#2a305c',voile=0}={}){
    const box=planches[atlas]?.[id],img=images[atlas];if(!box||!img?.naturalWidth)return;
    const [sx,sy,w,q,axe]=box,X=vu(M(x),z,v.eye),e=k(z)*METRE,H=mesures[id][1]*e*etire;if(loin(v,X-H*.6,X+H*.6))return;
    const g=hasard(x,7)*20,t=v.t,y=sol??pied(h,z);
    if(!h&&!assis)ombre(v,M(x),z,.3,.3);else if(!h)ombre(v,M(x),z,large,.26);
    // Un peu plus fin que l'écran : le visage reste net quand le dessin est reposé.
    repose(v,atlas+id,X,y,H,c=>{
    const forme=KoreaStreetLife.souple(c,img,[sx,sy,w,q,axe],H,KoreaVie.debout(t,KoreaVie.graine(id),{assis}));
    const {hauteur,...reste}=forme;
    KoreaStreetLife.figure(c,'service',0,X,y,hauteur,sens,0,0,{alpha:voile||(sombre?.26*v.l.night+.07*v.l.over:0),color:teinte,...reste},false);
    },{large:max(1.2,2.2*w/q),haut:1.08,sous:v.l.damp>.015?.46:.04,decale:g,fin:1.25,rythme:12});
  }
  function presents(v){
    for(const o of [...DEBOUT].sort((a,b)=>b.z-a.z))if(visible(v,o.x-.6,1.2,o.z)&&KoreaStreetLife.present('ind-'+o.id,o.quand(v.l)))personne(v,o.id,o.x,o.z,{sens:o.sens||1,atlas:o.atlas||'gens'});
  }
  // Les passants sont les personnages de Nadia (noctambules.js) : quatorze personnes, jamais deux fois la même, et dans aucun autre quartier.
  // Ils suivent quatre lignes libres : rien ni personne n'y est posé. Sur une ligne, tout le monde va du même côté et à la même allure : personne ne traverse personne.
  const LIGNES=[{dir:1,z:.82,v:1.1},{dir:-1,z:1.32,v:1.15},{dir:1,z:1.84,v:1.17},{dir:-1,z:-.8,v:1.2}],toujours=()=>true;
  // [qui, ligne, départ, quand]. Deux amis marchent à un mètre et demi l'un de l'autre.
  const GENS=[['tresses',0,.04,toujours],['grunge',0,.3,ouvert],['techwear',0,.52,toujours],['tartan',0,.78,vivant],
    ['argent',1,.1,toujours],['carreaux',1,.36,toujours],['metalleux',1,.3703,toujours],['rockabilly',1,.74,ouvert],
    ['cyberVerte',2,.17,vivant],['cyberOrange',2,.1803,vivant],['bordeaux',2,.63,toujours],
    ['indie',3,.22,toujours],['perfecto',3,.55,toujours],['fleurie',3,.88,ouvert]]
    .map(([qui,ligne,de,quand],i)=>({id:'ind-p'+(i+1),n:i+1,qui,...LIGNES[ligne],de,pause:9,taille:window.NoctambulesPlanches?.marche[qui].taille||1.7,quand,long:LONG+9}));

  // --- Les lumières -------------------------------------------------------------------------------------------------------------------------------
  // [x, couleur, force, rayon] : chaque enseigne éclaire le trottoir, les passants et la route mouillée.
  const ENSEIGNES=[[lieu.ink.x+2.3,'#ff4a3e',.1,300],[lieu.ink.x+4.8,'#ffc88f',.07,260],[lieu.akma.x+2.5,'#ff3f46',.12,320],[lieu.lapin.x+3.8,'#ffcf96',.07,420],[lieu.back.x+3.6,'#ffd2a0',.08,360],[lieu.ghost.x+2.6,'#ffb067',.09,320],
    [lieu.bam.x+4.5,'#e08ad8',.12,360],[lieu.escalier.x+2.6,'#ffbc78',.08,300],[lieu.godong.x+3.6,'#ffc47e',.09,340],[lieu.hostel.x+2.6,'#ffb58c',.08,280],[lieu.uri.x+3.4,'#ffb46a',.09,320],[lieu.seven.x+3.5,'#d8f0ff',.13,380],
    [lieu.pig.x+3.8,'#ffa050',.17,460],[lieu.tente.x+3.6,'#ffa957',.12,360],[lieu.club.x+2.2,'#a86bff',.07,300],[lieu.club.x+9.7,'#b67cff',.14,440],[lieu.fin.x+6,'#9a86ff',.06,300]];
  function devantLumiere(v){
    for(const [x,encre,force] of ENSEIGNES){const X=M(x);if(loin(v,vu(X-4,2,v.eye),vu(X+4,2,v.eye)))continue;nappe(v,X,ZF-1,3,encre,force*4.6*v.neon);}
  }
  // Sous la pluie, chaque enseigne se reflète dans le pavé, juste sous elle, et tremble un peu.
  // Une traînée douce par couleur, préparée une fois : pleine au pied du mur, fondue sur les bords et vers nous.
  const trainees=new Map();
  function trainee(encre){
    if(trainees.has(encre))return trainees.get(encre);
    const t=document.createElement('canvas');t.width=64;t.height=128;const c=t.getContext('2d'),g=c.createLinearGradient(0,0,64,0),b=c.createLinearGradient(0,0,0,128);
    for(const [u,a] of [[0,'00'],[.2,'2a'],[.38,'a0'],[.5,'ff'],[.62,'a0'],[.8,'2a'],[1,'00']])g.addColorStop(u,encre+a);
    for(const [u,a] of [[0,.2],[.05,1],[.35,.62],[.7,.2],[1,0]])b.addColorStop(u,`rgba(0,0,0,${a})`);
    c.fillStyle=g;c.fillRect(0,0,64,128);c.globalCompositeOperation='destination-in';c.fillStyle=b;c.fillRect(0,0,64,128);trainees.set(encre,t);return t;
  }
  const RIDES=16;
  function reflets(v){
    const {c,l}=v;if(l.damp<.02||v.neon<.02)return;c.save();c.globalCompositeOperation='screen';
    for(const [x,encre,force,,z=ZF] of [...ENSEIGNES,...LAMPES.map(([x,z])=>[x,'#ffcf9b',.07,0,z])]){
      const X=vu(M(x),z,v.eye),w=90+force*620,H=300,y=pied(0,z)+2;if(loin(v,X-w,X+w))continue;
      const img=trainee(encre);c.globalAlpha=min(.62,force*4.6)*l.damp*v.neon;
      // Des rides de plus en plus larges vers nous : le reflet ondule sans jamais se couper.
      for(let i=0;i<RIDES;i++){const u=i/RIDES,b=(calme.matches?.4:sin(v.t*1.4+i*1.15+x))*(1.5+6*u)+sin(i*2.7+x)*3*u,W=w*(.62+.5*u);c.drawImage(img,0,i*128/RIDES,64,128/RIDES,X+b-W/2,y+H*u,W,H/RIDES+.4);}
    }
    c.restore();
  }

  // --- Ce qui roule ---------------------------------------------------------------------------------------------------------------------------------
  // Deux files au milieu de la rue, devant la ligne de Hana : vers la gauche au fond, vers la droite tout près. Personne n'y double personne.
  // v : la vitesse en mètres par seconde. de : l'instant du départ dans une tournée.
  const TOURNEE=80,BOUT=7,FILES={'-1':-2.35,1:-3.55},ROULEURS=[['velo1','velo',-1,3.6,0],['skate1','skate1',-1,2.9,16],['trott1','trott1',-1,3.9,44],['trott2','trott2',1,3.9,8],['velo2','velo',1,3.6,30],['skate2','skate2',1,2.9,52]]
    .map(([id,type,dir,v,de])=>({id,type,dir,v,de,z:FILES[dir],quand:type==='velo'?()=>true:type.startsWith('skate')?ouvert:l=>vivant(l)&&l.wet<.6}));
  const place=(o,t)=>{const d=(((t-o.de)%TOURNEE)+TOURNEE)%TOURNEE*o.v;return d>LONG+2*BOUT?null:{d,x:o.dir>0?d-BOUT:LONG+BOUT-d};};
  // Une poussée : le pied se pose, pousse loin derrière, revient ; puis la planche glisse. Rend le numéro du dessin.
  const pousse=t=>{t=((t%5.2)+5.2)%5.2;if(t>1.05&&t<1.25)return 1;if(t>=1.25)t-=1.25;return t<.17?2:t<.43?3:t<.68?4:1;};
  const route={cars:[],rider:null,flock:null,playerOffset:0};
  let roulants=[];
  function circule(l,ici){
    roulants=[];route.rider=null;if(calme.matches)return;
    const t=HongdaeWeather.trafficTime(l.time),rythme=HongdaeWeather.trafficRate();
    for(const o of ROULEURS){const p=place(o,t);if(p&&KoreaStreetLife.present('ind-'+o.id,o.quand(l)))roulants.push({...o,...p,t});}
    // Le plus proche de Hana s'entend : des pneus, ou les petites roues dures d'une planche.
    const b=roulants.map(o=>({o,X:monde(o.x)})).sort((a,b)=>abs(a.X-ici)-abs(b.X-ici))[0];
    if(b)route.rider={x:b.X,dir:b.o.dir,speed:b.o.v*METRE*rythme,motor:false,ton:b.o.type==='velo'?1:b.o.type.startsWith('skate')?.58:.8,force:b.o.type.startsWith('skate')?1.7:1};
  }
  function rouleur(v,o){
    if(!visible(v,o.x-1.2,2.4,o.z))return;
    if(o.type!=='velo'){const planche=o.type.startsWith('skate');personne(v,planche?o.type+'-'+pousse(o.t+o.de*1.7):o.type,o.x,o.z,{sens:o.dir,assis:true,atlas:'roule',large:planche?.46:.62});return;}
    const {c}=v,x=vu(M(o.x),o.z,v.eye),e=k(o.z)*METRE,taille=1.69*e/136;
    c.save();if(o.dir<0){c.translate(2*x,0);c.scale(-1,1);}window.ResidentialRoad.deuxRoues(c,{x,worldX:monde(o.x),distance:o.d*METRE/1.57,motion:1,motor:false,taille},pied(0,o.z),v.l);c.restore();
  }
  // Ce qui est plus près de nous que Hana, du plus loin au plus proche.
  function devant(v){
    const file=roulants.map(o=>[o.z,()=>rouleur(v,o)]);for(const x of ENTREES)for(const z of BORNES)if(z<0)file.push([z,()=>plot(v,x,z)]);
    for(const [,peint] of file.sort((a,b)=>b[0]-a[0]))peint();
  }

  // Le soir, les néons de tout le quartier rosissent l'air au-dessus des toits.
  function voileDuSoir(v){
    if(v.lueur<=.02)return;const {c}=v,g=c.createLinearGradient(0,120,0,640);g.addColorStop(0,'rgba(120,64,190,0)');g.addColorStop(.6,'rgba(168,70,176,.13)');g.addColorStop(1,'rgba(232,104,150,.2)');c.save();c.globalCompositeOperation='screen';c.globalAlpha*=v.lueur;c.fillStyle=g;c.fillRect(v.gauche,120,v.droite-v.gauche,520);c.restore();
  }
  // Là où aucune maison ne cache la ruelle du haut.
  const COURS=LIEUX.filter(o=>!o.H&&o.id!=='escalier').map(o=>[M(o.id==='fin'?-30:o.x),M(o.id==='entree'?LONG+30:o.x+o.l)]);

  // Le haut du dessin du sol, calculé jusqu'à seize mètres derrière Hana.
  const HAUT_SOL=floor(HORIZON+(LIGNE-HORIZON)*k(16));

  // --- L'image ------------------------------------------------------------------------------------------------------------------------------------------
  const FLAQUES=[[110.8,1.3,1.1],[105.2,ZF+1.4,.8],[97.8,.6,1.3],[89.8,1.8,.9],[79,.4,1.2],[61.6,ZF+.6,.6],[68,1.5,1],[60,.7,1.2],[50,ZF+.4,.8],[43,1.6,1.1],[35,.5,1.3],[28,1.7,1],[18,.8,1.4],[6,1.4,1.1],[106.8,-2.9,1.6],[87.8,-3.6,1.9],[71,-4.3,2],[58,-2.6,1.4],[37,-3.9,1.8],[14,-3.1,1.6]].map(([x,z,r])=>[M(x),z,r]);
  // Le panneau vers Hongdae, au bout droit de la rue.
  const FLECHES={industrielle:[round(monde(lieu.entree.x+3.35)),1,-290],street:[326,-1,-300]};
  const NOMS_FLECHES={industrielle:'hongdae',street:'industrielle'};
  const repere=ou=>KoreaPanneaux.repere(...FLECHES[ou]);
  const panneau=(c,ou,bas,l,montre)=>{const [x,sens,dy]=FLECHES[ou];KoreaPanneaux.pose(c,{x,sens,dy,pied:bas,l,montre,nom:NOMS_FLECHES[ou]});};
  // Dans la grande rue, tout au bout gauche.
  function enseigne(c,ground,time,camera,view,montre){
    const x=FLECHES.street[0];if(x+60<camera||x-240>camera+view)return;panneau(c,'street',ground-6,HongdaeWeather.evening(time),montre);
  }
  function fond(ctx,ground,time,camera,view,playerX,montre){
    const v=regard(ctx,ground,time,camera,view),{l}=v;HongdaeDistrict.resetLights(l);
    // Sur téléphone, le ciel est sur le calque des immeubles les plus lointains.
    const calques=!!window.KoreaCalques?.actif,plein=pret();if(!calques||!plein)KoreaParc.ciel(ctx,camera,view,l,ground+HORIZON-LIGNE);circule(l,playerX);
    if(!plein)return;
    // monde : des clients sont assis. fermee : le milieu de la nuit, quand les grillades ont fini de servir.
    v.monde=KoreaStreetLife.present('ind-clients',vivant(l));v.fermee=!vivant(l);
    // baies : les vitres du PIG & SOJU sont tirées quand il pleut et quand il a fermé.
    v.baies=baiesTirees(l);
    ctx.save();ctx.translate(0,ground-LIGNE);
    // Au loin, Séoul ; puis les immeubles de Hongdae, en volume, et la vie de la ruelle du haut.
    v.ciel0=w=>{if(calques){w.c.save();w.c.translate(0,LIGNE-ground);KoreaParc.ciel(w.c,w.camera,w.view,l,ground+HORIZON-LIGNE);w.c.restore();}seoul(w,500);brume(w,430,690,.3);};
    quartier.peint(v,arrives);voileDuSoir(v);
    // Un seul sol, du fond des ruelles jusqu'à nous.
    sol(v,'sol',HAUT_SOL,4.8);mouille(v,HAUT_SOL,FLAQUES);
    // Les ruelles et les cours, d'abord ; puis les côtés des bâtiments, puis leurs façades.
    // Le mur qui porte la ruelle du haut se voit par les cours, derrière les arbres.
    const cotes=(v,suite)=>LIEUX.forEach((o,i)=>{if(o.H&&visible(v,o.x,o.l,ZF,9)){cote(v,o,o.x,LIEUX[i+1],suite);cote(v,o,o.x+o.l,LIEUX[i-1],suite);}});
    const entre=v=>{
      v.cours=[];quartier.bord(v,COURS);arbresLoin(v);
      cotes(v,true);placeLapin(v);courette(v);ruelle(v);passages(v);bouts(v);arbresPres(v);
      cotes(v,false);for(const [,peint] of v.cours.sort((a,b)=>b[0]-a[0]))peint();
      tente(v);
    },avant=v=>{
      tenteDevant(v);
      devantLumiere(v);reflets(v);
      KoreaTrottinette.peintSol(v.c,'industrielle',v.camera,v.view,l);
      devantures(v);KoreaTrottinette.peintBorne(v.c,'industrielle',v.camera,v.view,l);
    };
    if(calques){
      // Les cours sont posées à chaque image, à leur vraie distance ; seules les façades ont leur calque.
      const b=k(ZF);entre(v);
      for(const o of LIEUX)if(o.H)dedans(v,o,true);
      moteur.calque(v,'ind-facades',{k:b,ecart:.05,repos:.09},w=>{for(const o of LIEUX)if(o.H)devant1(w,o);avant(w);});
    }else{entre(v);for(const o of LIEUX)if(o.H)batiment(v,o);avant(v);}
    lumieres(v,ENSEIGNES.map(([x,...reste])=>[M(x),...reste]),v.neon);lumieres(v,LAMPES.map(([x])=>[M(x),'#ffcf9b',.07,250]));
    presents(v);
    soleil(v,[[123],[105],[80],[49],[27],[4]].map(([x])=>M(x)));
    ctx.restore();
    panneau(ctx,'industrielle',ground-6,l,montre?.to==='street');
    derriere(v,ground,GENS);
    ctx.save();ctx.translate(0,ground-LIGNE);for(const x of ENTREES)plot(v,x,BORNES[1]);ctx.restore();
    HongdaeWeather.drops(ctx,camera,view,l,0);
  }
  // Les salles où l'on entre : [nom en coréen, le milieu de la porte]. L'entrée du club est la grande porte de droite.
  const ENTRE=[['ink','잉크 타이거'],['akma','악마 바'],['back','백스트리트'],['ghost','고스트 트랙'],['bam','밤소리'],['godong','고동'],['hostel','호스텔'],['uri','우리신당'],['seven','24 세븐'],['pig','피그 앤 소주'],['club','쓰리 하우스']];
  const places=ENTRE.map(([id,ko])=>({id:SALLE_DE[id]||id,ko,x:monde(lieu[id].x+(PORTES[id][0]+PORTES[id][1])/2)}));
  const industrielle={title:'Rue industrielle',indice:'Hongdae · au bout à droite',local:'공업 거리',nom:'Rue industrielle',width:LARGE,parc:true,ateliers:true,vue:'industrielle',musique:'stroll',road:route,heightAboveWalk:LIGNE,places,src:DOSSIER+'facades-1.webp',
    get image(){return images['facades-1']??=new Image();},get resources(){return resources();},walkStart:52,entryX:-60,background:fond,
    ahead(ctx,l,ground,camera,view){const v=regard(ctx,ground,l.time,camera,view);for(const o of GENS)if(o.z<moteur.hana)passant(v,ground,o);KoreaTrottinette.peintGaree(ctx,'industrielle',camera,view,true);},
    foreground(ctx,time,camera,view,ground,playerX,span,walkLine){
      const v=regard(ctx,ground,time,camera,view);v.c.save();v.c.translate(0,ground-LIGNE);devant(v);v.c.restore();
      HongdaeWeather.drops(ctx,camera,view,v.l,1);premierPlan(v,ground,span,walkLine,[900,3300,6100,9000,11900,14600],[],false);HongdaeWeather.drops(ctx,camera,view,v.l,2);
    }};
  const bord=LARGE;
  const routes=[
    {from:'street',to:'industrielle',passage:true,bout:-1,x:110,radius:110,sort:{bord:-60},entre:{bord:bord+70},arrival:bord-190,marker:repere('street'),label:'Aller — Rue industrielle',shortLabel:'Rue industrielle'},
    {from:'industrielle',to:'street',passage:true,bout:1,x:bord-44,radius:118,sort:{bord:bord+70},entre:{bord:-60},arrival:300,marker:repere('industrielle'),label:'Retour — Rue principale',shortLabel:'Rue principale'}
  ];
  Object.assign(window.HongdaeStreets.scenes,{industrielle});
  window.HongdaeStreets.routes.push(...routes);
  window.KoreaIndustrielle={moteur,images,baiesTirees,clients:l=>KoreaStreetLife.present('ind-clients',vivant(l))&&vivant(l),planches,SALLE_DE,BATIMENTS:LIEUX.filter(o=>o.H).map(o=>({id:SALLE_DE[o.id]||o.id,X:M(o.x),l:o.l,H:o.H,atlas:o.atlas})),BAMCHAM,LIEUX,lieu,ARBRES,PLANTES,LONG,LARGE,ZF,METRE,HORIZON,OEIL:moteur.OEIL,PIECES,LAMPES,POTEAUX,OBJETS,PORTES,RANGS,quartier,HAUT,AXE,COURS,mesures,ENTREES,BORNES,PIETONS,SALLE,BAIE,TABLES,MURS,rive,NEZ,niveau,LIMON,PERRON,APPUIS,DEBOUT,COMPTOIR,LIGNES,GENS,ENSEIGNES,ROULEURS,TOURNEE,BOUT,FILES,place,pousse,ESCALIER,FLECHES,NOMS_FLECHES,routes,monde,vu,k,pied,pret,resources,enseigne,route,set hana(z){moteur.hana=z;}};
})();
