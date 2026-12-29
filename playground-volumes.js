// Les volumes du Playground : les ateliers colorés et leur cadre blanc, les maisonnettes, le centre de création, les toilettes, la tour aux triangles,
// l'escalier et ses terrasses, la scène et sa toile, la pergola, l'arbre rond, les bancs.
// Chaque chose a un devant, des côtés, un dessus ou un dessous, à sa vraie distance. Rien n'est peint à plat : ce que l'on découvre en marchant est calculé.
// Tout est en mètres, avec la règle de metres.js. Le plan est dans playground.js. Les dessins de Codex sont dans 06_Contributions/Decors/Hongdae-Playground/Pieces (parc-…).
(() => {
  'use strict';
  const {min,max,abs,ceil,round,sin,cos,hypot,PI}=Math;
  // fige : garde le dessin de ce qui ne bouge pas (volumes.js). chambre : la vraie pièce derrière une vitre (ville-relief.js).
  window.KoreaPlaygroundVolumes=(moteur,relief,{planches,mesures,reliefs,fige,chambre})=>{
    const {METRE:M,MILIEU,OEIL,k,pied,vu,loin,pose,bande,face,barre,plat,ombre,socle,eclaire,nappe,ton,vent,calme,hasard}=moteur,{quad,voit}=relief,teinte=(v,encre,f=1)=>relief.teinte(v,encre,f);
    const BLANC=[246,242,233],ZINC=[186,192,204],ROSE=[222,70,142],FER=[70,72,82],PIERRE=[166,162,166],BOIS=[164,60,48];
    // Un mur tourné vers la gauche se lit du fond vers nous : son dessin se pose donc à l'envers. Sinon, chaque tranche est retournée et le trait devient une scie.
    const pan=(v,atlas,nom,X,h,z0,z1,t,o)=>{const p=o.part||[0,1];moteur.pan(v,atlas,nom,X,h,z0,z1,t,o.face<0&&p[0]<p[1]?{...o,part:[p[1],p[0]]}:o);};
    const oeil=v=>(v.eye-MILIEU)/M,dehors=(v,X0,X1,z0,z1=z0)=>loin(v,min(vu(X0,z0,v.eye),vu(X0,z1,v.eye)),max(vu(X1,z0,v.eye),vu(X1,z1,v.eye)));

    // --- Les morceaux communs ---------------------------------------------------------------------------------
    // Une boîte pleine : on n'en dessine que les faces tournées vers l'œil. p : sa profondeur. f : plus claire ou plus sombre.
    function boite(v,X,h,z,l,t,p,encre,{trait=.32,f=1,devant=true}={}){
      const F=z+p,e=oeil(v);if(dehors(v,X,X+l,z,F))return;
      if(e<X)quad(v,[[X,h,z],[X,h+t,z],[X,h+t,F],[X,h,F]],teinte(v,encre,.8*f),trait);
      if(e>X+l)quad(v,[[X+l,h,z],[X+l,h+t,z],[X+l,h+t,F],[X+l,h,F]],teinte(v,encre,.68*f),trait);
      if(h+t<OEIL)quad(v,[[X,h+t,z],[X+l,h+t,z],[X+l,h+t,F],[X,h+t,F]],teinte(v,encre,1.12*f),trait);
      if(h>OEIL)quad(v,[[X,h,z],[X+l,h,z],[X+l,h,F],[X,h,F]],teinte(v,encre,.5*f),trait);
      if(devant)quad(v,[[X,h,z],[X+l,h,z],[X+l,h+t,z],[X,h+t,z]],teinte(v,encre,f),trait);
    }
    // Un mur de côté dans la vraie matière du bâtiment. s : -1 s'il regarde vers la gauche, 1 vers la droite. de : la hauteur où commence le dessin.
    // sol : [z, h], à partir de z le terrain monte jusqu'à h : le bas du mur est sous terre.
    const LC=2.66,HC=4.46;
    function cote(v,nom,X,s,h,z0,z1,t,{de=0,ombre=s<0?.1:.24,sol}={}){
      if(s<0?oeil(v)>=X:oeil(v)<=X)return;
      if(sol&&sol[0]<z1&&sol[1]>h){const [zs,hs]=sol;cote(v,nom,X,s,hs,zs,z1,h+t-hs,{de:de+hs-h,ombre});z1=zs;}
      const e=max(1,(de+t)/HC),L=LC*e,rang=[1-(de+t)/HC/e,1-de/HC/e];
      for(let i=ceil((z1-z0)/L-.001)-1;i>=0;i--){
        const a=z0+i*L,b=min(z1,a+L);pan(v,'cotes',nom,[X,X],h,a,b,t,{face:s,part:[0,(b-a)/L],rang,ombre});
        if(i&&/pierre|zinc/.test(nom)){const {c}=v;c.save();c.strokeStyle='rgba(24,22,36,.5)';c.lineWidth=1;c.beginPath();c.moveTo(vu(X,a,v.eye),pied(h,a));c.lineTo(vu(X,a,v.eye),pied(h+t,a));c.stroke();c.restore();}
      }
    }
    // Un mur de face avec ses portes et ses fenêtres en creux.
    function facade(v,atlas,nom,X,b,z,l,t){
      relief.mur(v,relief.cadre({A:[X-.5,z],B:[X+l+.5,z],x:[-.5,l+.5],h:[0,t+.02],bas:b,dessin:[0,0,l,t]}),atlas,nom,()=>pose(v,atlas,nom,X,b,z,l,{t}));
    }
    // Un nom, une figure : le dessin découpé, avec son épaisseur. d : son avancée. ep : l'épaisseur part de là.
    function lettres(v,nom,X,h,z,l,{d=.1,ep=0,encre=[150,156,174]}={}){
      const box=planches.lettrage?.[nom];if(!box)return;const t=l*box[3]/box[2],cle='lettres@'+nom+l;
      reliefs[cle]??=[{t:'f',r:[0,0,l,t],s:box,d,ep,e:encre}];
      relief.mur(v,relief.cadre({A:[X-.3,z],B:[X+l+.3,z],x:[-.3,l+.3],h:[-.1,t+.1],bas:h-.1}),'lettrage',cle,()=>{},'objets');
    }
    const chemin=(v,points,z)=>{const {c}=v;for(const [i,[X,h]] of points.entries())c[i?'lineTo':'moveTo'](vu(X,z,v.eye),pied(h,z));c.closePath();};

    // --- Les ateliers et leur cadre blanc --------------------------------------------------------------------------
    // Un contour arrondi. coins : [x, h, rayon], du bas gauche en montant, dans le sens des aiguilles d'une montre.
    function arrondi(coins,n=6){
      const l=[];coins.forEach(([x,h,r],i)=>{
        const a=coins.at(i-1),b=coins[(i+1)%coins.length],vers=([p,q])=>{const L=hypot(p-x,q-h);return [(p-x)/L*r,(q-h)/L*r];},[ax,ah]=vers(a),[bx,bh]=vers(b);
        for(let j=0;j<=n;j++){const u=j/n,p=(1-u)*(1-u),q=u*u;l.push([x+ax*p+bx*q,h+ah*p+bh*q]);}
      });return l;
    }
    // Le même contour, resserré de e.
    function retrait(coins,e){
      const n=coins.length,droites=coins.map(([x,h],i)=>{const [X,H]=coins[(i+1)%n],L=hypot(X-x,H-h),nx=(H-h)/L,nh=-(X-x)/L;return [x+nx*e,h+nh*e,(X-x)/L,(H-h)/L];});
      return coins.map(([,,r],i)=>{const [x,h,a,b]=droites[(i+n-1)%n],[X,H,p,q]=droites[i],D=a*q-b*p,u=((X-x)*q-(H-h)*p)/D;return [x+a*u,h+b*u,max(.05,r-e*.85)];});
    }
    const EVASE=[[.32,0,.3],[0,2.66,.62],[4.4,3.1,.62],[4.06,0,.3]],DROIT=[[0,0,.24],[0,2.8,.72],[3.4,2.8,.72],[3.4,0,.24]];
    // anneau : la couleur du cadre. pieces : ce que l'on voit derrière chaque vitre, avec les mesures de ville-relief.js.
    const LUMIERE={cote:[214,206,196],plafond:[206,198,188],sol:[176,170,166]};
    const ATELIERS={
      orange:{coins:EVASE,cote:'c-orange',teinte:[222,98,36],anneau:BLANC,pieces:[{salle:'s-peinture',vue:[1.75,.45,.96,2.2],de:.4,a:4,bas:.1,haut:2.75,...LUMIERE,quoi:[['l-jaune',2.25,.7],['m-cerisiers',2.5,1.05],['m-tabouret',1.95,.8]]}]},
      // L'atelier rose est le miroir de l'orange : son cadre monte vers la gauche.
      rose:{coins:[[.34,0,.3],[0,3.1,.62],[4.4,2.66,.62],[4.08,0,.3]],cote:'c-rose',teinte:[214,64,132],anneau:BLANC,pieces:[{salle:'s-ceramique',vue:[1.65,-.02,1.1,2.42],de:.4,a:4,bas:.02,haut:2.7,...LUMIERE,quoi:[['l-blanche',2.2,.7],['m-tour',2.35,.95]]}]},
      jaune:{coins:DROIT,cote:'c-jaune',teinte:[246,184,34],anneau:BLANC,pieces:[{salle:'s-dessin',vue:[.38,-.02,2.68,2.24],de:.25,a:3.15,bas:.02,haut:2.5,...LUMIERE,quoi:[['l-jaune',1.75,.7],['l-jaune',2.75,.7],['m-portrait',2.75,1],['m-tabouret',2.05,.75]]}]},
      vert:{coins:DROIT,cote:'c-vert',teinte:[62,142,48],anneau:[247,199,62],pieces:[{salle:'s-plantes',vue:[.36,-.02,2.72,2.24],de:.25,a:3.15,bas:.02,haut:2.5,...LUMIERE,quoi:[['l-blanche',1.75,.7],['l-blanche',2.75,.7],['m-plante',2.62,.9],['m-rouleaux',1.75,1.1]]}]}
    };
    for(const o of Object.values(ATELIERS)){o.bord=arrondi(o.coins);o.jour=arrondi(retrait(o.coins,.17));o.corps=arrondi(retrait(o.coins,.09).map(([x,h,r],i)=>o.coins[i][1]?[x,h,r]:[x,.01,.04]));}
    const CADRE=.36,JOUES=.32; // le mur coloré est en retrait de CADRE ; le cadre blanc a JOUES d'épaisseur
    // [nom, X, h du terrain, z, largeur, hauteur, profondeur, sol]
    function peintAtelier(v,[nom,X,b,z,l,t,p,sol]){
      const A=ATELIERS[nom],{c}=v,fond=z+p,za=z+CADRE,zc=z+JOUES,place=([x,h])=>[X+x,b+h];
      const tour=(points,z0,z1,sens,peint)=>{for(let i=0;i<points.length;i++){const P=place(points[i]),Q=place(points[(i+1)%points.length]),dx=Q[0]-P[0],dh=Q[1]-P[1],L=hypot(dx,dh);if(L<.002)continue;const nx=dh/L*sens,nh=-dx/L*sens;if(voit(v,[P[0],z0],P[1],nx,nh,0))peint(P,Q,nx,nh,L);}};
      // Le corps de l'atelier, derrière le cadre : ses lames continuent sur les côtés.
      tour(A.corps,zc-.05,fond,-1,(P,Q,nx,nh,L)=>{
        if(L>1&&abs(nx)>.9){
          const [B,H]=P[1]<Q[1]?[P,Q]:[Q,P],q=(H[0]-B[0])/(H[1]-B[1]),y0=pied(B[1],(zc+fond)/2);
          c.save();c.transform(1,0,-q,1,q*y0,0);cote(v,A.cote,B[0],nx<0?-1:1,B[1],zc-.05,fond,H[1]-B[1],{de:B[1]-b,sol});c.restore();
        }else if(max(P[1],Q[1])>b+.4)quad(v,[[...P,zc-.05],[...Q,zc-.05],[...Q,fond],[...P,fond]],teinte(v,A.teinte,nh<0?.5:(nx<0?.93:.8)+.12*nh),nh>.96?.25:0);
      });
      // Le dehors du cadre.
      tour(A.bord,z,zc,-1,(P,Q,nx,nh)=>quad(v,[[...P,z],[...Q,z],[...Q,zc],[...P,zc]],teinte(v,A.anneau,nh<-.3?.56:.8+.22*max(0,nh)-(nx>0?.08:0)),0));
      // Dans le cadre : la pièce, le mur coloré, puis l'épaisseur du cadre.
      c.save();c.beginPath();chemin(v,A.jour.map(place),z);c.clip();
      for(const q of A.pieces)chambre(v,{z:za},A.lieu??={X,bas:b},Object.assign(q,{atlas:'salles',p:p-CADRE-.12}));
      facade(v,'ateliers',nom,X,b,za,l,t);
      const y0=pied(b+t,za),y1=pied(b+t-.75,za),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(36,18,40,.42)');g.addColorStop(.45,'rgba(36,18,40,.2)');g.addColorStop(1,'rgba(36,18,40,0)');c.fillStyle=g;c.fillRect(vu(X,za,v.eye)-9,y0-9,l*k(za)*M+18,y1-y0+9);
      tour(A.jour,z,za,1,(P,Q,nx,nh)=>quad(v,[[...P,z],[...Q,z],[...Q,za+.01],[...P,za+.01]],teinte(v,A.anneau,nh>.3?.98:nh<-.3?.6:.76+.06*nx),0));
      c.restore();
      // Le devant du cadre, un peu bombé : une lumière en haut, une ombre fine au bord.
      const haut=pied(b+t,z),bas=pied(b,z),d=c.createLinearGradient(0,haut,0,bas);d.addColorStop(0,teinte(v,A.anneau,1.05));d.addColorStop(.5,teinte(v,A.anneau,1));d.addColorStop(1,teinte(v,A.anneau,.9));
      c.fillStyle=d;c.beginPath();chemin(v,A.bord.map(place),z);chemin(v,A.jour.map(place),z);c.fill('evenodd');
      c.save();c.lineJoin='round';const trait=(l,encre,w,a)=>{c.globalAlpha=a;c.strokeStyle=encre;c.lineWidth=w;c.beginPath();chemin(v,l.map(place),z);c.stroke();};
      A.clair??=arrondi(retrait(A.coins,.06));trait(A.clair,'#ffffff',2.4,.5*(1-.7*v.h.ombre));trait(A.bord,'#2a1a2c',1.2,.5);trait(A.jour,'#2a1a2c',1.2,.5);c.restore();
    }
    function atelier(v,o){
      const [nom,X,b,z,l,t,p]=o;if(dehors(v,X-.1,X+l+.1,z,z+p))return;
      socle(v,X+.2,l-.4,z,.5,.5,b);fige(v,'atelier-'+nom,X-2.5,z,b-.06,l+5,t+.2,w=>peintAtelier(w,o));
      if(v.lueur>.02){eclaire(v,X+l*.55,b+1.35,z,2,'#ffc88f',.26*v.lueur);nappe(v,X+l*.55,z-.45,1.9,'#ffc88f',.3*v.lueur,b);}
    }

    // --- Les maisonnettes à pignon ------------------------------------------------------------------------------------
    const MAISONS={
      bleue:{cote:'c-bleu',salle:'s-gravure',quoi:[['l-blanche',.95,.8],['l-blanche',2.05,.8],['m-table',1.95,1.5],['m-tabouret',1.1,.9]]},
      ocre:{cote:'c-orange',salle:'s-peinture',quoi:[['l-jaune',.95,.8],['l-jaune',2.05,.8],['m-cerisiers',2.05,1.2],['m-tabouret',1.35,.95]]}
    };
    const MUR=2.12,FAITE=3,PENTE=(FAITE-MUR)/1.5,DEVANT=.22,LARGE=.17,EP=.13;
    // Un pan de toit en zinc : deux rampants, leurs joints debout, et l'épaisseur au bord. a, b : [x, h] du bas et du haut.
    function versant(v,A,B,z0,z1,joints=.45){
      const dx=B[0]-A[0],dh=B[1]-A[1],s=dx>0?-1:1;if(!voit(v,[A[0],z0],A[1],s*abs(dh),abs(dx),0))return;
      const {c}=v,P=(u,z)=>[vu(A[0]+dx*u,z,v.eye),pied(A[1]+dh*u,z)],g=c.createLinearGradient(...P(0,z0),...P(1,z0));g.addColorStop(0,teinte(v,ZINC,.94));g.addColorStop(1,teinte(v,ZINC,1.12));
      quad(v,[[...A,z0],[...B,z0],[...B,z1],[...A,z1]],g,.4);
      c.save();c.lineWidth=1;for(const [d,encre] of [[0,teinte(v,ZINC,.62)],[.04,teinte(v,ZINC,1.26)]]){c.strokeStyle=encre;c.beginPath();for(let z=z0+joints/2;z<z1-.05;z+=joints){c.moveTo(...P(0,z+d));c.lineTo(...P(1,z+d));}c.stroke();}c.restore();
    }
    function peintMaison(v,nom,X,b,z,p){
      const D=MAISONS[nom],F=z+p,bas=MUR-PENTE*LARGE,m=X+1.5,e=oeil(v);
      for(const s of [-1,1]){
        const x=s<0?X:X+3,r=x+s*LARGE;if(s<0?e>=x:e<=x)continue;
        cote(v,D.cote,x,s,b,z,F,MUR);
        // Sous le débord du toit, puis sa rive basse.
        quad(v,[[r,b+bas,z-DEVANT],[x,b+MUR,z-DEVANT],[x,b+MUR,F+.12],[r,b+bas,F+.12]],teinte(v,BLANC,.46),0);
        quad(v,[[r,b+bas,z-DEVANT],[r,b+bas+EP,z-DEVANT],[r,b+bas+EP,F+.12],[r,b+bas,F+.12]],teinte(v,BLANC,s<0?.86:.74),.3);
      }
      for(const s of [-1,1])versant(v,[m+s*(1.5+LARGE),b+bas+EP],[m,b+FAITE+EP],z-DEVANT,F+.12);
      chambre(v,{z},D[X+'/'+z]??={X,bas:b},D.piece??={salle:D.salle,atlas:'salles',vue:[.68,-.02,1.64,2.92],de:.12,a:2.88,bas:.02,haut:2.96,p:p-.15,...LUMIERE,quoi:D.quoi});
      facade(v,'maisonnettes',nom,X,b,z,3,3);
      // Le débord du toit devant le pignon : son dessous dans l'ombre, puis la planche de rive blanche.
      const G=[X-LARGE,b+bas],T=[m,b+FAITE],R=[X+3+LARGE,b+bas];
      for(const [P,Q] of [[G,T],[T,R]])quad(v,[[...P,z-DEVANT],[...Q,z-DEVANT],[...Q,z],[...P,z]],teinte(v,BLANC,.52),0);
      const {c}=v,y=pied(b+FAITE+EP,z-DEVANT),y1=pied(b+bas,z-DEVANT),g=c.createLinearGradient(0,y,0,y1);g.addColorStop(0,teinte(v,BLANC,1.05));g.addColorStop(1,teinte(v,BLANC,.94));
      quad(v,[G,T,R,[R[0],R[1]+EP],[T[0],T[1]+EP],[G[0],G[1]+EP]].map(q=>[...q,z-DEVANT]),g,.45);
      boite(v,X+.6,b,z-.34,1.8,.07,.34,PIERRE,{f:1.1});
    }
    function maison(v,nom,X,b,z,p=2.6){
      if(dehors(v,X-.4,X+3.4,z-DEVANT,z+p+.12))return;if(b<OEIL)socle(v,X,3,z-.1,.45,.7,b);
      fige(v,'maison-'+nom+z,X-2.7,z,b-.05,8.4,3.35,w=>peintMaison(w,nom,X,b,z,p));
      if(v.lueur>.02){eclaire(v,X+1.5,b+1.2,z,1.9,'#ffc88f',.3*v.lueur);if(b<OEIL)nappe(v,X+1.5,z-.8,1.9,'#ffc88f',.46*v.lueur,b);}
    }

    // --- Le centre de création --------------------------------------------------------------------------------------------
    // Rez-de-chaussée : la salle d'exposition. À l'étage : l'atelier partagé, où mène le vrai escalier de gauche.
    const CENTRE={l:8.5,t:5,p:5.6,vide:[.3,1.75],cage:5.1,n:16,marche:.17,giron:.28};
    const SALLES=[
      {salle:'s-galerie',vue:[2.8,-.02,5.2,2.24],de:2.05,a:8.2,bas:0,haut:2.62,p:4.4,cote:[214,210,206],plafond:[196,192,190],sol:[150,146,150],spots:[3,4.4,5.8,7.2].flatMap(x=>[[x,1],[x,2.8]]),quoi:[['m-sculpture',5.75,1.5],['m-sculpture',7.6,2.2]]},
      {salle:'s-peinture',vue:[2.7,2.76,5.3,1.18],de:2.05,a:8.2,bas:2.72,haut:4.2,p:4.4,...LUMIERE,quoi:[['l-jaune',3.3,1],['l-jaune',5.8,1],['l-jaune',7.3,1],['m-casiers',4.7,3]]}
    ];
    function peintCentre(v,X,b,z){
      const {l,t,p,vide:[x0,x1],cage,n,marche,giron}=CENTRE,F=z+p,{c}=v,band=4.25;
      for(const s of [-1,1]){const x=s<0?X:X+l;cote(v,'c-pierre',x,s,b,z,F,band);cote(v,'c-rouge',x,s,b+band,z-.3,F,t-band,{ombre:s<0?.16:.3});}
      // La cage de l'escalier : on y voit monter les marches jusqu'à la porte de l'atelier.
      const g=vu(X+x0,z,v.eye),d=vu(X+x1,z,v.eye);
      if(!loin(v,g,d)){
        c.save();c.beginPath();c.rect(g-.5,pied(b+band,z)-1,d-g+1,(pied(b,z)-pied(b+band,z))+2);c.clip();
        const L=x1-x0,H=n*marche,fond=z+cage,Z=i=>z+.35+i*giron;
        face(v,X+x0,b,L,band+1,fond+.01,teinte(v,[132,58,40],.8));pose(v,'cotes','c-porte',X+x0,b+H,fond,L,{t:2.32,part:[.5-L/LC/2,.5+L/LC/2],rang:[1-2.32/HC,1]});
        for(const [x,s] of [[X+x0,1],[X+x1,-1]])cote(v,'c-pierre',x,s,b,z,fond,HC-.06,{ombre:.3});
        quad(v,[[X+x0,b+HC-.1,z],[X+x1,b+HC-.1,z],[X+x1,b+HC-.1,fond],[X+x0,b+HC-.1,fond]],teinte(v,[196,40,34],.42),0);
        plat(v,X+x0,L,b+H,Z(n),fond,teinte(v,PIERRE,1.05));
        for(let i=n-1;i>=0;i--){
          if(b+(i+1)*marche<OEIL)plat(v,X+x0,L,b+(i+1)*marche,Z(i),Z(i+1)+.02,teinte(v,PIERRE,1.12-.012*i));
          pose(v,'pierre','marche'+(1+i%4),X+x0,b+i*marche,Z(i),L,{t:marche+.01,part:[.1+.2*hasard(i,5),.1+.2*hasard(i,5)+L/10]});face(v,X+x0,b+i*marche,L,.03,Z(i),'#23202f',.4);
        }
        pose(v,'meubles','l-blanche',X+(x0+x1)/2-.23,b+HC-1,z+1.5,.467);
        for(const x of [X+x0+.1,X+x1-.1]){const P=i=>[x,b+i*marche+.92,Z(i)];for(const i of [0,4,8,12,16])barre(v,[[x,b+i*marche+.02,Z(i)],P(i)],teinte(v,ZINC,.82),.035);barre(v,[P(0),P(n)],teinte(v,ZINC,1),.05);}
        const o=c.createLinearGradient(0,pied(b+band,z),0,pied(b,z));o.addColorStop(0,'rgba(20,14,34,.4)');o.addColorStop(.6,'rgba(20,14,34,.06)');o.addColorStop(1,'rgba(20,14,34,0)');c.fillStyle=o;c.fillRect(g,pied(b+band,z),d-g,pied(b,z)-pied(b+band,z));
        c.restore();
      }
      for(const q of SALLES)chambre(v,{z},CENTRE.lieu??={X,bas:b},Object.assign(q,{atlas:'salles'}));
      facade(v,'centre','centre',X,b,z,l,t);
      lettres(v,'n-centre',X+2.6,b+4.34,z-.3,3.5,{d:.07,encre:[150,40,38]});
    }
    function centre(v,X,b,z){
      const {l}=CENTRE;if(dehors(v,X-.4,X+l+.4,z-.36,z+CENTRE.p))return;socle(v,X,l,z-.12,.45,.9,b);
      fige(v,'centre',X-5,z-.36,b-.05,l+10,5.3,w=>peintCentre(w,X,b,z));
      if(v.lueur>.02){eclaire(v,X+3.5,b+1.4,z,2.4,'#ffc88f',.36*v.lueur);nappe(v,X+3.5,z-.9,2.5,'#ffc88f',.5*v.lueur,b);nappe(v,X+6.6,z-.7,2.2,'#ffd6a8',.36*v.lueur,b);eclaire(v,X+4.3,b+4.6,z-.4,2.6,'#fff0dc',.26*v.lueur);eclaire(v,X+1.02,b+3.62,z+1.5,1,'#fff0d4',.5*v.lueur);}
    }

    // --- Les toilettes et leur toit en V ----------------------------------------------------------------------------------------
    const TOILETTES={l:4.8,t:2.45,p:2.6,creux:2.5,bout:3.3,ep:.16,avant:.36,bord:.26};
    function peintToilettes(v,X,b,z){
      const {l,t,p,creux,bout,ep,avant,bord}=TOILETTES,F=z+p,m=X+l/2,pente=(bout-creux)/(l/2),H=b+bout+pente*bord,{c}=v,Z=z-avant,e=oeil(v);
      for(const s of [-1,1]){
        const x=s<0?X:X+l,r=x+s*bord;if(s<0?e>=x:e<=x)continue;
        cote(v,'c-pierre',x,s,b,z,F,bout);
        quad(v,[[r,H,Z],[x,b+bout,Z],[x,b+bout,F],[r,H,F]],teinte(v,ZINC,.46),0);quad(v,[[r,H,Z],[r,H+ep,Z],[r,H+ep,F+.2],[r,H,F+.2]],teinte(v,ZINC,s<0?.92:.8),.35);
      }
      for(const s of [-1,1])versant(v,[m,b+creux+ep],[m+s*(l/2+bord),H+ep],Z,F+.2,.5);
      // Le mur de pierre monte jusqu'au toit.
      c.save();c.beginPath();chemin(v,[[X,b+t-.03],[X,b+bout],[m,b+creux],[X+l,b+bout],[X+l,b+t-.03]],z);c.clip();
      for(let x=0;x<l;x+=LC){const w=min(LC,l-x);pose(v,'cotes','c-pierre',X+x,b+t-.05,z,w,{t:.92,part:[0,w/LC],rang:[1-.92/HC,1]});}
      c.fillStyle='rgba(20,16,36,.22)';c.fillRect(vu(X,z,v.eye),pied(b+bout,z),l*k(z)*M,pied(b+t,z)-pied(b+bout,z));c.restore();
      facade(v,'toilettes','toilettes',X,b,z,l,t);
      const y0=pied(b+creux+.1,z),y1=pied(b+creux-.55,z),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(24,18,40,.34)');g.addColorStop(1,'rgba(24,18,40,0)');c.fillStyle=g;c.fillRect(vu(X,z,v.eye),y0,l*k(z)*M,y1-y0);
      lettres(v,'n-toilettes',m-.62,b+1.6,z,1.24,{d:.06});lettres(v,'n-couleurs',m-.54,b+1.14,z,1.08,{d:.05,encre:[120,122,140]});
      lettres(v,'n-femme',X+1.27,b+.92,z,.42,{d:.06,encre:[150,50,24]});lettres(v,'n-homme',X+l-1.69,b+.92,z,.42,{d:.06,encre:[24,90,150]});
      // Le dessous du toit, puis sa tranche claire.
      const G=[X-bord,H],V=[m,b+creux],R=[X+l+bord,H];for(const [P,Q] of [[G,V],[V,R]])quad(v,[[...P,Z],[...Q,Z],[...Q,z],[...P,z]],teinte(v,ZINC,.54),0);
      quad(v,[G,V,R,[R[0],H+ep],[V[0],V[1]+ep],[G[0],H+ep]].map(q=>[...q,Z]),teinte(v,[226,230,238],1),.45);
    }
    function toilettes(v,X,b,z){
      const {l}=TOILETTES;if(dehors(v,X-.5,X+l+.5,z-.4,z+TOILETTES.p+.2))return;socle(v,X,l,z-.05,.45,.8,b);
      fige(v,'toilettes',X-2.8,z-.4,b-.05,l+5.6,3.75,w=>peintToilettes(w,X,b,z));
      if(v.lueur>.02){eclaire(v,X+l/2,b+2.2,z-.1,1.7,'#fff2dc',.4*v.lueur);nappe(v,X+l/2,z-.7,2.4,'#ffe8c8',.36*v.lueur,b);}
    }

    // --- La tour aux triangles ------------------------------------------------------------------------------------------------------
    // Une façade de verre, et devant elle, à quelques décimètres, la charpente de pierre en losanges. Les deux glissent l'une devant l'autre.
    const TOUR={l:14,t:22.5,p:13,jeu:.75};
    const BAIES=[0,1,2,3,4,5].map(i=>[i*.1675+.006,.156]),NIVEAUX=[0,1,2,3,4,5,6].map(i=>[.008+i*.1432,.125]);
    // Le soir, une baie sur deux est allumée. Celles qui se touchent donnent sur le même bureau : [étage, première baie, dernière baie].
    const BUREAUX=NIVEAUX.flatMap((_,j)=>{const l=[];for(let i=0;i<6;i++)if(hasard(j*6+i,41)>.46){const d=l[l.length-1];if(d&&d[2]===i-1)d[2]=i;else l.push([j,i,i]);}return l;});
    const flancTour=(v,r,o)=>{for(const s of [-1,1]){const X=s<0?o.X:o.X+o.l,q=TOUR.p/TOUR.l,ecart=s<0?TOUR.jeu:-TOUR.jeu;pan(v,'tour','verre',[X+ecart,X+ecart],o.bas,r.z+TOUR.jeu,r.z+TOUR.p,o.t,{face:s,part:[0,q],ombre:s<0?.18:.34,fin:1,cote:3600});pan(v,'tour','croisillon',[X,X],o.bas,r.z,r.z+TOUR.p,o.t,{face:s,part:[0,q],ombre:s<0?.12:.28,fin:1,cote:3600});}};
    function faceTour(v,r,o){
      const z=r.z+TOUR.jeu,{c}=v;if(loin(v,vu(o.X,r.z,v.eye),vu(o.X+o.l,r.z,v.eye)))return;
      pose(v,'tour','verre',o.X+.3,o.bas,z,o.l-.6,{t:o.t});
      // On y voit le plafond et ses lampes, le mur du fond, et ce mur glisse quand on marche. Chaque pièce reste derrière ses vitres.
      if(v.lueur>.04)for(const [j,i0,i1] of BUREAUX){
        const L=o.l-.6,F=z+3.6,[v0,h]=NIVEAUX[j],bord=i=>o.X+.3+L*BAIES[i][0],l=L*BAIES[0][1],A=bord(i0)-.7,B=bord(i1)+l+.7,T=o.bas+o.t*(1-v0),b=T-o.t*h,y=pied(T,z),q=pied(b,z);
        if(loin(v,vu(A,z,v.eye),vu(B,z,v.eye)))continue;
        const a=vu(A,z,v.eye),d=vu(B,z,v.eye),a1=vu(A,F,v.eye),d1=vu(B,F,v.eye),y1=pied(T,F),q1=pied(b,F),chaud=hasard(j*6+i0,43)>.5;
        c.save();c.beginPath();for(let i=i0;i<=i1;i++){const x=vu(bord(i),z,v.eye);c.rect(x,y,vu(bord(i)+l,z,v.eye)-x,q-y);}c.clip();c.globalAlpha*=min(1,v.lueur*1.05);
        c.fillStyle=chaud?'#a87a50':'#8f8a86';c.fillRect(a,y,d-a,q-y);c.fillStyle=chaud?'#e9c893':'#d8d6cc';c.fillRect(a1,y1,d1-a1,q1-y1);
        // Une affiche au mur, puis le plafond et ses lampes.
        for(let i=i0;i<=i1;i++){const x=vu(bord(i)+l*(.12+.4*hasard(j*6+i,7)),F,v.eye);c.fillStyle=['#7a5a86','#4f7a8a','#b4705a','#6d7a58'][(i+j*3)%4];c.fillRect(x,y1+(q1-y1)*.34,.62*k(F)*M,(q1-y1)*.3);}
        c.fillStyle=chaud?'#80593e':'#6e6c70';c.beginPath();c.moveTo(a,y);c.lineTo(d,y);c.lineTo(d1,y1);c.lineTo(a1,y1);c.fill();
        c.fillStyle='#fff4d6';for(let i=i0;i<=i1;i++)for(const u of [.25,.75]){const Z=z+1.7,g=vu(bord(i)+l*u,Z,v.eye),e=.34*k(Z)*M;c.fillRect(g-e,pied(T,Z)-1.2,2*e,2.6);}
        c.restore();
      }
      // L'ombre de la charpente sur le verre, puis la charpente.
      c.save();c.globalAlpha*=.3*(1-v.h.ombre);c.globalCompositeOperation='multiply';pose(v,'tour','croisillon',o.X+.5,o.bas-.3,z-.02,o.l-.6,{t:o.t});c.restore();
      pose(v,'tour','croisillon',o.X,o.bas,r.z,o.l,{t:o.t});
    }

    // --- L'escalier et ses terrasses, vus du bas -----------------------------------------------------------------------------------------
    // e : { bas, haut (demi-largeurs), z, fond, n }. Le limon de pierre suit les marches ; la main courante est plantée dedans.
    const LIMON=.36,PLUS=.5;
    const mesureEscalier=(e,H)=>({p:H/e.n,g:(e.fond-e.z)/e.n,large:z=>e.bas+(e.haut-e.bas)*(z-e.z)/(e.fond-e.z),haut:z=>(z-e.z)/(e.fond-e.z)*H});
    // Du côté s, voit-on le limon par l'intérieur ? Sinon les terrasses passent devant lui.
    function dedans(v,e,s){const q=(e.haut-e.bas)/(e.fond-e.z),X=e.bas-q*(12+e.z)+LIMON;return s<0?oeil(v)>-X:oeil(v)<X;}
    function escalier(v,e,H){
      const {p,g,large,haut}=mesureEscalier(e,H),{c}=v,G=large(e.z),D=large(e.fond);
      for(let i=e.n-1;i>=0;i--){
        const z=e.z+g*i,l=large(z),L=large(z+g),h=(i+1)*p;
        if(h<OEIL){
          const y0=pied(h,z),y1=pied(h,z+g),d=c.createLinearGradient(0,y1,0,y0);d.addColorStop(0,teinte(v,PIERRE,.98));d.addColorStop(1,teinte(v,PIERRE,1.2));
          quad(v,[[-l,h,z],[l,h,z],[L,h,z+g+.02],[-L,h,z+g+.02]],d,0);
        }
        const q=2*l/10,a=(1-q)*hasard(i,31);
        pose(v,'pierre','marche'+(1+(i*3)%4),-l,i*p,z,2*l,{t:p+.012,part:[a,a+q],miroir:hasard(i,8)>.5});
        // Chaque marche garde un peu d'ombre à son pied : on les compte toutes.
        face(v,-l+.03,i*p,2*l-.06,.034,z,'#23263f',.32);
      }
      for(const s of [-1,1]){
        const X0=s*G,X1=s*D,Y0=s*(G+LIMON),Y1=s*(D+LIMON),z0=e.z-.1,z1=e.fond,f=-s;
        // Le côté des marches, puis le dehors, puis le dessus en pente.
        pan(v,'pierre','mur-bas',[X0,X1],[-.05,H-.05],z0,z1,PLUS+.05,{face:f,part:[0,.86],rang:[.3,1],ombre:.14});
        c.save();c.beginPath();for(const [X,h,z] of [[Y0,0,z0],[Y0,PLUS+.1,z0],[Y1,H+PLUS+.1,z1],[Y1,0,z1]])c.lineTo(vu(X,z,v.eye),pied(h,z));c.clip();
        pan(v,'pierre','mur-bas',[Y0,Y1],[-1.1,H-1.1],z0,z1,PLUS+1.1,{face:s,part:[0,.86],ombre:.2});c.restore();
        const d=c.createLinearGradient(0,pied(H+PLUS,z1),0,pied(PLUS,z0));d.addColorStop(0,teinte(v,PIERRE,1.08));d.addColorStop(1,teinte(v,PIERRE,1.3));
        quad(v,[[X0,PLUS,z0],[X1,H+PLUS,z1],[Y1,H+PLUS,z1],[Y0,PLUS,z0]],d,.4);
        c.save();c.strokeStyle='rgba(30,26,40,.42)';c.lineWidth=1;c.beginPath();for(let q=.14;q<.99;q+=.143){const z=z0+(z1-z0)*q,h=H*q+PLUS,a=X0+(X1-X0)*q;c.moveTo(vu(a,z,v.eye),pied(h,z));c.lineTo(vu(a+s*LIMON,z,v.eye),pied(h,z));}c.stroke();c.restore();
        // Le dé de pierre au pied du limon.
        {const x=min(X0,Y0)-.05,l=LIMON+.1,t=PLUS+.12;boite(v,x,0,z0-.3,l,t,.36,PIERRE,{devant:false});for(const f of [-1,1])pan(v,'pierre','mur-bas',[f<0?x:x+l,f<0?x:x+l],0,z0-.3,z0+.06,t,{face:f,part:[.31,.346],rang:[.05,.75],ombre:f<0?.12:.24});pose(v,'pierre','mur-bas',x,0,z0-.3,l,{t,part:[.13,.13+l/9.99],rang:[.05,.75]});boite(v,x-.04,t,z0-.34,l+.08,.08,.44,PIERRE,{f:1.18});}
        const m=z=>s*(large(z)+LIMON/2),noir=teinte(v,FER,.95),clair=teinte(v,FER,1.35),rail=[];
        for(let i=1;i<=7;i++){const z=e.z+(e.fond-e.z)*i/7,h=haut(z)+PLUS;barre(v,[[m(z),h-.03,z],[m(z),h+.5,z]],noir,.042);rail.push([m(z),h+.5,z]);}
        rail.unshift([m(e.z),PLUS+.52,e.z-.12],[m(e.z),PLUS+.5,e.z]);barre(v,[[m(e.z),PLUS+.2,e.z-.12],[m(e.z),PLUS+.52,e.z-.12]],noir,.042);
        barre(v,rail,clair,.062);
      }
      if(v.lueur>.02)for(const i of [2,7,12])for(const s of [-1,1])eclaire(v,s*(large(e.z+g*i)-.02),i*p+.34,e.z+g*i,.8,'#ffc98f',.42*v.lueur);
    }
    // Une terrasse : l'herbe jusqu'au mur suivant (« terre », à peindre avant ce qui y pousse), puis son mur de gros blocs et son couronnement qui dépasse.
    // s : le côté. de : là où elle touche le limon. suite : la distance du mur suivant.
    const BOUT=40;
    function terre(v,s,{z,b,t,de,suite}){
      const X0=s>0?de:-BOUT,X1=s>0?BOUT:-de,h=b+t;if(h>=OEIL)return;
      const y0=pied(h,z+.3),y1=pied(h,suite),g=v.c.createLinearGradient(0,y1,0,y0);g.addColorStop(0,teinte(v,[74,104,56]));g.addColorStop(1,teinte(v,[116,150,76]));
      plat(v,X0,X1-X0,h,z+.2,suite+.05,g);
    }
    function terrasse(v,s,{z,b,t,de,mur='mur-bas'}){
      const X0=s>0?de:-BOUT,X1=s>0?BOUT:-de,h=b+t,T=mesures[mur]?.[1]||.9;
      bande(v,'pierre',mur,X0,X1,b,z,10,t,[max(0,1-t/T),1]);
      face(v,X0,h-.17,X1-X0,.1,z,'#1c1a2c',.36);
      if(h+.1<OEIL)plat(v,X0,X1-X0,h+.1,z-.07,z+.3,teinte(v,PIERRE,1.28));
      bande(v,'pierre','couronne',X0-(s<0?0:.03),X1+(s<0?.03:0),h-.04,z-.07,10,.145);
    }

    // --- La scène ------------------------------------------------------------------------------------------------------------------------
    // Un plancher de bois : les lames courent de gauche à droite, quelques joints partent vers le fond.
    function plancher(v,X,l,h,z0,z1,encre=BOIS){
      const {c}=v,a=pied(h,z0),b=pied(h,z1),g=c.createLinearGradient(0,b,0,a);if(h>=OEIL)return;g.addColorStop(0,teinte(v,encre,.86));g.addColorStop(1,teinte(v,encre,1.22));
      c.save();c.fillStyle=g;c.beginPath();for(const [P,z] of [[X,z0],[X+l,z0],[X+l,z1],[X,z1]])c.lineTo(vu(P,z,v.eye),pied(h,z));c.closePath();c.fill();c.clip();
      c.strokeStyle=teinte(v,[84,26,26]);c.globalAlpha=.5;c.lineWidth=.8;
      for(let i=1,n=round((z1-z0)/.21);i<n;i++){const y=pied(h,z0+(z1-z0)*i/n);c.beginPath();c.moveTo(v.gauche,y);c.lineTo(v.droite,y);c.stroke();}
      for(let P=X+1.3;P<X+l;P+=2.1){c.beginPath();c.moveTo(vu(P,z0,v.eye),a);c.lineTo(vu(P,z1,v.eye),b);c.stroke();}
      if(v.l.damp>.02){c.globalAlpha=.2*v.l.damp;c.fillStyle='#c9dbee';c.fillRect(v.gauche,b,v.droite-v.gauche,a-b);}
      c.restore();
    }
    // Une marche de bois large : son devant et ses deux bouts en planches, son dessus en lames.
    function estradon(v,nom,X,h,z,l,t,p){
      const m=mesures[nom]||[13.33,.86],q=l/m[0],d=min(.2,1-q);
      for(const s of [-1,1])pan(v,'toile',nom,[s<0?X:X+l,s<0?X:X+l],h,z,z+p,t,{face:s,part:[.1,.1+min(.3,p/m[0])],ombre:s<0?.18:.34});
      plancher(v,X,l,h+t,z,z+p);pose(v,'toile',nom,X,h,z,l,{t:t+.01,part:q<.98?[d,d+q]:[0,1]});
      // L'arête prend la lumière.
      face(v,X,h+t-.022,l,.03,z,teinte(v,[226,120,92]),.75);
    }
    // S : { x, l, z, bas, haut }, h0 : le sol de la place.
    function estrade(v,{x,l,z,bas,haut},h0=0){
      const z1=z+.2,z2=z+1.3,fond=z+4.4,B=h0+bas,H=h0+haut,x2=x+1.1,l2=l-2.2,h=.86;
      if(dehors(v,x,x+l,z,fond))return;socle(v,x+.2,l-.4,z1,.5,.8,h0);
      // Le dossier : une cloison de planches épaisse, avec deux retours.
      boite(v,x2,H,fond+.02,l2,h,.14,[120,38,34],{devant:false});pose(v,'toile','dossier',x2,H,fond+.02,l2,{t:h});
      for(const s of [-1,1])pan(v,'toile','dossier',[s<0?x2:x2+l2,s<0?x2:x2+l2],H,fond-1.1,fond+.02,h,{face:-s,part:[0,.083],ombre:.16});
      estradon(v,'contremarche1',x2,B,z2,l2,H-B,fond-z2);
      if(h0<OEIL&&v.lueur>.02){nappe(v,x+l/2,z+2.8,5.2,'#ffc48d',.5*v.lueur,H);for(const X of [x+3.2,x+l-3.2])nappe(v,X,z+2.6,2,'#ff9fc4',.32*v.lueur,H);}
      for(const s of [-1,1]){const X=s<0?x2:x2+l2;pan(v,'toile','dossier',[X,X],H,fond-1.1,fond+.14,h,{face:s,part:[.1,.19],ombre:s<0?.16:.3});}
      for(const X of [x+1.5,x+l-3.3])estradon(v,'contremarche2',X,B,z+.98,1.8,.21,z2-z-.98);
      estradon(v,'contremarche2',x+.2,h0,z1,l-.4,B-h0,z2-z1);
      for(const X of [x+1.5,x+l-3.3]){socle(v,X,1.8,z-.14,.4,.4,h0);estradon(v,'contremarche1',X,h0,z-.14,1.8,.21,.34);}
    }
    const mat=(v,X,h,t,z,epais=.2)=>pose(v,'mobilier','montant',X-epais/2,h,z,epais,{t});

    // --- La grande toile ------------------------------------------------------------------------------------------------------------------------
    // Deux pans se rejoignent sur une crête : celui de devant descend vers nous, l'autre vers le fond. On voit le dessous du second.
    // Le vent la fait onduler ; ses deux pointes sont tenues par le grand mât.
    const POINTES=[.264,.702],TOILE={bas:3.44,avant:1.6,crete:3.3,fond:4.9};
    function peintToile(v,{x,l,z},h0){
      const box=planches.toile?.toile;if(!box)return;const [sx,sy,w,q]=box,img=v.planche('toile'),{c}=v,L=l+1,T=L*q/w,X0=x-.5,N=30,force=(.5+1.5*v.l.wind+v.l.gust)*.012;
      const bouge=u=>{const libre=min(1,min(abs(u-POINTES[0]),abs(u-POINTES[1]))*5);return calme.matches?0:force*libre*(sin(v.t*1.7-u*9)+.5*sin(v.t*2.9+u*14));};
      const nappeToile=(za,zb,bas,R,de)=>{for(let j=R-1;j>=0;j--){
        const a=de*j/R,b=de*(j+1)/R,z0=z+za+(zb-za)*a,z1=z+za+(zb-za)*b,h=u=>h0+bas+T*u;
        for(let i=0;i<N;i++){
          const u=(i+.5)/N,d=bouge(u),X=X0+L*i/N,x0=vu(X,z0,v.eye),x1=vu(X,z1,v.eye),y0=pied(h(a)+d*(1-a*.6),z0),y1=pied(h(b)+d*(1-b*.6),z1),f=(x1-x0)/(y1-y0),W=L/N*(k(z0)+k(z1))/2*M,m=(y0+y1)/2;
          c.save();c.transform(1,0,f,1,-f*m,0);c.drawImage(img,sx+w*i/N,sy+q*(1-b),w/N,q*(b-a),(x0+x1)/2-.3,y1-.3,W+.8,y0-y1+.7);c.restore();
        }}};
      // Le pan du fond, vu par-dessous : dans l'ombre.
      nappeToile(TOILE.fond,TOILE.crete,TOILE.bas-.12,3,.5);c.save();c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(70,44,52,${(.42-.2*v.lueur).toFixed(2)})`;c.fillRect(-1e5,-1e4,2e5,2e4);c.restore();
      nappeToile(TOILE.avant,TOILE.crete,TOILE.bas,7,1);
    }
    const toile=(v,S,h0,cle)=>fige(v,cle,S.x-1.4,S.z+TOILE.avant,h0+2.9,S.l+2.8,4,w=>peintToile(w,S,h0),calme.matches?0:14);
    // Le grand mât, planté derrière la scène, et ses câbles jusqu'aux deux pointes. Puis les quatre petits mâts du fond.
    function haubans(v,{x,l,z},h0){
      const X=x+l*.5,Z=z+5.9,L=l+1,T=L*(planches.toile?.toile[3]||1)/(planches.toile?.toile[2]||4),fil=teinte(v,[226,226,226],1),haut=h0+8.6;
      if(h0<OEIL)ombre(v,X,Z,.4,.3,h0);mat(v,X,h0,8.8,Z,.34);
      for(const [i,u] of POINTES.entries()){const P=[x-.5+L*u,h0+TOILE.bas+T*(i?.985:.72),z+TOILE.crete];barre(v,[[X,haut-.3,Z],P],fil,.034);}
      for(const s of [-1,1])barre(v,[[X,haut-.3,Z],[X+s*6.2,h0+.1,Z+2.4]],fil,.028);
      for(const u of [.05,.35,.65,.95]){const P=x+l*u;mat(v,P,h0,TOILE.bas+.02,z+TOILE.fond-.05);}
    }
    // Une guirlande de petites lampes au bord de la toile, allumée le soir.
    function guirlande(v,{x,l,z},h0){
      const {c}=v,Z=z+TOILE.avant-.08,e=k(Z)*M,n=26,X0=x-.2,L=l+.4,courbe=u=>h0+TOILE.bas+.16-.3*sin(PI*((u*3)%1));if(dehors(v,X0,X0+L,Z))return;
      c.save();c.strokeStyle=ton(v,[92,78,74]);c.lineWidth=1.1;c.beginPath();for(let i=0;i<=78;i++)c.lineTo(vu(X0+L*i/78,Z,v.eye),pied(courbe(i/78),Z));c.stroke();
      for(let i=0;i<=n;i++){
        const u=i/n,X=X0+L*u,g=vu(X,Z,v.eye),y=pied(courbe(u),Z)+2.5;c.fillStyle=v.lueur>.05?'#fff0cd':ton(v,[232,226,208]);c.beginPath();c.arc(g,y,.034*e,0,7);c.fill();
        if(v.lueur>.05)eclaire(v,X,courbe(u)-.03,Z,.4,'#ffcf8f',v.lueur*(.62+.12*sin(v.t*1.7+i*2.1)));
      }
      c.restore();
    }

    // --- La pergola rose, l'arbre rond, les bancs --------------------------------------------------------------------------------------------------
    function banc(v,X,z,h=0){
      if(dehors(v,X,X+2.4,z,z+.5))return;socle(v,X+.05,2.3,z,.36,.4,h);
      for(const x of [.12,1.98])boite(v,X+x,h,z+.05,.3,.4,.4,ROSE,{f:.86});boite(v,X,h+.4,z,2.4,.09,.5,ROSE,{f:1.06});
    }
    // o : { X, l, z, p, t }. Quatre poteaux devant, quatre derrière ; les lames du toit vont de l'un à l'autre. milieu : ce qui se tient dessous.
    function pergola(v,{X,l,z,p,t},milieu){
      if(dehors(v,X-.3,X+l+.3,z,z+p))return;const P=.11,F=z+p-P,poteaux=[0,1,2,3].map(i=>X+(l-P)*i/3);
      for(const x of poteaux){ombre(v,x+P/2,F,.2,.26);boite(v,x,0,F,P,t-.16,P,ROSE,{f:.9});}boite(v,X-.1,t-.16,F,l+.2,.16,P,ROSE,{f:.9});
      milieu?.(v);
      // Au-dessus des yeux, on voit les lames par-dessous.
      const e=oeil(v),lames=Array.from({length:12},(_,i)=>X+.02+(l-.11)*i/11).sort((a,b)=>abs(b-e)-abs(a-e));for(const x of lames)boite(v,x,t-.04,z-.12,.07,.14,p+.24,ROSE,{trait:.25,f:1.04});
      for(const x of poteaux){ombre(v,x+P/2,z,.2,.3);boite(v,x,0,z,P,t-.16,P,ROSE);}boite(v,X-.1,t-.16,z,l+.2,.16,P,ROSE,{f:1.05});
    }
    // Une bordure ronde, de l'herbe, des fleurs, et une petite barrière rose tout autour. o : { X, z, r }. arbre, fleurs : ce qui pousse au milieu.
    function rond(v,{X,z,r},arbre,fleurs){
      if(dehors(v,X-r-.2,X+r+.2,z-r,z+r))return;const {c}=v,H=.2,N=40,pt=(a,R,h)=>[X+R*cos(a),h,z+R*sin(a)],arc=(R,h,a,b,n=N/2)=>Array.from({length:n+1},(_,i)=>pt(a+(b-a)*i/n,R,h));
      ombre(v,X,z-r*.86,r*.95,.3);
      const cercle=(R,h,encre)=>{c.fillStyle=encre;c.beginPath();for(const [x,q,d] of arc(R,h,0,2*PI,N))c.lineTo(vu(x,d,v.eye),pied(q,d));c.closePath();c.fill();};
      // La pierre : sa face tournée vers nous, puis son dessus.
      for(let i=0;i<N/2;i++){const a=PI+PI*i/(N/2),b=PI+PI*(i+1)/(N/2);quad(v,[pt(a,r,0),pt(b,r,0),pt(b,r,H),pt(a,r,H)],teinte(v,PIERRE,.84+.2*abs(sin(a))),0);}
      cercle(r,H,teinte(v,PIERRE,1.26));cercle(r-.16,H+.02,teinte(v,[104,146,70],1));cercle(r*.6,H+.03,teinte(v,[122,164,82],1));
      const barriere=(a,b)=>{for(const h of [.2,.42])barre(v,arc(r-.08,H+h,a,b),teinte(v,ROSE,h>.3?1.08:.9),.045);for(let i=0;i<=7;i++)barre(v,[pt(a+(b-a)*i/7,r-.08,H),pt(a+(b-a)*i/7,r-.08,H+.46)],teinte(v,ROSE,.96),.05);};
      barriere(0,PI);fleurs?.(v,1);arbre?.(v);fleurs?.(v,-1);barriere(PI,2*PI);
    }
    // Le plan du quartier : une borne épaisse.
    function borne(v,X,z,h=0){ombre(v,X+.4,z,.5,.3,h);boite(v,X,h,z,.8,2.04,.24,[62,64,74],{devant:false});pose(v,'mobilier','borne',X,h,z,.8,{t:2.04});}

    return {boite,cote,facade,lettres,atelier,maison,centre,toilettes,flancTour,faceTour,escalier,dedans,terre,terrasse,plancher,estrade,mat,toile,haubans,guirlande,banc,pergola,rond,borne,mesureEscalier,ATELIERS,MAISONS,CENTRE,TOILETTES,TOUR,TOILE,LIMON,PLUS};
  };
})();
