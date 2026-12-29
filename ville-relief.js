// Hongdae derrière la Rue industrielle, en volume. Chaque immeuble est une boîte : sa façade, ses deux côtés, et sur le toit des objets posés plus ou moins loin du bord.
// En haut de l'escalier passe une autre ruelle, à la hauteur exacte de la dernière marche : la première rangée d'immeubles y pose son rez-de-chaussée.
// On la devine aussi au-dessus des murs des cours : un mur de pierre, un garde-corps, des lampes, des gens qui passent.
// Tout est en mètres, avec la règle de metres.js. Les dessins de Codex sont dans 06_Contributions/Decors/Rue-industrielle/Pieces (ville-…).
(() => {
  'use strict';
  const {min,max,abs,floor,sin}=Math;
  // maisons : [X0, X1, hauteur] de chaque maison de la rue. Ce qu'elles cachent n'est pas dessiné.
  // outils : metres.js. relief : relief.js. ZF : les façades de la rue. H : la hauteur de la ruelle du haut. axe : le milieu de l'escalier, en X.
  window.KoreaVille=(outils,relief,{boites,mesures,ZF,H,axe,maisons=[]})=>{
    const {METRE,MILIEU,k,pied,vu,loin,pose,pan,bande,face,barre,eclaire,lampadaire,brume,ton,calme,repose}=outils;
    // bord : le mur qui retient la ruelle. gens : deux files de passants. facades : le pied des immeubles.
    const RUE={h:H,bord:ZF+9.3,gens:[ZF+11.2,ZF+12.5],lampes:ZF+13.5,facades:ZF+14.6};

    // --- Le plan ------------------------------------------------------------------------------------------
    // cotes : le dessin du mur de gauche, puis de droite. toit : [objet, x depuis la gauche, retrait depuis le bord]. grille : un garde-corps au bord du toit.
    // gradin : [largeur, hauteur], un immeuble en escalier ; au-dessus de cette hauteur, il n'a plus que cette largeur.
    // gouttiere : la hauteur des murs de côté d'une maison à pignon. rond : le coin droit est arrondi, son mur de côté commence plus loin.
    const RUELLE={
      'h-maison':{cotes:['cote-6','cote-6'],gouttiere:4.35,faitage:7.5,retrait:.33,toit:[]},
      'h-rond':{cotes:['cote-4','cote-4'],rond:2.6,grille:true,toit:[['toit-sortie',.9,2.4],['toit-antenne',4.1,1.4],['toit-clims',3.6,4.2]]},
      'h-villa':{cotes:['cote-1','cote-1'],grille:true,toit:[['toit-bleu',5.6,1.7],['toit-etendage',2.6,1.3],['toit-chambre',1.2,4]]},
      'h-enseignes':{cotes:['cote-4','cote-2'],toit:[['toit-acier',1,2],['toit-clims',4.4,1.5],['toit-turbine',3.2,1]]},
      'h-tarot':{cotes:['cote-5','cote-6'],toit:[['toit-turbine',2.9,1.1],['toit-conduit',.7,2.4]]},
      'h-verre':{cotes:['cote-3','cote-3'],grille:true,toit:[['toit-sortie',.5,3],['toit-turbine',4.6,1.6]]},
      'h-cafe':{cotes:['cote-2','cote-1'],grille:true,toit:[['toit-terrasse',1.2,1.1],['toit-terrasse',5,2.6],['toit-conduit',8.5,1.6]]},
      'h-brique':{cotes:['cote-2','cote-2'],toit:[['toit-bleu',.6,1.2],['toit-antenne',3.1,2.4]]},
      'h-club':{cotes:['cote-5','cote-5'],toit:[['toit-conduit',1,1.4],['toit-conduit',1.9,1.7],['toit-clims',3.9,1.5]]},
      'h-biais':{cotes:['cote-6','cote-5'],toit:[['toit-panneau',1.9,1.6],['toit-turbine',.7,1.2]]}
    };
    const DERRIERE={
      'd-barre':{cotes:['cote-3','cote-3'],haut:23,toit:[['toit-sortie',6,2],['toit-antenne',2,1.5],['toit-bleu',10.5,2.4]]},'d-mince':{cotes:['cote-3','cote-3'],haut:29,toit:[['toit-clims',1.6,1.6]]},'d-bowling':{cotes:['cote-2','cote-2'],haut:16.5,toit:[['toit-acier',6.4,1.8],['toit-clims',1.4,1.4]]},
      'd-gosiwon':{cotes:['cote-4','cote-4'],haut:20.5,toit:[['toit-bleu',1,1.4],['toit-antenne',4,1.8]]},'d-hotel':{cotes:['cote-2','cote-6'],haut:25.5,toit:[['toit-panneau',3.6,1.6]]},'d-art':{cotes:['cote-6','cote-6'],haut:14.6,toit:[['toit-turbine',2,1],['toit-turbine',3,1],['toit-turbine',4,1]]},
      'd-retrait':{cotes:['cote-3','cote-3'],gradin:[3.6,11.95],haut:22,toit:[['toit-antenne',2,1.4]]},'d-cinema':{cotes:['cote-1','cote-1'],haut:18.6,toit:[['toit-acier',1.6,2],['toit-sortie',5.4,2.2]]}
    };
    const SUITE=['h-maison','h-rond','h-villa','h-enseignes','h-tarot','h-verre','h-cafe','h-brique','h-club','h-biais'],VIDES=[.5,.45,.4,.55,.42,.5,.4,.48,.5,.44];
    // D'un bout à l'autre, à partir de la maison qui fait face à l'escalier.
    const aligne=(noms,vides,depart,X)=>{
      const l=[],n=noms.length,large=id=>mesures[id]?.[0]||7;let x=depart,i=0;for(;x<X;i++){const id=noms[i%n];l.push({id,X:x,l:large(id)});x+=large(id)+vides[i%n];}
      for(x=depart,i=n-1;x>-X;i=(i+n-1)%n){const id=noms[i];x-=large(id)+vides[i];l.unshift({id,X:x,l:large(id)});}
      return l;
    };
    const RANGS=[
      {atlas:'ville-loin',z:96,bas:14,voile:.2,liste:aligne(['loin-1','loin-3','loin-2','loin-4'],[5,-4,4,6],-22,170)},
      {atlas:'tours',z:58,bas:9,voile:.24,liste:aligne(['t2','t5','t4','t7','t1','t6','t3','t8','t9'],[2.4,.6,5,1.2,.5,3.4,.8,6,1.4],-6,105)},
      {atlas:'ville-2',z:ZF+31,p:5.4,voile:.2,plan:DERRIERE,liste:aligne(['d-barre','d-mince','d-bowling','d-gosiwon','d-hotel','d-art','d-retrait','d-cinema'],[.9,1.6,.5,.8,2.2,.6,1.1,.7],axe-3.5,90)},
      {atlas:'ville-1',z:RUE.facades,p:5.4,bas:H,voile:.12,plan:RUELLE,liste:aligne(SUITE,VIDES,axe-(mesures['h-maison']?.[0]||7.2)/2,76)}
    ];
    for(const r of RANGS)for(const o of r.liste){const t=mesures[o.id]?.[1]||12;Object.assign(o,r.plan?.[o.id]);o.t=t;o.h=o.haut||r.bas+t;o.bas=o.h-t;}

    // --- Ce que l'on ne peut pas voir ------------------------------------------------------------------------
    // Un objet est caché quand les façades devant lui couvrent toute sa largeur et montent plus haut que lui.
    function ecrans(v){
      const l=maisons.map(([a,b,h])=>[vu(a+.04,ZF,v.eye),vu(b-.04,ZF,v.eye),pied(h-.35,ZF),ZF]);
      for(const r of RANGS)if(r.plan)for(const o of r.liste)l.push([vu(o.X+.06,r.z,v.eye),vu(o.X+o.l-.06,r.z,v.eye),pied(o.bas+(o.gradin?.[1]||o.gouttiere||o.t)-.5,r.z),r.z]);
      v.ecrans=l.filter(e=>!loin(v,e[0],e[1])).sort((a,b)=>a[0]-b[0]);
    }
    function cache(v,a,b,y,z){
      let x=max(v.gauche,min(a,b));const fin=min(v.droite,max(a,b));for(const e of v.ecrans){if(x>=fin)return true;if(e[3]<z-.5&&y>=e[2]&&e[0]<=x+9&&e[1]>x)x=e[1];}return x>=fin;
    }

    // --- Les immeubles -------------------------------------------------------------------------------------
    const COTE=22.7; // la hauteur d'un dessin de mur de côté, en mètres
    function flancs(v,r,i){
      const o=r.liste[i];
      if(o.gradin){const [l,h]=o.gradin,X=o.X+l,bas=o.bas+h,t=o.h-bas;pan(v,'cotes',o.cotes[1],[X,X],bas,r.z,r.z+r.p,t,{part:[0,1],rang:[0,min(1,t/COTE)],ombre:.3,fin:4});}
      for(const [s,voisin] of [[-1,r.liste[i-1]],[1,r.liste[i+1]]]){
        // On ne voit d'un côté que ce qui dépasse du voisin ; tout le bas est derrière lui.
        const u=o.retrait||.03,X=s<0?o.X+u:o.X+o.l-u,haut=o.gouttiere?o.bas+o.gouttiere:s>0&&o.gradin?o.bas+o.gradin[1]:o.h,de=voisin?max(o.bas,min(haut,(voisin.gouttiere?voisin.bas+voisin.gouttiere:voisin.h)-2.2)):o.bas,t=haut-de,z=r.z+(s>0&&o.rond||0);
        if(t>.1&&!cache(v,vu(X,z,v.eye),vu(X,r.z+r.p,v.eye),min(pied(haut,z),pied(haut,r.z+r.p)),z))pan(v,'cotes',o.cotes[s<0?0:1],[X,X],de,z,r.z+r.p,t,{face:s,part:s<0?[1,0]:[0,1],rang:[0,min(1,t/COTE)],ombre:r.z<30?.16:.3,fin:r.z<30?2.6:4});
      }
      // Les deux pentes d'un toit à pignon continuent derrière la façade.
      if(o.faitage)for(const s of [-1,1]){const X=s<0?o.X+.05:o.X+o.l-.05,m=o.X+o.l/2,h=o.bas+o.gouttiere,f=o.bas+o.faitage;relief.quad(v,[[X,h,r.z],[m,f,r.z],[m,f,r.z+r.p],[X,h,r.z+r.p]],ton(v,[84,62,66]),.6);}
    }
    function dessus(v,r,o){
      for(const [id,x,dz] of [...o.toit||[]].sort((a,b)=>b[2]-a[2])){const m=mesures[id],z=r.z+dz;if(m&&!cache(v,vu(o.X+x,z,v.eye),vu(o.X+x+m[0],z,v.eye),pied(o.h+m[1],z),z))pose(v,'toits',id,o.X+x,o.h,z,m[0]);}
      if(!o.grille||cache(v,vu(o.X,r.z,v.eye),vu(o.X+o.l,r.z,v.eye),pied(o.h+1.05,r.z),r.z-.6))return;
      // Le garde-corps du toit : le long des côtés, puis devant.
      const fer=ton(v,[58,74,70]);for(const X of [o.X+.12,o.X+o.l-.12-(o.rond||0)*.3])for(const h of [.52,1.02])barre(v,[[X,o.h+h,r.z+.15],[X,o.h+h,r.z+r.p-.2]],fer,.04);
      if(mesures['toit-grille'])bande(v,'toits','toit-grille',o.X+.12,o.X+o.l-.12-(o.rond||0)*.3,o.h-.05,r.z+.15,mesures['toit-grille'][0],mesures['toit-grille'][1]);
    }
    const PAS=22,BORD=26;
    function facade(v,r,o){
      if(cache(v,vu(o.X,r.z,v.eye),vu(o.X+o.l,r.z,v.eye),pied(o.h,r.z),r.z))return;
      if(!r.plan)return pose(v,r.atlas,o.id,o.X,o.bas,r.z,o.l,{t:o.t});
      const tout=w=>relief.mur(w,relief.cadre({A:[o.X,r.z],B:[o.X+o.l,r.z],x:[0,o.l],h:[0,o.t],bas:o.bas,dessin:[0,0,o.l,o.t]}),r.atlas,o.id,()=>pose(w,r.atlas,o.id,o.X,o.bas,r.z,o.l,{t:o.t}));
      // Son relief ne glisse que d'un dixième de point quand l'œil avance de PAS : la façade est donc repeinte à ce rythme, chacune à son tour, et reposée à sa place exacte entre-temps.
      const {c}=v,S=c.getTransform().a*1.2,e=k(r.z)*METRE,x=vu(o.X,r.z,v.eye),y=pied(o.h,r.z),w=Math.ceil((o.l*e+2*BORD)*S),h=Math.ceil((o.t*e+2*BORD)*S),cle=floor((v.eye+o.X*3.7)/PAS)+' '+[v.h.ombre,v.h.or,v.h.gris].map(a=>Math.round(a*28)).join(),q=o.toile??={c:document.createElement('canvas').getContext('2d'),cle:''},g=q.c;
      if(q.cle!==cle||g.canvas.width!==w||g.canvas.height!==h){
        if(g.canvas.width!==w||g.canvas.height!==h){g.canvas.width=w;g.canvas.height=h;}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);}
        g.imageSmoothingQuality=c.imageSmoothingQuality;g.setTransform(S,0,0,S,(BORD-x)*S,(BORD-y)*S);q.cle=cle;tout({...v,c:g,gauche:-1e9,droite:1e9});
      }
      c.drawImage(g.canvas,x-BORD,y-BORD,w/S,h/S);
    }
    const ici=(v,r,o)=>!loin(v,min(vu(o.X-1,r.z,v.eye),vu(o.X-1,r.z+(r.p||0),v.eye)),max(vu(o.X+o.l+1,r.z,v.eye),vu(o.X+o.l+1,r.z+(r.p||0),v.eye)));
    function rangee(v,r){
      const la=r.liste.map((o,i)=>i).filter(i=>ici(v,r,r.liste[i]));if(!la.length)return;
      // Entre deux immeubles, une fente sombre : jamais de ciel au ras du sol.
      const a=r.liste[la[0]].X-2,b=r.liste[la.at(-1)];face(v,a,0,b.X+b.l+2-a,min(...la.map(i=>r.liste[i].bas))+(r.plan?3:.3),r.z+(r.p||0)+.3,ton(v,[54,50,64]));
      if(r.plan){for(const i of la)flancs(v,r,i);for(const i of la)dessus(v,r,r.liste[i]);}
      for(const i of la)facade(v,r,r.liste[i]);
      if(v.neon>.02)for(const i of la){const o=r.liste[i];for(const [u,h,encre,rayon,bat] of HALOS[o.id]||[])eclaire(v,o.X+o.l*u,o.bas+h,r.z-.3,rayon,encre,v.neon*(.32+.2*v.lueur)*(bat?.72+.28*sin(v.t*2.1):1));}
      brume(v,r.p?(r.z<30?420:330):300,760,r.voile);
    }
    // Les enseignes teintent l'air autour d'elles. Celle du club respire lentement, comme la musique ; rien ne clignote.
    // [part de la largeur, hauteur depuis le pied, couleur, rayon, 1 si elle respire], mesurés sur les dessins.
    const HALOS={
      'h-maison':[[.5,4.2,'#ffb860',2.2]],'h-rond':[[.47,6.7,'#4a7aff',2.8],[.5,3,'#50e090',2.4],[.4,12.7,'#ff8a50',2.2]],'h-villa':[[.38,6,'#ffb860',1.4],[.75,3.3,'#ffc070',1.8]],'h-enseignes':[[.5,13.5,'#ff5a4a',2.6],[.5,10.4,'#ffc070',2.4],[.5,4.4,'#a060ff',2.4]],
      'h-tarot':[[.55,4.2,'#ff4ab0',2.2],[.66,1.9,'#b050ff',1.5]],'h-verre':[[.66,9.9,'#ff4040',2.6],[.18,8,'#ffb860',2.6],[.18,17,'#ffb860',2.6],[.65,20.6,'#ffb050',2.4]],'h-cafe':[[.5,8.6,'#b050ff',3.6],[.5,4.6,'#ffb050',3.2]],
      'h-brique':[[.88,10.4,'#ff3070',3.4],[.4,13,'#b050ff',1.8],[.5,2,'#ff8a50',2]],'h-club':[[.64,7.9,'#ff3a9c',3.8,1],[.15,7.6,'#a040ff',3.2,1],[.6,1.8,'#ff3030',2]],'h-biais':[[.1,10.9,'#3ac0e0',2.2],[.5,3.9,'#ff4ab0',3],[.7,1.8,'#8a60ff',2.2]],
      'd-bowling':[[.5,10,'#ff3a30',3]],'d-gosiwon':[[.84,13.6,'#30d070',2.6]],'d-hotel':[[.12,19.2,'#ff3030',3]],'d-art':[[.5,7,'#ffb050',4.6]],'d-cinema':[[.52,8.7,'#ffb040',3.4]]
    };

    // --- La ruelle du haut ------------------------------------------------------------------------------------
    // Des passants à leur vraie vitesse. On les voit au-dessus de la dernière marche et des murs des cours, sans leurs semelles : l'œil est plus bas qu'eux.
    const sec=l=>l.wet<.25,vivant=l=>!(l.night>.5&&l.sunPath<.2),soir=l=>l.night+l.gold>.45&&vivant(l);
    const marche=(n,qui,dir,file,v,de,taille,quand)=>({id:'ind-h'+n,n,qui,dir,z:RUE.gens[file],v,de,taille,quand,haut:H,pause:4,long:84});
    const GENS=[marche(1,'coat',1,0,1.18,.08,1.7,()=>true),marche(2,'denim',-1,1,1.2,.3,1.75,()=>true),marche(3,'lilac',1,0,1.12,.46,1.66,vivant),marche(4,'tan',-1,1,1.22,.62,1.76,vivant),
      marche(5,'sage',1,0,1.1,.78,1.67,soir),marche(6,'olive',-1,1,1.16,.94,1.73,l=>soir(l)||sec(l)),marche(7,'rose',-1,1,1.12,.12,1.65,soir),marche(8,'coal',1,0,1.2,.27,1.77,soir)];
    // À cette distance, un passant garde son dessin un vingt-cinquième de seconde, mais il avance à chaque image. On n'entend pas ses pas et il ne parle pas à Hana.
    const carnet=new Map();
    function promeneur(v,o){
      const tour=o.long+o.pause,d=((HongdaeWeather.walkTime(v.t)*o.v+o.de*o.long)%tour+tour)%tour,X=o.dir>0?d-o.long/2:o.long/2-d,e=k(o.z),x=vu(X,o.z,v.eye),y=pied(H,o.z),T=METRE*o.taille*e;
      if(d>o.long||loin(v,x-90*e,x+90*e)||!KoreaStreetLife.present(o.id,o.quand(v.l))||cache(v,x-60*e,x+60*e,y-T-12*e,o.z))return;
      repose(v,o.id,x,y,T,g=>KoreaStreetLife.marcheur(g,o.id,o.qui,x,y,T,o.dir,{rain:v.l.umbrellaWet>.02?{id:o.n,amount:1}:null,alpha:max(.13*v.l.night,.1),color:'#383c69'},{sol:X*METRE*e,carnet,muet:true}),{decale:o.n*.37});
    }
    // Les lampes et les poteaux restent contre les immeubles, jamais devant la maison qui fait face à l'escalier.
    const LAMPES=[-68,-55,-43.5,-31,-19.7,-8.6,6.8,19.4,32.9,45,58,71],POTEAUX=[-62,-35.6,-11.8,11,39.9,64];
    // autres : [z, peint], ce que la rue ajoute, comme ceux qui viennent de monter l'escalier.
    function ruelle(v,autres=[]){
      const file=[...autres];
      for(const X of LAMPES){const z=RUE.lampes,a=vu(X-1.6,z,v.eye),b=vu(X+1.6,z,v.eye);if(!loin(v,a,b)&&!cache(v,a,b,pied(H+4.6,z),z))file.push([z,()=>lampadaire(v,X,z,H,false,false)]);}
      const m=mesures.poteau,zp=RUE.facades-.45;
      file.push([zp,()=>{
        if(m)for(const X of POTEAUX)pose(v,'mobilier','poteau',X-m[0]/2,H,zp,m[0]);
        const fils=[-90,...POTEAUX,92];for(let i=1;i<fils.length;i++){const a=fils[i-1],b=fils[i];if(loin(v,vu(a,zp,v.eye),vu(b,zp,v.eye)))continue;for(let j=0;j<3;j++){const l=[];for(let n=0;n<=14;n++){const u=n/14;l.push([a+(b-a)*u,H+6.3-j*.22-(.5+.12*j)*4*u*(1-u)+(calme.matches?0:.015*v.l.wind*sin(v.t*1.2+u*5+j)),zp]);}barre(v,l,ton(v,[40,38,50]),.03);}}
      }]);
      for(const o of GENS)file.push([o.z,()=>promeneur(v,o)]);
      for(const [,peint] of file.sort((a,b)=>b[0]-a[0]))peint();
    }
    // Le mur de pierre qui porte la ruelle et son garde-corps, là où une cour les laisse voir. trous : [X0, X1] sur la rue, de gauche à droite.
    const PIERRE=6.5;
    function bord(v,trous){
      const z=RUE.bord,e=k(z)*METRE,X=x=>(x-v.eye)/e+(v.eye-MILIEU)/METRE;
      for(const [x0,x1] of trous){
        const g=max(v.gauche,min(vu(x0,ZF,v.eye),vu(x0,ZF+6.5,v.eye))-3),d=min(v.droite,max(vu(x1,ZF,v.eye),vu(x1,ZF+6.5,v.eye))+3);if(d<=g)continue;const a=X(g),b=X(d);
        face(v,a,0,b-a,H,z+.05,ton(v,[70,62,70]));
        for(let i=floor(a/PIERRE);i*PIERRE<b;i++){const p=max(a,i*PIERRE),q=min(b,(i+1)*PIERRE),part=[(p-i*PIERRE)/PIERRE,(q-i*PIERRE)/PIERRE];
          for(const [j,h] of [1.99,2.61].entries())pose(v,'ruelle','peint',p,h,z,q-p+.01,{t:.64,part,rang:[.905,.985],miroir:false});
          pose(v,'ruelle','peint',p,H-.03,z-.04,q-p+.01,{t:.17,part:[.02+part[0]*.96,.02+part[1]*.96],rang:[0,.026]});}
        const m=mesures['toit-grille'];if(m){const L=m[0],A=floor(a/L)*L;v.c.save();v.c.beginPath();v.c.rect(g,-900,d-g,2600);v.c.clip();bande(v,'toits','toit-grille',A,b+L,H+.1,z-.02,L,m[1]);v.c.restore();}
      }
    }
    // Toutes les rangées, de la plus lointaine à la plus proche, puis la vie de la ruelle.
    const peint=(v,autres)=>{ecrans(v);for(const r of RANGS)rangee(v,r);ruelle(v,autres);};
    return {RUE,RANGS,RUELLE,DERRIERE,HALOS,GENS,LAMPES,POTEAUX,ecrans,cache,peint,bord};
  };
})();
