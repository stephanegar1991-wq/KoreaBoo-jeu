// Le moteur en mètres du Playground, de la Rue industrielle et des bâtiments de la grande rue.
// Tout est en mètres : X depuis le milieu du lieu, h la hauteur, z la distance derrière la ligne où marche Hana.
// Une seule règle : k=12/(12+z) donne à la fois la taille, la hauteur sur l'image et la vitesse. Ne jamais régler l'une sans les autres.
// KoreaMetres({large, dossier, planches, noms, encres, lueurs, sous, place, abri, neons}) rend les outils d'un lieu :
//   large : la largeur du lieu. noms : les images à charger. encres : la couleur de la nuit d'une planche sans dessin du soir.
//   lampe : les mesures du lampadaire de la planche « mobilier ». tetes : où sont ses têtes, quand il en a plusieurs.
//   abri : l'ombre qui reste en plein jour dans une rue étroite (0 : aucune). neons : la force des vitrines et des néons en plein jour.
//   regle : une autre règle que celle du parc. Dans la grande rue, z=0 est le mur des façades : tout y est compté depuis lui (grande-rue.js).
//   ailleurs : { planche: chemin }, les planches partagées avec une autre rue.
//   penombre : combien il fait nuit, de 0 à 1, quand le lieu ne suit pas la lumière du parc.
//   cage : dit ce que le sol cache d'un passant qui descend un escalier (vrai : il faut rendre le pinceau ensuite).
//   sous : la couleur sous le sol, pour les écrans très hauts. place : où un passant pose les pieds (il contourne une trottinette, il descend un escalier).
(() => {
  'use strict';
  const {sin,cos,min,max,abs,floor,round,PI}=Math;
  const REGLE={horizon:659,ligne:907,recul:12,oeil:2.04,metre:1080*.186/1.65};
  const borne=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=borne(v);return v*v*(3-2*v);};
  const hasard=(n,graine=1)=>{const v=sin(n*127.1+graine*311.7)*43758.5453;return v-floor(v);};
  const calme=matchMedia('(prefers-reduced-motion: reduce)');
  // Le lampadaire du parc : sa hauteur, où est le mât et la tête dans le dessin, et le verre [milieu, haut, demi-largeur, demi-hauteur] qui garde sa lumière.
  const LAMPE={haut:4.8,mat:.13,tete:.79,ampoule:4.45,verre:[.69,.065,.3,.022]};
  // Des centaines de petites toiles ralentissent le navigateur, même celles que personne ne regarde. Les petits dessins gardés sont donc rangés sur quelques grandes feuilles communes à tous les lieux.
  // casier(q, w, h) : la place de q, w × h points, à [q.x, q.y] sur la toile q.c. Vrai : la place est neuve, il faut peindre. Un grand dessin garde sa toile à lui.
  // VIDE : l'espace entre deux dessins. Plus serré, le navigateur mélange leurs bords en les réduisant : on voit des pointillés clairs le long des murs.
  // Une feuille que l'on n'a pas regardée depuis deux secondes est effacée d'un coup et resservie : les dessins d'un même endroit sont voisins, ils partent ensemble.
  // Un téléphone a peu de mémoire : au-delà, son navigateur ne dessine plus rien. Ses feuilles sont plus petites, et ce qu'il ne regarde plus est rendu (menage).
  const petit=!!window.KoreaCalques?.telephone?.();
  const COTE_FEUILLE=!petit&&(window.innerWidth||0)*(window.devicePixelRatio||1)>1700?2048:1024,GRAND=COTE_FEUILLE/2,FEUILLES=petit?10:6,VIDE=8,feuilles=[];
  // numero : le même compte, pour l'intérieur de KoreaMetres où « tour » est déjà pris.
  const tour=()=>window.KoreaLumiere?.tour||0,numero=tour;
  // Une planche repeinte à la lumière du moment pèse autant que toute la rue. Quand on ne l'a pas regardée depuis ATTEND images, elle rend sa place ; elle sera refaite en revenant.
  const ATTEND=90,eclairees=[];let range=0;
  function menage(){
    if(!petit||tour()-range<30)return;range=tour();
    for(const {moments,nuits,faites} of eclairees){
      for(const [nom,m] of Object.entries(moments))if(range-m.vu>ATTEND){if(m.c)m.c.canvas.width=m.c.canvas.height=1;delete moments[nom];}
      for(const [nom,vu] of faites)if(range-vu>20){nuits[nom].width=nuits[nom].height=1;delete nuits[nom];faites.delete(nom);}
    }
  }
  function vierge(){
    let f=feuilles.length>=FEUILLES&&feuilles.filter(f=>tour()-f.vu>120).sort((a,b)=>a.vu-b.vu)[0];
    // Toute la feuille est effacée, même entre les places : sinon un reste d'un autre lieu borde les nouveaux dessins d'un trait.
    if(f)f.c.clearRect(0,0,COTE_FEUILLE,COTE_FEUILLE);else{const a=document.createElement('canvas');a.width=a.height=COTE_FEUILLE;feuilles.push(f={c:a.getContext('2d'),age:0});}
    f.age++;f.bas=0;f.rangs=[];f.vu=tour();return f;
  }
  function casier(q,w,h){
    if(q.w===w&&q.h===h&&(!q.f||q.f.age===q.age)){if(q.f)q.f.vu=tour();return false;}
    q.w=w;q.h=h;
    if(w>GRAND||h>GRAND){if(q.f||!q.c)q.c=document.createElement('canvas').getContext('2d');q.f=null;q.x=q.y=0;q.c.canvas.width=w;q.c.canvas.height=h;return true;}
    const t=Math.ceil(h/8)*8,cherche=f=>f.rangs.filter(r=>r.h>=h&&r.h<=h*1.35+8&&r.x+w<=COTE_FEUILLE).sort((a,b)=>a.h-b.h)[0]||(f.bas+t<=COTE_FEUILLE?(f.rangs.push({y:f.bas,h:t,x:0}),f.bas+=t+VIDE,f.rangs.at(-1)):null);
    let f,r;for(f of feuilles)if(tour()-f.vu<=120&&(r=cherche(f)))break;if(!r)r=cherche(f=vierge());
    q.f=f;q.age=f.age;q.c=f.c;q.x=r.x;q.y=r.y;r.x+=w+VIDE;f.vu=tour();return true;
  }
  // Peint q dans sa place, sans jamais déborder sur ses voisins. [a, b, c, d, e, f] : l'échelle et la place du dessin, comptées depuis le coin de sa place.
  // Sur un téléphone, peu de dessins sont refaits dans la même image (calques.js).
  const tel=()=>!!window.KoreaCalques?.actif,accorde=presse=>!tel()||window.KoreaCalques.accorde(presse),reposee=(c,...reste)=>tel()?window.KoreaCalques.pose(c,...reste):c.drawImage(...reste);
  function dansSaCase(q,[a,b,c,d,e,f],qualite,peint){
    const p=q.c;p.save();p.setTransform(1,0,0,1,0,0);p.clearRect(q.x,q.y,q.w,q.h);p.beginPath();p.rect(q.x,q.y,q.w,q.h);p.clip();p.imageSmoothingQuality=qualite;p.setTransform(a,b,c,d,e+q.x,f+q.y);peint(p);p.restore();
  }
  // Les lueurs de toutes les couleurs, sur une seule toile.
  const lueursGardees=new Map();
  function lueur(couleur){
    let q=lueursGardees.get(couleur);if(q)return q;const n=lueursGardees.size,c=n%64?[...lueursGardees.values()].at(-1)[0]:Object.assign(document.createElement('canvas'),{width:528,height:528}),p=c.getContext('2d'),x=n%8*66,y=(n>>3)%8*66,g=p.createRadialGradient(x+32,y+32,0,x+32,y+32,32);
    for(const [at,a] of [[0,'ff'],[.12,'d8'],[.3,'58'],[1,'00']])g.addColorStop(at,couleur+a);p.fillStyle=g;p.fillRect(x,y,64,64);lueursGardees.set(couleur,q=[c,x,y]);return q;
  }
  window.KoreaMetres=({large:LARGE,dossier:DOSSIER,planches,noms,encres={},lueurs={},sous={},lampe=LAMPE,place=(o,x,X,y)=>y,cage=()=>false,abri=0,neons=0,mur=0,regle,ailleurs={},penombre=l=>KoreaParc.penombre(l)})=>{
  const {horizon:HORIZON,ligne:LIGNE,recul:RECUL,oeil:OEIL,metre:METRE}={...REGLE,...regle};
  const k=z=>RECUL/(RECUL+z),pied=(h,z)=>HORIZON+k(z)*METRE*(OEIL-h);
  const MILIEU=LARGE/2,monde=X=>MILIEU+X*METRE;
  // Où une chose placée à X, à la distance z, apparaît quand le regard est au-dessus de « eye ».
  const vu=(X,z,eye)=>eye+k(z)*(monde(X)-eye);

  // --- Les dessins ----------------------------------------------------------------------------
  // [x, y, largeur, hauteur] dans chaque planche.
  const images={};
  const image=nom=>{const i=images[nom]??=new Image();if(!i.src)i.src=(ailleurs[nom]||DOSSIER+nom)+'.webp';return i;};
  const feuillage=()=>{const i=images.feuillage??=new Image();if(!i.src)i.src='assets/residential/feuillage-printemps.webp';return i;};
  const pret=()=>noms.every(n=>images[n]?.naturalWidth)&&KoreaParc.pret();
  const toile=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');};
  // Le soir : les bâtiments ont leur propre dessin, fenêtres allumées. Le reste passe dans l'ombre bleue.
  // faites : celles que le jeu a peintes lui-même, et quand elles ont servi.
  const nuits={},faites=new Map();
  function nuit(nom){
    if(nuits[nom]){if(faites.has(nom))faites.set(nom,numero());return nuits[nom];}
    if(images[nom+'-soir'])return nuits[nom]=images[nom+'-soir'];
    const src=images[nom],c=toile(src.naturalWidth,src.naturalHeight),{width:w,height:h}=c.canvas;
    c.drawImage(src,0,0);c.globalCompositeOperation='multiply';
    // Une encre pour toute la planche, ou une par famille de dessins : { début du nom : couleur }.
    const encre=encres[nom]||'#4b5880';if(typeof encre==='string'){c.fillStyle=encre;c.fillRect(0,0,w,h);}
    else for(const [id,[x,y,l,t]] of Object.entries(planches[nom])){c.fillStyle=encre[Object.keys(encre).find(p=>id.startsWith(p))]||'#8a8498';c.fillRect(x-2,y-2,l+4,t+4);}
    // Le soir, les guirlandes éclairent la toile et le bois par-dessous : [dessin, d'où, force].
    for(const [id,haut,force] of lueurs[nom]||[]){
      const box=planches[nom][id];if(!box)continue;const [x,y,l,t]=box,g=c.createLinearGradient(0,y+t*haut,0,y+t);
      g.addColorStop(0,'rgba(255,158,92,0)');g.addColorStop(1,`rgba(255,172,104,${force})`);c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x,y,l,t);
    }
    c.globalCompositeOperation='destination-in';c.drawImage(src,0,0);c.globalCompositeOperation='source-over';
    const allume=planches[nom]?.allume;
    if(allume){
      // Le verre du lampadaire allumé garde toute sa lumière.
      const [x,y,l,t]=allume;c.save();c.beginPath();c.ellipse(x+l*lampe.verre[0],y+t*lampe.verre[1],l*lampe.verre[2],t*lampe.verre[3],0,0,7);c.clip();c.globalAlpha=.86;c.drawImage(src,x,y,l,t,x,y,l,t);c.restore();
    }
    faites.set(nom,numero());return nuits[nom]=c.canvas;
  }
  // L'image du moment : le jour, l'ombre qui monte, l'or du couchant et le gris de la pluie sur une seule toile.
  // Elle n'est refaite que lorsque la lumière change. Le même calcul que dans parc-rue.js.
  const moments={};eclairees.push({moments,nuits,faites});
  const refait=(q,vieux,...reste)=>window.KoreaLumiere?.refait?window.KoreaLumiere.refait(q,vieux,...reste):vieux,lue=s=>window.KoreaLumiere?.lue?window.KoreaLumiere.lue(s):s,etat=()=>window.KoreaLumiere?.etat||0;
  // Une planche assemblée par le jeu, comme celle de la fête, suit la même lumière que les autres. soir : sa version de nuit.
  function ajoute(nom,toile,boites,soir){
    images[nom]=Object.assign(toile,{naturalWidth:toile.width,naturalHeight:toile.height});planches[nom]=boites;delete moments[nom];
    faites.delete(nom);if(typeof soir==='string'){encres[nom]=soir;delete nuits[nom];}else nuits[nom]=soir;
  }
  function moment(nom,{ombre,or,gris}){
    const cle=[ombre,or,gris].map(v=>round(v*28)).join();
    const src=images[nom],m=moments[nom]??={c:null,cle:''};m.vu=numero();
    // Une seule planche change de lumière par image (lumiere.js) : en attendant son tour, elle garde celle d'avant.
    if(!refait(m,m.cle!==cle,'planche',1,[src,images[nom+'-soir']]))return m.cle==='0,0,0'?src:m.c.canvas;
    m.cle=cle;if(cle==='0,0,0')return src;
    m.c??=toile(src.naturalWidth,src.naturalHeight);
    const {c}=m,{width:w,height:h}=c.canvas,pose=(mode,alpha,quoi)=>{c.globalCompositeOperation=mode;c.globalAlpha=alpha;if(typeof quoi==='string'){c.fillStyle=quoi;c.fillRect(0,0,w,h);}else c.drawImage(lue(quoi),0,0);};
    pose('copy',1,src);if(ombre>0)pose('source-over',ombre,nuit(nom));
    if(or>0)pose('multiply',.36*or,'#ffb08c');
    if(gris>0)pose('source-over',.13*gris*(1-ombre),'#39405e');
    pose('destination-in',1,src);
    return c.canvas;
  }
  // Hana arrive bientôt devant ce dessin : sur téléphone, il est déballé maintenant, à côté du jeu (deballe.js). Une planche déjà à la lumière du moment n'en a plus besoin.
  function approche(v,nom){const D=window.KoreaDeballe,m=moments[nom];if(!D||!images[nom]||m?.c&&m.cle!=='0,0,0')return;D.avance(images[nom]);if(v.h.ombre>0)D.avance(images[nom+'-soir']);}
  const allumage=l=>min(1,l.night*1.5+.75*l.gold+.55*l.over);
  const vent=(x,t,l)=>{const a=t-x*.0017;return (.53+.62*l.wind+.38*l.gust)*(.75*sin(1.43*a)+.35*sin(2.07*a+.3)+.19*sin(3.67*a+1));};
  // Une couleur de pierre, de bois ou de métal posée par le code, dans la lumière du moment.
  const ton=(v,[r,g,b],f=1)=>{const n=v.h.ombre,o=v.h.or*.36,q=v.h.gris*.13*(1-n);
    return 'rgb('+[[r,.34,1,57],[g,.37,.69,64],[b,.55,.55,94]].map(([c,s,d,e])=>{c*=f;c*=1-n*(1-s);c*=1-o*(1-d);return round(borne(c+(e-c)*q,0,255));}).join()+')';};


  // --- Poser les choses --------------------------------------------------------------------------
  // v : tout ce qu'il faut savoir de l'image en cours. Un élément hors de l'écran n'est jamais dessiné.
  function regard(c,ground,time,camera,view){
    menage();const l=HongdaeWeather.evening(time),h={ombre:abri+(1-abri)*penombre(l),or:l.gold,gris:l.over};
    return {c,l,h,t:calme.matches?0:time,camera,view,eye:camera+view/2,gauche:camera-4,droite:camera+view+4,lueur:allumage(l),neon:max(neons,allumage(l)),
      planche:nom=>moment(nom,h)};
  }
  const loin=(v,a,b)=>b<v.gauche||a>v.droite;
  // nom : un dessin de la planche, ou directement sa place [x, y, largeur, hauteur].
  // Un dessin de face. l : sa largeur en mètres. t : sa hauteur ; sans elle, celle du dessin. part et rang : le morceau gardé, en largeur et en hauteur.
  function pose(v,atlas,nom,X,h,z,l,{t,miroir=false,part,rang}={}){
    const box=typeof nom==='string'?planches[atlas]?.[nom]:nom;if(!box)return;
    let [x,y,w,q]=box;if(part){x+=w*part[0];w*=part[1]-part[0];}if(rang){y+=q*rang[0];q*=rang[1]-rang[0];}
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
  // Un grand mur que l'on regarde de biais, comme celui d'une ruelle : colonne par colonne, chaque point du dessin à sa vraie place.
  // [X0, X1] : le pied du mur, de z0 à z1 ; il peut être oblique. entre : la partie de l'image où il peut se voir. Vu par derrière, il n'existe pas.
  // face : 1 si le mur regarde vers la droite, -1 vers la gauche. h : le pied du mur, ou [h0, h1] quand il suit une pente.
  // net : le contour est coupé au trait près. Un petit objet posé sur le mur s'en passe, et le jeu va plus vite.
  // cote : d'où un mur gardé est peint (panGarde), pour un grand mur que l'on voit de très loin sur le côté.
  // v.joint : deux colonnes voisines se recouvrent d'un point et demi, avec la suite exacte du dessin : aucune rayure sur un mur clair.
  function pan(v,atlas,nom,[X0,X1],h,z0,z1,t,{part=[0,1],face=1,entre=[-1e9,1e9],ombre=.2,rang=[0,1],net=true,fin=1.4,cote}={}){
    const box=typeof nom==='string'?planches[atlas]?.[nom]:nom;if(!box)return;
    if(v.garde&&net&&X0===X1&&!h.length&&typeof nom==='string')return panGarde(v,atlas,nom,X0,h,z0,z1,t,{part,face,entre,ombre,rang,cote});
    const p0=monde(X0)-v.eye,p1=monde(X1)-v.eye,a=v.eye+k(z0)*p0,b=v.eye+k(z1)*p1;if((b-a)*face<.5)return;
    const g=max(min(a,b),v.gauche,entre[0]),d=min(max(a,b),v.droite,entre[1]);if(d<=g)return;
    const [x,y,w,q]=box,img=v.planche(atlas),{c}=v,dz=z1-z0,dp=p1-p0,ou=X=>borne((RECUL*p0-(X-v.eye)*(RECUL+z0))/((X-v.eye)*dz-RECUL*dp)),sy=y+q*rang[0],sq=q*(rang[1]-rang[0]),U=part[1]-part[0];
    const [h0,h1]=h.length?h:[h,h],bord=s=>{const z=z0+dz*s,p=h0+(h1-h0)*s;return [pied(p+t,z),pied(p,z)];};
    // Des colonnes aussi larges que possible, tant que le haut et le bas restent justes au tiers de pixel.
    const contour=()=>{c.beginPath();c.moveTo(a,pied(h0+t,z0));c.lineTo(b,pied(h1+t,z1));c.lineTo(b,pied(h1,z1));c.lineTo(a,pied(h0,z0));c.closePath();},ecart=abs(pied(h1+t,z1)-pied(h0+t,z0)-pied(h1,z1)+pied(h0,z0))/abs(b-a),n=max(1,Math.ceil((d-g)/borne(fin/(ecart+.001),v.fine||1.6,14))),pas=(d-g)/n;
    // Le contour est coupé net, et chaque colonne suit la pente du mur : ni marches d'escalier au bord, ni câble en dents de scie.
    if(net){c.save();contour();c.clip();}
    // Vu par derrière, un dessin est retourné : ses colonnes le sont aussi, sinon il se casse en morceaux.
    const envers=U*(b-a)<0;
    let s0=ou(g),b0=bord(s0);
    for(let i=0;i<n;i++){
      const s1=ou(g+(i+1)*pas),b1=bord(s1),p0=b1[0]-b0[0],p1=b1[1]-b0[1],f=(p0+p1)/2/pas,m=g+(i+.5)*pas,haut=(b0[0]+b1[0])/2,plus=net?abs(p0-p1)/4+.3:0,j=v.joint&&i<n-1?v.joint:0,u=part[0]+U*(U<0?max(s0,s1):min(s0,s1));
      c.transform(1,f,0,1,0,-f*m);if(envers)c.transform(-1,0,0,1,2*m,0);c.drawImage(img,x+w*u,sy,max(.2,w*abs(U*(s1-s0)))*(1+j/pas),sq,g+i*pas,haut-plus,pas+(j||.5),(b0[1]+b1[1])/2-haut+2*plus);if(envers)c.transform(-1,0,0,1,2*m,0);c.transform(1,-f,0,1,0,f*m);s0=s1;b0=b1;
    }
    if(ombre>0){const f=c.globalAlpha;c.globalAlpha=f*ombre;c.fillStyle='#1c2340';contour();c.fill();c.globalAlpha=f;}
    if(net)c.restore();
  }
  // Un mur qui s'enfonce droit devant nous ne change jamais de forme : quand l'œil avance, il s'élargit ou se resserre autour de l'œil, et rien d'autre.
  // Il est donc peint une seule fois, vu de très côté, puis étiré à sa largeur exacte. La grande rue s'en sert (v.garde) : elle a des dizaines de ces murs.
  const pans=new Map(),COTE=960;
  const panGarde=(v,atlas,nom,X,h,z0,z1,t,o)=>plan(v,[atlas,nom,h,z0,z1,t,o.face,o.part,o.rang,o.ombre].join(),X,[h,h+t],[z0,z1],o.face,r=>pan(r,atlas,nom,[X,X],h,z0,z1,t,{part:o.part,face:o.face,ombre:o.ombre,rang:o.rang}),o);
  // La même chose pour tout ce qui tient sur un tel mur : une étagère entière et ses livres deviennent un seul dessin. cle : son nom. [h0, h1] et [z0, z1] : la place qu'il prend. peint(r) : le dessine, vu de très côté.
  function plan(v,cle,X,[h0,h1],[z0,z1],face,peint,{entre=[-1e9,1e9],cote}={}){
    const m=monde(X),a=v.eye+k(z0)*(m-v.eye),b=v.eye+k(z1)*(m-v.eye);if((b-a)*face<.5)return;
    const g=max(a<b?a:b,v.gauche,entre[0]),d=min(a<b?b:a,v.droite,entre[1]);if(d<=g)return;
    const {c}=v,S=Math.ceil(min(1.6,max(.75,abs(c.getTransform().a)))*8)/8,jour=[v.h.ombre,v.h.or,v.h.gris].map(a=>round(a*28)).join()+' '+S+' '+etat();
    let q=pans.get(cle);pans.delete(cle);if(!q)q={jour:''};pans.set(cle,q);if(pans.size>400)pans.delete(pans.keys().next().value);
    const de=cote||COTE,eye=m+face*de,A=eye-face*k(z0)*de,B=eye-face*k(z1)*de,x=min(A,B),L=abs(B-A),y=min(pied(h1,z0),pied(h1,z1))-1,T=max(pied(h0,z0),pied(h0,z1))+1-y;
    // Tant que ce n'est pas son tour de changer de lumière, il garde son dessin, même si l'écran vient de changer de taille.
    const tourne=refait(q,q.jour!==jour,'dessin',2),w=tourne||!q.w?max(1,Math.ceil(L*S)):q.w,n=tourne||!q.h?max(1,Math.ceil(T*S)):q.h;
    if(casier(q,w,n)||tourne){q.jour=jour;dansSaCase(q,[w/L,0,0,n/T,-x*w/L,-y*n/T],c.imageSmoothingQuality,p=>peint({...v,c:p,eye,gauche:-1e9,droite:1e9,garde:false,fine:1.6,joint:1.6*L/w}));}
    const G=min(a,b),W=abs(b-a);c.drawImage(q.c.canvas,q.x+(g-G)/W*q.w,q.y,(d-g)/W*q.w,q.h,g,y,d-g,T);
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
  // Beaucoup de barres pareilles, à la même distance : un seul tracé pour toutes.
  const barres=(v,liste,encre,epais)=>{if(!liste.length)return;const {c}=v;c.save();c.strokeStyle=encre;c.lineWidth=max(1,epais*k(liste[0][0][2])*METRE);c.lineCap=c.lineJoin='round';c.beginPath();for(const points of liste)points.forEach(([P,h,q],i)=>c[i?'lineTo':'moveTo'](vu(P,q,v.eye),pied(h,q)));c.stroke();c.restore();};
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
    c.save();c.globalCompositeOperation='screen';c.globalAlpha*=min(1,force);c.drawImage(...lueur(couleur),64,64,x-r,pied(h,z)-r,2*r,2*r);c.restore();
  }
  // Une flaque de lumière couchée sur le sol, plus longue quand il est mouillé.
  // mur : derrière, il y a une façade. La lumière du sol s'arrête à son pied au lieu de monter dessus comme une brume.
  function nappe(v,X,z,rayon,couleur,force,h=0){
    const e=k(z)*METRE,x=vu(X,z,v.eye),r=rayon*e;if(loin(v,x-r,x+r))return;
    const {c}=v,y=round(pied(h,z)+2),bas=r*(.15+.1*v.l.damp),f=force*(.75+.4*v.l.damp),haut=mur&&!h&&z<mur?min(bas,y-pied(0,mur)+4):bas;
    if(haut>=bas)return HongdaeWeather.halo(c,x,y,r,bas,couleur,f);
    for(const [de,t] of [[y-haut,haut],[y,bas]]){c.save();c.beginPath();c.rect(x-r,de,2*r,t);c.clip();HongdaeWeather.halo(c,x,y,r,t,couleur,f);c.restore();}
  }
  function lampadaire(v,X,z,h=0,miroir=false,auSol=true){
    const box=planches.mobilier?.eteint;if(!box)return;
    // auSol : faux pour une lampe d'une rue plus haute que les yeux. On n'en voit pas le sol, ni son ombre, ni sa flaque de lumière.
    if(auSol)ombre(v,X,z,.26,.34,h);
    // C'est le mât qui est planté à X.
    const {haut,mat,ampoule}=lampe,l=haut*box[2]/box[3],g=X-l*(miroir?1-mat:mat);
    pose(v,'mobilier','eteint',g,h,z,l,{t:haut,miroir});
    if(v.lueur>.01){
      v.c.save();v.c.globalAlpha*=v.lueur;pose(v,'mobilier','allume',g,h,z,l,{t:haut,miroir});v.c.restore();
      const tete=X+(miroir?-1:1)*TETE;
      eclaire(v,tete,h+ampoule,z,1.5,'#ffd2a0',.62*v.lueur);for(const d of lampe.tetes||[TETE])eclaire(v,X+(miroir?-1:1)*d,h+ampoule,z,.5,'#fff1d2',.8*v.lueur);
      if(auSol)nappe(v,tete,z-.7,3.3,'#ffc48a',.72*v.lueur,h);
    }
  }
  const TETE=lampe.tete;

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
    const bas=haut+t;c.fillStyle=ton(v,sous[nom]||[104,104,112],.8);c.fillRect(v.gauche,bas-1,v.droite-v.gauche,400);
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
  // etendue : la largeur où ils tombent, en mètres. Une longue rue en demande davantage.
  function petalesAuSol(v,n,z0,z1,etendue=46){
    if(v.l.wet>.6)return;const {c}=v;c.save();
    for(let i=0;i<n;i++){
      const z=z0+(z1-z0)*hasard(i,21)**1.6,X=(hasard(i,22)-.5)*etendue+.12*sin(v.t*.8+i)*(1+3*v.l.wind),x=vu(X,z,v.eye);if(loin(v,x-5,x+5))continue;
      const r=.042*k(z)*METRE;c.globalAlpha=(.55+.4*hasard(i,23))*(1-.55*v.h.ombre);c.fillStyle=i%3?'#f3adc6':'#ffdbe7';
      c.beginPath();c.ellipse(x,pied(0,z),r,r*.42,hasard(i,24)*3+.2*sin(v.t*1.3+i),0,7);c.fill();
    }
    c.restore();
  }
  function petales(v,n=34){
    if(calme.matches)return;const {c,l,t}=v;c.save();
    for(let i=0;i<n;i++){
      const age=(t*(.058+i%4*.012)+i*.173)%1,x=(i*349+age*(250+340*l.wind)+32*sin(i+t*1.65))%LARGE;if(loin(v,x-9,x+9))continue;
      c.save();c.translate(x,LIGNE-800+age*798);c.rotate(i+t*1.4);c.globalAlpha=.8*sin(PI*age)*(1-.72*l.night)*(1-.7*l.wet);
      c.fillStyle=i%2?'#f3a9c4':'#ffdce8';c.beginPath();c.ellipse(0,0,5.2,1.9+.9*cos(t*2+i),0,0,7);c.fill();c.restore();
    }
    c.restore();
  }

  // --- Les gens ----------------------------------------------------------------------------------------------------
  // Chacun marche à sa vraie vitesse, sur sa propre ligne. La règle du parc lui donne sa taille et sa place.
  const tour=(t,p)=>((t%p)+p)%p;
  // Où est Hana en profondeur : ceux qui sont plus près de nous passent devant elle.
  let hana=0;
  function passant(v,ground,o,long=o.long||42){
    const dir=o.dir,d=tour(HongdaeWeather.walkTime(v.t)*o.v+o.de*long,long+o.pause),X=dir>0?-long/2+d:long/2-d;if(d>long)return;
    const x=vu(X,o.z,v.eye),e=k(o.z),H=METRE*o.taille*e;
    if(loin(v,x-90*e,x+90*e)||!KoreaStreetLife.present(o.id,o.quand(v.l)))return;
    const y=ground+pied(0,o.z)-LIGNE;
    const cache=cage(v,ground,o,X);
    KoreaStreetLife.marcheur(v.c,o.id,o.qui,x,place(o,x,X,y),H,dir,{rain:v.l.umbrellaWet>.02?{id:o.n,amount:1}:null,alpha:max(.13*v.l.night,.4*abri),color:'#383c69'},{sol:monde(X)*e});if(cache)v.c.restore();
  }
  const derriere=(v,ground,gens)=>{for(const o of gens)if(o.z>=hana)passant(v,ground,o);};
  const debout=(v,ground,id,qui,X,z,h,taille,dir,quand)=>{
    const x=vu(X,z,v.eye),e=k(z)*METRE;if(loin(v,x-60,x+60)||!KoreaStreetLife.present(id,quand(v.l)))return false;
    window.KoreaPassants?.vu(id,x,ground+pied(h,z)-LIGNE,taille*e,{key:qui});
    ombre(v,X,z,.3,.26,h);v.c.save();v.c.translate(0,pied(h,z));
    KoreaStreetLife.stand(v.c,qui,x,0,taille*e,dir,v.t,{alpha:.3*v.l.night+.08*v.l.over,color:'#2a305c'});v.c.restore();return true;
  };
  // Un dessin gardé (q.eye : d'où il a été peint) est-il à refaire ? Pas avant que l'œil ait avancé de pas. genre : les murs, les façades, les pièces.
  // Quand Hana court (v.vit : de combien l'œil avance par image), un seul de chaque genre refait son dessin par image, chacun à son tour, sauf celui qui a trop attendu.
  // TENUE : sur un petit écran, le relief d'une façade lointaine ou d'une pièce ne glisse d'un point qu'après un long chemin.
  const TENUE={facade:8,piece:7,objet:30,arbre:7,lointain:20};
  function perime(v,q,genre,pas,voisins=4){
    // Sur téléphone, tout est deux fois plus petit à l'écran : un dessin peut servir deux fois plus longtemps.
    // S'il peine, chaque dessin sert encore un peu plus longtemps.
    if(window.KoreaCalques?.actif)pas*=(TENUE[genre]||3)*Math.sqrt(window.KoreaCalques.lenteur||1);
    const d=abs(v.eye-q.eye),p=max(pas,(v.vit||0)*voisins);if(tel())return !(d<=p)&&accorde(!(d<=2.6*p));
    if(!(d<=p)){const t=v.travaux??={};if(!(t[genre]>=(v.lot||1))||!(d<=2.2*p)){t[genre]=(t[genre]||0)+1;return true;}}return false;
  }
  // Un volume gardé en un seul dessin, remis à sa place exacte à chaque image (téléphone). a, b : deux de ses points, [X, z] ; le dessin est étiré de l'un à l'autre.
  // Un mur qui s'enfonce droit devant nous, de son bord proche à son bord lointain, reste donc juste à chaque image et ne se décolle jamais de sa façade.
  // h : [bas, haut], en mètres. face : 1 ou -1, le côté où regarde un mur ; vu par derrière, il n'existe pas. bouts : ce que le dessin couvre à l'écran, s'il dépasse de a et b.
  // pas : de combien l'œil avance avant qu'il soit repeint, pour ce qui dépasse du mur. rythme : combien de dessins par seconde, pour ce qui bouge.
  const etales=new Map();
  function etale(v,cle,{a:[Xa,za],b:[Xb,zb],h:[h0,h1],face=0,bouts,marge=26,pas=40,genre='etale',rythme=0},peint){
    const xa=vu(Xa,za,v.eye),xb=vu(Xb,zb,v.eye),L=xb-xa,[g,d]=bouts||[min(xa,xb),max(xa,xb)];if(loin(v,g-marge,d+marge))return;
    // Presque de profil, le mur est une ligne : on ne voit que ce qui en dépasse. Il est peint directement, pour si peu.
    if(face&&L*face<24){if(abs(v.eye-monde(Xa))<3.5*METRE)peint(v);return;}
    const {c}=v,S=Math.ceil(abs(c.getTransform().a)*1.1*8)/8,z=[za,zb],y=min(...z.map(z=>pied(h1,z)))-marge,T=max(...z.map(z=>pied(h0,z)))+marge-y,q=etales.get(cle)||{eye:1e9,jour:''};etales.delete(cle);etales.set(cle,q);
    if(etales.size>120){const [n,o]=etales.entries().next().value;if(!o.f&&o.c)o.c.canvas.width=o.c.canvas.height=1;etales.delete(n);}
    const jour=[v.h.ombre,v.h.or,v.h.gris].map(a=>round(a*28)).join()+' '+etat(),bat=rythme?floor(v.t*rythme+Xa)+' '+round(v.lueur*28):'',r=q.L?L/q.L:0;
    const tourne=refait(q,q.jour!==jour,'dessin',2),W=d-g+2*marge,w=Math.ceil(W*S),n=Math.ceil(T*S);
    // Sa place garde la même largeur tant que le dessin y tient : rien n'est déplacé dans la feuille commune.
    if(!q.w||tourne||q.S!==S||face&&(r<.6||r>1.7)||(q.bat!==bat||face&&(r<.78||r>1.28))&&accorde()||perime(v,q,genre,pas)){
      casier(q,q.w>=w&&q.w<w*2.2?q.w:Math.ceil(w*1.12/32)*32,n);
      Object.assign(q,{eye:v.eye,jour,bat,S,L,xa,g:g-marge,W});
      dansSaCase(q,[S,0,0,S,-q.g*S,-y*S],c.imageSmoothingQuality,p=>peint({...v,c:p,gauche:-1e9,droite:1e9,garde:false,fixe:true}));
    }else if(casier(q,q.w,q.h)){q.L=0;q.w=0;return etale(v,cle,{a:[Xa,za],b:[Xb,zb],h:[h0,h1],face,bouts,marge,pas,genre,rythme},peint);}
    const e=face?L/q.L:1;reposee(c,q.c.canvas,q.x,q.y,q.W*S,q.h,xa+(q.g-q.xa)*e,y,q.W*e,q.h/S);
  }
  // Une partie du décor, peinte sur son calque quand le jeu tourne sur un téléphone (calques.js). Ailleurs, elle est peinte tout de suite. peint(w) : w est la vue à suivre, avec le pinceau du calque.
  // lot : depuis combien d'images ce calque n'a pas été repeint ; il refait autant de dessins gardés d'un coup.
  // v.cime : ce que cachent les arbres (street-atmosphere.js). Le calque s'en souvient, et l'ombre des cimes glisse avec lui.
  const calque=(v,nom,o,peint)=>window.KoreaCalques?.actif?window.KoreaCalques.calque(nom,v.c,v.camera,v.view,{temps:v.t,...o},
    (c,camera,view,lot,carnet)=>peint({...v,c,camera,view,eye:camera+view/2,gauche:camera-4,droite:camera+view+4,calque:o.k??1,lot:min(3,lot),cime:(...a)=>carnet.push(a)}),
    (glisse,carnet)=>{if(v.cime)for(const [x,...q] of carnet)v.cime(x+glisse,...q);}):peint(v);
  // Quelqu'un qui bouge à peine garde son dessin un court instant ; il reste pourtant à sa place exacte à chaque image, et le jeu reste fluide.
  // cle : qui. (x, y) : ses pieds. T : sa taille. dessine(g) le peint comme s'il peignait la rue. sous : ce qu'il faut garder sous ses pieds, en part de sa taille.
  const gardes=new Map();
  // rythme : combien de dessins par seconde. Pas plus de trois personnes (plein) refont le leur dans la même image, sauf celle qui attend depuis trop longtemps.
  function repose(v,cle,x,y,T,dessine,{large=1.5,haut=1.5,sous=.12,decale=0,fin=1,rythme=25,plein=3}={}){
    // Sur téléphone, un dessin sur deux suffit, et un seul par image.
    if(tel())rythme/=2*window.KoreaCalques.lenteur**.5;
    const {c}=v,s=abs(c.getTransform().a)*fin,L=T*large,A=T*haut,B=T*sous,w=Math.ceil(L*s),h=Math.ceil((A+B)*s);let q=gardes.get(cle);if(!q)gardes.set(cle,q={c:document.createElement('canvas').getContext('2d'),n:-1,jour:''});
    const n=calme.matches?0:floor(v.t*rythme+decale),jour=round(v.h.ombre*28)+' '+round(v.l.damp*20),g=q.c;
    // Si la lumière change, son prochain dessin suffit : il vient quelques images plus tard.
    const autre=calme.matches&&q.jour!==jour||g.canvas.width!==w||g.canvas.height!==h;
    if(autre||q.n!==n&&(tel()?accorde(abs(n-q.n)>8):(v.refaits||0)<plein||abs(n-q.n)>2)){
      v.refaits=(v.refaits||0)+1;
      if(g.canvas.width!==w||g.canvas.height!==h){g.canvas.width=w;g.canvas.height=h;}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);}
      g.imageSmoothingQuality=c.imageSmoothingQuality;g.setTransform(s,0,0,s,(L/2-x)*s,(A-y)*s);q.n=n;q.jour=jour;dessine(g);
    }
    reposee(c,g.canvas,x-L/2,y-A,w/s,h/s);
  }
  // Les lampes proches éclairent aussi les passants et Hana.
  function lumieres(v,liste,allume=v.lueur){const f=.35*v.l.over+allume;if(f>.02)for(const [X,encre,force,rayon] of liste)HongdaeDistrict.registerLight(monde(X),encre,force*f,rayon);}
  // Le soleil passe entre les feuilles : de larges rayons doux, et leur tache au sol.
  function soleil(v,places){
    const {l,c}=v,e=l.strength*(1-.65*l.over);if(e>.02)for(const X of places){
      const x=vu(X,1,v.eye);if(loin(v,x-420,x+420))continue;
      HongdaeWeather.shaft(c,x,20,277*l.angle,890,176,'#ffe4a9',e*(.06+.05*l.gold));HongdaeWeather.halo(c,x+212*l.angle,900,150,24,'#ffd989',.08*e);
    }
    if(l.flash>.002)HongdaeWeather.halo(c,v.camera+.71*v.view,0,v.view,755,'#c7e9ff',.37*l.flash);
  }
  // Tout près de l'œil : des branches en haut, des fleurs en bas. Elles filent plus vite que le trottoir et ne cachent jamais Hana.
  function premierPlan(v,ground,span,walkLine,branches,fleurs,cerisiers=true){
    const img=feuillage();if(!img.naturalWidth)return;
    const {c,l,t}=v,S=1254,haut=ground-walkLine*span,bas=haut+span,s=min(1,span/1050),n=borne(max(.12,abri*1.3)+.74*l.night+.3*l.over);
    const dessine=(box,x,y,w,h)=>{c.drawImage(premiers(img,n),...box,x,y,w,h);};
    for(const [i,x] of branches.entries()){
      const X=x+.34*(x-v.eye),r=(i%2?350:318)*s;if(X+r<v.gauche||X-r>v.droite)continue;
      for(const d of [-1,1]){const cerise=cerisiers&&(i%3===0)===(d>0),w=r*(d>0?1:.87);c.save();c.translate(X,haut-w*.5);c.scale(d,1);c.rotate(calme.matches?0:.018*vent(x+d*25,t,l));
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
  const outils={HORIZON,LIGNE,RECUL,OEIL,METRE,LARGE,MILIEU,calme,borne,ease,hasard,k,pied,monde,vu,images,image,feuillage,pret,toile,encres,ajoute,nuit,planches,moment,approche,allumage,vent,ton,
    regard,loin,pose,flanc,pan,bande,trace,plat,face,barre,barres,ombre,socle,ombrage,arbre,plantes,cypres,garde,perle,eclaire,nappe,lampadaire,TETE,seoul,brume,verdure,sol,mouille,petalesAuSol,petales,
    tour,passant,derriere,debout,calque,etale,repose,perime,plan,casier,dansSaCase,refait,etat,lumieres,soleil,premierPlan,get hana(){return hana;},set hana(z){hana=z;}};
  // Les hélices des climatiseurs, des toits et des ordinateurs (helices.js).
  outils.helices=window.KoreaHelices?.(outils,nom=>ailleurs[nom]||DOSSIER+nom);return outils;
  };
})();
