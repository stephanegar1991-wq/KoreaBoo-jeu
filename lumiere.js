// La lumière du lieu, posée sur les personnes et sur l'image finie.
// Une personne garde son dessin : la pièce ajoute par-dessus sa couleur, un côté éclairé, un côté dans l'ombre
// et un liseré du côté de la lampe ou de la fenêtre. Tout vient des lampes de la pièce (pieces-volume.js) : une seule source pour tous.
(() => {
  'use strict';
  const {min,max,abs,ceil,round,tanh,hypot}=Math,borne=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
  const composantes=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),css=(v,a=1)=>'rgba('+v.map(x=>round(borne(x,0,255))).join(',')+','+borne(a,0,1).toFixed(3)+')';
  const doux=()=>window.KoreaSigns?.isSoft?.()??false;

  // La part de plein jour, de 0 à 1 : la même pour les rues, les vitrines et les pièces.
  // Au couchant et sous la pluie, il en reste assez pour voir clair, et les lampes reprennent leur place.
  const jour=l=>(1-l.night)*(1-.42*l.gold)*(1-.26*l.over);
  // Chaque lieu a deux dessins, le soir et le plein jour. On passe de l'un à l'autre sur une seule toile, refaite seulement quand l'heure change.
  // Quand la lumière change, tout le décor est à repeindre. Le faire d'un coup figerait le jeu : chaque image n'en refait que quelques-uns, celui qui attend depuis le plus longtemps d'abord.
  const files={},calme=window.matchMedia?.('(prefers-reduced-motion: reduce)');let tour=0,heure=0,etat=0,parCalques=false;
  // Au début de chaque image (game.js).
  function debut(){
    tour++;heure=performance.now();
    if(tour%60===0)for(const [s,b] of lues)if(tour-b.vu>240){b.i?.close?.();lues.delete(s);poids-=b.poids;}
    // Sur téléphone, un calque n'est repeint que toutes les quelques images (calques.js) : ceux dont c'est le tour l'attendent.
    parCalques=!!window.KoreaCalques?.actif;
    for(const f of Object.values(files)){const suite=[...f.attente].sort((a,b)=>(a.fait||0)-(b.fait||0)).slice(0,f.n);f.elus=new Set(parCalques&&f.elus.size<12?[...f.elus,...suite]:suite);f.attente.clear();}
  }
  // Mélanger le jour et le soir demande de relire les deux images : le navigateur y passerait plus de temps qu'au reste du jeu.
  // Elles sont donc lues une fois, à part, et gardées jusqu'à la fin du changement. Au-delà de PLACE points (moins sur un téléphone), les suivantes restent relues comme avant.
  const lues=new Map(),PLACE=window.matchMedia?.('(pointer: coarse)')?.matches?12e6:48e6;let poids=0;
  const lue=s=>{const b=lues.get(s);if(b)b.vu=tour;return b?.i||s;};
  function pretes(sources){
    let toutes=true;
    for(const s of sources){
      if(!s?.src||!window.createImageBitmap)continue;let b=lues.get(s);
      if(!b){const p=s.naturalWidth*s.naturalHeight;if(poids+p>PLACE)continue;poids+=p;lues.set(s,b={poids:p});fetch(s.src,{cache:'force-cache'}).then(r=>r.blob()).then(createImageBitmap).then(i=>{if(lues.get(s)===b)b.i=i;else i.close();},()=>{b.i=s;});}
      b.vu=tour;if(!b.i)toutes=false;
    }
    return toutes;
  }
  // sources : les images qu'il faut relire pour le refaire.
  // q : ce qui garde un dessin. vieux : ce dessin n'est plus à la bonne lumière. Vrai : c'est le moment de le refaire.
  // genre : 'planche' (les grandes images du décor), 'dessin' (ce qui en est tiré). n : combien par image. Ce que l'on ne voyait pas à l'image d'avant est refait tout de suite.
  function refait(q,vieux,genre,n=1,sources){
    const suivi=tour>0&&q.vuAu>=tour-(parCalques?20:1);q.vuAu=tour;if(!vieux)return false;
    const f=files[genre]??={attente:new Set(),elus:new Set(),n};
    if(suivi&&!f.elus.has(q)&&!calme?.matches&&performance.now()-heure<1500){
      // Un même dessin n'est pas repris plus de quatre fois par seconde : l'œil n'en verrait rien.
      if(!(tour-q.fait<(genre==='planche'?7:12))&&(!sources||pretes(sources)))f.attente.add(q);return false;
    }
    f.elus.delete(q);q.fait=tour;if(genre==='planche'&&suivi)etat++;return true;
  }
  const fondus=new WeakMap(),taille=i=>[i.naturalWidth||i.width,i.naturalHeight||i.height];
  function fondu(soir,plein,part,pas=32){
    const n=taille(plein)[0]?round(borne(part,0,1)*pas):0,brut=n=>!n?soir:n===pas&&taille(plein)[0]===taille(soir)[0]?plein:null;
    let f=fondus.get(soir);if(!f)fondus.set(soir,f={toile:null,n:-1});
    if(!refait(f,f.n!==n,'planche',1,[soir,plein]))return brut(f.n)||f.toile;
    f.n=n;if(brut(n))return brut(n);
    {
      f.toile??=document.createElement('canvas');const [w,h]=taille(soir);if(f.toile.width!==w||f.toile.height!==h){f.toile.width=w;f.toile.height=h;}
      const c=f.toile.getContext('2d');c.globalAlpha=1;c.globalCompositeOperation='copy';c.drawImage(lue(soir),0,0,w,h);
      c.globalCompositeOperation='source-over';c.globalAlpha=n/pas;c.drawImage(lue(plein),0,0,w,h);
    }
    return f.toile;
  }

  // Ce que la pièce donne à une personne, sans rien dessiner : vérifié par Tests/lumieres.test.cjs.
  // cote : de -1 à 1, d'où vient la lumière. niveau : la clarté générale. teinte : combien la couleur du lieu déteint.
  function mesure(light,x,h){
    const sombre=light.sombre??1,jour=(light.jour??.6)*sombre**4,force=light.force??.4;
    const cote=tanh((light.origin-x)/(.17*h)),niveau=mix(.86,1,jour)*mix(1,sombre,.75),teinte=mix(.30,.09,jour);
    return {cote,niveau,teinte,ombre:mix(.24,.10,jour)*abs(cote),eclaire:mix(.34,.26,jour)*(.6+.4*force),lisere:borne((.12+.5*force)*(.5+.5*abs(cote)),0,.5)};
  }

  const toile=()=>document.createElement('canvas').getContext('2d');
  let voile,bord;
  function prete(q,W,H){
    const c=q.canvas;if(c.width<W||c.height<H){c.width=max(c.width,W);c.height=max(c.height,H);}
    q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.imageSmoothingQuality='high';q.clearRect(0,0,W+2,H+2);
  }
  // ctx est déjà placé sous les pieds de la personne, tourné comme elle. [dx,dy,w,h] : là où son dessin vient d'être posé.
  function relief(ctx,source,boite,dx,dy,w,h,dir,light,x){
    const m=ctx.getTransform(),e=hypot(m.a,m.b),H=ceil(borne(h*e,90,620)),W=max(1,ceil(w*H/h));
    const {cote,niveau,teinte,ombre,eclaire,lisere}=mesure(light,x,light.room.h),c=cote*dir,rvb=composantes(light.color),alpha=ctx.globalAlpha;
    const clair=rvb.map(v=>mix(255,v,teinte)*niveau),froid=[.86,.88,1].map((k,i)=>clair[i]*mix(1,k,.7*abs(cote))*(1-ombre));
    voile??=toile();prete(voile,W,H);
    voile.drawImage(source,...boite,0,0,W,H);
    voile.globalCompositeOperation='source-in';
    // Du côté éclairé vers le côté dans l'ombre. Au milieu, les deux se valent : traverser la pièce ne fait jamais clignoter.
    const g=voile.createLinearGradient(c>0?W:0,0,c>0?0:W,0);
    g.addColorStop(0,css(clair));g.addColorStop(.38,css(clair.map((v,i)=>mix(v,froid[i],.35))));g.addColorStop(1,css(froid));
    voile.fillStyle=g;voile.fillRect(0,0,W,H);
    // Le bas du corps reçoit moins de lumière que la tête : la personne tient au sol.
    voile.globalCompositeOperation='source-atop';
    const b=voile.createLinearGradient(0,H*.42,0,H);b.addColorStop(0,'#33243c00');b.addColorStop(1,'#33243c');
    voile.globalAlpha=.14;voile.fillStyle=b;voile.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='multiply';ctx.drawImage(voile.canvas,0,0,W,H,dx,dy,w,h);
    // Puis la lampe elle-même : elle réveille les couleurs du côté où elle se trouve, sans voile gris.
    voile.globalAlpha=1;voile.globalCompositeOperation='source-in';
    const s=voile.createLinearGradient(c>0?W:0,0,c>0?0:W,H*.25),vif=rvb.map(v=>mix(v,255,.45));
    s.addColorStop(0,css(vif,eclaire*(1+.5*abs(cote))));s.addColorStop(1,css(vif,eclaire*(1-.55*abs(cote))));
    voile.fillStyle=s;voile.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='soft-light';ctx.drawImage(voile.canvas,0,0,W,H,dx,dy,w,h);
    // Le liseré : le contour, moins le même contour décalé loin de la lampe.
    const k=min(1,300/H),L=max(1,ceil(W*k)),M=ceil(H*k),pas=max(.8,M*.0052);
    bord??=toile();prete(bord,L,M);
    bord.drawImage(source,...boite,0,0,L,M);
    bord.globalCompositeOperation='destination-out';bord.drawImage(source,...boite,-pas*1.7*c,pas*.42,L,M);
    bord.globalCompositeOperation='source-in';
    const f=bord.createLinearGradient(0,0,0,M),lueur=rvb.map(v=>mix(v,255,.18));
    f.addColorStop(0,css(lueur));f.addColorStop(.55,css(lueur,.8));f.addColorStop(1,css(lueur,.28));
    bord.fillStyle=f;bord.fillRect(0,0,L,M);
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=alpha*lisere*(doux()?.6:1);
    ctx.drawImage(bord.canvas,0,0,L,M,dx,dy,w,h);
    ctx.globalAlpha=alpha;ctx.globalCompositeOperation='source-over';
  }

  // Les lampes rayonnent : on garde ce qui est très clair dans l'image finie, on l'étale, on le rajoute.
  // force : presque rien en plein jour, franc la nuit.
  let clairs,loin,large;
  function eclat(ctx,force){
    if(force<.012||doux())return;
    const {width:w,height:h}=ctx.canvas,W=max(1,round(w/4)),H=max(1,round(h/4)),A=ceil(W/3),B=ceil(H/3),P=ceil(W/9),Q=ceil(H/9);
    clairs??=toile();loin??=toile();large??=toile();
    const pose=(q,X,Y)=>{if(q.canvas.width!==X||q.canvas.height!==Y){q.canvas.width=X;q.canvas.height=Y;}q.imageSmoothingQuality='medium';q.globalAlpha=1;q.globalCompositeOperation='copy';};
    pose(clairs,W,H);clairs.drawImage(ctx.canvas,0,0,w,h,0,0,W,H);
    clairs.globalCompositeOperation='multiply';clairs.drawImage(clairs.canvas,0,0);clairs.drawImage(clairs.canvas,0,0);
    pose(loin,A,B);loin.drawImage(clairs.canvas,0,0,A,B);
    pose(large,P,Q);large.drawImage(loin.canvas,0,0,P,Q);
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='screen';ctx.imageSmoothingQuality='high';
    ctx.globalAlpha=min(1,force*.55);ctx.drawImage(loin.canvas,0,0,w,h);
    ctx.globalAlpha=min(1,force*.75);ctx.drawImage(large.canvas,0,0,w,h);
    ctx.restore();
  }
  window.KoreaLumiere={debut,get tour(){return tour;},refait,lue,get etat(){return etat;},jour,fondu,mesure,relief,eclat};
})();
