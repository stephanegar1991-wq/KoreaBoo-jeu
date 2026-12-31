// Core Fit en volume : la salle de sport et la même salle vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// Une devanture toute vitrée à cadre noir, la porte coulissante au milieu. Au fond, un mur plein : jamais de fenêtre.
// Le long du mur, depuis la vitrine : le petit comptoir de Taeho, le miroir et les haltères, la cage, puis l'écran où une coach montre les exercices (ecran-sport.js), et les tapis de course.
(() => {
  'use strict';
  const {floor,min}=Math;
  const Z=3.45,C=3.5,HAUT=2.93,AXE=3.72;
  const TUBES=[[1,2.3],[3.6,2.3],[6.2,2.3],[8.8,2.3]];
  const SPOTS=[[2.35,2,3.46,.5],[4.9,2.6,3.46,.45],[7,2.2,3.46,.45],[10.4,2,3.46,.4]],AMPOULES=[[1.7,2.3,3.05,.9],[4.3,2.3,3.05,.9],[6.9,2.3,3.05,.9],[9.5,2.3,3.05,.9]];
  const NOIR=[52,52,58],GRIS=[96,96,104],JAUNE=[244,190,52],BOIS=[142,98,66];
  // L'écran : [bord gauche, bord droit, bas, haut] de son verre.
  const ECRAN=[7.99,9.91,1.56,2.43];
  // Le grand miroir : [bord gauche, bord droit, bas, haut, profondeur].
  const MIROIR=[3.7,6.1,.3,2.4,3.4];
  KoreaBoutique({id:'gym',nom:'KoreaSalleCore',quartier:'calme',dossier:'core',dessins:window.PlanchesCore,vendeur:'taeho',Z,C,AXE,DROITE:7,
    FACADE:{loin:[.95,2.77,.05,HAUT],porte:[2.81,4.63,0,HAUT],pres:[4.66,6.58,.05,HAUT],mur:.2,meneaux:[[1.86,.05,HAUT],[5.6,.05,HAUT]],traverses:[[.95,2.77,2.49],[4.66,6.58,2.49]]},
    PORTE:{haut:2.44,rail:.05,battant:.96,course:.86,coffre:[1.84,.16,.12],verre:[.08,.13,2.34]},colle:{nom:'decal',h:.92,t:.415,marge:.14},
    SPOTS,AMPOULES,projecteur:'projecteur',poli:.1,pas:.8,plan:{TUBES,ECRAN,MIROIR},eclat:[255,240,214],
    encres:{cadre:NOIR,montant:[[142,142,150],[84,84,92]],seuil:[140,140,144],laiton:JAUNE,sombre:[40,40,46],sol:[104,104,110],plafond:[92,92,98],plateau:BOIS,tranche:NOIR,bas:GRIS,joint:'rgba(30,30,36,.4)',fondu:'40,40,54',lueur:'#fff2d2'},ombre:[.78,.78,.74],
    staff:[2.4,2.44],cibles:{npc:{X:2.4,signe:[2.4,1.83,2.44]}},
    porte2:{nom:'p2porte',z:[-.55,.55]},panneaux:[{nom:'p2',z:[-.4,.4],h:2.32},{nom:'prive',z:[2.29,2.71],h:2.28}],
    gens:[['client-profil',5.2,.8],['client-dos',7.6,-.4]],
    vivants:v=>floor(v.t*8)%640,
    // La gaine de ventilation, tout en haut, d'un bout à l'autre.
    rueEnPlus(v,r){r.G.barre(v,[[r.place(2.95),3.22,r.recule(.02)],[r.place(2.95),3.22,r.recule(11.38)]],r.teinte(v,GRIS),.3);},
    meubles({bloc,objet,mural,etagere,pend,tube,libre,met,rue,P,E,DROIT,PLAN:{FACADE},D,ici,teinte}){
      for(let i=0;i<7;i++)objet('gaine',{X:.82+i*1.6,z:2.95,h:3.04,ombre:0,brille:0,salleSeule:true});
      // L'entrée : l'eau, une plante, et le petit comptoir de Taeho.
      objet('plante',{X:.56,z:2.9});objet('fontaine',{X:1.2,z:2.9});mural('affiche1',{X:1.1,h:1.42});mural('nom',{X:2.4,h:2.3,ep:.05,lueur:[0,.9,'#ffe9a8',.3]});etagere({X:1.62,l:1.56,h:1.72,p:.24,encre:NOIR,choses:[['gourdes',1.98],['serviettes',2.8]]});
      bloc('comptoir',{X:1.62,z:1.76,p:.55}).sur('ecran-caisse',{x:.3,d:.3}).sur('serviettes',{x:1.32,d:.3,l:.4});
      // Le miroir : on y voit l'autre côté de la salle, ceux qui passent, et le jour qui entre.
      const [a,b,h0,h1,z]=MIROIR;
      met(z,v=>{
        const {c}=v,{vu,pied,trace,plat,pose,face,teinte:t}=P;
        P.glace(v,{X0:a,X1:b,h0,h1,z,trou:c=>c.rect(vu(a,z,v.eye),pied(h1,z),vu(b,z,v.eye)-vu(a,z,v.eye),pied(h0,z)-pied(h1,z)),decor:derriere=>{
          const fond=derriere(DROIT);plat(v,-.2,11.8,0,z,fond,t(v,[112,112,118]));plat(v,-.2,11.8,C,z,fond,t(v,[88,88,94]));for(const n of [0,1])pose(v,'murs','mur'+n,n*5.7,0,fond,5.705,{t:C});
          trace(v,[[0,0,z],[0,C,z],[0,C,fond],[0,0,fond]],t(v,[92,92,98]));const jour=P.encre(P.ciel(v.l),.35+.6*v.jour);for(const o of [FACADE.loin,FACADE.porte,FACADE.pres]){const p=derriere(D.zDe(o[1])),q=derriere(D.zDe(o[0]));trace(v,[[.012,o[2]+.07,p+.06],[.012,o[3]-.07,p+.06],[.012,o[3]-.07,q-.06],[.012,o[2]+.07,q-.06]],jour);}
          for(const [n,X,h,p] of EN_FACE)ici(v,n,X,h,derriere(DROIT+p));
        }});
        const cadre=(X,h,l,q,f=1)=>face(v,X,h,l,q,z-.004,t(v,NOIR,f));cadre((a+b)/2-.005,h0,.01,h1-h0,1.5);cadre(a-.04,h0-.04,b-a+.08,.04);cadre(a-.04,h1,b-a+.08,.04,1.3);cadre(a-.04,h0,.04,h1-h0);cadre(b,h0,.04,h1-h0);
      });
      rue(b,(v,r)=>{const {G}=r,p=r.place(z),q0=r.recule(a),q1=r.recule(b);G.trace(v,[[p,h0,q0],[p,h0,q1],[p,h1,q1],[p,h1,q0]],r.teinte(v,[166,172,184]));for(const h of [h0,h1])G.barre(v,[[p,h,q0],[p,h,q1]],r.teinte(v,NOIR),.05);});
      bloc('halteres',{X:3.92,z:2.72,p:.6,plateau:null,tranche:NOIR});objet('kettlebells',{X:4.9,z:2.4,l:.8});objet('ballons',{X:6,z:2.8,l:.9});
      // La cage à squat, le banc devant elle.
      libre(3.29,null,v=>ici(v,'cage',7.24,0,3.3,1.32));bloc('cage',{X:6.54,z:2.1,p:1.2,plateau:null,tranche:NOIR});objet('disques',{X:7.78,z:3.1});
      // L'écran de la coach, au-dessus du meuble des tapis.
      const [e0,e1,y0,y1]=ECRAN;mural('cadre-ecran',{X:(e0+e1)/2,h:y0-.05,l:2.02,t:y1-y0+.1,ep:.06});
      libre(3.385,e0,v=>{
        const vue=window.KoreaCoach?.tableau(v.t,P.calme.matches);if(!vue)return;const q=3.39,x=P.vu(e0,q,v.eye),w=P.vu(e1,q,v.eye)-x,y=P.pied(y1,q),h=P.pied(y0,q)-y;v.c.drawImage(vue.toile,x,y,w,h);
        P.eclaire(v,(e0+e1)/2,(y0+y1)/2,q,1.6,vue.couleur,.2+.12*v.h.ombre);
      },(v,r)=>{
        // Vu de la rue, l'écran fuit vers le fond : on le pose bande par bande, chacune à sa distance.
        const vue=window.KoreaCoach?.tableau(v.t,P.calme.matches);if(!vue)return;const {G}=r,p=r.place(3.39),N=14,L=vue.toile.width,H=vue.toile.height;
        for(let i=0;i<N;i++){const q0=r.recule(e0+(e1-e0)*i/N),q1=r.recule(e0+(e1-e0)*(i+1)/N),x0=G.vu(p,q0,v.eye),x1=G.vu(p,q1,v.eye),qm=(q0+q1)/2,g=min(x0,x1);v.c.drawImage(vue.toile,L*i/N,0,L/N,H,g,G.pied(y1,qm),Math.abs(x1-x0)+.4,G.pied(y0,qm)-G.pied(y1,qm));}
        G.eclaire(v,p,(y0+y1)/2,r.recule((e0+e1)/2),1.2,vue.couleur,.2);
      });
      bloc('rangement',{X:8.15,z:2.95,p:.5,plateau:NOIR}).sur('serviettes',{x:.4,d:.2}).sur('gourdes',{x:1.1,d:.2});mural('mot',{X:8.95,h:2.66,ep:.05});mural('horloge',{X:7.5,h:2.46,contour:'rond'});
      // Les deux tapis de course, tournés vers l'écran.
      for(const [X,q] of [[10.3,2.75],[10.3,1.62]]){objet('tapis',{X,z:q,salleSeule:true,ombre:.3});objet('tapis-face',{X:X-.8,z:q,rueSeule:true});}
      mural('affiche2',{X:10.75,h:1.66});for(const [n,X,l] of [['touffe',3.56,.42],['lierre',6.3,.8]])pend(n,{X,z:3.2,haut:2.9,l});
      for(const [X,q] of TUBES)tube('tube',{X,z:q,h:3.05,encre:'#fff8e8',rayon:1.35,force:.72});
      // Le mur d'en face, que l'on ne voit que de la rue et dans le miroir : [dessin, X, hauteur, distance au mur].
      const EN_FACE=[['affiche2',1.6,1.4,.04],['casiers',3.4,0,.5],['casiers',4.62,0,.5],['affiche1',5.8,1.4,.04],['poulie',6.9,0,.8],['plante',8,0,.5]];
      for(const [n,X,h,p] of EN_FACE)if(n==='poulie')bloc(n,{X:X-.45,z:DROIT+p,p,plateau:null,tranche:NOIR,droite:true});else if(n==='casiers')bloc(n,{X:X-.6,z:DROIT+p,p,plateau:null,tranche:GRIS,droite:true});else if(p<.1)mural(n,{X,h,droite:true});else objet(n,{X,z:DROIT+p,h,droite:true});
    }});
})();
