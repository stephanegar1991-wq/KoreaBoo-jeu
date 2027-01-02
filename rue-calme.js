// La rue résidentielle en volume : douze maisons, leurs toits, leurs balcons, leurs pièces, le trottoir et la chaussée.
// Tout est en mètres, avec la règle de parc-calme.js : X part du bout gauche de la rue, h du sol, z du mur des façades. z>0 s'enfonce, z<0 avance sur le trottoir.
// BATIMENTS est le plan : la place des maisons, leurs noms et leurs portes ne changent jamais. HABITS pose ce qui est devant un mur.
// Au rez-de-chaussée, on voit la vraie salle où l'on entre, meuble par meuble (KoreaVitrines, vitrine-volume.js). À l'étage, PIECES décrit les chambres.
// Les murs, leurs objets en relief et les meubles viennent des dessins de Codex (06_Contributions/Decors/Rue-residentielle/Pieces), découpés par Tests/decors-rue-residentielle.cjs.
// Ce quartier est calme : aucune enseigne lumineuse. Le soir, la lumière vient des lampes, des vitrines et de quelques chambres.
window.KoreaRueCalme=(() => {
  'use strict';
  const {min,max,abs,floor,round,sin,hypot,ceil}=Math;
  const parc=KoreaParcCalme,{moteur,relief,ville,outils,planches,mesures,reliefs,M,ART,HAUT,AXE,PLANTES:DU_PARC}=parc;
  const {HORIZON,LIGNE,k,pied,vu,monde,images,image,loin,pose,pan,face,plat,barre,barres,ombre,ombrage,socle,eclaire,nappe,ton,calme,hasard,toile,mouille}=moteur;
  const {auPlan,fige,mur,flanc,pendStore,store,habit}=outils;
  // POINT : un mètre, dans l'unité des anciens décors de cette rue. Les vitres et les habitants comptent avec elle.
  const POINT=M/ART,P=8;
  const DOUBLES=['murs-a','murs-b','murs-c','cotes',...Object.keys(parc.SALLES)],SIMPLES=['auvents','balcons','pentes','rives','pots','poteaux','rue','vitrines-c','salles','complements','lierre','dehors','meubles-ville','massifs','arbres','arbres-bas'];
  const NOMS=[...DOUBLES.flatMap(n=>[n,n+'-soir']),...SIMPLES.filter(n=>planches[n]),'trottoir','chaussee'];
  const pret=()=>NOMS.every(n=>images[n]?.naturalWidth),noms=new Image(),plaques=new Image();
  const resources=()=>{if(!noms.src)noms.src='assets/residential/lettrage.webp';if(!plaques.src)plaques.src='assets/residential/enseignes.webp';return [...NOMS.map(image),noms,plaques];};

  // --- Le plan des maisons -------------------------------------------------------------------------------------
  // X : le bord gauche. l : la largeur. H : le haut du mur. murs : [planche, dessin, u, largeur]. cote : ses deux murs de côté. avance : de combien l'enseigne avance.
  const BATIMENTS=[
    {id:'furniture',murs:[['murs-a','r-ongi',0,5.573]],X:1.461,l:5.555,H:6.12,cote:'c-ongi',avance:.14},
    {id:'apartments',murs:[['murs-a','r-residence',0,5.464],['murs-a','r-tour',5.464,1.354]],X:7.701,l:6.818,H:8.6,cote:'c-residence',avance:.1},
    {id:'realty',murs:[['murs-a','r-daon',0,4.773]],X:15.477,l:4.764,H:6.25,cote:'c-daon',avance:.18},
    {id:'local-market',murs:[['murs-a','r-haru',0,7.009]],X:20.561,l:6.991,H:7.36,cote:'c-haru',avance:.24},
    {id:'gym',murs:[['murs-b','r-corefit',0,7.264]],X:27.767,l:7.246,H:7.98,cote:'c-corefit',avance:.12},
    {id:'gosiwon',murs:[['murs-b','r-sodam',0,5.818]],X:35.41,l:5.818,H:8.5,cote:'c-sodam',avance:.2},
    {id:'stationery',murs:[['murs-b','r-dream',0,8.609]],X:44.261,l:8.601,H:6.7,cote:'c-dream',avance:.16},
    {id:'flowers',murs:[['murs-b','r-bloom',0,8.155]],X:57.237,l:8.139,H:7.6,cote:'c-bloom',avance:.18},
    {id:'pets',murs:[['murs-c','r-paw',0,7.2]],X:73.391,l:7.197,H:8.6,cote:'c-paw',avance:.16},
    {id:'local-restaurant',murs:[['murs-c','r-jeongdam',0,6.664]],X:81.934,l:6.663,H:7.02,cote:'c-jeongdam',avance:.12},
    {id:'villa',murs:[['murs-c','r-villa',0,5.427]],X:89.487,l:5.415,H:7.24,cote:'c-villa',avance:.1},
    {id:'house',murs:[['murs-c','r-hanok',0,8.3]],X:94.894,l:8.288,H:2.26,bas:true,avance:.1}
  ];
  const lieu=Object.fromEntries(BATIMENTS.map(b=>[b.id,b]));
  // La maison coréenne est derrière son mur, dans son jardin.
  const MAISON={id:'maison',X:96.71,l:6.852,z:2.5,H:6.2,cote:'c-maison'};
  const place=(v,b)=>[min(vu(b.X-1,0,v.eye),vu(b.X-1,P+.5,v.eye))-40,max(vu(b.X+b.l+1,0,v.eye),vu(b.X+b.l+1,P+.5,v.eye))+40];
  // Un objet qui avance ou s'enfonce, de z0 à z1, est hors de l'écran quand ses deux bouts le sont.
  const hors=(v,X,l,z0,z1,marge=20)=>loin(v,min(vu(X,z0,v.eye),vu(X,z1,v.eye))-marge,max(vu(X+l,z0,v.eye),vu(X+l,z1,v.eye))+marge);
  const visible=(v,b)=>!loin(v,vu(b.X-1.4,0,v.eye),vu(b.X+b.l+1.4,0,v.eye));

  // --- Le sol ------------------------------------------------------------------------------------------------------
  // Le trottoir : cinq rangées de dalles de 0,80 m, puis la bordure. Les joints partent tous vers le point que l'on regarde,
  // et chaque rangée avance avec la rue : rien ne glisse sous les maisons ni sous les pieds.
  const TROTTOIR=858,BORD=952,MOTIF=4,RANGS=[0,-.8,-1.6,-2.4,-3.2].map((z,i)=>{const a=pied(0,z),b=i<4?pied(0,z-.8):BORD;return {haut:i?floor(a)-1:TROTTOIR,bas:ceil(b),recul:(a+b)/2-HORIZON};});
  RANGS.push({haut:BORD,bas:TROTTOIR+100,recul:BORD+2-HORIZON,droit:true});
  // Un point du trottoir, à sa place dans la rue : zc est la distance où il avance exactement avec elle.
  const auSol=(v,X,z,zc)=>v.eye+(X*M-v.eye)*k(z)/k(zc);
  function sol(v){
    const {c}=v,img=v.planche('trottoir'),w=img.naturalWidth||img.width,q=LIGNE-HORIZON;
    for(const {haut,bas,recul,droit} of RANGS){
      const pas=MOTIF*M*recul/q,r=v.eye-round(v.eye/pas)*pas;c.save();
      if(droit)c.translate(v.eye-r,0);else c.transform(1,0,-r/recul,1,v.eye+r*HORIZON/recul,0);
      c.drawImage(img,0,haut-TROTTOIR,w,bas-haut,-w/2,haut,w,bas-haut);c.restore();
    }
    // La chaussée avance avec la rue, comme les voitures. Sous l'image, elle continue avec le reflet de son propre goudron.
    const route=v.planche('chaussee'),l=(route.naturalWidth||route.width),h=(route.naturalHeight||route.height),L=l*ART,T=h*ART,y=TROTTOIR+99;
    for(let i=floor(v.gauche/L);i*L<v.droite;i++){c.drawImage(route,0,0,l,h,i*L,y,L+.6,T);c.save();c.translate(0,2*(y+T)-1);c.scale(1,-1);for(let n=0;n<4;n++)c.drawImage(route,0,h*.45,l,h*.55,i*L,y+T-T*.55*(n+1),L+.6,T*.55+.5);c.restore();}
    const g=c.createLinearGradient(0,y+T*.55,0,y+T*1.9);g.addColorStop(0,'rgba(34,32,48,0)');g.addColorStop(1,'rgba(30,30,44,.9)');c.fillStyle=g;c.fillRect(v.gauche,y+T*.55,v.droite-v.gauche,700);
    passage(v);mouille(v,TROTTOIR,FLAQUES);
  }
  // [X, z, rayon] : les creux où l'eau reste, sur le trottoir puis au bord de la chaussée.
  const FLAQUES=[[6.2,-1.5,.8],[13.4,-2.4,1],[20.3,-1.2,.7],[27.2,-2.2,1.1],[34.4,-1.4,.8],[43,-2.3,1.2],[50.2,-1.3,.8],[58.6,-2.4,1],[70.6,-1.7,1.2],[77.4,-2.4,.9],[86.2,-1.4,.9],[93.4,-2.3,1.1],[100.6,-1.5,.9],
    [3.5,-5.8,1.1],[16.5,-5.9,1.3],[30.5,-5.8,1],[40,-5.9,1.35],[52.5,-5.8,1.1],[63.5,-5.9,1.3],[75,-5.8,1],[84,-5.9,1.3],[97,-5.8,1.15]];
  // La bande podotactile jaune, devant la traversée vers Hongdae : des dalles de 30 cm, avec leurs petits plots.
  function passage(v){
    if(v.gauche>6*M)return;const {c}=v,jaune=ton(v,[240,192,88]),trait=ton(v,[176,122,44]),plot=ton(v,[255,222,138]);
    for(const [X0,X1,z0,z1] of [[2.4,3.9,-.95,-1.55],[2.7,3.3,-1.55,-3.05],[.9,4.8,-3.05,-3.95]]){
      const zc=(z0+z1)/2,n=round((X1-X0)/.3),m=round((z0-z1)/.3),pt=(i,j)=>{const z=z0+(z1-z0)*j/m;return [auSol(v,X0+(X1-X0)*i/n,z,zc),pied(0,z)];};
      c.fillStyle=jaune;c.beginPath();for(const [i,j] of [[0,0],[n,0],[n,m],[0,m]])c.lineTo(...pt(i,j));c.closePath();c.fill();
      c.strokeStyle=trait;c.lineWidth=.9;c.beginPath();for(let i=0;i<=n;i++){c.moveTo(...pt(i,0));c.lineTo(...pt(i,m));}for(let j=0;j<=m;j++){c.moveTo(...pt(0,j));c.lineTo(...pt(n,j));}c.stroke();
      c.save();c.strokeStyle=plot;c.lineCap='round';for(let j=0;j<m;j++)for(const q of [.2,.5,.8]){const [a,y]=pt(0,j+q),[b]=pt(n,j+q),d=(b-a)/n/4;c.lineWidth=2.2;c.setLineDash([.01,d]);c.lineDashOffset=-d/2;c.beginPath();c.moveTo(a,y);c.lineTo(b,y);c.stroke();}c.restore();
    }
  }

  // --- Les toits ---------------------------------------------------------------------------------------------------------
  // Une pente de tuiles qui descend vers la rue : le dessin, bande par bande, chacune à sa vraie distance. Vue d'en dessous, elle n'existe pas.
  function pente(v,nom,X,l,[h0,z0],[h1,z1]){
    const box=planches.pentes?.[nom],{c}=v;if(!box)return;const a=vu(X,z0,v.eye),b=vu(X+l,z0,v.eye),d=vu(X,z1,v.eye),e=vu(X+l,z1,v.eye);if(loin(v,min(a,d),max(b,e)))return;
    const y0=pied(h0,z0),y1=pied(h1,z1);if(y0-y1<1)return;
    const img=v.planche('pentes'),part=min(1,hypot(h1-h0,z1-z0)/mesures[nom][1]),n=ceil((y0-y1)/2.4),pt=t=>{const h=h0+(h1-h0)*t,z=z0+(z1-z0)*t,x=vu(X,z,v.eye),w=l*M*k(z);return [pied(h,z),x,w];};
    // Sous les tuiles, leur propre couleur : entre la dernière rangée et le bord du toit, on ne voit pas le ciel.
    relief.quad(v,[[X,h0,z0],[X+l,h0,z0],[X+l,h1,z1],[X,h1,z1]],ton(v,[84,82,96]),0);
    let p=pt(1);
    for(let i=n-1;i>=0;i--){
      const q=pt(i/n),y=(p[0]+q[0])/2,s=(p[1]+p[2]/2-q[1]-q[2]/2)/(p[0]-q[0]),x=(p[1]+q[1])/2,w=(p[2]+q[2])/2;
      c.save();c.transform(1,0,s,1,-s*y,0);c.drawImage(img,box[0],box[1]+box[3]*(1-part*(i+1)/n),box[2],box[3]*part/n,x,p[0],w,q[0]-p[0]+.8);c.restore();p=q;
    }
    // L'ombre du faîte, et la tranche du toit de chaque côté.
    for(const Y of [X,X+l]){barre(v,[[Y,h0,z0],[Y,h1,z1]],ton(v,[54,56,68]),.17);barre(v,[[Y,h0+.04,z0],[Y,h1+.04,z1]],ton(v,[132,138,152]),.05);}
  }
  // Un toit coréen ou une petite toiture : la pente, son avant-toit et ses chevrons, le faîte, les deux pignons. bois : la couleur des chevrons.
  function toiture(v,{X,l,mur:H,avant,faite,arriere,z=0,deborde=.3,nom='toit-gris',bois=[104,72,54],cote}){
    if(hors(v,X-1,l+2,avant[1],arriere))return;
    // Le haut du mur de côté monte jusqu'au toit : le même crépi, coupé en pointe. Puis le dessous du débord.
    const [hf,zf]=faite,pente1=(hf-avant[0])/(zf-avant[1]),au=q=>q<zf?avant[0]+(q-avant[1])*pente1:hf-(q-zf)*(hf-avant[0]-.3)/(arriere-zf);
    for(const s of [-1,1]){
      const Y=s<0?X+.02:X+l-.02,vu1=relief.voit(v,[Y,z+1],H,s,0,0),{c}=v,bord=[[H-.12,z],[au(z),z],[hf-.05,zf],[au(arriere),arriere],[H-.12,arriere]];
      // Le mur ne se voit que de son côté. Le débord dépasse : il paraît un peu avant lui.
      if(!vu1);else if(cote){c.save();c.beginPath();for(const [h,q] of bord)c.lineTo(vu(Y,q,v.eye),pied(h,q));c.closePath();c.clip();pan(v,'cotes',cote,[Y,Y],H-.14,z,arriere,hf-H+.2,{face:s,part:s<0?[1,.2]:[0,.8],rang:[.03,.3],ombre:.12,net:false});c.restore();}
      else relief.quad(v,bord.map(([h,q])=>[Y,h,q]),ton(v,[226,204,184],.86),.6);
      // Du débord, on ne voit que ce qui dépasse du coin de la façade.
      const coin=vu(Y,z,v.eye);c.save();c.beginPath();c.rect(s<0?coin-3000:coin,-3000,3000,6000);c.clip();
      for(const [a,d] of [[avant[1],zf],[zf,arriere]])relief.quad(v,[[Y,au(a)-.04,a],[Y+s*deborde,au(a)-.04,a],[Y+s*deborde,au(d)-.04,d],[Y,au(d)-.04,d]],ton(v,bois,.86),0);
      // Les chevrons du débord, tous dans le même tracé, chacun à son épaisseur.
      c.fillStyle=ton(v,bois,.5);c.beginPath();for(let q=avant[1]+.3;q<arriere-.1;q+=.52){const e=max(1,.075*k(q)*M),x0=vu(Y,q,v.eye),x1=vu(Y+s*deborde*.94,q,v.eye);c.rect(min(x0,x1)-e*.4,pied(au(q)-.05,q)-e/2,abs(x1-x0)+e*.8,e);}c.fill();
      // La planche de rive, au bout du débord, attrape la lumière.
      for(const [e,f,t] of [[0,1.02,.11],[.045,1.3,.03]])barre(v,[[Y+s*(deborde-.02),au(zf)-.05+e,zf],[Y+s*(deborde-.02),au(arriere)-.05+e,arriere]],ton(v,bois,f),t);
      c.restore();
    }
    // Le dessous du débord : des chevrons de bois, vus d'en bas.
    const A=X-deborde,B=X+l+deborde,[ha,za]=avant;
    plat(v,A,B-A,ha-.03,za,z+.02,ton(v,bois,.5));
    {const l=[];for(let Y=A+.12;Y<B;Y+=.42)l.push([[Y,ha-.05,za+.02],[Y,ha-.05,z]]);barres(v,l,ton(v,bois,.92),.085);}
    pente(v,nom,A,B-A,avant,faite);
    const g=mesures['egout-gris'],f=mesures['faite-gris'];
    if(g)pose(v,'rives','egout-gris',A,ha-.3,za-.02,B-A,{t:.46,part:[0,min(1,(B-A)/g[0])]});
    if(f)pose(v,'rives','faite-gris',A-.05,faite[0]-.22,faite[1],B-A+.1,{t:.5,part:[0,min(1,(B-A)/f[0])]});
  }
  // Un pignon sur la rue : les deux rives du toit devant le mur, leur dessous, et le bord du toit qui s'enfonce de chaque côté.
  const PIGNONS={furniture:{pointe:2.78,haut:7.16,g:6.1,d:6.1,rive:'rive-bois',bois:[112,78,58]},realty:{pointe:2.38,haut:7.5,g:6.26,d:6.26,rive:'rive-tuile',bois:[150,96,70]}};
  const AVANT=.38,COTE=.3;
  function rives(v,b){
    const p=PIGNONS[b.id];if(!p)return;const {c}=v,z=-AVANT,box=planches.rives?.[p.rive],e=k(z)*M;
    for(const s of [-1,1]){
      const U=s<0?-COTE:b.l+COTE,h=(s<0?p.g:p.d)-COTE*.36,A=[b.X+U,h],B=[b.X+p.pointe,p.haut];
      // Le dessous du débord, dans l'ombre.
      relief.quad(v,[[A[0],A[1]-.02,z],[B[0],B[1]-.02,z],[B[0],B[1]-.3,.02],[A[0],A[1]-.3,.02]],ton(v,p.bois,.55),0);
      if(!box)continue;
      const x0=vu(A[0],z,v.eye),y0=pied(A[1],z),x1=vu(B[0],z,v.eye),y1=pied(B[1],z),L=hypot(x1-x0,y1-y0)+3,t=mesures[p.rive][1]*1.15*e,part=min(1,L/e/mesures[p.rive][0]);
      c.save();c.translate(x1,y1);if(s>0)c.scale(-1,1);c.rotate(-Math.atan2(y0-y1,abs(x1-x0)));c.drawImage(v.planche('rives'),box[0]+box[2]*(1-part),box[1],box[2]*part,box[3],-L,-t*.62,L+2,t);c.restore();
    }
    // La pièce de faîte, à la pointe.
    const x=vu(b.X+p.pointe,z,v.eye),y=pied(p.haut+.03,z);c.fillStyle=ton(v,p.bois,1.05);c.beginPath();c.ellipse(x,y,.12*e,.1*e,0,0,7);c.fill();c.strokeStyle='rgba(28,18,30,.5)';c.lineWidth=1;c.stroke();
  }
  // Les bords du toit d'un pignon, le long des murs de côté.
  function gouttieres(v,b){
    const p=PIGNONS[b.id];if(!p)return;
    for(const s of [-1,1]){const X=s<0?b.X:b.X+b.l,Y=X+s*COTE,h=s<0?p.g:p.d,H=h-COTE*.36;
      relief.quad(v,[[X,h,-AVANT],[Y,H,-AVANT],[Y,H,P],[X,h,P]],ton(v,p.bois,.5),0);
      if(relief.voit(v,[Y,0],H,s,0,0)){relief.quad(v,[[Y,H-.05,-AVANT],[Y,H+.14,-AVANT],[Y,H+.14,P],[Y,H-.05,P]],ton(v,p.bois,.95),.7);barre(v,[[Y+s*.05,H-.02,-AVANT+.05],[Y+s*.05,H-.02,P]],ton(v,[104,98,100]),.08);}}
  }

  // --- Les balcons, les marches et les auvents de béton -------------------------------------------------------------------
  // [dessin, u du bord gauche, h du bas, avancée, épaisseur de la dalle]. On voit sa dalle par-dessous et ses deux bouts en passant.
  const BALCONS={
    apartments:[['balcon-res2',2.86,5.62,.85,.5],['balcon-res1',.3,3.92,.5,.14]],
    'local-market':[['balcon-haru',.35,3.86,1,.42]],
    pets:[['balcon-paw',4.24,5.42,.95,.55]]
  };
  function balcon(v,b,[nom,u,h,d,dalle],contenu){
    const m=mesures[nom],box=planches.balcons?.[nom];if(!m||!box)return;const X=b.X+u,l=m[0],t=m[1],Y=X+l,bout=d/l*.9;if(hors(v,X,l,-d,0,60))return;
    // L'ombre sur le mur, puis le dessous de la dalle.
    const {c}=v,x0=vu(X,0,v.eye),x1=vu(Y,0,v.eye),y0=pied(h,0),y1=pied(h-.75,0),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(28,18,40,.4)');g.addColorStop(1,'rgba(28,18,40,0)');c.fillStyle=g;c.fillRect(x0,y0,x1-x0,y1-y0);
    plat(v,X,l,h,-d,0,ton(v,[150,128,118],.74));
    // Le fond du garde-corps, du côté opposé, se voit entre les barreaux.
    for(const s of [-1,1])pan(v,'balcons',nom,[s>0?X+.04:Y-.04,s>0?X+.04:Y-.04],h,-d,0,t,{face:s,part:s>0?[bout,0]:[1-bout,1],ombre:.22,net:false});
    contenu?.();
    for(const s of [-1,1])pan(v,'balcons',nom,[s<0?X:Y,s<0?X:Y],h,-d,0,t,{face:s,part:s<0?[0,bout]:[1,1-bout],ombre:.12,net:false});
    pose(v,'balcons',nom,X,h,-d,l);
  }
  // Un auvent plein : sa tranche, son dessous et ses deux bouts.
  function dais(v,b,[nom,u,h,d,encre]){
    const m=mesures[nom];if(!m)return;const X=b.X+u,[l,t]=m;if(hors(v,X,l,-d,0,60))return;
    const {c}=v,x0=vu(X,0,v.eye),x1=vu(X+l,0,v.eye),y0=pied(h,0),y1=pied(h-1,0),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(28,18,40,.45)');g.addColorStop(1,'rgba(28,18,40,0)');c.fillStyle=g;c.fillRect(x0,y0,x1-x0,y1-y0);
    plat(v,X,l,h,-d,0,ton(v,encre,.62));
    for(const s of [-1,1]){const Y=s<0?X:X+l;if(relief.voit(v,[Y,-d/2],h,s,0,0))relief.quad(v,[[Y,h,-d],[Y,h+t,-d],[Y,h+t,0],[Y,h,0]],ton(v,encre,.8),.6);}
    pose(v,'balcons',nom,X,h,-d,l);
  }
  // Des marches de pierre, de la plus haute à la plus basse. n : leur nombre, haut : la hauteur d'une marche, long : sa profondeur, z0 : où commence le palier.
  const PIERRE=[214,204,192];
  function marches(v,X,l,n,haut,long,z0){
    if(hors(v,X,l,z0-n*long,z0,30))return;const dessin=planches.complements?.marches;
    for(let i=n-1;i>=0;i--){
      const h=haut*(i+1),z=z0-long*(n-1-i),d=z-long;
      for(const s of [-1,1]){const Y=s<0?X:X+l;if(relief.voit(v,[Y,d],h,s,0,0))relief.quad(v,[[Y,0,d],[Y,h,d],[Y,h,z],[Y,0,z]],ton(v,PIERRE,.74),.4);}
      if(dessin)pose(v,'complements','marches',X,h-haut,d,l,{t:haut,rang:[(n-1-i)%6/6,((n-1-i)%6+1)/6]});
      else{face(v,X,h-haut,l,haut,d,ton(v,PIERRE,.8));face(v,X,h-.045,l,.045,d,ton(v,PIERRE,1.06));}
      const {c}=v,y0=pied(h,d),y1=pied(h,z),g=c.createLinearGradient(0,y1,0,y0);g.addColorStop(0,ton(v,PIERRE,.86));g.addColorStop(1,ton(v,PIERRE,1.08));relief.quad(v,[[X,h,d],[X+l,h,d],[X+l,h,z],[X,h,z]],g,.35);
    }
  }
  // Un petit mur de pierre qui avance : le côté d'un perron, une jardinière.
  function muret(v,X,l,h,z0,z1,encre=PIERRE){
    if(hors(v,X,l,z0,z1))return;
    for(const s of [-1,1]){const Y=s<0?X:X+l;if(relief.voit(v,[Y,z0],h/2,s,0,0)){if(planches.complements?.['muret-perron'])pan(v,'complements','muret-perron',[Y,Y],0,z0,z1,h,{face:s,part:[.12,.88],ombre:.2});else relief.quad(v,[[Y,0,z0],[Y,h,z0],[Y,h,z1],[Y,0,z1]],ton(v,encre,.76),.5);}}
    if(planches.complements?.['muret-perron'])pose(v,'complements','muret-perron',X-.03,0,z0,l+.06,{t:h});else{face(v,X,0,l,h,z0,ton(v,encre,.94));face(v,X-.04,h-.09,l+.08,.09,z0-.03,ton(v,encre,1.06));}
    if(h<1.76)relief.quad(v,[[X-.03,h,z0],[X+l+.03,h,z0],[X+l+.03,h,z1],[X-.03,h,z1]],ton(v,encre,1.1),.4);
  }

  // --- Les vitres et les pièces ----------------------------------------------------------------------------------------------
  // VITRES : [gauche, bas, droite, haut] de chaque ouverture, en mètres depuis le coin du mur, relevés dans Tests/relief-rue-residentielle.cjs.
  // recul : la profondeur du cadre. verre : la teinte de la vitre. vraie : la salle où l'on entre, qui a déjà ses propres lampes. chambre : son numéro, qui décide si elle est allumée le soir.
  // Les portes automatiques ont leur propre verre (vitrine-volume.js).
  const VITRES={
    furniture:[{recul:.14,verre:'cafe',vraie:true,r:[[.57,.44,2.69,2.69],[3.94,.44,5.27,2.69]]},{recul:.16,verre:'flat',r:[[1.19,4.19,4.95,5.98]]}],
    apartments:[{recul:.2,verre:'hall',vraie:true,r:[[1.99,.13,2.52,2.4],[4.12,.13,4.68,2.4],[1.99,2.46,4.68,2.83]]},{recul:.18,verre:'flat',chambre:0,r:[[.41,6.49,2.36,7.92]]},{recul:.18,verre:'flat',chambre:3,r:[[3.34,6.49,4.98,7.92]]},{recul:.18,verre:'flat',chambre:1,r:[[.41,4.04,2.36,5.47]]},{recul:.18,verre:'flat',chambre:2,r:[[3.34,4.04,4.98,5.47]]},
      {recul:.18,verre:'flat',r:[[5.59,6.94,6.45,8.26],[5.59,4.84,6.45,6.16],[5.59,2.69,6.45,4.02]]}],
    realty:[{recul:.16,verre:'beauty',vraie:true,r:[[.55,.66,2.61,2.86],[3.87,.66,4.32,2.86],[2.76,2.47,3.76,2.76]]},{recul:.16,verre:'flat',r:[[.61,4.24,4.34,6.05]]}],
    'local-market':[{recul:.16,verre:'market',vraie:true,r:[[.52,.17,2.94,2.77],[4.78,.17,6.4,2.77],[2.98,2.54,4.73,2.77]]},{recul:.2,verre:'flat',r:[[1.055,4.29,6.31,6.45]]}],
    gym:[{recul:.16,verre:'studio',vraie:true,r:[[.95,.19,2.76,2.93],[4.67,.19,6.6,2.93],[2.82,2.51,4.62,2.93]]},{recul:.2,verre:'studio',r:[[1.555,3.97,6.736,7.23]]}],
    gosiwon:[...[6.5,4.05].flatMap((h,j)=>[[.609,1.755],[2.38,3.51],[4.145,5.27]].map(([a,b],i)=>({recul:.16,verre:'lodging',chambre:3*j+i,r:[[a,h,b,h+1.25]]})))],
    stationery:[{recul:.14,verre:'books',vraie:true,r:[[.436,1.17,3.39,3.05],[5.07,1.17,8.2,3.05]]},{recul:.16,verre:'flat',chambre:2,r:[[.864,4.74,3.28,6.16]]},{recul:.16,verre:'flat',chambre:3,r:[[5.17,4.74,7.61,6.16]]}],
    flowers:[{recul:.14,verre:'florist',vraie:true,r:[[.445,1.09,3.49,3.04],[5.29,1.09,7.72,3.04]]},{recul:.16,verre:'flat',chambre:5,r:[[.845,4.74,3.345,6.39]]},{recul:.16,verre:'flat',chambre:4,r:[[5.136,4.74,7.627,6.39]]}],
    pets:[{recul:.17,verre:'florist',vraie:true,r:[[.77,.53,4.49,2.59]]},{recul:.17,verre:'flat',chambre:6,r:[[.77,6.41,4.28,7.85],[5.06,6.41,6.52,7.85]]},{recul:.17,verre:'flat',chambre:0,r:[[.77,4.15,4.28,5.38],[5.06,4.15,6.52,5.38]]}],
    'local-restaurant':[{recul:.14,verre:'kitchen',vraie:true,r:[[.27,.79,2.11,3.15],[3.88,.79,6.1,3.15],[2.33,2.67,3.68,3.03]]},{recul:.14,verre:'flat',r:[[.66,5.01,2.92,6.55],[3.88,5.01,5.945,6.55]]}],
    villa:[{recul:.16,verre:'flat',chambre:0,r:[[.36,5.4,2.23,6.65],[3.42,5.33,4.66,6.38]]},{recul:.16,verre:'flat',vraie:true,r:[[3.14,2.14,5.04,3.71]]}]
  };
  // Les pièces de l'étage : un mur du fond dessiné, deux côtés, un plafond, des lampes. Même façon de faire que dans la grande rue.
  const BOIS={cote:[198,160,118],plafond:[222,206,182]},CLAIR={cote:[222,206,190],plafond:[232,222,208]},VERT={cote:[176,196,174],plafond:[226,222,204]};
  const PIECES={
    furniture:[[.16,{salle:'p-salon',part:.06,vue:[1.19,4.19,3.76,1.79],de:.35,a:5.2,bas:3.45,haut:6.12,p:3.2,...BOIS,quoi:[['l-papier',2,1.1],['l-papier',4,1.4]]}]],
    apartments:[
      [.18,{chambre:0,salle:'p-appartement',part:.02,vue:[.41,6.49,1.95,1.43],de:.12,a:2.8,bas:5.62,haut:8.15,p:3.4,...CLAIR,quoi:[['l-cafe',1.4,1.3]]}],[.18,{chambre:3,salle:'p-cuisine',part:.34,vue:[3.34,6.49,1.64,1.43],de:2.9,a:5.36,bas:5.62,haut:8.15,p:3.2,...VERT,quoi:[['l-papier',4.1,1.2]]}],
      [.18,{chambre:1,salle:'p-cuisine',part:.02,vue:[.41,4.04,1.95,1.43],de:.12,a:2.8,bas:3.15,haut:5.6,p:3.2,...VERT,quoi:[['l-papier',1.4,1.2]]}],[.18,{chambre:2,salle:'p-appartement',part:.36,vue:[3.34,4.04,1.64,1.43],de:2.9,a:5.36,bas:3.15,haut:5.6,p:3.4,...CLAIR,quoi:[['l-cafe',4.1,1.3]]}],
      ...[6.94,4.84,2.69].map(h=>[.18,{escalier:1,vue:[5.59,h,.86,1.33],de:5.5,a:6.7,bas:h-.5,haut:h+1.7,p:2.2,mur:[206,190,170],cote:[190,172,152],plafond:[214,202,186]}])],
    realty:[[.16,{salle:'p-cuisine',part:.03,vue:[.61,4.24,3.73,1.81],de:.2,a:4.56,bas:3.5,haut:6.15,p:3.2,...VERT,quoi:[['l-papier',1.5,1.2],['l-papier',3.3,1.2]]}]],
    'local-market':[[.2,{salle:'p-appartement',part:.02,vue:[1.055,4.29,5.255,2.16],de:.3,a:6.7,bas:3.9,haut:6.6,p:3.6,...CLAIR,quoi:[['l-cafe',2.3,1.5],['l-cafe',4.9,1.5]]}]],
    gym:[[.2,{salle:'p-sport',part:.12,vue:[1.555,3.97,5.18,3.26],de:1.1,a:7,bas:3.7,haut:7.4,p:5.2,cote:[176,178,184],plafond:[86,86,96],tubes:[1.9,4.4].flatMap(x=>[[x,1.4,1.7,'#dcefff'],[x,3.4,1.7,'#dcefff']])}]],
    gosiwon:[6.5,4.05].flatMap((h,j)=>[[.12,2.02],[2.06,3.82],[3.86,5.7]].map(([a,b],i)=>[.16,{chambre:3*j+i,salle:'p-etudiants',part:(i+j)%2?.52:.02,cadre:.44,vue:[[.609,2.38,4.145][i],h,1.15,1.25],de:a,a:b,bas:h-.8,haut:h+1.5,p:2.6,...(i+j)%2?{cote:[150,162,190],plafond:[214,212,214]}:{cote:[170,190,154],plafond:[222,218,204]},quoi:[['l-cafe',(a+b)/2,1]]}])),
    stationery:[[.16,{chambre:2,salle:'p-salon',part:.02,vue:[.864,4.74,2.416,1.42],de:.25,a:4.2,bas:3.9,haut:6.42,p:3.2,...BOIS,quoi:[['l-papier',2.1,1.2]]}],[.16,{chambre:3,salle:'p-appartement',part:.2,vue:[5.17,4.74,2.44,1.42],de:4.3,a:8.35,bas:3.9,haut:6.42,p:3.4,...CLAIR,quoi:[['l-cafe',6.4,1.2]]}]],
    flowers:[[.16,{chambre:5,salle:'p-cuisine',part:.2,vue:[.845,4.74,2.5,1.65],de:.2,a:4,bas:3.9,haut:6.6,p:3.2,...VERT,quoi:[['l-papier',2.1,1.2]]}],[.16,{chambre:4,salle:'p-appartement',part:.02,vue:[5.136,4.74,2.491,1.65],de:4.1,a:7.95,bas:3.9,haut:6.6,p:3.4,...CLAIR,quoi:[['l-cafe',6.4,1.2]]}]],
    pets:[[.17,{chambre:6,salle:'p-appartement',part:.02,vue:[.77,6.41,5.75,1.44],de:.25,a:6.95,bas:5.6,haut:8.1,p:3.6,...CLAIR,quoi:[['l-papier',2.5,1.2],['l-papier',5.7,1.2]]}],[.17,{chambre:0,salle:'p-salon',part:.02,vue:[.77,4.15,5.75,1.23],de:.25,a:6.95,bas:3.2,haut:5.5,p:3.4,...BOIS,quoi:[['l-cafe',2.5,1.1],['l-cafe',5.7,1.1]]}]],
    'local-restaurant':[[.14,{salle:'p-tradition',part:.02,vue:[.66,5.01,5.285,1.54],de:.2,a:6.45,bas:4.2,haut:6.75,p:3.4,cote:[196,156,112],plafond:[126,86,58],quoi:[['l-papier',1.8,1.2],['l-papier',4.9,1.2]]}]],
    villa:[[.16,{chambre:0,salle:'p-salon',part:.3,vue:[.36,5.33,4.3,1.32],de:.15,a:5.2,bas:4.5,haut:6.9,p:3.4,...BOIS,quoi:[['l-cafe',1.3,1.2],['l-cafe',4,1.2]]}]]
  };
  // Une chambre éteinte reste sombre le soir : ville-relief.js assombrit la pièce.
  for(const l of Object.values(PIECES))for(const [,q] of l){q.atlas='salles';if(q.escalier)delete q.salle;q.noir=v=>v.lueur*(q.escalier?.42:q.chambre===undefined?0:.86*(1-StreetGlass.allumee(q.chambre,v.l)));}
  const art=(b,u,h)=>[(b.X+u)*POINT,580-h*POINT];
  for(const b of BATIMENTS)if(VITRES[b.id])StreetGlass.calme.pose(b.id,VITRES[b.id].map(({r,...o})=>({...o,r:r.map(([a,bas,d,haut])=>[...art(b,a,haut),...art(b,d,bas)])})));
  // Dans l'unité des anciens décors : c'est là que comptent les vitres, les ombres et les habitants.
  function enArt(v,dessine){const {c}=v;c.save();c.translate(0,-HAUT);c.scale(ART,ART);dessine(c);c.restore();}

  // --- Les noms ------------------------------------------------------------------------------------------------------------------
  // [image, haut et hauteur sur l'image, milieu u, milieu h, largeur en mètres]. En coréen, puis en lettres latines.
  const NOMS_POSES={
    furniture:['l',0,152,2.84,3.66,5.5],realty:['l',152,152,3.06,3.34,4.7],'local-market':['l',304,152,3.56,3.31,4.8],gym:['l',456,152,4.5,3.46,5.6],gosiwon:['l',608,152,2.93,3.31,5.7],
    pets:['l',760,152,3.8,3.64,4.2],'local-restaurant':['l',912,152,3.86,3.56,4.5],stationery:['e',0,84,4.7,3.95,7.4],flowers:['e',90,84,4.5,3.95,7.2]
  };
  // Le soir, les noms s'éteignent un peu avec leur mur : ici, aucune enseigne ne brille.
  const DOUX=.32;
  function nom(v,b){
    const o=NOMS_POSES[b.id];if(!o)return;const [q,y,t,u,h,l]=o,img=q==='l'?noms:plaques;if(!img.naturalWidth)return;
    auPlan(v,-b.avance-.005,c=>{const L=l*M,T=L*t/img.naturalWidth;c.globalAlpha*=1-DOUX*v.h.ombre;c.drawImage(img,0,y,img.naturalWidth,t,(b.X+u)*M-L/2,LIGNE-h*M-T/2,L,T);});
  }
  let lettres=null;
  function clair(){
    if(lettres)return lettres;const c=toile(1080,78);c.drawImage(plaques,0,192,1080,78,0,0,1080,78);c.globalCompositeOperation='source-in';const g=c.createLinearGradient(0,8,0,70);g.addColorStop(0,'#fff3d8');g.addColorStop(1,'#eac38c');c.fillStyle=g;c.fillRect(0,0,1080,78);
    const d=toile(1080,78);d.shadowColor='rgba(30,12,14,.75)';d.shadowOffsetY=4;d.shadowBlur=3;d.drawImage(c.canvas,0,0);return lettres=d.canvas;
  }
  // Les plaques bleues des numéros, comme dans les rues de Séoul.
  const PLAQUES={furniture:[['20',5.42,2.3]],apartments:[['22',5.06,2.42]],realty:[['24',4.58,1.5]],'local-market':[['26',6.72,2.3]],gym:[['28',6.97,2.4]],gosiwon:[['32',5.35,2.3]],pets:[['34',6.34,2.3]],'local-restaurant':[['36',6.4,2.75]],villa:[['38',2.72,3.2]],house:[['40',3.3,1.86]]},numeros=new Map();
  function numero(n){
    let q=numeros.get(n);if(q)return q;const c=toile(90,60),g=c.createLinearGradient(0,0,0,60);g.addColorStop(0,'#4a6c86');g.addColorStop(1,'#1a3252');
    c.fillStyle='#e8d6b2';c.beginPath();c.roundRect(0,0,90,60,6);c.fill();c.fillStyle=g;c.beginPath();c.roundRect(3,3,84,54,4);c.fill();c.fillStyle='#d7e5df';c.fillRect(18,10,54,3);c.fillStyle='#fffae7';c.font='bold 36px Arial';c.textAlign='center';c.fillText(n,45,48);numeros.set(n,q=c.canvas);return q;
  }
  function plaquettes(v,b){
    for(const [n,u,h] of PLAQUES[b.id]||[]){const z=-.035,x=vu(b.X+u,z,v.eye),y=pied(h,z),l=.33*k(z)*M,t=l*2/3;if(loin(v,x-l,x+l))continue;const {c}=v;c.fillStyle='rgba(30,18,30,.4)';c.fillRect(x-l/2+1.5,y-t/2+2,l,t);c.drawImage(numero(n),x-l/2,y-t/2,l,t);if(v.h.ombre>.02){c.globalAlpha=.5*v.h.ombre;c.fillStyle='#1c2044';c.fillRect(x-l/2,y-t/2,l,t);c.globalAlpha=1;}}
    // Les noms de famille, gravés sur une petite plaque de bois.
    for(const [id,x0,y0,u,h] of [['villa',108,360,2.72,2.86],['house',348,360,3.3,1.5]])if(id===b.id&&plaques.naturalWidth)auPlan(v,-.04,c=>c.drawImage(plaques,x0,y0,144,60,(b.X+u)*M-38,LIGNE-h*M-16,76,31.6));
  }

  // --- Ce qui habille les façades ---------------------------------------------------------------------------------------------
  // [planche, dessin, u, h, z, taille, miroir]. u : le milieu, depuis le bord gauche. h : le bas. z<0 : devant le mur. Rien ne cache une porte ni un nom.
  const pot=(id,u,z=-.42,q=1,m)=>['pots',id,u,0,z,q,m],lierre=(id,u,h,q=1,m,z=-.12)=>['lierre',id,u,h,z,q,m];
  const HABITS={
    furniture:[lierre('lierre1',.42,4.35,1),lierre('meche',.1,3.1,.8),lierre('touffe',1.5,5.72,.9),lierre('suspendue1',5.32,3.86,1.05),lierre('touffe',4.85,3.72,.72),pot('hortensia',.28,-.44,.95),pot('jarre',5.15,-.4,.62)],
    apartments:[lierre('lierre2',.62,6.75,1.05),lierre('touffe',1.75,7.98,1),lierre('lierre1',4.7,6.95,.8,1),lierre('meche',5.35,6.6,.9),pot('muret-fleuri',1.02,-.46,.98),pot('muret-fleuri',5.95,-.46,.86,1),['rue','boites9',6.1,1.42,-.12,.94]],
    realty:[lierre('lierre1',.32,4.5,.95),lierre('meche',.02,3.1,.9),lierre('touffe',1.2,6.0,.85),['complements','jardiniere-fleurs',1.5,4.2,-.16,.92],['complements','jardiniere-fleurs',3.45,4.2,-.16,.92,1],lierre('suspendue2',4.45,3.75,.9),['rue','lanterne',.23,1.98,-.2,1],['rue','lanterne',4.6,1.98,-.2,1],pot('hortensia',.12,-.44,.86),pot('azalee',4.72,-.42,.84)],
    'local-market':[lierre('lierre2',.8,5.6,.95),lierre('touffe',2.05,6.75,1),pot('muret-fleuri',.72,-.44,.84),pot('azalee',6.68,-.42,1)],
    gym:[lierre('lierre2',1.62,6.05,1),lierre('touffe',2.75,7.4,1.05),pot('muret-fleuri',.72,-.44,.88),pot('olivier',6.98,-.42,1)],
    gosiwon:[lierre('lierre2',.42,6.35,1.02),lierre('meche',.12,4.2,1),lierre('touffe',.9,3.7,1),lierre('meche',5.62,6.6,.85),['rue','lanterne',1.72,1.95,-.2,1],['rue','lanterne',4.2,1.95,-.2,1],['rue','interphone',4.42,1.3,-.05,1],['rue','boites15',1.06,1.42,-.12,.8],pot('hortensia',.14,-.44,.84),pot('muret-fleuri',5.2,-.5,.84,1)],
    stationery:[lierre('lierre1',.85,4.85,.95),lierre('guirlande',4.3,5.85,1),lierre('meche',4.5,4.7,.85),lierre('touffe',8,5.95,.9),['balcons','jardiniere',2.07,4.36,-.24,1.4],['complements','jardiniere-fleurs',2.07,4.4,-.2,1.32],['balcons','jardiniere',6.4,4.36,-.24,1.4],['complements','jardiniere-fleurs',6.4,4.4,-.2,1.32,1],['rue','chariot',1.35,0,-.55,1],pot('olivier',8.2,-.44,1)],
    flowers:[lierre('lierre1',1.15,6.05,.92),lierre('touffe',2.4,6.98,1),lierre('meche',7.25,5.95,.9),lierre('touffe',6.85,7,.95),['balcons','jardiniere',2.1,4.34,-.26,1.5],['complements','jardiniere-fleurs',2.1,4.38,-.22,1.42],['balcons','jardiniere',6.4,4.34,-.26,1.5],['complements','jardiniere-fleurs',6.4,4.38,-.22,1.42,1],
      pot('seau-tulipes',2.35,-.5,1),pot('caisse-rose',3.05,-.46,1),pot('seau-blanc',.9,-.44,.9),pot('seau-blanc',5.6,-.44,1),pot('panier',7.86,-.44,.95)],
    pets:[lierre('lierre2',.5,6.3,1.02),lierre('meche',.1,4.5,1),lierre('lierre1',.55,2.9,.72),lierre('touffe',2,7.8,1),lierre('guirlande',4.4,7.65,.8),['rue','lanterne',6.42,1.75,-.2,1],pot('hortensia',.22,-.44,1),['rue','gamelles',3.35,0,-.55,1],pot('bac-herbes',6.62,-.44,.95)],
    'local-restaurant':[lierre('lierre1',.75,4.1,.85),lierre('touffe',6.3,4.4,.95),lierre('meche',6.5,2.9,.75),...[1.45,3.33,5.2].map(u=>['rue','cone',u,4.02,-.36,1]),pot('hortensia',3.98,-.44,.6),['rue','jarres',5.1,0,-.45,.9],pot('azalee',6.2,-.42,1.05),pot('bac-hortensia',.72,-.42,.8)],
    villa:[lierre('rosier',.75,3.98,.62),lierre('touffe',1.7,4.12,.95,0,-.78),['complements','jardiniere-fleurs',4.09,2.12,-.14,.98],pot('azalee',4,-.4,.92),pot('tulipes',4.66,-.4,.8),['rue','interphone',2.72,1.05,-.05,1],pot('hortensia',.06,-.4,.72)],
    house:[['rue','lampe-hanok',3.72,1.52,-.12,1],['rue','lampe-hanok',6.28,1.52,-.12,1],['rue','velo',.85,0,-.5,1],['rue','interphone',6.84,1.05,-.05,1],pot('azalee',7.86,-.44,1),lierre('touffe',1.4,1.62,1),lierre('touffe',7.7,1.7,.9)]
  };
  // À l'étage du Core Fit, derrière la vitre : deux tapis de course. Même façon d'écrire.
  const VITRINES={gym:[['vitrines-c','tapis',3,3.7,2,1.04],['vitrines-c','tapis',5.2,3.7,2,1.04]]};
  // Les rideaux et les stores de bambou des étages, juste derrière la vitre : [sorte, gauche, droite, bas, haut] en mètres. Le mur cache ce qui dépasse.
  const RIDEAUX={
    furniture:[['noue',1.1,5.05,4.1,6.06]],apartments:[['noue',.33,2.44,6.4,8],['voile',4.1,5.05,6.4,8],['voile',.33,1.3,3.95,5.55],['noue',3.26,5.06,3.95,5.55]],
    realty:[['noue',.53,4.42,4.15,6.13]],'local-market':[['noue',.97,6.39,4.2,6.53]],
    gosiwon:[['noue',.53,1.83,6.42,7.82],['store',2.3,3.59,7.1,7.82],['voile',4.07,4.75,6.42,7.82],['voile',.53,1.2,3.97,5.38],['noue',2.3,3.59,3.97,5.38],['store',4.07,5.35,4.65,5.38]],
    stationery:[['noue',.78,3.36,4.65,6.24],['noue',5.09,7.7,4.65,6.24]],flowers:[['noue',.76,3.43,4.65,6.47],['noue',5.05,7.71,4.65,6.47]],
    pets:[['noue',.69,4.36,6.33,7.93],['voile',4.98,5.8,6.33,7.93],['voile',.69,1.75,4.07,5.46],['noue',4.98,6.6,4.07,5.46]],
    'local-restaurant':[['store',.58,3,5.95,6.63],['store',3.8,6.03,5.95,6.63]],villa:[['noue',.28,2.31,5.32,6.73],['voile',3.34,4.1,5.25,6.46],['noue',3.06,5.12,2.06,3.79]]
  };
  function rideaux(v,b){
    for(const [sorte,a,d,h,t] of RIDEAUX[b.id]||[]){
      const z=.26,T=t-h,X=b.X;if(loin(v,vu(X+a,z,v.eye),vu(X+d,z,v.eye)))continue;
      if(sorte==='noue'){const l=min(.62,(d-a)*.27);pose(v,'complements','rideau-gauche',X+a,h,z,l,{t:T});pose(v,'complements','rideau-droit',X+d-l,h,z,l,{t:T});}
      else if(sorte==='voile'){const {c}=v;c.save();c.globalAlpha*=.86;pose(v,'complements','voilage',X+a,h,z,d-a,{t:T});c.restore();}
      else for(let q=a,n=max(1,round((d-a)/1.1)),l=(d-a)/n,i=0;i<n;i++)pose(v,'complements','store-bambou',X+q+i*l,h,z,l-.02,{t:T});
    }
  }
  // Ce qui est posé sur un balcon, derrière son garde-corps.
  const SUR_BALCON={
    'balcon-haru':[['pots','bac-hortensia',1.1,4.22,-.55,.82],['rue','etendoir',2.5,4.26,-.5,.96],['pots','olivier',4.25,4.26,-.6,1.05],['pots','hortensia',5.75,4.24,-.6,1]],
    'balcon-res2':[['pots','bac-hortensia',4.6,6.05,-.45,.8],['pots','azalee',3.4,6.05,-.45,.8]],'balcon-res1':[['pots','bac-hortensia',1.85,4.05,-.28,.76],['pots','olivier',.75,4.05,-.28,.72]],
    'balcon-paw':[['pots','bac-hortensia',5.15,5.86,-.5,.84],['pots','olivier',6.5,5.86,-.5,.8]]
  };
  // Le lierre et les fleurs qui débordent d'un balcon, devant son garde-corps.
  const DEBORDE={'balcon-res2':[lierre('meche',3.95,4.75,.72,0,-.9),lierre('touffe',3.7,5.75,.9,0,-.92)],'balcon-res1':[lierre('meche',.75,2.95,.62,1,-.56),lierre('touffe',1,3.72,.8,0,-.57)],'balcon-haru':[lierre('touffe',1.75,3.95,1,0,-1.05),lierre('meche',1.4,3.15,.55,0,-1.05),lierre('touffe',5.6,4,.9,1,-1.05)],'balcon-paw':[lierre('meche',5.3,4.35,.72,0,-1),lierre('touffe',5.1,5.5,.9,0,-1.02)]};
  const STORES={furniture:['store-ongi',.1,2.62,5.35,.95,[150,140,104],2],stationery:['store-dream',.1,2.93,8.4,1,[196,182,164],2],flowers:['store-bloom',.07,2.93,8,1,[196,190,178],2],pets:['store-paw',.17,2.57,6.85,.95,[150,170,146],2]};
  for(const [id,o] of Object.entries(STORES))pendStore(id,o);
  // Les groupes de climatisation, tenus au mur.
  const CLIMS={gosiwon:[[1.64,5.5],[3.4,5.5]],villa:[[4.42,4.42],[4.38,.42]]};
  if(planches.dehors?.clim)reliefs['clim@']??=[{t:'b',r:[0,0,.85,.72],s:planches.dehors.clim,d:.34,e:[204,198,186],co:[.14,.71]}];
  function climatiseurs(v,b){for(const [u,h] of CLIMS[b.id]||[])relief.mur(v,relief.cadre({A:[b.X+u,0],B:[b.X+u+.85,0],x:[0,.85],h:[0,1],bas:h}),'dehors','clim@',()=>{},'objets');}
  const listes=new Map(),range=(cle,l=[])=>{let q=listes.get(cle);if(!q)listes.set(cle,q=l.map((o,i)=>[o,i]).sort((a,b)=>b[0][4]-a[0][4]));return q;};
  const pose1=(v,b,cle,l)=>{for(const [o,i] of range(cle,l))habit(v,b,o,i);};

  // --- Ce qui n'appartient qu'à une maison ----------------------------------------------------------------------------------
  const PERRON={X:.72,l:1.58,h:1.02,fond:1.1,haut:3.8};
  // Les deux portes où l'on sonne (palier.js). VANTAIL : le battant dans le dessin de la porte de la villa, gauche, droite et haut, en part du dessin.
  // PORTAIL : les deux battants du hanok, leur place dans le mur et leur dessin dans la planche « murs-c » ; anneaux : ceux que l'on tire.
  const VANTAIL=[.215,.806,.158];
  const PORTAIL={u:[3.945,6.054],h:2.455,z:.16,bois:[1092,1520,202,236],anneaux:[[105,2190,15,27],[126,2190,16,27]]};
  // Un battant qui tourne vers l'intérieur, colonne par colonne. X, z : ses gonds. sens : 1 s'il part vers la droite. ouvert : de 0 à 1. colle : ce qui est fixé dessus, [boîte, distance aux gonds, h, largeur, hauteur].
  function battant(v,atlas,[x,y,w,q],X,z,l,h,t,sens,ouvert,colle=[]){
    const {c}=v,img=v.planche(atlas),a=ouvert*1.45,ou=s=>{const p=z+s*sin(a);return [vu(X+sens*s*Math.cos(a),p,v.eye),p];},n=max(3,min(26,ceil(abs(ou(l)[0]-ou(0)[0])/5)));
    const bande=(boite,s0,s1,b,T,i,m)=>{const [g,p]=ou(s0+(s1-s0)*i/m),[d,r]=ou(s0+(s1-s0)*(i+1)/m),Z=(p+r)/2,[bx,by,bw,bh]=boite,u=sens>0?i/m:1-(i+1)/m,haut=pied(b+T,Z);if(abs(d-g)>.05)c.drawImage(img,bx+bw*u,by,bw/m,bh,min(g,d)-.3,haut,abs(d-g)+.6,pied(b,Z)-haut);};
    for(let i=n-1;i>=0;i--)bande([x,y,w,q],0,l,h,t,i,n);
    for(const [boite,s,b,L,T] of colle)for(let i=0;i<3;i++)bande(boite,s,s+L,b,T,i,3);
    // Le battant se détourne du jour : il s'assombrit en s'ouvrant.
    const [g,p]=ou(0),[d,r]=ou(l);c.save();c.globalAlpha*=.34*ouvert;c.fillStyle='#1c1428';c.beginPath();c.moveTo(g,pied(h+t,p));c.lineTo(d,pied(h+t,r));c.lineTo(d,pied(h,r));c.lineTo(g,pied(h,p));c.closePath();c.fill();c.restore();
  }
  // Le portail du hanok, grand ouvert : la cour de sable et ses pas de pierre, la maison derrière, et les deux battants. Le mur se peint ensuite autour du passage.
  function trouee(v,b){
    const [a,d]=PORTAIL.u.map(u=>b.X+u),g=max(vu(a,0,v.eye),vu(a-.03,-.16,v.eye)),D=min(vu(d,0,v.eye),vu(d+.03,-.16,v.eye)),haut=max(pied(PORTAIL.h,0),pied(PORTAIL.h,-.12));
    return D>g?[g,haut,D-g,pied(0,0)-haut]:null;
  }
  function cour(v,b,ouvert){
    const r=trouee(v,b);if(!r)return;const {c}=v,{u,h,z,bois:[x,y,w,q],anneaux}=PORTAIL,[a,d]=u.map(n=>b.X+n),l=(d-a)/2;
    c.save();c.beginPath();c.rect(...r);c.clip();
    plat(v,a-3,d-a+6,0,0,MAISON.z,ton(v,[206,190,160],.94));plat(v,a-3,d-a+6,0,0,.5,'#1c1428',.16);plat(v,a-3,d-a+6,0,MAISON.z-.35,MAISON.z,'#1c1428',.2);
    for(const [i,p] of [.42,1.02,1.62,2.14].entries()){const X=(a+d)/2+(i%2?.09:-.07),px=vu(X,p,v.eye),e=k(p)*M,py=pied(0,p);c.fillStyle=ton(v,PIERRE,.72);c.beginPath();c.ellipse(px,py+1.4,.3*e,.052*e,0,0,7);c.fill();c.fillStyle=ton(v,PIERRE,.98);c.beginPath();c.ellipse(px,py,.3*e,.05*e,0,0,7);c.fill();}
    if(v.lueur>.04)eclaire(v,(a+d)/2,.9,1.6,1.5,'#ffd294',.36*v.lueur);
    battant(v,'murs-c',[x,y,w/2,q],a,z,l,0,h,1,ouvert,[[anneaux[0],.864,1.045,.155,.282]]);battant(v,'murs-c',[x+w/2,y,w/2,q],d,z,l,0,h,-1,ouvert,[[anneaux[1],.872,1.045,.164,.282]]);
    window.KoreaPalier.habitant(v,b,moteur);
    c.restore();
  }
  // Le mur du hanok sans son portail : tout le mur, sauf le passage.
  function autour(v,b,peint){
    const r=trouee(v,b),{c}=v;if(!r){peint();return;}
    c.save();c.beginPath();c.rect(v.gauche-60,-400,v.droite-v.gauche+120,1800);c.rect(...r);c.clip('evenodd');peint();c.restore();
  }
  const SEUIL={
    // La villa : un porche creusé dans le mur, sa porte au fond et sa lampe.
    villa(v,b){
      const {X:u,l,h,fond,haut}=PERRON,X=b.X+u-.02,Y=X+l+.04,{c}=v,brique=[142,72,58],ouvert=window.KoreaPalier?.ouverture('villa')||0;
      relief.quad(v,[[X,h,0],[Y,h,0],[Y,h,fond],[X,h,fond]],ton(v,PIERRE,.92),0);
      relief.quad(v,[[X,haut,0],[Y,haut,0],[Y,haut,fond],[X,haut,fond]],ton(v,[206,190,170],.66),0);
      for(const [Z,s] of [[X,1],[Y,-1]])if(relief.voit(v,[Z,.5],2,s,0,0))pan(v,'cotes','c-villa',[Z,Z],h,0,fond,haut-h,{face:s,part:s>0?[.02,.13]:[.98,.87],rang:[.1,.41],ombre:.3});
      if(!ouvert)face(v,X,h,Y-X,haut-h,fond,ton(v,brique,.8));
      if(planches.complements?.['porte-villa']){
        const x0=X+.02,z=fond-.02,L=Y-X-.04,T=haut-h-.02,[g,d,s]=VANTAIL;
        if(!ouvert)pose(v,'complements','porte-villa',x0,h,z,L,{t:T});
        else{
          // Monsieur Baek a ouvert : le battant tourne vers l'intérieur, son cadre et ses vitres de côté restent en place, et l'on voit son vrai salon.
          const [bx,by,bw,bh]=planches.complements['porte-villa'];
          battant(v,'complements',[bx+bw*g,by+bh*s,bw*(d-g),bh*(1-s)],x0+L*d,z,L*(d-g),h,T*(1-s),-1,ouvert);
          pose(v,'complements','porte-villa',x0,h,z,L*g,{t:T,part:[0,g]});pose(v,'complements','porte-villa',x0+L*d,h,z,L*(1-d),{t:T,part:[d,1]});
          pose(v,'complements','porte-villa',x0+L*g,h+T*(1-s),z,L*(d-g),{t:T*s,part:[g,d],rang:[0,s]});
          eclaire(v,X+l/2,h+.9,.5,1.1,'#ffcf8e',.34*ouvert*(.35+v.lueur));
        }
      }
      const x=vu(X+l/2,.6,v.eye),y=pied(haut-.05,.6);c.fillStyle=v.lueur>.3?'#fff2cc':ton(v,[238,230,214]);c.beginPath();c.ellipse(x,y,.16*k(.6)*M,.07*M,0,0,7);c.fill();
      eclaire(v,X+l/2,haut-.35,.7,1.2,'#ffcf8e',.12+.62*v.lueur);
    }
  };
  const DEVANT={
    // Le perron de Sodam : trois marches de pierre entre deux jardinières.
    gosiwon(v,b){marches(v,b.X+1.88,2.2,3,.17,.29,.02);nappe(v,b.X+3,-.95,1.5,'#ffcb8c',.5*v.lueur);},
    villa(v,b){const {X,l,h}=PERRON;marches(v,b.X+X,l,6,h/6,.25,.65);for(const u of [X-.3,X+l])muret(v,b.X+u,.3,1.28,-.92,.02);
      const {c}=v,x=vu(b.X+X+l/2,-.4,v.eye);if(v.lueur>.04)eclaire(v,b.X+X+l/2,.7,-.3,1.2,'#ffcb8c',.3*v.lueur);},
    apartments(v,b){dais(v,b,['marquise',1.42,2.98,1.1,[128,92,70]]);
      // Les deux noms sont posés sur la tranche de l'auvent : le coréen en lettres claires, le français dessous.
      if(plaques.naturalWidth&&!v.anonyme)auPlan(v,-1.105,c=>{const x=(b.X+3.4)*M,L=4.6*M,q=L/1080;c.globalAlpha*=1-DOUX*v.h.ombre;c.drawImage(clair(),x-L/2,LIGNE-3.385*M-39*q,L,78*q);c.drawImage(plaques,0,280,1080,56,x-L*.34,LIGNE-3.11*M-28*q*.68,L*.68,56*q*.68);});
      for(const u of [2.2,3,3.8,4.6]){const z=-.55,x=vu(b.X+u,z,v.eye),y=pied(2.97,z),{c}=v;c.fillStyle='#fff0cf';c.beginPath();c.ellipse(x,y,.07*M,.022*M,0,0,7);c.fill();eclaire(v,b.X+u,2.85,z,.7,'#ffd090',.14+.4*v.lueur);}},
    villaDais(v,b){dais(v,b,['linteau',.36,3.8,.75,[188,176,164]]);}
  };

  // --- Toute une maison, du fond vers nous -------------------------------------------------------------------------------------
  function maison(v,b){if(!visible(v,b))return;dedans(v,b);devant(v,b);}
  // coupe : les montants de la vitrine viendront avec la façade (sur téléphone, les pièces glissent derrière leur vitre, la façade a son calque).
  function dedans(v,b,coupe){
    // L'ombre du dedans : aucun jour ne passe entre une vitre et son cadre.
    if(!b.bas)face(v,b.X+.06,.02,b.l-.12,b.H-.12,0,'#1a1218');
    socle(v,b.X,b.l,0,.36,.8);
    // La vraie salle du rez-de-chaussée, vue par ses vitrines et sa porte.
    window.KoreaVitrines?.[b.id]?.peint(v,coupe&&'salle');
    const o=b.piece??={X:b.X,bas:0,l:b.l};for(const [z,q] of PIECES[b.id]||[])ville.chambre(v,{z},o,q);
    v.dedans?.(b);rideaux(v,b);
  }
  function devant(v,b){
    const {c}=v;if(v.calque)window.KoreaVitrines?.[b.id]?.peint(v,'cadre');
    pose1(v,b,'v-'+b.id,VITRINES[b.id]);v.vitrine?.(b);SEUIL[b.id]?.(v,b);
    enArt(v,c=>StreetGlass.calme.vitres(c,b.id,reflet(),v.gauche/ART,(v.droite-v.gauche)/ART,v.l));
    const murs=()=>{for(const [atlas,id,u,l] of b.murs)mur(v,atlas,id,b.X+u,0,0,l,9);},portail=b.id==='house'&&!v.anonyme&&window.KoreaPalier?.ouverture('house')||0;
    if(portail){cour(v,b,portail);autour(v,b,murs);}else murs();
    if(!v.anonyme){nom(v,b);plaquettes(v,b);}climatiseurs(v,b);
    if(b.id==='house')tuiles(v,b);else if(b.id==='villa'){DEVANT.villa(v,b);if(!v.anonyme)window.KoreaPalier?.habitant(v,b,moteur);DEVANT.villaDais(v,b);}else DEVANT[b.id]?.(v,b);
    for(const q of BALCONS[b.id]||[])balcon(v,b,q,()=>{pose1(v,b,'b-'+q[0]+q[2],q[2]>8?[]:SUR_BALCON[q[0]]);v.balcon?.(b,q);});
    for(const q of BALCONS[b.id]||[])if(q[2]<8)pose1(v,b,'d-'+q[0],DEBORDE[q[0]]);
    store(v,b);rives(v,b);pose1(v,b,'h-'+b.id,HABITS[b.id]);
  }
  // Le mur de la maison coréenne : son chaperon de tuiles et le petit toit de son portail.
  function tuiles(v,b){
    const m=mesures['couvre-mur'];if(m)for(const [a,d,part] of [[-.05,3.62,[0,.45]],[6.38,8.3,[.6,.84]]])pose(v,'rives','couvre-mur',b.X+a,b.H-.08,-.14,d-a,{t:.4,part});
    toiture(v,{X:b.X+3.5,l:3,mur:2.72,avant:[2.66,-.6],faite:[3.3,.12],arriere:.85,deborde:.32});
  }

  // Une maison seule, sans son nom : Tests/decors-calme-dedans.cjs en fait les maisons d'en face, que l'on voit de l'intérieur des boutiques.
  function portrait(v,id){const b=lieu[id],w={...v,anonyme:true,ecrans:[]};dessus(w,b);maison(w,b);}

  // Ce que la vitre reflète : les maisons d'en face, dessinées une fois avec les mêmes murs.
  let miroir=null;
  function reflet(){
    if(miroir)return miroir;const c=toile(2172,588),e=588/8.9;let x=0;
    for(const b of [lieu.stationery,lieu.gosiwon,lieu['local-restaurant'],lieu.furniture,lieu.flowers,lieu.realty])for(const [atlas,id,,l] of b.murs){const box=planches[atlas]?.[id],m=mesures[id];if(!box||!images[atlas]?.naturalWidth)return c.canvas;c.fillStyle='#4a3b3a';c.fillRect(x+4,588-b.H*e+6,l*e-8,b.H*e-6);c.drawImage(images[atlas],...box,x,588-(m[1]+m[3])*e,m[2]*e,m[3]*e);x+=(l+1.1)*e;}
    return miroir=c.canvas;
  }

  // --- Les murs de côté et les toits ----------------------------------------------------------------------------------------------
  const HAUTES=BATIMENTS.filter(b=>!b.bas);
  function flancs(v){
    for(const [i,b] of HAUTES.entries()){
      if(loin(v,...place(v,b)))continue;gouttieres(v,b);
      for(const [s,voisin] of [[-1,HAUTES[i-1]],[1,HAUTES[i+1]]]){
        const X=s<0?b.X+.02:b.X+b.l-.02,bord=voisin&&vu(s<0?voisin.X+voisin.l:voisin.X,0,v.eye),libre=!voisin||b.H>voisin.H+.25;
        // Entre deux façades, on ne voit le côté que dans la fente. S'il dépasse du voisin, on le voit aussi au-dessus de son toit.
        flanc(v,b.cote,X,s,0,P,0,b.H,{entre:libre?undefined:s<0?[bord-2,vu(X,0,v.eye)+2]:[vu(X,0,v.eye)-2,bord+2]});
      }
    }
  }
  // Sur les toits plats, ce que l'on voit de la rue : une chambre de toit, du linge, une citerne.
  const TOITS={'local-market':[['toit-chambre',.9,3],['toit-antenne',5.2,2.4]],gym:[['toit-sortie',4.6,3]],flowers:[['toit-bleu',5.4,3]],villa:[['toit-etendage',.5,1.8],['toit-jarres',2.4,1.6]],gosiwon:[]};
  const DESSUS={
    stationery:b=>({X:b.X,l:b.l,mur:6.72,avant:[6.68,-.55],faite:[9.7,4],arriere:P,cote:b.cote}),
    'local-restaurant':b=>({X:b.X,l:b.l,mur:7.05,avant:[7.02,-.6],faite:[9.9,4],arriere:P,cote:b.cote})
  };
  function dessus(v,b){
    for(const [id,u,z] of TOITS[b.id]||[]){
      const m=mesures[id];if(!m)continue;pose(v,'toits',id,b.X+u,b.H,z,m[0]);
      // La nuit, le ciel n'est plus bleu dans la fenêtre de la chambre de toit.
      if(id==='toit-chambre'&&v.h.ombre>.02)for(const [g,d] of [[.507,.678],[.704,.879]])face(v,b.X+u+g*m[0],b.H+1.05,(d-g)*m[0],.89,z,'#141c42',.84*v.h.ombre);
    }
    const o=DESSUS[b.id];if(o)toiture(v,o(b));
  }
  // Un toit est peint à chaque image, sur téléphone aussi : gardé, son débord flotterait à côté de la maison.
  function hanok(v){
    const o=MAISON;if(loin(v,vu(o.X-1,o.z,v.eye),vu(o.X+o.l+1,o.z,v.eye)))return;
    for(const s of [-1,1])flanc(v,o.cote,s<0?o.X+.02:o.X+o.l-.02,s,o.z,P,0,o.H);
    face(v,o.X+.1,.1,o.l-.2,o.H-.2,o.z,ton(v,[150,112,80],.5));
    // Derrière les croisillons de papier, seulement de la lumière.
    for(const [a,d,h,t] of [[1.855,3.745,4.18,1.33],[4.99,6.39,4.18,1.33],[.9,5.87,.39,2.2]]){face(v,o.X+a,h,d-a,t,o.z+.1,ton(v,[244,226,190],.92));if(v.lueur>.02)face(v,o.X+a,h,d-a,t,o.z+.1,'#ffd694',.62*v.lueur*(a>4?.35:1));}
    mur(v,'murs-c','r-maison',o.X,o.z,0,o.l,6.7);
    toiture(v,{X:o.X,l:o.l,mur:6.2,avant:[6.12,o.z-.65],faite:[8.6,6],arriere:9.6,z:o.z,deborde:.4,cote:o.cote});
    if(v.lueur>.04){eclaire(v,o.X+2.8,4.8,o.z-.1,1.7,'#ffd294',.42*v.lueur);}
  }

  // --- Entre les maisons -----------------------------------------------------------------------------------------------------------
  // [planche, dessin, X (milieu), z, taille, miroir, h]. L'entrée du parc (AXE) reste libre.
  const ENTRE=[
    ['massifs','murette',.1,.5,.86],['massifs','azalees',.7,1.1,.9],['massifs','hortensias',-.9,1.3,1],
    ['massifs','murette',7.36,.7,.22],['massifs','spiree',7.36,1.4,.5],['massifs','azalees',15.02,1.7,.5],['massifs','hortensias',14.98,.62,.46],
    ['massifs','murette',42.75,.5,.93],['massifs','azalees',42.1,1.1,.95],['massifs','hortensias',43.5,1.25,.92],['massifs','spiree',42.9,2.6,1.1],['massifs','azalees-mauves',41.7,2.4,1],
    ['massifs','murette',54,.5,.72],['massifs','murette',56.15,.5,.68],['massifs','hortensias',53.7,1.1,.95],['massifs','azalees',55.1,1.2,1],['massifs','spiree',56.5,1.15,.8],['massifs','azalees-mauves',54.6,2.6,1.1],
    // L'entrée du parc : à gauche, le banc entre deux massifs ; à droite, une jardinière. Une lampe de chaque côté de l'allée.
    ['massifs','azalees',66.2,2,.9,0,.55],['massifs','hortensias',67.45,2.1,.84,0,.5],['massifs','spiree',66.95,2.3,.8,0,.5],['parc','banc',66.85,.1,1],['parc','lampadaire',65.78,.95,1],['parc','borne-basse',68.32,.25,1],
    ['parc','borne-basse',72.16,.25,1],['parc','lampadaire',72.62,.95,1],['massifs','murette',72.8,1.4,.36],['massifs','spiree',72.85,1.9,.6],['pots','muret-fleuri',72.8,.35,.52],
    ['massifs','bambous',81.26,1.6,.62],['massifs','azalees',81.2,.62,.58],['massifs','bambous',89.05,1.9,.46],['massifs','hortensias',89.03,.66,.44],
    ['massifs','bambous',103.5,1.5,1],['massifs','bambous',101.9,1.2,.86,1],['massifs','azalees',95.8,.7,1.3,0,1.35],['massifs','hortensias',97.4,.7,1.2,0,1.32],['massifs','azalees-mauves',102.6,.6,1.2,1,1.6]
  ];
  // Un arbre dans chaque vide. Ses branches restent entre les deux murs (arbres-relief.js).
  const VIDES=[{e:'magnolia',tronc:'tronc-magnolia',X:42.7,z:3.4,haut:5.6,bas:2,rx:1.35,rz:1.2,n:20,taille:1,gauche:41.4,droite:44.1},{e:'prune',tronc:'tronc-prune',planche:'arbres-bas',X:55,z:3.2,haut:6,bas:2,rx:2,rz:1.4,n:24,taille:1.15,gauche:53,droite:57.1},
    {e:'pin',tronc:'tronc-pin1',planche:'arbres-bas',X:95.9,z:1.3,haut:4.9,bas:2.5,rx:1.7,rz:.7,n:15,taille:1,devant:.5},{e:'cerisier',tronc:'tronc2',X:-1.4,z:2.8,haut:6.6,bas:2.3,rx:2.3,rz:1.5,n:24,taille:1.3,droite:1.3}];
  const ARBRES=VIDES.map((o,i)=>parc.plante?.(o,i,'vide')).filter(Boolean);
  function objet(v,[atlas,id,X,z,q=1,miroir,h=0]){parc.objet(v,[atlas,id,X,z,q,!!miroir,h]);}
  // Au pied des murs, l'herbe reste dans l'ombre ; une bordure de pierre la sépare du trottoir. L'allée du parc reste nue.
  const PELOUSES=HAUTES.slice(1).flatMap((b,i)=>{const a=HAUTES[i].X+HAUTES[i].l,d=b.X;return a<AXE&&d>AXE?[[a,68.4,1,0],[72.08,d,0,1]]:[[a,d,1,1]];});
  function pelouses(v){
    const nuit=1-.45*v.h.ombre;
    for(const [a,d,g,r] of PELOUSES){
      if(loin(v,vu(a,0,v.eye)-60,vu(d,0,v.eye)+60))continue;const l=d-a;
      for(const [q,f] of [[.16,.2],[.36,.16],[.7,.12]]){const w=min(q,l/2);if(g)plat(v,a,w,0,0,P,'#12281f',f*nuit);if(r)plat(v,d-w,w,0,0,P,'#12281f',f*nuit);}
      plat(v,a,l,0,-.02,.13,ton(v,[196,188,180]));plat(v,a,l,0,.13,.2,ton(v,[70,92,58]),.55);
    }
  }
  function entre(v){
    pelouses(v);
    const file=[...ENTRE.map(o=>[o[3],()=>objet(v,o)]),...ARBRES.map(o=>[o.z,()=>parc.arbre(v,o)]),[MAISON.z,()=>hanok(v)],...v.entree?[[.09,()=>v.entree()]]:[]];
    file.push([1.3,()=>{pose(v,'massifs','murette',65.62,0,1.3,2.66,{t:.84});
      // Le nom du parc est sur deux poteaux, au-dessus du banc : ceux qui s'y assoient ne le cachent pas.
      const bois=ton(v,[96,62,46]),clair=ton(v,[142,98,70]);for(const X of [66.3,67.98]){barre(v,[[X,.5,1.42],[X,2.02,1.42]],bois,.1);barre(v,[[X-.025,.5,1.41],[X-.025,2,1.41]],clair,.03);}
      pose(v,'parc','panneau-parc',66.02,1.43,1.4,2.24);}]);
    for(const [,peint] of file.sort((a,b)=>b[0]-a[0]))peint();
  }

  // Le poteau de l'entrée de la rue : il est planté au bord du trottoir, plus près de nous que Hana.
  const POTEAU={x:64,y:918};
  // devant : le poteau est repeint par-dessus Hana et les passants, avec la lumière de sa lampe.
  function poteau(v,devant=false){
    const m=mesures['poteau-lampe'],box=planches.poteaux?.['poteau-lampe'];if(!m||!box||v.gauche>POTEAU.x+170)return;const {c}=v,z=-3.3,e=k(z)*M,l=m[0]*e,t=m[1]*e,{x,y}=POTEAU;
    if(!devant){c.save();c.globalAlpha=.34;c.fillStyle='#1b1e33';c.beginPath();c.ellipse(x,y+1,.3*e,.05*e,0,0,7);c.fill();c.restore();}
    c.drawImage(v.planche('poteaux'),...box,x-(m[2]??.77)*e,y-t,l,t);
    if(devant&&v.lueur>.02){c.save();c.globalCompositeOperation='screen';for(const [r,t,encre,f] of [[.95,.95,'#ffcb86',.72],[.3,.44,'#ffe3b0',.95],[.17,.3,'#fff6dc',.9]])HongdaeWeather.halo(c,x+.45*e,y-4.26*e,r*e,t*e,encre,f*v.lueur);c.restore();}
  }

  // --- Toute la rue --------------------------------------------------------------------------------------------------------------------
  // apres(w) : ce que la rue pose devant les maisons sans que cela bouge (lampes, arrêt du bus, bornes). habite(w) : rend les habitants à une vue.
  function peint(v,{apres,habite}={}){
    const pres=(a,b)=>abs(monde(b.X+b.l/2)-v.eye)-abs(monde(a.X+a.l/2)-v.eye);
    const fond=w=>{flancs(w);for(const b of BATIMENTS.filter(b=>!loin(w,...place(w,b))).sort(pres))dessus(w,b);entre(w);},maisons=w=>BATIMENTS.filter(b=>visible(w,b)).sort(pres);
    sol(v);
    if(!window.KoreaCalques?.actif){fond(v);for(const b of maisons(v))maison(v,b);return;}
    // Sur téléphone : ce qui est entre les maisons et les pièces sont posés à chaque image, puis les façades ont leur calque. Quand une porte s'ouvre, sa façade suit à chaque image.
    const ouvre=window.KoreaPalier?.etat.lieu;
    fond(v);
    for(const b of maisons(v))dedans(v,b,true);
    moteur.calque(v,'rc-facades',{k:1,ecart:.05,repos:.09,cle:ouvre?'porte'+window.KoreaCalques.tour:''},w=>{habite?.(w);for(const b of maisons(w))devant(w,b);apres?.(w);});
  }
  return {moteur,planches,BATIMENTS,lieu,MAISON,VITRES,PIECES,HABITS,VITRINES,BALCONS,ENTRE,ARBRES,NOMS,POINT,P,RANGS,pret,resources,peint,portrait,poteau,sol,enArt,auSol};
})();
