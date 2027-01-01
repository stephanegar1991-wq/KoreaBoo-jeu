// PIG & SOJU en volume : le restaurant de grillades et le même restaurant vu de la rue, bâtis par boutique-volume.js d'après l'image validée de Nadia (10_PIG_AND_SOJU). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la rue est à droite, à X=L (miroir). De gauche à droite : la banquette rouge le long du mur, l'ardoise et ses bols, le réfrigérateur à soju, le nom en néon, la cuisine ouverte, le comptoir de Gaeul, la façade grande ouverte.
// Il n'y a pas de porte : six baies vitrées se replient contre le mur, et se tirent quand il pleut ou très tard (baies). Les tables de la rue (TABLES dans rue-industrielle.js) sont celles de la salle : z = u − 3,805 et X = 11,40 − la distance à la façade.
(() => {
  'use strict';
  const Z=3.6,C=3.8,HAUT=2.83,L=11.4;
  const ROUGE='#ff5a5a',GLOBES=[[2.3,1.5,2.86,.8],[6.6,1.5,2.86,.8],[10.6,1.5,2.86,.8]],SPOTS=[[1.9,3.2,3.54,.6],[3.2,3.2,3.54,.6],[7.3,3.2,3.54,.6],[8.6,3.2,3.54,.6],[9.9,3.2,3.54,.6]],AMPOULES=[[5.86,3.5,1.9,.5],[7.7,4.4,1.8,.8],[9.2,2.4,.9,.5],[4.3,2.9,1.2,.4],[3.25,1.1,.9,.3],[7.75,1.4,.9,.3]];
  const NOIR=[34,30,34],BOIS=[66,46,40],ACIER=[150,150,154],CUIR=[150,40,40];
  KoreaBoutique({id:'pig',nom:'KoreaSallePig',quartier:'industrielle',miroir:true,large:7.6,dossier:'pig',dessins:window.PlanchesPig,vendeur:'gaeul',sombre:true,nuit:true,boutNu:true,bord:-.9,L,Z,C,sol:.17,
    FACADE:{porte:[.54,7.07,0,HAUT],mur:.3},PORTE:{haut:2.79,rail:.05,baies:6,battant:1.08,course:1,coffre:[0,.01,0],verre:[.06,.3,2.7],zone:[-.9,2.7,2.7]},
    GLOBES,SPOTS,AMPOULES,projecteur:'projecteur',globe:{nom:'globe',l:.6,rayon:1,balance:.005,encre:'#ffb763'},poli:.28,pas:2.4,eclat:[255,190,140],
    encres:{cadre:NOIR,montant:[[92,80,80],[52,46,50]],seuil:[110,94,92],laiton:[172,164,158],sombre:NOIR,sol:[104,74,64],plafond:[58,38,34],plateau:BOIS,tranche:NOIR,fond:[92,46,38],joint:'rgba(20,12,16,.10)',fondu:'24,10,8',lueur:'#ffa85e'},ombre:[.2,.14,.14],
    staff:[9.35,3.16],cibles:{npc:{X:8.5,signe:[9.35,1.8,3.16]},grill:{X:6.7,zone:[7.1,8.4,0,1.1,.5],signe:[7.75,1.28,1.4]},soju:{X:4.6,zone:[4.02,4.74,.1,1.98,2.96],signe:[4.38,2.08,2.96]}},
    habitues:[['convive5-profil',6.97,1.46,true],['convive4-face',7.75,2.24,true],['convive3-dos',7.75,.56,true]],
    gens:[],panneaux:[{nom:'affiche-cochon',z:[1.5,2.28],h:1.16}],
    meubles(k){
      const {bloc,objet,mural,pend,tube,libre,passage,dedans,P,OU,teinte,DROIT}=k;
      // L'acier au travers d'un tube vertical : clair au milieu, sombre aux bords.
      const inox=(v,x0,x1)=>{const g=v.c.createLinearGradient(x0,0,x1,0);for(const [a,f] of [[0,.5],[.3,1.25],[.46,1.5],[.7,.9],[1,.42]])g.addColorStop(a,teinte(v,ACIER,f));return g;};
      // La grosse poutre, les solives, puis la longue gaine d'acier sous le plafond.
      for(const X of [0,3.8,7.6])tube('poutre',{X,z:1.7,h:3.26,force:0});for(const X of [1.9,5.12])tube('gaine',{X,z:2.62,h:3.02,l:3.24,force:0});tube('clim',{X:9,z:2.5,h:3.14,l:1.2,force:0});
      // La banquette rouge longe le mur de gauche, sous la grande affiche.
      const [zb,ze]=[1,3.5];libre(zb,.3,v=>{
        const b=(X,h,t,rang)=>P.pan(v,OU['banquette-long'],'banquette-long',[X,X],h,zb,ze,t,{face:1,rang,ombre:.1,net:false});
        P.ombre(v,.68,zb+1.2,.5,.3);b(.16,.48,.58,[0,.55]);P.plat(v,.02,.14,1.06,zb,ze,teinte(v,CUIR,1.15));P.plat(v,.16,.46,.48,zb,ze,teinte(v,CUIR,1.05));b(.62,0,.48,[.55,1]);P.pose(v,OU.banquette,'banquette',0,0,zb,.62,{t:1.06});
      },(v,r)=>r.caisse(v,{X0:k.x(.62),X1:k.x(0),z0:zb,z1:ze,h:0,t:.5,flanc:CUIR,dessus:CUIR}));
      bloc('table',{X:.56,l:1.2,z:1.5,p:.76,plateau:[190,138,88],tranche:[132,88,54],cote:null}).sur('verres',{x:.3,d:.3}).sur('menu-table',{x:.78,d:.42}).sur('soju',{x:.56,d:.44});
      for(const z of [1.6,2.1])objet('chaise',{X:1.94,z});objet('applique',{X:.1,z:2.9,h:1.9,ombre:0,brille:0,lueur:[.14,.8,'#ffb763',.6]});
      mural('affiche-rue',{X:1.92,h:1.24});
      // L'ardoise, et sous elle les bols et les gobelets.
      mural('ardoise',{X:3.2,h:1.24,l:1.5});bloc('etagere',{X:2.48,l:1.42,z:3.22,p:.36,plateau:BOIS}).sur('bols',{x:.42,d:.16,l:.7}).sur('gobelets',{x:1.06,d:.16,l:.6});
      objet('bols',{X:2.84,z:3.3,h:.62,l:.6,ombre:0,brille:0,devant:.1});objet('gobelets',{X:3.5,z:3.3,h:.62,l:.6,ombre:0,brille:0,devant:.1});objet('casiers',{X:3.4,z:3.3,h:.27,l:.44,ombre:0,brille:0,devant:.1});
      bloc('frigo',{X:4.02,z:2.96,p:.62,plateau:null,lueur:[1.2,1,'#d8ffe0',.34]});
      // Le nom de la maison et le cochon en néon, au-dessus du meuble de service.
      mural('nom-pig',{X:5.9,h:1.34,contour:false,ep:.012});mural('nom-goki',{X:5.95,h:1.1,contour:false,ep:.012});mural('neon-cochon',{X:5.96,h:2.04,contour:false,ep:.07,lueur:[.06,1.2,ROUGE,.5]});
      bloc('desserte',{X:4.84,l:2.02,t:.82,z:3.18,p:.4}).sur('plante-table',{x:.3,d:.2,l:.4}).sur('serviettes',{x:1.1,d:.2}).sur('baguettes',{x:1.42,d:.2}).sur('baguettes',{x:1.62,d:.22});
      // La cuisine ouverte derrière son passe-plat, sous deux petits rideaux noirs.
      passage({X:6.94,l:1.86,h:.96,t:1,p:1.5,large:.05,fond:'cuisine-fond',mur:[176,178,182],sol:[120,116,118],plafond:[190,190,194],haut:2.16,lampe:[.94,2]});
      for(const [n,X] of [['noren',7.42],['noren2',8.34]])objet(n,{X,z:3.54,h:1.46,l:.94,ombre:0,brille:0});libre(3.55,7.87,v=>P.barre(v,[[6.92,1.98,3.54],[8.82,1.98,3.54]],teinte(v,NOIR),.03));
      bloc('passe-plat',{X:6.9,l:1.94,t:.94,z:3.2,p:.38,plateau:ACIER,tranche:[92,92,98],cote:null}).sur('saladiers',{x:.5,d:.18,l:.8}).sur('bols',{x:1.5,d:.2,l:.6});
      // L'office, derrière son rideau noir à demi tiré.
      passage({X:9.1,l:.84,t:1.94,p:1.5,large:.3,mur:[128,122,122],sol:[96,80,76],plafond:[70,58,56],lampe:[.6,1.8],dedans(v,{ici}){for(const h of [.9,1.3,1.7]){P.face(v,9.3,h,.9,.03,4.9,teinte(v,ACIER,.7));ici(v,h>1.5?'casiers':'bols',9.72,h+.03,4.9,.5);}}});
      libre(3.5,9.3,v=>{const {c}=v,x0=P.vu(9.1,3.5,v.eye),x1=P.vu(9.5,3.5,v.eye),g=c.createLinearGradient(x0,0,x1,0);for(let i=0;i<=8;i++)g.addColorStop(i/8,teinte(v,NOIR,i%2?1.25:.7));P.face(v,9.1,.06,.4,1.84,3.5,g);P.barre(v,[[9.08,1.92,3.5],[9.96,1.92,3.5]],teinte(v,NOIR,1.4),.026);});
      for(const X of [9.06,9.94])libre(3.56,X,v=>P.face(v,X-.04,0,.08,1.98,3.56,teinte(v,NOIR)));libre(3.56,9.5,v=>P.face(v,9.02,1.94,.96,.07,3.56,teinte(v,NOIR)));
      mural('applique',{X:8.96,h:1.96,contour:false,ep:.1,lueur:[.14,.8,'#ffb763',.6]});
      bloc('comptoir',{X:8.5,z:2.1,p:.64,lueur:[.86,1,'#ffae58',.26]}).sur('serviettes',{x:.2,d:.3}).sur('baguettes',{x:.44,d:.3}).sur('ecran-caisse',{x:1.24,d:.34});
      objet('plante',{X:10.5,z:3});
      // Une table ronde : son plateau d'inox, la grille et ses braises, la hotte qui descend du plafond. La rue montre les mêmes, avec leurs clients (rue-industrielle.js).
      const libreDeGens=v=>!window.KoreaIndustrielle?.clients(v.l),table=(X,z,occupee=false)=>dedans(()=>{
        objet('grill',{X,z,rond:[.65,[150,152,158],[196,198,204]]});
        libre(z-.002,X,v=>{P.rond(v,X,.776,z,.31,{e:.006,encre:[58,52,54],clair:[74,58,54],bord:[190,192,196],droit:true});P.rond(v,X,.78,z,.25,{e:.002,encre:[96,46,30],clair:[150,66,34],bord:[60,44,42],droit:true});
          const y=P.pied(.782,z),e=P.k(z)*P.METRE;v.c.save();v.c.strokeStyle=teinte(v,[40,34,36]);v.c.lineWidth=1.4;v.c.beginPath();for(let i=-5;i<=5;i++){const d=i*.046,w=Math.sqrt(.0625-d*d)*e,q=(P.pied(.782,z+d)-y);v.c.moveTo(P.vu(X,z+d,v.eye)-w,y+q);v.c.lineTo(P.vu(X,z+d,v.eye)+w,y+q);}v.c.stroke();v.c.restore();P.eclaire(v,X,.84,z-.02,.5,'#ff8a3c',(.34+.05*Math.sin(v.t*5.1+X)*Math.sin(v.t*2.3))*v.lampes);});
        const sur=(n,x,d,l)=>objet(n,{X:X+x,z:z+d,h:.776,l,ombre:0,brille:0,devant:d>0?d+.01:.004});sur('soju',-.4,.14);sur('verres',-.3,-.36,.24);sur('menu-table',.42,.1);sur('verres',.34,-.34,.22);
        for(const [x,d] of [[-.82,.3],[.82,.3],[-.6,-.42],[.6,-.42]])objet('tabouret',{X:X+x,z:z+d,...(occupee&&{si:libreDeGens})});
        objet('hotte',{X,z,h:1.42,ombre:0,brille:0});
        libre(z+.004,X,v=>{const a=P.vu(X-.1,z,v.eye),b=P.vu(X+.1,z,v.eye);P.plat(v,X-.1,.2,3.06,z,2.64,inox(v,a,b));P.pose(v,OU.hotte,'hotte',X-.23,2.68,z,.46,{rang:[.02,.42],t:.5});P.face(v,X-.12,3.14,.24,.04,z-.002,teinte(v,ACIER,.5));P.face(v,X-.115,2.7,.23,.03,z-.002,teinte(v,ACIER,.55));});
      });
      table(3.25,1.1);table(5.4,2.2);table(7.75,1.4,true);
      // Le long du mur que l'on ne voit que de la rue.
      mural('ardoise',{X:8.2,h:1.3,droite:true});mural('affiche-rue',{X:6.4,h:1.3,droite:true});mural('affiche-rue',{X:10,h:1.3,droite:true});
    }});
})();
