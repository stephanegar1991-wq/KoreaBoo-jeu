// Jeongdam Table en volume : le petit restaurant et le même restaurant vu de la rue, bâtis par boutique-volume.js. Les dessins viennent de Tests/planches-quartier.cjs.
// La devanture de bois a deux grandes fenêtres au-dessus d'un soubassement de planches, et au milieu la porte à fins barreaux, qui coulisse.
// Le long du mur, depuis la fenêtre : deux tables, le buffet des jarres, les boissons, puis la cuisine ouverte d'Eunji derrière son comptoir.
(() => {
  'use strict';
  const Z=2.85,C=3.4,HAUT=3,AXE=2.985;
  const GLOBES=[[1.35,1.75,2.62,.95],[3.75,1.75,2.62,.95],[6,1.7,2.62,.9]],SPOTS=[[8.3,1.7,3.36,.5],[9.6,1.7,3.36,.5],[10.8,1.7,3.36,.45]],AMPOULES=[[9.05,2.5,1.9,.6]];
  const ROUX=[134,80,48],CLAIR=[212,162,104],DORE=[196,140,84],ACIER=[196,198,202],LAITON=[216,170,92];
  // Les deux tables, et le couple qui y déjeune ou y dîne. Le premier s'en va dans la soirée, le second très tard.
  const TABLES=[.8,3.2],COUPLES=['a','b'],{sin}=Math;
  const mange=(j,v)=>KoreaStreetLife.present('repas'+j,v.l.late<(j?.97:.5));
  KoreaBoutique({id:'local-restaurant',vivants:v=>'/'+[mange(0,v),mange(1,v)],nom:'KoreaSalleJeongdam',quartier:'calme',dossier:'jeongdam',dessins:window.PlanchesJeongdam,vendeur:'eunji',Z,C,AXE,DROITE:6.38,buee:v=>mange(1,v)?v.l.damp:0,
    FACADE:{loin:[.27,2.11,.79,HAUT],porte:[2.27,3.7,0,HAUT],pres:[3.88,6.1,.79,HAUT],mur:.2,meneaux:[[.87,.79,HAUT],[1.48,.79,HAUT],[4.6,.79,HAUT],[5.35,.79,HAUT]],traverses:[[.27,2.11,2.6],[3.88,6.1,2.6]]},
    PORTE:{haut:2.52,rail:.05,battant:.77,course:.68,coffre:[1.47,.14,.12],verre:[.08,.26,2.42]},colle:{nom:'decal',h:1.04,t:.3,marge:.14},
    GLOBES,SPOTS,AMPOULES,globe:{nom:'globe',l:.42,rayon:1,balance:.012,encre:'#ff9a6e'},projecteur:'projecteur',poli:.1,dalle:false,pas:.26,eclat:[255,200,140],
    encres:{cadre:[116,68,40],montant:[[196,134,86],[136,84,52]],seuil:[176,150,124],laiton:LAITON,sombre:[70,40,26],sol:[148,96,62],plafond:[158,104,66],plateau:DORE,tranche:ROUX,fond:[206,166,120],bas:ROUX,joint:'rgba(58,32,20,.34)',fondu:'70,36,22',lueur:'#ffbe8c'},ombre:[.3,.18,.13],
    staff:[9.1,2.18],
    porte2:{nom:'p2porte',z:[-.55,.55]},panneaux:[{nom:'p2',z:[-.4,.4],h:2.34},{nom:'prive',z:[1.69,2.11],h:2.28}],
    gens:[['client-dos',6.4,-.4]],
    meubles({bloc,objet,mural,etagere,pend,libre,DROIT,P,OU}){
      const {vu,pied,ombre}=P,LONG=.848,HAUTEUR=1.3;
      // Assis, ils bougent à peine : ils respirent, et leur dessin éclairé est gardé (repose).
      function convive(n,X,z,j,decale){
        const de=OU[n],l=n.length>3?.667:LONG;
        return [v=>{
          const e=P.METRE*P.k(z),x=vu(X,z,v.eye),y=pied(0,z),h=HAUTEUR*e,w=LONG*e;if(P.loin(v,x-w/2,x+w/2)||!mange(j,v))return;
          const img=v.planche(de);if(!img)return;ombre(v,X,z,.34,.3);
          const [bx,by,bw,bh]=P.planches[de][n],s=P.calme.matches?0:.004*sin(v.t*1.5+decale*7),H=h*(1+s);
          P.repose(v,'repas-'+n,x,y,h,g=>{g.drawImage(img,bx,by,bw,bh,x-w/2,y-H,w,H);window.KoreaLumiere?.relief(g,img,[bx,by,bw,bh],x-w/2,y-H,w,H,1,KoreaPieces['local-restaurant'].lumiere(X,z,v),x);},{large:w/h*1.04,haut:1.03,sous:.03,rythme:8,decale});
        },(v,r)=>{if(mange(j,v))r.sur(v,n,X,z,0,l,{t:HAUTEUR});}];
      }
      // La vapeur d'un bol ou d'une marmite, deux volutes qui montent.
      const fume=(X,h,z,quand=()=>true,force=.24)=>libre(z,X,v=>{
        if(P.calme.matches||!quand(v))return;const e=P.METRE*P.k(z),x=vu(X,z,v.eye),y=pied(h,z),{c}=v;if(P.loin(v,x-e*.2,x+e*.2))return;
        c.save();c.strokeStyle='#fff2e2';c.lineCap='round';c.lineWidth=.014*e;for(let i=0;i<3;i++){const p=(v.t*.32+i/3+X)%1,a=x+.05*e*(i-1)+.02*e*sin(p*6+i*2),b=y-.3*e*p;c.globalAlpha=force*sin(p*Math.PI);c.beginPath();c.moveTo(a,b);c.bezierCurveTo(a+.03*e,b-.04*e,a-.03*e,b-.07*e,a,b-.11*e);c.stroke();}c.restore();
      });
      objet('parapluies',{X:.42,z:2.5});
      // Deux tables, leurs chaises et le couvert.
      for(const [i,X] of TABLES.entries()){
        const q=COUPLES[i];
        // De profil dans la salle, face à face ; de dos et de face depuis la rue.
        for(const [n,x,rue] of [['-g',.06,'-dos'],['-d',1.04,'-face']]){const [salle]=convive(q+n,X+x,1.97,i,i+(x>1?.5:0)),[,dehors]=convive(q+rue,X+x,1.97,i,0);libre(1.97,X+x,salle,dehors);}
        fume(X+(i?.88:.24),.84,1.615,v=>mange(i,v));
        objet('chaise-g',{X:X-.12,z:1.98,salleSeule:true});objet('chaise-d',{X:X+1.22,z:1.98,salleSeule:true});for(const x of [-.12,1.22])objet('chaise-dos',{X:X+x,z:1.98,rueSeule:true});
        bloc('table',{X,z:1.62,p:.7,plateau:CLAIR,tranche:[176,126,78],pattes:{x:[[.045,.105],[.895,.955]],haut:.12,encre:[112,110,114],e:.06}}).sur('condiments',{x:.55,d:.52}).sur('plats',{x:.55,d:.26,l:.46}).sur(i?'the':'soupe',{x:i?.24:.24,d:.4,l:i?.36:.3}).sur('soupe',{x:.88,d:.4,l:.3});
      }
      mural('tableau1',{X:1.35,h:1.5});mural('tableau2',{X:3.75,h:1.5});mural('mot',{X:1.35,h:2.3,ep:.05});mural('nom',{X:3.75,h:2.3,ep:.05,lueur:[0,.9,'#ffd6a2',.24]});objet('bambou',{X:2.58,z:2.45});
      // Le buffet des jarres et les boissons.
      bloc('buffet',{X:5.05,z:2.4,p:.44}).sur('jarres',{x:.52,d:.2,l:.86}).sur('prunier',{x:1.02,d:.22,l:.4});mural('ardoise',{X:5.62,h:1.62});bloc('frigo',{X:6.42,z:2.28,p:.56,tranche:ROUX,lueur:[1,.9,'#fff0d8',.3]});for(const [n,X,l] of [['lierre',6.8,.7],['touffe',5.15,.42]])pend(n,{X,z:2.6,haut:l>.5?2.76:2.78,l});
      // La cuisine ouverte : le feu, la hotte, les marmites, et le rideau de lin au-dessus du comptoir.
      bloc('fourneau',{X:8.05,z:2.38,p:.46,plateau:ACIER,tranche:[150,152,158]}).sur('marmites',{x:.7,d:.22}).sur('bols-laiton',{x:1.6,d:.24,l:.76});bloc('hotte',{X:8.05,z:2.36,p:.48,h:1.98,plateau:null,tranche:[176,178,184],lueur:[-.02,.9,'#fff0d6',.4]});mural('louches',{X:10.68,h:1.5,l:.8,contour:false,ep:.06});
      fume(8.62,1.24,2.34,undefined,.3);
      etagere({X:10.24,l:1.02,h:2.02,p:.26,choses:[['bouteilles',10.74]]});
      bloc('comptoir',{X:7.55,z:1.42,p:.52}).sur('banchan',{x:.76,d:.2,l:1.05}).sur('bols-laiton',{x:.34,d:.4,l:.56});bloc('comptoir',{X:9.65,z:1.42,p:.52,l:1.3,part:[0,.62]}).sur('ecran-caisse',{x:.4,d:.32}).sur('prunier',{x:.98,d:.3,l:.4});
      objet('noren',{X:9.1,z:1.5,h:2.44,ombre:0,brille:0});
      // Le long du mur de droite, que l'on ne voit que de la rue.
      mural('tableau2',{X:1.6,h:1.5,droite:true});mural('tableau1',{X:4,h:1.5,droite:true});for(const X of [1,3.4]){bloc('table',{X,z:DROIT+1.05,p:.7,plateau:CLAIR,tranche:[176,126,78],droite:true}).sur('the',{x:.5});for(const x of [-.12,1.22])objet('chaise-dos',{X:X+x,z:DROIT+.7,droite:true});}
      bloc('buffet',{X:5.6,z:DROIT+.44,p:.44,droite:true}).sur('jarres',{x:.6});objet('plante',{X:7.4,z:DROIT+.5,droite:true});
    }});
})();
