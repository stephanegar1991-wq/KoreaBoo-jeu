// Les pièces en volume : le moteur commun aux intérieurs, bâti sur la règle en mètres des rues (metres.js).
// On regarde la pièce de côté. X : la distance depuis la façade, dans l'épaisseur du bâtiment (la porte est à X=0, à gauche).
// h : la hauteur. z : la profondeur derrière la ligne où marche Hana ; z=0 est l'axe de la porte, le mur du fond est à z=fond.
// Une seule règle : k=5/(5+z) donne la taille, la hauteur sur l'image et la vitesse de chaque chose. Ne jamais régler l'une sans les autres.
// KoreaPiece({...}) rend les outils d'une pièce ; chaque pièce s'inscrit ensuite dans KoreaPieces (cafe.js).
(() => {
  'use strict';
  const {min,max,abs,sin,cos,round,hypot,PI}=Math;
  const REGLE={horizon:380,ligne:902,recul:5,oeil:1.8,metre:290};
  // La taille d'un adulte, la même que dans les rues.
  const TAILLE=1.65;
  // Le soir, un meuble prend la couleur chaude des lampes. Le même calcul que Tests/decors-cafe.cjs.
  const SOIR=[.78,.69,.68];
  const borne=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
  window.KoreaPieces??={};
  window.KoreaPiece=({large:L,fond:Z,plafond:C,dossier,planches,noms,ailleurs={}})=>{
    const T=KoreaMetres({large:0,dossier,planches,noms,ailleurs,regle:REGLE,penombre:()=>0});
    const {HORIZON,METRE,OEIL,RECUL,k,pied,vu,monde,pose,pan,trace,plat,face,barre,ombre,socle,eclaire}=T;
    // Du point de l'image où sont les pieds à la profondeur, et l'inverse.
    const fondDe=foot=>RECUL*(METRE*OEIL/max(1,foot-HORIZON)-1),piedDe=z=>pied(0,z);
    // Un mètre vers le fond fait monter les pieds sur l'image : de moins en moins, plus on s'éloigne.
    const fuite=foot=>OEIL*k(fondDe(foot))**2/RECUL;
    const taille=foot=>TAILLE*METRE*k(fondDe(foot));
    const large=L*METRE;
    // La caméra s'arrête quand toute la porte est à l'écran, et à la même distance du mur du bout. pres : le bord proche de la porte.
    function bornes(view,pres=-.61){
      const loin=(view/2-30)/k(pres);
      return large<2*loin?[large/2-view/2,large/2-view/2]:[loin-view/2,large-loin-view/2];
    }

    function regard(c,time,camera,view){
      const v=T.regard(c,0,time,camera,view),{l}=v,jour=KoreaLumiere.jour(l);
      // Un écran étroit et haut montre un peu plus que la pièce : rien ne doit y manquer.
      v.jour=jour;v.garde=true;v.h={ombre:1-jour,or:.3*l.gold*(1-l.night),gris:0};v.planche=nom=>T.moment(nom,v.h);
      // La force des lampes : douces le jour, franches le soir.
      v.lampes=.3+.7*(1-jour);
      return v;
    }
    // Une couleur posée par le jeu, dans la lumière du moment.
    const teinte=(v,rvb,f=1)=>{const n=v.h.ombre,o=v.h.or*.36;return 'rgb('+rvb.map((c,i)=>round(borne(c*f*(1-n*(1-SOIR[i]))*(1-o*[0,.31,.45][i]),0,255))).join()+')';};

    // Un sol ou un plafond déjà en perspective exacte : quand l'œil avance, il se penche autour de la ligne d'horizon, comme un vrai.
    // haut : où l'image commence. periode : en mètres. h : la hauteur du plan (0 : le sol).
    function etendue(v,nom,haut,periode,h=0){
      const img=v.planche(nom),{c}=v,D=(OEIL-h)*METRE,P=periode*METRE,n=round(v.eye/P),r=v.eye-n*P,w=img.naturalWidth||img.width,t=img.naturalHeight||img.height;
      c.save();c.transform(1,0,-r/D,1,n*P+r*(HORIZON+D)/D,0);c.drawImage(img,-w/2,haut);c.restore();
    }

    // Un dessin vu du dessus, couché à plat à la hauteur h : un tapis, le dessus d'un lit. X : son bord gauche. z : son bord proche ; p : sa profondeur. Le bas du dessin est vers nous.
    // Il est peint une fois, vu bien en face, puis il se penche quand l'œil avance, comme le sol : sa perspective reste exacte.
    const couches=new Map();
    function etale(v,atlas,nom,{X,l,h=0,z,p}){
      const box=planches[atlas]?.[nom];if(!box||h>=OEIL)return;const {c}=v,D=(OEIL-h)*METRE,m=monde(X+l/2),y0=pied(h,z+p),y1=pied(h,z),W=l*METRE*k(z),bords=[vu(X,z,v.eye),vu(X,z+p,v.eye),vu(X+l,z,v.eye),vu(X+l,z+p,v.eye)];
      if(T.loin(v,min(...bords),max(...bords)))return;
      const S=Math.ceil(min(1.6,max(.75,c.getTransform().a))*8)/8,jour=[v.h.ombre,v.h.or].map(a=>round(a*28)).join()+' '+S+' '+T.etat(),cle=[atlas,nom,X,h,z].join();
      let q=couches.get(cle);if(!q)couches.set(cle,q={jour:''});const tourne=T.refait(q,q.jour!==jour,'dessin',2),w=tourne||!q.w?Math.ceil(W*S)+2:q.w,n=tourne||!q.h?Math.ceil((y1-y0)*S)+2:q.h;
      if(T.casier(q,w,n)||tourne){
        q.jour=jour;const img=v.planche(atlas),[x,y,L,H]=box,ou=Y=>borne((z+p-RECUL*(D/(Y-HORIZON)-1))/p),pas=1/S;
        T.dansSaCase(q,[w/(W+2/S),0,0,n/(y1-y0+2/S),w/2,(1/S-y0)*n/(y1-y0+2/S)],'high',g=>{for(let Y=y0;Y<y1;Y+=pas){const a=ou(Y),b=ou(min(y1,Y+pas)),e=l*(Y+pas/2-HORIZON)/D*METRE;g.drawImage(img,x,y+H*a,L,max(.5,H*(b-a)),-e/2,Y,e,pas+.35);}});
      }
      const r=v.eye-m;c.save();c.transform(1,0,-r/D,1,m+r*(HORIZON+D)/D,0);c.drawImage(q.c.canvas,q.x,q.y,q.w,q.h,-W/2-1/S,y0-1/S,W+2/S,y1-y0+2/S);c.restore();
    }

    // Une boîte : le devant dessiné, le côté que l'on découvre, le dessus si on le voit, le dessous si elle est plus haut que les yeux.
    // devant et cote : [planche, dessin]. dessus, flanc, dessous : une couleur.
    function boite(v,{X,l,h=0,t,z,p,devant,cote,dessus,flanc,dessous,part,ombreCote=.12,filet}){
      const d=z+p,a=monde(X)>v.eye,b=monde(X+l)<v.eye,ici=a?X:b?X+l:null;
      if(ici!==null){
        const sens=a?-1:1;
        if(cote)pan(v,...cote,[ici,ici],h,z,d,t,{face:sens,ombre:ombreCote,part:sens>0?[0,1]:[1,0]});
        else if(flanc)trace(v,[[ici,h,z],[ici,h,d],[ici,h+t,d],[ici,h+t,z]],teinte(v,flanc,a?.8:.92));
      }
      if(dessus&&h+t<OEIL)plat(v,X,l,h+t,z,d,teinte(v,dessus));
      if(dessous&&h>OEIL)plat(v,X,l,h,z,d,teinte(v,dessous));
      if(devant)pose(v,...devant,X,h,z,l,{t,part});else if(flanc)face(v,X,h,l,t,z,teinte(v,flanc));
      if(filet&&h+t<OEIL)barre(v,[[X,h+t,z],[X+l,h+t,z]],teinte(v,filet),.012);
    }
    // Un plateau rond : un vrai cercle vu à sa hauteur, son épaisseur, son bord de laiton. droit : le dessus d'un objet dont le corps est dessiné de face (un pouf), sans le biais de la perspective, pour rester posé dessus.
    function rond(v,X,h,z,r,{e=.032,encre=[176,116,74],bord=[214,166,88],clair=[214,152,102],droit=false}={}){
      const {c}=v,x=vu(X,z,v.eye),R=r*METRE*k(z);if(T.loin(v,x-R,x+R))return;
      const large=a=>droit?x+R*cos(a):vu(X+r*cos(a),z+r*sin(a),v.eye),cercle=H=>{c.beginPath();for(let i=0;i<=28;i++){const a=i/28*2*PI;c.lineTo(large(a),pied(H,z+r*sin(a)));}c.closePath();};
      c.save();cercle(h-e);c.fillStyle=teinte(v,encre,.55);c.fill();
      c.strokeStyle=teinte(v,bord,.8);c.lineWidth=max(1,e*METRE*k(z));c.beginPath();for(let i=0;i<=16;i++){const a=PI+i/16*PI;c.lineTo(large(a),pied(h-e/2,z+r*sin(a)));}c.stroke();
      cercle(h);const g=c.createLinearGradient(x-R,0,x+R,0);g.addColorStop(0,teinte(v,clair));g.addColorStop(.55,teinte(v,encre));g.addColorStop(1,teinte(v,encre,.9));c.fillStyle=g;c.fill();
      c.strokeStyle=teinte(v,bord);c.lineWidth=max(1,.008*METRE*k(z));c.stroke();c.restore();
    }
    // Le sol est ciré : ce qui est posé dessus s'y devine, à l'envers, exactement sous lui. Plus on s'éloigne du pied de l'objet, moins on le voit.
    function reflet(v,atlas,nom,X,z,l,t,force=.09,{part,miroir=false,h=0}={}){
      const box=planches[atlas]?.[nom];if(!box)return;let [x,y,w,q]=box;if(part){x+=w*part[0];w*=part[1]-part[0];}
      const e=k(z)*METRE,a=vu(X,z,v.eye),b=pied(-h,z);t??=l*q/w;if(T.loin(v,a,a+l*e))return;
      // Le reflet d'un meuble est gardé, déjà fondu vers le haut : un seul dessin par image au lieu de six. Il n'est refait que si l'heure change.
      const img=v.planche(atlas),vus=min(.95,t),jour=round((v.h?.ombre||0)*32)+' '+round((v.h?.or||0)*32)+' '+T.etat(),cle=x+' '+y+' '+w+' '+round(vus/t*200),H=round(256*max(.25,vus/.95)),W=borne(H*l/vus,8,1024)|0;
      let g=fanes.get(img);if(!g)fanes.set(img,g=new Map());let r=g.get(cle);if(!r)g.set(cle,r={c:document.createElement('canvas').getContext('2d'),jour:''});
      if(T.refait(r,r.jour!==jour,'dessin',2)){
        r.jour=jour;const p=r.c;if(p.canvas.width!==W||p.canvas.height!==H){p.canvas.width=W;p.canvas.height=H;}
        p.globalCompositeOperation='copy';p.drawImage(img,x,y+q*(1-vus/t),w,q*vus/t,0,0,W,H);
        p.globalCompositeOperation='destination-in';const f=p.createLinearGradient(0,H,0,0);for(let i=0;i<=6;i++)f.addColorStop(i/6,`rgba(0,0,0,${(borne(1-i/6)**1.3).toFixed(3)})`);p.fillStyle=f;p.fillRect(0,0,W,H);
      }
      const {c}=v,s=miroir?-1:1;c.save();c.translate(s<0?a+l*e:a,b);c.scale(s,-1);c.globalAlpha*=force;c.drawImage(r.c.canvas,0,0,W,H,0,-vus*e,l*e,vus*e);c.restore();
    }
    const fanes=new WeakMap();
    // Le même reflet pour n'importe quel dessin posé à [a, b], de l par t points à l'image. vus : la hauteur qui se reflète.
    function miroite({c},img,[x,y,w,q],a,b,l,t,vus,force,sens=1){
      const N=6;vus=min(vus,t);c.save();c.translate(sens<0?a+l:a,b);c.scale(sens,-1);const f=c.globalAlpha*force;
      for(let i=0;i<N;i++){const h0=vus*i/N,h1=vus*(i+1)/N;c.globalAlpha=f*(1-(i+.3)/N)**1.3;c.drawImage(img,x,y+q*(1-h1/t),w,q*(h1-h0)/t,0,-h1,l,h1-h0);}c.restore();
    }
    // Une porte ou un portillon qui tourne sur ses gonds. gond : [X, z]. vers : où pointe son bord libre, [dx, dz].
    // Le dessin montre la face intérieure : la poignée à gauche, les gonds à droite. dos : l'autre face, retournée. On voit l'une ou l'autre selon l'angle, jamais les deux.
    function battant(v,atlas,nom,[X,z],l,h,t,[dx,dz],{dos=nom,tranche=[96,54,40],epais=.045}={}){
      const n=[dz*epais,-dx*epais],libre=[X+l*dx,z+l*dz],bout=([a,b])=>[a+n[0],b+n[1]],xa=vu(libre[0],libre[1],v.eye),xb=vu(X,z,v.eye),dedans=xa<xb,o={ombre:.04+.1*abs(dx),part:[0,1],face:1};
      // La tranche du bord libre : elle ne dépasse que si on peut la voir.
      const q=bout(libre);trace(v,[[libre[0],h,libre[1]],[q[0],h,q[1]],[q[0],h+t,q[1]],[libre[0],h+t,libre[1]]],teinte(v,tranche,dedans?.9:1.15));
      if(dedans)pan(v,atlas,nom,[libre[0],X],h,libre[1],z,t,o);
      else{const g=bout([X,z]);pan(v,atlas,dos,[g[0],q[0]],h,g[1],q[1],t,o);}
    }
    // Une suspension : son fil part du plafond, sa lumière éclaire ce qui est dessous. h : le bas de la lampe.
    function suspension(v,atlas,nom,{X,h,z,l,encre='#ffc98a',rayon=.8,balance=0}){
      const box=planches[atlas]?.[nom];if(!box)return;const t=l*box[3]/box[2],d=T.calme.matches?0:balance*sin(v.t*.7+X);
      barre(v,[[X,C,z],[X+d*.6,h+t*.96,z]],teinte(v,[52,36,38]),.012);
      pose(v,atlas,nom,X-l/2+d,h,z,l);
      eclaire(v,X+d,h+.02,z,rayon,encre,.62*v.lampes);eclaire(v,X+d,h+.03,z,rayon*.26,'#fff0d2',.75*v.lampes);
    }
    // Un spot rond, encastré dans le plafond : son verre, son bord et sa petite lueur.
    function encastre(v,X,z,{r=.07,bord=[214,176,112]}={}){
      const {c}=v,x=vu(X,z,v.eye),y=pied(C,z),R=r*METRE*k(z),e=max(1.2,abs(pied(C,z-r)-pied(C,z+r))/2);if(T.loin(v,x-R*3,x+R*3))return;
      c.fillStyle=teinte(v,bord);c.beginPath();c.ellipse(x,y,R*1.25,e*1.25,0,0,7);c.fill();c.fillStyle='#fff3da';c.beginPath();c.ellipse(x,y,R,e,0,0,7);c.fill();eclaire(v,X,C-.03,z,.24,'#fff0d2',.6*v.lampes);
    }
    // Une planche tenue au mur, et ce qui est posé dessus : [dessin, X, largeur, recul].
    function tablette(v,atlas,{X,l,h,z,p=.32,t=.035,flanc,dessus,dessous=[74,48,40],filet},choses=[]){
      boite(v,{X,l,h,t,z,p,flanc,dessus,dessous,filet:h<OEIL?filet:undefined});for(const [nom,x,w,r=.14] of choses)pose(v,atlas,nom,x-w/2,h+t,z+r,w);
    }
    // Un miroir : ce que l'on y voit est la pièce elle-même, chaque chose aussi loin derrière le verre qu'elle est devant.
    // [X0, X1], [h0, h1], z : la place du verre. trou(c) : son contour. decor(derriere) : le côté de la pièce que l'on ne voit pas autrement ; derriere(z) donne la profondeur dans le reflet. v.doubles : ceux qui passent devant.
    function glace(v,{X0,X1,h0=0,h1,z,trou,decor}){
      const {c}=v,g=vu(X0,z,v.eye),d=vu(X1,z,v.eye),derriere=q=>2*z-q;if(T.loin(v,g,d))return;
      c.save();c.beginPath();trou(c);c.clip();decor(derriere);
      // Ceux qui sont devant lui, du plus loin au plus proche dans le reflet.
      for(const [X,Q,dessine] of [...v.doubles||[]].sort((m,n)=>m[1]-n[1])){
        const zv=derriere(Q),x=vu(X,zv,v.eye),e=k(zv)/k(Q),R=METRE*k(zv)*.7;if(x+R<g||x-R>d)continue;
        c.save();c.translate(x,piedDe(zv));c.scale(e,e);c.translate(-vu(X,Q,v.eye),-piedDe(Q));dessine(v);c.restore();
      }
      // Le verre : un léger voile et deux éclats en biais.
      const y=pied(h1,z),w=c.createLinearGradient(g,y,d,y+(d-g)*1.7),f=.1+.1*v.jour;for(const [at,s] of [[0,.7],[.3,.1],[.42,.9],[.5,.35],[.52,.05],[1,.25]])w.addColorStop(at,`rgba(255,250,244,${(f*s).toFixed(3)})`);c.fillStyle=w;c.fillRect(g,y-20,d-g,pied(h0,z)-y+30);
      c.restore();
    }
    // La lampe posée sur le parquet ciré : une longue lueur verticale, là où l'œil verrait son reflet.
    function lueurAuSol(v,X,h,z,encre,force){
      const {c}=v,x=vu(X,z,v.eye),y=pied(-h,z),e=k(z)*METRE,r=.34*e;if(force<.01||T.loin(v,x-r,x+r))return;
      c.save();c.globalCompositeOperation='screen';c.globalAlpha*=min(1,force);c.drawImage(T.perle(encre),x-r,min(y,1120)-1.5*e,2*r,3*e);c.restore();
    }
    // --- Le temps qu'il fait dehors, dans la pièce ---------------------------------------------------------------
    // La pièce lit la même horloge que la rue (HongdaeWeather.evening) : même heure, même pluie, même éclair, au même instant.
    // soleil : la couleur du soleil qui entre, blond à midi, rose le matin, orange le soir. ciel : la lumière du ciel, bleu-gris quand il est couvert.
    const melange=(a,b,t)=>a.map((c,i)=>mix(c,b[i],borne(t))),encre=(c,a=1)=>`rgba(${c.map(n=>round(n)).join()},${a.toFixed(3)})`;
    const soleil=l=>melange(melange([255,226,178],[255,204,170],l.morning),[255,146,66],l.gold);
    const ciel=l=>melange(melange(melange([206,226,240],[255,188,140],l.gold*.75),[170,190,222],l.over),[92,108,184],l.night);
    // Plus le soleil est bas, plus ses taches s'allongent sur le sol.
    const rasant=l=>1.05+1.15*l.gold+.3*l.morning;
    // Le voile du temps, posé à la fin sur toute la pièce et ses gens : gris-bleu sous les nuages, doré au couchant. Il s'efface en s'éloignant des vitrines.
    function atmosphere(v,porte=5){
      const {c,l}=v,x0=monde(0),voile=(mode,rvb,pres,loin,fin)=>{
        if(pres<.008)return;const g=c.createLinearGradient(x0,0,monde(fin),0);g.addColorStop(0,encre(rvb,pres));g.addColorStop(.5,encre(rvb,mix(pres,loin,.68)));g.addColorStop(1,encre(rvb,loin));
        c.globalCompositeOperation=mode;c.fillStyle=g;c.fillRect(v.gauche-4,-4,v.droite-v.gauche+16,1100);
      };
      c.save();
      const gris=l.over*(1-.45*l.night),chaud=l.direct*(1-l.over);
      voile('multiply',[166,184,222],.62*gris,.44*gris,L);
      voile('soft-light',soleil(l),chaud*(.2*l.morning+.62*l.gold),chaud*(.1*l.morning+.3*l.gold),L);
      voile('screen',ciel(l),.08*v.jour*(1-.6*l.gold)+.02*l.night,0,porte);
      if(l.gold>.02)voile('screen',soleil(l),.075*chaud*l.gold,0,porte*1.5);
      // L'éclair traverse les vitrines : il blanchit d'abord ce qui est près d'elles.
      if(l.flash>.002)voile('screen',[206,226,255],.42*l.flash,.1*l.flash,L);
      c.restore();
    }
    // --- Ce qui sert à toutes les pièces ---------------------------------------------------------------------------
    // La lumière reçue par quelqu'un : les lampes proches et le jour qui entre par la façade. LAMPES : [X, z, hauteur, force].
    // eclat : la couleur de ces lampes, chaude sauf dans un lieu de néons.
    const eclairage=(LAMPES,eclat=[255,190,122])=>(X,z,v)=>{
      let total=0,place=0;const rvb=[0,0,0],ajoute=(ou,r,force,encre)=>{const d=(ou-X)/r,f=force/(1+d*d)**2;total+=f;place+=ou*f;encre.forEach((c,i)=>rvb[i]+=c*f);},l=v.l;
      for(const [x,q,,f] of LAMPES)ajoute(x,1.05,f*(.62+.5*v.h.ombre)*(1-.5*v.jour)/(1+(q-z)**2*.12),eclat);
      ajoute(-.4,3.2,1.5*l.direct*(1-.4*l.over),soleil(l));ajoute(-.2,4.2,.85*v.jour+.1,ciel(l));
      const hex='#'+rvb.map(c=>round(c/total).toString(16).padStart(2,'0')).join('');
      return {origin:vu(place/total,z,v.eye),alpha:.034+.079*total/(1+total),force:total/(1+total),sombre:1,jour:v.jour,color:hex,room:{a:{polish:.15,sill:140},w:large,h:1080,cam:v.eye}};
    };
    // Hana avance pas à pas, jamais à travers un meuble. libre(X, z) : peut-on marcher ici ? pres et loin() : les deux bords de l'allée.
    const marche=(libre,pres,loin)=>(x,foot,nx,nfoot)=>{
      let X=x/METRE,z=fondDe(foot);const X1=nx/METRE,z1=borne(fondDe(nfoot),pres,loin());
      const va=(a,b,c,d)=>{const n=max(1,Math.ceil(hypot(c-a,d-b)/.03));for(let i=1;i<=n;i++)if(!libre(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true;};
      // L'allée se resserre devant elle (l'étalage d'une vitrine) : elle s'écarte à temps, sans perdre son élan ni buter.
      const d=abs(X1-X),sens=X1>X?1:-1;
      if(d>1e-5)for(let a=d;a<.7;a+=.1){
        if(libre(X+sens*a,z))continue;
        let q=.03;while(q<=.63&&!libre(X+sens*a,z-q))q+=.03;if(q>.63)break;
        const ecart=min(q,max(d,.006)*max(.4,q/max(a-.06,.06)));
        if(va(X,z,X1,z-ecart))return {x:X1*METRE,foot:piedDe(z-ecart)};
        if(va(X,z,X,z-ecart))return {x:X*METRE,foot:piedDe(z-ecart)};break;
      }
      if(va(X,z,X1,z))X=X1;
      if(va(X,z,X,z1))z=z1;
      return {x:X*METRE,foot:piedDe(z)};
    };
    // Les choses à cliquer. CIBLES : où marche Hana pour chaque chose (X), sa place [gauche, droite, bas, haut, profondeur] et son signe [X, hauteur, profondeur]. porte : [z du bord proche, z du bord lointain, haut, X] ; X, quand la porte est en retrait.
    const reperes=(CIBLES,porte)=>{
      // Dans une pièce où plusieurs personnes parlent, chacune a sa place : CIBLES porte son nom.
      const type=t=>t.type==='prop'?t.prop.type:CIBLES[t.npc?.id]?t.npc.id:t.type;
      return {type,cible:t=>CIBLES[type(t)].X*METRE,
        zone(t,eye){
          if(t.type==='exit'){const a=vu(porte[3]||0,porte[0],eye),b=vu(porte[3]||0,porte[1],eye);return [a,max(b,a+90),pied(porte[2],0),pied(0,-.3)];}
          const q=CIBLES[type(t)].zone;return q?[vu(q[0],q[4],eye),vu(q[1],q[4],eye),pied(q[3],q[4]),pied(q[2],q[4])]:null;
        },
        repere(t,eye){const q=CIBLES[type(t)].signe;return {x:vu(q[0],q[2],eye),y:pied(q[1],q[2])};}};
    };
    return {...T,planches,eclairage,marche,reperes,soleil,ciel,rasant,atmosphere,encre,REGLE,L,Z,C,TAILLE,SOIR,mix,large,fondDe,piedDe,fuite,taille,bornes,regard,teinte,etendue,etale,boite,rond,reflet,miroite,battant,suspension,encastre,tablette,glace,lueurAuSol,hypot};
  };
  // --- Une personne au sol d'une pièce : son reflet dans le parquet, puis son ombre ---
  function halo(c,x,y,rx,ry,col,power){
    if(power<.001)return;
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(.38,col+'85');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.globalAlpha=power;c.fillRect(-1,-1,2,2);c.restore();
  }
  let shadowInk,glaze;
  // Sample the exact posed frame once, including jacket, hair and shoe roll.
  // Floor reflections compress downwards and fade in the surface grain.
  function auSol(c,light,image,sx,sy,sw,sh,pivot,x,foot,height,dir,tilt,lift){
    if(light.behindCounter)return;
    const {a,h}=light.room;
    const width=sw*height/sh,dx=-pivot*height/sh;
    // The posed image is read once, into a small tile: the reflection and the shadow both come from it.
    glaze??=Object.assign(document.createElement('canvas'),{width:288,height:288}).getContext('2d');
    const g=glaze,gw=Math.max(40,Math.min(288,Math.ceil(288*sw/sh)));
    g.globalCompositeOperation='copy';g.drawImage(image,sx,sy,sw,sh,0,0,gw,288);
    // Project the dressed pose along the floor, fading away from the shoe.
    const delta=Math.tanh((x-light.origin)/(.20*h));
    if(!shadowInk){
      const tile=document.createElement('canvas');tile.width=112;tile.height=160;
      shadowInk=tile.getContext('2d');
      const fade=shadowInk.createLinearGradient(0,0,0,160);
      fade.addColorStop(0,'#271c370e');fade.addColorStop(1,'#21152fef');
      shadowInk.fillStyle=fade;
    }
    const p=shadowInk;
    p.clearRect(0,0,112,160);p.globalCompositeOperation='source-over';
    p.drawImage(g.canvas,0,0,gw,288,0,0,112,160);
    p.globalCompositeOperation='source-in';p.fillRect(0,0,112,160);
    // The finer reflected detail is strongest at the soles, and fades towards the head.
    if(!g.fade){g.fade=g.createLinearGradient(0,0,0,288);g.fade.addColorStop(0,'#0000001a');g.fade.addColorStop(1,'#000');g.fillStyle=g.fade;}
    g.globalCompositeOperation='destination-in';g.fillRect(0,0,gw,288);
    c.save();c.translate(x,foot);c.transform(dir,0,0,-.43,0,0);c.rotate(tilt);c.globalAlpha*=a.polish;
    c.drawImage(g.canvas,0,0,gw,288,dx,-height-lift,width,height);c.restore();
    c.save();c.translate(x,foot);c.transform(dir,0,-.48*delta,-.204,0,0);
    c.rotate(tilt);c.globalAlpha*=.125+light.alpha*1.57;
    c.drawImage(p.canvas,dx,-height-lift,width,height);c.restore();
    c.save();c.globalCompositeOperation='multiply';
    halo(c,x+height*.09*delta,foot+height*.022,height*.31,height*.047,'#40243b',.36);
    halo(c,x,foot,height*.17,height*.019,'#301a2c',.48);
    c.restore();
  }
  window.KoreaPiece.auSol=auSol;
  window.KoreaPiece.REGLE=REGLE;window.KoreaPiece.SOIR=SOIR;window.KoreaPiece.TAILLE=TAILLE;
})();
