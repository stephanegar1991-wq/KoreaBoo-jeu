// Les hélices tournent à leur vraie vitesse : les climatiseurs des façades et des toits, les turbines d'aération, les ventilateurs des ordinateurs du Respawn.
// À cinq tours par seconde, personne ne voit une pale nette : elle laisse une traînée. Le jeu prépare donc dix poses de chaque hélice, avec le flou d'une image, et l'œil fait le reste.
// La grille et le moyeu ne bougent pas : ils viennent du dessin, dans la même lumière. Rien n'est peint en plus dans les images.
// KoreaHelices(outils de metres.js, chemin) rend, pour les rues comme pour les pièces :
//   dans(planche, place) : les hélices d'un dessin, ou null. vue(v, q, graine) : la pose du moment, à prendre dans la planche « helices ». graine : deux voisins ne tournent pas ensemble.
//   sur(v, planche, nom, X, h, z, l, t) : les hélices d'un dessin posé de face. Un objet accroché à un mur passe par relief.js.
(() => {
  'use strict';
  const {min,max,abs,floor,ceil,sqrt,sin,cos,hypot,atan2,PI}=Math;
  // CADENCE : les tours par seconde d'un climatiseur (300 tours par minute, un vrai par temps doux). Plus vite, l'écran ne montrerait plus dans quel sens il tourne. N : les poses d'une hélice. PAS : une hélice n'avance jamais de plus que cela d'une image à l'autre, en part de l'écart entre deux pales ; au-delà, l'œil la verrait tourner à l'envers.
  const CADENCE=5,PALES=3,N=10,PAS=.42,FIN=1.5,VENTILO=20;
  // Où est chaque hélice, en points de sa planche. x, y : le moyeu. r : la longueur des pales. m : le rayon du moyeu. d : le disque que l'on voit [x, y, demi-largeur, demi-hauteur], s'il n'est pas centré sur lui.
  // force : la clarté des pales, comparée à la tôle du climatiseur. peintes : les pales sont déjà dans le dessin, il faut d'abord les enlever. comme : même hélice qu'une autre de la liste.
  // turbine : [demi-largeur, demi-hauteur] de la boule d'aération, qui tourne avec le vent. led : un ventilateur d'ordinateur, éclairé par-derrière.
  const CLIM=(x,y,r,m,plus)=>({x,y,r,m,force:.6,...plus}),BBQ=[[871.4,164.8],[873.6,120.6],[875.9,323.6],[875,502.8],[876.5,678.6],[1274.8,114.6],[1275.2,337.6],[1275.2,520],[1277.4,675]];
  const DISQUES={
    'assets/grande-rue/dehors':[CLIM(1118.8,31.1,24.4,6.2,{force:.86,peintes:true})],
    'assets/grande-rue/toits':[CLIM(1250.9,24.9,17.6,4.6),CLIM(1310.4,24.9,17.6,4.6,{comme:0}),CLIM(1369.8,24.9,17.6,4.6,{comme:0}),{x:180.8,y:220.4,turbine:[20.8,17],bas:12,encre:'#4a4450'}],
    'assets/industrielle/toits':[CLIM(501.2,19.5,13.2,2.4),CLIM(551.7,19.5,13.2,2.4,{comme:0}),CLIM(601.7,19.5,13.2,2.4,{comme:0}),{x:366.5,y:15,turbine:[17.4,13.6],bas:13,encre:'#17131c'}],
    'assets/industrielle/facades-2':[CLIM(551.3,887,25.6,5,{d:[551.3,887,25,25.6]})],
    'assets/industrielle/facades-3':[CLIM(526.2,963.4,24.2,6.2,{d:[529.2,963,21,23.8]}),CLIM(622.8,960,23.4,5.1)],
    'assets/industrielle/facades-4':[CLIM(514.9,938,20.7,4.3,{d:[515.3,938.3,20.7,19]}),CLIM(421.4,942.9,21.9,4.8)],
    'assets/industrielle/facades-5':[CLIM(37,822.1,25.4,5.7)],
    'assets/industrielle/murs':[CLIM(1298.4,1217.9,38.8,10.2)],
    'assets/industrielle/ville-1':BBQ.map(([x,y],i)=>CLIM(x,y,11.2,3,i?{comme:0}:{})),
    'assets/rooms/respawn/meubles':[197,244.7].map((y,i)=>({x:343.3,y,r:18.8,m:7.2,led:true,...i?{comme:0}:{}}))
  };
  const reste=a=>a-floor(a);

  // --- Le flou des pales, une seule fois pour tout le jeu --------------------------------------------------
  // Une bande de N disques : la part du temps où une pale passe devant chaque point. n : le nombre de pales. large : la demi-largeur d'une pale à la pointe, en radians. flou : ce qu'elle parcourt pendant que l'œil regarde, en part de l'écart entre deux pales.
  const TAILLE=96,masques=new Map();
  function masque(toile,n,large,flou){
    const cle=[n,large,flou].join();if(masques.has(cle))return masques.get(cle);
    const c=toile(TAILLE*N,TAILLE),d=c.createImageData(TAILLE*N,TAILLE),P=2*PI/n,B=P*flou,h=TAILLE/2;
    for(let y=0;y<TAILLE;y++)for(let x=0;x<TAILLE;x++){
      const u=(x+.5-h)/h,v=(y+.5-h)/h,r=hypot(u,v);if(r>.99||r<.1)continue;
      // La pale s'élargit vers le milieu, se courbe vers l'arrière et finit un peu avant la grille.
      const w=large*(.72+.5*r-.24*r*r),a=atan2(v,u)+.7*(r-.4),bord=min(1,(.99-r)/.05);
      for(let i=0;i<N;i++){
        const q=reste((a-i/N*P)/P+.5)*P-P/2;let s=0;for(let k=-2;k<3;k++)s+=max(0,min(q+B/2,w+k*P)-max(q-B/2,k*P-w));
        const j=(y*TAILLE*N+i*TAILLE+x)*4;d.data[j]=d.data[j+1]=d.data[j+2]=255;d.data[j+3]=255*bord*min(1,s/B);
      }
    }
    c.putImageData(d,0,0);masques.set(cle,c.canvas);return c.canvas;
  }

  // --- Le temps --------------------------------------------------------------------------------------------------
  // Le même pour toutes : il s'arrête avec le jeu et n'avance qu'une fois par image.
  let image=-1,avant=0,tours=0,souffle=0,ventilo=0;
  function temps(v){
    const n=window.KoreaLumiere?.tour??v.t;if(n===image)return;image=n;const dt=min(.1,max(0,v.t-avant));avant=v.t;
    tours+=min(CADENCE*PALES*dt,PAS);ventilo+=min(VENTILO*7*dt,PAS);souffle+=min((.35+1.5*(v.l?.wind||0))*14*dt,PAS);
  }

  window.KoreaHelices=(outils,chemin)=>{
    const {images,planches,toile,nuit,ajoute,pose,k,METRE,calme}=outils,listes=new Map(),places=new WeakMap();let types=null;
    const liste=nom=>{let l=listes.get(nom);if(l===undefined)listes.set(nom,l=DISQUES[chemin(nom)]||null);return l;};

    // --- Les dix poses de chaque hélice, pour le jour et pour le soir -------------------------------------------
    function disque(c,img,e,i,S,x0,y0){
      const K=FIN,p=toile(S,S),R=S/2/K,src=[e.x-R,e.y-R,2*R,2*R],[dx,dy,rx,ry]=e.d||[e.x,e.y,e.r,e.r],rond=(q,x,y,a,b=a)=>{q.beginPath();q.ellipse((x-e.x+R)*K,(y-e.y+R)*K,a*K,b*K,0,0,7);};
      const b=toile(S,S),m=masque(toile,e.led?7:PALES,e.led?.12:.56,e.led?.5:.34),L=2*e.r*K;
      b.drawImage(img,...src,0,0,S,S);
      const tourne=(mode,angle,alpha=1)=>{b.save();b.globalCompositeOperation=mode;b.globalAlpha=alpha;rond(b,e.x,e.y,e.r-.4);b.clip();b.translate(S/2,S/2);b.rotate(angle);b.drawImage(img,...src,-S/2,-S/2,S,S);b.restore();};
      if(e.peintes){
        // Les trois pales peintes disparaissent : à leur place, on remet le fond sombre et les cercles de la grille pris juste à côté, puis ses rayons.
        for(const a of [1,-1,1.13,-1.13,.87,-.87,.75,-.75])tourne('darken',a*PI/3);
        b.save();b.strokeStyle='rgba(226,220,212,.42)';b.lineWidth=.9*K;b.beginPath();for(let j=0;j<8;j++){const a=j*PI/4;b.moveTo(S/2+cos(a)*e.m*K,S/2+sin(a)*e.m*K);b.lineTo(S/2+cos(a)*(e.r-.6)*K,S/2+sin(a)*(e.r-.6)*K);}b.stroke();b.restore();
      }
      if(e.led)for(let j=1;j<14;j++)tourne('source-over',j*PI/7+.11*j,1/(j+1));
      // Les pales ont la couleur de la tôle, prise dans le coin du climatiseur, un peu plus sombre car elles sont derrière la grille.
      p.drawImage(m,i*TAILLE,0,TAILLE,TAILLE,(S-L)/2,(S-L)/2,L,L);p.globalCompositeOperation='source-in';
      if(e.led){p.fillStyle='#0b3a34';p.fillRect(0,0,S,S);}
      else{p.drawImage(img,e.x-e.r*.93,e.y-e.r*.93,2,2,0,0,S,S);p.globalCompositeOperation='source-atop';p.fillStyle='#0c0a12';p.globalAlpha=1-e.force;p.fillRect(0,0,S,S);}
      c.save();c.translate(x0,y0);rond(c,dx,dy,rx-.3,ry-.3);c.clip();
      c.drawImage(b.canvas,0,0);if(e.led){c.globalAlpha=.6;c.drawImage(p.canvas,0,0);c.globalAlpha=1;}
      else{c.globalCompositeOperation='lighten';c.drawImage(p.canvas,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=.34;c.drawImage(b.canvas,0,0);c.globalAlpha=1;}
      rond(c,e.x,e.y,e.m);c.clip();c.drawImage(img,...src,0,0,S,S);c.restore();
    }
    // Une boule de lames verticales : chaque lame glisse d'un bord à l'autre, serrée sur les côtés, large au milieu.
    function boule(c,img,e,i,S,x0,y0){
      const K=FIN,[rx,ry]=e.turbine,R=S/2/K,H=(ry+e.bas)*K,src=[e.x-R,e.y-ry,2*R,ry+e.bas],p=toile(S,ceil(H)),f=toile(6,ceil(H)),cy=ry*K;
      // Le métal, sans ses lames : le dessin très serré, puis étiré.
      f.drawImage(img,...src,0,0,6,H);p.imageSmoothingQuality='high';p.drawImage(f.canvas,.5,0,5,H,0,0,S,H);
      for(let j=0;j<14;j++){
        const a=(j+i/N)/14*2*PI,trait=(dx,encre,l)=>{p.beginPath();for(let q=0;q<=10;q++){const y=-.97+(.97+e.bas/ry)*q/10,b=a+.55*y;if(cos(b)<.06){continue;}p.lineTo(S/2+rx*K*sqrt(max(0,1-y*y))*sin(b)+dx,cy+y*ry*K);}p.strokeStyle=encre;p.lineWidth=l;p.stroke();};
        const large=max(.12,cos(a));trait(0,e.encre,1.5*K*large);trait(1.3*K*large,'rgba(255,255,255,.3)',.8*K*large);
      }
      p.globalCompositeOperation='destination-in';p.drawImage(img,...src,0,0,S,H);c.drawImage(p.canvas,x0,y0);
    }
    function prepare(){
      // Il faut tous les dessins : une seule planche pour tout le lieu.
      const noms=Object.keys(images).filter(n=>!n.endsWith('-soir')&&liste(n));if(noms.some(n=>!images[n].naturalWidth||images[n+'-soir']&&!images[n+'-soir'].naturalWidth))return false;
      const l=noms.flatMap(n=>liste(n).map((e,i)=>({e,n,i})));let W=1,y=0;types=new Map();
      for(const t of l){if(t.e.comme!==undefined)continue;t.S=2*ceil(((t.e.turbine?.[0]||t.e.r)+1)*FIN);t.y=y;W=max(W,t.S*N);y+=t.S+4;}
      const jour=toile(W,max(1,y)),soir=toile(W,max(1,y));
      for(const t of l){
        const {e,n,S}=t,o=S===undefined?types.get(liste(n)[e.comme]).t:t,R=o.S/2/FIN,haut=e.turbine?e.turbine[1]:R,H=e.turbine?e.turbine[1]+e.bas:2*R;
        if(S!==undefined)for(const [c,img] of [[jour,images[n]],[soir,nuit(n)]])for(let i=0;i<N;i++)(e.turbine?boule:disque)(c,img,e,i,S,i*S,t.y);
        types.set(e,{t:o,R,poses:Array.from({length:N},(_,i)=>[i*o.S,o.y,o.S,H*FIN]),coin:[e.x-R,e.y-haut,2*R,H]});
      }
      ajoute('helices',jour.canvas,{},soir.canvas);return true;
    }

    // --- Pour les rues et les pièces ---------------------------------------------------------------------------------
    // Les hélices d'un dessin : leur place, en parts de sa largeur et de sa hauteur depuis son coin haut gauche.
    function dans(atlas,box){
      if(!box||!liste(atlas))return null;let q=places.get(box);if(q!==undefined)return q;if(!types&&!prepare())return null;
      const [x,y,w,h]=box;q=liste(atlas).filter(e=>e.x>x&&e.x<x+w&&e.y>y&&e.y<y+h).map((e,i)=>{const {coin:[a,b,l,t],poses}=types.get(e);return {e,poses,i,x:(a-x)/w,y:(b-y)/h,l:l/w,t:t/h};});
      places.set(box,q=q.length?q:null);return q;
    }
    // La pose du moment. Chaque hélice a sa propre allure, à sept centièmes près.
    function vue(v,q,graine=0){
      temps(v);const s=reste(abs(sin((graine+q.i*3.7)*12.9898)*43758.5453)),a=q.e.turbine?souffle:q.e.led?ventilo:tours;
      return q.poses[min(N-1,floor(reste(a*(.93+.07*s)+s*7)*N))];
    }
    // Un joueur qui préfère peu de mouvement garde le dessin immobile.
    const arret=()=>calme.matches;
    function sur(v,atlas,nom,X,h,z,l,t){
      if(arret())return;const box=typeof nom==='string'?planches[atlas]?.[nom]:nom,d=box&&dans(atlas,box);if(!d)return;const H=t||l*box[3]/box[2];
      for(const q of d)if(q.l*l*k(z)*METRE>5)pose(v,'helices',vue(v,q,X),X+l*q.x,h+H*(1-q.y-q.t),z,l*q.l,{t:H*q.t});
    }
    // Vrai quand il n'y a plus rien à attendre pour cette planche.
    const pret=atlas=>!liste(atlas)||!!types;
    return {dans,vue,sur,arret,pret};
  };
  Object.assign(window.KoreaHelices,{DISQUES,CADENCE,PALES,N,PAS});
})();
