// BAM SORI en volume : la petite salle de concert et la même salle vue de la rue, bâties par boutique-volume.js d'après l'image validée de Nadia (05_BAM_SORI). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : la banquette bleu nuit le long du mur, la scène sous ses projecteurs roses, les trois marches, la régie, le bar et sa billetterie, la porte.
(() => {
  'use strict';
  const Z=3.85,C=3.6,HAUT=2.43,L=11.4,ZP=.9,S=.45;
  const ROSE='#ff74c4',GLOBES=[[.86,1.3,2.62,.8],[6.7,1.3,2.66,.8],[10.2,1.3,2.66,.8],[7.2,3.05,2.5,.6],[9.76,3.05,2.5,.6]],SPOTS=[[2.42,2.5,2.5,.7,'#ff74c4'],[2.98,2.5,2.5,.7,'#ff8ad0'],[3.42,2.5,2.5,.7,'#ff74c4'],[4.11,2.5,2.5,.7,'#c98aff'],[4.57,2.5,2.5,.7,'#ff74c4'],[5.09,2.5,2.5,.7,'#ff8ad0']],AMPOULES=[[8.5,3.3,1.9,.7],[8.6,2.2,.9,.4],[.3,2.7,1.7,.5],[6.2,3.7,1.9,.4]];
  const NOIR=[30,24,28],BOIS=[132,84,52],SOMBRE=[62,38,32],PRUNE=[58,36,50];
  KoreaBoutique({id:'bam',nom:'KoreaSalleBam',quartier:'industrielle',miroir:true,large:7.6,dossier:'bam',dessins:window.PlanchesBam,vendeur:'dasom',sombre:true,nuit:true,boutNu:true,L,Z,C,
    FACADE:{gauche:[2.9,3.62,0,HAUT],porte:[3.75,5.36,0,HAUT],droite:[5.45,5.85,0,HAUT],mur:.3,verre:.1},PORTE:{haut:2.34,rail:.05,battant:.84,course:.72,coffre:[1.62,.16,.12],verre:[.08,.12,2.24],z:ZP},colle:{nom:'decal',h:.9,t:.4,marge:.06},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.6,rayon:1,balance:.005,encre:'#ffb763'},poli:.3,pas:2.4,eclat:[255,182,168],
    encres:{cadre:NOIR,montant:[[86,68,66],[48,40,44]],seuil:[92,78,78],laiton:[168,120,72],sombre:NOIR,sol:[88,56,54],plafond:[44,32,36],plateau:BOIS,tranche:SOMBRE,fond:[66,36,32],joint:'rgba(20,12,16,.10)',fondu:'18,6,14',lueur:'#ffa85e'},ombre:[.22,.13,.18],
    staff:[8.3,2.78],cibles:{npc:{X:9.15,signe:[8.3,1.83,2.78]},scene:{X:3.9,zone:[2.2,5.3,.5,1.9,3],signe:[3.8,1.95,3]},programme:{X:9.5,zone:[9.43,10.11,1.3,2.32,3.8],signe:[9.77,2.38,3.8]}},
    // L'habitué blond de Nadia discute avec Dasom, au bout du bar.
    habitues:[['blond',7.42,1.72]],gens:[['client-dos',4.6,1.6],['client-profil',6.6,1.1]],
    // Les affiches du mur de gauche, au-dessus de la banquette.
    panneaux:[{nom:'cadre4',z:[1.95,2.4],h:1.24},{nom:'cadre5',z:[2.6,3.05],h:1.3},{nom:'cadre4',z:[3.25,3.7],h:1.24}],
    solEnPlus(v,{P,teinte}){const z=[.35,1.5];P.plat(v,10.25,1,.004,...z,teinte(v,[104,42,52]));P.plat(v,10.31,.88,.006,z[0]+.06,z[1]-.06,teinte(v,[122,52,62]));},
    meubles(k){
      const {bloc,objet,mural,etagere,pend,tube,libre,P,OU,teinte,DROIT}=k;
      for(const [X,z] of [[1.7,1.7],[4.1,1.9],[7.9,2.3],[8.9,1.5]])tube('mousse',{X,z,h:3.34,force:0});
      // La banquette longe le mur de gauche : son assise, son dossier, et son côté tourné vers nous.
      const [zb,ze]=[1.72,3.8],NUIT=[44,46,78];
      libre(zb,.3,v=>{
        const b=(X,h,t,rang)=>P.pan(v,OU.banquette,'banquette',[X,X],h,zb,ze,t,{face:1,rang,ombre:.1,net:false});
        P.ombre(v,.72,zb+1,.5,.3);b(.2,.48,.52,[0,.52]);P.plat(v,.02,.18,1,zb,ze,teinte(v,NUIT,1.2));P.plat(v,.2,.46,.48,zb,ze,teinte(v,NUIT,1.08));b(.66,0,.48,[.52,1]);
        P.pose(v,OU['banquette-cote'],'banquette-cote',0,0,zb,.66,{t:1});
      },(v,r)=>r.caisse(v,{X0:k.x(.66),X1:k.x(0),z0:zb,z1:ze,h:0,t:.5,flanc:NUIT,dessus:NUIT}));
      for(const [X,z] of [[1.06,1.62],[1.16,2.4]]){objet('gueridon',{X,z,rond:[.31,[116,72,46],[150,96,60]]});objet('bougie',{X,z:z-.01,h:.75,lueur:[.08,.4,'#ffb45e',.6],devant:.002});}
      // La planche aux plantes, sur le même mur.
      libre(1.9,.16,v=>{P.plat(v,0,.3,2.12,1.9,3.6,teinte(v,SOMBRE,.7));P.trace(v,[[.3,2.12,1.9],[.3,2.16,1.9],[.3,2.16,3.6],[.3,2.12,3.6]],teinte(v,BOIS));P.face(v,0,2.12,.3,.04,1.9,teinte(v,BOIS,.9));});
      objet('livres',{X:.3,z:2.9,h:2.16,l:.5,ombre:0,brille:0});pend('lierre',{X:.34,z:3.3,haut:2.72,l:.8});pend('lierre',{X:.3,z:2.1,haut:2.72,l:.72});
      for(const z of [2.48,3.16])objet('applique',{X:.1,z,h:1.62,ombre:0,brille:0,lueur:[.14,.7,'#ffb763',.55]});
      // La scène : ses rideaux, ses carreaux de mousse, le nom en lumière.
      mural('fond-scene',{X:3.65,h:S,ep:.03,l:3.9});mural('logo-bam',{X:3.86,h:1.92,contour:false,ep:.06,l:1.7,lueur:[0,1.2,ROSE,.34]});
      objet('rideau',{X:1.94,z:3.6,h:.34,l:1.1,ombre:0,brille:0});objet('rideau',{X:5.44,z:3.6,h:.34,l:1.1,ombre:0,brille:0,miroir:true});
      bloc('scene',{X:1.55,z:2.35,p:1.5,l:4.14,cote:null,tranche:PRUNE,plateau:[98,48,66],ep:.03,deb:0,brille:.36,estrade:true});
      for(let i=0;i<3;i++){const X=5.69+i*.27,t=.42-i*.14;bloc('scene',{X,z:2.5+i*.002,p:.95,l:.27,t,part:[i*.07,i*.07+.06],cote:null,tranche:PRUNE,plateau:[120,70,78],ep:.025,deb:.005});libre(2.49,X,v=>P.eclaire(v,X+.14,t,2.48,.2,'#ff9ab0',.5*v.lampes));}
      const sur=(n,X,z,q)=>objet(n,{X,z,h:S,ombre:0,brille:0,...q});
      sur('ampli1',2.44,3.46);sur('ampli2',5.1,3.44);sur('batterie',3.78,3.2,{lueur:[.7,1.1,ROSE,.2]});sur('guitare1',2.86,3.1);sur('guitare2',4.86,3.1);sur('clavier',2.14,2.86,{l:.98});sur('micro',3.04,2.64);sur('micro',4.5,2.64,{miroir:true});sur('micro',5.5,2.9,{miroir:true});
      for(const X of [2.5,3.78,5.06])sur('retour',X,2.42);
      // Le pont de lumière au-dessus du bord de la scène : six projecteurs, deux enceintes.
      libre(2.5,3.6,v=>{for(const X of [1.6,3.6,5.6])P.barre(v,[[X,3.18,2.5],[X,C,2.5]],teinte(v,NOIR),.02);});
      objet('truss',{X:3.6,z:2.5,h:2.9,l:4.5,ombre:0,brille:0});
      for(const [X,,,f,encre] of SPOTS)objet('projo',{X,z:2.46,h:2.5,ombre:0,brille:0,lueur:[.06,.34,encre,.9]});
      for(const X of [1.72,5.56])objet('enceinte',{X,z:2.44,h:2.06,ombre:0,brille:0});
      // Un cône de lumière par projecteur, du même rose que le sol.
      libre(2.44,3.6,v=>{const {c}=v;c.save();c.globalCompositeOperation='screen';for(const [X,,,f,encre] of SPOTS){const d=(X-3.7)*.35,y0=P.pied(2.5,2.46),y1=P.pied(S,2.9),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,encre+'58');g.addColorStop(1,encre+'00');c.fillStyle=g;c.beginPath();for(const [x,h,z] of [[X-.07,2.52,2.46],[X+.07,2.52,2.46],[X-d+.42,S,2.9],[X-d-.42,S,2.9]])c.lineTo(P.vu(x,z,v.eye),P.pied(h,z));c.fill();}c.restore();});
      // La régie et son rack, sous trois affiches.
      bloc('regie',{X:6.56,z:3.2,p:.56}).sur('abat-jour',{x:.18,d:.3,l:.34,lueur:[.3,.7,'#ffd596',.6]}).sur('console',{x:.58,d:.2,l:.8,lueur:[.2,.6,'#8fa8ff',.3]});bloc('rack',{X:7.58,l:.4,z:3.24,p:.5,plateau:null,cote:null,tranche:NOIR});pend('lierre',{X:6.5,z:3.16,haut:1.16,l:.5});
      [['cadre1',6.7],['cadre2',7.12],['cadre3',7.54]].forEach(([n,X])=>mural(n,{X,h:1.44,l:.38}));mural('applique',{X:6.36,h:1.62,contour:false,ep:.1,lueur:[.06,.7,'#ffb763',.5]});
      // Le bar de Dasom, qui vend aussi les billets.
      bloc('bas-bar',{X:8,z:3.36,p:.48}).sur('tasses',{x:1.2,d:.2,l:.8}).sur('verres',{x:.42,d:.2,l:.7});
      etagere({X:8.05,l:1.5,h:1.5,p:.26,choses:[['verres',8.42,.66],['tasses',9.14,.72]],lueur:[-.04,.8,'#ffae58',.5]});etagere({X:8.05,l:1.5,h:1.94,p:.26,choses:[['livres',8.4,.54],['bouteilles',9.08,.84]],lueur:[-.04,.8,'#ffae58',.5]});pend('lierre',{X:7.98,z:3.5,haut:2.56,l:.74});
      bloc('bar',{X:7.72,z:2,p:.66,lueur:[.95,1,'#ffae58',.2]}).sur('billets',{x:1.14,d:.3}).sur('ecran-caisse',{x:1.42,d:.34}).sur('fleurs',{x:1.78,d:.26});
      for(const X of [8.2,8.74])objet('tabouret',{X,z:1.56});
      mural('applique',{X:9.3,h:1.7,contour:false,ep:.1,lueur:[.06,.7,'#ffb763',.5]});mural('programme',{X:9.77,h:1.3});mural('clim',{X:10.7,h:2.6,ep:.24,encre:[186,178,170]});
      // Le long du mur que l'on ne voit que de la rue.
      mural('cadre5',{X:9.8,h:1.3,droite:true});mural('cadre2',{X:9.1,h:1.3,droite:true});mural('cadre1',{X:8.4,h:1.3,droite:true});
    }});
})();
