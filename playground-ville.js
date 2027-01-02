// Autour du Playground, en volume : les immeubles de Hongdae, la rue qui longe le parc et ceux qui y passent, les arbres, les massifs.
// Le parc se voit de deux endroits. Du pied de l'escalier, la place est trois mètres au-dessus de nous : ses arbres et ses voisins aussi (« basse »).
// Sur la place, on regarde un quart de tour plus à gauche (« haute »). La tour aux triangles est au coin : à sa droite, on retrouve l'immeuble de la galerie ;
// à sa gauche, ceux qui la suivent. C'est la même suite d'immeubles (SUITE) dans les deux vues.
// Tout est en mètres, avec la règle de metres.js. Les façades de Codex sont dans 06_Contributions/Decors/Hongdae-Playground/Pieces (parc-ville-…).
(() => {
  'use strict';
  const {min,max,abs,floor,round,sin}=Math;
  window.KoreaPlaygroundVille=(moteur,relief,{planches,mesures,reliefs,fige,volumes,HAUT})=>{
    const {METRE:M,k,pied,vu,loin,pose,bande,plat,face,ombre,ombrage,ton,vent,calme,hasard,seoul,brume}=moteur;

    // --- Les immeubles ------------------------------------------------------------------------------------------
    // toit : [objet, x depuis la gauche, retrait depuis le bord]. grille : un garde-corps au bord du toit. etages : ce que l'on voit derrière les vitres, du bas vers le haut.
    const IMMEUBLES={
      'v-galerie':{grille:true,etages:['galerie','peinture','plantes','galerie','gravure'],toit:[['toit-sortie',.8,2.6],['toit-turbine',5.6,1.4],['toit-turbine',6.5,1.6]]},
      'v-livres':{tranche:[.04,.075],etages:['livres','livres','salon','gravure'],toit:[['toit-cheminee',1,1.6],['toit-jarres',3.6,1.3]]},
      'v-studio':{trancheD:[.92,.98],etages:['hall','photo','musique','photo','dessin'],toit:[['toit-clims',1.2,1.5],['toit-antenne',3.8,2]]},
      'v-brunch':{grille:true,etages:['cafe','comptoir','plantes'],toit:[['toit-terrasse',.8,1.3],['toit-terrasse',3.7,2]]},
      'v-residence':{etages:['hall','chez','chez','chez','chez','chez'],toit:[['toit-bleu',.8,1.5],['toit-acier',3.7,1.9]]},
      'v-dessin':{grille:true,etages:['dessin','plantes','ceramique','peinture'],toit:[['toit-etendage',1.2,1.4],['toit-sortie',5,2.4]]},
      'v-dental':{etages:['cafe','musique','dessin','livres','clinique'],toit:[['toit-clims',.8,1.5],['toit-bleu',3.9,2.2]]},
      'v-cuisine':{etages:['grill','comptoir','salon','cafe'],toit:[['toit-cheminee',5.6,1.4],['toit-clims',1.6,1.3]]},
      'v-auberge':{trancheD:[.94,.98],grille:true,etages:['comptoir','chez','chez','chez','chez','chez'],toit:[['toit-etendage',3.6,1.5],['toit-bleu',1,2.2]]},
      'v-photo':{etages:['photo','photo','salon','musique'],toit:[['toit-turbine',1.4,1.3],['toit-acier',3.4,2]]},
      'v-ecole':{grille:true,etages:['galerie','ceramique','dessin','peinture','gravure'],toit:[['toit-sortie',2,2.8],['toit-chambre',8.6,2.6],['toit-turbine',6.4,1.6]]},
      'v-balcon':{tranche:[.004,.025],etages:['chez','chez','chez'],toit:[['toit-antenne',3.4,1.4]]},
      'v-danse':{etages:['hall','danse','musique','danse','danse'],toit:[['toit-clims',2.6,1.5]]},
      'v-guitare':{etages:['musique','musique','salon','photo'],toit:[['toit-acier',4.4,1.8],['toit-jarres',1,1.3]]},
      'v-escalier':{etages:['palier','chez','chez','chez','chez'],toit:[['toit-antenne',2.6,1.5]]}
    };
    const LOIN={'d-barre':{toit:[['toit-sortie',6,2],['toit-bleu',10.5,2.4]]},'d-mince':{toit:[['toit-clims',1.6,1.6]]},'d-bowling':{toit:[['toit-acier',6.4,1.8]]},'d-gosiwon':{toit:[['toit-bleu',1,1.4]]},'d-hotel':{toit:[['toit-turbine',3.6,1.6]]},'d-art':{toit:[['toit-turbine',2,1],['toit-turbine',3,1]]},'d-cinema':{toit:[['toit-acier',1.6,2]]}};
    // De la tour vers la droite. Le dernier est à sa gauche. Deux voisins n'ont jamais la même hauteur, et aucun ne se voit deux fois : il y en a quinze, plus que l'écran n'en montre.
    const SUITE=Object.keys(IMMEUBLES).filter(n=>mesures[n]),VIDES=SUITE.map((_,i)=>i===SUITE.length-1?16.6:[.7,.6,.9,.6,.8,.7,.6,.9,.7,.8,.7,.6,.8,.7][i]);

    // --- Les pièces derrière les vitres -----------------------------------------------------------------------------
    // Les fenêtres sont celles que Tests/relief-playground.cjs a ouvertes : une pièce ne peut pas manquer, ni dépasser de sa vitre.
    const AMBRE={cote:[168,112,64],plafond:[126,82,50],sol:[120,84,60]},CLAIR={cote:[206,198,188],plafond:[198,190,180],sol:[150,144,140]};
    const GENRES={
      cafe:{salle:'cafe',...AMBRE,lampe:'l-cafe',meuble:'v-cafe'},comptoir:{salle:'comptoir',...AMBRE,lampe:'l-cafe'},livres:{salle:'bd',...AMBRE,lampe:'l-cafe'},salon:{salle:'salon',...AMBRE,lampe:'l-papier'},
      musique:{salle:'musique',cote:[92,58,46],plafond:[58,40,38],sol:[74,50,44],lampe:'l-cafe'},photo:{salle:'photo',...AMBRE,lampe:'l-papier'},danse:{salle:'danse',cote:[132,44,158],plafond:[74,26,104],sol:[70,30,96],spots:true},
      grill:{salle:'grillade-v',cote:[112,66,44],plafond:[64,42,38],sol:[84,56,46],lampe:'l-hotte',meuble:'v-grill'},hall:{salle:'hall-v',cote:[150,140,132],plafond:[132,112,92],sol:[120,112,108],spots:true},clinique:{salle:'pharmacie',cote:[176,182,170],plafond:[186,190,180],spots:true},
      galerie:{salle:'s-galerie',atlas:'salles',...CLAIR,spots:true,meuble:'m-sculpture'},peinture:{salle:'s-peinture',atlas:'salles',...CLAIR,lampe:'l-jaune',meuble:'m-cerisiers'},plantes:{salle:'s-plantes',atlas:'salles',...CLAIR,lampe:'l-blanche',meuble:'m-plante'},
      gravure:{salle:'s-gravure',atlas:'salles',...CLAIR,lampe:'l-blanche',meuble:'m-table'},dessin:{salle:'s-dessin',atlas:'salles',...CLAIR,lampe:'l-blanche',meuble:'m-portrait'},ceramique:{salle:'s-ceramique',atlas:'salles',...CLAIR,lampe:'l-jaune',meuble:'m-tour'},
      chez:{salle:'salon',...AMBRE,lampe:'l-papier',seul:true}
    };
    let numero=300;
    // e : [x0, h0, x1, h1] des vitres de la pièce. de, a : ses deux murs.
    function piece(genre,[x0,h0,x1,h1],de,a){
      const {lampe,meuble,spots,seul,...G}=GENRES[genre],l=a-de,bas=h0<.75?0:h0-.85,q={...G,vue:[x0,h0,x1-x0,h1-h0],de,a,bas,haut:h1+.26,p:seul?3.2:4,quoi:[]},n=max(1,round(l/2)),rang=i=>de+l*(i+.5)/n;
      if(spots)q.spots=Array.from({length:n},(_,i)=>i).flatMap(i=>[[rang(i),1],[rang(i),2.7]]);
      if(lampe)for(let i=0;i<n;i++)q.quoi.push([lampe,rang(i),i%2?2.4:1.2]);
      if(meuble&&!bas)for(let i=0;i<n;i+=2)q.quoi.push([meuble,rang(i)+.3,1.5]);
      // Le soir, chacun allume chez soi quand il rentre.
      if(seul){const c=numero++;q.part=(c*.17)%.5;q.noir=v=>v.lueur*.84*(1-StreetGlass.allumee(c,v.l));}
      return q;
    }
    function pieces(id){
      const l=mesures[id][0],trous=(reliefs[id]||[]).filter(o=>o.t==='c'&&o.o).map(({r:[x,h,w,t]})=>[x,h,x+w,h+t]).sort((a,b)=>a[1]-b[1]),etages=[],liste=[];
      for(const r of trous){
        // La cage d'escalier est vitrée du bas en haut : un palier par étage.
        if(r[3]-r[1]>6){const n=5,H=(r[3]-r[1])/n;for(let i=0;i<n;i++)liste.push({mur:[206,204,206],cote:[178,178,184],plafond:[150,150,160],sol:[140,140,146],vue:[r[0],r[1]+i*H,r[2]-r[0],H],de:r[0]-.1,a:r[2]+.1,bas:r[1]+i*H-.02,haut:r[1]+(i+1)*H-.12,p:2.4,spots:[[(r[0]+r[2])/2,1.2]]});continue;}
        const e=etages.find(e=>r[1]<e.haut-.3&&r[3]>e.bas+.3);if(e){e.l.push(r);e.bas=min(e.bas,r[1]);e.haut=max(e.haut,r[3]);}else etages.push({bas:r[1],haut:r[3],l:[r]});
      }
      for(const [i,e] of etages.entries()){
        const nom=IMMEUBLES[id].etages[i]||'salon',genre=nom==='palier'?'chez':nom,L=e.l.sort((a,b)=>a[0]-b[0]),g=L[0][0],d=max(...L.map(r=>r[2]));
        if(GENRES[genre].seul)for(const [j,r] of L.entries())liste.push(piece(genre,r,j?(L[j-1][2]+r[0])/2:max(.12,r[0]-1),L[j+1]?(r[2]+L[j+1][0])/2:min(l-.12,r[2]+1)));
        // Une très longue baie donne sur deux pièces voisines.
        else if(d-g>9){const m=(g+d)/2;liste.push(piece(genre,[g,e.bas,m,e.haut],.15,m),piece({galerie:'peinture',ceramique:'plantes',dessin:'gravure',peinture:'dessin',gravure:'ceramique'}[genre]||genre,[m,e.bas,d,e.haut],m,l-.15));}
        else liste.push(piece(genre,[g,e.bas,d,e.haut],.15,l-.15));
      }
      return liste;
    }
    const CHAMBRES=Object.fromEntries(SUITE.map(id=>[id,pieces(id)]));
    // Le soir, chaque enseigne éclaire un peu l'air autour d'elle : [part de la largeur, hauteur, couleur, rayon].
    const HALOS={'v-galerie':[[.28,16.5,'#ffe9c4',1.5],[.72,16.5,'#ffe9c4',1.5],[.5,1.6,'#ffe2ba',3]],'v-livres':[[.5,3.5,'#8ab0ff',2.6],[.4,1.6,'#ffc88a',2.4]],'v-studio':[[.9,12.6,'#5a8dff',3.4]],'v-brunch':[[.5,3.4,'#b0e8a0',2.6],[.5,1.5,'#ffc88a',2.8]],'v-dessin':[[.5,3.2,'#ffd860',3],[.93,7.4,'#ffd860',2.2]],
      'v-dental':[[.2,13.5,'#a8c8ff',2],[.5,2.5,'#ffc070',2.4]],'v-cuisine':[[.5,3,'#ffb050',3]],'v-auberge':[[.91,8.4,'#50d890',2.8],[.5,1.6,'#ffd09a',2.6]],'v-photo':[[.13,8.9,'#ff6aa8',2.8]],'v-ecole':[[.2,14.1,'#ffe9c4',1.6],[.5,14.1,'#ffe9c4',1.6],[.8,14.1,'#ffe9c4',1.6]],'v-danse':[[.5,14.3,'#ff9040',3],[.5,7,'#b46aff',2.8]],'v-guitare':[[.5,2.5,'#ffc860',2.6]],
      'd-bowling':[[.5,10,'#ff3a30',3]],'d-gosiwon':[[.84,13.6,'#30d070',2.6]],'d-cinema':[[.52,8.7,'#ffb040',3.4]]};

    // --- Ceux qui passent dans la rue, de l'autre côté du parc ----------------------------------------------------------
    const tard=l=>l.night>.5&&l.sunPath<.2,vivant=l=>!tard(l),sec=l=>l.wet<.25&&vivant(l),jour=l=>l.night<.6&&l.wet<.25,QUI=['coat','denim','lilac','tan','sage','olive','rose','coal'];
    const passants=(lieu,z,graine)=>Array.from({length:12},(_,i)=>({id:'rue-'+lieu+i,n:i+1,qui:QUI[(i*3+graine)%8],dir:i%2?-1:1,z:z[i%2],v:1.04+.18*hasard(i,graine+31),de:(i*.618+.13*graine)%1,taille:1.62+.15*hasard(i,graine+32),pause:4,long:112,milieu:0,quand:i<3?()=>true:i%4===2?jour:i%4===3?sec:vivant}));

    // --- Une vue : sa ville, ses arbres ----------------------------------------------------------------------------------------
    // H : la hauteur du terrain derrière. z : les façades. tour : [X, z] de la tour. files : où marchent les passants.
    // bandes, a : comment le parc se partage entre les calques d'un téléphone (ville-relief.js).
    function vue(lieu,{H,z,tour:[TX,TZ],files,lampes,graine,bandes,a}){
      const {l,t}=volumes.TOUR,T={X:TX,l,t,bas:H},depart=TX+l+1.4,serre=(liste,a,b)=>liste.filter(o=>o.X<b&&o.X+o.l>a);
      const rangs=({aligne})=>[
        {atlas:'ville-loin',z:124,bas:H-4,voile:.3,liste:serre(aligne(['loin-1','loin-3','loin-2','loin-4'],[9,-6,7,12],-30+20*graine,150),-120,120)},
        {atlas:'ville-2',z:z+27,p:6,bas:H,voile:.2,plan:LOIN,liste:serre(aligne(['d-barre','d-mince','d-bowling','d-hotel','d-art','d-gosiwon','d-cinema'],[5,8,4,9,6,7,10],-46+37*graine,130),-90,90)},
        {atlas:'ville',z,p:6.4,bas:H,voile:.1,fente:0,avant:v=>ruelles(v),plan:IMMEUBLES,liste:serre(aligne(SUITE,VIDES,depart,75),-62,62)}
      ];
      // Entre deux immeubles, une ruelle : sombre en bas, puis l'air de la ville.
      const ruelles=v=>{const {c}=v,Z=z+6.7,y0=pied(H+10,Z),y1=pied(0,Z),g=c.createLinearGradient(0,y0,0,y1),e=ton(v,[112,108,122]),q=/\d+,\d+,\d+/.exec(e)[0];g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(.6,`rgba(${q},.9)`);g.addColorStop(.72,e);g.addColorStop(1,ton(v,[84,80,94]));c.fillStyle=g;c.fillRect(v.gauche,y0,v.droite-v.gauche,y1-y0);};
      const ville=KoreaVille(moteur,relief,{boites:planches,mesures,ZF:0,H,axe:0,plan:{nom:'pg-'+lieu,bandes,a,rue:{h:H,bord:99,gens:files,lampes,facades:z},rangs,halos:HALOS,gens:passants(lieu,files,graine),chambres:CHAMBRES,lampes:[-44,-31,-17,-4,10,23,37,50],poteaux:[],tranche:true,fente:[104,100,112]}});
      // Le bas de la tour : un socle de verre, plus sombre, jusqu'au trottoir.
      const tourPeinte=v=>{if(loin(v,min(vu(TX,TZ,v.eye),vu(TX,TZ+13,v.eye)),max(vu(TX+l,TZ,v.eye),vu(TX+l,TZ+13,v.eye))))return;volumes.flancTour(v,{z:TZ},T);volumes.faceTour(v,{z:TZ},T);};
      // autres : [z, peint], ce que la vue ajoute derrière le parc, du sol aux arbres.
      // autres(w) : la même liste, pour la vue w.
      return {ville,peint(v,autres){
        const ciel=v.ciel0;v.ciel0=w=>{ciel?.(w);seoul(w,300+600*graine);brume(w,420,690,.3);};
        ville.peint(v,w=>[...autres(w),[TZ,()=>tourPeinte(w)]]);
      }};
    }

    // --- Les arbres -------------------------------------------------------------------------------------------------------------------
    // Chaque arbre est un tronc et des branches, à leur vraie distance (arbres-relief.js). sol : la terrasse où il pousse.
    const PORT=Object.fromEntries(['face','bas','sombre'].map(f=>[f,[[0,82],[0,70],[1,14],[-1,8]]]));
    const ROSE={face:[[0,84],[0,72],[1,18],[-1,8]],bas:[[0,-8],[0,48],[1,18],[-1,8]],sombre:[[0,72],[1,18],[-1,8],[0,48]]},VERT={face:[[0,84],[0,70],[1,14],[-1,6]],bas:[[0,70],[1,14],[-1,6]],sombre:[[0,84],[0,70],[1,14],[-1,6]]};
    const FORET=planches.arbres&&planches.cerisiers?{...Object.fromEntries(['ginkgo','pin'].map(n=>[n,KoreaArbres(moteur,planches,mesures,'arbres',{branches:PORT,prefixe:n+'-'})])),
      cerisier:KoreaArbres(moteur,planches,mesures,'cerisiers',{branches:ROSE,prefixe:'rose-'}),vert:KoreaArbres(moteur,planches,mesures,'cerisiers',{branches:VERT,prefixe:'vert-'})}:null;
    // [essence, X, z, hauteur, plus] : le port de chaque essence, à sa vraie taille.
    const TAILLES={
      ginkgo:h=>({tronc:'tronc-ginkgo'+(h>8.6?1:2),bas:h*.28,rx:h*.17+.35,rz:h*.12+.2,n:26,pointe:.75,taille:.62+h*.045}),
      cerisier:h=>({tronc:h>6.4?'tronc1':'tronc2',bas:h*.33,rx:h*.36+.2,rz:h*.24,n:26,taille:.6+h*.095}),
      vert:h=>({tronc:h>5.4?'tronc3':'tronc4',bas:h*.38,rx:h*.27+.2,rz:h*.18,n:18,taille:.6+h*.09}),
      pin:h=>({tronc:h>5.4?'tronc-pin2':'tronc-pin1',planche:'arbres-bas',bas:h*.46,rx:h*.22+.4,rz:h*.17,n:15,taille:.5+h*.08})
    };
    const plante=(cle,liste)=>FORET?liste.map(([e,X,z,haut,plus],i)=>{const o={X,z,haut,graine:i*3+4,miroir:!!(i%2),...TAILLES[e](haut),...plus};return {foret:FORET[e],e,bas:o.bas,rx:o.rx,...FORET[e].plante(o),cle:'arbre-'+cle+i};}).sort((a,b)=>b.z-a.z):[];
    function arbre(v,o){
      const e=k(o.z)*M,x=vu(o.X,o.z,v.eye),r=(o.rayon+.6)*e;if(loin(v,x-r,x+r))return;
      if(!o.sol){ombre(v,o.X,o.z,.5,.3);ombrage(v,o.X,o.z-.5,o.rx+.8);}else if(o.sol<2)ombre(v,o.X,o.z,.4,.26,o.sol);
      // De près, les feuilles bougent davantage : l'arbre refait son dessin plus souvent.
      fige(v,o.cle,o.X-o.rayon-.7,o.z,o.sol-.3,2*o.rayon+1.4,o.haut+.9,w=>o.foret.dessine(w,o),calme.matches?0:o.z<8?16:o.z<14?12:6);
    }

    // --- Les massifs ---------------------------------------------------------------------------------------------------------------------
    // Une touffe à la fois, chacune à sa place : [dessin, X, hauteur du terrain, z, taille, miroir].
    function touffe(v,[id,X,h,z,q=1,miroir]){
      const m=mesures[id];if(!m)return;const e=k(z)*M,x=vu(X,z,v.eye),L=m[0]*q*e;if(loin(v,x-L/2-20,x+L/2+20))return;
      if(h<2)ombre(v,X,z,m[0]*q*.44,.26,h);
      const s=calme.matches||/rocher|murette|buis/.test(id)?0:.035*vent(X*90,v.t,v.l),{c}=v,y=pied(h,z);if(s){c.save();c.transform(1,0,-s,1,s*y,0);}
      pose(v,'massifs',id,X-m[0]*q/2,h-.04,z,m[0]*q,{miroir});if(s)c.restore();
    }
    // Un parterre : des touffes de plusieurs plantes sur deux rangs, sans jamais deux fois la même suite. libre(X, z) : là où rien ne pousse.
    function parterre({de,a,h,z:[z0,z1],pas,ids,graine,taille=1,libre=()=>true}){
      const l=[];for(let j=0;j<2;j++)for(let i=0;de+i*pas<a;i++){const X=de+(i+(j?.5:0)+.5*(hasard(i,graine+j)-.5))*pas,z=j?z0+.1:z1-.05-.15*hasard(i,graine+9),id=ids[floor(hasard(i*2+j,graine+3)*ids.length*.999)];if(X>de&&X<a&&libre(X,z))l.push([id,+X.toFixed(2),h,+z.toFixed(2),taille*(j?.82:1)*(.86+.28*hasard(i,graine+5+j)),hasard(i,graine+7+j)>.5]);}
      return l.sort((a,b)=>b[3]-a[3]);
    }

    // --- De l'autre côté de la place : une pelouse, une haie, la rue ----------------------------------------------------------------------
    // La pelouse est tondue par bandes, la rue est pavée de gris clair. Chaque bord suit la vraie perspective.
    function dehors(v,{z0,haie,rue,z}){
      const {c}=v,g=c.createLinearGradient(0,pied(0,haie),0,pied(0,z0));g.addColorStop(0,ton(v,[120,154,84]));g.addColorStop(1,ton(v,[142,178,98]));
      const large=70;plat(v,-large,2*large,0,rue,z+.1,ton(v,[158,154,158]));plat(v,-large,2*large,0,z-3.4,z+.1,ton(v,[182,176,174]));plat(v,-large,2*large,0,z-3.5,z-3.36,ton(v,[126,122,130]));plat(v,-large,2*large,0,z0-.2,rue,g);
      for(let i=0;i<5;i++){const a=z0+(haie-z0)*(i+.1)/5;plat(v,-large,2*large,0,a,a+(haie-z0)/10,ton(v,[152,188,106]),.35);}
      plat(v,-large,2*large,0,rue-.3,rue,ton(v,[198,194,192]));
      if(v.l.damp>.02){c.save();c.globalAlpha=.24*v.l.damp;c.fillStyle='#141b38';c.fillRect(v.gauche,pied(0,z+.1),v.droite-v.gauche,pied(0,z0-.2)-pied(0,z+.1));c.restore();}
    }
    const haie=(v,z,h=0,t=.9)=>bande(v,'massifs','buis',-60,60,h,z,3.9*t/.8,t);

    return {
      SUITE,IMMEUBLES,CHAMBRES,GENRES,HALOS,plante,arbre,touffe,parterre,dehors,haie,
      basse:vue('b',{H:HAUT,z:40,tour:[-37,30],files:[27.6,30.4],lampes:36.6,graine:0,bandes:[25.5,15.4,10.5]}),
      haute:vue('h',{H:0,z:43,tour:[19,40],files:[30.6,33.6],lampes:39.6,graine:1,bandes:[25.5,13.9],a:pied(0,13.5)})
    };
  };
})();
