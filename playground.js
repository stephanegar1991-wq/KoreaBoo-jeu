// Le Playground de Hongdae (홍익문화공원), au bout droit de la grande rue. Deux lieux :
// « playground », le pied du parc avec le grand escalier, et « place », en haut, avec la scène sous la toile.
// Tout est en mètres, relevé sur le vrai parc : X depuis le milieu du lieu, h la hauteur, z la distance derrière la ligne où marche Hana.
// Une seule règle : k=12/(12+z) donne à la fois la taille, la hauteur sur l'image et la vitesse. Ne jamais régler l'une sans les autres.
(() => {
  'use strict';
  const {sin,cos,min,max,abs,floor,round,PI}=Math;
  const HORIZON=659,LIGNE=907,RECUL=12,OEIL=2.04,METRE=1080*.186/1.65,LARGE=4200,MILIEU=LARGE/2;
  const k=z=>RECUL/(RECUL+z),pied=(h,z)=>HORIZON+k(z)*METRE*(OEIL-h),monde=X=>MILIEU+X*METRE;
  // Où une chose placée à X, à la distance z, apparaît quand le regard est au-dessus de « eye ».
  const vu=(X,z,eye)=>eye+k(z)*(monde(X)-eye);
  const borne=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=borne(v);return v*v*(3-2*v);};
  const hasard=(n,graine=1)=>{const v=sin(n*127.1+graine*311.7)*43758.5453;return v-floor(v);};
  const calme=matchMedia('(prefers-reduced-motion: reduce)');

  // --- Les mesures ---------------------------------------------------------------------------
  const HAUT=3; // la place est trois mètres au-dessus de la rue
  // L'escalier : 18 marches de 17 cm. Il se resserre en montant.
  const escalier={bas:5,haut:3.7,z:4,fond:12.4,n:18};
  // Sur la place, l'arrivée de l'escalier est une ouverture dans le sol, à gauche.
  const tremie={bord:-15.7,de:-1.15,a:3.3,marche:.3,n:10};
  const scene={x:-6,l:13,z:5.2,bas:.42,haut:.85};
  const toileA={x:-25.6,l:13,z:15};

  // --- Les dessins ----------------------------------------------------------------------------
  // [x, y, largeur, hauteur] dans chaque planche, donnés par Tests/decors-playground.cjs.
  const planches=window.PlaygroundPlanches||{};
  const images={},DOSSIER='assets/playground/';
  const NOMS=[...Object.keys(planches),'batiments-soir','lointains-soir','sol-place','sol-rue'],noms=()=>NOMS;
  const image=nom=>{const i=images[nom]??=new Image();if(!i.src)i.src=DOSSIER+nom+'.webp';return i;};
  const feuillage=()=>{const i=images.feuillage??=new Image();if(!i.src)i.src='assets/residential/feuillage-printemps.webp';return i;};
  const resources=()=>[...noms().map(image),feuillage(),KoreaPanneaux.image(),...KoreaParc.resources(),...fete('resources')||[]];
  // Ce que fete.js ajoute sur la place les jours de fête.
  const fete=(quoi,...suite)=>window.KoreaFete?.[quoi](...suite);
  const pret=()=>noms().every(n=>images[n]?.naturalWidth)&&KoreaParc.pret();
  const toile=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');};
  // Le soir : les bâtiments ont leur propre dessin, fenêtres allumées. Le reste passe dans l'ombre bleue.
  const encres={mobilier:'#565f8c',vegetal:'#4a5784','sol-place':'#4b5684','sol-rue':'#525078'};
  const nuits={};
  function nuit(nom){
    if(nuits[nom])return nuits[nom];
    if(images[nom+'-soir'])return nuits[nom]=images[nom+'-soir'];
    const src=images[nom],c=toile(src.naturalWidth,src.naturalHeight),{width:w,height:h}=c.canvas;
    c.drawImage(src,0,0);c.globalCompositeOperation='multiply';c.fillStyle=encres[nom]||'#4b5880';c.fillRect(0,0,w,h);
    // Le soir, les guirlandes éclairent la toile et le bois par-dessous.
    for(const [id,haut,force] of nom==='mobilier'?[['toile',.1,.5],['dossier',0,.3],['contremarche',0,.24]]:[]){
      const box=planches[nom][id];if(!box)continue;const [x,y,l,t]=box,g=c.createLinearGradient(0,y+t*haut,0,y+t);
      g.addColorStop(0,'rgba(255,158,92,0)');g.addColorStop(1,`rgba(255,172,104,${force})`);c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x,y,l,t);
    }
    c.globalCompositeOperation='destination-in';c.drawImage(src,0,0);c.globalCompositeOperation='source-over';
    const lampe=planches[nom]?.allume;
    if(lampe){
      // Le verre du lampadaire allumé garde toute sa lumière.
      const [x,y,l,t]=lampe;c.save();c.beginPath();c.ellipse(x+l*.69,y+t*.065,l*.3,t*.022,0,0,7);c.clip();c.globalAlpha=.86;c.drawImage(src,x,y,l,t,x,y,l,t);c.restore();
    }
    return nuits[nom]=c.canvas;
  }
  // L'image du moment : le jour, l'ombre qui monte, l'or du couchant et le gris de la pluie sur une seule toile.
  // Elle n'est refaite que lorsque la lumière change. Le même calcul que dans parc-rue.js.
  const moments={};
  // Une planche assemblée par le jeu, comme celle de la fête, suit la même lumière que les autres. soir : sa version de nuit.
  function ajoute(nom,toile,boites,soir){
    images[nom]=Object.assign(toile,{naturalWidth:toile.width,naturalHeight:toile.height});planches[nom]=boites;delete moments[nom];
    if(typeof soir==='string'){encres[nom]=soir;delete nuits[nom];}else nuits[nom]=soir;
  }
  function moment(nom,{ombre,or,gris}){
    const cle=[ombre,or,gris].map(v=>round(v*28)).join();
    if(cle==='0,0,0')return images[nom];
    const src=images[nom],m=moments[nom]??={c:toile(src.naturalWidth,src.naturalHeight),cle:''};
    if(m.cle===cle)return m.c.canvas;
    const {c}=m,{width:w,height:h}=c.canvas,pose=(mode,alpha,quoi)=>{c.globalCompositeOperation=mode;c.globalAlpha=alpha;if(typeof quoi==='string'){c.fillStyle=quoi;c.fillRect(0,0,w,h);}else c.drawImage(quoi,0,0);};
    pose('copy',1,src);if(ombre>0)pose('source-over',ombre,nuit(nom));
    if(or>0)pose('multiply',.36*or,'#ffb08c');
    if(gris>0)pose('source-over',.13*gris*(1-ombre),'#39405e');
    pose('destination-in',1,src);
    m.cle=cle;return c.canvas;
  }
  const allumage=l=>min(1,l.night*1.5+.75*l.gold+.55*l.over);
  const vent=(x,t,l)=>{const a=t-x*.0017;return (.53+.62*l.wind+.38*l.gust)*(.75*sin(1.43*a)+.35*sin(2.07*a+.3)+.19*sin(3.67*a+1));};
  // Une couleur de pierre, de bois ou de métal posée par le code, dans la lumière du moment.
  const ton=(v,[r,g,b],f=1)=>{const n=v.h.ombre,o=v.h.or*.36,q=v.h.gris*.13*(1-n);
    return 'rgb('+[[r,.34,1,57],[g,.37,.69,64],[b,.55,.55,94]].map(([c,s,d,e])=>{c*=f;c*=1-n*(1-s);c*=1-o*(1-d);return round(borne(c+(e-c)*q,0,255));}).join()+')';};

  // --- Poser les choses --------------------------------------------------------------------------
  // v : tout ce qu'il faut savoir de l'image en cours. Un élément hors de l'écran n'est jamais dessiné.
  function regard(c,ground,time,camera,view){
    const l=HongdaeWeather.evening(time),h={ombre:KoreaParc.penombre(l),or:l.gold,gris:l.over};
    return {c,l,h,t:calme.matches?0:time,camera,view,eye:camera+view/2,gauche:camera-4,droite:camera+view+4,lueur:allumage(l),
      planche:nom=>moment(nom,h)};
  }
  const loin=(v,a,b)=>b<v.gauche||a>v.droite;
  // Un dessin de face. l : sa largeur en mètres. t : sa hauteur ; sans elle, celle du dessin.
  function pose(v,atlas,nom,X,h,z,l,{t,miroir=false,part}={}){
    const box=planches[atlas]?.[nom];if(!box)return;
    let [x,y,w,q]=box;if(part){x+=w*part[0];w*=part[1]-part[0];}
    const e=k(z)*METRE,large=l*e,haut=t?t*e:large*q/w,a=vu(X,z,v.eye),b=pied(h,z);
    if(loin(v,a,a+large))return;
    const {c}=v,img=v.planche(atlas);
    if(miroir){c.save();c.translate(a+large,0);c.scale(-1,1);c.drawImage(img,x,y,w,q,0,b-haut,large,haut);c.restore();}
    else c.drawImage(img,x,y,w,q,a,b-haut,large,haut);
  }
  // Le côté d'un bâtiment, vu en glissant : une tranche du dessin par bande de profondeur. Il n'apparaît que du côté où l'on se trouve.
  function flanc(v,atlas,nom,X,h,z0,z1,t,[u0,u1],ombre=.2){
    const box=planches[atlas]?.[nom];if(!box)return;
    const a=vu(X,z0,v.eye),b=vu(X,z1,v.eye),n=max(1,min(14,round(abs(b-a)/9)));
    if(abs(b-a)<.6||loin(v,min(a,b),max(a,b)))return;
    const [x,y,w,q]=box,img=v.planche(atlas),{c}=v;
    c.save();
    for(let i=0;i<n;i++){
      const p=z0+(z1-z0)*i/n,r=z0+(z1-z0)*(i+1)/n,g=vu(X,p,v.eye),d=vu(X,r,v.eye),bas0=pied(h,p),bas1=pied(h,r),haut0=pied(h+t,p),haut1=pied(h+t,r);
      const L=d-g,sx=x+w*(u0+(u1-u0)*i/n),sw=w*(u1-u0)/n;
      c.save();c.beginPath();c.moveTo(g,haut0);c.lineTo(d+Math.sign(L)*.5,haut1);c.lineTo(d+Math.sign(L)*.5,bas1);c.lineTo(g,bas0);c.closePath();c.clip();
      // La pente du haut et celle du bas diffèrent : le milieu du dessin suit la moyenne, le bord est coupé par le tracé.
      const H=max(bas0-haut0,bas1-haut1)+2;c.transform(1,(haut1-haut0+bas1-bas0)/2/L,0,1,g,(haut0+bas0)/2-H/2);
      c.scale(L,1);c.drawImage(img,sx,y,sw,q,0,0,1+.6/abs(L),H);c.restore();
    }
    c.globalAlpha=ombre;c.fillStyle='#1c2340';c.beginPath();c.moveTo(a,pied(h+t,z0));c.lineTo(b,pied(h+t,z1));c.lineTo(b,pied(h,z1));c.lineTo(a,pied(h,z0));c.closePath();c.fill();
    c.restore();
  }
  // Une bande qui se répète d'un bout à l'autre. ligne : ce que mesure un dessin entier, en mètres.
  function bande(v,atlas,nom,X0,X1,h,z,ligne,t,part=[0,1]){
    const box=planches[atlas]?.[nom];if(!box)return;
    const [x,y,w,q]=box,e=k(z)*METRE,img=v.planche(atlas),bas=pied(h,z),haut=t*e,L=ligne*e;
    const a=max(vu(X0,z,v.eye),v.gauche),b=min(vu(X1,z,v.eye),v.droite);if(b<=a)return;
    const origine=vu(X0,z,v.eye);
    for(let i=floor((a-origine)/L);origine+i*L<b;i++){
      const g=max(origine+i*L,a),d=min(origine+(i+1)*L,b);if(d<=g)continue;
      const u=(g-origine-i*L)/L,s=(d-g)/L;
      v.c.drawImage(img,x+u*w,y+q*part[0],s*w,q*(part[1]-part[0]),g,bas-haut,d-g+.4,haut);
    }
  }
  const trace=(v,points,encre,alpha=1)=>{const {c}=v;c.save();c.globalAlpha*=alpha;c.fillStyle=encre;c.beginPath();for(const [X,h,z] of points)c.lineTo(vu(X,z,v.eye),pied(h,z));c.closePath();c.fill();c.restore();};
  const plat=(v,X,l,h,z0,z1,encre,alpha)=>trace(v,[[X,h,z0],[X+l,h,z0],[X+l,h,z1],[X,h,z1]],encre,alpha);
  const face=(v,X,h,l,t,z,encre,alpha)=>trace(v,[[X,h,z],[X+l,h,z],[X+l,h+t,z],[X,h+t,z]],encre,alpha);
  const barre=(v,points,encre,epais)=>{const {c}=v,[X,,z]=points[0];c.save();c.strokeStyle=encre;c.lineWidth=max(1,epais*k(z)*METRE);c.lineCap=c.lineJoin='round';c.beginPath();for(const [P,h,q] of points)c.lineTo(vu(P,q,v.eye),pied(h,q));c.stroke();c.restore();};
  function ombre(v,X,z,rx,force=.3,h=0){
    const {c}=v,x=vu(X,z,v.eye),r=rx*k(z)*METRE;if(loin(v,x-r,x+r))return;
    c.save();c.globalAlpha*=force;c.fillStyle='#1b1e33';c.beginPath();c.ellipse(x,pied(h,z)+1,r,max(2,r*.12),0,0,7);c.fill();c.restore();
  }

  // L'ombre au pied d'un mur ou d'un bâtiment : une bande douce, plus forte contre la pierre. Calculée une seule fois.
  let ruban=null;
  function socle(v,X,l,z,force=.42,large=.75,h=0){
    if(!ruban){
      const c=toile(128,32),d=c.createImageData(128,32);
      for(let y=0;y<32;y++)for(let x=0;x<128;x++){const u=ease(min(x,127-x)/13),r=(1-y/31)**1.7,j=(y*128+x)*4;d.data[j]=24;d.data[j+1]=26;d.data[j+2]=48;d.data[j+3]=round(255*u*r);}
      c.putImageData(d,0,0);ruban=c.canvas;
    }
    const a=vu(X-.3,z,v.eye),b=vu(X+l+.3,z,v.eye),y=pied(h,z);if(loin(v,a,b))return;
    const {c}=v;c.save();c.globalAlpha*=force;c.drawImage(ruban,a,y-2,b-a,pied(h,z-large)-y+2);c.restore();
  }
  // Au soleil, les feuilles posent sur le sol des taches d'ombre qui bougent un peu avec le vent.
  let feuilles=null;
  function ombrage(v,X,z,r){
    const f=v.l.strength*(1-.75*v.l.over)*(1-v.h.ombre);if(f<.04)return;
    if(!feuilles){
      const c=toile(384,96);
      for(let i=0;i<150;i++){
        const a=hasard(i,61)*2*PI,d=hasard(i,62)**.62,x=192+cos(a)*d*168,y=48+sin(a)*d*38,q=9+13*hasard(i,63);
        c.save();c.translate(x,y);c.scale(1,.36);const g=c.createRadialGradient(0,0,0,0,0,q);g.addColorStop(0,'rgba(26,30,58,'+(.5*(1-d*.55)).toFixed(2)+')');g.addColorStop(.6,'rgba(26,30,58,'+(.34*(1-d*.55)).toFixed(2)+')');g.addColorStop(1,'rgba(26,30,58,0)');c.fillStyle=g;c.fillRect(-q,-q,2*q,2*q);c.restore();
      }
      feuilles=c.canvas;
    }
    const e=k(z)*METRE,x=vu(X,z,v.eye)+(v.l.angle||0)*.9*e,L=2*r*e;if(loin(v,x-L/2,x+L/2))return;
    const {c}=v,g=.05*vent(X*90,v.t,v.l)*e;c.save();c.globalAlpha*=.62*f;c.transform(1,0,.35*(v.l.angle||0),1,-.35*(v.l.angle||0)*pied(0,z),0);c.drawImage(feuilles,x-L/2+g,pied(0,z)-L*.115,L,L*.23);c.restore();
  }

  // --- Les arbres, les plantes et le vent ------------------------------------------------------------
  // Les arbres du parc de la rue résidentielle, dans la même lumière. Le pied reste planté, la cime suit le vent.
  function arbre(v,id,X,h,z,haut,{miroir=false,force=1}={}){
    const box=KoreaParc.planches.arbres[id],[x,y,w,q,axe]=box,e=k(z)*METRE,H=haut*e,s=H/q,a=vu(X,z,v.eye),b=pied(h,z);
    if(loin(v,a-w*s*.62,a+w*s*.62))return;
    const {c}=v,img=KoreaParc.moment('arbres',v.h);
    // De près, l'arbre se plie en plusieurs morceaux qui se touchent : la cime bouge plus que les branches basses.
    const n=z<9&&!calme.matches?9:1,pli=u=>u*u*force*e*.034*vent(X*90,v.t-u*.16,v.l)+u**3*force*e*.008*sin(v.t*3.1+X)*(1+v.l.wind);
    c.save();c.translate(a,b);if(miroir)c.scale(-1,1);
    for(let i=0;i<n;i++){
      const u0=i/n,u1=(i+1)/n,d0=pli(u0),d1=pli(u1),y1=-H*u1,y0=-H*u0;
      c.save();c.transform(1,0,(d1-d0)/(y1-y0),1,d0-(d1-d0)/(y1-y0)*y0,0);
      c.drawImage(img,x,y+q*(1-u1),w,q/n,-axe*s,y1,w*s,H/n+(i?.5:0));c.restore();
    }
    c.restore();
  }
  // Une bande de plantes ondule : chaque morceau penche un peu après son voisin.
  function plantes(v,X0,X1,h,z,t){
    const box=planches.vegetal?.plantes;if(!box)return;
    const [x,y,w,q]=box,e=k(z)*METRE,H=t*e,L=H*w/q,n=12,pas=L/n,origine=vu(X0,z,v.eye),a=max(origine,v.gauche),b=min(vu(X1,z,v.eye),v.droite),bas=pied(h,z);
    if(b<=a)return;
    const img=v.planche('vegetal'),{c}=v;
    c.save();c.beginPath();c.rect(a-3,bas-H*1.2,b-a+6,H*1.2+1);c.clip();
    for(let i=floor((a-origine)/pas);origine+i*pas<b;i++){
      const u=((i%n)+n)%n,g=origine+i*pas,p=calme.matches?0:.055*vent(X0*80+i*46,v.t,v.l);
      c.save();c.transform(1,0,-p,1,g+p*bas,0);c.drawImage(img,x+u*w/n,y,w/n,q,-.3,bas-H,pas+.9,H);c.restore();
    }
    c.restore();
  }
  function cypres(v,X0,X1,h,z,haut,pas){
    const e=k(z)*METRE,[a,b]=[v.eye+(v.gauche-v.eye)/k(z),v.eye+(v.droite-v.eye)/k(z)].map(x=>(x-MILIEU)/METRE);
    for(let i=max(0,floor((a-X0)/pas)-1);X0+i*pas<=min(X1,b+1);i++){
      const X=X0+i*pas,box=planches.vegetal?.['cypres'+(hasard(i,3)>.5?1:0)];if(!box)return;
      const [x,y,w,q]=box,H=haut*(.93+.14*hasard(i,4))*e,L=H*w/q,g=vu(X,z,v.eye),p=calme.matches?0:.018*vent(X*90,v.t,v.l);
      v.c.save();v.c.translate(g,pied(h,z));v.c.transform(hasard(i,5)>.5?1:-1,0,-p,1,0,0);v.c.drawImage(v.planche('vegetal'),x,y,w,q,-L/2,-H,L,H);v.c.restore();
    }
  }
  const garde=(v,X0,X1,h,z)=>bande(v,'mobilier','garde',X0,X1,h,z,3.3,1.1);

  // --- La lumière ------------------------------------------------------------------------------------
  // Une lueur préparée une fois par couleur : les guirlandes en demandent beaucoup.
  const perles=new Map();
  function perle(couleur){
    if(perles.has(couleur))return perles.get(couleur);
    const c=toile(64,64),g=c.createRadialGradient(32,32,0,32,32,32);for(const [at,a] of [[0,'ff'],[.12,'d8'],[.3,'58'],[1,'00']])g.addColorStop(at,couleur+a);
    c.fillStyle=g;c.fillRect(0,0,64,64);perles.set(couleur,c.canvas);return c.canvas;
  }
  function eclaire(v,X,h,z,rayon,couleur,force){
    if(force<.01)return;const {c}=v,x=vu(X,z,v.eye),r=rayon*k(z)*METRE;if(loin(v,x-r,x+r))return;
    c.save();c.globalCompositeOperation='screen';c.globalAlpha*=min(1,force);c.drawImage(perle(couleur),x-r,pied(h,z)-r,2*r,2*r);c.restore();
  }
  // Une flaque de lumière couchée sur le sol, plus longue quand il est mouillé.
  const nappe=(v,X,z,rayon,couleur,force,h=0)=>{const e=k(z)*METRE,x=vu(X,z,v.eye);if(!loin(v,x-rayon*e,x+rayon*e))HongdaeWeather.halo(v.c,x,pied(h,z)+2,rayon*e,rayon*e*(.15+.1*v.l.damp),couleur,force*(.75+.4*v.l.damp));};
  function lampadaire(v,X,z,h=0,miroir=false){
    const box=planches.mobilier?.eteint;if(!box)return;
    ombre(v,X,z,.26,.34,h);
    // C'est le mât qui est planté à X.
    const l=4.8*box[2]/box[3],g=X-l*(miroir?1-MAT:MAT);
    pose(v,'mobilier','eteint',g,h,z,l,{t:4.8,miroir});
    if(v.lueur>.01){
      v.c.save();v.c.globalAlpha*=v.lueur;pose(v,'mobilier','allume',g,h,z,l,{t:4.8,miroir});v.c.restore();
      const tete=X+(miroir?-1:1)*TETE;
      eclaire(v,tete,h+4.45,z,1.5,'#ffd2a0',.62*v.lueur);eclaire(v,tete,h+4.45,z,.5,'#fff1d2',.8*v.lueur);
      nappe(v,tete,z-.7,3.3,'#ffc48a',.72*v.lueur,h);
    }
  }
  // Où sont le mât et la tête du lampadaire dans son dessin.
  const MAT=.13,TETE=.79;

  // --- Le fond : le ciel et Séoul ------------------------------------------------------------------------
  // Les toits du quartier sont ceux que l'on voit aussi derrière la rue résidentielle.
  function seoul(v,decale){
    const {c}=v,P=KoreaParc,img=P.moment('ville',v.h);
    for(const [id,q,bas,large] of [['tours',.024,HORIZON+7,1880],['quartier',.0625,HORIZON+13,2050]]){
      const [x,y,w,t]=P.planches.ville[id],H=t*large/w,depart=v.eye*(1-q)+MILIEU*q-decale;
      for(let i=floor((v.gauche-depart)/large);depart+i*large<v.droite;i++)c.drawImage(img,x,y,w,t,depart+i*large-.4,bas-H,large+.8,H);
    }
  }
  // L'air entre l'œil et la ville : il éclaircit le pied des immeubles, plus encore le matin et sous la pluie.
  function brume(v,haut,bas,force){
    const {c,l}=v,s=v.h.ombre,clair=[228,238,242],soir=[88,88,140],or=[255,194,148],n=[0,1,2].map(i=>round((clair[i]+(soir[i]-clair[i])*s)*(1-.5*l.gold)+or[i]*.5*l.gold)).join();
    const g=c.createLinearGradient(0,haut,0,bas);g.addColorStop(0,`rgba(${n},0)`);g.addColorStop(1,`rgba(${n},${min(.8,force*(1+.5*l.morning+.45*l.wet)*(1-.35*s)).toFixed(3)})`);
    c.fillStyle=g;c.fillRect(v.gauche,haut,v.droite-v.gauche,bas-haut);
  }
  function verdure(v,z,decale=0){
    // La haie du parc voisin ferme le fond : on ne voit jamais où les immeubles touchent le sol.
    const {c}=v,[x,y,w,t]=KoreaParc.planches.bandes.haie,img=KoreaParc.moment('bandes',v.h),e=k(z)*METRE,L=20*e,H=L*t/w,bas=pied(0,z),depart=vu(-90+decale,z,v.eye);
    for(let i=floor((v.gauche-depart)/L);depart+i*L<v.droite;i++)c.drawImage(img,x,y,w,t*.868,depart+i*L-.4,bas-H*.868,L+.8,H*.868);
  }

  // --- Le sol ---------------------------------------------------------------------------------------------
  // Le dessin est déjà en perspective exacte (Tests/decors-playground.cjs). Quand le regard glisse, il se penche autour de la ligne de Hana :
  // c'est exactement ce que fait un vrai sol. Il se répète tous les « periode » mètres.
  function sol(v,nom,haut,periode){
    const img=v.planche(nom),{c}=v,P=periode*METRE,e=v.eye-MILIEU,n=round(e/P),r=e-n*P,w=img.naturalWidth||img.width,t=img.naturalHeight||img.height;
    c.save();c.transform(1,0,-r/(LIGNE-HORIZON),1,MILIEU+n*P+r*LIGNE/(LIGNE-HORIZON),0);c.drawImage(img,-w/2,haut,w,t);c.restore();
    // Sous l'image, pour les écrans très hauts.
    const bas=haut+t;c.fillStyle=ton(v,nom==='sol-rue'?[104,104,112]:[166,84,76],.8);c.fillRect(v.gauche,bas-1,v.droite-v.gauche,400);
  }
  // La pluie : le sol fonce, puis des flaques gardent un peu de ciel et de lumière.
  function mouille(v,haut,flaques){
    const {c,l}=v;if(l.damp<.015)return;
    c.save();c.globalAlpha=.24*l.damp;c.fillStyle='#141b38';c.fillRect(v.gauche,haut,v.droite-v.gauche,560);
    const g=c.createLinearGradient(0,haut,0,haut+260);g.addColorStop(0,`rgba(196,216,238,${(.2*l.damp*(1-.6*v.h.ombre)).toFixed(3)})`);g.addColorStop(1,'rgba(196,216,238,0)');
    c.globalAlpha=1;c.fillStyle=g;c.fillRect(v.gauche,haut,v.droite-v.gauche,260);
    for(const [X,z,r] of flaques){
      const x=vu(X,z,v.eye),y=pied(0,z),R=r*k(z)*METRE*Math.sqrt(l.damp),H=R*.13;if(loin(v,x-R,x+R))continue;
      c.save();c.beginPath();for(let i=0;i<40;i++){const a=i/40*2*PI,b=1+.1*sin(5*a+X)+.12*sin(8*a+X*2);c.lineTo(x+cos(a)*R*b,y+sin(a)*H*b);}c.closePath();
      c.globalAlpha=.5*l.damp;const f=c.createLinearGradient(0,y-H,0,y+H);f.addColorStop(0,ton(v,[206,222,238]));f.addColorStop(1,ton(v,[96,122,160]));c.fillStyle=f;c.fill();
      c.globalAlpha=.3*l.damp;c.strokeStyle='#d8e9f4';c.lineWidth=1.3;c.stroke();c.clip();
      if(v.lueur>.05)HongdaeWeather.halo(c,x+R*.2,y,R*.5,H*1.4,'#ffcf96',.5*v.lueur*l.damp);
      if(l.wet>.03&&!calme.matches)for(let i=0;i<3;i++){const b=v.t*.9+i*.37+X,a=b-floor(b),p=hasard(floor(b)+i*7,X)*2-1;c.globalAlpha=(1-a)*l.wet*.8;c.beginPath();c.ellipse(x+p*R*.7,y+H*.4*sin(i*9+X),a*22,a*4,0,0,7);c.stroke();}
      c.restore();
    }
    c.restore();
  }
  // Les pétales : au sol, ils frémissent ; en l'air, ils suivent le vent. Aucun n'est peint dans le décor.
  function petalesAuSol(v,n,z0,z1){
    if(v.l.wet>.6)return;const {c}=v;c.save();
    for(let i=0;i<n;i++){
      const z=z0+(z1-z0)*hasard(i,21)**1.6,X=(hasard(i,22)-.5)*46+.12*sin(v.t*.8+i)*(1+3*v.l.wind),x=vu(X,z,v.eye);if(loin(v,x-5,x+5))continue;
      const r=.042*k(z)*METRE;c.globalAlpha=(.55+.4*hasard(i,23))*(1-.55*v.h.ombre);c.fillStyle=i%3?'#f3adc6':'#ffdbe7';
      c.beginPath();c.ellipse(x,pied(0,z),r,r*.42,hasard(i,24)*3+.2*sin(v.t*1.3+i),0,7);c.fill();
    }
    c.restore();
  }
  function petales(v){
    if(calme.matches)return;const {c,l,t}=v;c.save();
    for(let i=0;i<34;i++){
      const age=(t*(.058+i%4*.012)+i*.173)%1,x=(i*349+age*(250+340*l.wind)+32*sin(i+t*1.65))%LARGE;if(loin(v,x-9,x+9))continue;
      c.save();c.translate(x,LIGNE-800+age*798);c.rotate(i+t*1.4);c.globalAlpha=.8*sin(PI*age)*(1-.72*l.night)*(1-.7*l.wet);
      c.fillStyle=i%2?'#f3a9c4':'#ffdce8';c.beginPath();c.ellipse(0,0,5.2,1.9+.9*cos(t*2+i),0,0,7);c.fill();c.restore();
    }
    c.restore();
  }

  // --- Les panneaux à flèche ------------------------------------------------------------------------------------
  // Le poteau de chaque panneau. Les flèches sont dessinées par panneaux.js, les mêmes que dans la rue résidentielle.
  // Au bout de la grande rue, il se tient juste avant la cabine photo et sa flèche passe au-dessus d'elle.
  const ENSEIGNE=13880,FLECHES={street:[ENSEIGNE,1,-402],playground:[240,-1,-290],place:[monde(tremie.bord)+196,-1,-290]};
  const repere=lieu=>KoreaPanneaux.repere(...FLECHES[lieu]);
  const panneau=(c,lieu,pied,l,montre)=>{const [x,sens,dy]=FLECHES[lieu];KoreaPanneaux.pose(c,{x,sens,dy,pied,l,montre});};
  function enseigne(c,ground,time,camera,view,montre){
    if(ENSEIGNE+230<camera||ENSEIGNE-40>camera+view)return;
    panneau(c,'street',ground-6,HongdaeWeather.evening(time),montre);
  }

  // --- La scène du festival --------------------------------------------------------------------------------------
  const BOIS=[150,84,68],BOIS2=[176,104,84],BLANC=[240,238,232],ROSE=[216,84,148],PIERRE=[166,168,172];
  function mat(v,X,h,t,z,epais=.23){const box=planches.mobilier?.montant;if(box)pose(v,'mobilier','montant',X-epais/2,h,z,epais,{t});}
  // La toile ondule doucement : chaque tranche monte et descend un peu, ses deux pointes restent fixées au mât.
  function voile(v,x,l,h,z){
    const box=planches.vegetal&&planches.mobilier?.toile;if(!box)return;
    const [sx,sy,w,q]=box,e=k(z)*METRE,L=(l+1)*e,H=L*q/w,a=vu(x-.5,z,v.eye),b=pied(h+3.45,z);if(loin(v,a,a+L))return;
    const img=v.planche('mobilier'),n=calme.matches?1:28,{c}=v,force=(.5+1.5*v.l.wind+v.l.gust)*e*.012;
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,libre=min(1,min(abs(u-.24),abs(u-.7))*5),d=n>1?force*libre*sin(v.t*1.7-u*9)+force*.5*libre*sin(v.t*2.9+u*14):0;
      c.drawImage(img,sx+w*i/n,sy,w/n,q,a+L*i/n-.25,b-H,L/n+.7,H+d);
    }
  }
  function haubans(v,x,l,h,z){
    // Le mât est derrière la toile. Ses deux câbles tiennent les pointes.
    const c=x+l*.52,s=ton(v,[226,224,220]);barre(v,[[c,h+8.4,z],[x-.3,h+3.9,z-1.8]],s,.03);barre(v,[[c,h+8.4,z],[x+l+.3,h+4,z-1.8]],s,.03);
    mat(v,c,h,8.7,z,.36);
  }
  function estrade(v){
    const {x,l,z,bas,haut}=scene,z1=z+.2,z2=z+1.3,fond=z+4.4;
    socle(v,x+.2,l-.4,z1,.5,.8);
    // Le dossier de bois au fond, les deux planchers, puis leurs contremarches.
    pose(v,'mobilier','dossier',x+1.1,haut,fond+.15,l-2.2,{t:.86});
    plancher(v,x+1.1,l-2.2,haut,z2,fond,BOIS2);pose(v,'mobilier','contremarche',x+1.1,bas,z2,l-2.2,{t:haut-bas+.01});
    // La lumière du soir sous la toile.
    if(v.lueur>.02){nappe(v,x+l/2,z+2.8,5.2,'#ffc48d',.5*v.lueur,haut);for(const X of [x+3.2,x+l-3.2])nappe(v,X,z+2.6,2,'#ff9fc4',.32*v.lueur,haut);}
    plancher(v,x+.2,l-.4,bas,z1,z2,BOIS2);
    for(const X of [x+1.5,x+l-3.3])gradin(v,X,bas,z+.98,z2);
    pose(v,'mobilier','contremarche',x+.2,0,z1,l-.4,{t:bas+.01});
    for(const X of [x+1.5,x+l-3.3])gradin(v,X,0,z-.14,z1);
  }
  // Une petite marche de bois pour monter sur la scène, dans le même bois que les planchers.
  function gradin(v,X,h,z0,z1){
    socle(v,X,1.8,z0,.4,.4,h);plancher(v,X,1.8,h+.21,z0,z1,BOIS2);pose(v,'mobilier','contremarche',X,h,z0,1.8,{t:.22,part:[.05,.19]});
  }
  function plancher(v,X,l,h,z0,z1,encre){
    const {c}=v,a=pied(h,z0),b=pied(h,z1),g=c.createLinearGradient(0,b,0,a);g.addColorStop(0,ton(v,encre,.78));g.addColorStop(1,ton(v,encre,1.12));
    c.save();c.fillStyle=g;c.beginPath();for(const [P,z] of [[X,z0],[X+l,z0],[X+l,z1],[X,z1]])c.lineTo(vu(P,z,v.eye),pied(h,z));c.closePath();c.fill();c.clip();
    // Les lames courent de gauche à droite ; quelques joints partent vers le fond.
    c.strokeStyle=ton(v,[96,48,40]);c.globalAlpha=.42;c.lineWidth=.8;
    for(let i=1,n=round((z1-z0)/.42);i<n;i++){const y=pied(h,z0+(z1-z0)*i/n);c.beginPath();c.moveTo(v.gauche,y);c.lineTo(v.droite,y);c.stroke();}
    for(let P=X+1.3;P<X+l;P+=2.1){c.beginPath();c.moveTo(vu(P,z0,v.eye),a);c.lineTo(vu(P,z1,v.eye),b);c.stroke();}
    if(v.l.damp>.02){c.globalAlpha=.2*v.l.damp;c.fillStyle='#c9dbee';c.fillRect(v.gauche,b,v.droite-v.gauche,a-b);}
    c.restore();
  }
  // Une guirlande de petites lampes au bord de la toile, allumée le soir.
  function guirlande(v,x,l,h,z){
    const {c}=v,e=k(z)*METRE,n=26,courbe=u=>h+3.62-.34*sin(PI*((u*3)%1));
    c.save();c.strokeStyle=ton(v,[92,78,74]);c.lineWidth=1.1;c.beginPath();for(let i=0;i<=78;i++)c.lineTo(vu(x+l*i/78,z,v.eye),pied(courbe(i/78),z));c.stroke();
    for(let i=0;i<=n;i++){
      const u=i/n,X=x+l*u,g=vu(X,z,v.eye),y=pied(courbe(u),z)+2.5;c.fillStyle=v.lueur>.05?'#fff0cd':ton(v,[232,226,208]);c.beginPath();c.arc(g,y,.034*e,0,7);c.fill();
      if(v.lueur>.05)eclaire(v,X,courbe(u)-.03,z,.4,'#ffcf8f',v.lueur*(.62+.12*sin(v.t*1.7+i*2.1)));
    }
    c.restore();
  }

  // --- Les gens ----------------------------------------------------------------------------------------------------
  // Chacun marche à sa vraie vitesse, sur sa propre ligne. La règle du parc lui donne sa taille et sa place.
  const tour=(t,p)=>((t%p)+p)%p;
  // Où est Hana en profondeur : dans l'escalier, les passants restés en bas passent devant elle.
  let hana=0;
  function passant(v,ground,o,long=42){
    const dir=o.dir,d=tour(HongdaeWeather.walkTime(v.t)*o.v+o.de*long,long+o.pause),X=dir>0?-long/2+d:long/2-d;if(d>long)return;
    const x=vu(X,o.z,v.eye),e=k(o.z),H=METRE*o.taille*e;
    if(loin(v,x-90*e,x+90*e)||!KoreaStreetLife.present(o.id,o.quand(v.l)))return;
    const sol=ground+pied(o.haut?-pente(monde(X)):0,o.z)-LIGNE;
    KoreaStreetLife.marcheur(v.c,o.id,o.qui,x,o.haut?sol:KoreaTrottinette.ecarte('playground',x,sol),H,dir,{rain:v.l.umbrellaWet>.02?{id:o.n,amount:1}:null,alpha:.13*v.l.night,color:'#383c69'},{sol:monde(X)*e});
  }
  // En haut, ceux qui partent vers la gauche prennent l'escalier : ils descendent avec les marches.
  const derriere=(v,ground,gens)=>{for(const o of gens)if(o.z>=hana)passant(v,ground,o);};
  const debout=(v,ground,id,qui,X,z,h,taille,dir,quand)=>{
    const x=vu(X,z,v.eye),e=k(z)*METRE;if(loin(v,x-60,x+60)||!KoreaStreetLife.present(id,quand(v.l)))return false;
    window.KoreaPassants?.vu(id,x,ground+pied(h,z)-LIGNE,taille*e,{key:qui});
    ombre(v,X,z,.3,.26,h);v.c.save();v.c.translate(0,pied(h,z));
    KoreaStreetLife.stand(v.c,qui,x,0,taille*e,dir,v.t,{alpha:.3*v.l.night+.08*v.l.over,color:'#2a305c'});v.c.restore();return true;
  };
  // vivant : le quartier reste animé tard, jusqu'au plus profond de la nuit.
  const sec=l=>l.wet<.2,vivant=l=>!(l.night>.5&&l.sunPath<.25)&&l.wet<.6,toujours=()=>true,enJournee=l=>l.night<.7&&l.wet<.5;

  // --- Le pied du parc --------------------------------------------------------------------------------------------------
  const flaquesRue=[[-13,.9,1],[-6.8,-1,1.3],[1.7,1.4,1.1],[7.6,-.6,1.2],[13.9,1.1,.9],[-10,-3.4,1.5],[4,-3.7,1.7],[15,-3.2,1.3]];
  const lampesRue=[[-5.85,3.7,true],[5.85,3.7,false],[-11.7,3.7,false],[11.4,3.7,true]];
  function murets(v,z,b,t,de){
    // De part et d'autre de l'escalier, chaque terrasse a son mur et son couronnement. Son bout rentre vers l'escalier.
    for(const s of [-1,1]){
      const X0=s>0?de:-38,X1=s>0?38:-de;
      bande(v,'mobilier','muret',X0,X1,b,z,5.4,t,[0,min(1,t/1.35)]);
      // Le bout du mur ne se voit que du côté de l'escalier.
      if(s<0?v.eye>monde(-de):v.eye<monde(de))flanc(v,'mobilier','muret',s*de,b,z,z+1.2,t,[0,.16],.16);
    }
  }
  function marches(v){
    const e=escalier,p=HAUT/e.n,g=(e.fond-e.z)/e.n,large=i=>e.bas+(e.haut-e.bas)*i/e.n,box=planches.mobilier?.marche;if(!box)return;
    for(let i=e.n-1;i>=0;i--){
      const l=large(i),z=e.z+g*i;
      // Le dessus de la marche ne se voit que sous le regard.
      if((i+1)*p<OEIL)plat(v,-l,2*l,(i+1)*p,z,z+g+.02,ton(v,PIERRE,1.17));
      bande(v,'mobilier','marche',-l,l,i*p,z,8.2+.7*hasard(i,31),p+.012,[0,1]);
      // Chaque marche garde un peu d'ombre à son pied : on les compte toutes.
      face(v,-l,i*p,2*l,.034,z,'#23263f',.3);
      // Le limon de pierre, de chaque côté, monte avec les marches.
      for(const s of [-1,1]){const X=s>0?l:-l-.34;bande(v,'mobilier','muret',X,X+.34,i*p,z,5.4,p+.36,[0,.4]);face(v,X-.03,i*p+p+.31,.4,.07,z,ton(v,PIERRE,1.22));}
    }
    // Les mains courantes.
    for(const s of [-1,1]){
      const ligne=[];for(let i=0;i<=e.n;i+=3){const X=s*(large(i)-.16),z=e.z+g*i;ligne.push([X,i*p+.95,z]);if(i<e.n)barre(v,[[X,i*p+.1,z],[X,i*p+.95,z]],ton(v,[70,72,80]),.035);}
      barre(v,ligne,ton(v,[84,86,96]),.05);
    }
    if(v.lueur>.02)for(const i of [2,7,12])for(const s of [-1,1])eclaire(v,s*large(i),i*p+.3,e.z+g*i,.8,'#ffc98f',.42*v.lueur);
  }
  const cubes=[['orange',-11,1.6,8.5,4.4,3.1],['rose',6.6,1.6,8.5,4.4,3.1],['jaune',-15.4,.9,6.4,3.4,2.8],['vert',12,.9,6.4,3.4,2.8]];
  function cube(v,[nom,X,b,z,l,t]){
    socle(v,X+.1,l-.2,z,.4,.5,b);
    for(const [P,u] of [[X+.12,[0,.11]],[X+l-.12,[.89,1]]])if((P<X+l/2)===(vu(P,z,v.eye)>vu(P,z+2.2,v.eye)===false))flanc(v,'batiments',nom,P,b,z,z+2.2,t*.8,u,.24);
    pose(v,'batiments',nom,X,b,z,l,{t});
    if(v.lueur>.02){eclaire(v,X+l/2,b+1.4,z,2.1,'#ffc88f',.3*v.lueur);nappe(v,X+l/2,z-.5,2.1,'#ffc88f',.26*v.lueur,b-.4);}
  }
  function maison(v,nom,X,b,z){
    // On voit le côté gauche d'une maison placée à droite du regard, et l'inverse.
    if(monde(X)>v.eye)flanc(v,'batiments',nom,X+.02,b,z,z+2.6,2.12,[.02,.12],.26);
    if(monde(X+3)<v.eye)flanc(v,'batiments',nom,X+2.98,b,z,z+2.6,2.12,[.88,.98],.26);
    if(b===0)socle(v,X,3,z);
    pose(v,'batiments',nom,X,b,z,3,{t:3});
    if(v.lueur>.02){eclaire(v,X+1.5,b+1.1,z,1.9,'#ffc88f',.34*v.lueur);if(!b)nappe(v,X+1.5,z-.7,1.8,'#ffc88f',.4*v.lueur);}
  }
  function fondRue(ctx,ground,time,camera,view,playerX,montre){
    const v=regard(ctx,ground,time,camera,view),{l}=v;HongdaeDistrict.resetLights(l);
    KoreaParc.ciel(ctx,camera,view,l,ground+HORIZON-LIGNE);
    if(!pret())return;
    ctx.save();ctx.translate(0,ground-LIGNE);
    seoul(v,300);brume(v,430,690,.3);
    // Les immeubles de Hongdae derrière le parc, puis la tour aux triangles.
    pose(v,'lointains','beige',-7,0,54,24);pose(v,'lointains','gris',14,0,62,64);pose(v,'lointains','beige',36,0,50,24,{miroir:true});pose(v,'lointains','gris',-70,0,66,64,{miroir:true});brume(v,470,690,.24);
    tourAuxTriangles(v,-37,30);
    // En haut, sur la place : les arbres, la toile de la scène, les maisonnettes.
    for(const [id,X,z,t,m] of [['rond1',-33,24,7.4],['ginkgo1',-14.5,22,9.4],['cerisier0',-4.4,24,6.8],['rond0',2.2,25,6.2],['cerisier1',12.4,21,7.4,true],['ginkgo0',19.6,20,9.6],['rond1',27.5,22,7.2,true],['ginkgo2',35,21,9]])arbre(v,id,X,HAUT,z,t,{miroir:!!m});
    haubans(v,toileA.x,toileA.l,HAUT,toileA.z+3);for(const u of [.03,.3,.7,.96])mat(v,toileA.x+toileA.l*u,HAUT,4.3,toileA.z+1.6);
    voile(v,toileA.x,toileA.l,HAUT,toileA.z);for(const X of [.4,toileA.l-.5])mat(v,toileA.x+X,HAUT,3.9,toileA.z-.1);
    guirlande(v,toileA.x,toileA.l,HAUT,toileA.z-.15);
    fete('appel',v,toileA.x+toileA.l/2,HAUT+3.9,toileA.z+2,.85);
    maison(v,'maisonBleue',-7.3,HAUT,14);maison(v,'maisonOrange',4.3,HAUT,14);
    face(v,-40,0,80,HAUT,13.3,ton(v,PIERRE,.6));cypres(v,-38,-8,HAUT-.05,13.2,1.75,1.5);cypres(v,8,38,HAUT-.05,13.2,1.75,1.5);
    garde(v,-38,-escalier.haut-.4,HAUT,12.9);garde(v,escalier.haut+.4,38,HAUT,12.9);
    // Les terrasses, du haut vers le bas : le mur, puis les plantes devant lui.
    murets(v,11,1.5,1.5,escalier.haut+.32);
    pose(v,'mobilier','lettres',-20.75,1.92,10.95,3.35);
    if(v.lueur>.02)eclaire(v,-19.1,2.4,10.9,2.5,'#fff0d8',.35*v.lueur);
    plantes(v,-38,-4.4,1.6,9.9,.62);plantes(v,4.4,38,1.6,9.9,.62);
    murets(v,8.2,.8,.8,4.2);
    // Derrière le premier limon, la pierre continue : aucun vide entre l'escalier et les murets.
    for(const s of [-1,1])face(v,s<0?-5.75:4.45,-.5,1.3,1.5,5.7,ton(v,PIERRE,.62));
    marches(v);
    arbre(v,'cerisier1',14.9,1.6,9.2,5.6,{force:1.2});arbre(v,'cerisier0',-14.5,1.6,9.2,6,{miroir:true,force:1.2});
    for(const o of cubes.slice(0,2))cube(v,o);
    plantes(v,-38,-5.1,.9,7.5,.55);plantes(v,5.1,38,.9,7.5,.55);
    murets(v,6.1,.4,.5,5.1);
    for(const o of cubes.slice(2))cube(v,o);
    arbre(v,'ginkgo2',18.6,.5,5.3,6.6,{force:1.1});arbre(v,'rond1',-22.6,.5,5.3,4.8,{force:1.1});
    plantes(v,-38,-5.6,.45,4.8,.5);plantes(v,5.6,38,.45,4.8,.5);
    // Le trottoir de briques rouges, puis le premier muret posé dessus.
    sol(v,'sol-rue',pied(0,4.25),2.4);mouille(v,pied(0,4.2),flaquesRue);
    murets(v,4.2,0,.52,5.4);
    socle(v,-40,34.6,4.2,.4,.85);socle(v,5.4,34.6,4.2,.4,.85);socle(v,-5,10,4,.3,.6);
    for(const [X,z,r] of [[-19.6,2.3,3.1],[-13.6,1.5,2.4],[-8.6,.7,2.2],[8.9,1.2,2.3],[15.4,2,3],[19.4,.9,2.4]])ombrage(v,X,z,r);
    for(const [X,z,m] of lampesRue)lampadaire(v,X,z,0,m);
    fete('habille');fete('entree',v);
    banc(v,9.4,3.2);if(couple(v,ground,'couple-escalier',10.6,3.12))ombre(v,10.6,3.1,.7,.2);
    for(const [nom,X,z,l] of [['corbeille',7,3.5,.55],['borne',-8.3,3.4,.8]]){ombre(v,X+l/2,z,l*.62,.3);pose(v,'mobilier',nom,X,0,z,l);}
    lumieres(v,lampesRue.map(([X,,m])=>[X+(m?-1:1)*TETE,'#ffcf9b',.09,250]));
    petalesAuSol(v,70,-3.6,3.6);
    soleil(v,[-14,-3.5,8.2,17]);
    ctx.restore();
    panneau(ctx,'playground',ground-6,l,montre?.to==='street');
    if(montre?.to==='place')invite(v,ground);
    derriere(v,ground,gensRue);
    HongdaeWeather.drops(ctx,camera,view,l,0);petales(v);
  }
  // Une lueur glisse sur les marches quand Hana peut monter.
  function invite(v,ground){
    const {c}=v,e=escalier,p=HAUT/e.n,g=(e.fond-e.z)/e.n;c.save();c.translate(0,ground-LIGNE);c.globalCompositeOperation='screen';
    for(let i=0;i<e.n;i++){const l=e.bas+(e.haut-e.bas)*i/e.n,a=calme.matches?.4:max(0,sin(v.t*2.6-i*.42))**3;if(a<.02)continue;
      c.globalAlpha=.34*a;c.strokeStyle='#ffe2ae';c.lineWidth=2;c.beginPath();const y=pied((i+1)*p,e.z+g*i);c.moveTo(vu(-l,e.z+g*i,v.eye),y);c.lineTo(vu(l,e.z+g*i,v.eye),y);c.stroke();}
    c.restore();
  }
  const gensRue=[
    {id:'parc1',qui:'lilac',n:1,dir:1,z:1.5,v:1.12,de:.1,pause:16,taille:1.66,quand:vivant},
    {id:'parc2',qui:'tan',n:2,dir:-1,z:2.3,v:1.24,de:.62,pause:21,taille:1.76,quand:toujours},
    {id:'parc3',qui:'olive',n:3,dir:1,z:.75,v:1.2,de:.45,pause:34,taille:1.72,quand:enJournee},
    {id:'parc4',qui:'coat',n:4,dir:-1,z:-.8,v:1.16,de:.83,pause:30,taille:1.7,quand:vivant}];

  // --- La place ------------------------------------------------------------------------------------------------------------
  const flaquesPlace=[[-12.6,1.2,1.1],[-7.4,3.4,1.2],[-1,2.2,1.5],[4.9,.7,1.1],[10.2,3.8,1.4],[16.2,1.7,1.2],[-4,-3.2,1.6],[8.6,-3.4,1.5]];
  const lampesPlace=[[-9.2,8.6,false],[8.1,7.7,false],[14.9,8,false]];
  function tourAuxTriangles(v,X,z){
    if(monde(X)>v.eye)flanc(v,'lointains','tour',X+.05,0,z,z+13,22.5,[0,1],.12);
    if(monde(X+14)<v.eye)flanc(v,'lointains','tour',X+13.95,0,z,z+13,22.5,[0,1],.12);
    pose(v,'lointains','tour',X,0,z,14,{t:22.5});
  }
  function banc(v,X,z,h=0){socle(v,X+.1,2.2,z+.16,.34,.42,h);pose(v,'mobilier','banc',X,h,z,2.4);}
  // Deux amis assis côte à côte, déjà dessinés pour la grande rue.
  function couple(v,ground,id,X,z){
    const B=window.HongdaeBlock,sheet=B?.sheets.benchdate,x=vu(X,z,v.eye);if(!sheet?.naturalWidth||loin(v,x-90,x+90)||!KoreaStreetLife.present(id,sec(v.l)&&vivant(v.l)))return false;
    const f=[0,1,2,1,0,3,4,3][floor(v.t/2.6)%8],[sx,sy,w,q,axe]=B.atlas.benchdate[f],H=1.29*k(z)*METRE;
    HongdaeWeather.litPose(v.c,x,pied(0,z),130,130,c=>c.drawImage(sheet,sx,sy,w,q,x-axe*H/q,pied(0,z)-H,w*H/q,H),monde(X),false,.3);return true;
  }
  function pergola(v){
    const X=-12.1,l=5.4,z=6.1,fond=1.8,t=2.6;
    pose(v,'mobilier','pergola',X,0,z+fond,l,{t});
    // Le toit plat relie les deux cadres : on le voit par-dessous.
    const {c}=v;c.save();c.fillStyle=ton(v,ROSE,.62);c.beginPath();for(const [P,q] of [[X,z],[X+l,z],[X+l,z+fond],[X,z+fond]])c.lineTo(vu(P,q,v.eye),pied(t-.09,q));c.closePath();c.fill();c.restore();
    for(let i=0;i<7;i++)barre(v,[[X+.3+i*.8,t-.1,z],[X+.3+i*.8,t-.1,z+fond]],ton(v,ROSE,.84),.05);
    banc(v,X+1.5,z+1);if(couple(v,0,'couple-pergola',X+2.7,z+.95))ombre(v,X+2.7,z+.9,.7,.2);
    pose(v,'mobilier','pergola',X,0,z,l,{t});
  }
  function arbreRond(v){
    const X=-14.6,z=5,box=planches.mobilier?.rond;if(!box)return;const l=3.9,t=l*box[3]/box[2];
    ombre(v,X,z-.86,1.9,.34);pose(v,'mobilier','rond',X-l/2,-.02,z-1,l);
    arbre(v,'ginkgo1',X,t*.42,z-.4,7.9,{force:1.25});
  }
  // L'arrivée de l'escalier : une ouverture dans la place. Les marches descendent vers la gauche.
  function ouverture(v){
    const {c}=v,{bord,de,a,marche,n}=tremie,p=HAUT/escalier.n;if(vu(bord,a,v.eye)<v.gauche)return;
    c.save();c.beginPath();for(const [X,z] of [[-24,de],[bord,de],[bord,a],[-24,a]])c.lineTo(vu(X,z,v.eye),pied(0,z));c.closePath();c.clip();
    // Le mur du fond de la cage, puis chaque marche, de la plus basse à la plus haute.
    face(v,-24,-3,9,3,a,ton(v,PIERRE,.7));bande(v,'mobilier','muret',-24,bord,-2.4,a,5.4,2.4,[.1,1]);
    for(let i=n+8;i>=1;i--){const X=bord-marche*i;plat(v,X,marche+.01,-i*p,de,a,ton(v,PIERRE,1.12-.026*i));barre(v,[[X+marche,-i*p,de],[X+marche,-i*p,a]],ton(v,PIERRE,.62-.01*i),.018);}
    const g=c.createLinearGradient(vu(bord,1,v.eye),0,vu(bord-3.4,1,v.eye),0);g.addColorStop(0,'#1b1e3300');g.addColorStop(1,'#1b1e3377');c.fillStyle=g;c.fillRect(v.gauche,700,vu(bord,a,v.eye)-v.gauche,420);
    c.restore();
    // La bande jaune à picots prévient que l'escalier commence, comme partout à Séoul.
    plat(v,bord+.3,.6,0,de,a,ton(v,[214,170,74]));
    c.save();c.fillStyle=ton(v,[240,204,112]);for(let i=0;i<15;i++)for(let j=0;j<3;j++){const z=de+.16+i*.3,x=vu(bord+.42+j*.18,z,v.eye),r=.036*k(z)*METRE;c.beginPath();c.ellipse(x,pied(0,z),r,r*.4,0,0,7);c.fill();}c.restore();
    plat(v,bord,.3,0,de,a,ton(v,PIERRE,1.24));
    garde(v,-24,bord,0,a);
  }
  // Devant l'ouverture, le sol repasse par-dessus ceux qui sont encore dans l'escalier.
  function rebord(v){
    const {c}=v,{bord,de}=tremie;if(vu(bord,de,v.eye)<v.gauche)return;
    const bas=pied(0,-6.3)+420,coin=vu(bord,-6.3,v.eye);
    c.save();c.beginPath();c.moveTo(v.gauche-400,pied(0,de));c.lineTo(vu(bord,de,v.eye),pied(0,de));c.lineTo(coin,pied(0,-6.3));c.lineTo(coin,bas);c.lineTo(v.gauche-400,bas);c.closePath();c.clip();
    sol(v,'sol-place',pied(0,14),4.8);mouille(v,pied(0,13.6),flaquesPlace);
    plat(v,-24,24+bord,0,de-.28,de,ton(v,PIERRE,1.24));c.restore();
    // Un garde-corps de chaque côté : personne ne tombe dans l'escalier.
    garde(v,-24,bord,0,de);
  }
  function rampe(v,z){
    const {bord}=tremie,p=HAUT/escalier.n,pente=p/tremie.marche,encre=ton(v,[70,72,80]);
    for(let X=bord+.1;X>bord-4;X-=1.1){const h=min(0,(X-bord)*pente);barre(v,[[X,h,z],[X,h+.95,z]],encre,.04);}
    barre(v,[[bord+.34,.95,z],[bord,.95,z],[bord-4,.95-4*pente,z]],ton(v,[96,98,108]),.055);
  }
  function fondPlace(ctx,ground,time,camera,view,playerX,montre){
    const v=regard(ctx,ground,time,camera,view),{l}=v;HongdaeDistrict.resetLights(l);
    KoreaParc.ciel(ctx,camera,view,l,ground+HORIZON-LIGNE);
    if(!pret())return;
    ctx.save();ctx.translate(0,ground-LIGNE);
    // Au loin : Séoul, l'université, un long bâtiment gris, puis la tour aux triangles.
    seoul(v,900);brume(v,430,690,.3);
    pose(v,'lointains','fac',-140,0,150,84,{t:60});brume(v,470,700,.26);
    pose(v,'lointains','gris',-34,0,75,64);pose(v,'lointains','gris',62,0,80,64,{miroir:true});pose(v,'lointains','beige',36,0,46,24);brume(v,520,720,.2);
    tourAuxTriangles(v,19,40);
    const {c}=v;c.fillStyle=ton(v,[126,160,92]);c.fillRect(v.gauche,pied(0,40),v.droite-v.gauche,pied(0,13.8)-pied(0,40)+2);
    verdure(v,25);
    for(const [id,X,z,t,m] of [['ginkgo0',-30,20,9.4],['rond0',-22.5,22,7.4],['cerisier0',-14.8,19,7],['rond1',-8.4,21,6.4,true],['ginkgo2',9.4,22,7.4],['cerisier1',28.6,16,6.4,true],['ginkgo1',35,19,9]])arbre(v,id,X,0,z,t,{miroir:!!m});
    sol(v,'sol-place',pied(0,14),4.8);mouille(v,pied(0,13.6),flaquesPlace);
    garde(v,-40,40,0,13.6);cypres(v,-38,38,0,13.1,1.9,1.45);
    socle(v,-40,80,13.5,.25,.6);
    for(const [X,z,r] of [[-13.6,3.4,3.4],[-19.5,6.6,2.6],[-8.6,9.4,2.6],[9.6,5.6,2.6],[13.3,2.4,2.2],[21,3.2,3]])ombrage(v,X,z,r);
    // Les ateliers d'artistes, le centre de création et les toilettes.
    maison(v,'maisonOrange',-21.4,0,11);maison(v,'maisonBleue',-17.4,0,11);
    batiment(v,'centre',15.6,9.2,8.5,5,3.4);batiment(v,'toilettes',8.8,8.2,4.8,3.5,2.6);
    if(v.lueur>.02){eclaire(v,18.4,1.6,9.1,2.6,'#ffc88f',.4*v.lueur);nappe(v,18.4,8.4,2.6,'#ffc88f',.42*v.lueur);eclaire(v,11.2,2.1,8.1,1.9,'#fff2dc',.34*v.lueur);nappe(v,11.2,7.6,2.3,'#ffe8c8',.3*v.lueur);}
    for(const [X,z,m] of lampesPlace)lampadaire(v,X,z,0,m);
    // Une artiste peint devant les ateliers.
    ombre(v,-18.05,8.4,.4,.24);pose(v,'mobilier','chevalet',-18.7,0,8.4,.95);
    peintre(v,ground);
    // La scène, sous la toile.
    haubans(v,scene.x,scene.l,0,scene.z+5.2);for(const u of [.05,.31,.7,.95])mat(v,scene.x+scene.l*u,0,4.3,scene.z+4.8);
    fete('appel',v,scene.x+scene.l/2,3.9,scene.z+4.6);
    estrade(v);fete('fond',v);
    fete('devantScene',v,danseurs(v,ground));
    for(const X of [.4,scene.l-.5])mat(v,scene.x+X,0,3.9,scene.z+1.5);
    voile(v,scene.x,scene.l,0,scene.z+1.6);guirlande(v,scene.x,scene.l,0,scene.z+1.5);
    pergola(v);arbreRond(v);
    for(const [nom,X,z,l] of [['corbeille',8.1,4.8,.55],['borne',13.7,6.2,.8]]){ombre(v,X+l/2,z,l*.62,.3);pose(v,'mobilier',nom,X,0,z,l);}banc(v,18.75,4.4);
    fete('place',v);fete('habille');fete('gens',v,ground);
    ouverture(v);
    lumieres(v,[[scene.x+scene.l/2,'#ffbf8c',.085,520],[11.2,'#ffe3c0',.05,300],[18.4,'#ffc88f',.06,320],[-9.2,'#ffcf9b',.05,280]]);
    petalesAuSol(v,90,-3.6,7);
    soleil(v,[-12,-1.5,10,18]);
    ctx.restore();
    panneau(ctx,'place',ground-26,l,montre?.to==='playground');
    // Le grand soir, personne ne traverse le public.
    derriere(v,ground,fete('etat')?.soir?gensPlace.filter(o=>o.z<2):gensPlace);
    HongdaeWeather.drops(ctx,camera,view,l,0);petales(v);
  }
  function batiment(v,nom,X,z,l,t,fond){
    if(monde(X)>v.eye)flanc(v,'batiments',nom,X+.04,0,z,z+fond,t*(nom==='toilettes'?1:.86),[.01,.13],.26);
    if(monde(X+l)<v.eye)flanc(v,'batiments',nom,X+l-.04,0,z,z+fond,t*(nom==='toilettes'?1:.86),[.87,.99],.26);
    socle(v,X,l,z,.45,.9);pose(v,'batiments',nom,X,0,z,l,{t});
  }
  function peintre(v,ground){debout(v,ground,'peintre','sage',-17.35,8.45,0,1.68,-1,l=>enJournee(l)&&sec(l));}
  // Des habitants viennent répéter sur la scène. Elle reste libre quand il pleut et tard le soir. Le grand soir, la troupe y attend Hana.
  function danseurs(v,ground){
    if(fete('danseuses',v))return false;
    const S=window.KoreaPetiteScene,joue=['danse','guitare'].includes(S.programme(v.l)),temps=v.t*S.TEMPO/60,z=scene.z+2.9,h=scene.haut,e=k(z)*METRE;
    for(const [i,[id,qui,X,t,tenue]] of [['danse1','denim',-1.6,1.76,{dye:3,hair:4,skin:0}],['danse2','rose',1.7,1.67,{dye:4,hair:3,skin:0}]].entries()){
      const x=vu(X,z,v.eye);if(loin(v,x-70,x+70)||!KoreaStreetLife.present(id,joue))continue;
      ombre(v,X,z,.34,.3,h);v.c.save();v.c.translate(0,pied(h,z));
      KoreaStreetLife.repete(v.c,qui,x,0,t*e,i?-1:1,temps,{portrait:KoreaStreetLife.tenue(qui,tenue),nom:id,alpha:.12*v.l.night,color:'#5c3f58'});v.c.restore();
    }
    // Quelques personnes s'arrêtent pour les regarder, plus nombreuses le soir. Elles portent d'autres couleurs que les passants.
    const soir=v.l.day+v.l.morning<.35;
    for(const [i,[qui,X,Z,t,tenue]] of publicPlace.entries()){
      const x=vu(X,Z,v.eye),q=k(Z)*METRE,id='parc2'+i;if(loin(v,x-70,x+70)||!KoreaStreetLife.present(id,joue&&(soir||i<2)))continue;
      const image=KoreaStreetLife.tenue(qui,tenue),y=ground+pied(0,Z)-LIGNE;
      window.KoreaPassants?.vu(id,x,y,t*q,{key:qui,image});
      ombre(v,X,Z,.32,.26);v.c.save();v.c.translate(0,pied(0,Z));
      KoreaStreetLife.groove(v.c,qui,x,0,t*q,X<scene.x+scene.l/2?1:-1,temps*PI-i*.19,{portrait:image,nom:id,alpha:.3*v.l.night+.06*v.l.over,color:'#2a305c'});v.c.restore();
    }
    return joue;
  }
  const publicPlace=[['tan',-5.3,4.3,1.76,{dye:4,hair:3,skin:0}],['lilac',5.9,4.4,1.66,{dye:2,hair:0,skin:2}],['coal',-4.4,3.9,1.78,{dye:2,hair:0,skin:1}],['rose',5.1,3.8,1.65,{dye:5,hair:1,skin:0}],['sage',6.9,4,1.68,{dye:1,hair:4,skin:0}]];
  const gensPlace=[
    {id:'parc5',haut:true,qui:'rose',n:1,dir:1,z:1.7,v:1.08,de:.2,pause:18,taille:1.65,quand:vivant},
    {id:'parc6',haut:true,qui:'coal',n:2,dir:-1,z:3.1,v:1.18,de:.7,pause:24,taille:1.77,quand:toujours},
    {id:'parc7',haut:true,qui:'denim',n:3,dir:-1,z:.8,v:1.22,de:.48,pause:36,taille:1.75,quand:enJournee},
    {id:'parc8',haut:true,qui:'sage',n:4,dir:1,z:-.85,v:1.14,de:.9,pause:32,taille:1.68,quand:vivant}];

  // Les lampes proches éclairent aussi les passants et Hana.
  function lumieres(v,liste){const f=.35*v.l.over+v.lueur;if(f>.02)for(const [X,encre,force,rayon] of liste)HongdaeDistrict.registerLight(monde(X),encre,force*f,rayon);}
  // Le soleil passe entre les feuilles : de larges rayons doux, et leur tache au sol.
  function soleil(v,places){
    const {l,c}=v,e=l.strength*(1-.65*l.over);if(e>.02)for(const X of places){
      const x=vu(X,1,v.eye);if(loin(v,x-420,x+420))continue;
      HongdaeWeather.shaft(c,x,20,277*l.angle,890,176,'#ffe4a9',e*(.06+.05*l.gold));HongdaeWeather.halo(c,x+212*l.angle,900,150,24,'#ffd989',.08*e);
    }
    if(l.flash>.002)HongdaeWeather.halo(c,v.camera+.71*v.view,0,v.view,755,'#c7e9ff',.37*l.flash);
  }
  // Tout près de l'œil : des branches en haut, des fleurs en bas. Elles filent plus vite que le trottoir et ne cachent jamais Hana.
  function premierPlan(v,ground,span,walkLine,branches,fleurs){
    const img=feuillage();if(!img.naturalWidth)return;
    const {c,l,t}=v,S=1254,haut=ground-walkLine*span,bas=haut+span,s=min(1,span/1050),n=borne(.12+.74*l.night+.3*l.over);
    const dessine=(box,x,y,w,h)=>{c.drawImage(premiers(img,n),...box,x,y,w,h);};
    for(const [i,x] of branches.entries()){
      const X=x+.34*(x-v.eye),r=(i%2?350:318)*s;if(X+r<v.gauche||X-r>v.droite)continue;
      for(const d of [-1,1]){const cerise=(i%3===0)===(d>0),w=r*(d>0?1:.87);c.save();c.translate(X,haut-w*.5);c.scale(d,1);c.rotate(calme.matches?0:.018*vent(x+d*25,t,l));
        if(cerise)dessine([0,0,619,514],0,0,w,w*.83);else{c.scale(-1,1);dessine([654,0,600,611],-w,0,w,w*1.02);}c.restore();}
    }
    for(const [i,x] of fleurs.entries()){
      const X=x+.6*(x-v.eye),w=(200+44*hasard(i,41))*s;if(X+w<v.gauche||X-w>v.droite)continue;
      for(const d of [-1,1]){c.save();c.translate(X,bas+w*.48);c.scale(d,1);c.rotate(calme.matches?0:.026*vent(x,t,l));
        if((d<0)===(i%2===0))dessine([0,788,626,466],-1,-w*.74,w,w*.74);else{c.scale(-1,1);dessine([636,646,618,608],-w,-w*.94,w,w*.94);}c.restore();}
    }
  }
  const sombres={};
  function premiers(img,n){
    const cle=round(n*20);if(sombres.cle===cle)return sombres.c.canvas;
    const m=sombres.c??=toile(img.naturalWidth,img.naturalHeight),{width:w,height:h}=m.canvas;
    m.globalCompositeOperation='copy';m.globalAlpha=1;m.drawImage(img,0,0);m.globalCompositeOperation='source-atop';m.globalAlpha=cle/20*.74;m.fillStyle='#141c3c';m.fillRect(0,0,w,h);m.globalAlpha=1;
    sombres.cle=cle;return m.canvas;
  }
  const devant=(gens,avant,branches,fleurs)=>({
    ahead(ctx,l,ground,camera,view){const v=regard(ctx,ground,l.time,camera,view);for(const o of gens)if(o.z<hana)passant(v,ground,o);if(gens===gensRue)KoreaTrottinette.peintGaree(ctx,'playground',camera,view,true);},
    foreground(ctx,time,camera,view,ground,playerX,span,walkLine){
      const v=regard(ctx,ground,time,camera,view);
      if(avant&&pret()){ctx.save();ctx.translate(0,ground-LIGNE);avant(v);ctx.restore();}
      HongdaeWeather.drops(ctx,camera,view,v.l,1);premierPlan(v,ground,span,walkLine,branches,fleurs);HongdaeWeather.drops(ctx,camera,view,v.l,2);
    }
  });

  // --- Monter et descendre l'escalier -----------------------------------------------------------------------------------------
  // p : la part du chemin, de la ligne de marche jusqu'en haut. Hana rapetisse et s'élève selon la même règle que le décor.
  function chemin(p){
    const e=escalier,z=e.fond*borne(p),n=(z-e.z)/((e.fond-e.z)/e.n),marche=floor(n);
    const h=n<=0?0:min(HAUT,(marche+ease((n-marche)*1.7))*HAUT/e.n);
    return {z,h,k:k(z),pied:pied(h,z)-LIGNE};
  }
  // Au bord de la place, elle finit de monter les dernières marches : ses pieds sont plus bas que le sol. x est une place dans la rue, le résultat est en mètres.
  const pente=x=>max(0,monde(tremie.bord)-x)/METRE*HAUT/escalier.n/tremie.marche;

  const calmeRoute=()=>({cars:[],rider:null,flock:null,playerOffset:0});
  const parc=o=>({local:'홍대 놀이터',width:LARGE,parc:true,vue:'playground',musique:'stroll',road:calmeRoute(),heightAboveWalk:LIGNE,places:[],src:DOSSIER+'batiments.webp',
    get image(){return images.batiments??=new Image();},get resources(){return resources();},...o});
  const playground=parc({title:'Playground',indice:'Monte par le grand escalier',fete:'La troupe t’attend en haut de l’escalier',walkStart:52,entryX:-60,background:fondRue,
    ...devant(gensRue,null,[320,1240,2990,3860],[640,1500,2660,3540])});
  const place=parc({title:'Playground',indice:'Descendre · escalier à gauche',fete:'Rejoins la troupe devant la scène',walkStart:monde(tremie.bord)+34,entryX:-60,background:fondPlace,
    ...devant(gensPlace,rebord,[700,1560,2700,3780],[980,1900,2860,3700])});
  const bout=14256;
  const routes=[
    {from:'street',to:'playground',passage:true,bout:1,x:bout-44,radius:118,sort:{bord:bout+70},entre:{bord:-60},arrival:300,marker:repere('street'),label:'Aller — Playground',shortLabel:'Playground'},
    {from:'playground',to:'street',passage:true,bout:-1,x:150,radius:150,sort:{bord:-60},entre:{bord:bout+70},arrival:bout-190,marker:repere('playground'),label:'Retour — Rue principale',shortLabel:'Rue principale'},
    {from:'playground',to:'place',passage:true,x:MILIEU,radius:470,sort:{escalier:true},entre:{bord:-60},arrival:monde(tremie.bord)+290,label:'Monter — Playground'},
    {from:'place',to:'playground',passage:true,bout:-1,x:monde(tremie.bord)+110,radius:150,sort:{bord:-60},entre:{escalier:true},arrival:MILIEU,marker:repere('place'),label:'Descendre — Rue du parc',shortLabel:'Descendre'}
  ];
  Object.assign(window.HongdaeStreets.scenes,{playground,place});
  window.HongdaeStreets.routes.push(...routes);
  window.KoreaPlayground={HORIZON,LIGNE,RECUL,OEIL,METRE,LARGE,MILIEU,HAUT,k,pied,vu,monde,escalier,tremie,scene,cubes,lampesRue,lampesPlace,gensRue,gensPlace,chemin,pente,enseigne,ENSEIGNE,resources,pret,routes,
    // Le milieu de la toile de la scène, vu d'en bas ou d'en haut.
    toileX:lieu=>lieu==='playground'?toileA.x+toileA.l/2:scene.x+scene.l/2,
    set hana(z){hana=z;},outils:{ton,pose,barre,ombre,socle,eclaire,nappe,trace,loin,vent,ajoute}};
})();
