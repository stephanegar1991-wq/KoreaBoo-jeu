// Sodam Residence en volume : le couloir et le même couloir vu de la rue, bâtis par boutique-volume.js d'après les décors de Nadia. Les dessins viennent de Tests/planches-quartier.cjs.
// Le mur du couloir est à MUR. Derrière lui s'ouvrent quatre renfoncements, jusqu'à Z : l'accueil de Minseo, le bas de l'escalier, la petite cuisine commune, la buanderie.
// Le long du couloir, depuis la rue : l'accueil, les chambres 102, 103 et 104 (celle de Hana), l'escalier, la cuisine, la buanderie, puis la porte de secours au bout.
(() => {
  'use strict';
  const {min,floor}=Math;
  const Z=2.95,C=2.55,AXE=2.975,SOL=.51,L=17.7,MUR=1.8;
  const SPOTS=[[1.5,.5,2.55,.9],[4.2,.5,2.55,.9],[6.9,.5,2.55,.9],[9.6,.5,2.55,.9],[12.3,.5,2.55,.9],[15,.5,2.55,.9]],GLOBES=[[13.93,2.26,1.5,.6]];
  const AMPOULES=[[2.5,2.36,2.05,.7],[5.8,1.7,1.75,.45],[7.7,1.7,1.75,.45],[11.9,2.36,2.05,.7],[16.1,2.36,2.05,.7],[1.75,2.12,1.2,.3]];
  const ACAJOU=[124,66,42],CLAIR=[168,98,62],BRUN=[72,44,36],LAITON=[212,168,96],ROSE=[240,196,168],INOX=[150,158,168],CREME=[236,226,210];
  // Chaque ouverture du mur : [bord gauche, bord droit, hauteur]. PORTES : les chambres, par leur milieu.
  const VIDES=[[1.2,3.92,2.13],[9.6,10.58,2.1],[10.86,14.62,2.13],[14.86,17.48,2.13]],PORTES={102:4.83,103:6.76,104:8.64};
  // Ce qui reste du mur : [de, à, bas, haut].
  const PLEINS=[],SUR=[];let x=0;for(const [a,b,h] of VIDES){PLEINS.push([x,a,0,C]);SUR.push([a,b,h,C]);x=b;}PLEINS.push([x,L,0,C]);
  // La fenêtre de la cuisine donne sur le parc : [gauche, droite, bas, haut]. face : l'endroit du parc que l'on a devant soi.
  const FENETRE=[13.42,14.44,1.04,1.94],FACE=2146;
  // Un morceau du mur du couloir, pris dans le dessin du long mur, sans jamais l'étirer.
  const morceaux=(a,b,h0,h1)=>{const l=[];for(let q=a;q<b-.001;){const n=floor(q/5.7+1e-6),f=min(b,(n+1)*5.7);l.push(['mur'+n,q,f,{part:[(q-n*5.7)/5.7,(f-n*5.7)/5.7],rang:[1-h1/C,1-h0/C]}]);q=f;}return l;};
  const salle=KoreaBoutique({id:'gosiwon',nom:'KoreaSalleSodam',quartier:'calme',sol:SOL,dossier:'sodam',dessins:window.PlanchesSodam,vendeur:'minseo',L,Z,C,AXE,DROITE:4.075,
    FACADE:{porte:[2.07,3.88,0,2.2],mur:.24},PORTE:{haut:2.2,rail:.05,battant:.94,course:.82,coffre:[1.78,.13,.12],verre:[.09,.12,2.07]},colle:{nom:'decal',h:1,t:.33,marge:.2},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.6,rayon:.7,balance:.003},projecteur:'projecteur',poli:.2,dalle:false,pas:.14,plan:{MUR,VIDES,PORTES,FENETRE},eclat:[255,206,146],boutNu:true,
    encres:{cadre:BRUN,montant:[[128,84,62],[72,44,36]],seuil:[186,166,150],laiton:LAITON,sombre:[66,36,28],sol:[146,82,54],plafond:[238,204,180],plateau:CLAIR,tranche:ACAJOU,fond:ROSE,bas:ACAJOU,joint:'rgba(60,26,18,.3)',fondu:'70,34,28',lueur:'#ffcf94'},ombre:[.3,.18,.16],
    staff:[2.3,2.7],
    cibles:{porte:{X:PORTES[104],zone:[PORTES[104]-.46,PORTES[104]+.46,0,2.06,MUR],signe:[PORTES[104],1.98,MUR]}},
    porte2:{nom:'p2porte',z:[-.5,.5]},panneaux:[{nom:'p2',z:[-.4,.4],h:2.16},{nom:'sortie',z:[.6,1.02],h:1.96}],
    gens:[['client-dos',7.4,.7],['client-profil',12.2,.4]],
    meubles({bloc,objet,mural,etagere,pend,libre,dedans,rue,met,P,OU,dim,E}){
      const {vu,pied,trace,plat,face,pose,pan,boite,teinte,eclaire,monde}=P;
      // --- Le mur du couloir et ses ouvertures ---
      met(Z-.001,v=>{
        for(const [a,b,h] of VIDES){
          const part=[0,(Z-MUR)/5.7],rang=[1-h/C,1];
          pan(v,'murs','mur0',[a,a],0,MUR,Z,h,{part,rang,ombre:.12});pan(v,'murs','mur0',[b,b],0,MUR,Z,h,{part,rang,face:-1,ombre:.12});
          plat(v,a,b-a,h,MUR,Z,teinte(v,E.plafond,.86));
        }
      });
      met(MUR+.004,v=>{
        // Le mur passe devant ses renfoncements : leur bord est plus sombre.
        const {c}=v,n=.3;for(const [a,b,h] of VIDES){const y0=pied(h,MUR),y1=pied(0,MUR),l=.22*P.METRE*P.k(MUR);for(const [X,s] of [[a,1],[b,-1]]){const x=vu(X,MUR,v.eye),g=c.createLinearGradient(x,0,x+s*l,0);g.addColorStop(0,`rgba(44,20,22,${n})`);g.addColorStop(1,'rgba(44,20,22,0)');c.fillStyle=g;c.fillRect(Math.min(x,x+s*l),y0,l,y1-y0);}
          const g=c.createLinearGradient(0,y0,0,y0+l);g.addColorStop(0,`rgba(44,20,22,${n})`);g.addColorStop(1,'rgba(44,20,22,0)');c.fillStyle=g;c.fillRect(vu(a,MUR,v.eye),y0,vu(b,MUR,v.eye)-vu(a,MUR,v.eye),l);}
        for(const [a,b,h0,h1] of [...PLEINS,...SUR])for(const [n,p,q,o] of morceaux(a,b,h0,h1))pose(v,'murs',n,p,h0,MUR,q-p+.02,{t:h1-h0,...o});
        P.socle(v,0,L,MUR,.24,.3);
      });
      // Les cadres d'acajou, qui avancent un peu dans le couloir.
      const cadre=(a,b,h,l=.09,encre=ACAJOU)=>libre(MUR-.035,(a+b)/2,v=>{
        for(const X of [a-l,b])boite(v,{X,l,h:0,t:h,z:MUR-.035,p:.035,flanc:encre});boite(v,{X:a-l-.015,l:b-a+2*l+.03,h,t:l,z:MUR-.045,p:.045,flanc:encre});
      },(v,r)=>{const q=r.place(MUR),e=r.place(MUR-.035);for(const X of [b,a-l])r.G.trace(v,[[e,0,r.recule(X)],[e,0,r.recule(X+l)],[e,h,r.recule(X+l)],[e,h,r.recule(X)]],r.teinte(v,encre));r.G.trace(v,[[e,h,r.recule(a-l)],[e,h,r.recule(b+l)],[e,h+l,r.recule(b+l)],[e,h+l,r.recule(a-l)]],r.teinte(v,encre));r.G.face(v,q,0,e-q,h+l,r.recule(a-l),r.teinte(v,encre,.8));});
      for(const [i,[a,b,h]] of VIDES.entries())cadre(a,b,h,.08,i===1?INOX:ACAJOU);
      // Vu de la rue : le fond de chaque renfoncement d'abord, puis ce qu'il contient, puis le mur qui le cache.
      for(const [a,b,h] of VIDES){rue(b+.02,(v,r)=>r.G.pose(v,r.A,'mur0',r.place(Z),0,r.recule(b),Z-MUR,{t:h,part:[0,(Z-MUR)/5.7],rang:[1-h/C,1]}));}
      for(const [a,b,h0,h1] of SUR)rue(a+.004,(v,r)=>{for(const [n,p,q,o] of morceaux(a,b,h0,h1).reverse())r.flanc(v,n,MUR,p,q,h0,h1-h0,{ombre:.04,...o});});
      for(const [a,b,h0,h1] of PLEINS)rue(b+.003,(v,r)=>{for(const [n,p,q,o] of morceaux(a,b,h0,h1).reverse())r.flanc(v,n,MUR,p,q,h0,h1-h0,{ombre:.04,...o});});

      // --- L'accueil de Minseo ---
      mural('liege',{X:1.76,h:1.08});mural('courrier',{X:2.74,h:1.08,ep:.12});etagere({X:1.42,l:1.7,h:1.76,p:.24,choses:[['plante-pot',1.62,.26],['paniers',2.02,.42],['plante-pot',2.42,.26],['retombante',2.86,.3]]});
      bloc('comptoir',{X:1.24,l:2.02,z:1.94,p:.5}).sur('bouquet',{x:.2,d:.26}).sur('lampe',{x:.5,d:.2,lueur:[.22,.4,'#ffdba6',.5]}).sur('caisse',{x:.98,d:.2}).sur('crayons',{x:1.36,d:.16}).sur('registre',{x:1.5,d:.34}).sur('plante-pot',{x:1.8,d:.26,l:.3});
      libre(1.932,2.25,v=>P.pose(v,OU.nom,'nom',1.82,.42,1.932,.86,{t:.3}),(v,r)=>r.flanc(v,'nom',1.932,1.82,2.68,.42,.3,{ombre:0}));
      bloc('chaussures',{X:3.28,l:.6,z:2.6,p:.34,plateau:null}).sur('plante-pot',{x:.3,d:.16,l:.32});mural('herbier',{X:3.58,h:1.5});

      // --- Le couloir : les trois chambres, ce qui est posé entre elles ---
      for(const [n,X] of Object.entries(PORTES)){cadre(X-.43,X+.43,2.02,.08);mural('chambre',{X,h:0,l:.86,t:2.02,ep:.012,contour:false,fond:MUR});mural('n'+n,{X:X+.02,h:1.5,ep:.03,contour:false,fond:MUR});}
      mural('lune',{X:PORTES[104]+.02,h:1.16,ep:.04,contour:false,fond:MUR});
      mural('interphone',{X:4.12,h:1.2,fond:MUR});objet('parapluies',{X:4.12,z:1.62});
      for(const [X,n] of [[5.8,'cadre1'],[7.7,'cadre2']]){mural('applique',{X,h:1.7,ep:.1,contour:false,fond:MUR,lueur:[0,.55,'#ffcf8c',.5]});mural(n,{X,h:1.08,fond:MUR});}
      bloc('gueridon',{X:5.63,z:1.44,p:.3,plateau:null,cote:'gueridon',pattes:{x:[[.05,.18],[.82,.96]],haut:.09,encre:ACAJOU,e:.04}}).sur('plante-pot',{x:.17,d:.14,l:.36});objet('vase',{X:7.7,z:1.54});
      mural('extincteur',{X:9.32,h:.72,ep:.12,contour:false,fond:MUR});

      // --- L'escalier de l'étage : ses vraies marches montent derrière la vitre de la porte ---
      libre(Z-.01,10.09,v=>{const {c}=v,g=vu(9.6,MUR,v.eye),y=pied(2.1,MUR);c.save();c.beginPath();c.rect(g,y,vu(10.58,MUR,v.eye)-g,pied(0,MUR)-y);c.clip();for(let i=7;i>=0;i--){const h=(i+1)*.17,z=MUR+.12+i*.125;face(v,9.6,h-.17,.98,.17,z,teinte(v,[196,188,180],.98-.05*i));face(v,9.6,h-.025,.98,.025,z-.003,teinte(v,[132,132,138],1-.04*i));if(h<P.OEIL)plat(v,9.6,.98,h,z,z+.125,teinte(v,[214,206,196],.94-.04*i));}eclaire(v,10.09,1.9,2.36,.6,'#ffdca8',.35*v.lampes);c.restore();});
      libre(MUR-.002,10.09,v=>pose(v,OU['porte-escalier'],'porte-escalier',9.6,0,MUR-.002,.98,{t:2.1}),(v,r)=>r.flanc(v,'porte-escalier',MUR-.002,9.6,10.58,0,2.1,{ombre:.05,net:false}));
      libre(MUR-.012,10.09,v=>pose(v,OU.etages,'etages',9.93,1.42,MUR-.012,.32,{t:.28}));

      // --- La cuisine commune ---
      dedans(()=>{met(Z-.004,v=>{const [a,b,h0,h1]=FENETRE,x=vu(a,Z,v.eye),y=pied(h1,Z);if(P.loin(v,x,vu(b,Z,v.eye)))return;
        KoreaSodam.vue(v.c,{oeil:pied(P.OEIL,Z),metre:P.METRE*P.k(Z),recul:P.REGLE.recul+Z},[x,y,vu(b,Z,v.eye),pied(h0,Z)],FACE,v.eye,v.l,v.t);
        for(const [X,l] of [[a-.07,.07],[(a+b)/2-.03,.06],[b,.07]])face(v,X,h0,l,h1-h0,Z-.005,teinte(v,BRUN,1.05));eclaire(v,(a+b)/2,1.5,Z-.1,.9,'#e4eeff',.22*v.jour);
      });met(Z-.03,v=>{const [a,b,h0,h1]=FENETRE;boite(v,{X:a-.12,l:b-a+.24,h:h1,t:.08,z:Z-.04,p:.04,flanc:ACAJOU});boite(v,{X:a-.12,l:b-a+.24,h:h0-.07,t:.07,z:Z-.09,p:.09,flanc:ACAJOU,dessus:CLAIR});},13.93);
        mural('store',{X:13.93,h:1.64,l:1.04,ep:.05,contour:false});});
      bloc('fontaine',{X:10.92,z:2.59,p:.34,plateau:null,tranche:CREME});mural('credence',{X:11.9,h:.9,ep:.02,contour:false});
      bloc('cuisine',{X:11.3,z:2.35,p:.58,plateau:[240,230,212],tranche:[198,150,100]}).sur('planche',{x:.16,d:.34}).sur('evier',{x:.44,d:.36}).sur('flacons',{x:.7,d:.38}).sur('cuiseur',{x:.98,d:.3});
      etagere({X:11.34,l:1.12,h:1.56,p:.26,choses:[['bols',11.9]],lueur:[-.05,.5,'#ffe0b0',.4]});etagere({X:11.34,l:1.12,h:1.84,p:.26,choses:[['retombante',11.52,.3],['bocaux',11.98,.46]]});
      bloc('frigo',{X:12.52,z:2.27,p:.66,plateau:null,tranche:INOX}).sur('boites-bois',{x:.36,d:.3});
      objet('chaise-g',{X:13.5,z:2.36});objet('chaise-d',{X:14.36,z:2.36});objet('table',{X:13.93,z:2.26,l:.86,rond:[.43,ACAJOU,CLAIR]});objet('fleurs-table',{X:13.93,z:2.26,h:.75,l:.34,devant:.02});
      mural('mot',{X:12.74,h:2.215,l:.86,ep:.02,contour:false,fond:MUR});

      // --- La buanderie ---
      objet('desserte',{X:15.16,z:2.58});objet('serviettes',{X:15.16,z:2.6,h:.845,devant:.01});
      bloc('machine',{X:15.46,z:2.34,p:.6,plateau:null,tranche:CREME});bloc('machine',{X:16.14,z:2.34,p:.6,plateau:null,tranche:CREME}).sur('linge',{x:.33,d:.3});bloc('tri',{X:16.84,z:2.58,p:.34,plateau:null,tranche:CREME});
      etagere({X:15.02,l:1.7,h:1.3,p:.26,choses:[['bocaux',15.7],['flacons',16.3]]});etagere({X:15.02,l:1.7,h:1.66,p:.26,choses:[['retombante',15.2,.32],['paniers',15.86,.5]]});mural('niche',{X:17.12,h:1.38,l:.58,ep:.16});mural('serviette',{X:17.12,h:.82,ep:.05,contour:false});

      // Les petites lampes rondes au plafond des renfoncements, le détecteur de fumée.
      for(const X of [1.8,2.56,3.32,11.6,12.8,15.4,16.2,17])libre(2.36,X,v=>{const x=vu(X,2.36,v.eye),y=pied(2.128,2.36),r=.055*P.METRE*P.k(2.36);if(P.loin(v,x-r,x+r))return;v.c.fillStyle='#fff0d0';v.c.beginPath();v.c.ellipse(x,y,r,1.6,0,0,7);v.c.fill();eclaire(v,X,2.06,2.46,.5,'#ffe2b4',.4*v.lampes);});
      for(const X of [2.85,8.25,13.65])objet('detecteur',{X,z:.5,h:C-.1,ombre:0,brille:0});
      pend('lierre',{X:4.62,z:1.7,haut:2.5,l:.62});
    }});
  if(!salle)return;
  // Le parc vu par la fenêtre se charge avec le couloir.
  const siens=salle.resources;salle.resources=()=>[...siens(),...KoreaSodam.dehors()];
  salle.chambre=PORTES[104];
})();
