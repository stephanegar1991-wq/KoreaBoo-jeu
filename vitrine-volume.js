// Une boutique en volume vue de la rue : exactement la salle où l'on entre, avec les mêmes meubles aux mêmes places, regardée par ses vitrines et sa porte.
// Dans la salle, X est la distance depuis la façade et z la profondeur. Vue de la rue, la salle tourne d'un quart de tour : X devient la profondeur, z la place le long de la façade.
//   place(z) : où se trouve ce point dans la rue. recule(X) : sa distance derrière la façade, mur compris.
// Tout suit la règle de la rue où elle se trouve (grande-rue.js, rue-calme.js) : rien n'est peint à plat, chaque chose est à sa vraie distance.
//   miroir : la salle est vue avec sa façade à droite (boutique-volume.js) ; ici, toute la vitrine est retournée autour du milieu du bâtiment.
//   quartier : sa rue. sol : la hauteur de son plancher au-dessus du trottoir ; toutes les hauteurs de la salle comptent depuis lui.
// Commun à toutes les boutiques : chacune (cafe-rue.js, style-rue.js) donne sa coque, ses meubles et ses couleurs.
//   atlas : sa planche dans la grande rue. piece : sa salle. haut : le haut de ses ouvertures. encres : ses couleurs. colle : ce qui est collé sur sa porte. ombre : la teinte du dedans, vu en plein jour ; une liste [rouge, vert, bleu] garde ses couleurs franches, pour une salle claire.
//   meuble(t) : range ses meubles, t.met(X, dessin). coque(v, t) : le sol, le plafond et les murs. cadre(v, t) : les montants de la devanture, devant la porte. vivants(v) : ce qui change pendant qu'on regarde ; quand la clé change, la salle est refaite.
(() => {
  'use strict';
  const {min,max,abs,round,ceil}=Math;
  window.KoreaVitrines??={};
  const RUES={hongdae:()=>window.KoreaGrandeRue,calme:()=>window.KoreaRueCalme,industrielle:()=>window.KoreaIndustrielle};
  // La même rue, comptée depuis un plancher plus haut que le trottoir (s), et depuis sa façade quand elle est en retrait de la règle (f : dans la Rue industrielle, les façades sont à 4,17 m).
  const releve=(G,s,f=0)=>{
    if(!s&&!f)return G;const p3=l=>l.map(([X,h,z])=>[X,h+s,z+f]);
    return {...G,OEIL:G.OEIL-s,k:z=>G.k(z+f),vu:(X,z,e)=>G.vu(X,z+f,e),pied:(h,z)=>G.pied(h+s,z+f),pose:(v,A,n,X,h,z,...q)=>G.pose(v,A,n,X,h+s,z+f,...q),pan:(v,A,n,X,h,a,b,...q)=>G.pan(v,A,n,X,h+s,a+f,b+f,...q),face:(v,X,h,l,t,z,...q)=>G.face(v,X,h+s,l,t,z+f,...q),
      plat:(v,X,l,h,a,b,...q)=>G.plat(v,X,l,h+s,a+f,b+f,...q),trace:(v,l,...q)=>G.trace(v,p3(l),...q),barre:(v,l,...q)=>G.barre(v,p3(l),...q),eclaire:(v,X,h,z,...q)=>G.eclaire(v,X,h+s,z+f,...q),plan:(v,n,X,[a,b],[c,d],...q)=>G.plan(v,n,X,[a+s,b+s],[c+f,d+f],...q),ombre:s?()=>{}:(v,X,z,...q)=>G.ombre(v,X,z+f,...q)};
  };
  // Quand on marche, une vitrine sur trois est repeinte à chaque image. Les autres gardent leur dessin, glissé comme le milieu de leur salle : au pas, l'écart reste sous un point ; en courant, sous trois.
  const TOURS={industrielle:[4,34]},TOUR=[3,24];let regard=null,image=0,rang=0;
  const attend=(v,tour)=>{if(regard!==v){regard=v;image++;rang=0;}return (image+rang++)%tour>0;};
  // Les boutiques que l'on va bientôt voir se préparent un peu avant (metres.js, approche). BIENTOT : à quelle distance du bord de l'écran.
  const BIENTOT=700;let vue=null;
  const arrive=(v,quartier)=>{if(vue===v||!window.KoreaDeballe)return;vue=v;for(const s of Object.values(window.KoreaVitrines))if(s.quartier===quartier)s.approche?.(v);};
  window.KoreaVitrine=({id,atlas:A,piece,haut,encres,colle,ombre='44,16,30',coque,meuble,cadre:devanture,vivants=()=>'',quartier='hongdae',sol=0,miroir=false})=>{
    // Dans la Rue industrielle, sombre et pleine de monde, une salle glisse une image de plus avant d'être refaite : le jeu reste fluide sous la pluie.
    const [tour,COURT]=TOURS[quartier]||TOUR;
    const {laiton,cadre,sombre,seuil=[150,120,96]}=encres;
    let G,C,P,B,R,glisse; // glisse : de combien le milieu de la salle suit l'œil.
    function relie(){
      if(G)return true;R=RUES[quartier]();if(!R||!piece())return false;
      G=releve(R.moteur,sol,R.ZF);C=piece();P=C.PLAN;B=R.BATIMENTS.find(b=>b.id===id);glisse=1-(G.k(recule(.4))+G.k(recule(P.L)))/2;Object.assign(t,{G,C,P,B});return true;
    }
    const place=z=>B.X+P.AXE-z,recule=X=>X+P.FACADE.mur;
    const teinte=(v,rvb,f=1)=>{const n=v.h.ombre,o=v.h.or*.36,S=KoreaPiece.SOIR;return 'rgb('+rvb.map((c,i)=>round(min(255,c*f*(1-n*(1-S[i]))*(1-o*[0,.31,.45][i])))).join()+')';};
    const boites=()=>(R||RUES[quartier]())?.planches[A];
    // Un dessin posé face à la rue, son milieu à la place z.
    const sur=(v,nom,X,z,h,l,o)=>G.pose(v,A,nom,place(z)-l/2,h,recule(X),l,o);
    // Un dessin sur un pan qui s'enfonce, tourné vers la porte (les murs et les meubles de gauche).
    const flanc=(v,nom,z,X0,X1,h,t,o)=>G.pan(v,A,nom,[place(z),place(z)],h,recule(X0),recule(X1),t,{ombre:.06,...o});
    function rond(v,X,z,h,r,encre=[190,124,80]){
      const {c}=v,q=recule(X),x=G.vu(place(z),q,v.eye),R=r*G.k(q)*G.METRE,y=G.pied(h,q),e=abs(G.pied(h,q-r)-G.pied(h,q+r))/2;if(G.loin(v,x-R,x+R))return;
      c.fillStyle=teinte(v,encre,.5);c.beginPath();c.ellipse(x,y+max(1,.032*G.k(q)*G.METRE),R,max(.6,e),0,0,7);c.fill();
      c.fillStyle=teinte(v,encre,1.08);c.beginPath();c.ellipse(x,y,R,max(.6,e),0,0,7);c.fill();c.strokeStyle=teinte(v,laiton);c.lineWidth=1;c.stroke();
    }
    const lampe=(v,nom,X,z,h,l)=>{const q=recule(X),n=v.h.ombre;G.barre(v,[[place(z),P.C,q],[place(z),h+l*.7,q]],teinte(v,[52,36,38]),.012);sur(v,nom,X,z,h,l);G.eclaire(v,place(z),h+.02,q,l>.3?1:.6,'#ffc98a',.5+.16*n);G.eclaire(v,place(z),h+.03,q,.22,'#fff0d2',.7+.1*n);};
    const encastre=(v,X,z,r=.07)=>{const {c}=v,q=recule(X),x=G.vu(place(z),q,v.eye),R=r*G.METRE*G.k(q),e=max(.7,abs(G.pied(P.C,q-r)-G.pied(P.C,q+r))/2);if(G.loin(v,x-R,x+R))return;c.fillStyle='#fff3da';c.beginPath();c.ellipse(x,G.pied(P.C,q),R,e,0,0,7);c.fill();G.eclaire(v,place(z),P.C-.03,q,.24,'#fff0d2',.55);};
    // Une planche tenue à un long mur (celui de gauche ; droite : celui de droite), et ce qui est posé dessus, vu de côté : [dessin, X, largeur]. sombre : son dessous.
    function tablette(v,{X,l,h,z,encre,dessus,sombre:bas=sombre,mur=P.Z,t=.035},choses=[]){
      const p=place(z),g=min(p,place(mur)),large=abs(mur-z),q0=recule(X),q1=recule(X+l),face=mur<z?-1:1;G.plat(v,g,large,h+(h>G.OEIL?0:t),q0,q1,teinte(v,h>G.OEIL?bas:dessus));G.trace(v,[[p,h,q0],[p,h,q1],[p,h+t,q1],[p,h+t,q0]],teinte(v,encre));
      for(const [nom,x,w] of choses){const [,,bw,bh]=boites()[nom];flanc(v,nom,z+.12*face,x-w/2,x+w/2,h+t,w*bh/bw,{ombre:0,net:false,face});}G.face(v,g,h,large,t,q0,teinte(v,encre,.9));
    }
    // Les étages d'un même meuble : ses planches [{X, l, h, z, t, choses}], tout ce qui est posé dessus en un seul dessin (plan dans metres.js), puis leurs bords. nom : ce qui le distingue des autres.
    const aplat=(v,faces,encre)=>{if(!faces.length)return;const {c}=v;c.fillStyle=encre;c.beginPath();for(const f of faces){f.forEach(([X,h,q],i)=>c[i?'lineTo':'moveTo'](G.vu(X,q,v.eye),G.pied(h,q)));c.closePath();}c.fill();};
    function etages(v,nom,{encre,dessus,sombre:bas=sombre,mur=P.Z},planches){
      const hauts=[],sous=[],bords=[],bouts=[],poses=new Map();let face=1;
      for(const {X,l,h,z,t=.035,choses=[]} of planches){
        const p=place(z),m=place(mur),q0=recule(X),q1=recule(X+l),H=h+(h>G.OEIL?0:t);face=mur<z?-1:1;
        (h>G.OEIL?sous:hauts).push([[p,H,q0],[m,H,q0],[m,H,q1],[p,H,q1]]);bords.push([[p,h,q0],[p,h,q1],[p,h+t,q1],[p,h+t,q0]]);bouts.push([[p,h,q0],[m,h,q0],[m,h+t,q0],[p,h+t,q0]]);
        for(const [n,x,w] of choses){const [,,bw,bh]=boites()[n],e=w*bh/bw,g=poses.get(z)??{l:[],h0:1e9,h1:0,q0:1e9,q1:0};poses.set(z,g);g.l.push([n,x,w,h+t,e]);g.h0=min(g.h0,h+t);g.h1=max(g.h1,h+t+e);g.q0=min(g.q0,recule(x-w/2));g.q1=max(g.q1,recule(x+w/2));}
      }
      aplat(v,hauts,teinte(v,dessus));aplat(v,sous,teinte(v,bas));
      for(const [z,g] of poses)G.plan(v,id+' '+nom+' '+z,place(z+.12*face),[g.h0,g.h1],[g.q0,g.q1],face,r=>{for(const [n,x,w,h,e] of g.l)flanc(r,n,z+.12*face,x-w/2,x+w/2,h,e,{ombre:0,net:false,face});});
      aplat(v,bords,teinte(v,encre));aplat(v,bouts,teinte(v,encre,.9));
    }
    // Le sol, le plafond et les deux longs murs, tous vers le même horizon. pas : la largeur des lames, ou le côté des dalles (dalle), dont les joints tombent exactement où ils sont dans la salle. droite : où est le mur de droite, en mètres dans la rue. long : la longueur d'un dessin de mur. bout(a, b, z) : peint le mur du bout et ce qu'il porte.
    function enveloppe(v,{sol,plafond,pas=.26,dalle=false,joint='rgba(74,38,28,.26)',droite,long,bout}){
      const {c}=v,a=place(P.Z),b=B.X+droite,z0=P.FACADE.mur,z1=recule(P.L);
      const s=c.createLinearGradient(0,G.pied(0,z1),0,G.pied(0,z0));s.addColorStop(0,teinte(v,sol,.8));s.addColorStop(1,teinte(v,sol,1.06));G.plat(v,a,b-a,0,z0,z1,s);
      c.strokeStyle=joint;c.lineWidth=.8;c.beginPath();for(let X=a+(dalle?(P.Z+.2)%pas:pas/2);X<b;X+=pas){c.moveTo(G.vu(X,z0,v.eye),G.pied(0,z0));c.lineTo(G.vu(X,z1,v.eye),G.pied(0,z1));}
      if(dalle)for(let q=z0+pas;q<z1;q+=pas){const y=G.pied(0,q);c.moveTo(G.vu(a,q,v.eye),y);c.lineTo(G.vu(b,q,v.eye),y);}c.stroke();
      const h=c.createLinearGradient(0,G.pied(P.C,z0),0,G.pied(P.C,z1));h.addColorStop(0,teinte(v,plafond,.72));h.addColorStop(1,teinte(v,plafond,1));G.plat(v,a,b-a,P.C,z0,z1,h);
      bout(a,b,z1);
      for(let n=0;n<ceil(P.L/long);n++){const nom=boites()['mur'+n]?'mur'+n:'mur1',w=n===1&&P.MUR1||long,x0=n*long,x1=P.MUR1?min(x0+w,P.L):x0+w,part=x1-x0<w-.01?[0,(x1-x0)/w]:undefined;flanc(v,nom,P.Z,x0,x1,0,P.C,{ombre:.04,part});flanc(v,nom,P.AXE-droite,x0,x1,0,P.C,{face:-1,ombre:.08,part});}
    }
    // Les lampes se devinent dans le sol ciré.
    function lueurs(v,droite){
      const {c}=v,a=place(P.Z),b=B.X+droite,z0=P.FACADE.mur,z1=recule(P.L);c.save();c.beginPath();for(const [X,z] of [[a,z1],[b,z1],[b,z0],[a,z0]])c.lineTo(G.vu(X,z,v.eye),G.pied(0,z));c.clip();
      for(const [X,z,h,f] of P.GLOBES)G.eclaire(v,place(z),-h*.5,recule(X),1,'#ffd2a0',f*(.16+.24*v.h.ombre));c.restore();
    }
    // Un meuble en boîte : sa face vers la rue, son côté tourné vers la porte, son dessus si on le voit. [z0, z1] : ses deux bords, X0 le plus proche de la rue.
    function caisse(v,{X0,X1,z0,z1,h=0,t,face,cote,dessus,flanc:encre,part,miroir=false}){
      const g=place(z1),l=z1-z0,q0=recule(X0),q1=recule(X1),dedans=v.eye>G.monde(g+l)?g+l:v.eye<G.monde(g)?g:null;
      if(dedans!==null){if(cote)G.pan(v,A,cote,[dedans,dedans],h,q0,q1,t,{face:dedans===g?-1:1,ombre:.1,part});else G.trace(v,[[dedans,h,q0],[dedans,h,q1],[dedans,h+t,q1],[dedans,h+t,q0]],teinte(v,encre,.82));}
      if(dessus&&h+t<G.OEIL)G.plat(v,g,l,h+t,q0,q1,teinte(v,dessus));else if(h>G.OEIL)G.plat(v,g,l,h,q0,q1,teinte(v,encre||dessus,.6));
      if(face)G.pose(v,A,face,g,h,q0,l,{t,miroir});else G.face(v,g,h,l,t,q0,teinte(v,encre));
    }
    const MEUBLES=[],met=(X,f)=>MEUBLES.push([X,f]),t={A,place,recule,teinte,boites,sur,flanc,rond,lampe,encastre,tablette,etages,enveloppe,lueurs,caisse,met,MEUBLES,relie};
    const range=()=>{if(!MEUBLES.length){meuble(t);MEUBLES.sort((a,b)=>b[0]-a[0]);}};

    // La porte automatique, vue de la rue. Les battants glissent derrière le mur : ouverts, on les voit à travers les vitrines, comme dans la vraie vie.
    function porte(v){
      const {haut:H,rail:R,battant:l,coffre:[b,h],verre:[marge,bas,sommet]=[.07,.17,2.5],seul,z:AXEZ=0}=P.PORTE,q=C.course(),z=recule(R),e=G.k(z)*G.METRE,{c}=v,axe=AXEZ+(seul?-P.PORTE.course/2:0);
      for(const [,z1,cote] of KoreaDevanture.battants(P.PORTE,q)){
        const X=place(z1),sens=cote>60;G.pose(v,A,'battant',X,.02,z,l,{t:H-.02,miroir:sens});
        if(colle)G.pose(v,A,colle.nom,X+colle.marge,colle.h,z-.002,l-2*colle.marge,{t:colle.t,miroir:!sens});
        G.pose(v,A,'plaque',(sens?X+.2:X+l-.2)-.085,1.42,z-.002,.17,{t:.17});
        // Le reflet de la rue sur le verre : il glisse avec le battant.
        const x=G.vu(X+marge,z,v.eye),y=G.pied(sommet,z),w=(l-2*marge)*e,t=(sommet-bas)*e,g=c.createLinearGradient(x-w*.2,y,x+w*1.3,y+t*.55),j=1-v.h.ombre;
        for(const [at,f] of [[0,.05+.05*j],[.36,.02],[.42,.10+.10*j],[.5,.04+.05*j],[.52,0],[1,.03]])g.addColorStop(at,`rgba(214,232,244,${f.toFixed(3)})`);c.fillStyle=g;c.fillRect(x,y,w,t);
      }
      G.pose(v,A,'coffre',place(axe+b),H,P.FACADE.mur,2*b,{t:h});G.eclaire(v,place(axe),H+.13,P.FACADE.mur-.01,.07,C.porte.tient>0?'#8dffb0':'#ff7a5c',.9);
      // Le rail de laiton dans le seuil.
      const [u0,u1]=P.FACADE.porte;G.plat(v,B.X+u0,u1-u0,.004,0,P.FACADE.mur+.12,teinte(v,seuil));
    }

    // Tout ce que l'on voit par les ouvertures. La salle garde son dessin tant que l'œil et la lumière ne changent pas.
    const garde={eye:NaN,cle:''};
    // vrai : la vue de la rue, avant d'être retournée. Chaque vitrine y reconnaît l'image en cours.
    // quoi : 'salle' (ce qui est derrière la vitre, et la porte), 'cadre' (les montants), ou rien pour tout peindre.
    function peint(v,quoi){
      arrive(v,quartier);
      if(!miroir||!relie())return montre(v,v,quoi);const m=2*G.monde(B.X+B.l/2),{c}=v;c.save();c.translate(m,0);c.scale(-1,1);montre({...v,eye:m-v.eye,gauche:m-v.droite,droite:m-v.gauche},v,quoi);c.restore();
    }
    function montre(v,vrai,quoi){
      if(!relie()||!boites())return;range();
      if(quoi==='cadre'){devanture?.(v,t);return;}
      // Sur téléphone, l'écran est petit : une salle glisse trois fois plus longtemps, et elle est peinte pour l'endroit où Hana arrive.
      const Q=window.KoreaCalques,tel=!!Q?.actif,LOIN=tel?COURT*3:COURT,{loin,porte:entree,pres}=P.FACADE,d=(pres||entree)[1],g=(loin||entree)[0],
        // Un peu plus large que ses ouvertures, sans sortir de sa façade : quand le dessin gardé glisse, son bord ne se voit pas.
        marge=ceil(LOIN*glisse)+1,x0=max(G.vu(B.X,0,v.eye),G.vu(B.X+g-.04,0,v.eye)-marge),x1=min(G.vu(B.X+B.l,0,v.eye),G.vu(B.X+d+.04,0,v.eye)+marge),y0=G.pied(haut+.04,0),y1=G.pied(0,0);if(G.loin(v,x0,x1))return;
      const {c}=v,S=abs(c.getTransform().a),w=ceil((x1-x0)*S),h=ceil((y1-y0)*S),cle=w+' '+h+' '+vivants(v),jour=round(v.h.ombre*40)+' '+round(v.h.or*40)+' '+G.etat();
      const p=garde.c??=document.createElement('canvas').getContext('2d'),ecart=abs(garde.eye-v.eye);
      if(G.refait(garde,garde.jour!==jour,'vitrine')||garde.cle!==cle||!(ecart<.35)&&(tel?attend(vrai,tour*3)?!(ecart<LOIN):Q.accorde(!(ecart<LOIN)):!(ecart<LOIN&&attend(vrai,tour)))){
        const devant=tel?max(-LOIN*.45,min(LOIN*.45,Q.elan*4)):0;
        if(p.canvas.width!==w||p.canvas.height!==h){p.canvas.width=w;p.canvas.height=h;}else{p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,w,h);}
        p.imageSmoothingQuality=c.imageSmoothingQuality;p.setTransform(S,0,0,S,-x0*S,-y0*S);const r=devant?{...v,c:p,eye:v.eye+devant,gauche:v.gauche-LOIN,droite:v.droite+LOIN}:{...v,c:p};
        coque(r,t);for(const [,f] of MEUBLES)f(r);
        // Ce que la salle ne couvre pas (l'épaisseur du mur, au ras du sol) reste sombre : l'ombre qui suit, posée sur du vide, y ferait une ligne blanche.
        p.globalCompositeOperation='destination-over';p.fillStyle=teinte(r,sombre||cadre,.7);p.fillRect(x0,y0,x1-x0,y1-y0);p.globalCompositeOperation='source-over';
        // Le jour, une salle vue de dehors paraît plus sombre que la rue.
        const j=1-v.h.ombre,o=p.createLinearGradient(0,y0,0,y1);
        if(typeof ombre!=='string'){for(const [at,f] of [[0,.1+.34*j],[.45,.02+.2*j],[1,.05+.16*j]])o.addColorStop(at,'rgb('+ombre.map(a=>round(255*(1-f*(1-a)))).join()+')');p.globalCompositeOperation='multiply';p.fillStyle=o;p.fillRect(x0,y0,x1-x0,y1-y0);p.globalCompositeOperation='source-over';}
        else{o.addColorStop(0,`rgba(${ombre},${(.12+.26*j).toFixed(3)})`);o.addColorStop(.5,`rgba(${ombre},${(.02+.2*j).toFixed(3)})`);o.addColorStop(1,`rgba(${ombre},${(.06+.2*j).toFixed(3)})`);p.fillStyle=o;p.fillRect(x0,y0,x1-x0,y1-y0);}
        garde.cle=cle;garde.jour=jour;garde.eye=r.eye;
      }
      (tel?Q.pose:(c,...o)=>c.drawImage(...o))(c,p.canvas,x0+(v.eye-garde.eye)*glisse,y0,w/S,h/S);if(!P.PORTE.fixe&&!P.PORTE.baies)porte(v);if(quoi!=='salle')devanture?.(v,t);
    }
    // Où est la porte dans la rue, et le capteur : il voit Hana à un mètre de part et d'autre.
    const milieu=()=>{if(!relie())return 0;const x=G.monde(place(P.PORTE.z||0));return miroir?2*G.monde(B.X+B.l/2)-x:x;};
    function approche(v){if(!relie()||G.vu(B.X+B.l,0,v.eye)<v.gauche-BIENTOT||G.vu(B.X,0,v.eye)>v.droite+BIENTOT)return;for(const nom of [A,B.atlas])if(nom)R.moteur.approche?.(v,nom);}
    return window.KoreaVitrines[id]={id,quartier,peint,approche,place:z=>relie()?place(z):0,recule:X=>relie()?recule(X):0,milieu,MEUBLES,devant:x=>relie()&&abs(x-milieu())<G.METRE*1.05,relie,meuble:range,outils:t};
  };
})();
