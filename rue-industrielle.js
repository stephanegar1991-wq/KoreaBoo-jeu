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
  const planches=window.IndustriellePlanches?.boites||{},mesures=window.IndustriellePlanches?.mesures||{};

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
  const DOUBLES=[...FACADES,'murs','tente','ruelle','etage','colline','immeubles','tours'],SIMPLES=['salles','meubles','mobilier','trottoir','lapin','gens','roule','choses','grill','tables','convives'];
  const NOMS=[...DOUBLES,...DOUBLES.map(n=>n+'-soir'),...SIMPLES,'sol','sol-soir'];
  const moteur=KoreaMetres({large:round(LONG*1080*.186/1.65),dossier:DOSSIER,planches,noms:NOMS,
    encres:{salles:'#ffffff',grill:'#ffffff',tables:'#ffffff',choses:'#b4aec6',mobilier:'#565f8c',trottoir:'#565f8c',roule:'#9a9cc4',meubles:'#a8928c',lapin:'#7a7496'},sous:{sol:[118,106,116]},abri:.24,neons:.55,mur:ZF,
    lampe:{haut:4.2,mat:.5,tete:0,tetes:[-.42,.42],ampoule:3.46,verre:[.5,.168,.5,.045]},
    place:(o,x,X,y)=>KoreaTrottinette.ecarte('industrielle',x,y)});
  const {HORIZON,LIGNE,METRE,LARGE,MILIEU,calme,borne,ease,hasard,k,pied,vu,images,image,feuillage,pret,ton,regard,loin,pose,pan,perle,trace,plat,face,barre,ombre,socle,ombrage,arbre,
    eclaire,nappe,lampadaire,seoul,brume,sol,mouille,passant,derriere,lumieres,soleil,premierPlan}=moteur;
  // Tout ce qui est accroché aux murs est en relief : relief.js, mesuré dans Tests/relief-rue-industrielle.cjs.
  const {cadre,mur:enRelief}=KoreaRelief(moteur,window.IndustriellePlanches?.reliefs||{},window.IndustriellePlanches?.boites||{});
  // Le moteur compte depuis le milieu du lieu, le plan depuis le bout gauche.
  const M=x=>x-DEMI,monde=x=>MILIEU+M(x)*METRE;
  const resources=()=>[...NOMS.map(image),feuillage(),KoreaPanneaux.image(),window.ResidentialRoad.velo(),...KoreaParc.resources()];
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
    if(q.vie==='scene')scene(v,o);if(q.vie==='bar')bar(v,o);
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
  // Au rez-de-chaussée, on discute au bar avant le concert.
  function bar(v,o){
    if(v.fermee||!v.monde)return;
    for(const [qui,x,z,sens,taille] of [['denim',3.25,2.3,1,1.75],['lilac',3.85,2.5,-1,1.65],['coal',5.35,1.7,-1,1.78]])if(qui==='coal'||KoreaStreetLife.present('ind-public',soir(v.l))){
      const e=k(ZF+z)*METRE;ombre(v,M(o.x+x),ZF+z,.3,.3);KoreaStreetLife.stand(v.c,qui,vu(M(o.x+x),ZF+z,v.eye),pied(0,ZF+z),taille*e,sens,v.t,{alpha:.62,color:'#2c1a34'});}
  }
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
    const rang=o.cote==='beton'?1.42:1.65;
    // Tout le mur d'abord, puis tout ce qu'il porte : aucun étage ne coupe le tuyau de celui d'en dessous.
    for(const quoi of suite?['mur']:['mur','objets'])for(let bas=0,i=0;bas<H-.1;i++){
      const fin=min(H,bas+(i?rang:T)),d=max(bas,de),haut=i?T-.2:fin;if(fin-d>.05)deBiais(v,'murs',o.cote,A,B,d,fin-d,{x,y:[haut-(fin-d),haut],etage:!!i,nu:suite,quoi});bas=fin;
    }
  }
  function batiment(v,o){
    // L'étage du PIG & SOJU est en retrait : on le voit avant la façade.
    if(o.id==='pig'&&visible(v,o.x,o.l,ZF,4.5))etage(v,o);
    if(!visible(v,o.x,o.l,ZF,.6))return;
    for(const q of PIECES[o.id]||[])piece(v,o,q);
    if(o.id==='ink')tigre(v,o);
    if(o.id==='pig')grillades(v,o);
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
  // Le modèle est « 3e rue 3.png » de Nadia : presque toute la façade est ouverte, et la salle s'enfonce de sept mètres et demi.
  // x : depuis le bord gauche du bâtiment. z : la distance derrière la façade. gens : [qui, écart à droite, écart vers le fond].
  const SALLE={de:.3,a:7.3,bas:.17,haut:3.06,p:7.5,ouvert:[.6,7]};
  const TABLES=[{x:2.05,z:1.3,gens:[['convive1',-.86,0],['convive2',.86,0]]},{x:5.35,z:1.5,gens:[['convive5',.08,.74],['convive3',-.86,0],['convive4',.86,0]]},
    {x:3.75,z:3.6,gens:[['convive6',-.86,0],['convive7',.86,0],['convive10',.02,-.8]]},{x:2.4,z:5.6,gens:[['convive8',-.86,0],['convive9',.86,0]]},{x:5.55,z:5.8,gens:[]}];
  const AMPOULES=[[1.15,.9],[3.75,1.1],[6.3,.9],[2.7,2.9],[4.9,2.9],[1.3,4.4],[3.75,5],[6.2,4.4],[2.6,6.6],[5,6.6]];
  // Quelqu'un d'assis au fond de la salle : il respire, et la lumière chaude suffit.
  function assis(v,id,x,h,z){
    const box=planches.convives?.[id],m=mesures[id];if(!box||!m)return;
    const [sx,sy,w,q,axe]=box,e=k(z)*METRE,H=m[1]*e,s=H/q,r=calme.matches?1:1+.004*sin(v.t*1.6+x*5),X=vu(M(x),z,v.eye),y=pied(h,z);
    ombre(v,M(x),z,.34,.3,h);v.c.save();v.c.imageSmoothingQuality='high';v.c.drawImage(images.convives,sx,sy,w,q,X-axe*s,y-H*r,w*s,H*r);v.c.restore();
  }
  function grillades(v,o){
    const {c}=v,S=SALLE,F=ZF+S.p,A=M(o.x+S.de),B=M(o.x+S.a),l=S.a-S.de,t=S.haut-S.bas,g=vu(M(o.x+S.ouvert[0]),ZF,v.eye),d=vu(M(o.x+S.ouvert[1]),ZF,v.eye),y0=pied(S.haut,ZF),y1=pied(S.bas,ZF)+1,servi=v.monde&&!v.fermee;
    c.save();c.beginPath();c.rect(g,y0,d-g,y1-y0);c.clip();
    pose(v,'grill','fond',A,S.bas,F,l,{t});
    // Le plafond de bois, ses solives et sa gaine d'acier.
    plat(v,A,l,S.haut,ZF,F,'#4a2b1b');for(let z=F-.5;z>ZF;z-=.9){face(v,A,S.haut-.14,l,.14,z,'#6d4226');face(v,A,S.haut-.14,l,.03,z,'#2c1910');}
    // Le plancher : des lames qui fuient toutes vers le fond, et la lumière des lampes dessus.
    plat(v,A,l,S.bas,ZF,F,'#7a4a2e');c.save();c.strokeStyle='rgba(48,24,18,.5)';c.lineWidth=1.3;c.beginPath();for(let X=A+.18;X<B;X+=.24){c.moveTo(vu(X,ZF,v.eye),pied(S.bas,ZF));c.lineTo(vu(X,F,v.eye),pied(S.bas,F));}c.stroke();c.restore();
    {const q=c.createLinearGradient(0,pied(S.bas,F),0,pied(S.bas,ZF));q.addColorStop(0,'rgba(255,196,116,.5)');q.addColorStop(.6,'rgba(255,170,90,.16)');q.addColorStop(1,'rgba(30,16,24,.3)');plat(v,A,l,S.bas,ZF,F,q);}
    pan(v,'grill','cote',[A,A],S.bas,ZF,F,t,{entre:[g,d],ombre:.08});pan(v,'grill','cote',[B,B],S.bas,ZF,F,t,{face:-1,part:[1,0],entre:[g,d],ombre:.08});
    face(v,A,S.bas,l,.06,F-.01,'#1b0f14',.35);
    const file=[...TABLES.map(q=>[q.z,()=>table(v,o,q,servi)]),...AMPOULES.map(([x,z])=>[z,()=>{pose(v,'tables','ampoule',M(o.x+x)-.1,S.haut-.62,ZF+z,.2);eclaire(v,M(o.x+x),S.haut-.52,ZF+z,.85,'#ffbf6c',v.fermee?.12:.46);}])];
    if(servi)file.push([5,()=>assis(v,'serveuse',o.x+6.55,S.bas,ZF+5)]);
    for(const [,peint] of file.sort((a,b)=>b[0]-a[0]))peint();
    // Toute la salle baigne dans la même lumière ; très tard, elle s'éteint presque.
    if(v.fermee){c.globalAlpha=.5;c.fillStyle='#120f24';c.fillRect(g,y0,d-g,y1-y0);c.globalAlpha=1;}
    else{eclaire(v,M(o.x+3.8),1.9,ZF+4.4,5.2,'#ff9c48',.2);const q=c.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'rgba(24,12,20,.34)');q.addColorStop(.22,'rgba(24,12,20,0)');q.addColorStop(1,'rgba(24,12,20,0)');c.fillStyle=q;c.fillRect(g,y0,d-g,y1-y0);}
    c.restore();
  }
  function table(v,o,q,servi){
    const h=SALLE.bas,z=ZF+q.z,X=M(o.x+q.x),plein=servi&&q.gens.length>0,devant=q.z<2;
    const pose1=([id,dx,dz])=>devant?(ombre(v,X+dx,z+dz,.36,.32,h),personne(v,id,o.x+q.x+dx,z+dz,{h,atlas:'convives',assis:true,sombre:false})):assis(v,id,o.x+q.x+dx,h,z+dz);
    if(plein)for(const p of q.gens)if(p[2]>0)pose1(p);
    ombre(v,X,z,.62,.42,h);const id=plein?'table':'table-vide',L=mesures[id]?.[0]||1.1;pose(v,'tables',id,X-L/2,h,z,L);
    if(plein){for(const p of q.gens)if(!p[2])pose1(p);eclaire(v,X,h+.86,z,.5,'#ff7a2c',.4+.07*sin(v.t*5.1+q.x)*sin(v.t*2.3));vapeur(v,o.x+q.x,h+.95,z,.95);}
    else for(const dx of [-.86,.86]){ombre(v,X+dx,z,.24,.3,h);pose(v,'tables','tabouret',X+dx-.21,h,z,.42);}
    const m=mesures.hotte;if(m)pose(v,'tables','hotte',X-m[0]/2,SALLE.haut-m[1],z,m[0]);
    if(plein)for(const p of q.gens)if(p[2]<0)pose1(p);
  }
  // La nuit très tard et sous la pluie, les baies vitrées sont fermées : on voit toujours la salle derrière.
  function baies(v,o){
    if(!v.baies)return;const z=ZF+.17,n=6,x0=.56,L=(7.04-x0)/n,h=SALLE.bas,t=2.79,noir=ton(v,[44,44,54]),{c}=v;
    for(let i=0;i<n;i++){
      const X=M(o.x+x0+i*L),a=vu(X,z,v.eye),w=L*k(z)*METRE,y=pied(h+t,z),H=t*k(z)*METRE;
      c.save();c.beginPath();c.rect(a,y,w,H);c.clip();c.fillStyle='rgba(150,176,206,.1)';c.fillRect(a,y,w,H);vitre(v,a,y,w,H,1-v.h.ombre);c.restore();
      for(const [x,b,l,q] of [[0,0,.055,t],[L-.055,0,.055,t],[0,0,L,.3],[0,t-.07,L,.07],[0,1.02,L,.05]])face(v,X+x,h+b,l,q,z,noir);
      face(v,X+(i%2?.09:L-.12),h+.95,.03,.32,z-.03,ton(v,[196,170,120]));
    }
  }
  // L'étage est en retrait derrière la terrasse, avec un parasol à droite, comme sur l'image de Nadia.
  function etage(v,o){
    const h=4.62,z=ZF+2.7,m=mesures.baie,L=m?.[0]||4.4,H=m?.[1]||2.7;
    for(const [x,cote] of [[.12,-1],[.12+L,1]]){const pres=[M(o.x+x),z],loin=[M(o.x+x),z+3];deBiais(v,'murs','brique',...(cote<0?[loin,pres]:[pres,loin]),h,H-.1,{x:[0,3],y:[4.4-(H-.1),4.4],ombre:.24,nu:true});}
    pose(v,'etage','baie',M(o.x+.12),h,z,L);eclaire(v,M(o.x+.12+L/2),h+1.3,z,2.6,'#ffb868',.28*v.neon);
    const p=mesures.parasol,gens=v.monde&&!v.fermee&&KoreaStreetLife.present('ind-terrasse',sec(v.l));
    const petite=x=>{face(v,M(x-.4),h+.7,.8,.05,ZF+1.15,ton(v,[150,92,56]));for(const u of [-.3,.26])face(v,M(x+u),h,.05,.7,ZF+1.15,ton(v,[96,58,40]));};
    if(p)pose(v,'etage','parasol',M(o.x+6)-p[0]/2,h,ZF+1.5,p[0]);
    if(gens)for(const [id,x] of [['terrasse1',1.5],['terrasse2',2.75],['grillade1',5.1],['grillade2',6.8]])personne(v,id,o.x+x,ZF+1.15,{h});petite(o.x+5.95);
    guirlande(v,[o.x+.2,h+2.35,z-.1],[o.x+4.6,h+2.3,z-.1],7,.16,'#ffc274');
  }

  // --- Entre les bâtiments ------------------------------------------------------------------------------------------------------------------
  const PAVE=[134,120,118];
  const mur=(v,o,id,h,t,{part,x=o.x,l=o.l,r=o.r,nu}={})=>deFace(v,'murs',id,M(x),h,ZF+r,l,{t,part,nu});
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
    arbre(v,'rond0',M(o.x+1.5),0,ZF+8,7.6);arbre(v,'rond1',M(o.x+5.4),0,ZF+8.6,8.2,{miroir:true});arbre(v,'ginkgo1',M(o.x+8.6),0,ZF+9,8.4);
    face(v,M(o.x),0,o.l,4.72,ZF+o.r,ton(v,[104,92,88]));face(v,M(o.x),1.24,o.l,.09,ZF+o.r-.03,ton(v,[140,126,120]));pose(v,'murs','fille',M(o.x),1.3,ZF+o.r,o.l,{t:3.26});face(v,M(o.x),4.56,o.l,.16,ZF+o.r-.02,ton(v,[84,76,76]));
    socle(v,M(o.x),o.l,ZF+o.r,.5,.8);
    for(const x of [1.6,3.8,6])eclaire(v,M(o.x+x),2.9,ZF+o.r,2.1,'#ffd0a4',.3*v.neon);
    // L'arbre de la place a son carré de terre et sa bordure.
    for(const [x,id,t,m] of [[.5,'rond1',4,false]]){const z=ZF+3.4;plat(v,M(o.x+x-.55),1.1,.02,z-.5,z+.5,ton(v,[96,72,60]));plusTard(v,z,()=>arbre(v,id,M(o.x+x),0,z,t,{miroir:m,force:1.15}));}
    ombrage(v,M(o.x+.9),ZF+1.6,2.2);
    const box=mesures.lapin;if(box){const z=ZF+2.3,l=1.5;ombre(v,M(o.x+3.8),z-.18,l*.56,.42);pose(v,'lapin','lapin',M(o.x+3.8)-l/2,0,z,l);
      eclaire(v,M(o.x+3.8),1.2,z,1.2,'#ffcf86',.3*v.neon);nappe(v,M(o.x+3.8),z-.6,2.4,'#ffd79a',.4*v.neon);
      if(v.l.strength>.2&&!calme.matches)eclaire(v,M(o.x+3.64),1.62,z,.34,'#fff3cf',.4*v.l.strength*(.5+.5*sin(v.t*.9)));}
    for(const x of [.5,5.55])range(v,'banc',o.x+x,ZF+1.05,1.5);
    guirlande(v,[o.x,4.7,ZF+.2],[o.x+o.l,4.9,ZF+3.4],15,.26);guirlande(v,[o.x,4.9,ZF+3.6],[o.x+o.l,4.6,ZF+.2],15,.26);
  }
  function courette(v){
    const o=lieu.cour;if(!visible(v,o.x,o.l,ZF,7))return;
    arbre(v,'rond1',M(o.x+1.1),0,ZF+4.4,6);mur(v,o,'carreaux',0,3.1,{part:[.385,.908]});socle(v,M(o.x),o.l,ZF+o.r,.5,.7);
    range(v,'palette',o.x+1.15,ZF+2.6,1.2,{atlas:'trottoir'});range(v,'casiers',o.x+1.7,ZF+1.7,.52,{atlas:'trottoir'});
  }
  // La ruelle en escalier de l'image de Nadia. Elle s'ouvre large sur la rue, puis se resserre et monte entre les vieilles maisons.
  // La fresque se voit donc de face en passant, et l'on devine tout l'escalier derrière. z : depuis les façades. n marches de h sur g.
  const ESCALIER={z:1.4,n:36,h:.18,g:.32,bout:15.2,gauche:[[0,0],[6.5,1.95],[9.8,2.15],[12.92,2.3]],droite:[[0,5.2],[6.5,4.6],[9.8,4.3],[12.92,4.1]]};
  // [côté, de z, à z, dessin, pied du mur, hauteur, morceau du dessin, ombre]
  const MURS=[[-1,9.8,12.92,'m2',4.55,5.2,[0,.62],.34],[1,9.8,12.92,'m4',4.55,5.2,[0,.62],.34],[-1,6.5,9.8,'m1',2.7,5,[0,.68],.2],[1,6.5,9.8,'m3',2.7,5,[0,.68],.2],[-1,0,6.5,'peint',0,7.3,[0,1],.04],[1,0,6.5,'face',0,6.4,[0,1],.06]];
  const rive=(cote,z)=>{const l=cote<0?ESCALIER.gauche:ESCALIER.droite;let i=0;while(i<l.length-2&&z>l[i+1][0])i++;const [a,x]=l[i],[b,y]=l[i+1];return x+(y-x)*borne((z-a)/(b-a));};
  // Ceux qui montent : ils étaient déjà dans l'escalier quand on arrive, puis tournent en haut. Un pied reste posé pendant que l'autre jambe pousse.
  const MONTENT=[['monte1',14,2.85],['monte2',7,3.5]],PAS=.68;
  let montee=null;
  function monteurs(v,o,palier){
    if(!montee)return;const e=ESCALIER,s0=(v.t-montee.t)/PAS;
    for(const [id,de,x] of MONTENT){
      const s=s0+de,i=floor(s),u=s-i,haut=i>=e.n;if(haut!==palier)continue;
      if(!haut){personne(v,id+'-'+(1+i%2),o.x+x+(3.1-x)*.5*i/e.n,ZF+e.z+(i-.45)*e.g,{h:i*e.h,atlas:'convives',assis:true,etire:1+.1*ease(u)});continue;}
      const d=(s-e.n)*PAS*.95;if(d>6)continue;personne(v,id+'-'+(1+i%2),o.x+3.1+max(0,d-1.1),ZF+e.z+e.n*e.g+.2+min(1.1,d)*.9,{h:e.n*e.h,atlas:'convives',assis:true});
    }
  }
  function ruelle(v){
    const o=lieu.escalier,e=ESCALIER;if(!visible(v,o.x,o.l,ZF,1)){montee=null;return;}
    if(!montee||v.t-montee.vu>1||v.t<montee.t)montee=KoreaStreetLife.present('ind-monte',ouvert(v.l))?{t:v.t,vu:v.t}:null;if(montee)montee.vu=v.t;
    const X=M(o.x),fin=ZF+e.z+e.n*e.g,H=e.n*e.h,entre=[vu(X,ZF,v.eye)-1,vu(X+o.l,ZF,v.eye)+1];
    pose(v,'ruelle','bout',X+.7,H,ZF+e.bout,5,{t:4.38,rang:[.124,1]});if(v.neon>.02)eclaire(v,X+3.1,H+2.4,ZF+e.bout-.1,1.7,'#ffb860',.4*v.neon);
    monteurs(v,o,true);
    const {c}=v;c.save();c.beginPath();c.rect(entre[0],-900,entre[1]-entre[0],2600);c.clip();
    for(const [cote,z0,z1,nom,h,t,part,ombre] of MURS){
      const a=rive(cote,z0),b=rive(cote,z1),L=mesures[nom]?.[0]||5;
      // La face de la maison du dessus, derrière le mur le plus proche.
      if(z0){const l=cote<0?a+.4:o.l+.4-a,x=cote<0?X-.4:X+a;deFace(v,'ruelle',nom,x,h+t*.4,ZF+z0,l,{t:t*.6,part:cote<0?[.62-l/5,.62]:[.02,.02+l/5],bas:mesures[nom][1]*.4});face(v,x-.05,h+t-.05,l+.1,.16,ZF+z0-.02,ton(v,[128,110,106]));face(v,x,h+t*.4,l,t*.6,ZF+z0,'#1c2340',.24);}
      const pres=[X+a,ZF+z0],loin=[X+b,ZF+z1];deBiais(v,'ruelle',nom,...(cote<0?[pres,loin]:[loin,pres]),h,t,{x:part.map(u=>u*L),ombre,entre});
    }
    c.restore();
    for(let i=e.n-1;i>=0;i--){
      const z=ZF+e.z+i*e.g,h=i*e.h,z2=z+e.g+.02,a=rive(-1,z-ZF),b=rive(1,z-ZF),l=b-a,r=i*5%12,u=.02+(.94-l/5)*hasard(i,9);
      if(h+e.h<2.04)trace(v,[[X+a,h+e.h,z],[X+b,h+e.h,z],[X+rive(1,z2-ZF),h+e.h,z2],[X+rive(-1,z2-ZF),h+e.h,z2]],ton(v,[150,122,116]));
      pose(v,'ruelle','marches',X+a,h,z,l,{t:e.h+.012,part:[max(0,u),min(1,max(0,u)+l/5)],rang:[(r+.03)/12,(r+.97)/12]});
    }
    // Le muret de pierre suit la pente, à gauche ; à droite, une rampe d'acier.
    const z0=e.z-.3,z1=e.z+e.n*e.g,m0=rive(-1,z0),m1=rive(-1,z1),q=.16,m=.3;
    if(v.eye>vu(X+m0+q,ZF+z0,v.eye))trace(v,[[X+m0+q,0,ZF+z0],[X+m0+q,m,ZF+z0],[X+m1+q,H+m,ZF+z1],[X+m1+q,H,ZF+z1]],ton(v,[126,100,100]));
    c.save();c.globalAlpha*=.45;pan(v,'ruelle','peint',[X+m0+q,X+m1+q],[0,H],ZF+z0,ZF+z1,m,{part:[0,1],entre,rang:[.9,.985],ombre:.12});c.restore();
    trace(v,[[X+m0,m,ZF+z0],[X+m0+q,m,ZF+z0],[X+m1+q,H+m,ZF+z1],[X+m1,H+m,ZF+z1]],ton(v,[188,160,148]));barre(v,[[X+m0+q,m,ZF+z0],[X+m1+q,H+m,ZF+z1]],ton(v,[70,54,58]),.018);
    pose(v,'ruelle','peint',X+m0,0,ZF+z0,q,{t:m+.02,part:[.1,.14],rang:[.9,.985]});face(v,X+m0-.02,m-.02,q+.04,.05,ZF+z0-.01,ton(v,[200,172,158]));
    const rampe=[];for(let i=0;i<=e.n;i+=6){const z=e.z+i*e.g,h=i*e.h,x=X+rive(1,z)-.16;rampe.push([x,h+.9,ZF+z]);barre(v,[[x,h,ZF+z],[x,h+.9,ZF+z]],ton(v,[52,52,62]),.04);}barre(v,rampe,ton(v,[86,86,98]),.05);
    // L'ombre bleue du soir monte avec l'escalier.
    {const g=c.createLinearGradient(0,pied(H,fin),0,pied(0,ZF+e.z));g.addColorStop(0,'rgba(34,40,96,.36)');g.addColorStop(.6,'rgba(34,40,96,.12)');g.addColorStop(1,'rgba(34,40,96,0)');trace(v,[[X+rive(-1,z0),0,ZF+z0],[X+m1,H,fin],[X+rive(1,z1),H,fin],[X+rive(1,z0),0,ZF+z0]],g);}
    monteurs(v,o,false);
    // Les lanternes aux murs, les suspensions vertes, les câbles et le caisson des ateliers.
    const lumiere=(id,x,h,z,r,force)=>{const m=mesures[id];if(!m)return;pose(v,'choses',id,X+x-m[0]/2,h,ZF+z,m[0]);eclaire(v,X+x,h+m[1]*.4,ZF+z,r,'#ffb450',force*v.neon);};
    lumiere('lanterne',rive(1,10.6)-.12,6.7,10.6,1,.6);lumiere('lanterne',rive(1,7.6)-.14,5.1,7.6,1.3,.7);lumiere('lanterne',rive(-1,6.7)+.15,4.6,6.7,1.4,.75);
    for(const [z,h,x,gauche,droite] of [[7.4,6.05,3.15,6.9,6.9],[3.3,6.05,3.35,6.75,6.2]]){const m=mesures.suspension;barre(v,[[X+rive(-1,z),gauche,ZF+z],[X+x,h+.62,ZF+z],[X+rive(1,z),droite,ZF+z]],ton(v,[40,38,50]),.03);if(m){lumiere('suspension',x,h,z,1.7,.7);nappe(v,X+x,ZF+z,1.4,'#ffc070',.34*v.neon,max(0,(z-e.z)/e.g*e.h));}}
    for(const [z,a,b,creux] of [[1.1,6.9,6.1,.55],[2.1,6.5,6.3,.5],[4.6,6.8,6.2,.45],[5.6,6.3,6,.4]]){const l=[],g=rive(-1,z),d=rive(1,z);for(let i=0;i<=12;i++){const u=i/12;l.push([X+g+(d-g)*u,a+(b-a)*u-creux*4*u*(1-u),ZF+z]);}barre(v,l,ton(v,[40,38,50]),.03);}
    {const m=mesures.caisson,z=.75,x=rive(1,z);if(m){face(v,X+x-.12,3.2+m[1]-.12,.14,.05,ZF+z,ton(v,[52,52,62]));pose(v,'choses','caisson',X+x-.1-m[0],3.2,ZF+z,m[0]);eclaire(v,X+x-.1-m[0]/2,3.7,ZF+z,1.1,'#ffe6c4',.3*v.neon);}}
    nappe(v,X+2.6,ZF+.5,2.4,'#ffb870',.55*v.neon);
  }
  function passages(v){
    let o=lieu.fente;if(visible(v,o.x,o.l,ZF,1)){mur(v,o,'brique',0,4.6,{part:[.3,.5]});if(v.lueur>.02)eclaire(v,M(o.x+.6),2.6,ZF+5.6,1.5,'#ffb877',.55*v.lueur);range(v,'poubelles',o.x-.02,ZF+4.4,1.24);}
    o=lieu.livraison;if(visible(v,o.x,o.l,ZF,1)){mur(v,o,'brique',0,4.67,{part:[.1,.36]});if(v.lueur>.02)eclaire(v,M(o.x+.8),2.7,ZF+5.6,1.6,'#d8ecff',.5*v.lueur);range(v,'cartons',o.x+.3,ZF+1.4,1.07);}
    o=lieu.jardin;if(visible(v,o.x,o.l,ZF,7)){
      arbre(v,'rond0',M(o.x+3.6),0,ZF+7,5.6);mur(v,o,'beton',0,3,{part:[.3,.94]});face(v,M(o.x),2.94,o.l,.12,ZF+o.r-.02,ton(v,[112,102,100]));socle(v,M(o.x),o.l,ZF+o.r,.45,.7);
      plat(v,M(o.x+1.45),1.1,.02,ZF+1.75,ZF+2.6,ton(v,[96,72,60]));plusTard(v,ZF+2.2,()=>arbre(v,'rond1',M(o.x+2),0,ZF+2.2,5.7,{force:1.2}));ombrage(v,M(o.x+2),ZF+.7,2.3);
      range(v,'poubelle',o.x+.25,ZF+1.6,.64,{atlas:'trottoir'});range(v,'banc',o.x+1.25,ZF+.75,1.5);
    }
  }
  // La tente orange : le fond, la cuisinière derrière son comptoir, les clients de dos, puis la toile devant.
  function tente(v,ground){
    const o=lieu.tente;if(!visible(v,o.x,o.l,ZF,7))return;
    const b=mesures.tente,x=o.x+.75,l=b?b[0]*1.02:5.7,z=ZF-.15,H=b?b[1]*1.02:3;
    arbre(v,'ginkgo0',M(o.x+.4),0,ZF+7.5,7.4);mur(v,o,'brique',0,2.8,{part:[.02,.98],nu:true});socle(v,M(o.x),o.l,ZF+o.r,.5,.8);
    plat(v,M(x+.3),l-.6,.015,z+.1,z+2.1,melange(v,[150,120,104],[168,116,80]));
    pose(v,'salles','fond-tente',M(x+.42),0,z+2,l-.84,{t:2.45,part:[0,1]});
    // Sous la toile, la lumière est orange.
    trace(v,[[M(x+.42),2.45,z],[M(x+l-.42),2.45,z],[M(x+l-.42),2.45,z+2],[M(x+.42),2.45,z+2]],melange(v,[196,98,40],[226,118,48]));
    eclaire(v,M(x+l/2),1.6,z+1.4,2.6,'#ffab58',.4*v.neon);nappe(v,M(x+l/2),z-.5,3.4,'#ffad62',.7*v.neon);
    if(v.lueur<=.02||!v.fermee)personne(v,'cuisiniere',x+l*.52,z+1.35,{h:0});
    const c=mesures.comptoir;if(c){const L=c[0]*1.02;pose(v,'tente','comptoir',M(x+l/2)-L/2,0,z+.75,L);vapeur(v,x+l*.3,1.3,z+.8,1);vapeur(v,x+l*.62,1.25,z+.8,.8);}
    if(v.monde){personne(v,'cliente',x+l*.3,z+.2);personne(v,'client',x+l*.5,z+.2);}else for(const u of [.3,.5])objet(v,'tabouret',x+l*u-.22,z+.2,.44,{atlas:'tente'});
    objet(v,'tabouret',x+l*.72-.22,z+.2,.44,{atlas:'tente'});
    pose(v,'tente','tente',M(x),0,z-.05,l,{t:H});socle(v,M(x),.5,z-.05,.4,.4);socle(v,M(x+l-.5),.5,z-.05,.4,.4);
    for(const u of [.16,.24,.76,.84])eclaire(v,M(x+l*u),2.02,z-.05,.75,'#ffd9a0',.7*v.neon*(.94+.06*sin(v.t*2+u*9)));
    guirlande(v,[o.x,4.4,ZF],[o.x+o.l,4.5,ZF+.3],16,.24);
  }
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
      arbre(v,'ginkgo2',M(o.x+3),0,ZF+5,7.6);arbre(v,'rond0',M(o.x+9.4),0,ZF+4.4,6.4);
      for(const i of [0,1])deFace(v,'murs','brique',M(o.x+i*2.99),0,ZF,3,{t:2.8,part:[.48,.98],nu:true});for(const i of [1,2])deFace(v,'murs','brique',M(o.x+i*5.98),0,ZF,6,{t:2.8});
      const m=mesures.notes;if(m)pose(v,'murs','notes',M(o.x+.35),.62,ZF-.02,5.5,{t:1.62,part:[.06,.94]});
      face(v,M(o.x),2.74,18,.15,ZF-.05,ton(v,[112,102,100]));socle(v,M(o.x),18,ZF,.42,.8);
      plat(v,M(o.x+4.7),1.2,.02,ZF-1.35,ZF-.35,ton(v,[96,72,60]));arbre(v,'rond1',M(o.x+5.3),0,ZF-.85,5.6,{force:1.2});ombrage(v,M(o.x+5),1.6,2.6);
      objet(v,'armoire',o.x+.35,ZF-.5,1,{atlas:'trottoir'});
    }
    o=lieu.fin;
    if(visible(v,o.x-9,o.l+9,ZF,7)){
      arbre(v,'ginkgo0',M(o.x-3),0,ZF+4.4,8);arbre(v,'rond1',M(o.x+6.4),0,ZF+4.8,6);
      const m=mesures.portail,L=m?m[0]:9.1;
      for(const d of [2,1])deFace(v,'murs','portail',M(o.x-d*L*.28+.03),0,ZF,L*.28,{t:3.1,part:[.72,1]});deFace(v,'murs','portail',M(o.x),0,ZF,L,{t:3.1});
      socle(v,M(o.x-18),27,ZF,.42,.8);ecran(v,o.x+4.2);
      plat(v,M(o.x+.75),1.1,.02,ZF-1.35,ZF-.35,ton(v,[96,72,60]));arbre(v,'rond0',M(o.x+1.3),0,ZF-.85,5.2,{force:1.15});ombrage(v,M(o.x+1.6),1.6,2.4);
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

  // --- La rue des clubs, derrière --------------------------------------------------------------------------------------------------------
  // On est en pleine ville : une rangée d'immeubles serrés couverts d'enseignes, puis des tours. Il ne reste qu'un peu de ciel entre les toits.
  // z : la distance. pas : l'espace entre deux immeubles. Le rez-de-chaussée est toujours caché par les boutiques : il n'est pas dessiné.
  // Derrière la ruelle, la rangée s'ouvre : on voit plus loin les immeubles bleus de l'image de Nadia. Leurs hauteurs sont dans BLEUS.
  const TROU=[-12.5,10.5],BLEUS={h1:23,h2:20.5,h3:25.5,h4:21.8};
  const RANGS=[
    {atlas:'tours',z:52,bas:0,X:98,ordre:['t2','t5','t4','t7','t1','t6','t3','t8','t9'],pas:[.5,1.2,.3,.8]},
    {atlas:'immeubles',z:ZF+14.6,bas:3,X:80,ordre:['a2','c1','b3','a4','c2','b1','a1','c4','b4','a3','b2','c3'],pas:[.3,.75,.2,.5,.9]}
  ];
  for(const r of RANGS){
    r.liste=[];let X=-r.X,i=0;
    while(X<r.X){const id=r.ordre[i%r.ordre.length],[l,h]=mesures[id]||[6,12];r.liste.push({id,X,l,h:r.bas+h});X+=l+r.pas[i%r.pas.length];i++;}
  }
  RANGS[1].liste=RANGS[1].liste.filter(o=>o.X+o.l/2<TROU[0]||o.X+o.l/2>TROU[1]);
  {const r={atlas:'colline',z:46,bas:4,X:52,liste:[]};let X=-r.X,i=0;while(X<r.X+6){const id=['h2','h1','h4','h3'][i++%4],[l,t]=mesures[id]||[11.6,16];r.liste.push({id,X,l,h:BLEUS[id],bas:BLEUS[id]-t});X+=l+.7;}RANGS.splice(1,0,r);}
  function ville(v){
    for(const r of RANGS){
      if(r.atlas!=='colline')face(v,-r.X,0,2*r.X,r.bas+.2,r.z+.3,ton(v,[62,58,70]));
      for(const o of r.liste)pose(v,r.atlas,o.id,o.X,o.bas??r.bas,r.z,o.l);
      brume(v,r.atlas==='immeubles'?400:300,760,r.atlas==='immeubles'?.22:r.atlas==='tours'?.34:.16);
      if(r.atlas==='immeubles')neonsVille(v,r);
    }
  }
  // Les enseignes teintent l'air au-dessus des toits. Celle du club respire lentement, comme la musique ; rien ne clignote.
  // [part de la largeur, hauteur, couleur, rayon, 1 si elle respire], mesurés sur les dessins.
  const HALOS={a1:[[.842,12.2,'#ff3f8e',2.6]],a2:[[.54,14,'#a85cff',3.2,1]],a3:[[.51,15.3,'#58c98a',1.8],[.51,12.5,'#ffd890',1.8],[.51,9.4,'#ff4f8c',1.9]],a4:[[.15,11,'#ffb040',2.4]],
    b1:[[.53,11.1,'#ff4a38',2.8,1]],b2:[[.5,12.8,'#ffce7a',2.2]],b3:[[.377,12.3,'#7a5cff',2.4,1],[.823,12.4,'#3fc8ff',2.2]],b4:[[.19,11.6,'#ff7a30',2.2]],
    c1:[[.54,13.2,'#4f8cff',2.4]],c2:[[.73,13.6,'#ff3a34',2.4]],c3:[[.51,13.2,'#cfe89a',2]],c4:[[.5,15.3,'#ff4f9a',2.4],[.5,16.4,'#ffcf8f',1.6]]};
  function neonsVille(v,r){
    if(v.neon<.02)return;
    for(const o of r.liste)for(const [u,h,encre,rayon,bat] of HALOS[o.id]||[])eclaire(v,o.X+o.l*u,h,r.z,rayon,encre,v.neon*(.34+.2*v.lueur)*(bat?.72+.28*sin(v.t*2.1):1));
    if(v.lueur>.02){const {c}=v,g=c.createLinearGradient(0,120,0,640);g.addColorStop(0,'rgba(120,64,190,0)');g.addColorStop(.6,'rgba(168,70,176,.13)');g.addColorStop(1,'rgba(232,104,150,.2)');c.save();c.globalCompositeOperation='screen';c.globalAlpha*=v.lueur;c.fillStyle=g;c.fillRect(v.gauche,120,v.droite-v.gauche,520);c.restore();}
  }

  // --- Devant les façades ----------------------------------------------------------------------------------------------------------------------
  const LAMPES=[[125.5,3.5],[108.9,3.5],[94.42,3.5],[78.05,3.5],[59.5,3.5],[47.6,3.5],[31,3.5],[21.6,3.5],[8.7,3.5]];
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
  // Chacun a son dessin (assets/industrielle/gens.webp). Ils restent à leur place et respirent ; le jeu ajoute la lumière.
  // sens : -1 retourne le dessin. quand : à quelle heure cette personne est là.
  const sec=l=>l.wet<.25,vivant=l=>!(l.night>.5&&l.sunPath<.2),ouvert=l=>sec(l)&&vivant(l),jour=l=>l.night<.6&&sec(l),soir=l=>l.night+l.gold>.45&&vivant(l);
  const DEBOUT=[
    {id:'guitariste',x:52.35,z:2.75,quand:ouvert},{id:'rockeur',x:112.75,z:2.8,quand:ouvert},{id:'photographe',x:103.4,z:2.9,quand:jour},{id:'collectionneuse',x:67.9,z:2.8,sens:-1,quand:jour},
    {id:'disquaire',x:90.7,z:2.85,quand:ouvert},{id:'voyageur',x:73.5,z:2.85,quand:ouvert},{id:'musicienne',x:58.85,z:2.75,sens:-1,quand:l=>soir(l)&&sec(l)},
    // Le couple de l'image de Nadia s'est arrêté devant la salle ouverte.
    {id:'curieux1',x:31.85,z:3,atlas:'convives',quand:l=>soir(l)&&sec(l)},{id:'curieux2',x:32.5,z:3.12,atlas:'convives',quand:l=>soir(l)&&sec(l)},
    ...[0,1,2,3,4,5].map(i=>({id:'file'+(i+1),x:lieu.club.x+6.75-i*1.02,z:2.95,quand:l=>soir(l)&&sec(l)})),
    {id:'portier',x:lieu.club.x+7.65,z:3.15,quand:soir},{id:'portiere',x:lieu.club.x+11.7,z:3.15,quand:soir}
  ];
  // Une personne posée à x, à la distance z. Elle respire, déplace son poids et tourne à peine la tête : personne n'est figé.
  function personne(v,id,x,z,{h=0,sens=1,assis=/^(cliente|client|grillade.|musicienne)$/.test(id),sol=null,atlas='gens',large=.36,etire=1,sombre=true}={}){
    const box=planches[atlas]?.[id],img=images[atlas];if(!box||!img?.naturalWidth)return;
    const [sx,sy,w,q,axe]=box,X=vu(M(x),z,v.eye),e=k(z)*METRE,H=mesures[id][1]*e*etire;if(loin(v,X-H*.6,X+H*.6))return;
    const g=hasard(x,7)*20,t=v.t,forme=KoreaStreetLife.souple(v.c,img,[sx,sy,w,q,axe],H,{souffle:sin(t*1.7+g),tete:.005*sin(t*.63+g)+.003*sin(t*1.9+g*2),...(assis?{}:{hanche:.006*sin(t*.41+g),epaule:.004*sin(t*.41+g+.8)})});
    const {hauteur,...reste}=forme,y=sol??pied(h,z);
    if(!h&&!assis)ombre(v,M(x),z,.3,.3);else if(!h)ombre(v,M(x),z,large,.26);
    KoreaStreetLife.figure(v.c,'service',0,X,y,hauteur,sens,0,0,{alpha:sombre?.26*v.l.night+.07*v.l.over:0,color:'#2a305c',...reste},false);
  }
  function presents(v){
    for(const o of [...DEBOUT].sort((a,b)=>b.z-a.z))if(visible(v,o.x-.6,1.2,o.z)&&KoreaStreetLife.present('ind-'+o.id,o.quand(v.l)))personne(v,o.id,o.x,o.z,{sens:o.sens||1,atlas:o.atlas||'gens'});
  }
  // Les passants suivent quatre lignes libres : rien ni personne n'y est posé.
  const promeneur=(id,qui,dir,z,vitesse,de,taille,quand)=>({id:'ind-p'+id,n:id,qui,dir,z,v:vitesse,de,pause:9,taille,quand,long:LONG+9});
  const GENS=[promeneur(1,'coal',1,1.45,1.16,.04,1.77,()=>true),promeneur(2,'lilac',-1,.85,1.1,.16,1.66,ouvert),promeneur(3,'coat',-1,1.5,1.2,.3,1.7,()=>true),promeneur(4,'denim',1,.8,1.22,.27,1.75,ouvert),
    promeneur(5,'rose',1,1.4,1.08,.5,1.65,vivant),promeneur(6,'olive',-1,1.35,1.18,.58,1.72,()=>true),promeneur(7,'tan',1,.9,1.24,.72,1.76,vivant),promeneur(8,'sage',-1,.8,1.12,.84,1.68,ouvert),
    promeneur(9,'lilac',1,1.5,1.14,.9,1.66,soir),promeneur(10,'coal',-1,-.8,1.2,.41,1.77,vivant),promeneur(11,'denim',1,-.75,1.17,.64,1.75,ouvert),promeneur(12,'rose',-1,1.45,1.12,.7,1.65,soir),
    // Le soir, on vient de tout Hongdae pour les clubs.
    promeneur(13,'olive',1,.85,1.13,.11,1.73,soir),promeneur(14,'sage',-1,1.4,1.1,.2,1.67,soir),promeneur(15,'tan',-1,-.78,1.21,.86,1.76,soir),promeneur(16,'coat',1,1.45,1.15,.56,1.7,soir)];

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
    KoreaParc.ciel(ctx,camera,view,l,ground+HORIZON-LIGNE);circule(l,playerX);
    if(!pret())return;
    // monde : des clients sont assis. fermee : le milieu de la nuit, quand les grillades ont fini de servir.
    v.monde=KoreaStreetLife.present('ind-clients',vivant(l));v.fermee=!vivant(l);
    // baies : les vitres du PIG & SOJU sont tirées quand il pleut et quand il a fermé.
    v.baies=KoreaStreetLife.present('ind-baies',l.wet>.3||!vivant(l))||v.fermee;
    ctx.save();ctx.translate(0,ground-LIGNE);
    // Au loin, Séoul ; puis les tours, puis les immeubles de la rue des clubs.
    seoul(v,500);brume(v,430,690,.3);ville(v);
    // Un seul sol, du fond des ruelles jusqu'à nous.
    sol(v,'sol',HAUT_SOL,4.8);mouille(v,HAUT_SOL,FLAQUES);
    // Les ruelles et les cours, d'abord ; puis les côtés des bâtiments, puis leurs façades.
    v.cours=[];arbre(v,'rond1',M(lieu.pig.x+6.7),0,ZF+8,8);
    const cotes=suite=>LIEUX.forEach((o,i)=>{if(o.H&&visible(v,o.x,o.l,ZF,9)){cote(v,o,o.x,LIEUX[i+1],suite);cote(v,o,o.x+o.l,LIEUX[i-1],suite);}});
    cotes(true);placeLapin(v);courette(v);ruelle(v);passages(v);bouts(v);
    cotes(false);for(const [,peint] of v.cours.sort((a,b)=>b[0]-a[0]))peint();
    tente(v);
    for(const o of LIEUX)if(o.H)batiment(v,o);
    // Les arbres des ruelles et de la place du lapin dépassent un peu devant les murs voisins : ils sont posés plus haut, à leur vraie place.
    devantLumiere(v);reflets(v);
    KoreaTrottinette.peintSol(ctx,'industrielle',camera,view,l);
    devantures(v);KoreaTrottinette.peintBorne(ctx,'industrielle',camera,view,l);
    lumieres(v,ENSEIGNES.map(([x,...reste])=>[M(x),...reste]),v.neon);lumieres(v,LAMPES.map(([x])=>[M(x),'#ffcf9b',.07,250]));
    presents(v);
    soleil(v,[[123],[105],[80],[49],[27],[4]].map(([x])=>M(x)));
    ctx.restore();
    panneau(ctx,'industrielle',ground-6,l,montre?.to==='street');
    derriere(v,ground,GENS);
    ctx.save();ctx.translate(0,ground-LIGNE);for(const x of ENTREES)plot(v,x,BORNES[1]);ctx.restore();
    HongdaeWeather.drops(ctx,camera,view,l,0);
  }
  const industrielle={title:'Rue industrielle',indice:'Hongdae · au bout à droite',local:'공업 거리',nom:'Rue industrielle',width:LARGE,parc:true,ateliers:true,vue:'industrielle',musique:'stroll',road:route,heightAboveWalk:LIGNE,places:[],src:DOSSIER+'facades-1.webp',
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
  window.KoreaIndustrielle={LIEUX,lieu,LONG,LARGE,ZF,METRE,HORIZON,PIECES,LAMPES,POTEAUX,OBJETS,PORTES,RANGS,HALOS,mesures,ENTREES,BORNES,PIETONS,TROU,SALLE,TABLES,MURS,rive,DEBOUT,GENS,ENSEIGNES,ROULEURS,TOURNEE,BOUT,FILES,place,pousse,ESCALIER,FLECHES,NOMS_FLECHES,routes,monde,vu,k,pied,pret,resources,enseigne,route,set hana(z){moteur.hana=z;}};
})();
