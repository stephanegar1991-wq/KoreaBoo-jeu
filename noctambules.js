// Les noctambules de la Rue industrielle : les personnages dessinés par Nadia. Ils ne vont dans aucun autre quartier.
// Ceux qui marchent sont en morceaux dans noctambules-marche.webp (Tests/decors-noctambules.cjs) : le haut du corps, une jambe, un bras.
// Ce fichier les assemble. La même jambe sert deux fois, celle du fond dans l'ombre. demarche.js dit où est chaque pied.
// Tout est en unités du corps : 400 de haut, x depuis l'axe du corps, regard vers la droite.
(() => {
  'use strict';
  const {sin,cos,PI,atan2,hypot,acos,min,max,abs}=Math,tau=2*PI;
  const {fabricBand,appui,ankle}=window.HanaMoon,P=window.NoctambulesPlanches,GENS=P.marche,{corps:CORPS,jambe:JAMBE,bras:BRAS}=P.cases;
  const ORIGINE=170,LARGE=440,SOL=383,REPOS=[12,-11];
  const mix=(a,b,t)=>a+(b-a)*t,doux=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

  // --- Les dessins ------------------------------------------------------------------------------------------------------------
  // La planche n'est demandée que par la rue où ils vivent : le début du jeu n'attend pas après elle.
  const feuille=new Image(),image=()=>{if(!feuille.src)feuille.src='assets/industrielle/noctambules-marche.webp';return feuille;};
  // Deux copies pour tout le monde : une claire, une dans l'ombre pour la jambe et le bras du fond.
  let copies;
  function planches(){
    return copies??=[false,true].map(ombre=>{
      const t=document.createElement('canvas');t.width=feuille.naturalWidth;t.height=feuille.naturalHeight;
      const c=t.getContext('2d');c.drawImage(feuille,0,0);
      if(ombre){c.globalCompositeOperation='source-atop';c.fillStyle='#180e2352';c.fillRect(0,0,t.width,t.height);}
      return t;
    });
  }

  // --- Les pieds --------------------------------------------------------------------------------------------------------------
  // Le dessous de chaque chaussure, depuis la cheville. d : où ce point touche le sol quand la semelle roule jusqu'à lui.
  for(const q of Object.values(GENS)){
    const [,,,,ax,ay]=q.os,s=q.semelle.map(([x,y])=>({x:x-ax,y:y-ay})),plat=s.reduce((m,o,i)=>o.y>s[m].y?i:m,0);
    s[plat].d=s[plat].x;
    for(let i=plat+1;i<s.length;i++)s[i].d=s[i-1].d+hypot(s[i].x-s[i-1].x,s[i].y-s[i-1].y);
    for(let i=plat-1;i>=0;i--)s[i].d=s[i+1].d-hypot(s[i].x-s[i+1].x,s[i].y-s[i+1].y);
    q.sous=s;
  }
  // La chaussure penchée de r : de combien la cheville avance en roulant, et sa hauteur au-dessus du sol.
  function roule(q,r){
    const s=sin(r),c=cos(r);let bas=-1e9,o;
    for(const p of q.sous){const y=p.x*s+p.y*c;if(y>bas){bas=y;o=p;}}
    return [o.d-(o.x*c-o.y*s),bas];
  }
  // demarche.js compte avec la chaussure de Hana. Ici chacun a la sienne : le point qui touche le sol reste le même, la cheville suit.
  function cheville(q,[x,y,r]){
    const [avance,haut]=roule(q,r),[a,b]=appui(r),leve=max(0,SOL+b-y);
    return {x:(q.os[0]+q.os[4])/2+x-a+avance,y:400-haut-leve,r,leve};
  }

  // --- Le corps ---------------------------------------------------------------------------------------------------------------
  let surface,p;
  const rang=(v,pivot,cx,cy,angle)=>({v,pivot,cx,cy,xx:cos(angle),xy:sin(angle)});
  // Un morceau de la planche, plié rangée par rangée. Peu de découpes là où il reste droit.
  function plie(source,rangs,gauche,droite){
    for(let i=1;i<rangs.length;i++){
      const a=rangs[i-1],b=rangs[i],courbe=(abs(b.xy-a.xy)+abs(b.xx-a.xx))*70;
      // Presque droit : un seul morceau, sans découpe. L'écart ne se voit pas, et la rue reste fluide.
      if(courbe<.9)fabricBand(p,source,a,{...b,xx:a.xx,xy:a.xy},gauche,droite);
      else fabricBand(p,source,a,b,gauche,droite,courbe<4?undefined:Math.round((a.pivot+b.pivot)/2));
    }
  }
  // Le bassin ne tourne pas : le tissu se tend entre lui et la cuisse, se plie au genou, puis suit la chaussure.
  // avance : de combien cette hanche suit le bassin. libre : la jambe qui ne porte pas le poids, de 0 à 1.
  function jambe(source,q,pied,bas,avance=0,libre=0){
    const [ox,hy,kx,ky,ax,ay]=q.os,o=cheville(q,pied),[X,Y]=q.jambe,sx=X-JAMBE[0],sy=Y-JAMBE[1],hx=ox+avance;o.x+=6*libre;bas+=2*libre;
    const L1=hypot(kx-hx,ky-hy),L2=hypot(ax-kx,ay-ky),dx=o.x-hx,dy=o.y-hy-bas,d=hypot(dx,dy);
    const e=max(1.01,d/(L1+L2)*1.001),l1=L1*e,l2=L2*e,a=atan2(dx,dy)+acos(min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)));
    const gx=hx+l1*sin(a),gy=hy+bas+l1*cos(a),b=atan2(o.x-gx,o.y-gy),cuisse=atan2(kx-ox,ky-hy)-a,tibia=atan2(ax-kx,ay-ky)-b,rangs=[];
    for(const v of [JAMBE[1],hy,hy+18,hy+37,hy+56,ky-26,ky-13,ky,ky+13,ky+26,ky+38,ay-33,ay-17,ay,400]){
      const s=doux((v-hy)/56),t=doux((v-ky+38)/76),u=doux((v-ay+33)/33),f=(v-hy)/(ky-hy),g=(v-ky)/(ay-ky);
      if(f<=0){rangs.push(rang(v+sy,ox+sx,hx,v+bas,0));continue;}
      const ix=mix(mix(ox,kx,f),mix(kx,ax,g),t),cx=mix(mix(hx,gx,f),mix(gx,o.x,g),t),cy=mix(mix(hy+bas,gy,f),mix(gy,o.y,g),t);
      rangs.push(rang(v+sy,mix(ix,ax,u)+sx,mix(cx,o.x-(v-ay)*sin(pied[2]),u),mix(cy,o.y+(v-ay)*cos(pied[2]),u),mix(mix(cuisse*s,tibia,t),pied[2],u)));
    }
    plie(source,rangs,X,X+JAMBE[2]);
  }
  // Un bras qui pend balance à l'opposé de sa jambe. Le coude plie un peu quand la main passe devant.
  function bras(source,q,phase,bas,force,vie,geste){
    const [x,y]=q.epaule,[X,Y]=q.bras,sx=X-BRAS[0],sy=Y-BRAS[1],elan=cos(phase-.18)*force*(vie.bras??1),coude=y+66,flex=.11*force*(1-elan)+.1*max(0,-elan)+.5*(geste?.coude||0);
    p.save();p.translate(x+(vie.epaule||0),y+bas-1.2*(vie.souffle||0));p.rotate(.22*elan+.03*force-(geste?.lever||0)*.6);p.translate(-x,-y);
    plie(source,[BRAS[1],coude-30,coude-10,coude+10,coude+30,BRAS[1]+BRAS[3]].map(v=>{const w=doux((v-coude+30)/60),d=v-coude;return rang(v+sy,x+sx,x+d*w*sin(flex),coude+d*mix(1,cos(flex),w),-w*flex);}),X,X+BRAS[2]);
    p.restore();
  }
  // Le haut du corps. Le bas de la veste, les sangles et les pans de chemise suivent le pas avec un léger retard.
  // La tête reste presque immobile, les épaules tournent à l'opposé du bassin : le dessin se tend à peine, il ne change jamais.
  function buste(source,q,phase,bas,force,vie){
    const [X,Y]=q.corps,axe=X-CORPS[0],h=vie.hanche||0,e=vie.epaule||0,t=vie.tete||0,n=vie.nuque||0,s=1.2*(vie.souffle||0),pan=h+2.4*sin(phase*2-.9)*force+.5*(vie.pan||0),taille=min(178,CORPS[3]-20);
    plie(source,[[0,t,n],[42,t,n],[74,mix(e,t,.3),n*.4],[104,e,0],[taille,mix(h,e,.2),0],[CORPS[3],pan,0]].map(([v,x,y])=>rang(Y+v,axe,x,v+bas+y-s*doux((168-v)/70),0)),X,X+CORPS[2]);
  }
  // Même usage que HongdaeWalkers.pose, qui passe la main ici pour eux. pluie : l'autre main tient le parapluie, weather.js la dessine.
  function pose(id,phase,pluie,force=1,pieds=null,vie=null){
    if(!surface){surface=document.createElement('canvas');surface.width=LARGE;surface.height=400;p=surface.getContext('2d');}
    const q=GENS[id],[claire,sombre]=planches(),V=window.KoreaVie;
    vie??=V?V.marche(phase,force,V.allure(id)):{};
    const bas=force*(2+2*cos(phase*2-.42))*(vie.rebond??1)+(vie.bas||0),b=vie.bassin||0,h=vie.hanche||0;
    const pas=(ph,repos)=>{const [x,y,r]=ankle(ph,0);return [mix(repos,x,force),mix(SOL,y,force),r*force];};
    p.setTransform(1,0,0,1,ORIGINE,0);p.clearRect(-ORIGINE,0,LARGE,400);
    jambe(sombre,q,pieds?.far||pas(phase+PI,REPOS[1]),bas,h-b,vie.libre?.loin);
    if(q.bras&&!pluie)bras(sombre,q,phase+PI,bas,force,vie,vie.loin);
    jambe(claire,q,pieds?.near||pas(phase,REPOS[0]),bas,h+b,vie.libre?.pres);
    buste(claire,q,phase,bas,force,vie);
    if(q.bras)bras(claire,q,phase,bas,force,vie,vie.pres);
    return surface;
  }

  // --- Ce que lisent les autres fichiers --------------------------------------------------------------------------------------
  const ids=Object.keys(GENS),par=f=>Object.fromEntries(ids.map(id=>[id,f(GENS[id])]));
  window.KoreaNoctambules={ids,gens:GENS,pose,cheville,feuille,image,
    // street-life.js : la place de la tête, pour le visage des bulles.
    atlas:par(q=>[[q.corps[0],q.corps[1],CORPS[2],400,q.tete-CORPS[0]]]),sheets:par(()=>feuille),
    // weather.js : la manche qui tient le parapluie, et le teint de la main.
    manches:par(q=>Object.assign([...q.manche],{nu:!!q.nu,peau:q.peau||null}))};
})();
