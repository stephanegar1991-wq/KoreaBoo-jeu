// La chambre 104 de Hana en volume, d'après le décor de Nadia, bâtie par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs ; ses murs et son parquet sont ceux du couloir (salle-sodam.js).
// On ne la voit pas de la rue (sansRue) : on y entre par la porte 104 du couloir, et sa fenêtre donne sur le parc.
// Le long du mur, depuis la porte : les patères, l'armoire, le bureau, le lit sous la fenêtre, le chevet, puis la petite salle d'eau. Sur le mur de droite : le banc, l'éventail et le grand miroir où Hana répète.
// Le bureau se regarde de près : bureau.js montre les mêmes objets, aux mêmes places.
(() => {
  'use strict';
  const Z=2.2,C=2.55,L=6.9,AXE=2;
  const SPOTS=[[3.5,.7,2.55,1]],AMPOULES=[[2.05,1.9,1.15,.55],[5.3,2.1,1.8,.6],[5.28,2,1.2,.35],[6.1,2.8,2,.4]];
  const ACAJOU=[124,66,42],CLAIR=[168,98,62],BRUN=[72,44,36],LAITON=[212,168,96],ROSE=[240,196,168],DRAP=[240,226,204],GRIS=[176,176,184];
  // La fenêtre et la porte de la salle d'eau, percées dans le mur du fond : [gauche, droite, bas, haut]. ENTREE : le carrelage où l'on se déchausse.
  const FENETRE=[3.12,4.62,1,2.06],EAU=[5.68,6.64,0,2.06],FOND=3.6,FACE=2332,ENTREE=[1.02,-.62,1.62];
  // Le grand miroir du mur de droite : [bord proche, bord lointain, bas, haut], et où est son verre.
  const MIROIR=[-.15,1.1,.28,2.02],VERRE=L-.03,INOX=[196,202,210];
  const salle=KoreaBoutique({id:'chambre',nom:'KoreaSalleChambre',quartier:'calme',sansRue:true,dossier:'chambre',dessins:window.PlanchesChambre,L,Z,C,AXE,DROITE:3.4,
    FACADE:{porte:[1.54,2.46,0,2.06],mur:.16},PORTE:{haut:2.06,rail:.02,battant:.92,course:0,coffre:[.5,.1,.1],fixe:[-.46,.46]},
    SPOTS,AMPOULES,poli:.2,dalle:false,pas:.14,plan:{FENETRE,EAU,MIROIR},eclat:[255,206,146],bord:-.7,boutNu:true,eteintes:true,
    encres:{cadre:ACAJOU,montant:[[168,98,62],[104,58,38]],seuil:[186,166,150],laiton:LAITON,sombre:[66,36,28],sol:[146,82,54],plafond:[238,204,180],plateau:CLAIR,tranche:ACAJOU,fond:[150,88,58],bas:ACAJOU,joint:'rgba(60,26,18,.3)',fondu:'70,34,28',lueur:'#ffcf94'},
    allee:()=>.95,entree:[.95,.2],
    cibles:{exit:{X:.5},armoire:{X:1.05,zone:[.56,1.46,0,2.36,1.7],signe:[1.01,1.9,1.7]},bureau:{X:2.25,zone:[1.62,2.94,0,1.2,1.6],signe:[2.28,1.24,1.6]},lit:{X:4.05,zone:[3.04,5.06,0,.9,1.25],signe:[4.05,1.04,1.25]}},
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
      plat(v,.2,.66,.006,-.34,.34,teinte(v,[206,170,112]));plat(v,.23,.6,.007,-.31,.31,teinte(v,[222,188,130]));c.strokeStyle=teinte(v,[190,150,94]);c.lineWidth=.8;c.beginPath();for(let z=-.27;z<.3;z+=.07){c.moveTo(vu(.23,z,v.eye),pied(.007,z));c.lineTo(vu(.83,z,v.eye),pied(.007,z));}c.stroke();
      // Le tapis, entre le lit et le miroir.
      P.etale(v,'dessus','tapis',{X:4.72,l:1.7,h:.012,z:.02,p:.92});
      // L'interrupteur près de la porte et la bouche d'aération du plafond.
      trace(v,[[.012,1.1,.68],[.012,1.24,.68],[.012,1.24,.77],[.012,1.1,.77]],teinte(v,[240,234,226]));trace(v,[[.014,1.13,.7],[.014,1.21,.7],[.014,1.21,.75],[.014,1.13,.75]],teinte(v,[218,210,202]));
      plat(v,2.28,.4,C-.001,.92,1.2,teinte(v,[150,140,138]));plat(v,2.31,.34,C-.002,.95,1.17,teinte(v,[70,62,64]));for(let i=1;i<5;i++)plat(v,2.31,.34,C-.003,.95+i*.044,.965+i*.044,teinte(v,[172,162,158]));
    },
    meubles({bloc,objet,mural,etagere,rayonnage,pend,libre,P,OU,ici,E,fond,meubles:tout}){
      const {vu,pied,plat,face,pose,pan,trace,boite,teinte,eclaire,encre}=P,METRE=P.METRE*P.k(Z);
      // --- La fenêtre du parc ---
      libre(Z-.003,0,v=>{
        const [a,b,h0,h1]=FENETRE,x=vu(a,Z,v.eye),X=vu(b,Z,v.eye);if(P.loin(v,x,X))return;
        KoreaSodam.vue(v.c,{oeil:pied(P.OEIL,Z),metre:METRE,recul:P.REGLE.recul+Z},[x,pied(h1,Z),X,pied(h0,Z)],FACE,v.eye,v.l,v.t);
        for(const [q,l] of [[a,.05],[(a+b)/2-.035,.07],[b-.05,.05]])face(v,q,h0,l,h1-h0,Z-.004,teinte(v,BRUN,1.05));for(const h of [h0,h1-.05])face(v,a,h,b-a,.05,Z-.004,teinte(v,BRUN,1.05));
        // Le jour entre : il baigne le mur, puis tombe sur le lit et le parquet, là où le soleil l'envoie.
        eclaire(v,(a+b)/2,1.5,Z-.1,1.7,'#e6efff',.3*v.jour*(1-.3*v.l.over));
      });
      libre(Z-.04,3.86,v=>{const [a,b,h0,h1]=FENETRE,l=.08;for(const q of [a-l,b])boite(v,{X:q,l,h:h0,t:h1-h0,z:Z-.04,p:.04,flanc:ACAJOU});boite(v,{X:a-l,l:b-a+2*l,h:h1,t:l,z:Z-.045,p:.045,flanc:ACAJOU});boite(v,{X:a-l-.02,l:b-a+2*l+.04,h:h0-l,t:l,z:Z-.08,p:.08,flanc:ACAJOU,dessus:CLAIR});});
      // Le store est relevé : ses lames serrées ne prennent que le haut de la fenêtre.
      libre(Z-.05,3.87,v=>{const [a,b,,h]=FENETRE;pose(v,OU.store,'store',a+.02,h-.25,Z-.05,b-a-.04,{t:.25,rang:[.38,1]});face(v,a+.02,h-.262,b-a-.04,.02,Z-.052,teinte(v,BRUN,1.3));});

      // --- La salle d'eau, derrière sa porte ouverte ---
      libre(Z-.006,0,v=>{
        const [a,b,,h]=EAU,{c}=v,x0=vu(a,Z,v.eye),x1=vu(b,Z,v.eye);if(P.loin(v,x0,x1))return;
        c.save();c.beginPath();c.rect(x0,pied(h,Z),x1-x0,pied(0,Z)-pied(h,Z));c.clip();
        const A=a-.1,B=b+.06,H=2.2;plat(v,A,B-A,0,Z,FOND,teinte(v,[170,170,176]));plat(v,A,B-A,H,Z,FOND,teinte(v,[226,222,220]));
        c.strokeStyle=teinte(v,[206,206,210]);c.lineWidth=1;c.beginPath();for(let X=A;X<B;X+=.15){c.moveTo(vu(X,Z,v.eye),pied(0,Z));c.lineTo(vu(X,FOND,v.eye),pied(0,FOND));}for(let z=Z;z<FOND;z+=.15){c.moveTo(vu(A,z,v.eye),pied(0,z));c.lineTo(vu(B,z,v.eye),pied(0,z));}c.stroke();
        pose(v,OU.carrelage,'carrelage',A,0,FOND,B-A,{t:H});for(const [X,s] of [[A,1],[B,-1]])pan(v,OU.carrelage,'carrelage',[X,X],0,Z,FOND,H,{face:s,ombre:.1});
        // La douche au fond à gauche, derrière sa paroi de verre ; à droite, le miroir et le lavabo sur le mur, les toilettes devant.
        plat(v,a+.1,.2,.004,3.2,3.32,teinte(v,[120,122,130]));ici(v,'douche',a+.2,.66,FOND-.06,.22);ici(v,'savons',a+.42,1.12,FOND-.1,.24);ici(v,'serviette',b-.2,1.12,FOND-.05,.26);
        pan(v,OU.miroir,'miroir',[B-.01,B-.01],1.12,2.8,3.3,.72,{face:-1,ombre:.02});ici(v,'lavabo-profil',B-.22,.34,3.08,.44);
        const p=3,q=a+.52;face(v,A,.06,q-A,1.9,p,'#dcebf2',.13+.05*v.jour);trace(v,[[A+.12,.06,p],[A+.26,.06,p],[q-.06,1.96,p],[q-.2,1.96,p]],'#ffffff',.1);for(const [x,h0,l,t] of [[A,1.94,q-A,.03],[A,.04,q-A,.03],[q-.02,.04,.024,1.93]])face(v,x,h0,l,t,p-.002,teinte(v,INOX));
        ici(v,'wc',b-.23,0,2.66,.42);
        // La porte de la salle d'eau, ouverte contre le mur de gauche.
        pan(v,OU['porte-eau'],'porte-eau',[a+.03,a+.08],.01,Z+.03,Z+.88,2.02,{part:[1,0],ombre:.12});face(v,a,.01,.045,2.03,Z+.02,teinte(v,ACAJOU,.8));for(const h of [.3,1,1.75])face(v,a+.012,h,.02,.1,Z+.018,teinte(v,INOX,.92));
        eclaire(v,(a+b)/2,2,2.7,.7,'#fff4e2',.45*v.lampes);const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(40,24,30,.34)');g.addColorStop(.16,'rgba(40,24,30,0)');g.addColorStop(.86,'rgba(40,24,30,0)');g.addColorStop(1,'rgba(40,24,30,.3)');c.fillStyle=g;c.fillRect(x0,0,x1-x0,1100);c.restore();
      });
      // --- Le mur de droite : le banc et le sac, l'éventail, le grand miroir ---
      bloc('banc',{X:6.49,l:.38,z:1.4,p:.7,plateau:CLAIR,tranche:ACAJOU,ep:.03}).sur('sac',{x:.19,d:.3,l:.3});
      libre(1.5,6.9,v=>pan(v,OU.eventail,'eventail',[L-.02,L-.02],1.36,1.38,2.06,.38,{face:-1,ombre:0,net:false}));
      // Ce que l'on y voit est la chambre elle-même, retournée : le même mur, les mêmes meubles, et Hana quand elle s'en approche.
      let dedans=false;
      libre(1.12,6.88,v=>{
        const [z0,z1,h0,h1]=MIROIR,{c}=v,x0=vu(VERRE,z1,v.eye),x1=vu(VERRE,z0,v.eye);if(dedans||x1-x0<2||P.loin(v,x0,x1))return;
        const bord=(z,h)=>[vu(VERRE,z,v.eye),pied(h,z)],contour=()=>{c.beginPath();for(const [z,h] of [[z0,h0],[z0,h1],[z1,h1],[z1,h0]])c.lineTo(...bord(z,h));c.closePath();},M=P.monde(VERRE)*2,ici2={...v,eye:M-v.eye,gauche:M-x1-2,droite:M-x0+2,doubles:[]};
        c.save();contour();c.clip();c.save();c.translate(M,0);c.scale(-1,1);
        dedans=true;try{fond(ici2);for(const [,f] of tout)f(ici2);}finally{dedans=false;}
        for(const [X,q,dessine] of v.doubles||[]){c.save();c.translate(vu(X,q,ici2.eye)-vu(X,q,v.eye),0);dessine(v);c.restore();}
        c.restore();
        // Le verre : un voile clair, plus fort du côté de la fenêtre.
        const g=c.createLinearGradient(x0,0,x1,0),f=.1+.1*v.jour;for(const [at,s] of [[0,.9],[.35,.25],[.45,.7],[.6,.2],[1,.5]])g.addColorStop(at,`rgba(240,246,255,${(f*s).toFixed(3)})`);c.fillStyle=g;c.fillRect(x0,0,x1-x0,1100);c.restore();
        for(const [za,zb,ha,hb] of [[z0-.05,z1+.05,h1,h1+.05],[z0-.05,z1+.05,h0-.05,h0],[z0-.05,z0,h0,h1],[z1,z1+.05,h0,h1]])trace(v,[[VERRE,ha,za],[VERRE,hb,za],[VERRE,hb,zb],[VERRE,ha,zb]],teinte(v,ACAJOU,1.06));
      });

      libre(Z-.04,6.16,v=>{const [a,b,,h]=EAU,l=.09;for(const X of [a-l,b])boite(v,{X,l,h:0,t:h,z:Z-.04,p:.04,flanc:ACAJOU});boite(v,{X:a-l-.015,l:b-a+2*l+.03,h,t:l,z:Z-.05,p:.05,flanc:ACAJOU});});

      // --- Les patères et les baskets de l'entrée ---
      mural('pateres',{X:.3,h:.86,ep:.07,contour:false,l:.4});objet('baskets',{X:.34,z:1.42,ombre:.26});
      // --- L'armoire : trois tiroirs et deux portes toujours fermées. Les vêtements se choisissent dans son menu (ouvreArmoire dans game.js). La mallette d'osier est dans la niche du haut ---
      bloc('tiroirs',{X:.56,l:.9,z:1.7,p:.5,plateau:null});
      libre(1.72,1.01,v=>{
        const a=.56,b=1.46,z=1.7,n=2.06;face(v,a,n,b-a,2.36-n,Z-.01,teinte(v,E.fond,.84));for(const [x,s] of [[a+.03,1],[b-.03,-1]])if((v.eye-P.monde(x))*s>0)trace(v,[[x,n,z],[x,n,Z],[x,2.36,Z],[x,2.36,z]],teinte(v,E.fond,.7));
        boite(v,{X:a,l:b-a,h:n,t:.03,z:z+.02,p:.46,flanc:ACAJOU,dessous:E.sombre});
        ici(v,'malle',a+.4,n+.03,1.94,.5);
        for(const x of [a,b-.04])face(v,x,n,.04,2.36-n,z,teinte(v,ACAJOU,1.1));ici(v,'portes',(a+b)/2,.78,z,b-a);boite(v,{X:a-.02,l:b-a+.04,h:2.36,t:.05,z:z-.02,p:.52,flanc:ACAJOU});
        for(const [x,s] of [[a,-1],[b,1]])pan(v,OU['penderie-cote'],'penderie-cote',[x,x],0,z,Z,2.36,{face:s,part:s<0?[1,0]:[0,1],ombre:.08});
      });
      pend('lierre',{X:1.34,z:1.66,haut:2.44,l:.5});
      // --- Le bureau ---
      // Les mêmes objets, aux mêmes places, que dans la vue de près (bureau.js) : une seule photo, celle de Hana avec ses parents.
      bloc('bureau',{X:1.62,z:1.62,p:.55}).sur('flacons',{x:1.19,d:.44,l:.18}).sur('cadre',{x:1,d:.38}).sur('fleurs',{x:.15,d:.36,l:.32}).sur('lampe',{x:.42,d:.32,lueur:[.36,.6,'#ffdca4',.6]}).sur('ordinateur',{x:.73,d:.26}).sur('trousse',{x:1.19,d:.22,l:.2}).sur('bijoux',{x:.36,d:.1,l:.26}).sur('carnet',{x:.99,d:.09});
      libre(1.6,2.35,v=>boite(v,{X:2.18,l:.34,h:.801,t:.014,z:1.66,p:.22,flanc:[58,60,70],dessus:[74,76,88]}));
      bloc('caisson',{X:2.54,z:1.68,p:.44,plateau:null,tranche:[232,224,212]});objet('corbeille',{X:1.86,z:1.86});objet('chaise',{X:2.22,z:1.34});
      etagere({X:1.66,l:1.2,h:1.66,p:.24,choses:[['livres1',1.98,.5],['boite',2.44,.3]]});etagere({X:1.66,l:1.2,h:1.34,p:.24,choses:[['livres2',2,.56],['parfum',2.5,.32]]});pend('touffe',{X:2.82,z:2.02,haut:2.02,l:.36});
      // --- Le lit, sa couverture brodée, les coussins contre le chevet ---
      bloc('lit',{X:3.04,l:2,z:1.25,p:.94,plateau:null,tranche:DRAP});
      libre(1.248,4.04,v=>P.etale(v,'dessus','lit-dessus',{X:3.04,l:2,h:.503,z:1.25,p:.94}));
      objet('coussins',{X:4.58,z:1.86,h:.46,l:.86,devant:.62});
      bloc('chevet',{X:5.1,z:1.78,p:.4,plateau:null}).sur('lanterne',{x:.11,d:.2,lueur:[.2,.45,'#ffdca0',.6]}).sur('petite-plante',{x:.27,d:.2,l:.18});
      mural('applique',{X:5.0,h:1.66,l:.17,ep:.1,contour:false,lueur:[.2,.6,'#ffd8a0',.55]});mural('lycoris',{X:5.0,h:1.1,l:.32});mural('thermostat',{X:5.44,h:1.34,ep:.03});

      // --- Le grand plafonnier rond et le détecteur de fumée ---
      // Vu d'en bas, comme on le voit en levant les yeux : le verre rond, son cercle de laiton et le côté qui descend du plafond.
      libre(.7,3.5,v=>{
        const {c}=v,[X,z,r,e]=[3.5,.72,.42,.1],a=v.lampes,x0=vu(X-r,z,v.eye),x1=vu(X+r,z,v.eye);if(P.loin(v,x0-9,x1+9))return;
        const tour=(h,R)=>{for(let i=0;i<=40;i++){const o=i/40*2*Math.PI;c.lineTo(vu(X+R*Math.cos(o),z+R*Math.sin(o),v.eye),pied(h,z+R*Math.sin(o)));}c.closePath();},laiton=f=>{const g=c.createLinearGradient(x0,0,x1,0);for(const [at,s] of [[0,.62],[.18,1.02],[.42,1.2],[.7,.96],[1,.6]])g.addColorStop(at,teinte(v,LAITON,s*f));return g;};
        c.save();c.fillStyle=laiton(.82);c.beginPath();tour(C,r);c.fill();c.beginPath();c.moveTo(x0,pied(C,z));c.lineTo(x1,pied(C,z));c.lineTo(x1,pied(C-e,z));c.lineTo(x0,pied(C-e,z));c.fill();
        c.fillStyle=laiton(1.04);c.beginPath();tour(C-e,r);c.fill();const y=pied(C-e,z),g=c.createRadialGradient((x0+x1)/2,y,4,(x0+x1)/2,y,(x1-x0)/2),m=(b,n)=>'rgb('+b.map((q,i)=>Math.round(q+(n[i]-q)*a)).join()+')',blanc=[232,224,214].map(q=>q*(1-.4*v.h.ombre));
        g.addColorStop(0,m(blanc,[255,250,236]));g.addColorStop(1,m(blanc.map(q=>q*.94),[255,224,170]));c.fillStyle=g;c.beginPath();tour(C-e-.002,r*.88);c.fill();c.restore();
        eclaire(v,X,C-e,z,1.05,'#ffe2b4',.62*a);
      });
      objet('detecteur',{X:1.7,z:.6,h:C-.1,ombre:0,brille:0});
      // Le soleil de la fenêtre, couché sur le lit puis sur le parquet. Il tourne avec l'heure.
      libre(1.2,3.86,v=>{const f=v.l.direct*(1-v.l.over);if(f<.02)return;const {c}=v,[a,b]=FENETRE,m=(a+b)/2,d=.9*v.l.angle,encre=n=>P.encre(P.soleil(v.l).map(q=>q*n*f),1);c.save();c.globalCompositeOperation='color-dodge';for(const [p,q] of [[a+.08,m-.05],[m+.05,b-.08]]){trace(v,[[p+d*.3,.5,1.95],[q+d*.3,.5,1.95],[q+d*.6,.5,1.26],[p+d*.6,.5,1.26]],encre(.13));trace(v,[[p+d*.9,0,.9],[q+d*.9,0,.9],[q+d*1.3,0,.1],[p+d*1.3,0,.1]],encre(.34));}c.restore();});
    }});
  if(!salle)return;
  const siens=salle.resources;salle.resources=()=>[...siens(),...KoreaSodam.dehors()];
})();
