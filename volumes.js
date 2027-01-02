// Les morceaux d'un bâtiment en volume, communs à la grande rue (grande-rue.js) et à la rue résidentielle (rue-calme.js) :
// un mur de face avec tous ses objets, un mur de côté, un store, un pot de fleurs, un garde-corps.
// Tout est en mètres, avec la règle de metres.js. Le relief de chaque mur est affiché par relief.js.
//   cotes : la planche des murs de côté, puis ce que mesure un dessin entier, en largeur et en hauteur.
//   echelles : la taille d'un mur de côté, pour que chaque porte ait la hauteur d'une vraie porte.
//   eclats : ce qui s'allume le soir, [hauteur de la lampe dans le dessin, rayon en mètres, couleur, force].
//   vivant(planche, dessin) : la part du dessin, depuis le haut, que le vent fait bouger. 0 : rien ne bouge. pendant(planche) : la plante pend de son accroche.
(() => {
  'use strict';
  const {min,max,abs,floor,round,sin,ceil}=Math;
  window.KoreaVolumes=(moteur,relief,{planches,mesures,reliefs,cotes:[COTES,LONG,HAUT]=['flancs',12,8],echelles={},eclats={},vivant=()=>0,pendant=()=>false})=>{
    const {HORIZON,METRE:M,k,pied,vu,loin,pose,pan,barre,barres,ombre,eclaire,ton,vent,calme,perime,casier,dansSaCase,refait,etat,etale}=moteur;
    // Tout ce qui est au plan z se dessine comme la façade, réduit ou agrandi autour du point que l'on regarde.
    function auPlan(v,z,dessine){const {c}=v,q=k(z);c.save();c.translate(v.eye*(1-q),HORIZON*(1-q));c.scale(q,q);dessine(c);c.restore();}
    // Un mur dessiné par Codex, avec tous ses objets. Les objets peuvent dépasser un peu du mur : corniche, toit, enseigne.
    const DEBORD=.5;
    // Un mur de face garde son dessin tant que l'œil n'a pas avancé de PAS : d'ici là, son relief glisserait de moins d'un quart de point. Il reste pourtant à sa place exacte à chaque image, et le jeu reste fluide.
    const figes=new Map(),PAS=14,BORD=26;
    function mur(v,atlas,nom,X,z,bas,l,haut){if(mesures[nom])fige(v,nom,X-DEBORD,z,bas,l+2*DEBORD,haut,w=>peintMur(w,atlas,nom,X,z,bas,l,haut));}
    // Sur téléphone (FIN), un dessin gardé n'est pas plus fin que l'écran : il pèse deux fois moins.
    const FIN=!!window.KoreaCalques?.telephone?.();
    // peint(w) : comme s'il peignait la rue. rythme : combien de dessins par seconde, pour ce qui bouge un peu.
    // pas, genre, voisins : un volume profond glisse davantage qu'un mur, il refait son dessin plus souvent (playground.js).
    function fige(v,nom,X,z,bas,l,haut,peint,rythme=0,{pas=PAS,genre='mur',voisins=5}={}){
      // Quand Hana court, personne ne voit frémir une feuille : elle bouge deux fois moins souvent. Sur téléphone, les arbres du fond ne bougent pas.
      if(v.vit>3)rythme/=2;if(window.KoreaCalques?.actif)rythme=z>4||window.KoreaCalques.leger>2?0:rythme/2;
      const e=k(z)*M,x=vu(X,z,v.eye)-BORD,y=pied(bas+haut,z)-BORD,L=l*e+2*BORD,T=haut*e+2*BORD;if(loin(v,x,x+L))return;
      const {c}=v,a=c.getTransform().a,S=ceil((FIN?a*1.1:min(a*1.5,max(a*1.1,1.5)))*8)/8,w=ceil(L*S),h=ceil(T*S),q=figes.get(nom)||{eye:1e9,jour:''},jour=[v.h.ombre,v.h.or,v.h.gris].map(a=>round(a*28)).join()+' '+etat(),bat=rythme?round(v.lueur*28)+' '+floor(v.t*rythme+X):'';figes.set(nom,q);
      const tourne=refait(q,q.jour!==jour,'dessin',2),neuf=casier(q,w,h);
      if(tourne||neuf||q.bat!==bat&&(!window.KoreaCalques?.actif||window.KoreaCalques.accorde())||perime(v,q,genre,pas,voisins)){q.eye=v.eye;q.jour=jour;q.bat=bat;dansSaCase(q,[S,0,0,S,-x*S,-y*S],c.imageSmoothingQuality,g=>peint({...v,c:g,gauche:-1e9,droite:1e9}));}
      if(window.KoreaCalques?.actif)window.KoreaCalques.pose(c,q.c.canvas,q.x,q.y,w,h,x,y,w/S,h/S);else c.drawImage(q.c.canvas,q.x,q.y,w,h,x,y,w/S,h/S);
    }
    function peintMur(v,atlas,nom,X,z,bas,l,haut){
      const m=mesures[nom];
      const F=relief.cadre({A:[X-DEBORD,z],B:[X+l+DEBORD,z],x:[-DEBORD,l+DEBORD],h:[0,haut],bas,dessin:m});
      relief.mur(v,F,atlas,nom,()=>pose(v,atlas,nom,X+m[0],bas+m[1],z,m[2],{t:m[3]}));
    }
    // Un mur de côté, de z0 à z1. On montre le bas du dessin, ou ce qui commence à la hauteur « de ». Au bout, le même mur nu continue jusqu'à la ruelle.
    // Sur téléphone, il garde son dessin et s'étire (etale, dans metres.js) : la façade, peinte ensuite, cache ce qu'il faut.
    function flanc(v,nom,X,s,z0,z1,h,t,o={}){
      if(window.KoreaCalques?.actif&&!v.fixe&&v.calque===undefined)etale(v,'flanc '+[nom,X,z0,h],{a:[X,z0],b:[X,z1],h:[h,h+t],face:s,genre:'flanc'},w=>peintFlanc(w,nom,X,s,z0,z1,h,t,{...o,entre:undefined}));
      else peintFlanc(v,nom,X,s,z0,z1,h,t,o);
    }
    function peintFlanc(v,nom,X,s,z0,z1,h,t,{entre,de=h,ombre=.12,e=echelles[nom]||1}={}){
      const L=LONG*e,fin=min(z1,L),u0=z0/L,u1=fin/L,rang=[max(0,1-(de+t)/HAUT/e),max(.05,1-de/HAUT/e)];
      if(z1>L+.05)pan(v,COTES,nom,[X,X],h,L-.02,z1,t,{face:s,part:s<0?[0,.13]:[1,.87],rang,entre,ombre});
      const F=relief.cadre({A:s>0?[X,z0]:[X,fin],B:s>0?[X,fin]:[X,z0],x:s>0?[z0/e,fin/e]:[LONG-fin/e,LONG-z0/e],h:[de/e,(de+t)/e],bas:h,haut:t,dessin:[0,0,LONG,HAUT],
        cache:entre&&(o=>{const a=F.P(o.r[0],0),b=F.P(o.r[0]+o.r[2],0),x=vu(...a,v.eye),y=vu(...b,v.eye);return max(x,y)<entre[0]-20||min(x,y)>entre[1]+20;})});
      relief.mur(v,F,COTES,nom,()=>pan(v,COTES,nom,[X,X],h,z0,fin,t,{face:s,part:s<0?[1-u0,1-u1]:[u0,u1],rang,entre,ombre}));
    }
    // Un garde-corps de fer au bord d'une terrasse, posé derrière la corniche.
    function rampe(v,X0,X1,h,z,haut=.62,pas=1.45){
      const fer=ton(v,[52,46,56]),n=max(1,round((X1-X0)/pas));if(loin(v,vu(X0,z,v.eye),vu(X1,z,v.eye)))return;
      barres(v,Array.from({length:n+1},(_,i)=>X0+(X1-X0)*i/n).map(X=>[[X,h-.4,z],[X,h+haut,z]]),fer,.045);
      barre(v,[[X0,h+haut,z],[X1,h+haut,z]],fer,.055);barres(v,[.62,.3].map(q=>[[X0,h+haut*q,z],[X1,h+haut*q,z]]),fer,.024);
    }
    // Un store : [dessin, u du bord gauche, h du bas, largeur, avancée, couleur du dessous, finesse]. id : le bâtiment. finesse : 2 pour une toile très large, dont le bord serait en escalier.
    const stores={};
    function pendStore(id,o){
      const [nom,u,h,l,d,e,fin]=o,s=planches.auvents?.[nom],m=mesures[nom];if(!s)return;const t=m[1],bord=[1,.8,.55,.32,0].map(q=>[h+t*q,u,u+l]);stores[id]=o;
      reliefs['store@'+id]=[{t:'a',r:[u,h,l,t],s,d,e,fin,pr:[[h+t,.04],[h+t*.36,d-.03],[h,d]],bo:bord}];
    }
    function store(v,b){
      const o=stores[b.id];if(!o)return;const [,u,h,l]=o,{c}=v;
      // L'ombre du store sur le mur, plus douce vers le bas.
      const x0=vu(b.X+u,0,v.eye),x1=vu(b.X+u+l,0,v.eye),y0=pied(h+.3,0),y1=pied(h-.95,0),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(28,18,40,.42)');g.addColorStop(.35,'rgba(28,18,40,.24)');g.addColorStop(1,'rgba(28,18,40,0)');c.fillStyle=g;c.fillRect(x0,y0,x1-x0,y1-y0);
      relief.mur(v,relief.cadre({A:[b.X-DEBORD,0],B:[b.X+b.l+DEBORD,0],x:[-DEBORD,b.l+DEBORD],h:[0,9]}),'auvents','store@'+b.id,()=>{},'objets');
    }
    // Un objet posé devant ou derrière un mur : [planche, dessin, u, h, z, taille, miroir], depuis le bord gauche du bâtiment.
    // Une plante se balance à peine : le lierre depuis son accroche, un pot depuis son bord.
    function habit(v,b,[atlas,id,u,h,z,q=1,miroir],i){
      const m=mesures[id],box=planches[atlas]?.[id];if(!m||!box)return;const {c}=v,e=k(z)*M*q,L=m[0]*e,T=m[1]*e,x=vu(b.X+u,z,v.eye)-L/2,y=pied(h,z);if(loin(v,x-9,x+L+9))return;
      const vif=vivant(atlas,id),pend=pendant(atlas),s=!vif||calme.matches?0:(pend?.016:-.012)*(vent((b.X+u)*M,v.t-i*.21,v.l)+.35*sin(v.t*1.25+i*1.9))*(.45+v.l.wind);
      if(!h)ombre(v,b.X+u,z,m[0]*q*.4,.34);
      c.save();
      // Seule la partie vivante bouge : le pot, posé, ne penche pas.
      const dessine=(y0,y1,s,ancre)=>{const n=y1-y0;c.save();if(s)c.transform(1,0,s,1,-s*ancre,0);if(miroir){c.translate(2*x+L,0);c.scale(-1,1);}c.drawImage(v.planche(atlas),box[0],box[1]+box[3]*y0,box[2],box[3]*n,x,y-T+T*y0,L,T*n);c.restore();};
      if(pend)dessine(0,1,s,y-T);else if(s&&vif<1){dessine(vif-.004,1,0,0);dessine(0,vif,s,y-T*(1-vif));}else dessine(0,1,s,y);
      c.restore();
      const g=eclats[id];if(g&&v.lueur>.04)eclaire(v,b.X+u,h+m[1]*q*g[0],z,g[1]*q,g[2],g[3]*v.lueur);
    }
    return {DEBORD,auPlan,fige,mur,flanc,rampe,pendStore,store,habit};
  };
})();
