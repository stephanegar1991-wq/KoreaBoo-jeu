// Hongdae derrière la Rue industrielle, en volume. Chaque immeuble est une boîte : sa façade, ses deux côtés, et sur le toit des objets posés plus ou moins loin du bord.
// En haut de l'escalier passe une autre ruelle, à la hauteur exacte de la dernière marche : la première rangée d'immeubles y pose son rez-de-chaussée.
// On la devine aussi au-dessus des murs des cours : un mur de pierre, un garde-corps, des lampes, des gens qui passent.
// La grande rue de Hongdae s'en sert aussi, avec son propre plan (« plan », dans grande-rue.js) : ses immeubles, ses pièces, ses passants.
// Tout est en mètres, avec la règle de metres.js. Les dessins de Codex sont dans 06_Contributions/Decors/Rue-industrielle/Pieces (ville-…).
(() => {
  'use strict';
  const {min,max,abs,floor,sin}=Math;
  // maisons : [X0, X1, hauteur] de chaque maison de la rue. Ce qu'elles cachent n'est pas dessiné.
  // outils : metres.js. relief : relief.js. ZF : les façades de la rue. H : la hauteur de la ruelle du haut. axe : le milieu de l'escalier, en X.
  window.KoreaVille=(outils,relief,{boites,mesures,ZF,H,axe,maisons=[],plan={}})=>{
    const {METRE,MILIEU,k,pied,vu,loin,pose,pan,bande,face,barre,eclaire,lampadaire,brume,ton,calme,perime,casier,dansSaCase,refait,etat,helices}=outils;
    // bord : le mur qui retient la ruelle. gens : deux files de passants. facades : le pied des immeubles.
    const RUE=plan.rue||{h:H,bord:ZF+9.3,gens:[ZF+11.2,ZF+12.5],lampes:ZF+13.5,facades:ZF+14.6};

    // --- Le plan ------------------------------------------------------------------------------------------
    // cotes : le dessin du mur de gauche, puis de droite. Avec « tranche » dans le plan, un mur de côté prend plutôt la matière du bord de sa façade (trancheD : une autre part du dessin pour celui de droite, quand une enseigne touche ce bord). toit : [objet, x depuis la gauche, retrait depuis le bord]. grille : un garde-corps au bord du toit.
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
    const RANGS=plan.rangs?.({aligne,mesures})||[
      {atlas:'ville-loin',z:96,bas:14,voile:.2,liste:aligne(['loin-1','loin-3','loin-2','loin-4'],[5,-4,4,6],-22,170)},
      {atlas:'tours',z:58,bas:9,voile:.24,liste:aligne(['t2','t5','t4','t7','t1','t6','t3','t8','t9'],[2.4,.6,5,1.2,.5,3.4,.8,6,1.4],-6,105)},
      {atlas:'ville-2',z:ZF+31,p:5.4,voile:.2,plan:DERRIERE,liste:aligne(['d-barre','d-mince','d-bowling','d-gosiwon','d-hotel','d-art','d-retrait','d-cinema'],[.9,1.6,.5,.8,2.2,.6,1.1,.7],axe-3.5,90)},
      {atlas:'ville-1',z:RUE.facades,p:5.4,bas:H,voile:.12,plan:RUELLE,liste:aligne(SUITE,VIDES,axe-(mesures['h-maison']?.[0]||7.2)/2,76)}
    ];
    for(const r of RANGS)for(const o of r.liste){const t=mesures[o.id]?.[1]||12;Object.assign(o,r.plan?.[o.id]);o.t=t;o.h=o.haut||r.bas+t;o.bas=o.h-t;}

    // --- Ce que l'on ne peut pas voir ------------------------------------------------------------------------
    // Un objet est caché quand les façades devant lui couvrent toute sa largeur et montent plus haut que lui.
    function ecrans(v){
      // v.libre : personne devant, comme par une fenêtre de la résidence Sodam, qui donne déjà sur le parc.
      const l=v.libre?[]:maisons.map(([a,b,h])=>[vu(a+.01,ZF,v.eye),vu(b-.01,ZF,v.eye),pied(h-.35,ZF),ZF]);
      for(const r of RANGS)if(r.plan)for(const o of r.liste)l.push([vu(o.X+.02,r.z,v.eye),vu(o.X+o.l-.02,r.z,v.eye),pied(o.bas+(o.gradin?.[1]||o.gouttiere||o.t)-.5,r.z),r.z]);
      // Un calque garde son dessin pendant que Hana avance : ce que les façades plus proches vont découvrir d'ici là doit être peint.
      if(v.calque!==undefined)for(const e of l){const r=max(0,k(e[3])-v.calque)*window.KoreaCalques.GLISSE;e[0]+=r;e[1]-=r;}
      v.ecrans=l.filter(e=>e[1]>e[0]&&!loin(v,e[0],e[1])).sort((a,b)=>a[0]-b[0]);
    }
    // Une fente de plus de deux points et demi se voit : ce qu'il y a derrière doit être peint, sinon on y verrait le ciel.
    function cache(v,a,b,y,z){
      let x=max(v.gauche,min(a,b));const fin=min(v.droite,max(a,b));for(const e of v.ecrans){if(x>=fin)return true;if(e[3]<z-.5&&y>=e[2]&&e[0]<=x+2.5&&e[1]>x)x=e[1];}return x>=fin;
    }

    // --- Les immeubles -------------------------------------------------------------------------------------
    const COTE=22.7,COTES=plan.cotes||'cotes'; // la hauteur d'un dessin de mur de côté, en mètres, et sa planche
    function flancs(v,r,i){
      const o=r.liste[i];
      if(o.gradin){const [l,h]=o.gradin,X=o.X+l,bas=o.bas+h,t=o.h-bas;pan(v,COTES,o.cotes[1],[X,X],bas,r.z,r.z+r.p,t,{part:[0,1],rang:[0,min(1,t/COTE)],ombre:.3,fin:4});}
      for(const [s,voisin] of [[-1,r.liste[i-1]],[1,r.liste[i+1]]]){
        // On ne voit d'un côté que ce qui dépasse du voisin ; tout le bas est derrière lui.
        const u=o.retrait||.03,X=s<0?o.X+u:o.X+o.l-u,haut=o.gouttiere?o.bas+o.gouttiere:s>0&&o.gradin?o.bas+o.gradin[1]:o.h,de=voisin?max(o.bas,min(haut,(voisin.gouttiere?voisin.bas+voisin.gouttiere:voisin.h)-2.2)):o.bas,t=haut-de,z=r.z+(s>0&&o.rond||0);
        if(t>.1&&!cache(v,vu(X,z,v.eye),vu(X,r.z+r.p,v.eye),min(pied(haut,z),pied(haut,r.z+r.p)),z))if(plan.tranche){
          // Un mur aveugle, de la même matière que la façade : le bord du dessin, étiré sur toute la profondeur.
          const [a,b]=s>0&&o.trancheD||o.tranche||[.004,.03],bas=1-(de-o.bas)/o.t;pan(v,o.atlas||r.atlas,o.id,[X,X],de,z,r.z+r.p,t,{face:s,part:s<0?[b,a]:[1-b,1-a],rang:[max(0,bas-t/o.t),bas],ombre:s<0?.2:.34,fin:4});
        }else pan(v,COTES,o.cotes[s<0?0:1],[X,X],de,z,r.z+r.p,t,{face:s,part:s<0?[1,0]:[0,1],rang:[0,min(1,t/COTE)],ombre:r.z<30?.16:.3,fin:r.z<30?2.6:4});
      }
      // Les deux pentes d'un toit à pignon continuent derrière la façade.
      if(o.faitage)for(const s of [-1,1]){
        const X=s<0?o.X+.05:o.X+o.l-.05,m=o.X+o.l/2,h=o.bas+o.gouttiere,f=o.bas+o.faitage,z=r.z,F=z+r.p,{c}=v;if(!relief.voit(v,[X,z],h,s*(f-h),abs(m-X),0))continue;
        const P=(u,z)=>[vu(m+(X-m)*u,z,v.eye),pied(f+(h-f)*u,z)],g=c.createLinearGradient(...P(0,z),...P(1,z));g.addColorStop(0,ton(v,[104,74,74]));g.addColorStop(1,ton(v,[66,48,56]));
        relief.quad(v,[[X,h,z],[m,f,z],[m,f,F],[X,h,F]],g,.7);
        c.save();c.lineWidth=1.1;for(const [d,encre] of [[0,ton(v,[42,30,40])],[.05,ton(v,[136,98,94])]]){c.strokeStyle=encre;c.beginPath();for(let q=.5;q<r.p-.1;q+=.5){c.moveTo(...P(0,z+q+d));c.lineTo(...P(1,z+q+d));}c.stroke();}
        // Deux rangées de tôles se recouvrent, puis la rive basse, plus épaisse.
        c.strokeStyle=ton(v,[48,34,42]);c.beginPath();c.moveTo(...P(.52,z));c.lineTo(...P(.52,F));c.stroke();c.lineWidth=2.2;c.beginPath();c.moveTo(...P(1,z));c.lineTo(...P(1,F));c.stroke();c.restore();
      }
    }
    function dessus(v,r,o){
      for(const [id,x,dz] of [...o.toit||[]].sort((a,b)=>b[2]-a[2])){const m=mesures[id],z=r.z+dz;if(m&&!cache(v,vu(o.X+x,z,v.eye),vu(o.X+x+m[0],z,v.eye),pied(o.h+m[1],z),z)){pose(v,'toits',id,o.X+x,o.h,z,m[0]);helices?.sur(v,'toits',id,o.X+x,o.h,z,m[0]);}}
      if(!o.grille||cache(v,vu(o.X,r.z,v.eye),vu(o.X+o.l,r.z,v.eye),pied(o.h+1.05,r.z),r.z-.6))return;
      // Le garde-corps du toit : le long des côtés, puis devant.
      const fer=ton(v,[58,74,70]),{c}=v;for(const X of [o.X+.12,o.X+o.l-.12-(o.rond||0)*.3]){
        for(const h of [.52,1.02])barre(v,[[X,o.h+h,r.z+.15],[X,o.h+h,r.z+r.p-.1]],fer,.04);
        // Ses poteaux, tous les mètres et quelques.
        const n=Math.ceil(r.p/1.2);c.save();c.strokeStyle=fer;c.lineWidth=max(.8,.035*k(r.z)*METRE);c.beginPath();for(let i=1;i<=n;i++){const z=r.z+.15+(r.p-.25)*i/n,x=vu(X,z,v.eye);c.moveTo(x,pied(o.h-.02,z));c.lineTo(x,pied(o.h+1.02,z));}c.stroke();c.restore();
      }
      if(mesures['toit-grille'])bande(v,'toits','toit-grille',o.X+.12,o.X+o.l-.12-(o.rond||0)*.3,o.h-.05,r.z+.15,mesures['toit-grille'][0],mesures['toit-grille'][1]);
    }
    // --- Les pièces derrière les vitrines -------------------------------------------------------------------
    // L'œil est dans la rue, à 2,04 m : à l'étage, on voit surtout le plafond et le haut du mur du fond, jamais le sol ni le dessus d'une table.
    // En mètres, depuis le bas gauche de l'immeuble. vue : ce que laissent voir les vitres, [x, h, largeur, hauteur]. de, a, bas, haut : la pièce. p : sa profondeur, depuis la façade.
    // salle : le dessin du mur du fond ; sinon mur, une couleur. cote, plafond : les couleurs. spots : [x, z]. tubes : [x, z, longueur, couleur]. quoi : [meuble ou lampe, x, z].
    // Une lampe (l-…) pend du plafond ; un meuble est posé sur le sol. sol : la couleur du plancher, pour une pièce plus basse que les yeux. Un meuble peut aussi venir de la planche « meubles » de la rue.
    const AMBRE={cote:[168,112,64],plafond:[126,82,50]},rang=(id,xs,z)=>xs.map(x=>[id,x,z]);
    const CHAMBRES=plan.chambres||{
      'h-maison':[{salle:'bar-v',vue:[.75,.8,6,1.4],de:.6,a:6.75,bas:0,haut:2.45,p:3.6,...AMBRE,quoi:[...rang('l-cafe',[1.4,2.9,5.2,6.3],1.3),['v-cafe',1.7,1.4],['v-cafe',5.6,1.6]]}],
      'h-cafe':[{salle:'comptoir',vue:[.7,0,8.3,3.05],de:.4,a:9.25,bas:0,haut:3.2,p:4.4,...AMBRE,quoi:[...rang('l-cafe',[1.6,3,6.7,8.2],1.6),['v-cafe',2.2,1.1],['v-cafe',7.5,1.1]]},
        {salle:'cafe',vue:[.7,3.9,8.3,2.6],de:.4,a:9.25,bas:3.75,haut:6.6,p:4.6,...AMBRE,quoi:[...rang('l-cafe',[1.5,3.3,5.1,6.9,8.4],1.5),['v-cafe',2.4,1],['v-cafe',4.6,1],['v-cafe',7.4,1]]},
        {salle:'danse',vue:[.7,7.2,8.3,2.75],de:.4,a:9.25,bas:6.95,haut:10.1,p:4.8,cote:[132,44,158],plafond:[74,26,104],spots:[1.4,3.2,5,6.8,8.4].flatMap(x=>[[x,1.4],[x,3.2]])}],
      'h-tarot':[{salle:'saju',part:.2,vue:[1.7,.7,2.4,2.4],de:1.2,a:4.25,bas:0,haut:3.1,p:2.6,cote:[96,44,132],plafond:[52,26,76],quoi:[['l-papier',3.6,1.4],['v-boule',2.9,.8]]}],
      'h-enseignes':[{salle:'grillade-v',vue:[.45,0,7.52,3.05],de:.35,a:7.95,bas:0,haut:3.2,p:4.2,cote:[112,66,44],plafond:[64,42,38],quoi:[...rang('l-hotte',[1.9,6.5],1.1),...rang('l-hotte',[3.3,5.2],2.8),...rang('v-grill',[1.9,6.5],1.1)]},
        {salle:'saju',vue:[1.2,4.8,6.2,1.75],de:.9,a:7.7,bas:4.5,haut:6.8,p:4,cote:[96,44,112],plafond:[54,28,66],quoi:[...rang('l-papier',[2.3,5.6],1.2),['v-boule',4,.7]]},
        {salle:'billard',vue:[1.2,7.75,6.2,1.9],de:.9,a:7.7,bas:7.45,haut:9.85,p:4.6,cote:[52,66,54],plafond:[40,44,46],quoi:[...rang('l-billard',[1.9,2.9,5.2,6.2],1.7),['v-billard',2.4,1.7],['v-billard',5.7,1.7]]},
        {salle:'bd',vue:[1.2,10.9,6.2,2],de:.9,a:7.7,bas:10.6,haut:13.05,p:4.2,...AMBRE,quoi:[...rang('l-cafe',[2.2,4.2,6.2],1.6),['v-banquette',4.4,2.4]]}],
      'h-biais':[{salle:'arcade',vue:[.25,0,6.1,3.4],de:.2,a:6.4,bas:0,haut:3.5,p:4.2,cote:[44,38,96],plafond:[26,24,58],tubes:[[.8,.9,1.4,'#5a8dff'],[2.5,1.9,1.6,'#ff5fb8'],[4.5,.9,1.4,'#5a8dff'],[1.2,3,1.4,'#ff5fb8'],[4.2,3,1.5,'#7a6cff']],quoi:[['v-pinces',5.5,1.1]]},
        {salle:'photo',part:.1,vue:[.3,6.55,1.28,1.6],de:.15,a:1.6,bas:6.55,haut:8.7,p:3,...AMBRE,quoi:[['l-cafe',1,1.1]]},{salle:'photo',part:.3,vue:[1.6,9.05,1.8,1.95],de:.4,a:3.4,bas:8.7,haut:11.15,p:3.2,...AMBRE,quoi:[['l-papier',2.7,1.2]]},{salle:'photo',part:.32,vue:[1.6,11.7,2.4,1.8],de:.5,a:4.3,bas:11.2,haut:13.7,p:3.4,...AMBRE,quoi:[['l-papier',2.4,1.3]]},
        ...[[4.45,6.6,.3],[6.62,8.75,1.7],[8.77,10.85,3.1],[10.87,13.9,4.5]].map(([bas,haut,de],i)=>({salle:i===3?null:'cafe',part:i*.14,mur:[36,46,92],vue:[de,bas,6.42-de,haut-bas],de:[.2,1.6,3.1,4.3][i],a:6.44,bas:bas-.1,haut:haut-.05,p:4,cote:[58,52,84],plafond:[42,40,66],bleu:i===3?0:.34,
          quoi:i===3?[]:[...rang('l-cafe',[1.5,3.1,4.6,5.8].filter(x=>x>de+.4),1.5),...rang('v-cafe',[2.6,5].filter(x=>x>de+1),1.1)]}))],
      'h-club':[{mur:[122,22,30],vue:[2.65,0,3.2,3.3],de:2.7,a:5.82,bas:0,haut:3.25,p:1.34,cote:[96,16,24],plafond:[60,14,20],carreaux:.62,spots:[[4.26,.6]],rouge:true}],
      'h-brique':[{salle:'ongles',part:.52,cadre:.46,vue:[1.35,.8,2.45,1.55],de:.9,a:4.3,bas:0,haut:2.55,p:2.3,cote:[84,40,36],plafond:[70,30,28],quoi:[['l-papier',1.95,.6],['l-papier',3.2,.6],['v-marmite',2.55,.45]]},
        {salle:'ongles',part:.02,cadre:.46,vue:[.4,4.55,4.3,1.9],de:.3,a:4.9,bas:4.25,haut:6.6,p:3.4,cote:[196,112,124],plafond:[150,88,100],quoi:rang('l-papier',[1.3,4.45],1.3)},
        {salle:'musique',vue:[.4,7.15,3.3,1.85],de:.3,a:4.6,bas:6.85,haut:9.2,p:3.2,cote:[92,58,46],plafond:[58,40,38],quoi:[['l-cafe',2.4,1.1]]},
        {salle:'salon',vue:[.4,9.55,3.3,1.9],de:.3,a:4.6,bas:9.25,haut:11.65,p:3.2,...AMBRE,quoi:[['l-papier',1.7,1.2]]}],
      'h-rond':[{salle:'pharmacie',vue:[.35,0,6.4,2.65],de:.25,a:6.8,bas:0,haut:2.85,p:3.6,cote:[176,182,170],plafond:[186,190,180],spots:[1.2,2.8,4.4,6].flatMap(x=>[[x,1],[x,2.4]])},
        {salle:'pc-bang',vue:[.25,7.15,6.3,2.25],de:.2,a:6.75,bas:6.9,haut:9.55,p:4.6,cote:[52,46,104],plafond:[34,32,72],tubes:[.8,2.6,4.4].flatMap(x=>[[x,1.2,1.3,'#79a6ff'],[x+.4,2.9,1.3,'#9a7bff']]),quoi:[['v-postes',1.83,1.3],['v-postes',5.13,1.3],['v-postes',3.6,2.8]]}],
      'h-verre':[{salle:'hall-v',vue:[2.1,0,4.22,3],de:1.9,a:6.36,bas:0,haut:3.2,p:4.6,cote:[150,140,132],plafond:[132,112,92],spots:[2.7,3.8,4.9,6].flatMap(x=>[[x,1],[x,2.6]])},
        {salle:'salon',part:.02,vue:[4.25,4.35,1.85,1.8],de:3.6,a:6.4,bas:3.95,haut:6.4,p:3.4,...AMBRE,quoi:[['l-papier',5.3,1.1]]},{salle:'salon',part:.35,vue:[3.05,7.2,1.5,1.65],de:2.2,a:5,bas:6.85,haut:9.15,p:3.4,...AMBRE,quoi:[['l-cafe',4,1.2]]},{salle:'salon',part:0,vue:[2.45,10.4,1.95,1.9],de:2.1,a:4.9,bas:10,haut:12.55,p:3.4,...AMBRE,quoi:[['l-cafe',3.75,1]]}]
    };
    const rgb=(c,f=1)=>'rgb('+c.map(v=>Math.round(min(255,v*f))).join()+')';
    const hexa=(c,f)=>'#'+c.map(v=>Math.round(min(255,v*f)).toString(16).padStart(2,'0')).join('');
    // La pièce garde son dessin tant que son mur du fond n'a pas glissé de sept dixièmes de point. Entre-temps, elle suit le milieu de sa profondeur : personne ne voit la différence, et le jeu reste fluide.
    function chambre(v,r,o,q){
      const [wx,wh,wl,wt]=q.vue,z=r.z,F=z+q.p,x0=vu(o.X+wx,z,v.eye),x1=vu(o.X+wx+wl,z,v.eye),y0=pied(o.bas+wh+wt,z),y1=pied(o.bas+wh,z);
      if(loin(v,x0,x1)||cache(v,x0,x1,y0,z))return;
      const {c}=v,S=c.getTransform().a*1.2,pas=.7/(k(z)-k(F)),w=Math.ceil((x1-x0+2)*S),h=Math.ceil((y1-y0+2)*S),cle=[v.h.ombre,v.h.or,v.h.gris,v.neon,q.noir?q.noir(v):0].map(a=>Math.round(a*28)).join()+' '+etat(),garde=(o.pieces??=new Map()),t=garde.get(q)||{cle:''};garde.set(q,t);const tourne=refait(t,t.cle!==cle,'dessin',2),neuf=casier(t,w,h);
      if(tourne||neuf||perime(v,t,'piece',pas)){t.cle=cle;t.bord=x0;t.eye=v.eye;dansSaCase(t,[S,0,0,S,(1-x0)*S,(1-y0)*S],c.imageSmoothingQuality,g=>interieur({...v,c:g,gauche:-1e9,droite:1e9},r,o,q));}
      const m=(z+F)/2;c.drawImage(t.c.canvas,t.x,t.y,w,h,t.bord-1+vu(o.X,m,v.eye)-vu(o.X,m,t.eye),y0-1,w/S,h/S);
    }
    function interieur(v,r,o,q){
      const {c}=v,[wx,wh,wl,wt]=q.vue,z=r.z,F=z+q.p,A=o.X+q.de,B=o.X+q.a,b=o.bas+q.bas,t=o.bas+q.haut,l=B-A,x0=vu(o.X+wx,z,v.eye),x1=vu(o.X+wx+wl,z,v.eye),y0=pied(o.bas+wh+wt,z),y1=pied(o.bas+wh,z);
      c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();
      const salles=q.atlas||'salles-ville',box=q.salle&&boites[salles]?.[q.salle];
      if(box){const u=min(1,l*box[3]/((t-b)*box[2]))*1,d=q.cadre?q.part:q.part??(1-u)/2,w=q.cadre||u;pose(v,salles,q.salle,A,b,F,l,{t:t-b,part:[d,min(1,d+w)]});}
      else{
        face(v,A,b,l,t-b,F,rgb(q.mur||q.cote));
        if(q.carreaux){c.strokeStyle='rgba(30,6,12,.5)';c.lineWidth=1;c.beginPath();for(let X=A+q.carreaux;X<B;X+=q.carreaux){c.moveTo(vu(X,F,v.eye),pied(b,F));c.lineTo(vu(X,F,v.eye),pied(t,F));}for(let h=b+q.carreaux;h<t;h+=q.carreaux){c.moveTo(vu(A,F,v.eye),pied(h,F));c.lineTo(vu(B,F,v.eye),pied(h,F));}c.stroke();}
      }
      // Le plancher : on ne le voit que dans une pièce plus basse que les yeux.
      if(q.sol&&b<2){const p0=pied(b,z),p1=pied(b,F),s=c.createLinearGradient(0,p1,0,p0);s.addColorStop(0,rgb(q.sol,.7));s.addColorStop(1,rgb(q.sol,1.05));relief.quad(v,[[A,b,z],[B,b,z],[B,b,F],[A,b,F]],s,0);
        c.strokeStyle='rgba(30,18,24,.26)';c.lineWidth=1;c.beginPath();for(let X=A+.3;X<B-.1;X+=.3){c.moveTo(vu(X,z,v.eye),p0);c.lineTo(vu(X,F,v.eye),p1);}c.stroke();}
      // Le plafond, et ses joints qui fuient vers le même horizon que toute la rue.
      const yf=pied(t,F),yz=pied(t,z),g=c.createLinearGradient(0,yz,0,yf);g.addColorStop(0,rgb(q.plafond,.62));g.addColorStop(1,rgb(q.plafond,1.08));
      relief.quad(v,[[A,t,z],[B,t,z],[B,t,F],[A,t,F]],g,0);
      c.strokeStyle='rgba(20,12,24,.28)';c.lineWidth=1;c.beginPath();for(let X=A+1.2;X<B-.3;X+=1.2){c.moveTo(vu(X,z,v.eye),yz);c.lineTo(vu(X,F,v.eye),yf);}for(let d=1.2;d<q.p-.2;d+=1.2){const y=pied(t,z+d);c.moveTo(vu(A,z+d,v.eye),y);c.lineTo(vu(B,z+d,v.eye),y);}c.stroke();
      for(const [x,d] of q.spots||[]){const X=vu(o.X+x,z+d,v.eye),e=k(z+d)*METRE,h=max(1.1,(pied(t,z+d+.15)-pied(t,z+d-.15))/2),y=pied(t,z+d);c.fillStyle=q.rouge?'#ffb0a0':'#fff3dc';c.beginPath();c.ellipse(X,y,.15*e,h,0,0,7);c.fill();eclaire(v,o.X+x,t-.1,z+d,.8,q.rouge?'#ff3428':hexa(q.cote,1.5),.4);}
      for(const [x,d,L,encre] of q.tubes||[]){relief.quad(v,[[o.X+x,t-.03,z+d],[o.X+x+L,t-.03,z+d],[o.X+x+L,t-.03,z+d+.16],[o.X+x,t-.03,z+d+.16]],'#eef2ff',0);eclaire(v,o.X+x+L/2,t-.1,z+d,1.1,encre,.5);}
      // Le mur de côté que l'on découvre en marchant.
      for(const X of [A,B]){const m=vu(X,z,v.eye),n=vu(X,F,v.eye);if((X===A)!==(m<n)||abs(m-n)<.5)continue;
        const s=c.createLinearGradient(m,0,n,0);s.addColorStop(0,rgb(q.cote,.5));s.addColorStop(1,rgb(q.cote,.92));relief.quad(v,[[X,b,z],[X,t,z],[X,t,F],[X,b,F]],s,0);
        relief.quad(v,[[X,t-.12,z],[X,t,z],[X,t,F],[X,t-.12,F]],rgb(q.cote,.42),0);}
      face(v,A,t-.1,l,.1,F-.01,rgb(q.cote,.45));
      // noir : le soir, une chambre où personne n'a allumé.
      const eteint=q.noir?q.noir(v):0;
      if(q.bleu){c.globalAlpha=q.bleu;c.fillStyle='#1c2456';c.fillRect(x0,y0,x1-x0,y1-y0);c.globalAlpha=1;}
      for(const [id,x,d] of [...q.quoi||[]].sort((m,n)=>n[2]-m[2])){const m=mesures[id];if(m)pose(v,boites['meubles-ville']?.[id]?'meubles-ville':'meubles',id,o.X+x-m[0]/2,id.startsWith('l-')?t-m[1]:b,z+d,m[0]);}
      if(eteint>.01){c.globalAlpha=eteint;c.fillStyle='#141530';c.fillRect(x0,y0,x1-x0,y1-y0);c.globalAlpha=1;}
      c.restore();
    }
    const PAS=22,BORD=26;
    function facade(v,r,o){
      if(cache(v,vu(o.X,r.z,v.eye),vu(o.X+o.l,r.z,v.eye),pied(o.h,r.z),r.z))return;
      const atlas=o.atlas||r.atlas;if(!r.plan)return pose(v,atlas,o.id,o.X,o.bas,r.z,o.l,{t:o.t});
      const F=relief.cadre({A:[o.X,r.z],B:[o.X+o.l,r.z],x:[0,o.l],h:[0,o.t],bas:o.bas,dessin:[0,0,o.l,o.t]}),tout=w=>relief.mur(w,F,atlas,o.id,()=>pose(w,atlas,o.id,o.X,o.bas,r.z,o.l,{t:o.t}));
      // Son relief ne glisse que d'un dixième de point quand l'œil avance de PAS : la façade est donc repeinte à ce rythme, chacune à son tour, et reposée à sa place exacte entre-temps.
      const {c}=v,S=c.getTransform().a*1.2,e=k(r.z)*METRE,x=vu(o.X,r.z,v.eye),y=pied(o.h,r.z),w=Math.ceil((o.l*e+2*BORD)*S),h=Math.ceil((o.t*e+2*BORD)*S),cle=[v.h.ombre,v.h.or,v.h.gris].map(a=>Math.round(a*28)).join()+' '+etat(),q=o.toile??={cle:''},tourne=refait(q,q.cle!==cle,'dessin',2),neuf=casier(q,w,h);
      if(tourne||neuf||perime(v,q,'facade',PAS,6)){q.cle=cle;q.eye=v.eye;dansSaCase(q,[S,0,0,S,(BORD-x)*S,(BORD-y)*S],c.imageSmoothingQuality,g=>tout({...v,c:g,gauche:-1e9,droite:1e9,figee:true}));}
      c.drawImage(q.c.canvas,q.x,q.y,w,h,x-BORD,y-BORD,w/S,h/S);relief.tourne(v,F,atlas,o.id);
    }
    const ici=(v,r,o)=>!loin(v,min(vu(o.X-1,r.z,v.eye),vu(o.X-1,r.z+(r.p||0),v.eye)),max(vu(o.X+o.l+1,r.z,v.eye),vu(o.X+o.l+1,r.z+(r.p||0),v.eye)));
    function rangee(v,r){
      const la=r.liste.map((o,i)=>i).filter(i=>ici(v,r,r.liste[i]));if(!la.length)return;
      // Entre deux immeubles, une fente sombre : jamais de ciel au ras du sol.
      const a=r.liste[la[0]].X-2,b=r.liste[la.at(-1)];if(r.fente!==0)face(v,a,0,b.X+b.l+2-a,min(...la.map(i=>r.liste[i].bas))+(r.plan?3:.3),r.z+(r.p||0)+.3,ton(v,plan.fente||[54,50,64]));
      if(r.plan){for(const i of la)flancs(v,r,i);for(const i of la)dessus(v,r,r.liste[i]);}
      for(const i of la){if(r.plan)for(const q of CHAMBRES[r.liste[i].id]||[])chambre(v,r,r.liste[i],q);facade(v,r,r.liste[i]);}
      if(v.neon>.02)for(const i of la){const o=r.liste[i];for(const [u,h,encre,rayon,bat] of HALOS[o.id]||[])eclaire(v,o.X+o.l*u,o.bas+h,r.z-.3,rayon,encre,v.neon*(.32+.2*v.lueur)*(bat?.72+.28*sin(v.t*2.1):1));}
      brume(v,r.p?(r.z<30?420:330):300,760,r.voile);
    }
    // Les enseignes teintent l'air autour d'elles. Celle du club respire lentement, comme la musique ; rien ne clignote.
    // [part de la largeur, hauteur depuis le pied, couleur, rayon, 1 si elle respire], mesurés sur les dessins.
    const HALOS=plan.halos||{
      'h-maison':[[.5,4.2,'#ffb860',2.2]],'h-rond':[[.47,6.7,'#4a7aff',2.8],[.5,3,'#50e090',2.4],[.4,12.7,'#ff8a50',2.2]],'h-villa':[[.38,6,'#ffb860',1.4],[.75,3.3,'#ffc070',1.8]],'h-enseignes':[[.5,13.5,'#ff5a4a',2.6],[.5,10.4,'#ffc070',2.4],[.5,4.4,'#a060ff',2.4]],
      'h-tarot':[[.55,4.2,'#ff4ab0',2.2],[.66,1.9,'#b050ff',1.5]],'h-verre':[[.66,9.9,'#ff4040',2.6],[.18,8,'#ffb860',2.6],[.18,17,'#ffb860',2.6],[.65,20.6,'#ffb050',2.4]],'h-cafe':[[.5,8.6,'#b050ff',3.6],[.5,4.6,'#ffb050',3.2]],
      'h-brique':[[.88,10.4,'#ff3070',3.4],[.4,13,'#b050ff',1.8],[.5,2,'#ff8a50',2]],'h-club':[[.64,7.9,'#ff3a9c',3.8,1],[.15,7.6,'#a040ff',3.2,1],[.6,1.8,'#ff3030',2]],'h-biais':[[.1,10.9,'#3ac0e0',2.2],[.5,3.9,'#ff4ab0',3],[.7,1.8,'#8a60ff',2.2]],
      'd-bowling':[[.5,10,'#ff3a30',3]],'d-gosiwon':[[.84,13.6,'#30d070',2.6]],'d-hotel':[[.12,19.2,'#ff3030',3]],'d-art':[[.5,7,'#ffb050',4.6]],'d-cinema':[[.52,8.7,'#ffb040',3.4]]
    };

    // --- La ruelle du haut ------------------------------------------------------------------------------------
    // Des passants à leur vraie vitesse. On les voit au-dessus de la dernière marche et des murs des cours, sans leurs semelles : l'œil est plus bas qu'eux.
    const sec=l=>l.wet<.25,vivant=l=>!(l.night>.5&&l.sunPath<.2),soir=l=>l.night+l.gold>.45&&vivant(l);
    const marche=(n,qui,dir,file,v,de,taille,quand)=>({id:'ind-h'+n,n,qui,dir,z:RUE.gens[file],v,de,taille,quand,haut:H,pause:4,long:84});
    const GENS=plan.gens||[marche(1,'coat',1,0,1.18,.08,1.7,()=>true),marche(2,'denim',-1,1,1.2,.3,1.75,()=>true),marche(3,'lilac',1,0,1.12,.46,1.66,vivant),marche(4,'tan',-1,1,1.22,.62,1.76,vivant),
      marche(5,'sage',1,0,1.1,.78,1.67,soir),marche(6,'olive',-1,1,1.16,.94,1.73,l=>soir(l)||sec(l)),marche(7,'rose',-1,1,1.12,.12,1.65,soir),marche(8,'coal',1,0,1.2,.27,1.77,soir)];
    // Au loin, un passant marche toujours du même pas : ses POSES sont dessinées une fois, puis rejouées. C'est sa place dans la rue qui choisit la pose : ses pieds ne glissent pas.
    // On n'entend pas ses pas et il ne parle pas à Hana. TP : la taille de quelqu'un sur la planche. Sous la pluie, chacun a la sienne, avec son parapluie.
    const POSES=24,TP=104,LP=TP*1.4,HP=TP*1.66,SOLP=TP*1.52,carnets=new Map();
    let grand=0;
    function defile(v,o,X,x,y,T){
      grand||=max(...GENS.map(o=>METRE*o.taille*k(o.z)));
      const {c}=v,S=Math.ceil(c.getTransform().a*grand/TP*8)/8,w=Math.ceil(LP*S),h=Math.ceil(HP*S),pluie=v.l.umbrellaWet>.02,cle=o.qui+o.dir+(pluie?' '+o.n:''),jour=[v.h.ombre*28,v.l.damp*20,v.l.night*20].map(Math.round).join();
      let q=carnets.get(cle);carnets.delete(cle);if(!q||q.S!==S){q={S,c:q?.c||document.createElement('canvas').getContext('2d'),poses:[]};q.c.canvas.width=6*w;q.c.canvas.height=4*h;}carnets.set(cle,q);if(carnets.size>22)carnets.delete(carnets.keys().next().value);
      const pas=window.HanaMoon?.stride?.(0)??.92,u=X*o.dir/(o.taille*pas),n=floor((u-floor(u))*POSES)%POSES;let i=n;
      if(q.poses[n]!==jour){
        // Trois dessins par image au plus : en attendant son tour, il garde la pose d'avant.
        const tel=window.KoreaCalques?.actif,plein=tel?!window.KoreaCalques.accorde():(v.refaits||0)>=3;
        if(plein)for(let j=0;j<4&&!q.poses[i];j++)i=(n-j-1+POSES)%POSES;
        if(!plein||!q.poses[i]){
          const g=q.c,a=n%6*w,b=floor(n/6)*h;v.refaits=(v.refaits||0)+1;i=n;q.poses[n]=jour;
          g.setTransform(1,0,0,1,0,0);g.clearRect(a,b,w,h);g.imageSmoothingQuality=c.imageSmoothingQuality;g.setTransform(S,0,0,S,a+LP/2*S,b+(SOLP-700)*S);
          KoreaStreetLife.walk(g,o.qui,0,700,TP,o.dir,(n+.5)/POSES*TP*pas,{rain:pluie?{id:o.n,amount:1}:null,alpha:max(.13*v.l.night,.1),color:'#383c69'});
        }
      }
      const e=T/TP;c.drawImage(q.c.canvas,i%6*w,floor(i/6)*h,w,h,x-LP/2*e,y-SOLP*e,w/S*e,h/S*e);
    }
    function promeneur(v,o){
      const tour=o.long+o.pause,d=((HongdaeWeather.walkTime(v.t)*o.v+o.de*o.long)%tour+tour)%tour,X=(o.milieu||0)+(o.dir>0?d-o.long/2:o.long/2-d),e=k(o.z),x=vu(X,o.z,v.eye),y=pied(H,o.z),T=METRE*o.taille*e;
      if(d>o.long||loin(v,x-90*e,x+90*e)||!KoreaStreetLife.present(o.id,o.quand(v.l))||cache(v,x-60*e,x+60*e,y-T-12*e,o.z))return;
      defile(v,o,X,x,y,T);
    }
    // Les lampes et les poteaux restent contre les immeubles, jamais devant la maison qui fait face à l'escalier.
    const LAMPES=plan.lampes||[-68,-55,-43.5,-31,-19.7,-8.6,6.8,19.4,32.9,45,58,71],POTEAUX=plan.poteaux||[-62,-35.6,-11.8,11,39.9,64];
    // autres : [z, peint], ce que la rue ajoute, comme ceux qui viennent de monter l'escalier.
    // v.bande : [loin, près], en mètres, quand plusieurs calques se partagent ce qui pousse et passe devant les immeubles.
    function ruelle(v,autres=[]){
      const file=[...autres],[loinB,presB]=v.bande||[1e9,-1e9];
      for(const X of LAMPES){const z=RUE.lampes,a=vu(X-1.6,z,v.eye),b=vu(X+1.6,z,v.eye);if(!loin(v,a,b)&&!cache(v,a,b,pied(H+4.6,z),z))file.push([z,()=>lampadaire(v,X,z,H,false,H<.1)]);}
      const m=mesures.poteau,zp=RUE.facades-.45;
      file.push([zp,()=>{
        if(m)for(const X of POTEAUX)pose(v,'mobilier','poteau',X-m[0]/2,H,zp,m[0]);
        const fils=POTEAUX.length?[POTEAUX[0]-28,...POTEAUX,POTEAUX.at(-1)+28]:[];for(let i=1;i<fils.length;i++){const a=fils[i-1],b=fils[i];if(loin(v,vu(a,zp,v.eye),vu(b,zp,v.eye)))continue;for(let j=0;j<3;j++){const l=[];for(let n=0;n<=14;n++){const u=n/14;l.push([a+(b-a)*u,H+6.3-j*.22-(.5+.12*j)*4*u*(1-u)+(calme.matches?0:.015*v.l.wind*sin(v.t*1.2+u*5+j)),zp]);}barre(v,l,ton(v,[40,38,50]),.03);}}
      }]);
      for(const o of GENS)file.push([o.z,()=>promeneur(v,o)]);
      for(const [z,peint] of file.sort((a,b)=>b[0]-a[0]))if(z<=loinB&&z>presB)peint();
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
    // La grande rue ajoute ce qui est posé entre deux rangées : { z: peint }.
    // Sur téléphone, chaque rangée a son calque, et la ruelle partage celui de la plus proche. v.ciel0 : peint le ciel, sur le même calque que les immeubles les plus lointains.
    const liste=(v,autres)=>typeof autres==='function'?autres(v):autres;
    function peint(v,autres){
      if(!window.KoreaCalques?.actif){v.ciel0?.(v);ecrans(v);for(const r of RANGS){r.avant?.(v);rangee(v,r);}ruelle(v,liste(v,autres));return;}
      ecrans(v);const nom=(plan.nom||'ind')+'-ville',bandes=plan.bandes||[];
      for(const [i,r] of RANGS.entries()){
        const fin=i===RANGS.length-1,a=k(r.z+(r.p||0)),pres=bandes[0]??RUE.gens[0],b=fin?k(pres):k(r.z);if(!r.suit)r.avant?.(v);
        outils.calque(v,nom+i,{k:(a+b)/2,ecart:(b-a)/2+.01,repos:fin?.09:i?.25:.5,a:fin?plan.a??pied(H,pres-3)+30:H?undefined:pied(0,r.z)+30},w=>{
          if(!i)v.ciel0?.(w);ecrans(w);if(r.suit)r.avant?.(w);rangee(w,r);if(fin){if(bandes.length)w.bande=[1e9,pres];ruelle(w,liste(w,autres));}});
      }
      // plan.bandes : les distances où l'on coupe un parc profond, du plus loin au plus proche. Chaque bande a son calque, donc sa vitesse.
      for(let i=0;i<bandes.length-1;i++){
        const [loin,pres]=bandes.slice(i,i+2),a=k(loin),b=k(pres);
        outils.calque(v,nom+(RANGS.length+i),{k:(a+b)/2,ecart:(b-a)/2+.01,repos:.1,a:pied(0,pres)+12},w=>{w.bande=[loin,pres];ecrans(w);ruelle(w,liste(w,autres));});
      }
    }
    return {RUE,RANGS,CHAMBRES,chambre,RUELLE,DERRIERE,HALOS,GENS,LAMPES,POTEAUX,ecrans,cache,peint,bord};
  };
})();
