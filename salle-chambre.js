// La chambre 104 de Hana en volume, d'après le décor de Nadia, bâtie par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs ; ses murs et son parquet sont ceux du couloir (salle-sodam.js).
// On ne la voit pas de la rue (sansRue) : on y entre par la porte 104 du couloir, et sa fenêtre donne sur le parc.
// Une vraie chambre de goshiwon : 4,40 m de long, juste la place de l'armoire, du bureau et du lit. Ne rien y ajouter qui l'encombre.
// Le long du mur, depuis la porte : l'armoire, le bureau sous son étagère et l'éventail, puis le lit sous la fenêtre et la calligraphie. À droite : la porte de la salle d'eau, toujours fermée, puis une tenture en morceaux de tissu, plus près de nous.
// Le bureau se regarde de près : bureau.js montre les mêmes objets, aux mêmes places.
(() => {
  'use strict';
  const Z=2,C=2.55,L=4.4,AXE=2;
  const SPOTS=[[2.2,.6,2.55,1]],AMPOULES=[[1.45,1.7,1.15,.55],[4,1.9,1.8,.6]];
  const ACAJOU=[124,66,42],CLAIR=[168,98,62],BRUN=[72,44,36],LAITON=[212,168,96],ROSE=[240,196,168],DRAP=[240,226,204],GRIS=[176,176,184];
  // La fenêtre du mur du fond : [gauche, droite, bas, haut]. ENTREE : le carrelage où l'on se déchausse : [largeur, bord proche, bord lointain].
  const FENETRE=[2.5,3.66,1,2.02],FACE=2332,ENTREE=[.72,-.62,1.46];
  // Le mur de droite : la porte de la salle d'eau [bord proche, bord lointain, haut] et la tenture [bord proche, bord lointain, bas].
  const EAU=[-.02,.84,2.02],TENTURE=[-1.3,-.24,1.02];
  // Où commence chaque meuble le long du mur.
  const ARMOIRE=.05,BUREAU=1.02,LIT=2.37;
  const salle=KoreaBoutique({id:'chambre',nom:'KoreaSalleChambre',quartier:'calme',sansRue:true,dossier:'chambre',dessins:window.PlanchesChambre,L,Z,C,AXE,DROITE:4.9,
    FACADE:{porte:[1.54,2.46,0,2.06],mur:.16},PORTE:{haut:2.06,rail:.02,battant:.92,course:0,coffre:[.5,.1,.1],fixe:[-.46,.46]},
    SPOTS,AMPOULES,poli:.2,dalle:false,pas:.14,plan:{FENETRE,EAU,TENTURE},eclat:[255,206,146],bord:-.7,boutNu:true,eteintes:true,
    encres:{cadre:ACAJOU,montant:[[168,98,62],[104,58,38]],seuil:[186,166,150],laiton:LAITON,sombre:[66,36,28],sol:[146,82,54],plafond:[238,204,180],plateau:CLAIR,tranche:ACAJOU,fond:[150,88,58],bas:ACAJOU,joint:'rgba(60,26,18,.3)',fondu:'70,34,28',lueur:'#ffcf94'},
    allee:()=>.8,entree:[.95,.2],
    cibles:{exit:{X:.36},armoire:{X:.95,zone:[ARMOIRE,ARMOIRE+.9,0,2.36,1.5],signe:[ARMOIRE+.45,1.9,1.5]},bureau:{X:1.66,zone:[BUREAU,BUREAU+1.3,0,1.2,1.42],signe:[1.66,1.24,1.42]},lit:{X:3.35,zone:[LIT,LIT+2,0,.9,1.05],signe:[3.35,1.04,1.05]}},
    extra:{
      // Le mur du couloir, et la porte 104 vue de l'intérieur.
      facade(v,{P,D,mur,bande,DROIT}){
        mur(v,DROIT-.1,Z,0,C);for(const [h,t,a,b,f] of [[2.06,.09,-.55,.55,1],[0,2.06,-.55,-.46,1.03],[0,2.06,.46,.55,.94]])bande(v,h,t,a,b,ACAJOU,f,.012);
        D.coulissante(v);
      }
    },
    // L'entrée carrelée, un peu plus basse que le parquet, son petit seuil de bois et le tapis de paille.
    solEnPlus(v,{P,teinte}){
      const [l,z0,z1]=ENTREE,{c}=v,{plat,trace,vu,pied}=P;plat(v,0,l,0,z0,z1,teinte(v,[182,174,172]));c.strokeStyle=teinte(v,[224,216,210]);c.lineWidth=1.2;c.beginPath();
      for(let X=.17;X<l;X+=.17){c.moveTo(vu(X,z0,v.eye),pied(0,z0));c.lineTo(vu(X,z1,v.eye),pied(0,z1));}for(let z=z0+.17;z<z1;z+=.17){c.moveTo(vu(0,z,v.eye),pied(0,z));c.lineTo(vu(l,z,v.eye),pied(0,z));}c.stroke();
      plat(v,l-.05,.05,.004,z0,z1,teinte(v,CLAIR));plat(v,0,l,.004,z1-.05,z1,teinte(v,CLAIR,.96));
      plat(v,.1,.52,.006,-.34,.34,teinte(v,[206,170,112]));plat(v,.13,.46,.007,-.31,.31,teinte(v,[222,188,130]));c.strokeStyle=teinte(v,[190,150,94]);c.lineWidth=.8;c.beginPath();for(let z=-.27;z<.3;z+=.07){c.moveTo(vu(.13,z,v.eye),pied(.007,z));c.lineTo(vu(.59,z,v.eye),pied(.007,z));}c.stroke();
      // Le tapis, devant le lit.
      P.etale(v,'dessus','tapis',{X:2.55,l:1.5,h:.012,z:-.04,p:.81});
      // L'interrupteur près de la porte et la bouche d'aération du plafond.
      trace(v,[[.012,1.1,.68],[.012,1.24,.68],[.012,1.24,.77],[.012,1.1,.77]],teinte(v,[240,234,226]));trace(v,[[.014,1.13,.7],[.014,1.21,.7],[.014,1.21,.75],[.014,1.13,.75]],teinte(v,[218,210,202]));
      plat(v,3.2,.4,C-.001,.92,1.2,teinte(v,[150,140,138]));plat(v,3.23,.34,C-.002,.95,1.17,teinte(v,[70,62,64]));for(let i=1;i<5;i++)plat(v,3.23,.34,C-.003,.95+i*.044,.965+i*.044,teinte(v,[172,162,158]));
    },
    meubles({bloc,objet,mural,etagere,rayonnage,pend,libre,P,OU,ici,E,dim}){
      const {vu,pied,plat,face,pose,pan,trace,boite,teinte,eclaire,encre}=P,METRE=P.METRE*P.k(Z);
      // --- La fenêtre du parc ---
      libre(Z-.003,0,v=>{
        const [a,b,h0,h1]=FENETRE,x=vu(a,Z,v.eye),X=vu(b,Z,v.eye);if(P.loin(v,x,X))return;
        KoreaSodam.vue(v.c,{oeil:pied(P.OEIL,Z),metre:METRE,recul:P.REGLE.recul+Z},[x,pied(h1,Z),X,pied(h0,Z)],FACE,v.eye,v.l,v.t);
        for(const [q,l] of [[a,.05],[(a+b)/2-.035,.07],[b-.05,.05]])face(v,q,h0,l,h1-h0,Z-.004,teinte(v,BRUN,1.05));for(const h of [h0,h1-.05])face(v,a,h,b-a,.05,Z-.004,teinte(v,BRUN,1.05));
        // Le jour entre : il baigne le mur, puis tombe sur le lit et le parquet, là où le soleil l'envoie.
        eclaire(v,(a+b)/2,1.5,Z-.1,1.7,'#e6efff',.3*v.jour*(1-.3*v.l.over));
      });
      libre(Z-.04,3.08,v=>{const [a,b,h0,h1]=FENETRE,l=.08;for(const q of [a-l,b])boite(v,{X:q,l,h:h0,t:h1-h0,z:Z-.04,p:.04,flanc:ACAJOU});boite(v,{X:a-l,l:b-a+2*l,h:h1,t:l,z:Z-.045,p:.045,flanc:ACAJOU});boite(v,{X:a-l-.02,l:b-a+2*l+.04,h:h0-l,t:l,z:Z-.08,p:.08,flanc:ACAJOU,dessus:CLAIR});});
      // Le store est relevé : ses lames serrées ne prennent que le haut de la fenêtre.
      libre(Z-.05,3.09,v=>{const [a,b,,h]=FENETRE;pose(v,OU.store,'store',a+.02,h-.22,Z-.05,b-a-.04,{t:.22,rang:[.38,1]});face(v,a+.02,h-.232,b-a-.04,.02,Z-.052,teinte(v,BRUN,1.3));});

      // --- Le mur de droite : la porte de la salle d'eau et la tenture ---
      // La porte est fermée : la salle d'eau est derrière, on ne la voit pas.
      libre(1.14,L,v=>{
        const [z0,z1,h]=EAU,l=.08,bord=(za,zb,ha,hb,x,f)=>trace(v,[[x,ha,za],[x,hb,za],[x,hb,zb],[x,ha,zb]],teinte(v,ACAJOU,f));if(P.loin(v,vu(L,z1+l,v.eye),vu(L,z0-l,v.eye)))return;
        pan(v,OU['porte-eau'],'porte-eau',[L-.02,L-.02],0,z0,z1,h,{face:-1,part:[1,0],ombre:.06});
        bord(z0-l,z0,0,h+l,L-.045,1.02);bord(z1,z1+l,0,h+l,L-.045,.96);bord(z0-l,z1+l,h,h+l,L-.045,1.08);bord(z0-l-.01,z1+l+.01,h+l,h+l+.018,L-.05,1.25);
        for(const q of [.3,1,1.75])bord(z0+.004,z0+.03,q,q+.1,L-.047,1.7);
      });
      // La tenture en morceaux de tissu cousus (jogakbo) pend à sa tringle, un peu devant le mur : son ombre tombe dessous.
      libre(1.13,L,v=>{
        const [z0,z1,h]=TENTURE,t=dim('tenture')[1]*(z1-z0)/dim('tenture')[0],x0=vu(L,z1,v.eye),x1=vu(L,z0,v.eye);if(x1-x0<1||P.loin(v,x0,x1))return;
        for(const [e,f] of [[.034,.05],[.022,.07],[.01,.09]])trace(v,[[L-.004,h-e*1.4,z0+.04],[L-.004,h+t-.05,z0+.04],[L-.004,h+t-.05,z1-.04+e*.5],[L-.004,h-e*1.4,z1-.04+e*.5]],'#28121a',f);
        pan(v,OU.tenture,'tenture',[L-.014,L-.014],h,z0,z1,t,{face:-1,part:[1,0],ombre:0,net:false});
      });

      // --- Les patères au mur de gauche, près de la porte, et les baskets de l'entrée ---
      libre(1.3,.02,v=>pan(v,OU.pateres,'pateres',[.03,.03],.86,.9,1.3,1.162,{face:1,ombre:0,net:false}));objet('baskets',{X:.32,z:1.24,ombre:.26});
      // --- L'armoire : trois tiroirs et deux portes toujours fermées. Les vêtements se choisissent dans son menu (ouvreArmoire dans game.js). La mallette d'osier est dans la niche du haut ---
      bloc('tiroirs',{X:ARMOIRE,l:.9,z:1.5,p:.5,plateau:null});
      libre(1.52,ARMOIRE+.45,v=>{
        const a=ARMOIRE,b=a+.9,z=1.5,n=2.06;face(v,a,n,b-a,2.36-n,Z-.01,teinte(v,E.fond,.84));for(const [x,s] of [[a+.03,1],[b-.03,-1]])if((v.eye-P.monde(x))*s>0)trace(v,[[x,n,z],[x,n,Z],[x,2.36,Z],[x,2.36,z]],teinte(v,E.fond,.7));
        boite(v,{X:a,l:b-a,h:n,t:.03,z:z+.02,p:.46,flanc:ACAJOU,dessous:E.sombre});
        ici(v,'malle',a+.4,n+.03,1.74,.5);
        for(const x of [a,b-.04])face(v,x,n,.04,2.36-n,z,teinte(v,ACAJOU,1.1));ici(v,'portes',(a+b)/2,.78,z,b-a);boite(v,{X:a-.02,l:b-a+.04,h:2.36,t:.05,z:z-.02,p:.52,flanc:ACAJOU});
        for(const [x,s] of [[a,-1],[b,1]])pan(v,OU['penderie-cote'],'penderie-cote',[x,x],0,z,Z,2.36,{face:s,part:s<0?[1,0]:[0,1],ombre:.08});
      });
      // --- Le bureau ---
      // Les mêmes objets, aux mêmes places, que dans la vue de près (bureau.js) : une seule photo, celle de Hana avec ses parents.
      bloc('bureau',{X:BUREAU,z:1.42,p:.55,pattes:{x:[[0,.04],[.96,1]],haut:.22,encre:[150,76,44],e:.05}}).sur('flacons',{x:1.19,d:.44,l:.18}).sur('cadre',{x:1,d:.38}).sur('fleurs',{x:.15,d:.36,l:.32}).sur('lampe',{x:.42,d:.32,lueur:[.36,.6,'#ffdca4',.6]}).sur('ordinateur',{x:.73,d:.26}).sur('trousse',{x:1.19,d:.22,l:.2}).sur('bijoux',{x:.36,d:.1,l:.26}).sur('carnet',{x:.99,d:.09});
      libre(1.4,BUREAU+.73,v=>boite(v,{X:BUREAU+.56,l:.34,h:.801,t:.014,z:1.46,p:.22,flanc:[58,60,70],dessus:[74,76,88]}));
      bloc('caisson',{X:BUREAU+.92,z:1.48,p:.44,plateau:null,tranche:[232,224,212]});objet('chaise',{X:BUREAU+.6,z:1.14});
      etagere({X:BUREAU+.05,l:1.2,h:1.34,p:.22,choses:[['livres1',BUREAU+.34,.5],['parfum',BUREAU+1.02,.32]]});mural('eventail',{X:BUREAU+.65,h:1.77,l:.62,ep:.03,contour:false});
      // --- Le lit, sa couverture brodée, les coussins contre le chevet ---
      bloc('lit',{X:LIT,l:2,z:1.05,p:.94,plateau:null,tranche:DRAP});
      libre(1.048,LIT+1,v=>P.etale(v,'dessus','lit-dessus',{X:LIT,l:2,h:.503,z:1.05,p:.94}));
      objet('coussins',{X:LIT+1.54,z:1.66,h:.46,l:.86,devant:.62});
      mural('applique',{X:4,h:1.68,l:.17,ep:.1,contour:false,lueur:[.2,.6,'#ffd8a0',.55]});mural('calligraphie',{X:4,h:1.12,l:.32});

      // --- Le grand plafonnier rond et le détecteur de fumée ---
      // Vu d'en bas, comme on le voit en levant les yeux : le verre rond, son cercle de laiton et le côté qui descend du plafond.
      libre(.6,2.2,v=>{
        const {c}=v,[X,z,r,e]=[2.2,.62,.34,.09],a=v.lampes,x0=vu(X-r,z,v.eye),x1=vu(X+r,z,v.eye);if(P.loin(v,x0-9,x1+9))return;
        const tour=(h,R)=>{for(let i=0;i<=40;i++){const o=i/40*2*Math.PI;c.lineTo(vu(X+R*Math.cos(o),z+R*Math.sin(o),v.eye),pied(h,z+R*Math.sin(o)));}c.closePath();},laiton=f=>{const g=c.createLinearGradient(x0,0,x1,0);for(const [at,s] of [[0,.62],[.18,1.02],[.42,1.2],[.7,.96],[1,.6]])g.addColorStop(at,teinte(v,LAITON,s*f));return g;};
        c.save();c.fillStyle=laiton(.82);c.beginPath();tour(C,r);c.fill();c.beginPath();c.moveTo(x0,pied(C,z));c.lineTo(x1,pied(C,z));c.lineTo(x1,pied(C-e,z));c.lineTo(x0,pied(C-e,z));c.fill();
        c.fillStyle=laiton(1.04);c.beginPath();tour(C-e,r);c.fill();const y=pied(C-e,z),g=c.createRadialGradient((x0+x1)/2,y,4,(x0+x1)/2,y,(x1-x0)/2),m=(b,n)=>'rgb('+b.map((q,i)=>Math.round(q+(n[i]-q)*a)).join()+')',blanc=[232,224,214].map(q=>q*(1-.4*v.h.ombre));
        g.addColorStop(0,m(blanc,[255,250,236]));g.addColorStop(1,m(blanc.map(q=>q*.94),[255,224,170]));c.fillStyle=g;c.beginPath();tour(C-e-.002,r*.88);c.fill();c.restore();
        eclaire(v,X,C-e,z,1.05,'#ffe2b4',.62*a);
      });
      objet('detecteur',{X:.95,z:.6,h:C-.1,ombre:0,brille:0});
      // Le soleil de la fenêtre, couché sur le lit puis sur le parquet. Il tourne avec l'heure.
      libre(1.04,LIT+.7,v=>{const f=v.l.direct*(1-v.l.over);if(f<.02)return;const {c}=v,[a,b]=FENETRE,m=(a+b)/2,d=.9*v.l.angle,encre=n=>P.encre(P.soleil(v.l).map(q=>q*n*f),1);c.save();c.globalCompositeOperation='color-dodge';for(const [p,q] of [[a+.08,m-.05],[m+.05,b-.08]]){trace(v,[[p+d*.3,.5,1.8],[q+d*.3,.5,1.8],[q+d*.6,.5,1.06],[p+d*.6,.5,1.06]],encre(.13));trace(v,[[p+d*.9,0,.7],[q+d*.9,0,.7],[q+d*1.3,0,-.1],[p+d*1.3,0,-.1]],encre(.17));}c.restore();});
    }});
  if(!salle)return;
  const siens=salle.resources;salle.resources=()=>[...siens(),...KoreaSodam.dehors()];
})();
