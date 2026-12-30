// Glow Beauty vu de la rue : exactement la boutique de glow.js, avec les mêmes meubles aux mêmes places, regardée par ses deux vitrines et sa porte.
// Ce qui est commun à toutes les boutiques vues de la rue est dans vitrine-volume.js : la place de chaque chose, la porte automatique, le dessin gardé.
// Les dessins sont dans assets/rooms/glow/vitrine.webp, préparés par Tests/decors-glow.cjs.
(() => {
  'use strict';
  const LAITON=[222,176,104],BRONZE=[126,88,60],SOMBRE=[132,88,86],PIERRE=[230,216,196],PLATEAU=[248,238,228],CREME=[240,226,208],SOL=[226,196,188],PLAFOND=[240,224,216],VELOURS=[214,146,152],NICHE=[240,206,190];
  // Le côté de la boutique qui n'est pas montré à l'intérieur : le mur de droite est à DROITE mètres du bord gauche de la façade. Ses rayons et sa banquette sont dans PLAN.encore, car le miroir de Jun les montre aussi.
  const DROITE=6.72,HAUT=2.7,BAS=.3;
  let G,P,B,A,place,recule,teinte,sur,flanc,rond,lampe,encastre,met,caisse,boites,rang;
  const prend=t=>{({G,P,B,A,place,recule,teinte,sur,flanc,rond,lampe,encastre,met,caisse,boites,tablette:rang}=t);};
  const haute=(nom,l)=>{const [,,w,h]=boites()[nom];return l*h/w;},large=(nom,t)=>{const [,,w,h]=boites()[nom];return t*w/h;};
  // Jun est à sa caisse tant qu'il n'est pas parti au festival. Les clientes s'en vont à la fermeture.
  const la=()=>!window.KoreaFete?.parti?.('jun'),ouvert=v=>v.l.night<.3;

  function coque(v,t){
    // Le mur du bout, plein : la porte du personnel, et l'ascenseur du salon d'ongles, juste en face de l'entrée.
    prend(t);t.enveloppe(v,{sol:SOL,plafond:PLAFOND,pas:.8,dalle:true,joint:'rgba(150,104,100,.36)',droite:DROITE,long:5.7,bout:(a,b,z1)=>{
      const [a0,a1]=P.ascenseur;
      G.pose(v,A,'bout',a,0,z1,3.6,{t:P.C});G.pose(v,A,'bout',a+3.59,0,z1,1.8,{t:P.C,part:[.5,1]});G.pose(v,A,'bout',a+5.38,0,z1,b-a-5.38,{t:P.C,part:[.5,.5+(b-a-5.38)/3.6]});
      G.pose(v,A,'ascenseur',place(a1),0,z1-.02,a1-a0,{t:2.4});G.pose(v,A,'etage',place(a1-.15),2.46,z1-.03,a1-a0-.3,{t:.33});G.pose(v,A,'prive',place(2.44),1.55,z1-.05,.38,{t:.115});
    }});
    for(const [X,z] of P.SPOTS)encastre(v,X,z);
    t.lueurs(v,DROITE);
  }

  // Le meuble bas le long d'un mur, avec son plateau de marbre. n : ses panneaux. mur : -1 pour celui de droite.
  function bas(v,a,b,part,mur=P.Z){
    const d=P.Z-P.bas,s=mur<0?1:-1,z=mur+s*d,g=s<0?place(mur):place(z),face=-s;
    flanc(v,'bas',z,a,b,0,.92,{ombre:.06,face,part});G.plat(v,g,d,.96,recule(a-.02),recule(b+.02),teinte(v,PLATEAU));G.pose(v,A,'cote-bas',g,0,recule(a),d,{t:.92});G.face(v,g,.92,d+.02,.04,recule(a-.02),teinte(v,CREME));
  }
  // Un fond clair derrière des tablettes, et les lampes qui l'éclairent.
  function lumineux(v,mur,a,b,h0,h1,encre=NICHE){
    const p=place(mur),q0=recule(a),q1=recule(b);if((v.eye-G.monde(p))*(mur<0?-1:1)<0)return false;
    G.trace(v,[[p,h0,q0],[p,h0,q1],[p,h1,q1],[p,h1,q0]],teinte(v,encre,1.02));return true;
  }

  function meuble(t){
    prend(t);const E=P.encore;
    const debout=(v,nom,X,z,o)=>{G.ombre(v,place(z),recule(X),.3,.3);sur(v,nom,X,z,0,1.65*large(nom,1),o);};
    const [k0,k1,kz,kp]=P.comptoir,rayon=(v,X,l,h,z,choses)=>rang(v,{X,l,h,z,encre:CREME,dessus:PLATEAU},choses);
    met(k1,v=>{flanc(v,'enseigne',3.08,9.76,10.86,2.48,.289,{ombre:0});rayon(v,k0,k1-k0,1.98,2.88,[['cerisier',10.72,.5],['sacs',10.2,.4],['cadeaux',9.55,.34]]);rayon(v,k0,k1-k0,1.52,2.88,[['cadeaux',10.8,.3],['sacs',10.42,.38],['savons',9.42,.17]]);});
    met(9.92,v=>{if(la())debout(v,'jun',9.9,2.42);});
    met(k0,v=>{caisse(v,{X0:k0,X1:k1,z0:kz,z1:kp,t:1.03,face:'cote',cote:'comptoir'});G.plat(v,place(kp+.04),kp-kz+.08,1.075,recule(k0-.03),recule(k1+.03),teinte(v,PLATEAU));G.face(v,place(kp+.04),1.03,kp-kz+.08,.045,recule(k0-.03),teinte(v,CREME));sur(v,'lampe',10.84,kz+.26,1.075,.27);sur(v,'ecran',10.5,kz+.34,1.075,.36);});
    // Les soins : quatre tablettes éclairées.
    const [s0,s1,sz]=P.soins,sm=(s0+s1)/2;
    met(s0,v=>{
      bas(v,s0,s1,[0,2/3]);if(lumineux(v,P.Z-.02,s0,s1,.96,2.36))G.eclaire(v,place(P.Z-.05),1.6,recule(sm),.9,'#ffdcb0',.3+.2*v.h.ombre);
      for(const [h,...noms] of P.SOINS)rang(v,{X:s0,l:s1-s0,h:h-.02,z:sz,encre:LAITON,dessus:[252,236,222],t:.02},[[noms[1],sm+.445,.8],[noms[0],sm-.445,.8]]);
      rang(v,{X:s0-.03,l:s1-s0+.06,h:2.36,z:sz-.03,encre:CREME,dessus:PLATEAU,t:.07});for(const X of [s1-.015,sm,s0+.015])G.barre(v,[[place(sz),.96,recule(X)],[place(sz),2.36,recule(X)]],teinte(v,LAITON),.026);
      flanc(v,'jasmin',sz-.05,sm-.83,sm+.83,2.58-haute('jasmin',1.66),haute('jasmin',1.66),{ombre:.02,net:false});
    });
    met(P.ilot[0],v=>{const [X,z]=P.ilot;G.ombre(v,place(z),recule(X),.6,.36);sur(v,'ilot',X,z,0,1.04,{t:.86});rond(v,X,z,.87,.52,PLATEAU);sur(v,'hortensias',X+.1,z-.05,.87,.46);sur(v,'flacon-rond',X,z+.32,.87,.17);sur(v,'miroir-rond',X-.1,z-.34,.87,.2);});
    met(P.desserte[0],v=>{const [X,z]=P.desserte;G.ombre(v,place(z),recule(X),.26,.3);sur(v,'desserte',X,z,0,.4,{t:.9});});
    // La coiffeuse : le miroir et ses ampoules regardent la porte, les bijoux et les rouges sont devant.
    const [c0,c1,cz,cp]=P.coiffeuse,[m0,m1,mb,mh,mz]=P.miroir;
    met(c0,v=>{
      const p=place(mz),q0=recule(m0+.07),q1=recule(m1-.07);
      if(v.eye>G.monde(p)){G.trace(v,[[p,mb+.05,q0],[p,mb+.05,q1],[p,mh-.07,q1],[p,mh-.07,q0]],teinte(v,[222,204,200]));G.trace(v,[[p,mb+.05,q0],[p,mh-.5,q0],[p,mh-.07,recule(m0+.6)],[p,mh-.07,recule(m0+.9)]],'rgba(255,250,244,.4)');flanc(v,'miroir',mz-.02,m0,m1,mb,mh-mb,{ombre:0});G.eclaire(v,p,1.4,recule((m0+m1)/2),.9,'#fff0d8',.3+.3*v.h.ombre);}
      flanc(v,'maquillage',3.13,5.35,6.25,2.05,.236,{ombre:0,net:false});
      flanc(v,'coiffeuse',cz,c0,c1,0,.74,{ombre:.06});G.plat(v,place(cp),cp-cz+.03,.775,recule(c0-.03),recule(c1+.03),teinte(v,PLATEAU));for(const [nom,X,l] of [['pot-pinceaux',6.32,.12],['palette',6.08,.27],['rouges-levres',5.82,.15],['accessoires',5.44,.44]])flanc(v,nom,2.86,X-l/2,X+l/2,.775,haute(nom,l),{ombre:0,net:false});
      G.pose(v,A,'cote-coiffeuse',place(cp),0,recule(c0),cp-cz,{t:.74});G.face(v,place(cp),.74,cp-cz+.03,.035,recule(c0-.03),teinte(v,CREME));
    });
    met(P.tabouret[0],v=>{const [X,z]=P.tabouret;G.ombre(v,place(z),recule(X),.28,.3);sur(v,'tabouret',X,z,0,.44,{t:.48});rond(v,X,z,.49,.22,VELOURS);});
    met(P.gueridon[0]-.02,v=>{const [X,z]=P.gueridon;G.ombre(v,place(z),recule(X),.3,.32);sur(v,'gueridon',X,z,0,.52,{t:.93});rond(v,X,z,.94,.26,PLATEAU);sur(v,'orchidee',X,z,.94,.5);});
    // Le mur des parfums et ses trois arches.
    const [n0,n1,nz]=P.niches;
    met(n0,v=>{
      bas(v,n0,n1);if(lumineux(v,P.Z-.02,n0,n1,.96,2.62))for(const [g,w] of P.arches)G.eclaire(v,place(P.Z-.05),1.7,recule(n0+g+w/2),.62,'#ffd6a4',.34+.24*v.h.ombre);
      for(let i=2;i>=0;i--){const [g,w]=P.arches[i],X=n0+g;for(const [n,h] of P.NIVEAUX.entries()){const nom=P.PARFUMS[i][n];
        if(n)rang(v,{X,l:w,h,z:nz+.02,encre:LAITON,dessus:[250,230,214],t:.018});
        for(const [f,x,l] of nom?[[nom,w/2,w-.07]]:[['flacon-haut',.63,.19],['flacon-rond',.41,.26],['flacon-prune',.17,.23]])flanc(v,f,nz+.14,X+x-l/2,X+x+l/2,h+(n?.018:.03),haute(f,l),{ombre:0,net:false});}}
      flanc(v,'arches',nz,n0,n1,.96,1.7,{ombre:.04});G.pose(v,A,'joue',place(P.Z),.96,recule(n0),P.Z-nz,{t:1.7});sur(v,'jasmin-touffe',n0-.04,nz+.1,1.86,.5);
    });
    met(P.magnolia[0],v=>{const [X,z]=P.magnolia;G.ombre(v,place(z),recule(X),.3,.3);sur(v,'magnolia',X,z,0,2.05*large('magnolia',1));});
    for(const [X,z,h] of P.GLOBES)met(X,v=>lampe(v,'globe',X,z,h,.34));
    // Les deux vitrines : l'estrade de pierre et les créations du mois, en géant.
    const [e0,e1,ez,ep]=P.estrade,podium=(v,g,l,cote)=>{G.plat(v,g,l,BAS,recule(e0),recule(e1),teinte(v,PIERRE));G.pose(v,A,'estrade',g,0,recule(e0),l,{t:BAS,part:[0,Math.min(1,l/2.36)]});if(cote&&v.eye>G.monde(g+l))G.trace(v,[[g+l,0,recule(e0)],[g+l,0,recule(e1)],[g+l,BAS,recule(e1)],[g+l,BAS,recule(e0)]],teinte(v,PIERRE,.8));};
    met(e1,v=>{podium(v,place(ep),ep-ez,true);podium(v,B.X+4.22,DROITE-4.28,false);});
    const vedette=(nom,X,z,l,h)=>met(X,v=>{G.ombre(v,place(z),recule(X),.26,.3,BAS);if(h){const s=h>.5?'socle-haut':'socle-bas',w=h>.5?.4:.5;sur(v,s,X,z,BAS,w,{t:h});rond(v,X,z,BAS+h+.005,w*.49,PIERRE);}sur(v,nom,X,z,BAS+h,l);G.eclaire(v,place(z),BAS+h+.3,recule(X-.2),.6,'#ffe6c4',.12+.14*v.h.ombre);});
    for(const o of P.vedettes)vedette(...o);
    // À droite, le maquillage : un poudrier ouvert, des fleurs, un rouge et un pinceau géants.
    for(const [nom,u,X,l,h] of [['geant-pinceau',4.62,.8,.23,0],['geant-poudrier',5.12,.62,.46,.35],['hortensias',5.68,.86,.46,.7],['geant-rouge',6.06,.56,.23,0]])vedette(nom,X,P.AXE-u,l,h);
    // Le long du mur de droite : les rayons de soins et de couleurs, la banquette, et trois dessins encadrés. Deux clientes regardent.
    const mur=E.fond,[r0,r1]=E.rayon,pres=mur+.34;
    met(r0,v=>{
      bas(v,r0,r1,undefined,mur);if(lumineux(v,mur+.02,r0,r1,.96,2.42))for(const X of [2.2,3.1,4])G.eclaire(v,place(mur+.05),1.7,recule(X),.62,'#ffdcb0',.3+.2*v.h.ombre);
      for(const [h,...noms] of [[.96,'vernis','pinceaux','poudriers'],[1.32,'teints','cremes','lotions'],[1.68,'p3','p7','p11'],[2.04,'p10','lavande','p1']])rang(v,{X:r0,l:r1-r0,h:h-.02,z:pres,mur,encre:LAITON,dessus:[252,236,222],t:.02},noms.map((n,i)=>[n,r0+.45+i*.9,.78]).reverse());
      rang(v,{X:r0-.03,l:r1-r0+.06,h:2.42,z:pres+.03,mur,encre:CREME,dessus:PLATEAU,t:.07});for(const X of [r1-.015,r0+1.8,r0+.9,r0+.015])G.barre(v,[[place(pres),.96,recule(X)],[place(pres),2.42,recule(X)]],teinte(v,LAITON),.026);
    });
    const [b0,b1]=E.banquette;
    met(b0,v=>{for(const [i,X] of [...E.cadres.entries()].reverse())flanc(v,'cadre'+(i+1),mur+.03,X-.19,X+.19,1.32,haute('cadre'+(i+1),.38),{face:-1,ombre:0,net:false});G.plat(v,place(mur+.5),.48,.43,recule(b0),recule(b1),teinte(v,VELOURS));flanc(v,'banquette',mur+.5,b0,b1,0,.43,{face:-1,ombre:.06,net:false});G.face(v,place(mur+.5),.17,.48,.26,recule(b0),teinte(v,VELOURS,.9));});
    met(2.9,v=>{if(ouvert(v))debout(v,'cliente-profil',2.9,P.AXE-4.55);});met(2.35,v=>{if(ouvert(v))debout(v,'cliente-dos',2.35,P.AXE-5.5);});
  }
  // Les cadres de bronze des vitrines, les montants de la porte et le haut de la devanture : au nu de la façade, avec leur épaisseur.
  function cadre(v,t){
    prend(t);const {FACADE:{mur:e,loin,pres,porte}}=P,bronze=teinte(v,BRONZE,1.05),clair=teinte(v,LAITON,1.02),noir=teinte(v,BRONZE,.62),c=.055;
    for(const [u0,u1] of [loin,pres]){
      const X=B.X+u0,l=u1-u0;G.plat(v,X,l,BAS,0,e,teinte(v,PIERRE,.98));
      if(v.eye>G.monde(X))G.trace(v,[[X,BAS,0],[X,BAS,e],[X,HAUT,e],[X,HAUT,0]],noir);if(v.eye<G.monde(X+l))G.trace(v,[[X+l,BAS,0],[X+l,BAS,e],[X+l,HAUT,e],[X+l,HAUT,0]],noir);
      for(const [x,h,w,q] of [[X,BAS,l,c],[X,HAUT-c,l,c],[X,BAS,c,HAUT-BAS],[X+l-c,BAS,c,HAUT-BAS]])G.face(v,x,h,w,q,.03,bronze);
      for(const [x,h,w,q] of [[X+c-.012,BAS+c-.012,l-2*c+.024,.012],[X+c-.012,HAUT-c,l-2*c+.024,.012],[X+c-.012,BAS+c,.012,HAUT-BAS-2*c],[X+l-c,BAS+c,.012,HAUT-BAS-2*c]])G.face(v,x,h,w,q,.029,clair);
    }
    for(const u of [loin[1],porte[1]]){const X=B.X+u,p=v.eye>G.monde(X+.04)?X+.04:v.eye<G.monde(X)?X:null;if(p!==null)G.trace(v,[[p,0,0],[p,0,e],[p,HAUT,e],[p,HAUT,0]],noir);G.face(v,X,0,.04,HAUT,0,bronze);G.face(v,X,0,.01,HAUT,-.002,clair);}
    G.plat(v,B.X+loin[0],pres[1]-loin[0],HAUT,0,e,noir);
  }

  window.KoreaGlowRue=Object.assign(KoreaVitrine({id:'music',atlas:'glow-salle',piece:()=>window.KoreaGlow,haut:HAUT,encres:{laiton:LAITON,cadre:BRONZE,sombre:SOMBRE,seuil:[196,176,150]},ombre:[.34,.2,.22],
    colle:{nom:'pinceau',h:1.04,t:.36,marge:.08},coque,meuble,cadre,vivants:v=>'/'+[la(),ouvert(v)]}),{DROITE});
})();
