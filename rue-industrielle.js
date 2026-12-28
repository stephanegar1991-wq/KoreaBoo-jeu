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
    {id:'bam',l:7.6,H:6.7,cote:'brique',atlas:'facades-3'},{id:'escalier',l:3.4,r:10},{id:'godong',l:7.2,H:5.95,cote:'carreaux',atlas:'facades-3'},{id:'hostel',l:5.8,H:6.85,cote:'beton',atlas:'facades-4'},{id:'fente',l:1.2,r:6},
    {id:'uri',l:6.4,H:3.5,cote:'beton',atlas:'facades-4'},{id:'jardin',l:4,r:3},{id:'seven',l:7,H:5.2,cote:'carreaux',atlas:'facades-5'},{id:'livraison',l:1.6,r:6},
    {id:'pig',l:7.6,H:6.7,cote:'brique',atlas:'facades-5'},{id:'tente',l:7.2,r:3.4},{id:'club',l:15.4,H:6.4,cote:'brique',atlas:'facades-6'},{id:'fin',l:9}];
  const LONG=LIEUX.reduce((s,o)=>s+o.l,0),DEMI=LONG/2;
  {let x=LONG;for(const o of LIEUX){x-=o.l;o.x=x;}}
  const lieu=Object.fromEntries(LIEUX.map(o=>[o.id,o]));

  // --- Les dessins ------------------------------------------------------------------------------------------------------------------
  const DOSSIER='assets/industrielle/',FACADES=['facades-1','facades-2','facades-3','facades-4','facades-5','facades-6'];
  const DOUBLES=[...FACADES,'murs','tente','immeubles','tours'],SIMPLES=['salles','meubles','mobilier','trottoir','lapin','gens','roule'];
  const NOMS=[...DOUBLES,...DOUBLES.map(n=>n+'-soir'),...SIMPLES,'sol','sol-soir'];
  const moteur=KoreaMetres({large:round(LONG*1080*.186/1.65),dossier:DOSSIER,planches,noms:NOMS,
    encres:{salles:'#ffffff',mobilier:'#565f8c',trottoir:'#565f8c',roule:'#9a9cc4',meubles:'#a8928c',lapin:'#7a7496'},sous:{sol:[118,106,116]},abri:.24,neons:.55,mur:ZF,
    lampe:{haut:4.2,mat:.5,tete:0,tetes:[-.42,.42],ampoule:3.46,verre:[.5,.168,.5,.045]},
    place:(o,x,X,y)=>KoreaTrottinette.ecarte('industrielle',x,y)});
  const {HORIZON,LIGNE,METRE,LARGE,MILIEU,calme,borne,ease,hasard,k,pied,vu,images,image,feuillage,pret,ton,regard,loin,pose,flanc,trace,plat,face,barre,ombre,socle,ombrage,arbre,
    eclaire,nappe,lampadaire,seoul,brume,sol,mouille,passant,derriere,lumieres,soleil,premierPlan}=moteur;
  // Le moteur compte depuis le milieu du lieu, le plan depuis le bout gauche.
  const M=x=>x-DEMI,monde=x=>MILIEU+M(x)*METRE;
  const resources=()=>[...NOMS.map(image),feuillage(),KoreaPanneaux.image(),window.ResidentialRoad.velo(),...KoreaParc.resources()];
  const melange=(v,jour,soir,f=1)=>{const n=v.h.ombre;return 'rgb('+jour.map((c,i)=>round(borne((c+(soir[i]-c)*n)*f,0,255))).join()+')';};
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
    bam:[{salle:'concert',de:3.4,a:7.2,bas:0,haut:2.8,p:3.2,sol:NOIR,mur:[[48,52,92],[78,48,122]]},{salle:'scene-bam',de:1.5,a:7.3,bas:3.2,haut:6,p:3.4,sol:NOIR,mur:[[62,48,84],[104,52,140]]}],
    godong:[{salle:'antiquites',de:.4,a:6.8,bas:0,haut:2.75,p:3.4,sol:BOIS,mur:[[212,196,178],[220,172,120]],quoi:[['commode',1,0,1.3,1.26],['lampe',2.5,0,1.1,.53],['commode',4.9,0,1.5,1.26]]}],
    hostel:[{salle:'accueil',de:1.4,a:3.9,bas:.27,haut:2.6,p:3.4,sol:BOIS,mur:[[216,198,178],[228,178,124]]}],
    uri:[{salle:'voyance',de:2.6,a:6.1,bas:0,haut:2.5,p:3,sol:BOIS,mur:[[120,80,58],[156,86,52]],quoi:[['lampe',3,0,1.2,.53]]}],
    seven:[{salle:'superette',de:.2,a:6.8,bas:0,haut:2.75,p:4,sol:[[206,208,212],[222,228,234]],mur:[[222,226,230],[236,242,246]],quoi:[['presentoir',.9,0,1.5,1.73],['presentoir',4.7,0,1.7,1.73]]}],
    pig:[{salle:'grillades',de:.2,a:7.4,bas:0,haut:2.8,p:3.6,sol:PIERRE,mur:[[176,108,78],[200,104,62]],sansVitre:true,quoi:[['hotte',1.55,1.25,1.3,.73],['grillade',.75,0,1.2,2.2],['hotte',3.65,1.25,1.6,.73]],clients:true},
      {salle:'terrasse',de:.3,a:7.3,bas:3.45,haut:6.2,p:2.6,sol:BOIS,mur:[[162,104,76],[190,112,66]],sansVitre:true,terrasse:true}],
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
      const g=c.createLinearGradient(0,pied(q.bas,fond),0,pied(q.bas,ZF));g.addColorStop(0,'rgba(255,238,214,.3)');g.addColorStop(1,'rgba(20,18,40,.34)');trace(v,[[A,q.bas,ZF],[B,q.bas,ZF],[B,q.bas,fond],[A,q.bas,fond]],g);
    }
    for(const X of [A,B])if((X===A)===(vu(X,ZF,v.eye)<vu(X,fond,v.eye)))cloison(v,X,q,fond,X===A?mur:melange(v,teinte,teinte,.7),teinte);
    // Un peu d'ombre là où les murs se rejoignent.
    face(v,A,q.bas,l,.05,fond,'#14121f',.32);
    // Quand des clients sont assis, ils ont leur propre tabouret : la table est seule.
    const servi=q.clients&&v.monde&&!v.fermee,meubles=(q.quoi||[]).map(m=>servi&&m[0]==='grillade'?['grill',m[1]+(m[4]-1.13)/2,m[2],m[3],1.13]:m);
    for(const [id,x,h,z,large] of meubles.sort((m,n)=>n[3]-m[3])){if(!h)ombre(v,M(o.x+x+large/2),ZF+z,large*.52,.34);pose(v,'meubles',id,M(o.x+x),h,ZF+z,large);}
    if(q.clients)gensDedans(v,o);
    // De jour, une boutique est plus sombre que la rue ; le soir, elle éclaire.
    const x0=vu(A,ZF,v.eye),y0=pied(q.haut,ZF),w=l*k(ZF)*METRE,H=t*k(ZF)*METRE,jour=1-v.h.ombre;
    c.globalAlpha=(q.sansVitre===true?.04:.08)*jour+.03*v.l.over;c.fillStyle='#161c38';c.fillRect(x0,y0,w,H);c.globalAlpha=1;
    if(q.sansVitre!==true)vitre(v,x0,y0,w,q.sansVitre==='bas'?H*.6:H,jour);
    c.restore();
  }
  // Un mur de côté : une plinthe, un soubassement plus sombre, une baguette et deux cadres. Tout fuit vers le fond, et la lampe du milieu l'éclaire.
  function cloison(v,X,q,fond,encre,[r,g,b]){
    const {c}=v,t=q.haut-q.bas,pan=(z0,z1,h0,h1,quoi,alpha)=>trace(v,[[X,h0,z0],[X,h1,z0],[X,h1,z1],[X,h0,z1]],quoi,alpha),fonce=(f,a=1)=>`rgba(${round(r*f)},${round(g*f)},${round(b*f)},${a})`;
    pan(ZF,fond,q.bas,q.haut,encre);pan(ZF,fond,q.bas,q.bas+.95,fonce(.5),.55);pan(ZF,fond,q.bas+.95,q.bas+1.01,fonce(1.05));pan(ZF,fond,q.bas,q.bas+.12,fonce(.3));pan(ZF,fond,q.haut-.1,q.haut,fonce(.42));
    for(const [u,w,h,encre] of [[.2,.24,.62,'#c9a56a'],[.58,.2,.5,'#8d4a44']]){const p=fond-ZF,z=ZF+p*u,y=q.bas+1.3;if(h+1.3>t-.15)continue;pan(z,z+p*w,y,y+h,fonce(.26));pan(z+.05,z+p*w-.05,y+.05,y+h-.05,encre,.62);pan(z+p*w*.3,z+p*w*.7,y+h*.25,y+h*.7,fonce(.36),.7);}
    // Plus sombre près de la vitre, plus claire au milieu de la pièce.
    const a=vu(X,ZF,v.eye),d=vu(X,fond,v.eye),o=c.createLinearGradient(a,0,d,0);o.addColorStop(0,'rgba(20,16,30,.5)');o.addColorStop(.5,'rgba(255,196,128,.13)');o.addColorStop(1,'rgba(20,16,30,.34)');pan(ZF,fond,q.bas,q.haut,o);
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
  // Le côté d'un bâtiment ne se voit que d'un bord, au-dessus du voisin ou dans une ruelle. Sous 4,6 m, le mur du dessin ; au-dessus, le même sans son socle.
  function cote(v,o,X,voisin){
    const H=o.H,de=voisin?.H||0,p=voisin?.r??7;if(H-de<.15)return;
    const u=min(1,p/6.3),T=4.67,sens=X===o.x?[0,u]:[u,0];
    if(de<T)flanc(v,'murs',o.cote,M(X),de,ZF,ZF+p,min(H,T)-de,sens,.2,[1-min(1,(min(H,T)-0)/T),1-de/T]);
    if(H>T)flanc(v,'murs',o.cote,M(X),max(de,T),ZF,ZF+p,H-max(de,T),sens,.2,[.04,.04+(H-max(de,T))/T*.86]);
  }
  function batiment(v,o){
    if(!visible(v,o.x,o.l,ZF,.6))return;
    for(const q of PIECES[o.id]||[])piece(v,o,q);
    if(o.id==='ink')tigre(v,o);
    if(o.id==='pig')terrasse(v,o);
    const m=mesures[o.id];if(m)pose(v,o.atlas,o.id,M(o.x)+m[0],m[1],ZF,m[2],{t:m[3]});
    socle(v,M(o.x),o.l,ZF,.42,.8);
  }
  // Le grand tigre de néon, dans la vitrine d'INK TIGER.
  function tigre(v,o){
    const box=planches.lapin?.eteint;if(!box)return;
    const t=1.92,l=t*box[2]/box[3],X=M(o.x+2.3)-l/2;
    pose(v,'lapin','eteint',X,.27,ZF+.12,l,{t});
    if(v.neon>.02){
      const f=calme.matches?1:.94+.06*sin(v.t*7.3)*sin(v.t*2.1);
      v.c.save();v.c.globalAlpha*=min(1,v.neon*1.5)*f;const b=planches.lapin.allume,e=k(ZF+.12)*METRE;v.c.drawImage(images.lapin,...b,vu(X,ZF+.12,v.eye),pied(.27,ZF+.12)-t*e,l*e,t*e);v.c.restore();
      eclaire(v,M(o.x+2.3),1.25,ZF,1.7,'#ff3b34',.55*v.neon*f);
    }
  }

  // --- Entre les bâtiments ------------------------------------------------------------------------------------------------------------------
  const PAVE=[134,120,118];
  const mur=(v,o,id,h,t,{part,x=o.x,l=o.l,r=o.r}={})=>pose(v,'murs',id,M(x),h,ZF+r,l,{t,part});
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
    const o=lieu.lapin;if(!visible(v,o.x,o.l,ZF,1))return;
    arbre(v,'rond0',M(o.x+1.5),0,ZF+8,7.6);arbre(v,'rond1',M(o.x+5.4),0,ZF+8.6,8.2,{miroir:true});arbre(v,'ginkgo1',M(o.x+8.6),0,ZF+9,8.4);
    face(v,M(o.x),0,o.l,4.72,ZF+o.r,ton(v,[104,92,88]));face(v,M(o.x),1.24,o.l,.09,ZF+o.r-.03,ton(v,[140,126,120]));pose(v,'murs','fille',M(o.x),1.3,ZF+o.r,o.l,{t:3.26});face(v,M(o.x),4.56,o.l,.16,ZF+o.r-.02,ton(v,[84,76,76]));
    socle(v,M(o.x),o.l,ZF+o.r,.5,.8);
    for(const x of [1.6,3.8,6])eclaire(v,M(o.x+x),2.9,ZF+o.r,2.1,'#ffd0a4',.3*v.neon);
    // L'arbre de la place a son carré de terre et sa bordure.
    for(const [x,id,t,m] of [[.5,'rond1',4,false]]){const z=ZF+3.4;plat(v,M(o.x+x-.55),1.1,.02,z-.5,z+.5,ton(v,[96,72,60]));arbre(v,id,M(o.x+x),0,z,t,{miroir:m,force:1.15});}
    ombrage(v,M(o.x+.9),ZF+1.6,2.2);
    const box=mesures.lapin;if(box){const z=ZF+2.3,l=1.5;ombre(v,M(o.x+3.8),z-.18,l*.56,.42);pose(v,'lapin','lapin',M(o.x+3.8)-l/2,0,z,l);
      eclaire(v,M(o.x+3.8),1.2,z,1.2,'#ffcf86',.3*v.neon);nappe(v,M(o.x+3.8),z-.6,2.4,'#ffd79a',.4*v.neon);
      if(v.l.strength>.2&&!calme.matches)eclaire(v,M(o.x+3.64),1.62,z,.34,'#fff3cf',.4*v.l.strength*(.5+.5*sin(v.t*.9)));}
    for(const x of [.5,5.55])objet(v,'banc',o.x+x,ZF+1.05,1.5);
    guirlande(v,[o.x,4.7,ZF+.2],[o.x+o.l,4.9,ZF+3.4],15,.26);guirlande(v,[o.x,4.9,ZF+3.6],[o.x+o.l,4.6,ZF+.2],15,.26);
  }
  function courette(v){
    const o=lieu.cour;if(!visible(v,o.x,o.l,ZF,1))return;
    arbre(v,'rond1',M(o.x+1.1),0,ZF+4.4,6);mur(v,o,'carreaux',0,2.6,{part:[.02,.5]});socle(v,M(o.x),o.l,ZF+o.r,.5,.7);
    objet(v,'casiers',o.x+.2,ZF+1.7,.52,{atlas:'trottoir'});objet(v,'palette',o.x+.85,ZF+2.6,1.2,{atlas:'trottoir'});
  }
  // Une vraie rue en escalier entre deux ateliers : seize marches de vingt centimètres, puis une cour plus haute.
  const ESCALIER={z:1.6,n:16,h:.2,g:.44};
  function ruelle(v){
    const o=lieu.escalier,e=ESCALIER;if(!visible(v,o.x,o.l,ZF,1))return;
    const X=M(o.x),fin=ZF+e.z+e.n*e.g,H=e.n*e.h;
    arbre(v,'rond1',M(o.x+.6),H,fin+4.6,5.4);arbre(v,'rond0',M(o.x+3.4),H,fin+4.9,5.2,{miroir:true});
    pose(v,'murs','carreaux',X-.6,H,fin+2.2,4.6,{t:3.1});if(v.lueur>.02)eclaire(v,M(o.x+1.7),H+2.4,fin+2,1.6,'#ffd39c',.55*v.lueur);
    for(let i=e.n-1;i>=0;i--){
      const z=ZF+e.z+i*e.g,h=i*e.h,f=1-.012*i;
      if(h+e.h<2.04)plat(v,X,o.l,h+e.h,z,z+e.g+.02,ton(v,PAVE,1.06*f));
      face(v,X,h,o.l,e.h+.01,z,ton(v,PAVE,.8*f));face(v,X,h+e.h-.035,o.l,.045,z-.01,ton(v,PAVE,1.16*f));face(v,X,h,o.l,.03,z-.01,'#23202f',.34);
    }
    // La rampe d'acier suit la pente.
    const c2=o.x+.42,rampe=[];for(let i=0;i<=e.n;i+=4){const z=ZF+e.z+i*e.g,h=i*e.h;rampe.push([M(c2),h+.92,z]);barre(v,[[M(c2),h,z],[M(c2),h+.92,z]],ton(v,[62,64,74]),.045);}barre(v,rampe,ton(v,[84,86,98]),.055);
    // Les fils électriques passent d'un mur à l'autre.
    for(const [h,z,q] of [[5.5,ZF+1.4,.5],[5.1,ZF+3,.42],[4.6,ZF+5,.36]]){const l=[];for(let i=0;i<=10;i++){const u=i/10;l.push([X+o.l*u,h-q*4*u*(1-u),z]);}barre(v,l,ton(v,[44,42,54]),.022);}
    if(v.lueur>.02){eclaire(v,M(o.x+.2),3.2,ZF+3,1.7,'#ffc98f',.5*v.lueur);nappe(v,M(o.x+1.6),ZF+1,1.9,'#ffc98f',.5*v.lueur);}
  }
  function passages(v){
    let o=lieu.fente;if(visible(v,o.x,o.l,ZF,1)){mur(v,o,'brique',0,4.6,{part:[.3,.5]});if(v.lueur>.02)eclaire(v,M(o.x+.6),2.6,ZF+5.6,1.5,'#ffb877',.55*v.lueur);objet(v,'poubelles',o.x-.08,ZF+4.4,1.36);}
    o=lieu.livraison;if(visible(v,o.x,o.l,ZF,1)){mur(v,o,'brique',0,4.67,{part:[.1,.36]});if(v.lueur>.02)eclaire(v,M(o.x+.8),2.7,ZF+5.6,1.6,'#d8ecff',.5*v.lueur);objet(v,'cartons',o.x+.3,ZF+1.4,1.07);}
    o=lieu.jardin;if(visible(v,o.x,o.l,ZF,1.5)){
      arbre(v,'rond0',M(o.x+3.6),0,ZF+7,5.6);mur(v,o,'beton',0,3,{part:[.3,.94]});face(v,M(o.x),2.94,o.l,.12,ZF+o.r-.02,ton(v,[112,102,100]));socle(v,M(o.x),o.l,ZF+o.r,.45,.7);
      plat(v,M(o.x+1.45),1.1,.02,ZF+1.75,ZF+2.6,ton(v,[96,72,60]));arbre(v,'rond1',M(o.x+2),0,ZF+2.2,5.7,{force:1.2});ombrage(v,M(o.x+2),ZF+.7,2.3);
      objet(v,'poubelle',o.x+.25,ZF+1.6,.64,{atlas:'trottoir'});objet(v,'banc',o.x+1.25,ZF+.75,1.5);
    }
  }
  // La tente orange : le fond, la cuisinière derrière son comptoir, les clients de dos, puis la toile devant.
  function tente(v,ground){
    const o=lieu.tente;if(!visible(v,o.x,o.l,ZF,1))return;
    const b=mesures.tente,x=o.x+.75,l=b?b[0]*1.02:5.7,z=ZF-.15,H=b?b[1]*1.02:3;
    arbre(v,'ginkgo0',M(o.x+.4),0,ZF+7.5,7.4);mur(v,o,'brique',0,2.8,{part:[.02,.98]});socle(v,M(o.x),o.l,ZF+o.r,.5,.8);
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
    if(calme.matches)return;const {c}=v,e=k(z)*METRE;c.save();
    for(let i=0;i<5;i++){const u=(v.t*.32+i*.2+x)%1,X=M(x)+(.1*sin(v.t*.9+i*2)+.35*v.l.wind)*u;c.globalAlpha=.2*f*sin(PI*u);c.fillStyle=melange(v,[250,248,246],[255,226,196]);c.beginPath();c.ellipse(vu(X,z,v.eye),pied(h+u*.75,z),(.07+.2*u)*e,(.08+.17*u)*e,0,0,7);c.fill();}
    c.restore();
  }
  // Les deux bouts de la rue : un mur d'usine à gauche, un mur peint du côté de Hongdae.
  function bouts(v){
    let o=lieu.entree;
    if(visible(v,o.x,o.l+7)){
      arbre(v,'ginkgo2',M(o.x+3),0,ZF+5,7.6);arbre(v,'rond0',M(o.x+9.4),0,ZF+4.4,6.4);
      for(let i=0;i<3;i++)pose(v,'murs','brique',M(o.x+i*5.98),0,ZF,6,{t:2.8,part:i%2?[1,0]:[0,1],miroir:false});
      const m=mesures.notes;if(m)pose(v,'murs','notes',M(o.x+.35),.62,ZF-.02,5.5,{t:1.62,part:[.06,.94]});
      face(v,M(o.x),2.74,18,.15,ZF-.05,ton(v,[112,102,100]));socle(v,M(o.x),18,ZF,.42,.8);
      plat(v,M(o.x+4.7),1.2,.02,ZF-1.35,ZF-.35,ton(v,[96,72,60]));arbre(v,'rond1',M(o.x+5.3),0,ZF-.85,5.6,{force:1.2});ombrage(v,M(o.x+5),1.6,2.6);
      objet(v,'armoire',o.x+.35,ZF-.5,1,{atlas:'trottoir'});
    }
    o=lieu.fin;
    if(visible(v,o.x-9,o.l+9)){
      arbre(v,'ginkgo0',M(o.x-3),0,ZF+4.4,8);arbre(v,'rond1',M(o.x+6.4),0,ZF+4.8,6);
      const m=mesures.portail,L=m?m[0]:9.1;
      for(const d of [-2,-1,0])pose(v,'murs','portail',M(o.x+d*(L-.04)),0,ZF,L,{t:3.1,part:d?[.72,1]:[0,1]});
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
  const RANGS=[
    {atlas:'tours',z:52,bas:0,X:98,ordre:['t2','t5','t4','t7','t1','t6','t3','t8','t9'],pas:[.5,1.2,.3,.8]},
    {atlas:'immeubles',z:ZF+14.6,bas:3,X:80,ordre:['a2','c1','b3','a4','c2','b1','a1','c4','b4','a3','b2','c3'],pas:[.3,.75,.2,.5,.9]}
  ];
  for(const r of RANGS){
    r.liste=[];let X=-r.X,i=0;
    while(X<r.X){const id=r.ordre[i%r.ordre.length],[l,h]=mesures[id]||[6,12];r.liste.push({id,X,l,h:r.bas+h});X+=l+r.pas[i%r.pas.length];i++;}
  }
  function ville(v){
    for(const r of RANGS){
      face(v,-r.X,0,2*r.X,r.bas+.2,r.z+.3,ton(v,[62,58,70]));
      for(const o of r.liste)pose(v,r.atlas,o.id,o.X,r.bas,r.z,o.l);
      brume(v,r.atlas==='tours'?300:400,760,r.atlas==='tours'?.34:.22);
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
  const LAMPES=[[123.7,3.5],[107.1,3.5],[92.62,3.5],[72.7,3.5],[58.8,3.5],[47.6,3.5],[31.5,3.5],[21.6,3.5],[8.7,3.5]];
  const POTEAUX=[[119.35,3.85],[99.75,3.85],[84.6,3.85],[65.52,3.85],[51.6,3.85],[39.3,3.85],[24.2,3.85]];
  // [objet, x, z, largeur] : tout ce qui est posé sur le trottoir reste contre les façades. Devant, on marche.
  const OBJETS=[['livraison',120.05,3,1.78],['compteurs',118.05,3.85,.85],['ardoise1',108.3,3.2,.58],['tonneau',111.3,3.65,.68],['portant',97.6,3.4,1.45],['ardoise2',94.95,3.1,.58],['poubelle',92.05,3.7,.62],
    ['casiers',85.9,3.75,.52],['fut',83.5,3.75,.58],['compteurs',71.52,3.9,.85],['boissons',59.5,3.75,.98],['incendie',57.6,3.3,.34],
    ['poubelle',47.15,3.75,.62],['ardoise3',38.72,3.1,.58],['fut',23.2,3.7,.58],['palette',10.1,3.85,1.2]];
  // Les portes, mesurées sur les dessins, en mètres depuis le bord gauche du bâtiment : rien ni personne ne reste devant.
  const PORTES={ink:[4.1,5.55],akma:[1.8,3.2],back:[3,4.35],ghost:[3.93,5.3],bam:[4.45,6.3],godong:[3.35,4.35],hostel:[1.85,3.2],uri:[.87,2.45],seven:[2.93,4.55],pig:[5.6,7.1],club:[8.35,11.25]};
  // Aux deux bouts, des bornes d'acier empêchent les voitures d'entrer, et un panneau le dit. On passe entre elles à pied, à vélo ou en trottinette.
  const ENTREES=[124.3,1.7],BORNES=[2.6,.42,-1.95,-3,-4.3],PIETONS=[[126.2,3.3],[1,3.3]];
  function plot(v,x,z){const m=mesures.plot;if(!m||!visible(v,x-.2,.4,z))return;ombre(v,M(x),z,.17,.32);pose(v,'roule','plot',M(x)-m[0]/2,0,z,m[0]);}
  const atlasDe=id=>planches.trottoir?.[id]?'trottoir':'mobilier';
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
    {id:'guitariste',x:79.8,z:2.75,quand:ouvert},{id:'rockeur',x:110.95,z:2.8,quand:ouvert},{id:'photographe',x:101.6,z:2.9,quand:jour},{id:'collectionneuse',x:70.4,z:2.8,sens:-1,quand:jour},
    {id:'disquaire',x:88.9,z:2.85,quand:ouvert},{id:'voyageur',x:63.35,z:2.85,quand:ouvert},{id:'musicienne',x:82.8,z:2.75,sens:-1,quand:l=>soir(l)&&sec(l)},
    ...[0,1,2,3,4,5].map(i=>({id:'file'+(i+1),x:lieu.club.x+6.75-i*1.02,z:2.95,quand:l=>soir(l)&&sec(l)})),
    {id:'portier',x:lieu.club.x+7.65,z:3.15,quand:soir},{id:'portiere',x:lieu.club.x+11.7,z:3.15,quand:soir}
  ];
  // Une personne posée à x, à la distance z. Elle respire, déplace son poids et tourne à peine la tête : personne n'est figé.
  function personne(v,id,x,z,{h=0,sens=1,assis=/^(cliente|client|grillade.|musicienne)$/.test(id),sol=null,atlas='gens',large=.36}={}){
    const box=planches[atlas]?.[id],img=images[atlas];if(!box||!img?.naturalWidth)return;
    const [sx,sy,w,q,axe]=box,X=vu(M(x),z,v.eye),e=k(z)*METRE,H=mesures[id][1]*e;if(loin(v,X-H*.6,X+H*.6))return;
    const g=hasard(x,7)*20,t=v.t,forme=KoreaStreetLife.souple(v.c,img,[sx,sy,w,q,axe],H,{souffle:sin(t*1.7+g),tete:.005*sin(t*.63+g)+.003*sin(t*1.9+g*2),...(assis?{}:{hanche:.006*sin(t*.41+g),epaule:.004*sin(t*.41+g+.8)})});
    const {hauteur,...reste}=forme,y=sol??pied(h,z);
    if(!h&&!assis)ombre(v,M(x),z,.3,.3);else if(!h)ombre(v,M(x),z,large,.26);
    KoreaStreetLife.figure(v.c,'service',0,X,y,hauteur,sens,0,0,{alpha:.26*v.l.night+.07*v.l.over,color:'#2a305c',...reste},false);
  }
  const gensDedans=(v,o)=>{if(v.monde&&!v.fermee){personne(v,'grillade1',o.x+.95,ZF+1.25);personne(v,'grillade2',o.x+2.75,ZF+1.25);}};
  function terrasse(v,o){
    if(v.monde){v.c.save();v.c.beginPath();v.c.rect(vu(M(o.x),ZF,v.eye),pied(6.2,ZF),o.l*k(ZF)*METRE,2.75*k(ZF)*METRE);v.c.clip();personne(v,'terrasse1',o.x+2,ZF+.45,{h:3.45});personne(v,'terrasse2',o.x+4.3,ZF+.6,{h:3.45});v.c.restore();}
  }
  function presents(v){
    for(const o of [...DEBOUT].sort((a,b)=>b.z-a.z))if(visible(v,o.x-.6,1.2,o.z)&&KoreaStreetLife.present('ind-'+o.id,o.quand(v.l)))personne(v,o.id,o.x,o.z,{sens:o.sens||1});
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
    [lieu.bam.x+5.4,'#c07dff',.12,340],[lieu.escalier.x+1.7,'#ffc68e',.05,230],[lieu.godong.x+3.6,'#ffc47e',.09,340],[lieu.hostel.x+2.6,'#ffb58c',.08,280],[lieu.uri.x+3.4,'#ffb46a',.09,320],[lieu.seven.x+3.5,'#d8f0ff',.13,380],
    [lieu.pig.x+2.6,'#ff6a4e',.11,350],[lieu.tente.x+3.6,'#ffa957',.12,360],[lieu.club.x+2.2,'#a86bff',.07,300],[lieu.club.x+9.7,'#b67cff',.14,440],[lieu.fin.x+6,'#9a86ff',.06,300]];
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
  const FLAQUES=[[109,1.3,1.1],[103.4,ZF+1.4,.8],[96,.6,1.3],[88,1.8,.9],[79,.4,1.2],[74.2,ZF+.6,.6],[68,1.5,1],[60,.7,1.2],[50,ZF+.4,.8],[43,1.6,1.1],[35,.5,1.3],[28,1.7,1],[18,.8,1.4],[6,1.4,1.1],[105,-2.9,1.6],[86,-3.6,1.9],[71,-4.3,2],[58,-2.6,1.4],[37,-3.9,1.8],[14,-3.1,1.6]].map(([x,z,r])=>[M(x),z,r]);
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
    ctx.save();ctx.translate(0,ground-LIGNE);
    // Au loin, Séoul ; puis les tours, puis les immeubles de la rue des clubs.
    seoul(v,500);brume(v,430,690,.3);ville(v);
    // Un seul sol, du fond des ruelles jusqu'à nous.
    sol(v,'sol',HAUT_SOL,4.8);mouille(v,HAUT_SOL,FLAQUES);
    // Les ruelles et les cours, d'abord ; puis les côtés des bâtiments, puis leurs façades.
    placeLapin(v);courette(v);ruelle(v);passages(v);bouts(v);
    LIEUX.forEach((o,i)=>{if(o.H&&visible(v,o.x,o.l,ZF,9)){cote(v,o,o.x,LIEUX[i+1]);cote(v,o,o.x+o.l,LIEUX[i-1]);}});
    tente(v);
    for(const o of LIEUX)if(o.H)batiment(v,o);
    // Les arbres des ruelles et de la place du lapin dépassent un peu devant les murs voisins : ils sont posés plus haut, à leur vraie place.
    devantLumiere(v);reflets(v);
    KoreaTrottinette.peintSol(ctx,'industrielle',camera,view,l);
    devantures(v);KoreaTrottinette.peintBorne(ctx,'industrielle',camera,view,l);
    lumieres(v,ENSEIGNES.map(([x,...reste])=>[M(x),...reste]),v.neon);lumieres(v,LAMPES.map(([x])=>[M(x),'#ffcf9b',.07,250]));
    presents(v);
    soleil(v,[[121],[103],[74],[49],[27],[4]].map(([x])=>M(x)));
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
  window.KoreaIndustrielle={LIEUX,lieu,LONG,LARGE,ZF,METRE,HORIZON,PIECES,LAMPES,POTEAUX,OBJETS,PORTES,RANGS,HALOS,mesures,ENTREES,BORNES,PIETONS,DEBOUT,GENS,ENSEIGNES,ROULEURS,TOURNEE,BOUT,FILES,place,pousse,ESCALIER,FLECHES,NOMS_FLECHES,routes,monde,vu,k,pied,pret,resources,enseigne,route,set hana(z){moteur.hana=z;}};
})();
