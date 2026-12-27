// La soirée au Moon Karaoke : la salle du fond, son écran, le duo et les amies. Les notes et les règles sont dans chanson.js.
// Un seul geste : appuyer quand le ruban touche la ligne, garder, relâcher à la fin. La voix de Hana ne s'entend que si elle chante.
(() => {
  'use strict';
  const K=window.KoreaChanson,S=window.KoreaScene,C=window.KoreaCarnet,A=window.KoreaAteliers;
  const {sin,cos,PI,min,max,abs,floor,exp,round}=Math,TOUR=PI*2;
  const calme=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const hasard=i=>(sin(53.71*i+7)*24631.47%1+1)%1,borne=x=>max(0,min(1,x)),doux=x=>borne(x)**2*(3-2*borne(x));
  const LATIN='Nunito, sans-serif',COREEN='"Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", Nunito, sans-serif';
  const FAISCEAUX=['#ff8fcf','#8fb4ff','#ffd27a','#b78bff'];
  const toile=(w,h)=>Object.assign(document.createElement('canvas'),{width:max(1,round(w)),height:max(1,round(h))});
  function disque(c,x,y,r,couleur){c.fillStyle=couleur;c.beginPath();c.arc(x,y,r,0,TOUR);c.fill();}
  function lueur(c,x,y,rx,ry,couleur,a){
    if(a<.004)return;
    c.save();c.globalCompositeOperation='screen';c.globalAlpha=min(1,a);c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,couleur);g.addColorStop(.4,couleur+'70');g.addColorStop(1,couleur+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }

  // --- La mise en place, selon la forme de l'écran -----------------------------------------------
  function dispose(w,h,d=1){
    const debout=h>w*1.05,p={w,h,debout};
    if(debout){
      p.e={x:w*.025,y:h*.135,w:w*.95,h:h*.435};p.corps=min(h*.8,w*1.9);p.lui=w*.23;p.elle=w*.78;p.astre={x:w/2,y:h*.068,r:h*.04};
    }else{
      const l=min(w*.6,h*1.3);
      p.e={x:(w-l)/2,y:h*.17,w:l,h:h*.625};p.corps=min(h*1.5,w*.86);
      p.lui=max(h*.17,p.e.x-h*.16);p.elle=min(w-h*.17,p.e.x+l+h*.17);p.astre={x:w/2,y:h*.082,r:h*.06};
    }
    // Debout, les boutons occupent le bas : les amies se tiennent juste au-dessus.
    p.sol=debout?h-136*d:h;
    p.tete=max(debout?0:h*.275,h*1.02-p.corps*.5);
    const {x,y,w:l,h:t}=p.e;
    p.ligne=x+l*.25;p.vitesse=l*.2;p.haut=y+t*.13;p.bas=y+t*.585;p.trait=t*.072;p.texte=y+t*.645;
    return p;
  }
  // Le mur de la salle, la banquette et le cadre de l'écran ne bougent pas : on ne les peint qu'une fois.
  function peintSalle(p){
    const {w,h,e}=p,t=toile(w,h),c=t.getContext('2d'),g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#0d1626');g.addColorStop(.45,'#1d2446');g.addColorStop(1,'#120a22');c.fillStyle=g;c.fillRect(0,0,w,h);
    // Panneaux et filets dorés, les mêmes que dans l'entrée du karaoké.
    const n=p.debout?3:7,l=w/n;
    for(let i=0;i<n;i++){
      const x=i*l+l*.1,b=l*.8,v=c.createLinearGradient(x,0,x+b,0);v.addColorStop(0,'#17434733');v.addColorStop(.5,'#2a6b6a4d');v.addColorStop(1,'#17434733');
      c.fillStyle=v;c.fillRect(x,h*.05,b,h*.72);c.strokeStyle='#c59a5c4a';c.lineWidth=max(1,h*.002);c.strokeRect(x,h*.05,b,h*.72);c.strokeRect(x+l*.03,h*.05+l*.03,b-l*.06,h*.72-l*.06);
    }
    // La banquette capitonnée.
    const y=h*.8,q=c.createLinearGradient(0,y,0,h);q.addColorStop(0,'#1f5552');q.addColorStop(.25,'#143836');q.addColorStop(1,'#0b1a22');
    c.fillStyle=q;c.fillRect(0,y,w,h-y);c.fillStyle='#c59a5c66';c.fillRect(0,y,w,max(1,h*.004));
    const pas=h*.09;c.strokeStyle='#0a201f';c.lineWidth=max(1,h*.003);
    for(let i=0;i*pas<w+pas;i++){c.beginPath();c.moveTo(i*pas,y);c.lineTo(i*pas,h);c.stroke();disque(c,i*pas+pas/2,y+h*.055,h*.005,'#0a201f');}
    // Le cadre de l'écran.
    const b=max(4,e.h*.022);
    c.shadowColor='#d67fff';c.shadowBlur=h*.06;c.fillStyle='#1a1024';c.beginPath();c.roundRect(e.x-b,e.y-b,e.w+b*2,e.h+b*2,b*2.4);c.fill();c.shadowBlur=0;
    const or=c.createLinearGradient(e.x,e.y,e.x+e.w,e.y+e.h);or.addColorStop(0,'#f3d59a');or.addColorStop(.5,'#a7763a');or.addColorStop(1,'#f3d59a');
    c.strokeStyle=or;c.lineWidth=max(1.5,b*.4);c.stroke();
    return t;
  }

  // --- Les chanteuses ------------------------------------------------------------------------------
  // Deux versions de chaque dessin : dans l'ombre de la salle, et sous la lumière quand elle chante.
  function chanteuse(nom,p){
    const {fichier,axe,taille,retourne}=window.KoreaDialogue.dessin(nom),img=S.image(fichier+'.webp');
    if(!S.prete(img))return null;
    const h=min(p.corps*taille,p.h*1.02-p.tete+p.h*.04),k=p.corps*taille/img.naturalHeight,w=img.naturalWidth*k,clair=toile(w,h),c=clair.getContext('2d');
    c.imageSmoothingQuality='high';
    if(retourne){c.translate(w,0);c.scale(-1,1);}
    c.drawImage(img,0,0,w,img.naturalHeight*k);
    const sombre=toile(w,h),o=sombre.getContext('2d');o.drawImage(clair,0,0);o.globalCompositeOperation='source-atop';o.fillStyle='#1d1040a6';o.fillRect(0,0,w,h);
    return {clair,sombre,axe:(retourne?1-axe:axe)*w,w,h};
  }
  function dessineChanteuse(c,a,p,x,cote,eclat,t,m){
    if(!a)return;
    const temps=(t-K.DEPART)/K.TEMPO,penche=m*(.011+.009*eclat)*sin(temps*PI/2+(cote>0?.6:0)),saut=m*abs(sin(temps*PI))*p.corps*(.002+.004*eclat);
    lueur(c,x,p.tete+p.corps*.2,p.corps*.24,p.corps*.34,cote>0?'#ff9fd8':'#9fb6ff',.12+.42*eclat);
    c.save();c.translate(x,p.tete+a.h-saut);c.rotate(penche);
    c.drawImage(a.sombre,-a.axe,-a.h);if(eclat>.01){c.globalAlpha=eclat;c.drawImage(a.clair,-a.axe,-a.h);}
    c.restore();
    // Le micro sur pied, tourné vers sa bouche.
    const s=p.corps*.001,mx=x+cote*p.corps*(cote>0?-.058:-.093),my=p.tete+p.corps*.142-saut*.4;
    c.save();c.translate(mx,my);c.strokeStyle='#3b3448';c.lineWidth=7*s;c.lineCap='round';c.beginPath();c.moveTo(-cote*26*s,36*s);c.lineTo(-cote*31*s,p.h);c.stroke();
    c.strokeStyle='#8f86a6';c.lineWidth=1.6*s;c.beginPath();c.moveTo(-cote*28*s,36*s);c.lineTo(-cote*33*s,p.h);c.stroke();
    c.rotate(cote*.62);c.fillStyle='#1c1826';c.beginPath();c.roundRect(-6*s,6*s,12*s,42*s,4*s);c.fill();
    const g=c.createRadialGradient(-3*s,-4*s,0,0,0,13*s);g.addColorStop(0,'#fff4e2');g.addColorStop(.5,'#c7b9d6');g.addColorStop(1,'#5a4d70');disque(c,0,0,12*s,g);
    c.fillStyle='#f0c987';c.fillRect(-11*s,7*s,22*s,3.4*s);c.restore();
  }

  // --- La boule de la salle : une lune à facettes qui se remplit quand Hana chante bien ------------
  function lune(c,{x,y,r},part,t,m,pouls){
    lueur(c,x,y,r*(2.6+2.2*part),r*(2.6+2.2*part),'#ffe9b8',.2+.55*part+.12*pouls*part);
    c.strokeStyle='#c59a5c';c.lineWidth=max(1,r*.05);c.beginPath();c.moveTo(x,y-r);c.lineTo(x,0);c.stroke();
    c.save();c.translate(x,y);disque(c,0,0,r,'#3b3357');
    c.beginPath();c.arc(0,0,r,-PI/2,PI/2);c.ellipse(0,0,r*abs(1-2*part),r,0,PI/2,-PI/2,part<.5);
    const g=c.createRadialGradient(-r*.2,-r*.35,0,0,0,r*1.1);g.addColorStop(0,'#fffdf2');g.addColorStop(.6,'#ffe7b0');g.addColorStop(1,'#eebd76');c.fillStyle=g;c.fill();
    // Les petits miroirs tournent lentement.
    c.beginPath();c.arc(0,0,r,0,TOUR);c.clip();c.strokeStyle='#2a204055';c.lineWidth=max(.6,r*.025);
    for(let i=-3;i<4;i++){const v=sin(i*.42)*r;c.beginPath();c.ellipse(0,v,Math.sqrt(max(0,r*r-v*v)),r*.05,0,0,PI);c.stroke();}
    for(let i=0;i<8;i++){const a=((i/8+m*t*.02)%1-.5)*PI;c.beginPath();c.ellipse(0,0,r*abs(sin(a)),r,0,a<0?PI/2:-PI/2,a<0?PI*1.5:PI/2);c.stroke();}
    c.restore();
  }
  function lumieres(c,p,t,force,pouls,m){
    const {w,h}=p;
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<4;i++){
      const x=w*[.06,.3,.7,.94][i],but=w*(.5+(i%2?-1:1)*.34*(m*sin(t*(.38+.07*i)+i*1.7)));
      const g=c.createLinearGradient(x,0,but,h);g.addColorStop(0,FAISCEAUX[i]);g.addColorStop(1,FAISCEAUX[i]+'00');
      c.globalAlpha=.07+.17*force+.07*pouls*force;c.fillStyle=g;c.beginPath();c.moveTo(x-w*.006,0);c.lineTo(x+w*.006,0);c.lineTo(but+h*.17,h);c.lineTo(but-h*.17,h);c.fill();
    }
    // Les éclats de la boule glissent sur les murs.
    const n=p.debout?26:44;
    for(let i=0;i<n;i++){
      const x=((hasard(i)+m*t*.012*(1+hasard(i+90)))%1)*w*1.1-w*.05,y=h*(.03+.76*hasard(i+40)),r=h*(.006+.006*hasard(i+70));
      c.globalAlpha=(.1+.4*force)*(.5+.5*sin(m*t*1.6+i*2.3));c.fillStyle=i%3?'#fff0cf':FAISCEAUX[i%4];c.beginPath();c.ellipse(x,y,r*1.5,r,-.35,0,TOUR);c.fill();
    }
    c.restore();
  }
  // Les six autres amies, de dos sur la banquette. Plus la lune se remplit, plus leurs bâtons-lunes se lèvent.
  function amies(c,p,t,force,pouls,m){
    if(p.sol<p.h){const g=c.createLinearGradient(0,p.sol-14,0,p.sol+8);g.addColorStop(0,'#150d2600');g.addColorStop(1,'#150d26');c.fillStyle=g;c.fillRect(0,p.sol-14,p.w,p.h);}
    const {w,h}=p,r=(p.debout?w*.052:h*.043),places=p.debout?[.07,.24,.41,.59,.76,.93]:[.035,.105,.18,.82,.895,.965];
    places.forEach((u,i)=>{
      const x=u*w,y=p.sol-r*1.05-r*.5*hasard(i)-m*r*.2*pouls*force,leve=doux((force-.1*i*.9)/.22),bras=m*sin(((t-K.DEPART)/K.TEMPO)*PI/2+i*.35)*.24,cote=u<.5?1:-1;
      if(leve>0){
        const bx=x+cote*r*1.25+bras*r*2.2,by=y-r*(.3+2.5*leve);
        c.strokeStyle='#150d26';c.lineWidth=r*.5;c.lineCap='round';c.beginPath();c.moveTo(x+cote*r*1.1,y+r*1.7);c.lineTo(bx-bras*r*.6,by+r*1.3);c.stroke();
        c.strokeStyle='#f6ecff';c.lineWidth=r*.17;c.beginPath();c.moveTo(bx-bras*r*.6,by+r*1.3);c.lineTo(bx,by+r*.4);c.stroke();
        lueur(c,bx,by,r*2,r*2,FAISCEAUX[i%4],.7*leve);
        c.save();c.translate(bx,by);c.rotate(bras-.3*cote);c.fillStyle='#fff8dd';c.beginPath();c.arc(0,0,r*.5,.6,TOUR-.6);c.arc(r*.24,0,r*.36,TOUR-.95,.95,true);c.fill();c.restore();
      }
      c.fillStyle='#150d26';c.beginPath();c.ellipse(x,y+r*2.3,r*1.7,r*1.6,0,0,TOUR);c.fill();disque(c,x,y,r,'#150d26');
      // Chacune se reconnaît à sa coiffure.
      c.beginPath();if(i===0)c.ellipse(x-r*.9,y-r*.1,r*.42,r*1.1,.35,0,TOUR);else if(i===2)c.arc(x,y-r*1.05,r*.42,0,TOUR);else if(i===3)c.ellipse(x,y+r*.8,r*1.12,r*1.3,0,0,TOUR);else if(i===5)c.ellipse(x+r*.8,y+r*.5,r*.34,r*1.3,-.2,0,TOUR);c.fill();
      c.strokeStyle='#ffb9e47a';c.lineWidth=max(1,r*.09);c.beginPath();c.arc(x,y,r*.96,PI*1.15,PI*1.85);c.stroke();
    });
  }

  // --- L'écran du karaoké ---------------------------------------------------------------------------
  // Le ruban suit la voix. tracer : une partie de la note, de a à b (en secondes).
  function trace(c,p,n,t,a,b){
    c.beginPath();
    for(let u=a,premier=true;;u=min(b,u+.05)){
      const x=p.ligne+(u-t)*p.vitesse,y=p.bas-(p.bas-p.haut)*K.hauteur(n,u);
      if(premier){c.moveTo(x,y);premier=false;}else c.lineTo(x,y);
      if(u>=b)break;
    }
    c.stroke();
  }
  function rubans(c,p,d,t,m){
    const cap=p.trait/2/p.vitesse;c.lineCap=c.lineJoin='round';
    for(const n of d.notes){
      const x0=p.ligne+(n.debut-t)*p.vitesse,x1=p.ligne+(n.fin-t)*p.vitesse;if(x1<p.e.x-9||x0>p.e.x+p.e.w+9)continue;
      const a=n.debut+cap,b=max(a+.01,n.fin-cap),perdu=t>n.debut+.45&&!n.attaque,teinte=n.refrain?'#ff9ed2':'#c9a2ff';
      c.globalAlpha=1;c.strokeStyle='#150a2ccc';c.lineWidth=p.trait*1.36;trace(c,p,n,t,a,b);
      c.strokeStyle=perdu?'#6a5f88':teinte;c.globalAlpha=perdu?.55:.86;c.lineWidth=p.trait;trace(c,p,n,t,a,b);
      c.globalAlpha=.32;c.strokeStyle='#fff';c.lineWidth=p.trait*.22;trace(c,p,n,t,a,b);c.globalAlpha=1;
      for(const [u,v] of n.tranches){
        const g=max(a,u),f=min(b,v);if(f<=g)continue;
        c.strokeStyle='#ffb65c';c.lineWidth=p.trait*1.2;c.globalAlpha=.5;trace(c,p,n,t,g,f);c.globalAlpha=1;
        c.strokeStyle='#ffe9a8';c.lineWidth=p.trait*.86;trace(c,p,n,t,g,f);
      }
      // Le départ : un anneau se referme sur la note, au moment exact où il faut appuyer.
      if(!n.attaque&&!n.verdict&&!perdu){
        const y=p.bas-(p.bas-p.haut)*K.hauteur(n,n.debut),reste=n.debut-t,x=max(p.ligne,x0)+p.trait*.5;
        disque(c,x,y,p.trait*.62,'#fff');disque(c,x,y,p.trait*.36,n.refrain?'#ff5fb0':'#9a5cff');
        if(reste<.9&&reste>-.1){c.globalAlpha=borne(1.1-reste);c.strokeStyle='#fff';c.lineWidth=max(1.5,p.trait*.13);c.beginPath();c.arc(x,y,p.trait*(.75+(m?2.6:1.2)*max(0,reste)),0,TOUR);c.stroke();c.globalAlpha=1;}
      }
    }
  }
  // La place de chaque syllabe, calculée une fois par ligne et par taille d'écran.
  function compose(c,p,ligne){
    const large=p.e.w*.93;let taille=p.e.h*(p.debout?.105:.125);
    for(;;){
      const petit=taille*(p.debout?.42:.4),cols=[];let x=0;
      for(const [k,i] of ligne.notes.entries())for(const [j,s] of K.partition[i].syllabes.entries()){
        if(cols.length)x+=k&&!j?taille*.62:s.espace?taille*.36:taille*.06;
        c.font='700 '+taille+'px '+COREEN;const a=c.measureText(s.ko).width;c.font='700 '+petit+'px '+LATIN;const b=c.measureText(s.lu).width+petit*.3,l=max(a,b);
        cols.push({s,n:i,x,l,a});x+=l;
      }
      if(x<=large||taille<9)return {cols,l:x,taille,petit};
      taille*=.95*large/x>.8?.95:.86;
    }
  }
  function paroles(c,p,comp,ligne,d,t,opacite){
    const {taille,petit,cols,l}=comp,x0=p.e.x+(p.e.w-l)/2,y=p.texte+taille*.86;
    c.globalAlpha=opacite;c.textBaseline='alphabetic';c.lineJoin='round';
    for(const {s,n,x,l:large,a} of cols){
      const g=x0+x+(large-a)/2,part=borne((t-s.t)/(s.fin-s.t)),note=d.notes[n];
      const chantee=note.tranches.reduce((q,[u,v])=>q+max(0,min(v,s.fin,t)-max(u,s.t)),0)>.3*(min(t,s.fin)-s.t);
      c.font='700 '+taille+'px '+COREEN;c.textAlign='left';c.strokeStyle='#1b0c36';c.lineWidth=taille*.16;c.strokeText(s.ko,g,y);c.fillStyle='#fff';c.fillText(s.ko,g,y);
      if(part>0){c.save();c.beginPath();c.rect(g-2,y-taille*1.2,(a+4)*part,taille*1.6);c.clip();c.fillStyle=chantee?note.refrain?'#ff86c6':'#ffc85e':'#a596c9';c.fillText(s.ko,g,y);c.restore();}
      c.font='700 '+petit+'px '+LATIN;c.textAlign='center';c.fillStyle=part>0&&part<1?'#fff3c9':'#dfc8f5';c.fillText(s.lu,x0+x+large/2,y+petit*1.32);
    }
    c.font='600 '+petit*1.02+'px '+LATIN;c.fillStyle='#ffdcae';c.textAlign='center';c.fillText(C.typo(ligne.sens),p.e.x+p.e.w/2,y+petit*2.85,p.e.w*.94);
    c.globalAlpha=1;
  }
  function pastille(c,x,y,taille,texte,fond='#ffe7b4',encre='#3a1750',a=1){
    c.globalAlpha=a;c.font='800 '+taille+'px '+LATIN;c.textAlign='center';c.textBaseline='middle';
    const l=c.measureText(texte).width+taille*1.5;c.fillStyle=fond;c.beginPath();c.roundRect(x-l/2,y-taille*.95,l,taille*1.9,taille);c.fill();
    c.fillStyle=encre;c.fillText(texte,x,y+taille*.06);c.globalAlpha=1;
  }

  // --- Le déroulement ----------------------------------------------------------------------------------
  const etats={parfait:['Parfait !','#ffe38a'],super:['Super !','#ffa9dc'],bien:['Bien','#c7b4ff'],rate:['Oups…','#a99bc9']};
  const consigne=(nom,texte)=>'<p class="at-consigne"><strong>'+nom+'</strong> · '+C.typo(texte)+'</p>';
  const lunesHtml=n=>'<span class="ka-lunes" role="img" aria-label="'+n+' lune'+(n>1?'s':'')+' sur 3">'+[1,2,3].map(i=>'<i'+(i<=n?' class="gagnee"':'')+'></i>').join('')+'</span>';
  function karaoke(host,{bouton,vider,portrait,valider}){
    const fiche=host.closest('.sheet'),audio=window.HongdaeAudio,tactile=window.matchMedia?.('(pointer:coarse)').matches;
    function partenaire(){
      host.innerHTML='<div class="atelier at-karaoke"><p class="ka-titre"><b lang="ko">'+K.TITRE.ko+'</b> '+K.TITRE.sens+'</p>'+consigne('Sol','Avec qui veux-tu chanter ? Appuie quand le ruban touche la ligne, garde, et relâche à la fin.')+
        '<div class="at-convives at-duo" role="group" aria-label="Partenaire">'+C.amis.map(nom=>'<button type="button" data-duo="'+nom+'">'+portrait(nom)+'<span>'+nom+'</span></button>').join('')+'</div></div>';
      vider();host.querySelectorAll('[data-duo]').forEach(b=>b.onclick=()=>chante(b.dataset.duo));
      // La chanson et les dessins se préparent pendant que le joueur choisit.
      audio?.prepareChanson?.();S.image('loading/hongdae.webp');for(const nom of ['Hana',...C.amis])S.image(window.KoreaDialogue.dessin(nom).fichier+'.webp');
    }
    function chante(duo){
      host.innerHTML='<div class="atelier at-karaoke"><div class="at-ecran"><canvas aria-label="'+K.TITRE.sens+' : appuie quand le ruban touche la ligne, garde, puis relâche"></canvas></div></div>';
      vider();fiche?.classList.add('en-chant');A.ensuite(()=>fiche?.classList.remove('en-chant'));
      const canvas=host.querySelector('canvas'),d=K.creer(),mot=tactile?'Touche et garde':'Appuie et garde';
      const pousse=bouton('Chanter',()=>{});pousse.classList.add('at-micro');
      let piste=null,pret=false,finie=false,temps=-.4,brut=null,vuA=performance.now(),avant=0,forme=null,salle=null,elle=null,lui=null,compos=[],orbe=.3,luneVue=.1,eclatElle=0,eclatLui=.3,etat=null,claque=-1;
      const eclats=[],ici=()=>temps+min(.1,(performance.now()-vuA)/1000);
      const annonce=(texte,couleur,petit='')=>{etat={texte,couleur,petit,t:temps};};
      function bilanNotes(faites){
        for(const n of faites){
          const [texte,couleur]=etats[n.verdict];
          annonce(n.verdict==='rate'?texte:texte,couleur,d.combo>2?'× '+d.combo+' à la suite':n.verdict!=='rate'&&n.note<90?n.attaque==='tard'?n.ecart<0?'Un peu tôt':'Un peu tard':n.tenue<(n.fin-n.debut)*.62?'Garde plus longtemps':'':'');
          if(n.verdict!=='rate'&&!calme?.matches)for(let i=0;i<(n.verdict==='parfait'?16:8);i++)eclats.push({x:0,y:orbe,vx:(hasard(i+n.i*31)-.35)*.34,vy:(hasard(i*3+n.i)-.5)*.9,t:temps,vie:.5+.5*hasard(i+9),g:hasard(i+5)});
        }
      }
      const presse=e=>{
        e?.preventDefault();if(finie||!pret)return;pousse.classList.add('tenu');
        const r=d.appuie(ici());if(!r)return;bilanNotes(r.faites);
        if(r.note&&r.premiere&&r.note.attaque==='parfait')annonce('Parfait !','#ffe38a');
      };
      const lache=()=>{pousse.classList.remove('tenu');if(!finie)bilanNotes(d.lache(ici()));};
      pousse.onpointerdown=canvas.onpointerdown=presse;pousse.oncontextmenu=canvas.oncontextmenu=e=>e.preventDefault();
      A.ecoute(window,'pointerup',lache);A.ecoute(window,'pointercancel',lache);A.ecoute(window,'blur',lache);
      const touche=e=>[' ','ArrowUp','Enter'].includes(e.key)&&!e.target.closest?.('[data-fin],.close');
      A.ecoute(document,'keydown',e=>{if(touche(e)){e.preventDefault();if(!e.repeat)presse();}},true);
      A.ecoute(document,'keyup',e=>{if(touche(e)){e.preventDefault();lache();}},true);
      const conclut=()=>{if(finie)return;finie=true;A.stop();resultat(duo,d);};
      bouton('Laisser '+duo+' finir la chanson',conclut,false).dataset.fin='';
      pousse.focus({preventScroll:true});
      // La chanson part dès qu'elle est prête. Sans son, ou si elle tarde trop, on la suit en silence.
      A.ensuite(()=>{finie=true;piste?.stop();});
      const secours=setTimeout(()=>{pret=true;},5000);A.ensuite(()=>clearTimeout(secours));
      Promise.resolve(audio?.chanson?.()).catch(()=>null).then(x=>{
        if(finie||pret){x?.stop();return;}
        piste=x||null;piste?.lance();pret=true;clearTimeout(secours);
      });

      function horloge(dt){
        if(!pret)return;
        temps+=dt;
        const r=piste?.temps();if(r===undefined||r===brut)return;
        // L'image suit la musique, sans à-coups.
        brut=r;const e=r-temps;temps+=abs(e)>.09?e:e*.14;
      }
      function sonorise(n,chante){
        const refrain=temps>K.REFRAIN-.3&&temps<K.DUREE-1.6;
        // Une note manquée n'arrête jamais la musique : l'amie la chante à sa place, plus doucement.
        piste?.voix({hana:chante?1.12:0,amie:chante?refrain?.34:.1:n?.4:.2,groupe:refrain?chante?.3:.13:0});
        // Les amies tapent dans leurs mains, un temps sur deux.
        const b=floor((temps-K.DEPART)/K.TEMPO)+1,quand=K.DEPART+b*K.TEMPO;
        if(piste&&b!==claque&&b%2===1&&d.lune>.38&&quand<K.DUREE-2){claque=b;audio.joue('clap',{vol:.22+.3*d.lune,pan:b%4===1?-.35:.35,delai:max(0,piste.dans(quand))});}
      }
      function mesure(c,w,h,finesse){
        if(!forme||forme.w!==w||forme.h!==h){forme=dispose(w,h,finesse);salle=peintSalle(forme);elle=lui=null;compos=[];}
        elle??=chanteuse('Hana',forme);lui??=chanteuse(duo,forme);
      }
      A.boucle(T=>{
        const dt=min(.12,T-avant);avant=T;horloge(dt);vuA=performance.now();
        if(finie)return;
        bilanNotes(d.avance(temps));
        const m=calme?.matches?0:1,{c,w,h,d:finesse}=S.toile(canvas);mesure(c,w,h,finesse);
        const p=forme,{e}=p,t=temps,chanteHana=d.chante(t),n=d.notes.find(n=>t>=n.debut-.06&&t<=n.fin),pr=d.prochaine(t);
        const phase=((t-K.DEPART)/K.TEMPO%1+1)%1,pouls=pret?exp(-phase*3.4):0,vif=1-exp(-dt*11);
        sonorise(n,chanteHana);
        luneVue+=(d.lune-luneVue)*(1-exp(-dt*3.2));eclatElle+=((chanteHana?1:.12)-eclatElle)*vif;eclatLui+=((n&&(!chanteHana||n.refrain)?.95:.22)-eclatLui)*vif;
        const cible=chanteHana?K.hauteur(d.active,t):pr?K.hauteur(pr,max(pr.debut,t)):.4;orbe+=(cible-orbe)*(1-exp(-dt*(chanteHana?22:7)));

        c.globalAlpha=1;c.drawImage(salle,0,0);
        lumieres(c,p,t,luneVue,pouls,m);lune(c,p.astre,luneVue,t,m,pouls);
        // L'écran
        c.save();c.beginPath();c.roundRect(e.x,e.y,e.w,e.h,e.h*.028);c.clip();
        c.fillStyle='#160b30';c.fillRect(e.x,e.y,e.w,e.h);
        const clip=S.image('loading/hongdae.webp');
        if(S.prete(clip)){const k=max(e.w/1280,e.h/720)*1.16,l=1280*k,g=720*k;c.globalAlpha=.62;c.drawImage(clip,e.x+(e.w-l)*(.5+m*.42*sin(t*.09)),e.y+(e.h-g)*.42,l,g);c.globalAlpha=1;}
        const v=c.createLinearGradient(0,e.y,0,e.y+e.h);v.addColorStop(0,'#1a0c3ab8');v.addColorStop(.55,'#2a1050a6');v.addColorStop(.68,'#12082ae6');v.addColorStop(1,'#0d0620f2');c.fillStyle=v;c.fillRect(e.x,e.y,e.w,e.h);
        lueur(c,p.ligne,(p.haut+p.bas)/2,e.w*.2,e.h*.42,chanteHana?'#ffcf7a':'#b388ff',.16+.16*pouls+(chanteHana?.2:0));
        c.strokeStyle='#ffffff17';c.lineWidth=1;for(let i=0;i<5;i++){const y=p.haut+(p.bas-p.haut)*i/4;c.beginPath();c.moveTo(e.x,y);c.lineTo(e.x+e.w,y);c.stroke();}
        // La ligne du chant
        const g=c.createLinearGradient(0,p.haut-p.trait,0,p.bas+p.trait);g.addColorStop(0,'#ffffff00');g.addColorStop(.2,'#fff');g.addColorStop(.8,'#fff');g.addColorStop(1,'#ffffff00');
        c.strokeStyle=g;c.globalAlpha=.55+.35*pouls;c.lineWidth=max(2,e.w*.004);c.beginPath();c.moveTo(p.ligne,p.haut-p.trait);c.lineTo(p.ligne,p.bas+p.trait);c.stroke();c.globalAlpha=1;
        rubans(c,p,d,t,m);
        const oy=p.bas-(p.bas-p.haut)*orbe,or=p.trait*(.58+(chanteHana?.2+.1*m*sin(t*31):0));
        if(chanteHana&&m&&eclats.length<90)eclats.push({x:0,y:orbe,vx:-.1-.2*hasard(t*99),vy:(hasard(t*77)-.5)*.5,t,vie:.45,g:hasard(t*51)});
        for(let i=eclats.length-1;i>=0;i--){
          const q=eclats[i],u=(t-q.t)/q.vie;if(u>=1||u<0){eclats.splice(i,1);continue;}
          c.globalAlpha=1-u;disque(c,p.ligne+q.vx*(t-q.t)*e.w,p.bas-(p.bas-p.haut)*(q.y+q.vy*(t-q.t)-.5*(t-q.t)**2),p.trait*(.1+.14*q.g)*(1-u*.6),q.g>.5?'#ffe9a8':'#ffb3e2');
        }
        c.globalAlpha=1;lueur(c,p.ligne,oy,or*(chanteHana?4.6:2.6),or*(chanteHana?4.6:2.6),chanteHana?'#ffd98a':'#cdb0ff',.75);
        disque(c,p.ligne,oy,or,'#fffaf0');c.fillStyle=chanteHana?'#ffcf7a':'#cbb3f2';c.beginPath();c.arc(p.ligne,oy,or*.8,-1.9,1.9);c.arc(p.ligne-or*.34,oy,or*.86,1.55,-1.55,true);c.fill();
        // Le verdict et la série, à gauche de la ligne : jamais sur les notes qui arrivent.
        if(etat&&t-etat.t<1.15){
          const u=t-etat.t,x=e.x+(p.ligne-e.x)*.47,y=e.y+e.h*.105-m*doux(u*2)*e.h*.02,tf=min(e.h*.075,(p.ligne-e.x)*.2);
          c.globalAlpha=borne((1.15-u)*4);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#1b0c36';
          const gros=tf*(m?1+.35*exp(-u*13):1);c.font='900 '+gros+'px '+LATIN;c.lineWidth=gros*.22;c.strokeText(etat.texte,x,y);c.fillStyle=etat.couleur;c.fillText(etat.texte,x,y);
          if(etat.petit){c.font='800 '+tf*.62+'px '+LATIN;c.lineWidth=tf*.16;c.strokeText(etat.petit,x,y+tf*1.05,p.ligne-e.x);c.fillStyle='#fff';c.fillText(etat.petit,x,y+tf*1.05,p.ligne-e.x);}
          c.globalAlpha=1;
        }
        // Les paroles
        const i=K.lignes.findIndex((l,k)=>{const fin=d.notes[l.notes.at(-1)].fin,suite=K.lignes[k+1];return t<(suite?max(fin+.12,d.notes[suite.notes[0]].debut-1.25):fin+.2);}),centre=e.x+e.w/2,tp=max(e.h*.052,p.debout?e.w*.036:0);
        if(t<1.75){
          const a=pret?borne((1.75-t)*4):1;c.globalAlpha=a;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff';c.font='700 '+e.h*.14+'px '+COREEN;c.fillText(K.TITRE.ko,centre,p.texte+e.h*.13);
          c.font='700 '+e.h*.055+'px '+LATIN;c.fillStyle='#ffdcae';c.fillText(pret?K.TITRE.sens+' · Hana et '+duo:'Sol branche les micros…',centre,p.texte+e.h*.235,e.w*.92);c.globalAlpha=1;
        }else if(i>=0){
          const l=K.lignes[i],prec=i?max(d.notes[K.lignes[i-1].notes.at(-1)].fin+.12,d.notes[l.notes[0]].debut-1.25):1.75;
          paroles(c,p,compos[i]??=compose(c,p,l),l,d,t,borne((t-prec)*5));
        }
        const fini=t-d.notes.at(-1).fin-.25;
        if(fini>0){
          c.globalAlpha=borne(fini*4);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff';c.font='900 '+e.h*.15*(m?1+.2*exp(-fini*9):1)+'px '+LATIN;
          c.fillText(d.lune>.45?'Bravo !':'Encore !',centre,p.texte+e.h*.16);c.globalAlpha=1;
        }
        // Le guide : un compte à rebours, puis le geste, seulement sur les deux premières notes.
        const y=e.y+e.h*.075,reste=d.notes[0].debut-t;
        if(reste>.12&&reste<=3*K.TEMPO+.02){
          const k=Math.ceil(reste/K.TEMPO-.04),u=1-(reste/K.TEMPO)%1;c.globalAlpha=.95;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='900 '+e.h*.17*(m?1.25-.25*doux(u*3):1)+'px '+LATIN;c.fillText(k,centre+e.w*.1,(p.haut+p.bas)/2);c.globalAlpha=1;
        }
        const guide=d.notes.slice(0,2).find(n=>!n.verdict);
        if(guide&&guide.debut-t<1.1){
          const tenu=d.active===guide;
          if(!tenu&&t<guide.fin-.35)pastille(c,centre,y,tp,t<guide.debut-.22?'Prépare-toi…':mot+' !',t<guide.debut-.22?'#4a2a72':'#ffe7b4',t<guide.debut-.22?'#f4e4ff':'#3a1750');
          else if(tenu)pastille(c,centre,y,tp,t<guide.fin-.2?'Garde…':'Relâche !',t<guide.fin-.2?'#ffb3de':'#ffe7b4');
        }else if(d.appui&&!d.active&&pr&&pr.debut-t<.7)pastille(c,centre,y,tp,'Relâche, puis appuie','#4a2a72','#f4e4ff');
        else if(t>d.notes[3].fin+.1&&t<d.notes[4].debut-.12)pastille(c,centre,y,tp,'Le refrain, toutes ensemble !','#ff9ed2');
        else if(d.lune>=1&&t<K.DUREE-.6)pastille(c,centre,y,tp,'Pleine lune !','#ffe7b4');
        // Où en est la chanson
        c.fillStyle='#ffffff26';c.fillRect(e.x,e.y+e.h-3,e.w,3);c.fillStyle='#ff9ed2';c.fillRect(e.x,e.y+e.h-3,e.w*borne(t/K.DUREE),3);
        c.restore();

        dessineChanteuse(c,lui,p,p.lui,-1,eclatLui,t,m);dessineChanteuse(c,elle,p,p.elle,1,eclatElle,t,m);
        // Des notes s'envolent de celle qui chante.
        if(n&&m)for(const [x,cote,force] of [[p.lui,-1,eclatLui],[p.elle,1,eclatElle]])if(force>.5)for(let i=0;i<3;i++){
          const u=(t*.7+i/3+(cote>0?.17:0))%1;c.globalAlpha=(force-.4)*sin(PI*u);c.fillStyle=i%2?'#ffe3a0':'#ffc0ea';c.font='700 '+p.corps*(.03+.012*i)+'px '+LATIN;c.textAlign='center';
          c.fillText(i%2?'♫':'♪',x-cote*p.corps*(.09+.07*u)+sin(u*6+i)*p.corps*.015,p.tete+p.corps*(.06-.16*u));
        }
        c.globalAlpha=1;
        // À la pleine lune, des pétales tombent dans toute la salle.
        if(luneVue>.82)for(let i=0;i<(p.debout?16:28);i++){
          const vit=.1+.07*hasard(i),u=((m?t:2)*vit+hasard(i+20))%1;c.save();c.globalAlpha=(luneVue-.82)*5*sin(PI*u);c.translate(w*((hasard(i*5)+.04*sin(t+i))%1),h*u*1.05);c.rotate(i+m*t*(.5+hasard(i)));c.fillStyle=i%3?'#ffc6dd':'#fff0f6';c.beginPath();c.ellipse(0,0,h*.009,h*.0055,0,0,TOUR);c.fill();c.restore();
        }
        amies(c,p,t,luneVue,pouls,m);
        if(t>=K.DUREE)conclut();
      });
    }
    function resultat(duo,d){
      const justesse=d.justesse(),n=d.finies().length;
      audio?.touche?.(justesse>=45?'amis':'laugh');
      const texte=justesse>=75?'La salle entière reprend le refrain avec vous !':justesse>=45?'Vous riez autant que vous chantez. C’est ça, un bon karaoké.':'Personne n’a chanté juste, et tout le monde en redemande.';
      host.innerHTML='<div class="atelier at-karaoke"><div class="at-commande ka-bilan">'+portrait(duo)+'<div>'+lunesHtml(K.lunes(justesse))+'<strong>Hana et '+duo+' · '+justesse+'\u00a0%</strong><p>'+C.typo(texte)+'</p>'+
        (n>3?'<p class="ka-details"><span>Notes parfaites <b>'+d.parfaites+' / '+n+'</b></span><span>Plus belle série <b>'+d.record+'</b></span></p>':'')+'</div></div></div>';
      vider();bouton('Finir la soirée ensemble',()=>valider({duo,justesse})).focus({preventScroll:true});bouton('Rechanter',()=>chante(duo),false);bouton('Changer de duo',partenaire,false);
    }
    partenaire();
  }
  A.karaoke=karaoke;
  window.KoreaKaraoke={dispose};
})();
