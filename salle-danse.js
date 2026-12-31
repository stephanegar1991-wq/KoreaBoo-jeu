// Dream Dance Studio en volume : la salle de répétition et la même salle vue de la rue, bâties par boutique-volume.js. Les dessins viennent de Tests/planches-boutiques.cjs.
// Le bâtiment blanc a une large devanture bleu nuit, la porte automatique au milieu.
// Le long du mur, le grand miroir : on y voit la salle elle-même, les casiers du mur d'en face, la troupe et Hana. Les six danseuses répètent devant lui, chacune à sa place (TROUPE).
(() => {
  'use strict';
  const Z=3.42,C=3.35,HAUT=2.89,AXE=3.6635,L=11.4;
  const SPOTS=[[1.3,1.7,3.3,.6],[3,1.7,3.3,.6],[4.7,1.7,3.3,.6],[6.4,1.7,3.3,.6],[8.1,1.7,3.3,.6],[9.8,1.7,3.3,.6]],AMPOULES=[[10.95,3.05,1.3,.5]];
  const BLOND=[222,180,124],BOIS=[166,116,74],NUIT=[44,58,98],LAITON=[222,176,100];
  // Le miroir : [bord gauche, bord droit, bas, haut, profondeur].
  const MIROIR=[1.95,8.95,.34,2.52,3.34];
  // Les danseuses, sur deux rangs : [X, profondeur]. X suit la place de chacune dans studio.js.
  const TROUPE={'seo-jin':[2.166,1.5],'na-ri':[3.648,2.02],'ji-won':[5.13,1.5],'so-yeon':[6.612,2.02],'hye-jin':[8.094,1.5],'yu-jin':[9.576,2.02]};
  KoreaBoutique({id:'arcade',nom:'KoreaSalleDanse',dossier:'danse',dessins:window.PlanchesDanse,L,Z,C,AXE,DROITE:6.98,
    FACADE:{loin:[.418,2.89,.22,HAUT],porte:[2.927,4.4,0,HAUT],pres:[4.44,6.9,.22,HAUT],mur:.14},PORTE:{haut:2.36,rail:.05,battant:.8,course:.68,coffre:[1.49,.28,.14],verre:[.05,.12,2.28]},
    SPOTS,AMPOULES,projecteur:'projecteur',poli:.14,dalle:false,pas:.26,plan:{MIROIR,TROUPE},eclat:[255,214,164],
    encres:{cadre:[42,56,96],montant:[[120,138,184],[62,80,128]],seuil:[186,180,176],laiton:LAITON,sombre:[52,56,78],sol:[222,174,120],plafond:[240,234,224],plateau:BLOND,tranche:BOIS,fond:[236,226,210],joint:'rgba(120,78,46,.26)',fondu:'70,60,86',lueur:'#ffe6c2'},ombre:[.28,.26,.24],
    staff:TROUPE['seo-jin'],cibles:Object.fromEntries(Object.entries(TROUPE).map(([n,[X,z]])=>[n,{X,signe:[X,1.8,z]}])),
    porte2:{nom:'vestiaire',z:[-.5,.5]},panneaux:[{nom:'p2',z:[-.4,.4],h:2.3},{nom:'prive',z:[2.26,2.68],h:2.28}],
    // Les tuyaux apparents et le rail des lampes, du fond vers nous.
    solEnPlus(v,{P,teinte}){for(const [z,h,e,r] of [[2.75,3.16,.13,[214,206,194]],[2.42,3.22,.07,LAITON],[1.7,3.32,.045,[70,60,58]]])P.barre(v,[[.02,h,z],[L-.02,h,z]],teinte(v,r),e);},
    rueEnPlus(v,r){for(const [z,h,e,encre] of [[2.75,3.16,.13,[214,206,194]],[2.42,3.22,.07,LAITON],[1.7,3.32,.045,[70,60,58]]])r.G.barre(v,[[r.place(z),h,r.recule(.05)],[r.place(z),h,r.recule(L)]],r.teinte(v,encre),e*.8);},
    meubles({bloc,objet,mural,etagere,pend,libre,met,rue,P,D,E,PLAN:{FACADE},DROIT,ici,haute,dim,teinte}){
      objet('ficus',{X:.62,z:2.75});mural('affiche1',{X:1.02,h:1.62,l:.54});objet('enceinte',{X:1.64,z:2.72});
      // --- Le grand miroir ---
      const [a,b,h0,h1,z]=MIROIR;
      met(z,v=>{
        const {c}=v,{vu,pied,trace,plat,pose,pan,barre,face,eclaire,teinte:t}=P;
        P.glace(v,{X0:a,X1:b,h0,h1,z,trou:c=>c.rect(vu(a,z,v.eye),pied(h1,z),vu(b,z,v.eye)-vu(a,z,v.eye),pied(h0,z)-pied(h1,z)),decor:derriere=>{
          // Le côté de la salle que l'on ne voit que là : le parquet, le mur des casiers, la devanture à gauche et le mur du bout à droite.
          const fond=derriere(DROIT),y0=pied(0,z),y1=pied(0,fond),bois=c.createLinearGradient(0,y1,0,y0);bois.addColorStop(0,t(v,[204,156,106],.9));bois.addColorStop(1,t(v,[222,176,122]));plat(v,-.2,L+.4,0,z,fond,bois);plat(v,-.2,L+.4,C,z,fond,t(v,[240,234,224]));
          c.strokeStyle=t(v,[140,94,58]);c.lineWidth=1;c.globalAlpha=.45;c.beginPath();for(let q=z+.1;q<fond;q+=.26){const y=pied(0,q);c.moveTo(vu(0,q,v.eye),y);c.lineTo(vu(L,q,v.eye),y);}c.stroke();c.globalAlpha=1;
          for(const n of [0,1])pose(v,'murs','mur'+n,n*5.7,0,fond,5.705,{t:C});
          trace(v,[[0,0,z],[0,C,z],[0,C,fond],[0,0,fond]],t(v,[232,222,206],.92));trace(v,[[L,0,z],[L,C,z],[L,C,fond],[L,0,fond]],t(v,[232,222,206],.86));
          const jour=P.encre(P.ciel(v.l),.35+.6*v.jour);for(const o of [FACADE.loin,FACADE.porte,FACADE.pres]){const p=derriere(D.zDe(o[1])),q=derriere(D.zDe(o[0]));trace(v,[[.01,o[2],p],[.01,o[3],p],[.01,o[3],q],[.01,o[2],q]],t(v,E.cadre));trace(v,[[.012,o[2]+.07,p+.06],[.012,o[3]-.07,p+.06],[.012,o[3]-.07,q-.06],[.012,o[2]+.07,q-.06]],jour);}
          pan(v,'murs','vestiaire',[L-.01,L-.01],0,derriere(.5),derriere(-.5),2.2,{face:-1,ombre:.08});
          for(const [n,X,h,p] of EN_FACE)ici(v,n,X,h,derriere(DROIT+p));
        }});
        // Son cadre de laiton, les joints entre les glaces, et la double barre tenue devant.
        const x=(X,h,l,q,f=1)=>face(v,X,h,l,q,z-.004,t(v,LAITON,f));for(const X of [a+1.75,a+3.5,a+5.25])x(X-.006,h0,.012,h1-h0,.9);
        x(a-.05,h0-.05,b-a+.1,.05,.95);x(a-.05,h1,b-a+.1,.05,1.08);x(a-.05,h0,.05,h1-h0);x(b,h0,.05,h1-h0,.86);
        const q=z-.2;for(const h of [.78,1.04]){barre(v,[[a+.1,h-.02,q],[b-.1,h-.02,q]],t(v,LAITON,.6),.05);barre(v,[[a+.1,h,q],[b-.1,h,q]],t(v,LAITON,1.1),.036);}
        for(let X=a+.45;X<b;X+=1.52){barre(v,[[X,.72,q],[X,1.1,q]],t(v,LAITON,.9),.034);barre(v,[[X,.9,q],[X,.9,z]],t(v,LAITON,.8),.028);}
      });
      // Vu de la rue, le miroir est presque de profil : il ne renvoie que la clarté de la salle.
      rue(b,(v,r)=>{
        const {G}=r,{c}=v,p=r.place(z),q0=r.recule(a),q1=r.recule(b),x0=G.vu(p,q0,v.eye),x1=G.vu(p,q1,v.eye),g=c.createLinearGradient(x0,0,x1,0);for(const [at,e,f] of [[0,[212,218,222],1],[.35,[236,226,208],1.02],[.55,[206,204,206],1],[.8,[232,214,188],1],[1,[214,206,200],.96]])g.addColorStop(at,r.teinte(v,e,f));
        G.trace(v,[[p,h0,q0],[p,h0,q1],[p,h1,q1],[p,h1,q0]],g);for(const h of [h0,h1])G.barre(v,[[p,h,q0],[p,h,q1]],r.teinte(v,LAITON),.05);for(const q of [q0,q1])G.barre(v,[[p,h0,q],[p,h1,q]],r.teinte(v,LAITON),.05);
        for(const h of [.78,1.04])G.barre(v,[[r.place(z-.2),h,q0],[r.place(z-.2),h,q1]],r.teinte(v,LAITON,1.08),.036);
      });
      // Après le miroir : l'autre enceinte, la musique, les serviettes et les coupes gagnées par le studio.
      objet('enceinte',{X:9.36,z:2.72});bloc('etagere',{X:9.75,z:3.06,p:.34}).sur('radio',{x:.24,d:.16}).sur('gourdes',{x:.62,d:.16});bloc('ampli',{X:10.68,z:2.96,p:.44,plateau:null,tranche:[34,34,42]}).sur('lampe',{x:.31,d:.2,lueur:[.22,.6,'#ffe2b0',.5]});
      etagere({X:9.72,l:1.55,h:1.86,p:.26,choses:[['trophees',10.24],['carnets',11,.28]]});mural('affiche2',{X:9.98,h:2.36,l:.5});mural('affiche3',{X:10.98,h:2.36,l:.5});mural('horloge',{X:10.48,h:2.52,contour:'rond'});
      mural('nom',{X:5.45,h:2.72,ep:.05,lueur:[0,.9,'#ffe6bc',.26]});for(const [n,X,l] of [['touffe',1.2,.42],['lierre',9.05,.8]])pend(n,{X,z:3.2,haut:3.14,l});
      // --- Le mur d'en face, que l'on ne voit que de la rue et dans le miroir : [dessin, X, hauteur, distance au mur] ---
      const EN_FACE=[['affiche3',1.35,1.45,.03],['planning',2.5,1.4,.03],['photos',3.6,1.7,.03],['mot',2.5,2.4,.03],['casiers',4.9,0,.45],['casiers',6.72,0,.45],['affiche1',8.05,1.45,.03],['affiche2',8.8,1.45,.03],['banc',2.7,0,.5],['chaussures',2.6,0,.62],['sacs',5.2,1.87,.4],['portant',8.5,0,.5],['fontaine',9.6,0,.4],['tapis',10.3,0,.45]];
      for(const [n,X,h,p] of EN_FACE)if(n==='casiers')bloc('casiers',{X:X-.9,z:DROIT+p,p,plateau:null,tranche:NUIT,droite:true});else if(p<.1)mural(n,{X,h,droite:true});else objet(n,{X,z:DROIT+p,h,droite:true});
    },
    vivants:()=>window.DreamStudio?.resources[0].naturalWidth?'':'-',
    extra:{salle:{troupe:TROUPE},
      // Vue de la rue, la troupe répète aux mêmes places.
      rue(r){
        const S=window.DreamStudio;if(!S)return;
        for(const d of S.dancers){const [X,z]=TROUPE[d.id];r.met(X,v=>{if(window.KoreaFete?.parti?.('troupe'))return;const {G}=r,q=r.recule(X),e=G.k(q)*G.METRE;G.ombre(v,r.place(z),q,.3,.3);S.draw(v.c,d,G.vu(r.place(z),q,v.eye),G.pied(0,q),1.58*e,null,{dir:X<5.5?1:-1});});}
      }}
    });
})();
