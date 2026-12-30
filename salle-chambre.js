// La chambre 104 de Hana en volume, d'après le décor de Nadia, bâtie par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs ; ses murs et son parquet sont ceux du couloir (salle-sodam.js).
// On ne la voit pas de la rue (sansRue) : on y entre par la porte 104 du couloir, et sa fenêtre donne sur le parc.
// Le long du mur, depuis la porte : les patères, la penderie, le bureau, le lit sous la fenêtre, le chevet, puis la petite salle d'eau.
(() => {
  'use strict';
  const Z=2.2,C=2.55,L=6.9,AXE=2;
  const SPOTS=[[3.5,.7,2.55,1]],AMPOULES=[[2.05,1.9,1.15,.55],[5.3,2.1,1.8,.6],[5.28,2,1.2,.35],[6.1,2.8,2,.4]];
  const ACAJOU=[124,66,42],CLAIR=[168,98,62],BRUN=[72,44,36],LAITON=[212,168,96],ROSE=[240,196,168],DRAP=[240,226,204],GRIS=[176,176,184];
  // La fenêtre et la porte de la salle d'eau, percées dans le mur du fond : [gauche, droite, bas, haut]. ENTREE : le carrelage où l'on se déchausse.
  const FENETRE=[3.12,4.6,1.16,1.98],EAU=[5.68,6.64,0,2.06],FOND=3.3,FACE=2332,ENTREE=[1.02,-.62,1.62];
  const salle=KoreaBoutique({id:'chambre',nom:'KoreaSalleChambre',quartier:'calme',sansRue:true,dossier:'chambre',dessins:window.PlanchesChambre,L,Z,C,AXE,DROITE:3.4,
    FACADE:{porte:[1.54,2.46,0,2.06],mur:.16},PORTE:{haut:2.06,rail:.02,battant:.92,course:0,coffre:[.5,.1,.1],fixe:[-.46,.46]},
    SPOTS,AMPOULES,poli:.2,dalle:false,pas:.14,plan:{FENETRE,EAU},eclat:[255,206,146],bord:-.7,boutNu:true,
    encres:{cadre:ACAJOU,montant:[[168,98,62],[104,58,38]],seuil:[186,166,150],laiton:LAITON,sombre:[66,36,28],sol:[146,82,54],plafond:[238,204,180],plateau:CLAIR,tranche:ACAJOU,fond:[150,88,58],bas:ACAJOU,joint:'rgba(60,26,18,.3)',fondu:'70,34,28',lueur:'#ffcf94'},
    allee:()=>.95,entree:[.95,.2],
    cibles:{exit:{X:.5},armoire:{X:1.05,zone:[.56,1.46,0,2.36,1.7],signe:[1.01,1.9,1.7]},bureau:{X:2.25,zone:[1.62,2.94,0,1.2,1.6],signe:[2.28,1.5,1.6]},lit:{X:4.05,zone:[3.04,5.06,0,.9,1.25],signe:[4.05,1.04,1.25]}},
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
    },
    meubles({bloc,objet,mural,etagere,rayonnage,pend,libre,P,OU,ici,E}){
      const {vu,pied,plat,face,pose,pan,trace,boite,teinte,eclaire,encre}=P,METRE=P.METRE*P.k(Z);
      // --- La fenêtre du parc ---
      libre(Z-.003,0,v=>{
        const [a,b,h0,h1]=FENETRE,x=vu(a,Z,v.eye),X=vu(b,Z,v.eye);if(P.loin(v,x,X))return;
        KoreaSodam.vue(v.c,{oeil:pied(P.OEIL,Z),metre:METRE,recul:P.REGLE.recul+Z},[x,pied(h1,Z),X,pied(h0,Z)],FACE,v.eye,v.l,v.t);
        for(const [q,l] of [[a,.05],[(a+b)/2-.035,.07],[b-.05,.05]])face(v,q,h0,l,h1-h0,Z-.004,teinte(v,BRUN,1.05));for(const h of [h0,h1-.05])face(v,a,h,b-a,.05,Z-.004,teinte(v,BRUN,1.05));
        // Le jour entre : il baigne le mur, puis tombe sur le lit et le parquet, là où le soleil l'envoie.
        eclaire(v,(a+b)/2,1.5,Z-.1,1.5,P.encre?'#e6efff':'#fff',.26*v.jour*(1-.3*v.l.over));
      });
      libre(Z-.04,3.86,v=>{const [a,b,h0,h1]=FENETRE,l=.08;for(const q of [a-l,b])boite(v,{X:q,l,h:h0,t:h1-h0,z:Z-.04,p:.04,flanc:ACAJOU});boite(v,{X:a-l,l:b-a+2*l,h:h1,t:l,z:Z-.045,p:.045,flanc:ACAJOU});boite(v,{X:a-l-.02,l:b-a+2*l+.04,h:h0-l,t:l,z:Z-.08,p:.08,flanc:ACAJOU,dessus:CLAIR});});
      mural('store',{X:3.86,h:1.62,l:1.46,ep:.05,contour:false});

      // --- La salle d'eau, derrière sa porte ouverte ---
      libre(Z-.006,0,v=>{
        const [a,b,,h]=EAU,{c}=v,x0=vu(a,Z,v.eye),x1=vu(b,Z,v.eye);if(P.loin(v,x0,x1))return;
        c.save();c.beginPath();c.rect(x0,pied(h,Z),x1-x0,pied(0,Z)-pied(h,Z));c.clip();
        const A=a-.1,B=b+.06,H=2.2;plat(v,A,B-A,0,Z,FOND,teinte(v,[170,170,176]));plat(v,A,B-A,H,Z,FOND,teinte(v,[226,222,220]));
        c.strokeStyle=teinte(v,[206,206,210]);c.lineWidth=1;c.beginPath();for(let X=A;X<B;X+=.15){c.moveTo(vu(X,Z,v.eye),pied(0,Z));c.lineTo(vu(X,FOND,v.eye),pied(0,FOND));}for(let z=Z;z<FOND;z+=.15){c.moveTo(vu(A,z,v.eye),pied(0,z));c.lineTo(vu(B,z,v.eye),pied(0,z));}c.stroke();
        pose(v,OU.carrelage,'carrelage',A,0,FOND,B-A,{t:H});for(const [X,s] of [[A,1],[B,-1]])pan(v,OU.carrelage,'carrelage',[X,X],0,Z,FOND,H,{face:s,ombre:.1});
        ici(v,'miroir',a+.24,1.14,FOND-.02,.34);ici(v,'lavabo',a+.24,.56,FOND-.2,.42);ici(v,'douche',a+.54,.72,FOND-.06,.22);ici(v,'serviette',b-.16,1.06,FOND-.05,.26);ici(v,'wc',b-.24,0,FOND-.5,.42);
        eclaire(v,(a+b)/2,2,2.7,.7,'#fff4e2',.45*v.lampes);const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(40,24,30,.34)');g.addColorStop(.16,'rgba(40,24,30,0)');g.addColorStop(.86,'rgba(40,24,30,0)');g.addColorStop(1,'rgba(40,24,30,.3)');c.fillStyle=g;c.fillRect(x0,0,x1-x0,1100);c.restore();
      });
      libre(Z-.04,6.16,v=>{const [a,b,,h]=EAU,l=.09;for(const X of [a-l,b])boite(v,{X,l,h:0,t:h,z:Z-.04,p:.04,flanc:ACAJOU});boite(v,{X:a-l-.015,l:b-a+2*l+.03,h,t:l,z:Z-.05,p:.05,flanc:ACAJOU});});

      // --- Les patères et les baskets de l'entrée ---
      mural('pateres',{X:.3,h:.86,ep:.07,contour:false,l:.4});objet('baskets',{X:.34,z:1.42,ombre:.26});
      // --- La penderie : des tiroirs, les bottines, les vestes de Hana, la mallette d'osier tout en haut ---
      bloc('tiroirs',{X:.56,l:.9,z:1.7,p:.5,plateau:null});
      libre(1.72,1.01,v=>{
        const a=.56,b=1.46,z=1.7;face(v,a,.78,b-a,1.58,Z-.01,teinte(v,E.fond,.84));for(const [x,s] of [[a+.03,1],[b-.03,-1]])if((v.eye-P.monde(x))*s>0)trace(v,[[x,.78,z],[x,.78,Z],[x,2.36,Z],[x,2.36,z]],teinte(v,E.fond,.7));
        plat(v,a,b-a,.785,z,Z,teinte(v,CLAIR,.9));boite(v,{X:a,l:b-a,h:2.06,t:.03,z:z+.02,p:.46,flanc:ACAJOU,dessous:E.sombre});
        ici(v,'malle',a+.4,2.09,1.94,.5);ici(v,'penderie',(a+b)/2,1.07,1.96,.8);ici(v,'bottes',(a+b)/2,.785,1.9,.76);eclaire(v,(a+b)/2,1.7,1.7,.7,'#ffdcaa',.24*v.lampes);
        for(const x of [a,b-.04])face(v,x,.78,.04,1.58,z,teinte(v,ACAJOU,1.1));boite(v,{X:a-.02,l:b-a+.04,h:2.36,t:.05,z:z-.02,p:.52,flanc:ACAJOU});
        for(const [x,s] of [[a,-1],[b,1]])pan(v,OU['penderie-cote'],'penderie-cote',[x,x],0,z,Z,2.36,{face:s,part:s<0?[1,0]:[0,1],ombre:.08});
      });
      pend('lierre',{X:1.34,z:1.66,haut:2.44,l:.5});
      // --- Le bureau ---
      bloc('bureau',{X:1.62,z:1.62,p:.55}).sur('fleurs',{x:.17,d:.3,l:.34}).sur('lampe',{x:.42,d:.24,lueur:[.36,.6,'#ffdca4',.6]}).sur('bijoux',{x:.68,d:.36}).sur('flacons',{x:.94,d:.3}).sur('carnet',{x:.84,d:.1}).sur('trousse',{x:1.16,d:.26});
      bloc('caisson',{X:2.54,z:1.68,p:.44,plateau:null,tranche:[232,224,212]});objet('corbeille',{X:1.86,z:1.86});objet('chaise',{X:2.2,z:1.34});
      etagere({X:1.66,l:1.2,h:1.66,p:.24,choses:[['livres1',1.98,.5],['boite',2.44,.3]]});etagere({X:1.66,l:1.2,h:1.34,p:.24,choses:[['livres2',2,.56],['parfum',2.5,.32]]});pend('touffe',{X:2.82,z:2.02,haut:2.02,l:.36});
      for(const [n,X] of [['photo1',2.02],['photo2',2.32],['photo3',2.62]])mural(n,{X,h:.99,ep:.012,contour:false});
      // --- Le lit, sa couverture brodée, les coussins contre le chevet ---
      bloc('lit',{X:3.04,l:2,z:1.25,p:.94,plateau:null,tranche:DRAP});
      libre(1.248,4.04,v=>{const [a,b]=[3.12,3.72];if(P.OEIL>.5){plat(v,a,b-a,.503,1.25,2.19,teinte(v,[52,44,52]));plat(v,a+.02,.02,.504,1.25,2.19,teinte(v,[86,70,76]));plat(v,b-.04,.02,.504,1.25,2.19,teinte(v,[86,70,76]));}});
      objet('coussins',{X:4.58,z:1.86,h:.46,l:.86,devant:.62});
      bloc('chevet',{X:5.1,z:1.78,p:.4,plateau:null}).sur('lanterne',{x:.11,d:.2,lueur:[.2,.45,'#ffdca0',.6]}).sur('petite-plante',{x:.27,d:.2,l:.18});
      mural('applique',{X:5.0,h:1.66,l:.17,ep:.1,contour:false,lueur:[.2,.6,'#ffd8a0',.55]});mural('lycoris',{X:5.0,h:1.1,l:.32});mural('thermostat',{X:5.44,h:1.34,ep:.03});

      // --- Le grand plafonnier rond et le détecteur de fumée ---
      objet('globe',{X:3.5,z:.7,h:C-.16,l:.8,ombre:0,brille:0,lueur:[.02,.95,'#ffe2b4',.6]});objet('detecteur',{X:1.7,z:.6,h:C-.1,ombre:0,brille:0});
      // Le soleil de la fenêtre, couché sur le lit puis sur le parquet. Il tourne avec l'heure.
      libre(1.2,3.86,v=>{const f=v.l.direct*(1-v.l.over);if(f<.02)return;const {c}=v,[a,b]=FENETRE,m=(a+b)/2,d=.9*v.l.angle,encre=P.encre(P.soleil(v.l),.2*f);c.save();c.globalCompositeOperation='screen';for(const [p,q] of [[a+.08,m-.05],[m+.05,b-.08]]){trace(v,[[p+d*.3,.5,1.95],[q+d*.3,.5,1.95],[q+d*.6,.5,1.26],[p+d*.6,.5,1.26]],encre);trace(v,[[p+d*.9,0,.9],[q+d*.9,0,.9],[q+d*1.3,0,.1],[p+d*1.3,0,.1]],encre);}c.restore();});
    }});
  if(!salle)return;
  const siens=salle.resources;salle.resources=()=>[...siens(),...KoreaSodam.dehors()];
})();
