// Le constructeur commun des boutiques de Hongdae, de Kimchi House au Moon After Dark, et des pièces de la rue résidentielle. Une boutique décrit chaque meuble une seule fois, en mètres ;
// ce fichier le dessine dans la salle (pieces-volume.js, devanture.js) et depuis la rue (vitrine-volume.js) : les deux vues ne peuvent pas se contredire.
// X : la distance depuis la façade. z : la profondeur ; z=0 est l'axe de la porte, le mur du fond est à z=Z. Dans la rue, u compte depuis le bord gauche de la façade : z = AXE − u.
//   dessins : les planches de la boutique (Tests/decors-boutiques.cjs) et la vraie taille de chaque dessin (mesures). DROITE : où est le mur de droite, en mètres dans la rue ; on ne le voit que de la rue et dans les miroirs.
//   GLOBES, SPOTS, AMPOULES : [X, z, hauteur, force, dessin]. encres : les couleurs. staff : [X, z] du commerçant. cibles : ce que l'on peut faire. meubles(k) : la liste des meubles, avec les outils k.
//   porte2 : la seconde porte du mur du bout. panneaux : ce qui est accroché à ce mur. vitrine : il y a un étalage derrière la vitrine, l'allée y est plus étroite. imposte : le bandeau plein en haut des vitres, dans la rue.
//   sombre : un lieu qui ne vit que de ses lampes, même à midi (le club, la salle de jeux). eclat : la couleur de ses lampes sur les personnes. nuit : ouvert le soir.
//   eteintes : une chambre, où les lampes sont éteintes en plein jour.
//   quartier : la rue où elle se trouve ('hongdae' ou 'calme'). sol : la hauteur du plancher au-dessus du trottoir. dessinee : la façade de la rue garde ses propres cadres de fenêtre ; ici, on ne peint que l'épaisseur du mur.
//   FACADE.meneaux : [u, bas, haut] des montants d'une fenêtre à carreaux ; FACADE.traverses : [u0, u1, h]. FACADE.verre : où est la vitre dans l'épaisseur du mur. allee(X) : jusqu'où l'on marche vers le fond. bord : la profondeur que la caméra garde au bord gauche. buee(v) : de 0 à 1, la buée qui monte sur ses vitres, vue de la rue. entree : où Hana arrive. extra.facade(v, k) : une maison peint elle-même son mur d'entrée. sansRue : une pièce que l'on ne voit pas de la rue. boutNu : le mur du bout n'a pas de porte de service.
// Une pièce plus longue ou plus courte que 11,40 m donne L. Sans staff, personne n'y travaille.
// Les outils k : bloc (un meuble), objet (debout ou posé), mural (accroché au mur du fond, ou à un mur plus proche : fond), dedans (des meubles que l'on ne voit pas de la rue), etagere, rayonnage, pend (ce qui retombe), tube (une barre de lumière au plafond), libre (un dessin à part). droite : le long du mur de droite, vu seulement de la rue.
(() => {
  'use strict';
  const {min,max,abs,ceil}=Math;
  window.KoreaBoutique=o=>{
    const {id,nom,dossier,dessins,L=11.4,Z,C,AXE,DROITE,FACADE,PORTE,GLOBES=[],SPOTS=[],AMPOULES=[],encres:E,colle={nom:'decal',h:1.06,t:.36,marge:.1},staff,cibles,meubles,porte2,panneaux=[],vitrine=false,imposte,gens=[],vendeur,
      globe={nom:'suspension',l:.34,rayon:.95,balance:.005},projecteur,sombre=false,eclat,poli=.12,dalle=true,pas=.8,ombre=[.3,.2,.22],solEnPlus,rueEnPlus,finEnPlus,vivants:vivantsEnPlus=()=>'',extra={},quartier='hongdae',sol:SOL=0,dessinee=quartier!=='hongdae',eteintes=false,allee,entree=[1.5,0],sansRue=false,bord,boutNu=false,buee}=o;
    if(!dessins)return null;
    const LAMPES=[...GLOBES,...SPOTS,...AMPOULES],HAUT=max(...[FACADE.loin,FACADE.porte,FACADE.pres].filter(Boolean).map(t=>t[3])),BAS=(FACADE.loin||FACADE.pres||[0,0,0])[2],DROIT=AXE-DROITE;
    const PLAN={L,Z,C,AXE,FACADE,PORTE,LAMPES,GLOBES,SPOTS,AMPOULES,DROIT,porte2,MUR1:dessins.mesures?.mur1?.[0]??5.7,...o.plan};

    // --- Les dessins ------------------------------------------------------------------------------------------
    // Le nom d'un dessin suffit : sa planche et sa vraie taille sont retrouvées ici.
    const {boites={},mesures={}}=dessins||{},SALLE=Object.keys(boites).filter(n=>n!=='vitrine'),OU={};for(const a of SALLE)for(const n of Object.keys(boites[a]))OU[n]=a;
    const {MUR1}=PLAN,VUE=quartier==='calme'?[window.PlanchesCalme,'assets/rooms/calme/']:[window.CafePlanches,'assets/rooms/cafe/'],RUE=['rue','rue-soir'],DESSINS=[...[...SALLE,'sol','plafond'].flatMap(n=>[n,n+'-soir']),...RUE];
    const P=KoreaPiece({large:L,fond:Z,plafond:C,dossier:`assets/rooms/${dossier}/`,planches:{...boites,rue:VUE[0]?.boites.rue},noms:DESSINS,ailleurs:Object.fromEntries(RUE.map(n=>[n,VUE[1]+n]))});
    const {METRE,OEIL,k,pied,vu,monde,pose,pan,trace,plat,face,ombre:tache,socle,barre,eclaire,teinte,boite,rond,reflet,suspension,encastre,lueurAuSol,etendue,fondDe,piedDe,taille,large}=P;
    const dim=n=>mesures[n]||[1,1],haute=(n,l)=>l*dim(n)[1]/dim(n)[0],large2=(n,t)=>t*dim(n)[0]/dim(n)[1];
    const resources=()=>DESSINS.map(P.image),pret=()=>DESSINS.every(n=>P.images[n]?.naturalWidth);
    // Un dessin de face, son milieu à X.
    const ici=(v,n,X,h,z,l=dim(n)[0],q)=>pose(v,OU[n],n,X-l/2,h,z,l,{t:haute(n,l),...q});

    // --- La devanture vue du dedans ---------------------------------------------------------------------------
    const milieu=(quartier==='calme'?window.KoreaRueCalme:window.KoreaGrandeRue)?.BATIMENTS.find(b=>b.id===id)?.X??0,VERRE=FACADE.verre?-FACADE.verre:undefined;
    const D=KoreaDevanture(P,{id,AXE,FACADE,PORTE,rue:milieu+AXE,encres:{cadre:E.cadre,montant:E.montant,seuil:E.seuil,laiton:E.laiton},colle,quartier,sol:SOL}),{zDe}=D;
    const TROUS=[FACADE.loin,FACADE.porte,FACADE.pres].filter(Boolean),VITRES=[FACADE.loin,FACADE.pres].filter(Boolean).map(([a,b,c,d])=>[zDe(b-.05),zDe(a+.05),c+.05,d-.05]);
    function facade(v,seuil){
      if(v.eye*(1-k(Z))<v.gauche)return;
      const LOIN=Z,PRES=DROIT-.1,{porte:p}=FACADE,bande=(h,t,z0,z1,encre,f)=>trace(v,[[0,h,z0],[0,h+t,z0],[0,h+t,z1],[0,h,z1]],teinte(v,encre,f));
      const mur=(z0,z1,h0,h1)=>z1-z0>.3?pan(v,'murs','mur0',[0,0],h0,z0,z1,h1-h0,{rang:[1-h1/C,1-h0/C],part:[0,min(1,(z1-z0)/5.7)],ombre:.07}):bande(h0,h1-h0,z0,z1,E.cadre,.94);
      D.dehors(v);for(const t of TROUS)D.embrasure(v,t);
      if(FACADE.loin)D.vitre(v,FACADE.loin,33,VERRE);if(FACADE.pres)D.vitre(v,FACADE.pres,49,VERRE);
      const dessus=PORTE.fixe?p[3]:PORTE.haut+PORTE.coffre[1];if(p[3]-dessus>.15)D.vitre(v,[p[0],p[1],dessus,p[3]],41);
      seuil?.();
      // Le linteau, les parties pleines du mur, puis les cadres autour de chaque vitre.
      pan(v,'murs','linteau',[0,0],HAUT,PRES,LOIN,C-HAUT,{ombre:.07});bande(HAUT-.03,.07,PRES,LOIN,E.cadre,1);bande(HAUT+.04,.014,PRES,LOIN,E.laiton,.9);
      let u=AXE-LOIN;for(const t of [...TROUS,[DROITE+.1]]){if(t[0]-u>.01)mur(zDe(t[0]),zDe(u),0,HAUT-.03);u=t[1];}
      for(const [a,b,h0,h1] of [FACADE.loin,FACADE.pres].filter(Boolean)){
        const z0=zDe(b),z1=zDe(a);if(h0>.02){if(h0>.4)mur(z0,z1,0,h0);else bande(0,h0,z0,z1,E.bas||E.cadre,.92);bande(h0-.03,.055,z0,z1,E.cadre,1.05);bande(h0+.025,.012,z0,z1,E.laiton,.95);}
        for(const z of [z0,z1-.05])bande(h0,h1-h0,z,z+.05,E.cadre,1);
        // Une fenêtre moins haute que la porte : le mur continue au-dessus d'elle.
        if(HAUT-h1>.05){if(HAUT-h1<.4)bande(h1,HAUT-h1,z0,z1,E.cadre,.94);else mur(z0,z1,h1,HAUT);bande(h1-.02,.05,z0,z1,E.cadre,1);}
      }
      for(const [u,h0,h1] of FACADE.meneaux||[]){bande(h0,h1-h0,zDe(u+.028),zDe(u-.028),E.cadre,1);bande(h0,h1-h0,zDe(u+.028),zDe(u+.018),E.cadre,1.25);}
      for(const [u0,u1,h] of FACADE.traverses||[])bande(h-.028,.056,zDe(u1),zDe(u0),E.cadre,1.02);
      // Une porte moins haute que les vitrines : le mur continue aussi au-dessus d'elle.
      if(HAUT-p[3]>.03){if(HAUT-p[3]<.4)bande(p[3],HAUT-p[3],zDe(p[1]),zDe(p[0]),E.cadre,.94);else mur(zDe(p[1]),zDe(p[0]),p[3],HAUT);bande(p[3]-.02,.05,zDe(p[1]),zDe(p[0]),E.cadre,1);}
      for(const u of [p[0]-.045,p[1]]){bande(0,p[3],zDe(u+.045),zDe(u),E.cadre,1.03);bande(0,p[3],zDe(u+.012),zDe(u),E.laiton,.95);}
      if(p[3]-dessus>.15)bande(dessus,.05,zDe(p[1]),zDe(p[0]),E.cadre,1);
      D.coulissante(v);
    }

    // --- Le sol, les murs, le plafond -------------------------------------------------------------------------------
    const BOUT=3.6,SUITE=1-1.9/BOUT;
    function fondEtSol(v){
      const {c}=v;etendue(v,'sol',piedDe(Z)-6,4);
      if(poli>.01){c.save();c.beginPath();c.rect(v.gauche,piedDe(Z),v.droite-v.gauche,900);c.clip();for(const n of [0,1])reflet(v,'murs','mur'+n,n*5.7,Z,n?MUR1:5.7,C,poli);c.restore();}
      for(let n=0;n<ceil(L/5.7);n++)pose(v,'murs',OU['mur'+n]?'mur'+n:'mur1',n*5.7,0,Z,(n===1?MUR1:5.7)+.02,{t:C});
      etendue(v,'plafond',0,4,C);
      // Le mur du bout, plein : la porte du personnel près du fond, la seconde porte en face de l'entrée. Le même dessin sans sa porte continue vers nous, une fois sur deux à l'envers : la lumière se suit d'un morceau à l'autre.
      for(let z=boutNu?Z:Z-BOUT,n=0;z>DROIT-1.9;z-=1.9,n++)pan(v,'murs','bout',[L,L],0,z-1.9,z+.005,C,{face:-1,part:n%2?[1,SUITE]:[SUITE,1],ombre:.04});
      if(!boutNu)pan(v,'murs','bout',[L,L],0,Z-BOUT,Z,C,{face:-1,part:[1,0],ombre:.04});
      if(porte2){const [a,b]=porte2.z;pan(v,'murs',porte2.nom,[L-.02,L-.02],0,a,b,dim(porte2.nom)[1],{face:-1,part:[1,0],ombre:.03});}
      for(const {nom:n,z:[a,b],h,t=(b-a)*dim(n)[1]/dim(n)[0]} of panneaux)pan(v,OU[n],n,[L-.05,L-.05],h,a,b,t,{face:-1,part:[1,0],ombre:0,net:false});
      if(!projecteur)for(const [X,z] of SPOTS)encastre(v,X,z);
      socle(v,0,L,Z,.3,.36);solEnPlus?.(v,K);
    }

    // --- Les meubles ----------------------------------------------------------------------------------------------
    // MEUBLES : [profondeur, dessin] pour la salle. DEPUIS : [distance à la façade, dessin] pour la rue.
    const MEUBLES=[],DEPUIS=[],met=(z,f,X)=>MEUBLES.push([z,f,X]);let muet=false;const rue=(X,f)=>{if(!muet)DEPUIS.push([X,f]);},dedans=f=>{muet=true;f();muet=false;};
    const luit=(v,X,h,z,[dh=0,r=.6,encre='#ffd9a8',f=.4])=>eclaire(v,X,h+dh,z,r,encre,f*v.lampes),luitR=(v,r,X,h,z,[dh=0,R=.6,encre='#ffd9a8',f=.4])=>r.G.eclaire(v,r.place(z),h+dh,r.recule(X-.04),R,encre,f*(.5+.5*v.h.ombre));
    // L'ombre au pied d'un meuble : ronde sous un petit, droite et courte devant un long.
    function sousLui(v,X,l,z,p){
      if(l<1.1)return tache(v,X+l/2,z+p*.4,l*.48,.22);
      const {c}=v,y0=pied(0,z-.2),y1=pied(0,z),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(30,22,42,0)');g.addColorStop(1,'rgba(30,22,42,.3)');
      c.fillStyle=g;c.beginPath();c.moveTo(vu(X,z,v.eye),y1);c.lineTo(vu(X+.12,z-.2,v.eye),y0);c.lineTo(vu(X+l-.12,z-.2,v.eye),y0);c.lineTo(vu(X+l,z,v.eye),y1);c.fill();
    }
    // Sous une table, du fond vers nous : sa planche, les pieds de derrière, puis le côté que l'on voit de chaque pied.
    function pieds(v,n,{x,haut,encre,tablette,e=.07,rond=false},{a,l,z,p,h,t,tranche,cote}){
      const H=t*(1-haut),q=z+p-e,bois=encre||tranche;if(tablette){const y=h+t*tablette[0];plat(v,a+l*x[0][0],l*(x.at(-1)[1]-x[0][0]),y,z+.01,z+p,teinte(v,tablette[1]));}
      const flan=(u,z0,z1)=>{const [g,d]=[a+l*u[0],a+l*u[1]],au=monde(g)>v.eye?g:monde(d)<v.eye?d:null;if(au!==null)trace(v,[[au,h,z0],[au,h,z1],[au,h+H,z1],[au,h+H,z0]],teinte(v,bois,.72));};
      for(const u of x){if(!rond)flan(u,q,z+p);const g=a+l*u[0],w=l*(u[1]-u[0]);pose(v,OU[n],n,g,h,q,w,{t:H,part:u,rang:[haut,1]});if(!rond)face(v,g,h,w,H,q,'#1c1626',.26);}
      if(!rond)for(const u of x)flan(u,z,z+e);
      // Le côté du plateau, sans les pieds qui sont dans le même dessin : ils viennent d'être peints à leur vraie place.
      if(cote)for(const [au,s] of [[a,-1],[a+l,1]])if((v.eye-monde(au))*s>0)pan(v,...cote,[au,au],h+H,z,z+p,t-H,{face:s,part:s>0?[0,1]:[1,0],rang:[0,haut],ombre:.12,net:false});
    }
    // Un meuble en boîte : sa face, son côté, son plateau. X : son bord gauche. z : sa face avant ; p : sa profondeur. profil : un côté qui n'est pas symétrique (un canapé), l'assise vers nous.
    // pattes : { x : [bord gauche, bord droit] de chaque pied, en parts de la largeur ; haut : la part du dessin prise par le plateau ; encre ; tablette : [part de la hauteur, couleur] d'une planche sous le plateau ; e : l'épaisseur d'un pied ; rond : un pied qui n'est pas droit }. On voit alors aussi les pieds de derrière, à leur vraie distance.
    function bloc(n,{X,z,l=dim(n)[0],t=dim(n)[1],p,h=0,cote=n+'-cote',part,plateau=E.plateau,ep=.04,deb=.03,brille=poli+.03,lueur,profil=false,droite=false,tranche=E.tranche,tcote,bras,plaid,pattes}){
      const a=X,b=X+l,flan=OU[cote]?[OU[cote],cote]:null,top=h+t+(plateau?ep:0),dessus=[];
      if(!droite)met(z,v=>{
        if(!h){sousLui(v,a,l,z,p);socle(v,a,l,z,.42,.4);reflet(v,OU[n],n,a,z,l,t,brille,{part});}
        if(pattes)pieds(v,n,pattes,{a,l,z,p,h,t,tranche,cote:flan});
        // bras : [part de la hauteur, largeur, couleur] des accoudoirs. Le côté s'arrête à leur hauteur, car le dossier est déjà dans le dessin de face ; leur dessus s'enfonce vers le mur.
        if(profil&&flan)for(const [x,s] of [[a,-1],[b,1]]){
          if(!bras){pan(v,...flan,[x,x],h,z,z+p,t,{face:s,part:[0,1],ombre:.1,net:false});continue;}
          const {c}=v,H=h+t*bras[0],x1=x-s*bras[1];trace(v,[[x,H,z],[x1,H,z],[x1,H,z+p],[x,H,z+p]],teinte(v,bras[2],1.12));if(plaid&&s<0)trace(v,[[x,H,z+p*plaid[0]],[x1,H,z+p*plaid[0]],[x1,H,z+p*plaid[1]],[x,H,z+p*plaid[1]]],teinte(v,plaid[2]));if((v.eye-monde(x))*s<=0)continue;
          // plaid : [de, à, couleur], ce qui est jeté sur l'accoudoir de gauche ; l'autre côté du dessin, sans plaid, sert à droite. Les pieds sont déjà dans le dessin de face.
          const bas=.16,cotes=plaid&&s>0?[.64,.97]:[0,1];c.save();c.beginPath();for(const [y,q] of [[h+t*bas,z],[H,z],[H,z+p],[h+t*bas,z+p]])c.lineTo(vu(x,q,v.eye),pied(y,q));c.clip();pan(v,...flan,[x,x],h+t*bas,z,z+p,H-h-t*bas,{face:s,part:cotes,rang:[1-bras[0],1-bas],ombre:.1,net:false});c.restore();
        }
        // tcote : un côté moins haut que le devant (un étal de fruits).
        if(tcote&&flan)for(const [x,s] of [[a,-1],[b,1]])if((v.eye-monde(x))*s>0)pan(v,...flan,[x,x],h,z,z+p,tcote,{face:s,part:s>0?[0,1]:[1,0],ombre:.12});
        boite(v,{X:a,l,h,t,z,p,devant:[OU[n],n],cote:profil||tcote||pattes?undefined:flan||undefined,flanc:flan||pattes?undefined:tranche,dessus:plateau||profil?undefined:tranche,part});if(!part)P.helices?.sur(v,OU[n],n,a,h,z,l,t);
        if(plateau)boite(v,{X:a-deb,l:l+2*deb,h:h+t,t:ep,z:z-deb,p:p+deb,flanc:tranche,dessus:plateau,filet:E.laiton});
        if(lueur)luit(v,(a+b)/2,h,z-.03,lueur);for(const [,f] of dessus)f(v);
      },(a+b)/2);
      const z0=droite?z-p:z,z1=droite?z:z+p;
      rue(a,(v,r)=>{
        const {G}=r;if(!h)G.ombre(v,(r.place(z0)+r.place(z1))/2,r.recule(a),(z1-z0)*.6,.26);
        r.caisse(v,{X0:a,X1:b,z0,z1,h,t,face:flan?cote:undefined,cote:n,part,flanc:tranche,dessus:plateau||profil?undefined:tranche,miroir:profil&&!droite});
        if(plateau){const g=r.place(z1+deb),w=z1-z0+2*deb;if(top<G.OEIL)G.plat(v,g,w,top,r.recule(a-deb),r.recule(b+deb),r.teinte(v,plateau));G.face(v,g,h+t,w,ep,r.recule(a-deb),r.teinte(v,tranche));}
        if(lueur)luitR(v,r,a,h,(z0+z1)/2,lueur);for(const [,,f] of dessus)f(v,r);
      });
      // Ce qui est posé dessus : du fond vers nous dans la salle, du bout vers la façade dans la rue. x et d : depuis le bord gauche et depuis la face avant.
      const c={top,X:a,z,l,p,sur(m,{x=l/2,d=p*.45,l:w=dim(m)[0],h:dh=0,lueur:q,rue:vuDeRue=true,flanc:cotes=false}={}){
        const Xm=a+x,zm=droite?z-d:z+d,y=top+dh;dessus.push([zm,v=>{ici(v,m,Xm,y,zm,w);if(q)luit(v,Xm,y,zm-.02,q);},(v,r)=>{if(!vuDeRue)return;if(cotes)r.flanc(v,m,zm,Xm-w/2,Xm+w/2,y,haute(m,w),{ombre:0,net:false,face:droite?-1:1});else r.sur(v,m,Xm,zm,y,w,{t:haute(m,w)});if(q)luitR(v,r,Xm,y,zm,q);}]);return c;}};
      return c;
    }
    // Une chose debout ou posée, vue de face des deux côtés. X, z : son pied. rond : [rayon, couleur, clair] d'un dessus rond. devant : elle passe devant ses voisines de cette distance.
    function objet(n,{X,z,h=0,l=dim(n)[0],ombre:f=h?0:.32,brille=h?0:poli,rond:R,lueur,miroir=false,devant=0,droite=false,rueSeule=droite,salleSeule=false}){
      const t=haute(n,l);
      if(!rueSeule)met(z-devant,v=>{if(f)tache(v,X,z,l*.46,f);if(brille)reflet(v,OU[n],n,X-l/2,z,l,t,brille,{miroir});ici(v,n,X,h,z,l,{miroir});if(R)rond(v,X,h+t,z,R[0],{e:.014,encre:R[1],clair:R[2]||R[1],bord:E.laiton,droit:true});if(lueur)luit(v,X,h,z-.02,lueur);});
      if(!salleSeule)rue(X-devant,(v,r)=>{if(f)r.G.ombre(v,r.place(z),r.recule(X),l*.46,f*.8);r.sur(v,n,X,z,h,l,{t,miroir});if(R)r.rond(v,X,z,h+t+.008,R[0]*.98,R[1]);if(lueur)luitR(v,r,X,h,z,lueur);});
    }
    // La forme d'une chose accrochée : un rond (une horloge), une arche (une fenêtre arrondie).
    function forme(v,quoi,X,h,l,t,z,encre,alpha=1){
      const {c}=v,x0=vu(X,z,v.eye),x1=vu(X+l,z,v.eye),y0=pied(h+t,z),y1=pied(h,z),r=(x1-x0)/2;if(P.loin(v,x0,x1))return;c.save();c.globalAlpha*=alpha;c.fillStyle=encre;c.beginPath();
      if(quoi==='rond')c.ellipse(x0+r,(y0+y1)/2,r,(y1-y0)/2,0,0,7);else{c.moveTo(x0,y1);c.lineTo(x0,y0+r);c.ellipse(x0+r,y0+r,r,r,0,Math.PI,Math.PI*2);c.lineTo(x1,y1);}
      c.fill();c.restore();
    }
    // Ce qui est accroché au mur du fond. X : son milieu. contour : 'rond' ou 'arche' quand il n'est pas carré ; corps : la part du bas qui est pleine, sous quelque chose d'ajouré. ep : de combien il avance. net : sans contour plein (un néon, une guirlande).
    function mural(n,{X,h,l=dim(n)[0],t=haute(n,l),ep=.045,contour=true,lueur,droite=false,devant=0,encre=E.cadre,part,fond=Z,corps=1}){
      const z=droite?DROIT+ep:fond-ep;
      if(!droite)met(z-devant,v=>{
        if(typeof contour==='string'){forme(v,contour,X-l/2+.02,h-.035,l,t,fond-.004,'#1c1626',.21);for(const f of [0,.33,.66])forme(v,contour,X-l/2,h,l,t,fond-ep*f,teinte(v,encre,.82));ici(v,n,X,h,z,l,{t});}
        else if(corps<1){const a=X-l/2,b=X+l/2,H=h+t*corps,au=monde(a)>v.eye?a:monde(b)<v.eye?b:null;face(v,a+.02,h-.035,l,t*corps,fond-.004,'#1c1626',.21);if(au!==null)trace(v,[[au,h,z],[au,h,fond],[au,H,fond],[au,H,z]],teinte(v,encre,au===a?.8:.92));ici(v,n,X,h,z,l,{t});}
        else if(contour){v.c.save();v.c.globalAlpha*=.5;face(v,X-l/2+.02,h-.035,l,t,fond-.004,'#1c1626',.42);v.c.restore();boite(v,{X:X-l/2,l,h,t,z,p:ep,devant:[OU[n],n],flanc:encre,part});}else ici(v,n,X,h,z,l,{t});if(lueur)luit(v,X,h+t/2,z-.02,lueur);});
      rue(X+l/2,(v,r)=>{r.flanc(v,n,z,X-l/2,X+l/2,h,t,{ombre:.03,net:contour===true&&corps===1,face:droite?-1:1,part});if(lueur)luitR(v,r,X,h+t/2,z,lueur);});
    }
    // Une planche au mur et ce qui est posé dessus : [dessin, X, largeur].
    function etagere({X,l,h,p=.3,t=.035,encre=E.tranche,dessus=E.plateau,choses=[],droite=false,lueur}){
      const z=droite?DROIT+p:Z-p;
      if(!droite)met(z,v=>{boite(v,{X,l,h,t,z,p,flanc:encre,dessus,dessous:E.sombre,filet:h<OEIL?E.laiton:undefined});for(const [n,x,w=dim(n)[0]] of choses)ici(v,n,x,h+t,z+p*.45,w);if(lueur)luit(v,X+l/2,h,z,lueur);});
      rue(X+l*.5,(v,r)=>{r.etages(v,'etagere '+[X,h],{encre,dessus,mur:droite?DROIT:Z},[{X,l,h,z,t,choses:[...choses].sort((a,b)=>b[1]-a[1]).map(([n,x,w=dim(n)[0]])=>[n,x,w])}]);if(lueur)luitR(v,r,X+l/2,h,z,lueur);});
    }
    // Un meuble à étages contre le mur : un pied, un fond éclairé, des tablettes, deux joues. niveaux : [hauteur, dessin, dessin…], répartis également ; null laisse une place vide.
    function rayonnage({X,l,p=.45,haut,niveaux,fond=E.fond||E.plateau,encre=E.tranche,dessus=E.plateau,pied:bas,joue,lueur=[0,.6,'#ffe2b8',.3],serre=.05,droite=false,front=.035,coiffe=true}){
      const z=droite?DROIT+p:Z-p,mur=droite?DROIT:Z,h0=bas?bas[1]:.05,partage=(noms)=>noms.map((n,i)=>n&&[n,X+l*(i+.5)/noms.length,l/noms.length-serre]).filter(Boolean);
      if(!droite)met(z,v=>{
        sousLui(v,X,l,z,p);socle(v,X,l,z,.4,.4);
        if(bas){reflet(v,OU[bas[0]],bas[0],X,z,l,bas[1],poli+.03);boite(v,{X,l,h:0,t:bas[1],z,p,devant:[OU[bas[0]],bas[0]],flanc:encre,dessus});}
        const g=v.c.createLinearGradient(0,pied(haut,Z),0,pied(h0,Z));g.addColorStop(0,teinte(v,fond,1.06));g.addColorStop(1,teinte(v,fond,.9));face(v,X,h0,l,haut-h0,Z-.02,g);
        for(const [x,s] of [[X,1],[X+l,-1]])if((v.eye-monde(x))*s>0)trace(v,[[x,h0,z],[x,h0,Z],[x,haut,Z],[x,haut,z]],teinte(v,fond,.76));
        for(const [h,...noms] of niveaux){
          const y=h>h0+.01?h:h0;if(h>h0+.01)boite(v,{X,l,h:h-.022,t:.022,z:z+.01,p:p-.03,flanc:encre,dessus,dessous:E.sombre});
          const n=max(1,Math.round(l/.9));if(lueur)for(let i=0;i<n;i++)eclaire(v,X+l*(i+.5)/n,y+.3,Z-.03,lueur[1],lueur[2],lueur[3]*(.35+.65*v.lampes));
          for(const [m,x,w] of partage(noms))ici(v,m,x,y,z+p*.4,min(w,dim(m)[0]*1.12));
        }
        if(coiffe)boite(v,{X:X-.02,l:l+.04,h:haut,t:.05,z:z-.02,p:p+.02,flanc:encre,dessus,dessous:E.sombre});
        if(front)for(const x of [X,X+l-front])face(v,x,0,front,haut,z,teinte(v,encre,1.03));
        for(const [x,s] of [[X,-1],[X+l,1]])if((v.eye-monde(x))*s>0){if(joue)pan(v,OU[joue],joue,[x,x],0,z,Z,haut,{face:s,part:s<0?[1,0]:[0,1],ombre:.08});else trace(v,[[x,0,z],[x,0,Z],[x,haut,Z],[x,haut,z]],teinte(v,encre,.86));}
      },X+l/2);
      rue(X,(v,r)=>{
        const {G}=r,q=r.place(mur+(droite?.02:-.02)),q0=r.recule(X),q1=r.recule(X+l),vuFace=(v.eye-G.monde(q))*(droite?-1:1)>0,s=droite?-1:1;
        if(bas)r.flanc(v,bas[0],z,X,X+l,0,bas[1],{ombre:.06,face:s});
        if(vuFace)G.plan(v,id+' fond '+[X,z],q,[h0,haut],[q0,q1],s,v=>{G.trace(v,[[q,h0,q0],[q,h0,q1],[q,haut,q1],[q,haut,q0]],r.teinte(v,fond));if(lueur)for(const [h] of niveaux)G.eclaire(v,q,h+.3,r.recule(X+l/2),lueur[1]*1.2,lueur[2],lueur[3]*(.5+.4*v.h.ombre));});
        r.etages(v,'rayons '+[X,z],{encre,dessus,mur},[...niveaux.map(([h,...noms])=>({X,l,h:(h>h0+.01?h:h0)-.022,z:z+s*.01,t:.022,choses:partage(noms).map(([m,x,w])=>[m,x,min(w,dim(m)[0]*1.12)]).reverse()})),...(coiffe?[{X:X-.02,l:l+.04,h:haut,z,t:.05}]:[])]);
        if(front)G.barre(v,[[r.place(z),h0,q1],[r.place(z),haut,q1]],r.teinte(v,encre),front*.8);
        const g=min(r.place(z),r.place(mur));if(joue)G.pose(v,r.A,joue,g,0,q0,p,{t:haut});else G.face(v,g,0,p,haut,q0,r.teinte(v,encre,.92));
      });
    }
    // Une plante ou un textile qui retombe. haut : d'où il part.
    const pend=(n,{haut,...q})=>objet(n,{...q,h:haut-haute(n,q.l||dim(n)[0]),ombre:0,brille:0});
    const libre=(z,X,salle,dehors)=>{if(salle)met(z,salle);if(dehors)rue(X,dehors);};
    // Une barre de lumière pendue au plafond, le long de la pièce. Vue de la rue, elle file vers le fond.
    function tube(n,{X,z,h=C-.3,l=dim(n)[0],encre='#f4fbff',rayon=.9,force=.5}){
      const t=haute(n,l);met(z,v=>{for(const x of [X+.12,X+l-.12])barre(v,[[x,h+t,z],[x,C,z]],teinte(v,E.sombre),.012);boite(v,{X,l,h,t,z,p:t,devant:[OU[n],n],flanc:E.sombre,dessous:E.sombre});for(const f of [.2,.5,.8])eclaire(v,X+l*f,h+t/2,z-.02,rayon*(f===.5?1:.7),encre,force*.6*v.lampes);});
      rue(X,(v,r)=>{r.flanc(v,n,z,X,X+l,h,t,{ombre:0,net:false,face:v.eye<r.G.monde(r.place(z))?-1:1});r.G.eclaire(v,r.place(z),h+t/2,r.recule(X+l*.4),rayon*.8,encre,force*(.5+.4*v.h.ombre));});
    }
    const K={P,D,PLAN,E,bande:(v,h,t,z0,z1,encre,f,X=0)=>trace(v,[[X,h,z0],[X,h+t,z0],[X,h+t,z1],[X,h,z1]],teinte(v,encre,f)),mur:(v,z0,z1,h0,h1,X=0)=>pan(v,'murs','mur0',[X,X],h0,z0,z1,h1-h0,{rang:[1-h1/C,1-h0/C],part:[0,min(1,(z1-z0)/5.7)],ombre:.07}),Z,C,L,DROIT,AXE,dim,haute,ici,bloc,objet,mural,etagere,rayonnage,pend,tube,libre,dedans,met,rue,luit,OU,teinte};
    if(SALLE.length)meubles(K);
    // Les lampes suspendues, et les projecteurs quand la boutique en a au plafond.
    for(const [X,z,h,,n=globe.nom] of GLOBES)if(OU[n]){const l=n===globe.nom?globe.l:dim(n)[0];met(z,v=>suspension(v,OU[n],n,{X,h,z,l,rayon:globe.rayon||.9,balance:globe.balance||0,encre:globe.encre}));rue(X,(v,r)=>r.lampe(v,n,X,z,h,l));}
    if(projecteur&&OU[projecteur])for(const [X,z] of SPOTS){const t=dim(projecteur)[1],l=dim(projecteur)[0];met(z,v=>{ici(v,projecteur,X,C-t,z,l);eclaire(v,X,C-t+.02,z,.3,'#fff0d2',.6*v.lampes);});rue(X,(v,r)=>{r.sur(v,projecteur,X,z,C-t,l,{t});r.G.eclaire(v,r.place(z),C-t+.02,r.recule(X),.3,'#fff0d2',.5);});}
    MEUBLES.sort((a,b)=>b[0]-a[0]);

    // --- Où l'on marche ------------------------------------------------------------------------------------------------
    // Une grande allée devant les meubles. Près de la porte, l'étalage de la vitrine la resserre.
    const DEVANT=1.1,PRES=-.95,loinA=allee||(X=>vitrine&&X<1.56?.56:DEVANT),libreA=(X,z)=>z>=PRES-.001&&X>=.3&&X<=L-.4&&z<=loinA(X)+.001,LOIN=allee?max(...Array.from({length:57},(_,i)=>allee(i/5))):DEVANT,move=P.marche(libreA);
    // Un client passe la porte : le capteur le voit, comme il voit Hana.
    function tick(dt,x,foot,calme){
      if(dt<=0)return;const X=x/METRE,z=fondDe(foot);
      D.coulisse(dt,X<1.3&&abs(z)<1||!calme&&(window.KoreaInterieurs?.clients||[]).some(c=>c.x>-1.09*METRE&&c.x<1.3*METRE),.2*METRE,calme);
    }
    const reset=entre=>D.remet(entre);reset(false);
    const lumiere=P.eclairage(LAMPES,eclat);

    // --- Toute la boutique, du plus loin au plus proche -----------------------------------------------------------------
    // gens : ceux que le jeu dessine lui-même, [profondeur, dessin]. dehors : ceux qui sont encore derrière la porte. doubles : ceux qu'un miroir peut montrer, [X, z, dessin]. seul : la boutique sans personne.
    function peint(c,{time,camera,view,gens:la=[],dehors=[],doubles=[],seul=false}){
      if(!pret())return null;
      // Deux meubles à la même profondeur : le plus loin du regard d'abord, pour que son côté ne passe pas devant son voisin.
      const v=P.regard(c,time,camera,view),au=v.eye/METRE,loin=m=>m[2]===undefined?0:abs(m[2]-au),suite=[...MEUBLES].sort((a,b)=>b[0]-a[0]||loin(b)-loin(a)),place=(z,f)=>{let i=0;while(i<suite.length&&suite[i][0]>=z)i++;suite.splice(i,0,[z,f]);};v.doubles=seul?[]:doubles;v.seul=seul;if(sombre)v.lampes=max(v.lampes,.92);if(eteintes)v.lampes=min(1,max(0,1-v.jour)*1.35);
      fondEtSol(v);const seuil=!seul&&dehors.length?()=>{for(const [,f] of dehors)f(v);}:null;if(extra.facade)extra.facade(v,K,seuil);else facade(v,seuil);if(VITRES.length)D.soleil(v,VITRES);
      for(const [X,z,h,f] of GLOBES)lueurAuSol(v,X,h,z,E.lueur||'#ffd2a0',f*(.12+poli+.26*v.h.ombre));
      if(!seul){for(const [z,f] of la)place(z,f);extra.gens?.(v,place,K);}
      for(const [,f] of suite)f(v);
      // Le fond de la boutique est loin des vitrines : le jour y arrive moins.
      if(v.jour>.05){const g=c.createLinearGradient(monde(3),0,monde(L),0),n=E.fondu||'84,44,54';g.addColorStop(0,`rgba(${n},0)`);g.addColorStop(1,`rgba(${n},${(.12*v.jour).toFixed(3)})`);c.fillStyle=g;c.fillRect(v.gauche-4,-4,view+16,1100);}
      finEnPlus?.(v,K);P.atmosphere(v);
      return v;
    }

    // --- Ce que l'on peut faire --------------------------------------------------------------------------------------------
    const CIBLES={exit:{X:.62},...(staff&&{npc:{X:staff[0]-.6,signe:[staff[0],1.83,staff[1]]}}),...cibles};
    const {cible,zone,repere}=P.reperes(CIBLES,PORTE.fixe?[...PORTE.fixe,PORTE.haut,PORTE.rail]:[zDe(FACADE.porte[1]),zDe(FACADE.porte[0]),2.7]);
    const ecart=(t,x,foot)=>abs(x-cible(t))+(t.type==='exit'?0:abs(fondDe(foot)-.7)*METRE*.1);
    const salle=window[nom]=window.KoreaPieces[id]={id,sombre,PLAN,LAMPES,FACADE,MEUBLES,CIBLES,P,large,resources,pret,bornes:view=>P.bornes(view,bord??zDe(FACADE.porte[1])),fondDe,piedDe,taille,TAILLE:P.TAILLE*METRE,
      haut:()=>piedDe(LOIN),voie:x=>piedDe(loinA(x/METRE)),bas:piedDe(PRES),sortie:CIBLES.exit.X*METRE,porteX:-1.06*METRE,entree,fixe:!!PORTE.fixe,staff:staff&&{x:staff[0]*METRE,X:staff[0],z:staff[1],foot:piedDe(staff[1])},
      porte:D.porte,course:D.course,coulisse:D.coulisse,libre:libreA,move,tick,reset,staffAttention:()=>null,lumiere,peint,cible,zone,repere,atteint:()=>true,ecart,outils:K,...extra.salle};

    // --- La même boutique, vue de la rue ---------------------------------------------------------------------------------------
    // Le commerçant est là tant qu'il n'est pas parti au festival. Les clients s'en vont à la fermeture. gens : [dessin, X, z].
    const la=()=>!vendeur||!window.KoreaFete?.parti?.(vendeur)&&!window.KoreaPalier?.dehors(vendeur),ouvert=v=>o.nuit?true:v.l.night<.3;
    function coque(v,r){
      const {G}=r;r.enveloppe(v,{sol:E.sol,plafond:E.plafond,pas,dalle,joint:E.joint,droite:DROITE,long:5.7,bout:(a,b,z1)=>{
        if(!boutNu)G.pose(v,r.A,'bout',a,0,z1,BOUT,{t:C});for(let x=boutNu?a:a+BOUT-.01,n=0;x<b;x+=1.89,n++){const w=min(1.9,b-x),f=w/BOUT;G.pose(v,r.A,'bout',x,0,z1,w,{t:C,part:n%2?[SUITE,SUITE+f]:[1-f,1],miroir:!(n%2)});}
        if(porte2){const [p,q]=porte2.z;G.pose(v,r.A,porte2.nom,r.place(q),0,z1-.02,q-p,{t:dim(porte2.nom)[1]});}
        for(const {nom:n,z:[p,q],h,t=(q-p)*dim(n)[1]/dim(n)[0]} of panneaux)G.pose(v,r.A,n,r.place(q),h,z1-.05,q-p,{t});
      }});
      if(!projecteur)for(const [X,z] of SPOTS)r.encastre(v,X,z);
      r.lueurs(v,DROITE);rueEnPlus?.(v,r,K);
    }
    function meuble(r){
      for(const [X,f] of DEPUIS)r.met(X,v=>f(v,r));
      const debout=(n,X,z)=>v=>{r.G.ombre(v,r.place(z),r.recule(X),.3,.3);r.sur(v,n,X,z,0,1.65*large2(n,1),{t:1.65});};
      if(OU.vendeur||r.boites()?.vendeur){r.met(staff[0],v=>{if(la())debout('vendeur',...staff)(v);});for(const [n,X,z] of gens)r.met(X,v=>{if(ouvert(v))debout(n,X,z)(v);});}
      extra.rue?.(r,K);
    }
    // Les cadres des vitrines, les montants de la porte et le bandeau du haut : au nu de la façade, avec leur épaisseur.
    function cadre(v,r){
      if(dessinee){bords(v,r);if(buee)embue(v,r,buee(v));return;}
      const {G,B}=r,{mur:e,porte:p}=FACADE,metal=r.teinte(v,E.cadre,1.08),clair=r.teinte(v,E.laiton,1.02),noir=r.teinte(v,E.cadre,.6),c=.055;
      const cote=(X,h0,h1,s)=>{if((v.eye-G.monde(X))*s>0)G.trace(v,[[X,h0,0],[X,h0,e],[X,h1,e],[X,h1,0]],noir);};
      for(const [u0,u1,b,h] of [FACADE.loin,FACADE.pres].filter(Boolean)){
        const X=B.X+u0,l=u1-u0;if(b<G.OEIL)G.plat(v,X,l,b,0,e,r.teinte(v,E.seuil));cote(X,b,h,1);cote(X+l,b,h,-1);
        for(const [x,y,w,q] of [[X,b,l,c],[X,h-c,l,c],[X,b,c,h-b],[X+l-c,b,c,h-b]])G.face(v,x,y,w,q,.03,metal);
        for(const [x,y,w,q] of [[X+c-.012,b+c-.012,l-2*c+.024,.012],[X+c-.012,h-c,l-2*c+.024,.012],[X+c-.012,b+c,.012,h-b-2*c],[X+l-c,b+c,.012,h-b-2*c]])G.face(v,x,y,w,q,.029,clair);
      }
      // Entre une vitrine et la porte, ou autour de la porte : un montant plein, aussi large qu'il le faut. jambage : jusqu'où il va quand il n'y a pas de vitrine à côté.
      const j=o.jambage||[FACADE.loin?.[1]??p[0]-.05,FACADE.pres?.[0]??p[1]+.05];
      for(const [u0,u1] of [[min(j[0],p[0]-.03),p[0]],[p[1],max(j[1],p[1]+.03)]]){const X=B.X+u0,l=u1-u0;cote(X+l,0,HAUT,1);cote(X,0,HAUT,-1);G.face(v,X,0,l,HAUT,0,metal);G.face(v,u1===p[0]?X+l-.012:X,0,.012,HAUT,-.002,clair);}
      const dessus=PORTE.haut+PORTE.coffre[1];if(p[3]-dessus>.15){G.face(v,B.X+p[0],dessus,p[1]-p[0],.05,.05,metal);G.face(v,B.X+p[0],p[3]-.05,p[1]-p[0],.05,.03,metal);}
      if(imposte)for(const [u0,u1,h0,h1] of imposte){G.face(v,B.X+u0,h0,u1-u0,h1-h0,.02,metal);G.face(v,B.X+u0,h0,u1-u0,.014,.018,clair);}
      G.plat(v,B.X+TROUS[0][0],TROUS.at(-1)[1]-TROUS[0][0],HAUT,0,e,noir);
    }
    // Par temps humide, la chaleur de la salle embue le bas des vitres, et quelques gouttes y glissent.
    function embue(v,r,force){
      if(force<.05)return;const {G,B}=r,{c}=v,z=.09,e=G.k(z)*G.METRE,t=P.calme.matches?0:v.t;
      for(const [i,[u0,u1,b,h]] of [FACADE.loin,FACADE.pres].filter(Boolean).entries()){
        const x=G.vu(B.X+u0,z,v.eye),X=x+(u1-u0)*e,bas=G.pied(b,z),haut=G.pied(b+(h-b)*.62,z);if(G.loin(v,x,X))continue;
        const o=c.createLinearGradient(0,haut,0,bas);o.addColorStop(0,'#ffecdb00');o.addColorStop(1,'#ffeece62');c.save();c.globalAlpha*=force;c.fillStyle=o;c.fillRect(x,haut,X-x,bas-haut);
        c.strokeStyle='#fffbdd7a';c.lineWidth=1.05;c.beginPath();
        for(let n=0;n<13*(u1-u0);n++){const a=x+(n*178.31+i*61)%(X-x),y=haut+(t*(.7+n%3)+n*21)%(bas-haut-6);c.moveTo(a,y);c.lineTo(a-.4,y+2+n%5);}
        c.stroke();c.restore();
      }
    }
    // Une façade qui a déjà ses cadres dessinés (rue-calme.js) : seulement l'épaisseur du mur autour de chaque ouverture, derrière ces cadres.
    function bords(v,r){
      const {G,B}=r,e=FACADE.mur,bois=r.teinte(v,E.cadre,.72),sous=r.teinte(v,E.cadre,.5),appui=r.teinte(v,E.seuil,.92);
      for(const [i,[u0,u1,b,h]] of TROUS.entries()){const X=B.X+u0,l=u1-u0,q0=.04;
        for(const [Y,s] of [[X,1],[X+l,-1]])if((v.eye-G.monde(Y))*s>0)G.trace(v,[[Y,b,q0],[Y,b,e],[Y,h,e],[Y,h,q0]],bois);
        if(h>G.OEIL)G.plat(v,X,l,h,q0,e,sous);if(b>.02&&b<G.OEIL)G.plat(v,X,l,b,q0,e,appui);}
    }
    if(!sansRue)window[nom+'Rue']=Object.assign(KoreaVitrine({id,quartier,sol:SOL,atlas:dossier+'-salle',piece:()=>window.KoreaPieces[id],haut:max(HAUT,...(imposte||[]).map(i=>i[3])),encres:{laiton:E.laiton,cadre:E.cadre,sombre:E.sombre,seuil:E.seuil},ombre,colle,coque,meuble,cadre,vivants:v=>'/'+[la(),ouvert(v)]+vivantsEnPlus(v)}),{DROITE});
    return salle;
  };
})();
