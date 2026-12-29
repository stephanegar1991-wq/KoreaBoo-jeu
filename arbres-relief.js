// Les arbres des ruelles, en relief. Un arbre n'est plus une image plate : un tronc, et autour de lui des branches garnies de feuilles,
// chacune à sa vraie distance. En marchant, celles de devant glissent plus vite que celles du fond : on tourne un peu autour de l'arbre.
// Tout est en mètres, avec la règle de metres.js. Une branche ne traverse jamais un mur : « gauche », « droite », « devant » et « mur » disent où l'arbre doit s'arrêter.
// Les dessins de Codex sont dans 06_Contributions/Decors/Rue-industrielle/Pieces (arbres-troncs, arbres-touffes).
(() => {
  'use strict';
  const {sin,cos,abs,min,max,sqrt,atan2,PI}=Math;
  // Chaque branche dessinée : le côté de sa tige (1 : à gauche, -1 : à droite, 0 : au milieu) et sa pente, en degrés.
  // bas : vues par en dessous. face : de face. sombre : dans l'ombre, pour le fond.
  const BRANCHES={bas:[[-1,20],[0,85],[1,35],[0,60]],face:[[1,45],[1,22],[1,5],[1,42]],sombre:[[-1,-12],[1,45],[-1,0],[1,28]]};
  // branches et prefixe : une autre essence, avec ses propres dessins, comme les cerisiers de la grande rue (grande-rue.js).
  window.KoreaArbres=({METRE,k,pied,vu,vent,hasard,calme,loin,pose,borne},boites,mesures,atlas='arbres',{branches=BRANCHES,prefixe='touffe-'}={})=>{
    // Un arbre : tronc, X et z du pied, haut. bas : où commencent les feuilles. rx, rz : le rayon de la cime, en largeur et en profondeur.
    // n : le nombre de branches. pointe : de 0, une cime ronde, à 1, une cime en cône. mur : [z, h], le mur derrière lequel ou devant lequel il pousse.
    // cache : [z, h], ce qui le cache toujours depuis la rue. Les branches que personne ne peut voir ne sont pas dessinées.
    // planche : celle du tronc, quand il n'est pas avec ses branches. sol : la hauteur du terrain où il pousse, comme une terrasse ; haut et bas se comptent depuis ce terrain.
    function plante({tronc,planche,X,z,haut,bas,rx,rz=rx,n=20,pointe=0,graine=1,taille=1,gauche=-1e9,droite=1e9,devant=-1e9,mur,cache,miroir=false,sol=0}){
      const m=(bas+haut)/2,ry=(haut-bas)/2,touffes=[];
      const ajoute=(i,dx,y,dz,q,sorte)=>{
        const f=sorte||(y<-.25&&dz<rz*.45?'bas':dz>rz*.25?'sombre':'face');
        // Une branche part du tronc : couchée sur les côtés, dressée vers la cime.
        const sens=abs(dx)<.12*rx?(hasard(i,graine+9)>.5?1:-1):dx>0?1:-1,vise=borne(atan2(y*ry*.8+.35*ry,abs(dx)+.2)*180/PI,-8,84);
        const choix=branches[f].map(([cote,pente],j)=>[abs(pente-vise)+hasard(i*4+j,graine)*34,j,cote,pente]).sort((a,b)=>a[0]-b[0])[0],id=prefixe+f+(choix[1]+1);
        const [l0,t0]=mesures[id]||[1.2,.8],e=q*taille*(.88+.26*hasard(i,graine+5)),l=l0*e,t=t0*e,a=borne(vise-choix[3],-24,24)*PI/180,L=l*cos(a)+t*abs(sin(a)),T=t*cos(a)+l*abs(sin(a));
        const x=borne(X+dx,gauche+L/2,max(gauche+L/2,droite-L/2)),c=min(max(m+y*ry,bas+T/2-.15),haut-T/2+.12),h=c-T/2;let p=max(z+dz,devant);
        // Au-dessous du haut d'un mur, tout reste du même côté que le tronc.
        if(mur&&h<mur[1]+.05)p=mur[0]>z?min(p,mur[0]-.3):max(p,mur[0]+.3);
        touffes.push({id,x,c,h,z:p,l,t,L,T,sens,tige:choix[2]<0?-sens:sens,a:-a*sens,u:borne((c-bas)/(haut-bas)),phase:hasard(i,graine+2)*6});
      };
      // Une spirale régulière sur toute la cime : aucun trou, aucun paquet. Puis quelques branches sombres au cœur de l'arbre.
      for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=sqrt(1-y*y)*(1-pointe*.62*(y+1)/2),a=i*2.39996+graine,d=.78+.2*hasard(i,graine);ajoute(i,rx*r*cos(a)*d,y*.88,rz*r*sin(a)*d,1);}
      for(let i=0;i<n/4;i++){const a=i*2.4+graine*2;ajoute(i+90,rx*.42*cos(a),.72*(1-2*(i+.5)/(n/4)),rz*.3*abs(sin(a))+.05,1.05,'sombre');}
      if(sol)for(const f of touffes){f.c+=sol;f.h+=sol;}
      if(cache)for(let i=touffes.length;i--;){const f=touffes[i];if(f.c+f.T/2+.1<2.04+(cache[1]-2.04)*k(cache[0])/k(f.z))touffes.splice(i,1);}
      touffes.sort((a,b)=>b.z-a.z);
      return {tronc,planche,X,z,sol,haut,touffes,miroir,rayon:max(rx+1,...touffes.map(o=>abs(o.x-X)+o.L/2))};
    }
    function dessine(v,o){
      const e0=k(o.z)*METRE,a0=vu(o.X,o.z,v.eye);if(loin(v,a0-(o.rayon+.5)*e0,a0+(o.rayon+.5)*e0))return;
      const {c}=v,img=v.planche(atlas),places=boites[atlas]||{},m=mesures[o.tronc],B=c.getTransform();let bois=false;
      const tronc=()=>{bois=true;if(!m)return;c.setTransform(B);const t=o.haut*.93,q=t/m[1],l=m[0]*q,axe=(o.miroir?m[0]-m[2]:m[2])*q;pose(v,o.planche||atlas,o.tronc,o.X-axe,o.sol,o.z,l,{t,miroir:o.miroir});};
      for(const f of o.touffes){
        if(!bois&&f.z<o.z)tronc();
        const box=places[f.id];if(!box)continue;const e=k(f.z)*METRE,x0=vu(f.x,f.z,v.eye),L=f.l*e,H=f.t*e;if(loin(v,x0-f.L*e/2-9,x0+f.L*e/2+9))continue;
        // Le vent pousse le haut plus que le bas, et chaque branche se balance un peu à sa façon.
        const souffle=calme.matches?0:f.u*f.u*.05*vent(o.X*90,v.t-f.u*.16,v.l)+.012*sin(v.t*1.7+f.phase)*(.5+v.l.wind),r=f.a+(calme.matches?0:.018*sin(v.t*1.3+f.phase)*(.4+v.l.wind));
        const x=x0+souffle*e,y=pied(f.c,f.z),p=cos(r),q=sin(r),s=f.tige;
        c.setTransform(B.a*p*s,B.d*q*s,-B.a*q,B.d*p,B.a*x+B.e,B.d*y+B.f);c.drawImage(img,box[0],box[1],box[2],box[3],-L/2,-H/2,L,H);
      }
      if(!bois)tronc();c.setTransform(B);
    }
    return {plante,dessine};
  };
})();
