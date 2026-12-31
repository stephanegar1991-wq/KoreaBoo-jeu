// Le relief : une enseigne, un tuyau, une lampe, une porte ne sont plus peints dans le mur. Chacun a sa vraie avancée devant le mur, ou son vrai creux.
// Le style reste celui du dessin : on déplace des morceaux du dessin, et l'on ajoute seulement les côtés que l'on découvre en marchant.
// Tout passe par la règle de metres.js : ce qui avance est plus près de l'œil, donc un peu plus grand et un peu plus rapide.
// Les objets sont mesurés dans Tests/relief-rue-industrielle.cjs. t : b boîte, f forme, a auvent, c creux. r : [x, h, largeur, hauteur]. d : l'avancée.
// KoreaRelief(outils de metres.js, reliefs, boites) rend mur(v, F, planche, nom, peint) : le mur que peint dessine, avec tous ses objets.
//   quoi : 'mur' ou 'objets' pour n'en peindre qu'une partie ; un mur de plusieurs étages est peint en entier avant ses tuyaux.
//   F : cadre(…), qui dit où est le mur. Les points A et B sont ses bords gauche et droit, vus de la rue. Il peut être de biais ou vu par la tranche.
(() => {
  'use strict';
  const {min,max,abs,round,ceil,hypot}=Math;
  // Les mêmes couleurs de nuit que les façades (decors-rue-industrielle.cjs).
  const NUIT=[.62,.58,.82],FER=[58,53,58];
  // Les montants des vitrines : métal noir, laiton, acier peint, bois.
  const ENCRES=[[38,36,44],[204,168,110],[98,94,110],[104,66,44]];
  // at : la planche d'un objet, quand ce n'est pas celle de son mur.
  // teinteNuit : la couleur que la nuit donne aux côtés des objets, la même que celle des façades de la rue.
  // figee, dans v : le mur est peint sur une toile gardée. Ses hélices sont alors posées par-dessus à chaque image, avec tourne.
  window.KoreaRelief=(outils,reliefs,boites={},{teinteNuit=NUIT}={})=>{
    const {helices,k,pied,vu,METRE,MILIEU,RECUL,OEIL,pan,pose,loin,borne,images,toile}=outils;

    // --- Où est le mur ------------------------------------------------------------------------------
    // A, B : [X, z]. x : ce que le mur montre du dessin, de A à B, en mètres du dessin. h : de même en hauteur. bas : la vraie hauteur du bas.
    // haut : la vraie hauteur du mur ; sans elle, le dessin garde ses proportions. ombre : comme dans pan. nu : le mur sans ses objets.
    // cache : dit si un objet est entièrement caché par ce qui est devant ; il n'est alors pas dessiné.
    // etage : le même mur, posé au-dessus de lui-même. dessin : [x, h, largeur, hauteur] du dessin entier, pour reprendre la matière du mur dans son épaisseur.
    function cadre({A,B,x,h,bas=0,haut,ombre=0,nu=false,etage=false,dessin,cache}){
      const dx=B[0]-A[0],dz=B[1]-A[1],L=hypot(dx,dz),tx=dx/L,tz=dz/L,ex=L/(x[1]-x[0]),eh=haut?haut/(h[1]-h[0]):ex;
      return {A,B,x,h,bas,cache,eh,ex,tx,tz,nx:tz,nz:-tx,ombre,nu,etage,dessin,face:abs(tz)<1e-6,
        P:(q,d)=>{const s=(q-x[0])*ex;return [A[0]+tx*s+tz*d,A[1]+tz*s-tx*d];},H:q=>bas+(q-h[0])*eh};
    }
    // Une face se voit si l'œil est du côté où elle regarde. L'œil est à 12 m devant la ligne de Hana, à 2,04 m de haut.
    const voit=(v,[X,z],h,nx,nh,nz)=>((v.eye-MILIEU)/METRE-X)*nx+(OEIL-h)*nh-(RECUL+z)*nz>0;
    const teintes=new Map();
    function teinte(v,rgb,f){
      const {ombre:n,or,gris}=v.h;if(!v.heure)v.heure=[n,or,gris].map(a=>round(a*28)).join()+' ';const cle=v.heure+rgb[0]+' '+rgb[1]+' '+rgb[2]+' '+f;let t=teintes.get(cle);
      if(!t){
        if(teintes.size>1500)teintes.clear();
        const o=or*.36,q=gris*.13*(1-n);t='rgb('+rgb.map((c,i)=>{c*=f*(1-n*(1-teinteNuit[i]))*(1-o*(1-[1,.69,.55][i]));return round(borne(c+([57,64,94][i]-c)*q,0,255));}).join()+')';teintes.set(cle,t);
      }
      return t;
    }
    // Une face unie, avec un trait fin sur ses bords comme dans le dessin.
    function quad(v,points,encre,trait=.5){
      const {c}=v;c.beginPath();for(const [X,h,z] of points)c.lineTo(vu(X,z,v.eye),pied(h,z));c.closePath();
      c.fillStyle=encre;c.fill();c.lineJoin='round';
      if(trait){const f=c.globalAlpha;c.globalAlpha=f*trait;c.strokeStyle='#15111a';c.lineWidth=1.1;c.stroke();c.globalAlpha=f;}else{c.strokeStyle=encre;c.lineWidth=.9;c.stroke();}
    }
    // Le côté d'un objet : plus sombre contre le mur, et un trait de tôle sur les plus grands.
    // bas, haut : du mur (X, z) jusqu'au devant (Y, w).
    function cote(v,[X,z],[Y,w],h0,h1,rgb,f,tole){
      const {c}=v,a=vu(X,z,v.eye),b=vu(Y,w,v.eye),L=abs(b-a);if(L<.4)return;
      let encre=teinte(v,rgb,f*.9);if(L>4){encre=c.createLinearGradient(a,0,b,0);encre.addColorStop(0,teinte(v,rgb,f*.66));encre.addColorStop(1,teinte(v,rgb,f*1.06));}
      quad(v,[[X,h0,z],[X,h1,z],[Y,h1,w],[Y,h0,w]],encre);
      if(!tole||L<12)return;
      const P=(u,q)=>{const s=X+(Y-X)*u,t=z+(w-z)*u;return [vu(s,t,v.eye),pied(h0+(h1-h0)*q,t)];};
      c.save();c.lineWidth=1;c.lineJoin='round';
      for(const [d,encre] of [[1,teinte(v,rgb,f*1.35)],[0,'#15111a']]){c.globalAlpha=d?.5:.55;c.strokeStyle=encre;c.beginPath();for(const [u,q] of [[.16,.08],[.16,.92],[.86,.92],[.86,.08]]){const [x,y]=P(u,q);c.lineTo(x+d,y+d);}c.closePath();for(let i=0;i<4;i++){const y=.2+i*.05;c.moveTo(...P(.3,y).map(q=>q+d));c.lineTo(...P(.72,y).map(q=>q+d));}c.stroke();}
      c.restore();
    }
    const tige=(v,F,[x0,h0,d0],[x1,h1,d1],encre,epais,bout='round')=>{
      const {c}=v,[X,z]=F.P(x0,d0),[Y,w]=F.P(x1,d1),e=max(1.2,epais*k(z)*METRE);c.save();c.lineCap=bout;
      for(const [s,l] of [['#15111a',e+1.2],[encre,e]]){c.strokeStyle=s;c.lineWidth=l;c.beginPath();c.moveTo(vu(X,z,v.eye),pied(F.H(h0),z));c.lineTo(vu(Y,w,v.eye),pied(F.H(h1),w));c.stroke();}c.restore();
    };
    // Un morceau du dessin, parallèle au mur, à la distance d devant lui. Ce qui sort de la partie montrée du mur est coupé.
    function plaque(v,F,atlas,box,[x,h,l,t],d,ombre=F.ombre){
      const a=max(x,F.x[0]),b=min(x+l,F.x[1]),c=max(h,F.h[0]),e=min(h+t,F.h[1]);if(b-a<.004||e-c<.004)return;
      const [sx,sy,w,q]=box,s=[sx+w*(a-x)/l,sy+q*(1-(e-h)/t),w*(b-a)/l,q*(e-c)/t],[X0,z0]=F.P(a,d),[X1,z1]=F.P(b,d);
      if(F.face)pose(v,atlas,s,X0,F.H(c),z0,X1-X0,{t:(e-c)*F.eh});
      else pan(v,atlas,s,[X0,X1],F.H(c),z0,z1,(e-c)*F.eh,{ombre,net:false});
    }

    // --- Une vitrine ouverte : on voit la pièce au travers. Il reste un reflet du ciel, les montants, et ce qui est collé sur la vitre -----------
    function vitrage(v,F,atlas,o){
      const {c}=v,z=F.A[1]-o.d,e=k(z)*METRE,X=q=>vu(F.P(q,0)[0],z,v.eye),Y=q=>pied(F.H(q),z),[x,h,l,t]=o.r,a=X(x),b=X(x+l),y=Y(h+t),w=Y(h);
      // La pièce dessinée, à sa vraie distance derrière la vitre : en marchant, elle glisse moins vite que son cadre.
      if(o.g){
        const [fond,box,marge]=o.g,L=b-a,W=L*(1+2*marge)*1.04,H=(w-y)*1.04,m=(a+b)/2,jeu=(W-L)/2-1,dx=max(-jeu,min(jeu,(v.eye-m)*(1-k(z+fond)/k(z))));
        c.save();c.beginPath();c.rect(a,y,L,w-y);c.clip();c.drawImage(v.planche(atlas),...box,m-W/2+dx,y-(H-w+y)/2,W,H);
        const g=c.createLinearGradient(0,y,0,y+min(26,w-y));g.addColorStop(0,'rgba(18,14,30,.34)');g.addColorStop(1,'rgba(18,14,30,0)');c.fillStyle=g;c.fillRect(a,y,L,min(26,w-y));c.restore();
      }
      if((o.o.length||o.g)&&!o.un){
        c.save();c.beginPath();if(o.b){c.moveTo(X(o.b[0]),Y(o.b[1]));c.lineTo(X(o.b[2]),Y(o.b[3]));c.lineTo(b,w);c.closePath();}else c.rect(a,y,b-a,w-y);c.clip();
        const g=c.createLinearGradient(0,y,0,w);g.addColorStop(0,'rgba(170,190,226,.13)');g.addColorStop(.7,'rgba(170,190,226,.02)');c.fillStyle=g;c.fillRect(a,y,b-a,w-y);
        c.fillStyle='rgba(214,226,246,.05)';for(const [u,q] of [[.22,.1],[.38,.03],[.74,.13]]){const m=a+(b-a)*u,n=(b-a)*q,p=(w-y)*.4;c.beginPath();c.moveTo(m,y);c.lineTo(m+n,y);c.lineTo(m+n-p,w);c.lineTo(m-p,w);c.fill();}
        c.restore();
      }
      if(o.k)plaque(v,F,atlas,o.k[1],o.k[0],o.d);
      const noir=teinte(v,ENCRES[0],1);
      for(const [q0,q1,q2,q3] of o.a||[]){const m=X((q0+q1)/2),r=X(q1)-m,s=Y(q2)-Y(q3)-1;c.fillStyle=noir;c.beginPath();c.moveTo(X(q0),Y(q3)-1);c.lineTo(X(q1),Y(q3)-1);c.lineTo(X(q1),Y(q2));c.ellipse(m,Y(q2),r-1,s,0,0,-Math.PI,true);c.closePath();c.fill();}
      for(const [q,u,L,T,n] of o.o){
        const g=X(q),r=Y(u+T),W=L*F.ex*e,H=T*F.eh*e;c.fillStyle=teinte(v,ENCRES[n],1);c.fillRect(g,r,W,H);
        // Une arête un peu plus claire : le montant a une épaisseur.
        c.fillStyle=teinte(v,ENCRES[n],1.5);if(H>W)c.fillRect(g,r,.6,H);else c.fillRect(g,r,W,.6);
      }
      if(o.b){const [q0,u0,q1,u1,E]=o.b;c.strokeStyle=noir;c.lineWidth=E*e;c.beginPath();c.moveTo(X(q0),Y(u0));c.lineTo(X(q1),Y(u1));c.stroke();}
    }
    // --- De loin, l'épaisseur ne fait que quelques points : des bandes droites suffisent, et le jeu reste fluide -----------
    const bandeau=(c,encre,a,b,g,d)=>{if(d-g>.15&&b-a>.15){c.fillStyle=encre;c.fillRect(a,g,b-a,d-g);}};
    function deLoin(v,F,atlas,o){
      const {c}=v,[x,h,l,t]=o.r,z=F.A[1],p=o.d,w=z-p,X0=F.P(x,0)[0],X1=F.P(x+l,0)[0],b=F.H(h),q=F.H(h+t),a0=vu(X0,z,v.eye),a1=vu(X1,z,v.eye),y0=pied(q,z),y1=pied(b,z),g0=vu(X0,w,v.eye),g1=vu(X1,w,v.eye),f0=pied(q,w),f1=pied(b,w);
      if(p<0){
        // Un trou : ses côtés, son dessous de linteau, son appui, puis la fenêtre au fond.
        // Derrière une vitrine ouverte, on laisse voir la pièce : seulement les deux côtés du trou.
        if(o.o){if(!o.c){bandeau(c,teinte(v,o.e,.66),a0-.3,g0+.4,y0-.3,y1+.3);bandeau(c,teinte(v,o.e,.66),g1-.4,a1+.3,y0-.3,y1+.3);}}
        else bandeau(c,teinte(v,o.e,.66),a0-.3,a1+.3,y0-.3,y1+.3);
        if(f0>y0)bandeau(c,teinte(v,o.e,.4),a0,a1,y0,f0+.4);if(f1<y1&&h>.05)bandeau(c,teinte(v,o.e,1.02),a0,a1,f1-.4,y1);
      }else{
        if(g0>a0)bandeau(c,teinte(v,o.e,.62),a0,g0+.4,min(y0,f0)+abs(y0-f0)*.5,max(y1,f1)-abs(y1-f1)*.5);if(g1<a1)bandeau(c,teinte(v,o.e,.62),g1-.4,a1,min(y0,f0)+abs(y0-f0)*.5,max(y1,f1)-abs(y1-f1)*.5);
        if(f1<y1)bandeau(c,teinte(v,o.e,.4),min(a0,g0)+abs(a0-g0)*.5,max(a1,g1)-abs(a1-g1)*.5,f1-.4,y1);
      }
      if(o.o)vitrage(v,F,atlas,o);else plaque(v,F,atlas,o.s,o.r,p);
    }

    // --- Une boîte : son devant vient du dessin, ses côtés ont sa couleur ---------------------------------
    function boite(v,F,atlas,o){
      const [x,h,l,t]=o.r,d=o.d,x1=x+l,h1=h+t,[h0,hh]=[max(h,F.h[0]),min(h1,F.h[1])];if(hh-h0<.02)return;
      // Un petit objet coupé par le bord du mur n'est pas posé là ; une corniche, elle, court d'un bout à l'autre.
      if(l<2.4&&(x<F.x[0]-.02||x1>F.x[1]+.02))return;
      const g=max(x,F.x[0]),r=min(x1,F.x[1]);if(r-g<.02)return;
      const A0=F.P(g,0),A1=F.P(g,d),B0=F.P(r,0),B1=F.P(r,d),b=F.H(h0),c=F.H(hh),lampe=F.face?.62:.88;
      for(const q of o.co||[]){tige(v,F,[q,h0-.34,.012],[q,h0-.02,.012],teinte(v,FER,1.25),.03);tige(v,F,[q,h0-.3,.01],[q,h0-.03,d*.86],teinte(v,FER,1.15),.026);tige(v,F,[q,h0-.02,.01],[q,h0-.02,d*.96],teinte(v,FER,1.4),.03);}
      if(voit(v,A0,b,-F.tx,0,-F.tz))cote(v,A0,A1,b,c,o.e,lampe,o.co);
      if(voit(v,B0,b,F.tx,0,F.tz))cote(v,B0,B1,b,c,o.e,lampe,o.co);
      if(b>OEIL)quad(v,[[A1[0],b,A1[1]],[B1[0],b,B1[1]],[B0[0],b,B0[1]],[A0[0],b,A0[1]]],teinte(v,o.e,.4));
      if(c<OEIL)quad(v,[[A1[0],c,A1[1]],[B1[0],c,B1[1]],[B0[0],c,B0[1]],[A0[0],c,A0[1]]],teinte(v,o.e,1.12));
      plaque(v,F,atlas,o.s,o.r,d);if(!v.figee)helice(v,F,atlas,o);
    }
    // L'hélice d'un climatiseur tourne derrière sa grille, à la distance exacte de sa façade.
    function helice(v,F,atlas,o){
      const d=helices&&!helices.arret()&&helices.dans(atlas,o.s);if(!d)return;const [x,h,l,t]=o.r;
      for(const q of d)plaque(v,F,'helices',helices.vue(v,q,F.A[0]+x),[x+l*q.x,h+t*(1-q.y-q.t),l*q.l,t*q.t],o.d,0);
    }
    // Les hélices d'un mur gardé.
    const tournent=new Map();
    function tourne(v,F,atlas,nom){
      if(!helices||helices.arret())return;let l=tournent.get(nom);if(!l){l=(reliefs[nom]||[]).filter(o=>o.t==='b'&&helices.dans(atlas,o.s));if(helices.pret(atlas))tournent.set(nom,l);}
      for(const o of l)helice(v,F,atlas,o);
    }

    // --- Un creux : l'épaisseur du mur, puis la porte ou la fenêtre au fond. Le mur, dessiné après, cache le reste ----------
    // Les côtés du trou montrent la matière du mur, prise juste à côté.
    function joue(v,F,atlas,nom,x,h0,h1,p,s){
      const D=F.dessin,box=boites[atlas]?.[nom];if(!D||!box)return false;const w=min(p,.24),a=s<0?x-w:x;if(a<D[0]||a+w>D[0]+D[2]||h1-h0<.05)return false;
      const kx=box[2]/D[2],ky=box[3]/D[3],src=[box[0]+(a-D[0])*kx,box[1]+box[3]-(h1-D[1])*ky,w*kx,(h1-h0)*ky],q=x+s*.02,U=F.P(q,0),V=F.P(x-s*.015,-p),[G,R]=vu(...U,v.eye)<vu(...V,v.eye)?[U,V]:[V,U];
      pan(v,atlas,src,[G[0],R[0]],F.H(h0),G[1],R[1],(h1-h0)*F.eh,{ombre:.2});quad(v,[[...G,0],[...R,0],[...R,1],[...G,1]].map(([X,z,q])=>[X,F.H(q?h1:h0),z]),F.face?'rgba(20,12,20,.4)':'rgba(20,12,20,.2)',0);
      const {c}=v,f=vu(...V,v.eye);c.save();c.globalAlpha*=.6;c.strokeStyle='#15111a';c.lineWidth=1.1;c.beginPath();c.moveTo(f,pied(F.H(h0),V[1]));c.lineTo(f,pied(F.H(h1),V[1]));c.stroke();c.restore();return true;
    }
    function creux(v,F,atlas,o,nom){
      const p=-o.d,[x,h,l,t]=o.r,a=max(x,F.x[0]),b=min(x+l,F.x[1]),c=max(h,F.h[0]),e=min(h+t,F.h[1]);if(b-a<.05||e-c<.05)return;
      const tour=o.c?o.c.map(([q,w])=>[borne(q,a,b),borne(w,c,e)]):[[a,c],[a,e],[b,e],[b,c]];
      if(o.o)vitrage(v,F,atlas,o);else plaque(v,F,atlas,o.s,o.r,-p);
      for(let i=0;i<tour.length;i++){
        const [x0,h0]=tour[i],[x1,h1]=tour[(i+1)%tour.length],dx=x1-x0,dh=h1-h0,L=hypot(dx,dh);if(L<.004)continue;
        // Au ras du sol, il n'y a pas de seuil : c'est le pavé qui continue.
        const bas=dx<0&&abs(dh)<.01;if(bas&&h0<.03)continue;
        // La face commence un peu sous le mur et finit un peu sur la fenêtre : aucun jour entre les trois.
        const n0=dh/L*.02,n1=-dx/L*.02,[X0,z0]=F.P(x0-n0,0),[X1,z1]=F.P(x1-n0,0),[X2,z2]=F.P(x1+n0*.8,-p),[X3,z3]=F.P(x0+n0*.8,-p),haut=dx>0?dx/L:0;
        // Tour du trou dans le sens des aiguilles d'une montre : la face regarde vers le milieu du trou.
        const nx=dh/L,nh=-dx/L;if(!voit(v,[X0,z0],F.H(h0),F.tx*nx,nh,F.tz*nx))continue;
        if(!o.c&&!dx&&!o.un&&joue(v,F,atlas,nom,x0,min(h0,h1),max(h0,h1),p,-nx))continue;
        quad(v,[[X0,F.H(h0-n1),z0],[X1,F.H(h1-n1),z1],[X2,F.H(h1+n1*.8),z2],[X3,F.H(h0+n1*.8),z3]],teinte(v,o.e,bas?1.02:.66-.3*haut),o.c?0:.5);
      }
    }

    // --- Une forme découpée : tuyau, lampe, basket, disque ------------------------------------------------------
    // Son épaisseur : la même silhouette, sombre, répétée du mur jusqu'à elle.
    const silhouettes=new Map();
    function silhouette(atlas,box,encre){
      const cle=atlas+box[0]+'_'+box[1];let s=silhouettes.get(cle);
      if(!s){const c=toile(ceil(box[2]),ceil(box[3]));c.drawImage(images[atlas],...box,0,0,c.canvas.width,c.canvas.height);c.globalCompositeOperation='source-in';silhouettes.set(cle,s={c,encre:''});}
      if(s.encre!==encre){s.c.fillStyle=encre;s.c.fillRect(0,0,s.c.canvas.width,s.c.canvas.height);s.encre=encre;}
      return s.c.canvas;
    }
    // Sur un mur de biais, une grosse gaine ne peut pas longer le mur sans changer de largeur : son coude rentre dans le mur, derrière une plaque d'acier.
    // mu : [x, h], la partie du dessin gardée, du haut de la gaine jusqu'au mur.
    function gaine(v,F,atlas,o){
      const [x,h,l,t]=o.r,[x1,h0]=o.mu,c=x1-o.d,r=.36,m=h0+.29,[X,z]=F.P(c,o.d),w=x1-x,q=h+t-h0;if(c-.3<F.x[0]||c+.3>F.x[1]||h0<F.h[0]||h+t+.5>F.h[1])return;
      if(voit(v,F.A,0,F.nx,0,F.nz)){const [a,b]=[F.P(c-r,.02),F.P(c+r,.02)];quad(v,[[a[0],F.H(m-r),a[1]],[a[0],F.H(m+r),a[1]],[b[0],F.H(m+r),b[1]],[b[0],F.H(m-r),b[1]]],teinte(v,o.e,.8),.8);}
      const [sx,sy,L,H]=o.s,droite=F.nx<0;pose(v,atlas,[sx,sy,L*w/l,H*q/t],droite?X+o.d-w:X-o.d,F.H(h0),z,w,{t:q*F.eh,miroir:!droite});
    }
    function forme(v,F,atlas,o){
      if(o.mu&&!F.face){gaine(v,F,atlas,o);return;}
      const [x,h,l,t]=o.r,d=o.d,acier=teinte(v,o.e,.55),fer=teinte(v,FER,.9);if(x>F.x[1]||x+l<F.x[0]||h>F.h[1]||h+t<F.h[0])return;
      for(const [q,w,e] of o.pa||[])if(w>F.h[0]&&w<F.h[1])tige(v,F,[q,w,0],[q,w,d],acier,e,'butt');
      if(o.br){const [q,w]=o.br,[a,b]=[F.P(q-.05,.012),F.P(q+.05,.012)];quad(v,[[a[0],F.H(w-.07),a[1]],[a[0],F.H(w+.07),a[1]],[b[0],F.H(w+.07),b[1]],[b[0],F.H(w-.07),b[1]]],teinte(v,FER,1.25),.7);tige(v,F,[q,w,.012],[q,w,d],fer,.032,'butt');}
      if(o.ep!==undefined&&F.face){
        const [X]=F.P(x,0),z0=F.A[1]-o.ep,z1=F.A[1]-d,ecart=max(...[X,X+l*F.ex].map(q=>abs(vu(q,z1,v.eye)-vu(q,z0,v.eye))),pied(F.H(h+t),z0)-pied(F.H(h+t),z1)),n=max(1,ceil(ecart/1.8)),img=silhouette(atlas,o.s,teinte(v,o.e,.42));
        for(let i=0;i<n;i++){const z=z0+(z1-z0)*i/n,e=k(z)*METRE;v.c.drawImage(img,vu(X,z,v.eye),pied(F.H(h+t),z),l*F.ex*e,t*F.eh*e);}
      }
      // Un tuyau est rond : sur un mur de biais, on le voit toujours de toute sa largeur.
      if(o.v&&!F.face){
        // Un mur trop bas n'en montrerait qu'un bout coupé : il n'est pas posé là.
        if(x<F.x[0]-.2||x+l>F.x[1]+.2)return;
        const [X,z]=F.P(x+l/2,d),a=max(h,F.h[0]),b=min(h+t,F.h[1]),[sx,sy,w,q]=o.s;if(b-a<(a===h?t*.3:.02))return;
        pose(v,atlas,[sx,sy+q*(1-(b-h)/t),w,q*(b-a)/t],X-l/2,F.H(a),z,l,{t:(b-a)*F.eh});return;
      }
      plaque(v,F,atlas,o.s,o.r,d,0);
    }

    // --- Un auvent : chaque rangée du dessin à sa vraie avancée, et le côté que l'on découvre est fermé ---------------
    const avance=(profil,h)=>{let i=0;while(i<profil.length-2&&h<profil[i+1][0])i++;const [a,d]=profil[i],[b,e]=profil[i+1];return d+(e-d)*borne((h-a)/(b-a));};
    function auvent(v,F,atlas,o){
      const [x,h,l,t]=o.r,[sx,sy,w,q]=o.s,{c}=v,img=v.planche(atlas),z=F.A[1],oeil=(v.eye-MILIEU)/METRE,points=o.bo.map(([w,a,b])=>[w,a,b,avance(o.pr,w)]);
      const [,g,r,e]=points.at(-1),bas=F.H(h+.03),G=F.P(g,0)[0],D=F.P(r,0)[0];
      if(bas>OEIL)quad(v,[[G,bas,z-e],[D,bas,z-e],[D,bas-.09,z],[G,bas-.09,z]],teinte(v,o.e,.3),0);
      // Le côté : du bord de la toile jusqu'au mur.
      for(const s of [1,2])if(s===1?oeil<G:oeil>D){
        const bord=points.map(p=>[F.P(p[s],0)[0],F.H(p[0]),z-p[3]]),plan=max(...points.slice(3).map(p=>p[3]))>0;if(!plan)continue;
        quad(v,[...bord,...bord.map(([X,h])=>[X,h,z]).reverse()],teinte(v,o.e,.45),.9);
        // Rangée par rangée, le bout du dessin continue vers le mur, en miroir : les tuiles restent des tuiles, la toile reste de la toile.
        const R=round(borne(t*k(z)*METRE/4.5,6,32));let j=0;
        for(let i=0;i<R;i++){
          const a=h+t*(1-i/R),b=h+t*(1-(i+1)/R),m=(a+b)/2,d=avance(o.pr,m);if(d<.03)continue;
          while(j<points.length-2&&m<points[j+1][0])j++;
          const A=points[j],B=points[j+1],bout=A[s]+(B[s]-A[s])*borne((A[0]-m)/(A[0]-B[0]||1)),[X]=F.P(bout,0),f=vu(X,z-d,v.eye),L=vu(X,z,v.eye)-f;if(abs(L)<.4)continue;
          const y=pied(F.H(a),z-d),y1=pied(F.H(b),z-d),l1=min(d*.45,l*.1)*w/l,x0=sx+(bout-x)/l*w;
          c.save();c.transform(L,pied(F.H(m),z)-pied(F.H(m),z-d),0,1,f,y);
          if(s===1)c.drawImage(img,x0,sy+q*i/R,l1,q/R,0,0,1.02,y1-y+.7);else{c.scale(-1,1);c.drawImage(img,x0-l1,sy+q*i/R,l1,q/R,-1.02,0,1.02,y1-y+.7);}
          c.restore();
        }
        // Plus sombre en allant vers le mur.
        {const f=vu(bord.at(-1)[0],bord.at(-1)[2],v.eye),m=vu(bord.at(-1)[0],z,v.eye),g=c.createLinearGradient(f,0,m,0);g.addColorStop(0,'rgba(20,14,26,.34)');g.addColorStop(1,'rgba(20,14,26,.66)');quad(v,[...bord,...bord.map(([X,h])=>[X,h,z]).reverse()],g,.8);}
      }
      // Chaque rangée penche un peu, comme la pente : les bords des tuiles et des rayures restent droits.
      const n=round(borne(t*k(z)*METRE/4,8,40))*(o.fin||1),X=F.P(x,0)[0],L=l*F.ex,mi=X+L/2;let z0=z-avance(o.pr,h+t),y0=pied(F.H(h+t),z0);
      for(let i=0;i<n;i++){
        const b=h+t*(1-(i+1)/n),z1=z-avance(o.pr,b),y1=pied(F.H(b),z1);if(y1-y0<.05)continue;
        const f=(vu(mi,z1,v.eye)-vu(mi,z0,v.eye))/(y1-y0),zi=(z0+z1)/2,m=(y0+y1)/2;
        c.transform(1,0,f,1,-f*m,0);c.drawImage(img,sx,sy+q*i/n,w,q/n,vu(X,zi,v.eye),y0,L*k(zi)*METRE,y1-y0+(i<n-1?.6:0));c.transform(1,0,-f,1,f*m,0);y0=y1;z0=z1;
      }
    }

    // --- Tout un mur ------------------------------------------------------------------------------------------------------
    const SORTES={b:boite,f:forme,a:auvent,c:creux},DE_LOIN=15,leger=(F,o)=>F.face&&F.A[1]>DE_LOIN&&(o.t==='c'&&!o.c||o.t==='b'&&o.d<.3&&!o.co)?deLoin:SORTES[o.t];
    // De face, le plus près du mur d'abord. De biais : ce qui court le long du mur, puis du plus loin au plus proche.
    const ordre=(F,o)=>F.face?o.d:o.d<.11&&!o.v?o.d-99:-F.P(o.r[0]+o.r[2]/2,o.d)[1];
    const tris=new Map();
    // quoi : 'mur', 'objets', ou un choix d'objets à redessiner, quand quelque chose passe entre le mur et eux.
    function mur(v,F,atlas,nom,peint,quoi){
      const liste=reliefs[nom]||[];let l;
      if(F.face){l=tris.get(nom);if(!l)tris.set(nom,l=[...liste].sort((a,b)=>a.d-b.d));}else{const cle=nom+(F.tz>0?' +':' -');l=tris.get(cle);if(!l)tris.set(cle,l=liste.map(o=>[ordre(F,o),o]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]));}
      const devant=voit(v,F.A,0,F.nx,0,F.nz),choix=typeof quoi==='function'?quoi:null;
      if(devant&&!choix&&quoi!=='objets'){for(const o of l)if(o.d<0&&(!F.nu||o.t==='c')&&!F.cache?.(o))leger(F,o)(v,F,atlas,o,nom);peint();}
      if(F.nu||quoi==='mur')return;
      for(const o of l)if(o.d>=0&&!F.cache?.(o)&&(!choix||choix(o))&&(devant||o.r[2]<2.4)&&!(F.etage&&o.u)){
        const a=F.P(max(o.r[0],F.x[0]),0),b=F.P(min(o.r[0]+o.r[2],F.x[1]),0);if(loin(v,min(vu(...a,v.eye),vu(...b,v.eye))-90,max(vu(...a,v.eye),vu(...b,v.eye))+90))continue;
        leger(F,o)(v,F,o.at||atlas,o);
      }
    }
    return {cadre,mur,tourne,teinte,quad,avance,voit};
  };
})();
