// Seoul Style vu de la rue : exactement la boutique de style.js, avec les mêmes meubles aux mêmes places, regardée par ses deux vitrines et sa porte.
// Ce qui est commun à toutes les boutiques vues de la rue est dans vitrine-volume.js : la place de chaque chose, la porte automatique, le dessin gardé.
// Les dessins sont dans assets/rooms/style/vitrine.webp, préparés par Tests/decors-style.cjs.
(() => {
  'use strict';
  const {min}=Math,LAITON=[222,176,104],ACIER=[70,72,82],SOMBRE=[58,42,42],NOYER=[122,78,54],CLAIR=[186,134,92],PARQUET=[196,142,100],PLATRE=[226,206,188],VELOURS=[208,134,144];
  // Le côté de la boutique qui n'est pas montré à l'intérieur : le mur de droite, le portant des manteaux et l'escalier de l'étage, en mètres depuis le bord gauche de la façade.
  const DROITE=6.66,MANTEAUX=[1.75,3.05],ESCALIER={u:5.76,X:4.3,marches:19,haut:.1763,long:.28};
  let G,C,P,B,A,place,recule,teinte,sur,flanc,rond,lampe,met,caisse,boites;
  const prend=t=>{({G,C,P,B,A,place,recule,teinte,sur,flanc,rond,lampe,met,caisse,boites}=t);};
  const haute=(nom,l)=>{const [,,w,h]=boites()[nom];return l*h/w;},large=(nom,t)=>{const [,,w,h]=boites()[nom];return t*w/h;};
  // Minji est à sa caisse tant qu'elle n'est pas partie au festival. Les clients s'en vont à la fermeture, comme le conseiller de l'étage.
  const la=()=>!window.KoreaFete?.parti?.('minji'),ouvert=v=>v.l.night<.3;

  function coque(v,t){
    prend(t);const {c}=v,a=place(P.Z),b=B.X+DROITE,z0=P.FACADE.mur,z1=recule(P.L),n=v.h.ombre;
    const sol=c.createLinearGradient(0,G.pied(0,z1),0,G.pied(0,z0));sol.addColorStop(0,teinte(v,PARQUET,.8));sol.addColorStop(1,teinte(v,PARQUET,1.06));G.plat(v,a,b-a,0,z0,z1,sol);
    // Les lames du parquet s'enfoncent dans la boutique, comme à l'intérieur.
    c.strokeStyle='rgba(74,38,28,.26)';c.lineWidth=.8;c.beginPath();for(let X=a+.13;X<b;X+=.26){c.moveTo(G.vu(X,z0,v.eye),G.pied(0,z0));c.lineTo(G.vu(X,z1,v.eye),G.pied(0,z1));}c.stroke();
    const haut=c.createLinearGradient(0,G.pied(P.C,z0),0,G.pied(P.C,z1));haut.addColorStop(0,teinte(v,PLATRE,.72));haut.addColorStop(1,teinte(v,PLATRE,1));G.plat(v,a,b-a,P.C,z0,z1,haut);
    // Le mur du bout, plein, avec la porte de la réserve et le panneau de l'étage.
    G.pose(v,A,'bout',a,0,z1,3.6,{t:P.C});G.pose(v,A,'bout',a+3.59,0,z1,1.8,{t:P.C,part:[.5,1]});G.pose(v,A,'bout',a+5.38,0,z1,b-a-5.38,{t:P.C,part:[.5,.5+(b-a-5.38)/3.6]});
    G.pose(v,A,'etage',place(1.1),1.8,z1-.03,1,{t:.3});G.pose(v,A,'prive',place(2.44),1.55,z1-.05,.38,{t:.115});
    for(const n of [0,1]){flanc(v,'mur'+n,P.Z,n*5.75,(n+1)*5.75,0,P.C,{ombre:.04});flanc(v,'mur'+n,P.AXE-DROITE,n*5.75,(n+1)*5.75,0,P.C,{face:-1,ombre:.08});}
    // Le rail des spots et les lampes qui se devinent dans le parquet ciré.
    G.barre(v,[[place(2.35),P.C-.03,recule(1.7)],[place(2.35),P.C-.03,recule(10.9)]],teinte(v,ACIER,.8),.05);
    c.save();c.beginPath();for(const [X,z] of [[a,z1],[b,z1],[b,z0],[a,z0]])c.lineTo(G.vu(X,z,v.eye),G.pied(0,z));c.clip();
    for(const [X,z,h,f] of P.GLOBES)G.eclaire(v,place(z),-h*.5,recule(X),1,'#ffd2a0',f*(.16+.24*n));c.restore();
  }

  function meuble(t){
    prend(t);
    // Une tablette fixée au mur de gauche, et ce qui est posé dessus, vu de côté : [dessin, X, largeur].
    const tablette=(v,X0,l,h,z,choses)=>{const p=place(z);G.plat(v,place(P.Z),P.Z-z,h+(h>G.OEIL?0:.035),recule(X0),recule(X0+l),teinte(v,h>G.OEIL?SOMBRE:CLAIR));G.trace(v,[[p,h,recule(X0)],[p,h,recule(X0+l)],[p,h+.035,recule(X0+l)],[p,h+.035,recule(X0)]],teinte(v,NOYER));
      for(const [nom,X,w] of choses)flanc(v,nom,z+.12,X-w/2,X+w/2,h+.035,haute(nom,w),{ombre:0,net:false});G.face(v,place(P.Z),h,P.Z-z,.035,recule(X0),teinte(v,NOYER,.9));};
    const debout=(v,nom,X,z,o)=>{G.ombre(v,place(z),recule(X),.3,.3);sur(v,nom,X,z,0,1.65*large(nom,1),o);};
    const [k0,k1,kz,kp]=P.comptoir;
    met(k1,v=>{flanc(v,'enseigne',3.08,9.7,10.8,2.48,.289,{ombre:0});tablette(v,k0,k1-k0,1.98,2.88,[['hortensias',10.66,.44],['sac-noir',10.24,.31],['boites-chapeau',9.46,.32]]);tablette(v,k0,k1-k0,1.52,2.88,[['sac-blanc',10.7,.3],['sac-camel',10.34,.3],['sac-rose',9.36,.3]]);});
    met(9.8,v=>{if(la())debout(v,'minji',9.78,2.42);});
    met(k0,v=>{caisse(v,{X0:k0,X1:k1,z0:kz,z1:kp,t:1.03,face:'cote',cote:'comptoir'});G.plat(v,place(kp+.04),kp-kz+.08,1.075,recule(k0-.03),recule(k1+.03),teinte(v,CLAIR));G.face(v,place(kp+.04),1.03,kp-kz+.08,.045,recule(k0-.03),teinte(v,[158,108,72]));sur(v,'caisse',10.42,kz+.34,1.075,.38);});
    // Les cabines : leur côté fait face à la rue, leurs deux rideaux regardent la porte.
    const [b0,b1,bz]=P.cabines,m=(b0+b1)/2;
    met(b0,v=>{
      const p=place(bz)-.02,q0=recule(b0),q1=recule(b1);if(v.eye>G.monde(p)){G.trace(v,[[p,0,q0],[p,0,q1],[p,2.3,q1],[p,2.3,q0]],teinte(v,SOMBRE,.9));flanc(v,'rideau',bz+.04,m+.04,b1-.07,.06,2.04,{ombre:.06});flanc(v,'rideau-ouvert',bz+.04,b0+.08,b0+.35,.06,2.04,{ombre:.06});flanc(v,'cabines',bz,b0,b1,0,2.35,{ombre:.06});}
      G.pose(v,A,'flanc',place(P.Z),0,q0,P.Z-bz,{t:2.35});if(2.35<G.OEIL)G.plat(v,place(P.Z),P.Z-bz,2.35,q0,q1,teinte(v,NOYER));
    });
    met(P.pouf[0],v=>{const [X,z]=P.pouf;G.ombre(v,place(z),recule(X),.42,.34);sur(v,'pouf',X-.3,z,0,.72,{t:.43});rond(v,X,z,.45,.36,VELOURS);});
    // Le grand miroir : de biais, son verre renvoie surtout la lumière des vitrines.
    const [r0,r1,rz]=P.miroir;
    met(r0,v=>{const p=place(rz+.02),l=[[r0+.05,.09],[r0+.05,1.66],[r0+.16,1.93],[r0+.43,2.03],[r1-.16,1.93],[r1-.05,1.66],[r1-.05,.09]].map(([X,h])=>[p,h,recule(X)]);if(v.eye<G.monde(p))return;G.trace(v,l,teinte(v,[206,196,192],.94));G.trace(v,[l[1],l[2],l[3],[p,.7,recule(r0+.6)],[p,.35,recule(r0+.3)]],'rgba(255,250,242,.34)');flanc(v,'miroir',rz,r0,r1,0,2.15,{ombre:0});});
    // Les trois costumes du festival sur leur barre, et leur plaque.
    met(4.5,v=>{G.barre(v,[[place(2.92),2.04,recule(4.42)],[place(2.92),2.04,recule(6.16)]],teinte(v,LAITON),.034);flanc(v,'fete',3.13,4.85,5.75,2.24,.236,{ombre:0,net:false});for(const [nom,X,z] of [...P.costumes].reverse()){const n='cintre-'+nom,l=large(n,1.56);flanc(v,n,z,X-l/2,X+l/2,.53,1.56,{ombre:.04,net:false});}});
    // L'étagère : la commode, puis les tablettes entre leurs montants de laiton.
    const [e0,e1,ez,ep]=P.etagere;
    met(e0,v=>{
      flanc(v,'commode',ez,e0,e1,0,.62,{ombre:.06});G.plat(v,place(P.Z),P.Z-ez,.62,recule(e0),recule(e1),teinte(v,CLAIR));G.face(v,place(P.Z),0,P.Z-ez,.62,recule(e0),teinte(v,NOYER));
      for(const [h,choses] of [[.62,[['ballerines',4.08,.27],['escarpins',3.7,.27]]],[.92,[['jeans',4.12,.38],['pulls',3.7,.38]]],[1.3,[['sac-rose',4.1,.31],['mocassins',3.68,.27]]],[1.7,[['boites-chaussures',4.12,.35],['pulls-creme',3.7,.38]]],[2.08,[['boites-chapeau',3.74,.34]]]])tablette(v,e0,e1-e0,h,ez,choses);
      for(const X of [e1-.02,e0+.02])for(const z of [ez,ep])G.barre(v,[[place(z),.62,recule(X)],[place(z),2.12,recule(X)]],teinte(v,LAITON),.028);
    });
    // Les robes de printemps, par la tranche.
    const [f0,f1]=P.robes;
    met(f0,v=>{for(const [nom,X] of [['croquis2',2.92],['croquis1',2.32]])flanc(v,nom,3.15,X,X+.38,2.42,haute(nom,.38),{ombre:0,net:false});tablette(v,f0-.08,f1-f0+.16,1.94,2.86,[['sac-camel',3.06,.31],['chapeau',2.68,.37],['sac-blanc',2.28,.31]]);
      const t=haute('robes',f1-f0);G.barre(v,[[place(2.78),1.66,recule(f0-.08)],[place(2.78),1.66,recule(f1+.08)]],teinte(v,LAITON),.032);flanc(v,'robes',2.98,f0,f1,1.71-t,t,{ombre:.12,net:false});flanc(v,'robes',2.78,f0,f1,1.71-t,t,{ombre:.04,net:false});});
    met(P.buste[0],v=>{const [X,z]=P.buste;G.ombre(v,place(z),recule(X),.24,.3);sur(v,'buste',X,z,0,1.72*large('buste',1)*.82,{t:1.72});});
    met(P.cerisier[0],v=>{const [X,z]=P.cerisier;G.ombre(v,place(z),recule(X),.3,.3);sur(v,'cerisier',X,z,0,1.24);});
    // La table de présentation, au milieu.
    const [t0,t1,tz,tp]=P.table;
    met(t0,v=>{
      const g=place(tp),l=tp-tz;G.ombre(v,place((tz+tp)/2),recule((t0+t1)/2),.5,.36);
      for(const X of [t1-.05,t0+.05])for(const x of [g+.04,g+l-.04])G.barre(v,[[x,0,recule(X)],[x,.74,recule(X)]],teinte(v,LAITON),.045);G.plat(v,g+.03,l-.06,.36,recule(t0+.04),recule(t1-.04),teinte(v,NOYER,1.05));sur(v,'panier',t0+.36,(tz+tp)/2,.37,.34);
      G.plat(v,g-.03,l+.06,.78,recule(t0-.03),recule(t1+.03),teinte(v,CLAIR));G.face(v,g-.03,.74,l+.06,.04,recule(t0-.03),teinte(v,NOYER));
      sur(v,'bijoux',t1-.2,tp-.14,.78,.24);sur(v,'pulls',t0+.7,tp-.2,.78,.38);sur(v,'pulls-creme',t0+.3,tz+.18,.78,.36);sur(v,'foulards',t0+.16,tp-.18,.78,.32);
    });
    for(const [X,z,h] of P.GLOBES)met(X,v=>lampe(v,'globe',X,z,h,.36));
    for(const [X,z,h] of P.SPOTS)met(X+.001,v=>{sur(v,'spot',X,z,h,.14);G.eclaire(v,place(z),h+.01,recule(X),.22,'#fff0d2',.6);});
    // La vitrine de gauche : l'estrade et les trois costumes du festival, face à la rue.
    const [s0,s1,sz,sp]=P.estrade,podium=(v,g,l,flancs)=>{G.plat(v,g,l,.14,recule(s0),recule(s1),teinte(v,CLAIR));G.pose(v,A,'estrade',g,0,recule(s0),l,{t:.14,part:[0,min(1,l/2.36)]});if(flancs&&v.eye>G.monde(g+l))G.trace(v,[[g+l,0,recule(s0)],[g+l,0,recule(s1)],[g+l,.14,recule(s1)],[g+l,.14,recule(s0)]],teinte(v,NOYER,.8));};
    met(s1,v=>{podium(v,place(sp),sp-sz,true);podium(v,B.X+4.22,DROITE-4.28,false);});
    for(const [nom,X,z] of P.mannequins)met(X,v=>{const n='face-'+nom;G.ombre(v,place(z),recule(X),.36,.32,.14);sur(v,n,X,z,.14,(nom==='couleurs'?1.7:1.62)*large(n,1));G.eclaire(v,place(z),1.3,recule(X-.2),.85,'#ffe6c4',.14+.12*v.h.ombre);});
    // La vitrine de droite : les tenues de tous les jours.
    for(const [nom,u,X] of [['mannequin3',4.68,.7],['mannequin2',5.32,1],['mannequin4',5.96,.7]])met(X,v=>{const l=KoreaGrandeRue.mesures[nom]?.[0]||.58;G.ombre(v,B.X+u,recule(X),.26,.3,.14);G.pose(v,'mode',nom,B.X+u-l/2,.14,recule(X),l,{t:1.7});});
    // Le long du mur de droite : les manteaux, puis l'escalier qui monte à l'étage. Deux personnes regardent les vêtements.
    const [m0,m1]=MANTEAUX,mz=P.AXE-DROITE+.32;
    met(m0,v=>{const t=haute('manteaux',m1-m0);G.barre(v,[[place(mz),1.6,recule(m0-.1)],[place(mz),1.6,recule(m1+.1)]],teinte(v,LAITON),.032);flanc(v,'manteaux',mz-.16,m0,m1,1.65-t,t,{face:-1,ombre:.12,net:false});flanc(v,'manteaux',mz,m0,m1,1.65-t,t,{face:-1,ombre:.04,net:false});
      for(const X of [m0-.08,m1+.08])G.barre(v,[[place(mz),1.6,recule(X)],[B.X+DROITE,1.6,recule(X)]],teinte(v,LAITON,.8),.028);});
    met(2.45,v=>{if(ouvert(v))debout(v,'cliente',2.45,P.AXE-5.55);});met(3.6,v=>{if(ouvert(v))debout(v,'client',3.6,P.AXE-4.72,{miroir:true});});
    const S=ESCALIER,g=B.X+S.u,d=B.X+DROITE;
    met(S.X+.01,v=>{
      const q=i=>recule(S.X+i*S.long),fin=S.marches;G.plat(v,g,d-g,P.C-.002,q(8),q(fin),teinte(v,[96,78,80]));
      if(v.eye<G.monde(g)){G.trace(v,[[g,0,q(0)],[g,P.C,q(fin)],[g,0,q(fin)]],teinte(v,PLATRE,.86));G.trace(v,[[g,0,q(.4)],[g,.13,q(.8)],[g,.13,q(fin)],[g,0,q(fin)]],teinte(v,NOYER,.9));}
      for(let i=fin-1;i>=0;i--){const h=i*S.haut;if(h+S.haut<G.OEIL)G.plat(v,g,d-g,h+S.haut,q(i),q(i+1),teinte(v,CLAIR,1.02));G.face(v,g,h,d-g,S.haut,q(i),teinte(v,PLATRE,i%2?.9:.86));G.face(v,g,h+S.haut-.03,d-g,.03,q(i)-.02,teinte(v,CLAIR,1.08));}
      const fer=teinte(v,ACIER,1.1);for(let i=0;i<=12;i+=2)G.barre(v,[[g+.04,i*S.haut,q(i)],[g+.04,i*S.haut+.92,q(i)]],fer,.026);G.barre(v,[[g+.04,.92,q(0)],[g+.04,12*S.haut+.92,q(12)]],teinte(v,LAITON),.045);
    });
  }
  // Les montants, le seuil et le haut de la devanture, en acier : au nu de la façade, avec leur épaisseur.
  function cadre(v,t){
    prend(t);const {FACADE:{mur:e,loin:[g],pres:[,d]}}=P,acier=teinte(v,ACIER),clair=teinte(v,ACIER,1.45),noir=teinte(v,ACIER,.62),bas=.17,haut=2.85;
    for(const [u0,u1] of [[g,P.FACADE.porte[0]],[P.FACADE.porte[1],d]]){G.plat(v,B.X+u0,u1-u0,bas,-.02,e,teinte(v,ACIER,1.2));G.face(v,B.X+u0,0,u1-u0,bas,-.02,acier);G.face(v,B.X+u0,bas-.015,u1-u0,.015,-.022,clair);}
    for(const u of [2.66,4.09]){const X=B.X+u,p=v.eye>G.monde(X+.045)?X+.045:v.eye<G.monde(X)?X:null;if(p!==null)G.trace(v,[[p,0,0],[p,0,e],[p,haut,e],[p,haut,0]],noir);G.face(v,X,0,.045,haut,0,acier);G.face(v,X,0,.01,haut,-.002,clair);}
    G.plat(v,B.X+g,d-g,haut,0,e,noir);
  }

  window.KoreaStyleRue=Object.assign(KoreaVitrine({id:'fashion',atlas:'style-salle',piece:()=>window.KoreaStyle,haut:2.85,encres:{laiton:LAITON,cadre:ACIER,sombre:SOMBRE,seuil:[150,146,146]},ombre:[.3,.18,.2],
    colle:{nom:'cintre',h:1.02,t:.36,marge:.07},coque,meuble,cadre,vivants:v=>'/'+[la(),ouvert(v)]}),{DROITE,MANTEAUX,ESCALIER});
})();
