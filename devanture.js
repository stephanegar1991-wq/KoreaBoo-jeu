// La devanture d'une boutique en volume, vue de l'intérieur : la vraie rue derrière les vitres, le verre, l'épaisseur du mur, la porte automatique et le soleil qui entre.
// Commun à toutes les boutiques des deux rues. Chaque pièce (cafe.js, style.js) donne ses mesures, les mêmes que sa façade dans la rue.
//   quartier : ce que l'on voit dehors, 'hongdae' ou 'calme' (VUES). sol : la hauteur du plancher au-dessus du trottoir.
//   P : les outils de la pièce (pieces-volume.js). AXE : la distance entre le bord gauche de la façade et le milieu de la porte ; dans la rue, u compte depuis ce bord : z = AXE − u.
//   FACADE : les ouvertures [gauche, droite, bas, haut], et mur, son épaisseur. rue : où est le milieu de la porte dans la grande rue, en mètres.
//   FACADE.loin et FACADE.pres manquent quand la boutique n'a pas de vitrine.
//   PORTE : haut (le bas du coffre qui cache le moteur), rail (sa distance au mur), battant (sa largeur), course (de combien il glisse), coffre [demi-longueur, hauteur, épaisseur], verre [marge, bas, haut]. seul : un seul battant, qui glisse vers nous. z : la profondeur du milieu de la porte, quand elle n'est pas sur la ligne de Hana. fixe : [z proche, z lointain] d'une porte de maison, toujours fermée.
//   encres : les couleurs du cadre. colle : ce qui est collé sur le verre de chaque battant.
(() => {
  'use strict';
  const {min,max,round,PI}=Math,borne=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=borne(v);return v*v*(3-2*v);},mix=(a,b,t)=>a+(b-a)*t;
  // Le trottoir d'en face : [planche, immeuble, hauteur]. La même suite pour toutes les boutiques : deux voisines voient les mêmes immeubles, chacune de sa place.
  const EN_FACE=[['ville-2','d-retrait',14],['ville-1','g-brique',15.5],['ville-2','d-mince',19],['ville-1','g-villa',11],['ville-2','d-hotel',18],['ville-1','g-dessin',13.5],['ville-2','d-art',10.6],['ville-1','g-rond',18.5],['ville-2','d-barre',16.5]];
  const CIEL={jour:[[142,196,236],[226,239,244]],or:[[186,150,190],[255,205,160]],soir:[[30,32,72],[92,74,122]]};
  const LAMPADAIRES=[[-3.5,34],[-12.2,31],[-3.5,24],[-12.2,21],[-3.5,14],[-3.5,6.5]],CERISIERS=[[-12.6,40,6.4],[-12.6,27,6],[-3.9,30,5.4],[-12.6,17,6.2],[-3.9,20,5.6],[-3.9,11.5,5.4]];
  // Ce que l'on voit de chaque rue par une vitrine. En face des maisons calmes, il y a d'autres maisons calmes (les mêmes que dans le reflet des vitres, rue-calme.js), deux trottoirs et une petite rue.
  //   route : le bord lointain de la chaussée et sa largeur. arbre : le nom de ses arbres, des cerisiers sinon. mur : où sont les façades d'en face. lampes, arbres : [X, z] et [X, z, hauteur].
  const VUES={
    hongdae:{enFace:EN_FACE,route:[-11,6.4],mur:-15.4,lampes:LAMPADAIRES,arbres:CERISIERS,halo:.8},
    calme:{enFace:[['','stationery',8.7],['','gosiwon',8.5],['','local-restaurant',8.9],['','furniture',7.3],['','flowers',7.6],['','realty',7.6]],route:[-10.4,6],mur:-13.6,
      lampes:[[-3.4,30],[-11.6,22],[-3.4,13],[-11.6,5]],arbres:[[-11.9,34,5.6],[-11.9,24,5.2],[-3.7,27,4.8],[-11.9,14.5,5.4],[-3.7,17,5],[-11.9,8,5.1]],halo:.5},
    // La Rue industrielle est piétonne, étroite et sombre même à midi : pas de chaussée, des arbres verts, aucune fleur, et des lampes qui restent allumées.
    industrielle:{enFace:[['','villa',8],['','cafe',8],['','enseignes',8],['','maison',7.45],['','club',8],['','brique',8],['','tarot',8],['','rond',8],['','biais',8]],arbre:'arbre',route:null,pierre:[126,120,128],abri:.3,petales:false,mur:-12.6,
      lampes:[[-3.1,27],[-10.4,20],[-3.1,12.5],[-10.4,5.5]],arbres:[[-10.9,31,5.6],[-10.9,13,5.3],[-3.6,20,5]],halo:.9}
  };
  // La porte du Sakura Café : la suite d'immeubles est comptée depuis elle.
  const REPERE=4.841;
  window.KoreaDevanture=(P,{id,AXE,FACADE,PORTE,rue=REPERE,encres={},colle,quartier='hongdae',sol=0})=>{
    const VUE=VUES[quartier],BAS=-sol,{fixe,baies}=PORTE;
    const {METRE,k,pied,vu,monde,pose,pan,plat,face,barre,eclaire,teinte}=P,zDe=u=>AXE-u,TROUS=[FACADE.loin,FACADE.porte,FACADE.pres].filter(Boolean),battants=q=>window.KoreaDevanture.battants(PORTE,q),AXEZ=PORTE.z||0,axeCoffre=AXEZ+(PORTE.seul?-PORTE.course/2:0);
    const {cadre=[126,66,48],montant=[[214,150,112],[176,108,80]],seuil=[222,206,184],laiton=[222,164,100]}=encres,[marge,bas,haut]=PORTE.verre||[.07,.17,2.5];
    let toileRue=null;
    const ouverture=(v,[u0,u1,b,h],X=0)=>[[X,b,zDe(u1)],[X,h,zDe(u1)],[X,h,zDe(u0)],[X,b,zDe(u0)]].map(([x,y,z])=>[vu(x,z,v.eye),pied(y,z)]);
    const chemin=(c,points)=>{points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();};
    // Les immeubles d'en face, à leur place vue de cette porte. Avant le premier, la suite recommence.
    const ecart=rue-REPERE,glisse=((ecart%10)+10)%10,pas=glisse>5?glisse-10:glisse;
    let rangee=null;
    function enFace(){
      if(rangee)return rangee;rangee=[];const long=([,nom,t])=>{const [,,w,h]=P.planches.rue[nom];return t*w/h+.5;},tour=VUE.enFace.reduce((s,o)=>s+long(o),0);
      for(let n=ecart>0?-1:0;n<1;n++){let z=2+ecart+n*tour;for(const o of VUE.enFace){const l=long(o)-.5;if(z+l>2)rangee.push([o[1],o[2],z,z+l]);z+=l+.5;}}
      return rangee.reverse();
    }

    // La vraie rue vue de la salle : le trottoir, la chaussée, les cerisiers et les immeubles d'en face, chacun à sa distance. Un peu flous, derrière le verre.
    function dehors(v){
      const trous=TROUS.map(o=>ouverture(v,o)),vus=trous.filter(p=>max(...p.map(q=>q[0]))>v.gauche);if(!vus.length)return;
      const g=max(v.gauche,min(...vus.flat().map(q=>q[0])))-2,d=max(...vus.flat().map(q=>q[0]))+2,y=0,H=1000,s=.5,w=Math.ceil((d-g)*s),h=Math.ceil(H*s);if(w<2)return;
      const q=(toileRue??=document.createElement('canvas').getContext('2d'));if(q.canvas.width<w||q.canvas.height<h){q.canvas.width=max(q.canvas.width,w);q.canvas.height=max(q.canvas.height,h);}
      q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,w+2,h+2);q.setTransform(s,0,0,s,-g*s,-y*s);q.imageSmoothingQuality='medium';
      const l=v.l,hd={ombre:max(VUE.abri||0,1-v.jour),or:l.gold,gris:l.over},r={...v,c:q,h:hd,gauche:g,droite:d,garde:true,planche:n=>P.moment(n,hd),lueur:max(VUE.abri?.45:0,P.allumage(l))};
      const [a,b]=[0,1].map(i=>CIEL.jour[i].map((c,j)=>round(mix(mix(mix(c,CIEL.or[i][j],l.gold),CIEL.soir[i][j],hd.ombre),150-60*hd.ombre,.45*l.over*(1-hd.ombre))))),ciel=q.createLinearGradient(0,0,0,390);
      ciel.addColorStop(0,`rgb(${a})`);ciel.addColorStop(1,`rgb(${b})`);q.fillStyle=ciel;q.fillRect(g,0,d-g,H);
      const pierre=P.ton(r,VUE.pierre||[196,190,186]),route=P.ton(r,[104,106,116]);
      plat(r,-16,16,BAS,-2,70,pierre);
      // Une rue piétonne n'a ni chaussée ni bordure : un seul pavage, et ses joints.
      if(VUE.route){const [bord,voie]=VUE.route;plat(r,bord,voie,BAS,-2,70,route);plat(r,bord+voie-.12,.16,BAS,-2,70,P.ton(r,[150,148,150]));plat(r,bord+voie/2-.1,.14,BAS,-2,70,P.ton(r,[222,186,110]),.7);}
      else for(let i=0;i<9;i++)plat(r,-1.6-1.4*i,.04,BAS,-2,70,P.ton(r,[88,84,96]),.6);
      // Mouillé, le sol fonce comme dans la rue, et renvoie le ciel au loin.
      if(l.damp>.02){const eau=q.createLinearGradient(0,pied(BAS,60),0,pied(BAS,2));eau.addColorStop(0,P.encre(P.ciel(l),.42*l.damp));eau.addColorStop(1,P.encre(P.ciel(l),.06*l.damp));plat(r,-16,32,BAS,-2,70,`rgba(20,32,64,${(.42*l.damp).toFixed(3)})`);plat(r,-16,32,BAS,-2,70,eau);}
      for(const [nom,t,z0,z1] of enFace())pan(r,'rue',nom,[VUE.mur,VUE.mur],BAS,z0,z1,t,{ombre:.06});
      for(const [i,[X,q2,t]] of VUE.arbres.entries()){const l=t*1.1;pose(r,'rue',(VUE.arbre||'cerisier')+i%2,X-l/2,BAS,q2+pas,l,{t});}
      if(r.lueur>.02)for(const [X,z] of VUE.lampes){const q2=z+pas;barre(r,[[X,BAS,q2],[X,4.3+BAS,q2]],P.ton(r,[60,48,72]),.09);eclaire(r,X,4.3+BAS,q2,1.7,'#ffd2a0',VUE.halo*r.lueur);}
      // Les mêmes voiles que dans la rue (streetLight dans weather.js) : la nuit bleue, le soleil doré, le sol mouillé plus sombre.
      const couvre=(mode,encre,a,haut=0)=>{if(a<.006)return;q.globalCompositeOperation=mode;q.globalAlpha=a;q.fillStyle=encre;q.fillRect(g,haut,d-g,H);};
      couvre('multiply','#252a62',l.night*.5+l.over*.085);couvre('soft-light',l.day>.5&&l.gold<.5?'#fff2dc':'#ffb765',l.direct*(.16+.3*l.gold));
      q.globalCompositeOperation='source-over';q.globalAlpha=1;
      if(l.damp>.02){
        // Chaque réverbère s'étire sur la chaussée mouillée en une longue traînée.
        q.globalCompositeOperation='screen';for(const [X,z] of VUE.lampes){const q2=z+pas,x=vu(X,q2,v.eye),y=pied(BAS,q2),e=k(q2)*METRE;q.globalAlpha=min(1,.75*l.damp*r.lueur);q.drawImage(P.perle('#ffd2a0'),x-.35*e,y-.3*e,.7*e,4.6*e);}
        q.globalCompositeOperation='source-over';q.globalAlpha=1;
      }
      // La pluie tombe dehors, penchée par le vent ; par beau temps, quelques pétales passent.
      if(!P.calme.matches){
        if(l.wet>.02){q.strokeStyle='rgba(206,224,248,.5)';q.lineWidth=1.6;q.beginPath();const n=round(90*l.wet),pente=.07+.3*l.wind;for(let i=0;i<n;i++){const u=(i*.618034)%1,a=g+(d-g)*((u+v.t*.03*(1+i%3))%1),b=((v.t*(1.5+i%4*.2)+i*.377)%1)*1100-80,t=26+i%5*9;q.moveTo(a,b);q.lineTo(a-t*pente,b+t);}q.stroke();}
        else if(VUE.petales!==false)for(let i=0;i<9;i++){const p=(v.t*(.05+.012*(i%4))*(1+l.wind)+i*.37)%1,a=d-(d-g)*((i*.618+p*(.4+l.wind))%1),b=p*900;q.globalAlpha=.75*Math.sin(p*PI);q.fillStyle=P.ton(r,i%2?[255,196,222]:[255,232,242]);q.beginPath();q.ellipse(a,b,5+i%3,2.6,v.t*1.4+i,0,7);q.fill();}
        q.globalAlpha=1;
      }
      if(l.flash>.002){q.globalAlpha=.55*l.flash;q.fillStyle='#d6e6ff';q.fillRect(g,0,d-g,H);q.globalAlpha=1;}
      const {c}=v;c.save();c.beginPath();for(const p of vus)chemin(c,p);c.clip();c.drawImage(q.canvas,0,0,w,h,g,y,w/s,h/s);c.restore();
    }
    // Le verre : un voile clair le jour, un peu de la salle qui s'y reflète le soir, les gouttes quand il pleut.
    function vitre(v,o,graine,X=-.07){
      const p=ouverture(v,o,X),{c,l}=v;if(max(...p.map(q=>q[0]))<v.gauche)return;
      c.save();c.beginPath();chemin(c,p);c.clip();const [A,B,,D]=p,w=D[0]-A[0],h=A[1]-B[1],t=p[2],g=c.createLinearGradient(A[0],B[1],D[0],A[1]);
      g.addColorStop(0,`rgba(255,250,240,${(.16*v.jour+.03).toFixed(3)})`);g.addColorStop(.42,'rgba(255,250,240,0)');g.addColorStop(.55,`rgba(255,214,170,${(.05+.10*v.h.ombre).toFixed(3)})`);g.addColorStop(1,'rgba(255,240,224,0)');c.fillStyle=g;c.fillRect(A[0],min(B[1],t[1]),w,h+80);
      if(l.wet>.01&&window.HongdaeWeather?.windowRain&&w>8){c.transform(w/140,(t[1]-B[1])/140,0,(h+D[1]-t[1])/2/170,B[0],B[1]);HongdaeWeather.windowRain(c,140,170,v.t,l,graine,.4);}
      c.restore();
    }
    // L'épaisseur du mur dans une ouverture : le montant du fond, l'appui et le dessous du linteau.
    function embrasure(v,[u0,u1,b,h]){
      const e=FACADE.mur,z0=zDe(u1),z1=zDe(u0);if(vu(0,z1,v.eye)<v.gauche)return;
      // Le montant prend la lumière du dehors : clair au bord de la rue, sombre au bord de la salle.
      const c=v.c.createLinearGradient(vu(-e,z1,v.eye),0,vu(0,z1,v.eye),0);c.addColorStop(0,teinte(v,montant[0],1.02));c.addColorStop(.16,teinte(v,montant[1]));c.addColorStop(1,teinte(v,cadre,.9));face(v,-e,b,e,h-b,z1,c);plat(v,-e,e,b,z0,z1,b?teinte(v,cadre,1.12):teinte(v,seuil));if(h>P.OEIL)plat(v,-e,e,h,z0,z1,teinte(v,cadre,.6));
    }
    // Le soleil entre par la porte et les vitrines : chaque carreau se pose sur le sol, à sa vraie place. vitres : [z0, z1, bas, haut] de chaque vitre.
    function soleil(v,vitres){
      const {l,c}=v,f=l.strength*(1-.8*l.over)*v.jour*(1+1.1*l.gold);if(f<.03)return;const a=l.angle||0,r=P.rasant(l),encre=P.encre(P.soleil(l));
      const tache=(z0,z1,h0,h1)=>{for(const [m,q] of [[.05,.05],[.02,.09],[0,.10]])P.trace(v,[[h0*r-m,0,z0-m+h0*.3*a],[h1*r+m,0,z0-m+h1*.3*a],[h1*r+m,0,z1+m+h1*.3*a],[h0*r-m,0,z1+m+h0*.3*a]],encre,q*f);};
      c.save();c.globalCompositeOperation='screen';for(const o of vitres)tache(...o);
      // Par la porte, le soleil passe par les deux battants de verre ; ouverte, il entre d'un seul tenant.
      if(fixe){c.restore();return;}
      if(baies){const [u0,u1]=FACADE.porte,w=(u1-u0)/baies;if(!porte.tirees)tache(zDe(u1),zDe(u0),.02,haut);else for(let i=0;i<baies;i++)tache(zDe(u1)+i*w+marge,zDe(u1)+(i+1)*w-marge,bas,haut);c.restore();return;}
      const q=course(),b=PORTE.battant-marge,demi=(FACADE.porte[1]-FACADE.porte[0])/2-.01,H=PORTE.haut-.02;if(q>PORTE.course-.1)tache(AXEZ-demi,AXEZ+demi,.02,H);else{for(const [z0,z1] of battants(q))tache(max(AXEZ-demi,z0+marge),min(AXEZ+demi,z1-marge),bas,haut);if(q>.03)tache(AXEZ+(PORTE.seul?demi-q:-q),AXEZ+(PORTE.seul?demi:q),.02,H);}
      c.restore();
    }

    // --- La porte ---------------------------------------------------------------------------------------------
    // Une porte automatique, comme à l'entrée des boutiques de Séoul : un capteur voit qui approche, les deux battants glissent, puis se referment tout seuls.
    // C'est la même porte dans la rue et dans la salle : ouverte quand Hana entre, elle se referme derrière elle. Rien ne tourne, elle ne touche donc jamais personne.
    const porte={ouvert:0,tient:0,tirees:false},course=()=>PORTE.course*ease(porte.ouvert);
    // present : quelqu'un est devant le capteur, d'un côté ou de l'autre. x : où entendre la porte.
    function coulisse(dt,present,x,calme){
      if(fixe||baies&&!porte.tirees)return;
      porte.tient=present?.7:max(0,porte.tient-dt);const va=porte.tient>0;
      if(va&&porte.ouvert<=0)window.HongdaeAudio?.door?.(id,x);
      porte.ouvert=calme?+va:borne(porte.ouvert+(va?dt/.62:-dt/1.05));
    }
    const remet=entre=>{porte.ouvert=entre?1:0;porte.tient=entre?.3:0;};
    // Deux bandes claires en biais sur le verre de chaque battant : on voit que la porte est fermée, et elles glissent avec lui.
    function eclatVerre(v,z0,z1){
      const p=(a,h)=>[vu(PORTE.rail,z0+(z1-z0)*a,v.eye),pied(h,z0+(z1-z0)*a)],{c}=v,f=.10+.12*v.jour;if(p(1,1)[0]<v.gauche)return;
      for(const [h,t,j] of [[1.32,.5,1],[1.02,.16,.8]]){c.fillStyle=`rgba(240,244,248,${(f*j).toFixed(3)})`;c.beginPath();chemin(c,[p(0,h),p(0,h+t),p(1,h+t+.52),p(1,h+.52)]);c.fill();}
    }
    // Les baies du PIG & SOJU : tirées quand il pleut et très tard, comme dans la rue. Les deux du milieu glissent alors devant qui passe. Ouvertes, elles sont repliées l'une contre l'autre au bout de la façade.
    function grandesBaies(v){
      porte.tirees=!!window.KoreaIndustrielle?.baiesTirees(v.l);const [u0,u1]=FACADE.porte,w=(u1-u0)/baies,H=PORTE.haut,q=course(),noir=teinte(v,cadre,1.12);
      const cadres=(R,z0,z1)=>{for(const [a,b,h0,h1] of [[z0,z0+.055,0,H],[z1-.055,z1,0,H],[z0,z1,0,bas],[z0,z1,haut,H],[z0,z1,1,1.05]])P.trace(v,[[R,h0,a],[R,h1,a],[R,h1,b],[R,h0,b]],noir);};
      if(porte.tirees)for(const i of [0,1,4,5,2,3]){const d=i===2?-q:i===3?q:0,z0=zDe(u1)+i*w+d,R=PORTE.rail+(i===2||i===3?.05:0);vitre(v,[AXE-z0-w+.05,AXE-z0-.05,bas,haut],33+i*7,R);cadres(R,z0,z0+w);}
      else for(let i=0;i<3;i++){const z=zDe(u0)-.06-.09*(2-i),X=-.5,l=w*.98;if(vu(X+l,z,v.eye)<v.gauche)continue;v.c.save();v.c.globalAlpha*=.16;face(v,X,bas,l,haut-bas,z,'#cfe0f2');v.c.restore();for(const [x,h,a,t] of [[0,0,.055,H],[l-.055,0,.055,H],[0,0,l,bas],[0,haut,l,H-haut],[0,1,l,.05]])face(v,X+x,h,a,t,z,noir);}
    }
    function coulissante(v){
      if(monde(1.4+(fixe?PORTE.rail:0))<v.gauche)return;
      if(baies){grandesBaies(v);return;}
      const {haut:H,rail:R}=PORTE,q=course(),w={...v,garde:false};
      // Une porte de maison : son vantail de bois dans son cadre, et rien d'autre.
      if(fixe){pan(w,'porte','battant',[R,R],0,...fixe,H,{ombre:.04});return;}
      const [b,t,p]=PORTE.coffre;
      const a0=axeCoffre-b,a1=axeCoffre+b;barre(v,[[R,.004,a0],[R,.004,a1]],teinte(v,laiton,.86),.016);
      for(const [z0,z1,g] of battants(q)){
        pan(w,'porte','battant',[R,R],.02,z0,z1,H-.02,{ombre:.03});
        // La tranche du battant, puis ce qui est collé sur son verre.
        face(v,R-.045,.02,.045,H-.02,z0,teinte(v,cadre,.82));
        if(colle)pan(w,'porte',colle.nom,[R,R],colle.h,z0+colle.marge,z1-colle.marge,colle.t,{ombre:0,part:g>60?[0,1]:[1,0]});
        const m=g>60?z1-.2:z0+.2;pan(w,'porte','plaque',[R,R],1.42,m-.085,m+.085,.17,{ombre:0});
        vitre(v,[AXE-z1+marge,AXE-z0-marge,bas,haut],g,R);eclatVerre(v,z0+marge,z1-marge);
      }
      // Le coffre du moteur et son œil : vert quand la porte s'ouvre.
      plat(v,0,p,H,a0,a1,teinte(v,cadre,.5));pan(v,'porte','coffre',[p,p],H,a0,a1,t,{ombre:.03});face(v,0,H,p,t,a0,teinte(v,cadre,.8));
      eclaire(v,p,H+.13,axeCoffre,.07,porte.tient>0?'#8dffb0':'#ff7a5c',.9);
    }
    return {zDe,ouverture,dehors,vitre,embrasure,soleil,porte,course,coulisse,remet,coulissante};
  };
  window.KoreaDevanture.EN_FACE=EN_FACE;window.KoreaDevanture.VUES=VUES;
  // Où sont les battants quand la porte a glissé de q : [z du bord proche, z du bord lointain, lequel].
  window.KoreaDevanture.battants=({battant:l,seul,z:a=0},q)=>seul?[[a-l/2-q,a+l/2-q,59]]:[[a+q,a+q+l,59],[a-l-q,a-q,67]];
})();
