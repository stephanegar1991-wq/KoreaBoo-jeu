// Le grand écran du Core Fit : une coach montre quatre exercices, l'un après l'autre, comme dans une vraie salle.
// L'écran est accroché au mur du fond ; il s'allume dans le dessin de la pièce, sous les personnes et les machines.
(() => {
  'use strict';
  const {sin,cos,PI,floor,min,max}=Math,COREEN='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",Nunito,sans-serif',LATIN='Nunito,sans-serif';
  // Le verre, en pixels du dessin de la salle (2172 x 724).
  const VERRE=/*VERRE*/[1310,84,1800,306]/*FIN*/;
  // poses : les deux cases de la planche. temps : secondes pour un aller et retour. saute : hauteur du saut, en part de la taille.
  // hanches : leur hauteur dans la case, pour chaque pose. penche : de combien le buste s'incline sur le côté.
  const exercices=[
    {ko:'팔벌려뛰기',nom:'Sauts écartés',poses:[0,1],hanches:[345,350],temps:1.15,saute:.05,couleur:'#ff7d6b'},
    {ko:'스쿼트',nom:'Squats',poses:[2,3],hanches:[345,485],temps:2.6,couleur:'#ffc24d'},
    {ko:'런지',nom:'Fentes',poses:[4,5],hanches:[332,460],temps:2.8,couleur:'#59d6c4'},
    {ko:'스트레칭',nom:'Étirements',poses:[6,7],hanches:[345,345],penche:.35,temps:6,couleur:'#9c8cff'}
  ],DUREE=20,PAUSE=1.2;
  let planche;
  const image=()=>planche??=Object.assign(new Image(),{src:'assets/club/coach.webp'});
  const resources=()=>[image()];
  // Où en est la séance : l'exercice, les secondes qui restent, et la part du mouvement, de 0 (première pose) à 1 (seconde).
  function seance(t){
    const tour=DUREE*exercices.length,u=((t%tour)+tour)%tour,i=floor(u/DUREE),e=exercices[i],dt=u-i*DUREE,v=.5-.5*cos(2*PI*dt/e.temps);
    return {i,e,dt,reste:max(0,Math.ceil(DUREE-dt)),part:v*v*(3-2*v),entree:min(1,dt/PAUSE*2,(DUREE-dt)/PAUSE*2)};
  }
  const fonds=new Map(),L=980,H=444;
  // Tout ce qui ne bouge pas pendant un exercice est peint une seule fois.
  function fond(i){
    if(fonds.has(i))return fonds.get(i);
    const e=exercices[i],toile=document.createElement('canvas');toile.width=L;toile.height=H;
    const c=toile.getContext('2d'),g=c.createLinearGradient(0,0,L,H);g.addColorStop(0,'#16213c');g.addColorStop(1,'#241a3e');c.fillStyle=g;c.fillRect(0,0,L,H);
    c.fillStyle=e.couleur;c.globalAlpha=.16;c.beginPath();c.moveTo(0,0);c.lineTo(470,0);c.lineTo(330,H);c.lineTo(0,H);c.fill();
    c.globalAlpha=.3;c.beginPath();c.moveTo(470,0);c.lineTo(486,0);c.lineTo(346,H);c.lineTo(330,H);c.fill();
    const s=c.createRadialGradient(215,402,6,215,402,170);s.addColorStop(0,e.couleur);s.addColorStop(1,e.couleur+'00');c.globalAlpha=.3;c.save();c.translate(0,330);c.scale(1,.18);c.fillStyle=s;c.fillRect(0,-400,430,1600);c.restore();
    c.globalAlpha=1;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#fff';
    let px=74;c.font='700 '+px+'px '+COREEN;while(c.measureText(e.ko).width>455&&px>40)c.font='700 '+(px-=2)+'px '+COREEN;c.fillText(e.ko,480,142);
    c.fillStyle='#d9ddf2';c.font='700 38px '+LATIN;c.fillText(e.nom,482,194);
    exercices.forEach((o,n)=>{c.fillStyle=n===i?e.couleur:'#ffffff3d';c.beginPath();c.roundRect(482+n*68,398,n===i?56:56,9,4.5);c.fill();});
    fonds.set(i,toile);return toile;
  }
  // Le corps à mi-chemin entre ses deux poses : les jambes plient autant que les hanches descendent, le buste s'incline depuis
  // les hanches. Le dessin change au milieu, quand les deux silhouettes se rejoignent : le mouvement ne saute pas.
  const SOL=728;
  function corps(e,part){
    const n=part>.5?1:0,hanche=e.hanches[0]+(e.hanches[1]-e.hanches[0])*part;
    return {n,hanche,jambes:(SOL-hanche)/(SOL-e.hanches[n]),biais:(e.penche||0)*(n?part-1:part)*2};
  }
  function pose(c,e,part,x,pied,taille,alpha,haut=0){
    const p=image(),l=p.naturalWidth/4,h=p.naturalHeight/2;if(!l)return;
    const {n,hanche,biais}=corps(e,part),k=taille/690,u=h/768,sx=(e.poses[n]%4)*l,sy=floor(e.poses[n]/4)*h,H0=e.hanches[n];
    c.save();c.globalAlpha=alpha;c.translate(x,pied-haut);c.scale(k,k);
    c.drawImage(p,sx,sy+H0*u,l,(768-H0)*u,-256,hanche-SOL,512,(SOL-hanche)*(768-H0)/(SOL-H0));
    c.translate(0,hanche-SOL);c.transform(1,0,-biais,1,0,0);c.drawImage(p,sx,sy,l,(H0+1.5)*u,-256,-H0,512,H0+1.5);c.restore();
  }
  let ecran;
  // L'image de l'écran à cet instant, et sa couleur. La salle en volume (salle-core.js) la pose dans son cadre.
  function tableau(t,calme){
    if(!image().naturalWidth)return null;
    const s=seance(calme?3:t),{e,part}=s;
    ecran??=Object.assign(document.createElement('canvas'),{width:L,height:H});
    const q=ecran.getContext('2d');q.globalAlpha=1;q.drawImage(fond(s.i),0,0);
    pose(q,e,part,215,412,380,s.entree,(e.saute||0)*380*sin(PI*part));
    // Le temps qui reste, dans un anneau.
    q.lineWidth=11;q.strokeStyle='#ffffff2e';q.beginPath();q.arc(548,302,52,0,2*PI);q.stroke();
    q.strokeStyle=e.couleur;q.lineCap='round';q.beginPath();q.arc(548,302,52,-PI/2,-PI/2+2*PI*max(.001,1-s.dt/DUREE));q.stroke();
    q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.font='800 48px '+LATIN;q.fillText(s.reste,548,305);
    q.textAlign='left';q.fillStyle='#d9ddf2';q.font='700 30px '+LATIN;q.fillText('× '+(1+floor(s.dt/e.temps)),630,304);
    return {toile:ecran,couleur:e.couleur};
  }
  function peint(c,w,h,t,calme){
    const vue=tableau(t,calme);if(!vue)return;const [x0,y0,x1,y1]=VERRE;
    const k=w/2172,m=h/724;
    c.save();c.beginPath();c.rect(x0*k,y0*m,(x1-x0)*k,(y1-y0)*m);c.clip();c.drawImage(ecran,x0*k,y0*m,(x1-x0)*k,(y1-y0)*m);
    // Un reflet de verre, puis la lueur de l'écran sur le mur.
    const r=c.createLinearGradient(x0*k,y0*m,x1*k,y1*m);r.addColorStop(0,'#ffffff1f');r.addColorStop(.34,'#ffffff08');r.addColorStop(.341,'#ffffff00');c.fillStyle=r;c.fillRect(x0*k,y0*m,(x1-x0)*k,(y1-y0)*m);c.restore();
    window.HongdaeWeather?.halo?.(c,(x0+x1)/2*k,(y1+30)*m,(x1-x0)*.62*k,120*m,vue.couleur,.09);
  }
  window.KoreaCoach={VERRE,exercices,DUREE,seance,corps,tableau,peint,resources};
})();
