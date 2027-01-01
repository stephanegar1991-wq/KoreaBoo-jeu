// III HOUSE en volume : la grande salle de concert et la même salle vue par la porte de la rue, bâties par boutique-volume.js d'après l'image validée de Nadia (12_III_HOUSE). Les dessins viennent de Tests/planches-industrielle.cjs.
// X part du mur de gauche, comme sur son image ; la façade est à droite, à X=L (miroir). De gauche à droite : le salon sur son estrade, la grande scène, ses écrans bleus et sa cabine de DJ, le long bar d'ambre, le vestiaire et la caisse, la porte.
// La salle est bien plus longue que les autres (21 m) et monte à six mètres. Les hautes fenêtres en arche sont dépolies : elles laissent passer la lumière du ciel, rien d'autre.
(() => {
  'use strict';
  const Z=5.45,C=6,HAUT=2.47,L=21,S=.9,AXE=5.6;
  const BLEU='#4a9cff',AMBRE='#ffab52',GLOBES=[[3.2,2,3.1,.6],[7.6,2,3.1,.4],[11.4,2,3.1,.4],[14.6,2,3.1,.6],[19.4,2,3.1,.6]],SPOTS=[[6.4,2.9,3,.8,'#4a9cff'],[7.3,2.9,3,.8,'#58b4ff'],[8.2,2.9,3,.8,'#8a6bff'],[10.6,2.9,3,.8,'#8a6bff'],[11.5,2.9,3,.8,'#58b4ff'],[12.4,2.9,3,.8,'#4a9cff']],AMPOULES=[[9.4,5,2.4,.9],[16.9,4.6,1.7,.9],[15.9,3.2,2.1,.5],[17.9,3.2,2.1,.5],[2,4.4,1.5,.5],[20.3,3.4,1.8,.5]];
  const NOIR=[24,26,34],BETON=[74,76,90],ACIER=[52,58,74];
  KoreaBoutique({id:'iii-house',nom:'KoreaSalleHouse3',quartier:'industrielle',miroir:true,large:15.4,dossier:'house3',dessins:window.PlanchesHouse3,vendeur:'hajun',sombre:true,nuit:true,boutNu:true,L,Z,C,DROITE:AXE+3.9,
    FACADE:{porte:[8.38,11.22,0,HAUT],mur:.3},PORTE:{haut:2.4,rail:.05,battant:1.44,course:1.26,coffre:[2.74,.16,.12],verre:[.09,.2,2.3]},colle:{nom:'decal',h:.96,t:.5,marge:.37},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.72,rayon:1,balance:.004,encre:'#ffb763'},poli:.62,pas:3,eclat:[160,180,255],
    encres:{cadre:NOIR,montant:[[70,72,90],[36,38,50]],seuil:[78,80,96],laiton:[92,110,150],sombre:[16,18,26],sol:[56,60,82],plafond:[26,32,56],plateau:BETON,tranche:NOIR,fond:[34,36,48],joint:'rgba(10,12,24,.14)',fondu:'6,8,24',lueur:'#ffab62'},ombre:[.13,.15,.28],
    staff:[16.5,3.46],cibles:{npc:{X:15.6,signe:[16.5,1.83,3.46]},dj:{X:9.4,zone:[7.7,11.1,.9,2.3,3.5],signe:[9.4,2.5,3.5]},vestiaire:{X:19.7,zone:[19.6,20.85,.5,2.1,5.3],signe:[20.2,2.3,5.3]}},
    panneaux:[{nom:'cadre1',z:[1.3,1.82],h:1.5},{nom:'cadre2',z:[2.5,3.02],h:1.5}],
    gens:[['client-dos',12.6,1.6],['client-profil',17.4,1.5]],
    meubles(k){
      const {bloc,objet,mural,tube,libre,P,OU,teinte,DROIT}=k;
      const pont=(v,X0,X1,h,z,e=.02)=>{for(const X of [X0,X1])P.barre(v,[[X,h,z],[X,C,z]],teinte(v,NOIR),e);};
      // La charpente : deux grosses poutres au-dessus de nous, et les piliers qui montent jusqu'à elles.
      for(let X=0;X<L;X+=3.8)tube('poutre',{X,z:3.9,h:4.12,l:Math.min(3.8,L-X),force:0});
      const pilier=(X,z)=>{objet('pilier',{X,z});libre(z-.002,X,v=>P.face(v,X-.16,2.58,.32,C-2.58,z-.002,teinte(v,ACIER,.9)));objet('tube-bleu',{X,z:z-.02,h:2.3,ombre:0,brille:0,lueur:[.6,.9,BLEU,.7]});objet('applique',{X,z:z-.02,h:1.5,l:.24,ombre:0,brille:0,lueur:[.24,.9,AMBRE,.7]});};
      pilier(4.16,3);pilier(14.7,3);
      // Le salon sur son estrade : trois marches, la longue banquette noire, deux tables basses et leurs bougies.
      const E=.44;bloc('estrade',{X:.04,z:3.3,p:2.1,l:3.66,cote:null,tranche:BETON,ep:.02,deb:0,lueur:[.06,1.4,AMBRE,.3],estrade:true});bloc('estrade-marches',{X:.3,z:2.96,p:.34,plateau:BETON,ep:.01,deb:0,cote:null,tranche:BETON});
      bloc('banquette',{X:.36,z:4.66,p:.68,h:E,plateau:null,cote:null,tranche:NOIR});for(const X of [1.5,2.66]){objet('table-basse',{X,z:4.1,h:E,rond:[.3,[70,56,52],[96,76,66]]});objet('bougie',{X,z:4.09,h:E+.45,ombre:0,brille:0,devant:.01,lueur:[.1,.6,AMBRE,.7]});}
      mural('cadre1',{X:1.1,h:1.56,l:.46});mural('cadre2',{X:1.96,h:1.56,l:.46});mural('cadre1',{X:2.82,h:1.56,l:.46});for(const X of [1.1,1.96,2.82])objet('globe',{X,z:5,h:2.5,l:.34,ombre:0,brille:0,lueur:[.02,.7,AMBRE,.5]});
      // Le fond noir de la scène, ses deux écrans et le nom en lumière.
      libre(Z-.01,9.4,v=>P.face(v,6.3,S,6.2,2.96,Z-.01,teinte(v,[16,18,28])));
      mural('ecran-g',{X:7.5,h:1.5,ep:.08,encre:NOIR,lueur:[0,1.7,BLEU,.4]});mural('ecran-d',{X:11.3,h:1.5,ep:.08,encre:NOIR,lueur:[0,1.7,BLEU,.4]});
      mural('logo-barres',{X:9.4,h:2.2,contour:false,ep:.06,l:.72,lueur:[0,1.1,'#bfe2ff',.5]});mural('logo-haut',{X:9.4,h:3.02,contour:false,ep:.06,lueur:[0,1,'#bfe2ff',.36]});
      // La scène, ses deux escaliers, la cabine du DJ et ses platines.
      bloc('scene',{X:6.6,z:2.9,p:2.5,plateau:[46,50,70],tranche:NOIR,ep:.02,deb:0,brille:.4,lueur:[.86,2.4,BLEU,.24],estrade:true});
      const marches=X=>libre(2.86,X+.5,v=>{const n=5,e=S/n,g=.24;P.socle(v,X,1,2.4,.4,.4);for(let i=n-1;i>=0;i--){const z=2.4+i*g,h=i*e;P.plat(v,X,1,h+e,z,z+g,teinte(v,BETON,.8+i*.04));P.pose(v,OU.escalier,'escalier',X,h,z,1,{t:e,rang:[1-(i+1)/n,1-i/n]});for(const [x,s] of [[X,-1],[X+1,1]])if((v.eye-P.monde(x))*s>0)P.trace(v,[[x,0,z],[x,h+e,z],[x,h+e,z+g],[x,0,z+g]],teinte(v,NOIR,.9));}},(v,r)=>r.caisse(v,{X0:k.x(X+1),X1:k.x(X),z0:2.5,z1:3.6,h:0,t:.6,flanc:NOIR,dessus:BETON}));
      marches(5.58);marches(12.22);
      bloc('dj',{X:7.75,z:3.56,p:.9,h:S,plateau:[40,44,60],tranche:NOIR,lueur:[.5,1.8,BLEU,.24]}).sur('platines',{x:1.65,d:.4,lueur:[.1,1,BLEU,.36]});
      for(const X of [6.98,11.82])objet('enceinte',{X,z:4.4,h:S,l:.72,ombre:0,brille:0});
      // Les enceintes : des caissons empilés au sol, une colonne suspendue au-dessus.
      for(const X of [4.5,13.3]){for(const h of [0,.82])bloc('enceinte',{X,z:3.1,p:.8,h,cote:null,tranche:NOIR,plateau:h?NOIR:null,ep:.01,deb:0});libre(3.2,X+.5,v=>pont(v,X+.34,X+.66,3.5,3.2));objet('line-array',{X:X+.5,z:3.2,h:1.84,ombre:0,brille:0});}
      // Le pont de lumière et ses six projecteurs motorisés, chacun avec son faisceau.
      for(const X of [7.1,11.7])objet('truss',{X,z:2.9,h:3.44,ombre:0,brille:0});libre(2.91,9.4,v=>{for(const X of [4.9,9.4,13.9])pont(v,X,X,3.7,2.9,.03);});
      for(const [X,,,f,encre] of SPOTS)objet('lyre',{X,z:2.86,h:2.94,ombre:0,brille:0,lueur:[.06,.5,encre,.9]});
      libre(2.8,9.4,v=>{const {c}=v;c.save();c.globalCompositeOperation='screen';SPOTS.forEach(([X,,,f,encre],i)=>{const w=P.calme.matches?0:.35*Math.sin(v.t*.5+i*1.3),d=(X-9.4)*.4+w,y0=P.pied(2.96,2.86),y1=P.pied(S,3.3),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,encre+'50');g.addColorStop(1,encre+'00');c.fillStyle=g;c.beginPath();for(const [x,h,z] of [[X-.07,2.98,2.86],[X+.07,2.98,2.86],[X-d+.44,S,3.3],[X-d-.44,S,3.3]])c.lineTo(P.vu(x,z,v.eye),P.pied(h,z));c.fill();});c.restore();});
      // Le bar d'ambre de Ha-jun, sous son bandeau d'acier.
      mural('bouteilles',{X:16.95,h:1.16,ep:.24,encre:NOIR,lueur:[0,1.5,AMBRE,.5]});
      bloc('bas-bar',{X:15.35,z:4.86,p:.5}).sur('frigo',{x:.36,d:.12,lueur:[.5,.7,'#9fd0ff',.34]}).sur('frigo',{x:2.84,d:.12,lueur:[.5,.7,'#9fd0ff',.34]});
      bloc('bar',{X:15,z:2.3,p:.75,plateau:[112,106,108],lueur:[.94,2,AMBRE,.3]}).sur('verres',{x:.7,d:.3}).sur('tireuse',{x:2.5,d:.3}).sur('verres',{x:3.3,d:.3,l:.7});
      objet('auvent',{X:16.95,z:4.6,h:2.24,l:3.9,ombre:0,brille:0});for(const X of [15.9,16.95,18]){objet('globe',{X,z:3.2,h:2.16,l:.44,ombre:0,brille:0,lueur:[.02,.9,AMBRE,.6]});libre(3.21,X,v=>P.barre(v,[[X,2.42,3.2],[X,C,3.2]],teinte(v,NOIR),.014));}
      // Les trois grandes arches, au-dessus du bar et du vestiaire.
      for(const [i,X] of [15.9,18,20.1].entries())mural('baie',{X,h:2.86,l:1.6,t:1.84,contour:'arche',ep:.03,encre:NOIR,givre:['ville',[i*.32,i*.32+.34]],lueur:[0,1.3,'#6a7cff',.16]});
      // Le vestiaire et la caisse, près de la porte.
      mural('vestiaire',{X:20.2,h:.4,ep:.3,encre:NOIR});mural('cintres',{X:20.2,h:1.66,contour:false,ep:.16,lueur:[.2,.8,AMBRE,.4]});mural('nom-porte',{X:20.2,h:2.3,contour:false,ep:.05,lueur:[0,.9,'#ff8a3c',.4]});
      bloc('caisse',{X:19.2,z:2.5,p:.6,lueur:[.5,.8,'#ff8a3c',.3]}).sur('ordi',{x:.52,d:.28,lueur:[.16,.5,BLEU,.3]});
      // Le long du mur que l'on ne voit que de la rue.
      for(const X of [19,17,15])mural(X===17?'cadre2':'cadre1',{X,h:1.5,droite:true});
    }});
})();
