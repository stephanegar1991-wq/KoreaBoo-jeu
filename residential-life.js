// Les habitants de la rue résidentielle : ceux du trottoir, ceux du parc, et la vie derrière les vitrines.
// Les places sont en points du dessin de la rue (60,573 points font un mètre), à partir de son bout gauche. Ce qui est loin du trottoir passe par « ici »,
// avec la même règle que les maisons : rue-calme.js appelle « habite » au bon moment, quand il dessine chaque maison.
// The camera, NPC feet and shared rain rigs use game units. All animation phases use the pausable game clock.
(() => {
  'use strict';
  const {sin,cos,min,max,PI}=Math,tau=PI*2;
  const unit=x=>max(0,min(1,x)),ease=x=>unit(x)**2*(3-2*unit(x));
  const phase=(n,d=1)=>n-d*Math.floor(n/d);
  const event=(t,period,start,len,fade=1)=>{
    const lap=Math.floor(t/period),a=t-lap*period-start-2.4*sin(73*lap+period);
    return ease(a/fade)*ease((len-a)/fade);
  };
  const path=d=>new Path2D(d);
  function oval(c,x,y,rx,ry,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();
  }
  function line(c,x,y,a,b,color,w=1){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function glow(c,x,y,r,color,strength){
    if(strength<.004)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function tile(w,h){
    const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');
  }
  const people=new Image(),foliage=new Image(),coureurs=new Image(),voisins=new Image();
  let crown;
  function prepareCrown(){
    const p=tile(940,940);
    p.drawImage(foliage,0,0,940,940);return p.canvas;
  }
  const crops=[[130,4,308,519],[661,1,252,518],[1108,0,324,521],[44,570,411,432],
    [545,638,433,313],[1102,674,353,269]];
  // A second, pre-tinted copy is reused through the dusk blend.
  const tints=new WeakMap();
  function dusk(img){
    if(!tints.has(img)){
      const p=tile(Math.ceil(img.width/2),Math.ceil(img.height/2));
      p.drawImage(img,0,0,p.canvas.width,p.canvas.height);
      p.globalCompositeOperation='source-atop';p.fillStyle='#192042a8';p.fillRect(0,0,img.width,img.height);
      tints.set(img,p.canvas);
    }
    return tints.get(img);
  }
  function sprite(c,img,box,x,y,w,h,tone){
    if(!(img.naturalWidth??img.width))return; // Une image absente ne doit jamais figer le jeu. Une toile, elle, n'a que « width ».
    c.drawImage(img,...box,x,y,w,h);
    if(tone>.012){
      c.save();c.globalAlpha*=tone;
      c.drawImage(dusk(img),box[0]/2,box[1]/2,box[2]/2,box[3]/2,x,y,w,h);c.restore();
    }
  }
  function person(c,id,x,y,h,tone,lean=0,dir=1){
    const b=crops[id],w=h*b[2]/b[3];
    c.save();c.translate(x,y);c.scale(dir,1);c.rotate(lean);
    sprite(c,people,b,-w/2,-h,w,h,tone);c.restore();
  }
  // Les voisins de passage : six dessins, tous à la même échelle, posés sur la pointe de leurs pieds.
  const appuis=[336,338,253,268,268,239];
  function voisin(c,i,x,y,dir=1,tone=0,penche=0){
    c.save();c.translate(x,y);c.rotate(penche);c.scale(dir*.264,.264);
    sprite(c,voisins,[i%3*512,Math.floor(i/3)*512,512,512],-appuis[i],-488,512,512,tone);c.restore();
  }
  function shade(c,x,y,r){
    oval(c,x,y,r*1.2,3,'#20122a28');oval(c,x,y,r*.79,1.9,'#17122361');
  }
  const atlas=(c,id,f,x,y,h,dir=1)=>{
    const b=HongdaeBlock.atlas[id][f],w=h*b[2]/b[3];
    c.save();c.translate(x,y);c.scale(dir,1);
    c.drawImage(HongdaeBlock.sheets[id],...b.slice(0,4),-w*b[4]/b[2],-h,w,h);c.restore();
  };
  function wind(x,t,l){
    const a=t-x*.0017;
    return (.53+.62*l.wind+.38*l.gust)*(.75*sin(1.43*a)+.35*sin(2.07*a+.3)+.19*sin(3.67*a+1));
  }
  function create(scale,pathY,width){
    const road=ResidentialRoad.create(scale,width);
    const present=(id,scheduled)=>KoreaStreetLife.present(id,scheduled);
    const resources=()=>{
      if(!people.src)people.src='assets/residential/habitants.webp';
      if(!foliage.src)foliage.src='assets/residential/feuillage-printemps.webp';
      if(!coureurs.src)coureurs.src='assets/residential/coureurs.webp';
      if(!voisins.src)voisins.src='assets/residential/voisins.webp';
    return [people,foliage,coureurs,voisins,...road.resources()];
    };
    const passage=ResidentialBlocks.passage;
    function canopy(c,l,left,right,span,walkLine){
      crown??=prepareCrown();
      const draw=(box,...out)=>sprite(c,crown,box.map(q=>q*940/1254),...out);
      const eye=(left+right)/2;
      const top=pathY-walkLine*span,bottom=top+span;
      const tone=unit(.14+.76*l.night+.31*l.over);
      const size=min(1,span/670),t=l.time;
      // Near branches travel faster than the curb. Both halves meet at
      // a branch fork out of frame. Keep sightlines to Hana clear.
      for(const [i,x] of [74,862,1668,2510,3220,3934,4436,5370,6201].entries()){
        const center=x+.32*(x-eye),r=(i%2?226:204)*size;
        if(center+r<left||center-r>right)continue;
        for(const dir of [-1,1]){
          const cherry=(i%3===0)===(dir>0),w=r*(dir===1?1:.87);
          c.save();c.translate(center,top-w*.47);c.scale(dir,1);
          c.rotate(.018*wind(x+dir*25,t,l));
          if(cherry)draw([0,0,619,514],0,0,w,w*.83,tone);
          else{c.scale(-1,1);draw([654,0,600,611],-w,0,w,w*1.02,tone)}
          c.restore();
        }
      }
      for(const [i,x] of [260,1196,2040,2600,3300,4016,4526,5216,6036].entries()){
        const cx=x+.56*(x-eye),w=(124+29*(.5+.5*sin(i*7.9)))*size;
        if(cx+w<left||cx-w>right)continue;
        // The foliage grows behind the near edge of a planted verge.
        // Move its edging with the roots, never with the wind.
        c.save();c.translate(cx,bottom);
        const rim=c.createLinearGradient(0,-12*size,0,0);
        rim.addColorStop(0,'rgb('+(87-39*tone)+','+(69-28*tone)+',55)');
        rim.addColorStop(1,'#191826');
        c.fillStyle=rim;c.beginPath();c.ellipse(0,0,w*.5,8*size,0,0,tau);c.fill();
        c.restore();
        for(const dir of [-1,1]){
          c.save();c.translate(cx,bottom+w*.48);c.scale(dir,1);
          c.rotate(.026*wind(x,t,l));
          if((dir<0)===(i%2===0))draw([0,788,626,466],-1,-w*.74,w,w*.74,tone);
          else{c.scale(-1,1);draw([636,646,618,608],-w,-w*.94,w,w*.94,tone)}
          c.restore();
        }
      }
    }
    function steam(c,x,y,amount,t,w=1){
      if(amount<=.005)return;
      c.save();c.globalAlpha*=amount;
      for(let i=0;i<9;i++){
        const a=phase(t*.22+i*.447),r=w*(5+14*a);
        glow(c,x+w*(6*sin(i*15)+a*17*sin(t*.71+i*7)+a*15),y-a*74*w,r,'#fff7dd',.17*sin(a*PI));
      }
      c.restore();
    }
    // Cyclic track in body units. Stance matches belt/ground velocity,
    // the free leg folds through recovery, and knees are solved from both
    // endpoints. One cycle is a full left-and-right stride.
    const heads=[['tan',184,9,40,41],['coat',157,7,72,48],['sage',160,8,54,49]];
    function jog(c,x,y,size,dir,index,cycle){
      const u=phase(cycle),a=tau*u,hip=48+1.85*cos(2*a-1.82);
      const top=['#609ba5','#d48186','#647899'][index],dark=['#315864','#8b404b','#303d62'][index];
      const stroke=(x,y,b,d,col,w)=>line(c,x,y,b,d,col,w);
      c.save();c.translate(x,y-size);c.scale(dir*size/100,size/100);c.lineCap='round';
      function limb(x,y,k,j,m,n,r,s,col,shine){
        stroke(x,y,k,j,'#2b2233',r+1.25);stroke(k,j,m,n,'#2b2233',s+1.15);
        stroke(x,y,k,j,col,r);stroke(k,j,m,n,col,s);
        stroke(x+1.35,y,k+1.1,j,shine,r*.34);stroke(k+1,j,m+.9,n,shine,s*.35);
      }
      function side(front){
        const p=phase(u+(front?0:.5)),s=sin(tau*p+.58);
        const recover=unit((p-.34)/.66),stride=index===2?119:96;
        const heel=stride*(.17-p+ease(recover));
        const floor=97-18*sin(PI*recover)**2*(1+.28*sin(tau*recover));
        const dx=heel,dy=floor-hip,L=Math.hypot(dx,dy),k=Math.sqrt(max(0,26.8*26.8-L*L/4));
        const knee=dx*.5+dy*k/L,level=hip+.5*dy-dx*k/L;
        limb(0,hip,knee,level,heel,floor-1,10,6,front?'#38364b':'#242536','#646173');
        c.save();c.translate(heel,floor-1);c.rotate(max(0,-heel/39)*1.03);
        stroke(-1,1,6,1,'#28202d',5.3);stroke(-1,1,6,1,front?'#e7ddd0':'#bfaeac',4.2);
        stroke(-2,3,7,3,'#f1e2c7',1);c.restore();
        const ex=2-10.6*cos(tau*p+.18),ey=hip-14+s*1.7;
        limb(5,hip-27,ex,ey,ex+12,ey-7+7*cos(tau*p+.55),6,4,front?top:dark,front?'#ffffff46':'#27192736');
        oval(c,ex+12,ey-7+7*cos(tau*p+.55),2.6,2.4,'#e1ac87');
      }
      side(false);
      c.save();c.translate(0,hip);c.rotate(.105+.018*sin(a));
      const [key,sx,sy,w,h]=heads[index];
      c.drawImage(HongdaeBlock.sheets['move_'+key],sx,sy,w,h,4-w*.27,-44,w*.34,h*.34);
      const g=c.createLinearGradient(-8,0,9,0);
      g.addColorStop(0,dark);g.addColorStop(.7,top);g.addColorStop(1,'#e3cfb2');
      c.fillStyle=g;c.beginPath();c.roundRect(-8,-31,17,31,5);c.fill();
      stroke(-7,-3,8,-3,'#e9dcc39c',1.25);stroke(-6,-19,-6,-6,dark,2);
      c.restore();side(true);c.restore();
    }
    // Un point de la rue, en mètres : X depuis le bout gauche, h au-dessus du sol, z derrière le mur des façades. Rend sa place à l'écran et la taille d'un mètre.
    const POINT=60.573,ici=(X,h,z,eye)=>{const k=13/(13+z);return [eye+(X*POINT-eye)*k,473+107*k-h*POINT*k,POINT*k];};
    // Deux habitués vus de dos, face à leur tapis de course : une foulée en quatre dessins, pieds posés sur le tapis
    // à l'appui et corps un peu plus haut pendant la suspension.
    function treadmill(c,x,y,m,i,cycle){
      if(!coureurs.naturalWidth)return;
      const pas=phase(cycle)*4,pose=Math.floor(pas)%4,h=(i?1.66:1.78)*m,w=h*200/280;
      c.drawImage(coureurs,pose*200,i*280,200,280,x-w/2,y-h*.976-.02*m*Math.abs(sin(cycle*tau)),w,h);
    }
    // Ce que la rue confie aux habitants, chacun à sa vraie distance. v : l'image en cours, b : la maison, b.X : son bord gauche en mètres.
    function habite(v){
      const l=v.l,t=v.t,quiet=!t,art=f=>KoreaRueCalme.enArt(v,f),eye=v.eye/scale;
      const tone=unit(l.night*.71+l.over*.18),fair=1-ease(l.wet*3);
      // Parfois, une voisine sort arroser ses fleurs au balcon. Chez elle, ce n'est qu'une ombre qui marche ; on la voit vraiment une fois dehors.
      const S=KoreaSilhouettes,vite=48,porte=25.53,mur=27.26,trajet=(mur-porte+.32)*POINT,marche=S.duree(trajet,vite),dehors=12.5,u=phase(t,211)-47,fin=2*marche+dehors;
      const sortie=!quiet&&u>0&&u<fin,visite=min(S.doux((u-marche)/.5),S.doux((fin-marche-u)/.5));
      // Derrière une fenêtre, de temps en temps, une ombre traverse une pièce. Voir silhouettes.js.
      v.dedans=b=>{
        if(quiet)return;
        art(c=>{
          S.dessine(c,l,b.id,eye,t);
          if(b.id!=='local-market'||!sortie||visite>=1||!present('balcony',fair>.5&&l.night<.65))return;
          const retour=u>fin/2,x=porte*POINT+(retour?S.trajet(trajet,vite,u-marche-dehors):trajet-S.trajet(trajet,vite,u));
          S.derriere(c,l,t,{piece:'haru',qui:'rose',x,sens:retour?1:-1,bouge:u<marche||u>marche+dehors,alpha:1-visite},eye);
        });
      };
      v.balcon=(b,[nom])=>{
        if(nom!=='balcon-haru'||!sortie||visite<=0||!present('balcony',fair>.5&&l.night<.65))return;
        art(c=>{
          const [x,y,m]=ici(porte,4.28,-.5,eye);
          c.save();c.globalAlpha=visite;person(c,2,x,y,1.62*m,tone,.03*sin(t*1.57),-1);
          c.globalAlpha=ease((u-marche-1.2)*2)*ease((fin-marche-1.2-u)*2)*fair;
          for(let k=0;k<7;k++){const a=phase(t*1.7+k/7);line(c,x+.5*m+a*5,y-.72*m+15*a*a,x+.5*m+1+a*5,y-.72*m+3+15*a*a,'#e1f6ffe0',.7);}
          c.restore();
        });
      };
      v.vitrine=b=>{
        // Deux habitués courent à l'étage du Core Fit. Un chat dort sur un coussin de Paw Prints.
        if(b.id==='gym')art(c=>{
          for(const [i,q] of [3,5.2].entries()){
            if(!present('gym'+i,l.late<(i?.36:.69)))continue;
            const [x,y,m]=ici(b.X+q,3.86,1.55,eye);treadmill(c,x,y,m,i,t*(i?1.27:1.39)+i*.55+.052*sin(t*.71+i*4));
          }
        });
        if(b.id==='pets')art(c=>{const [x,y,m]=ici(b.X+1.45,.62,.33,eye);atlas(c,'cat',7,x,y,(.27+.006*sin(t*1.74))*m);});
      };
      // Aux heures des repas, deux couples dînent derrière les vitres de Jeongdam. Sinon, leurs tables sont mises.
      v.attables=(b,j,q,z)=>{
        if(!present('meal'+j,l.late<.37+.18*j))return false;
        const part=Math.floor(t*.22+1.31*j+.13)%3;let fait=false;
        art(c=>{
          const [x,y,m]=ici(b.X+q,0,z,eye);
          fait=KoreaStreetLife.figure(c,'meal',part,x,y,1.5*m,1,0,.7*sin(t*1.48),null,false)!==false;
          if(fait&&!quiet)steam(c,x,y-.93*m,.86*(1-l.late),t+j,.4);
          // Par temps humide, la buée monte sur la vitre.
          if(!j||l.damp<.05)return;
          const [g,bas]=ici(b.X+.2,.79,.15,eye),[d,haut]=ici(b.X+6.2,2.1,.15,eye),buee=c.createLinearGradient(0,haut,0,bas);
          buee.addColorStop(0,'#ffecdb00');buee.addColorStop(1,'#ffeece62');c.save();c.globalAlpha=l.damp;c.fillStyle=buee;c.fillRect(g,haut,d-g,bas-haut);
          for(let i=0;i<32;i++){const a=g+phase(i*178.31,d-g),y=haut+20+phase(t*(.7+i%3)+i*13,bas-haut-22);line(c,a,y,a-.3,y+1+i%4,'#fffbdd7a',.67);}
          c.restore();
        });
        return fait;
      };
      // Le banc de l'entrée du parc : un couple y est assis, les pieds devant.
      v.entree=()=>{
        if(!present('date',l.wet<.24&&l.late<.63))return;
        art(c=>{
          const [x,y,m]=ici(66.85,0,.02,eye);shade(c,x,y-1,27);
          KoreaStreetLife.figure(c,'benchdate',Math.floor(t/5.6+.13)%6,x,y,1.27*m,1,.005*sin(t*1.8),0,{alpha:l.night*.21,color:'#503f56'},false);
        });
      };
      return v;
    }
    // Each paw stays planted through stance. During swing the knee leads
    // the paw, while the collar and lead follow the torso's two-beat motion.
    const dogBody=path('M522 623H984V857H895L876 838L867 858L821 854L721 821L693 825L652 849L570 867L533 855Z');
    const paws=[
      [680,804,697,.5,'M651 817L706 809L725 852L680 894L733 946L632 948L636 840Z'],
      [804,826,772,.32,'M780 827L824 844L808 879L785 914L811 945L749 951Z'],
      [625,809,565,0,'M603 772L689 810L581 899L597 949L540 949L553 870Z'],
      [849,830,918,.82,'M800 797L857 782L886 853L953 946L893 948L812 849Z']
    ];
    function dog(c,x,y,dist,tone){
      shade(c,x,y,21);
      const draw=q=>dogPose(q,x,y,dist,tone);
      HongdaeWeather.litPose(c,x,y,82,49,draw,x*scale);
      return [x+10,y-26-.605*sin(dist/39*tau*2)];
    }
    function dogPose(c,x,y,dist,tone){
      const s=.121,step=39,a=dist/step,bob=-5*sin(a*tau*2);
      c.save();c.translate(x,y);c.scale(s,s);c.translate(-756,-944);
      function leg(i){
        const paw=paws[i],[u,v,toe,offset,outline]=paw;
        if(!paw.art){
          const pen=tile(229,189);
          pen.translate(114-u,-765);pen.clip(path(outline));pen.drawImage(people,0,0);
          paw.art=pen.canvas;
        }
        const p=phase(a+offset),swing=unit((p-.57)/.43),lift=sin(PI*swing)**2;
        const dx=(.285-p+ease(swing))*step/s+u-toe;
        const row=(v,x,y)=>({v:v-765,pivot:114,cx:u+x,cy:y,xx:1,xy:0});
        const rows=[row(775,0,775+bob),row(v,0,v+bob),
          row(881,dx*.54+(i%2?13:-12)*lift,881+bob*.47-13*lift),
          row(922,dx,922-26*lift),row(948,dx,948-26*lift)];
        for(let j=1;j<rows.length;j++)HanaMoon.fabricBand(c,paw.art,rows[j-1],rows[j],3,226);
      }
      leg(0);leg(1);
      c.save();c.translate(0,bob);c.clip(dogBody);sprite(c,people,crops[4],...crops[4],tone);c.restore();
      leg(2);leg(3);c.restore();

    }
    // Independent diagonal limb phases and a separate head and tail pivot.
    const tabbyBody=path('M65 122L99 89L272 62L326 87L333 153L302 194L255 201L209 212L132 211L71 216Z');
    const tabbyHead=path('M290 103L338 86L401 30H438V150L356 163L322 187Z');
    const tabbyTail=path('M0 0H147V98L114 137L0 108Z');
    function tabby(c,x,y,dir,steps,t,air,flight,squat,sip,night){
      const art=HongdaeBlock.sheets.cat;
      const beat=steps*tau;
      c.save();c.translate(x,y);c.scale(dir*32/302,32/302);
      const hip=-122+30*squat-4*cos(2*beat), shoulder=hip+18*sip+air*(flight-.42)*76;
      function leg(front,far){
        const cycle=phase(steps+(front?.18:0)+(far?.5:0));
        const swing=cycle<.6?1-cycle/.3:-1+2*ease((cycle-.6)/.4);
        const rise=cycle<.6?0:sin(PI*(cycle-.6)/.4);
        const root=front?75:-99;
        const foot=root+54*swing*(1-air)+air*(front?63:-52);
        const base=front?shoulder:hip;
        const fy=-13-rise*32-air*(front?72-62*flight:25+48*flight);
        const joint= .55*foot+.45*root+(front?-15:23);
        const ink=far?'#ac7854':'#d99b58';
        for(const [w,col] of [[37,'#704530'],[33,ink]]){
          c.lineCap='round';line(c,root,base,joint,(base+fy)/2,col,w);
          line(c,joint,(base+fy)/2,foot,fy,col,w*.66);
          line(c,foot,fy,foot+14,fy+2,far?'#b9a38e':'#f1dfca',w*.6);
        }
      }
      function paint(mask,cx,cy,angle){
        c.save();c.translate(cx,cy);c.rotate(angle);c.translate(-cx,-cy);c.clip(mask);
        c.drawImage(art,44,5,427,302,0,0,427,302);c.restore();
      }
      leg(false,true);leg(true,true);
      c.save();c.translate(-99,hip);c.rotate(Math.atan2(shoulder-hip,174));c.translate(-114,-180);
      paint(tabbyTail,94,122,.135*sin(t*2.7)+.21*air);
      paint(tabbyBody,0,0,0);
      paint(tabbyHead,308,145,.038*cos(beat)+sip*(1.07+.05*sin(11*t)));
      c.restore();leg(false,false);leg(true,false);c.restore();
    }
    function pets(c,t,l,see,eye){
      const A=4044;
      if(see(A+290,365)){
        // Le chat du quartier va boire devant Paw Prints, s'assoit un moment en route, puis rentre par le bord du trottoir.
        const u=phase(t+4,42);
        let x=A,y=596,dir=1;
        const stride=(a,b,d)=>{x+=d*ease((u-a)/(b-a))},assis=u<1||u>38||u>7.2&&u<10.2;
        stride(1,7,246);stride(10.4,17.8,335);
        y-=10*ease((u-15)/3);
        const sip=ease((u-18)/.7)*(1-ease((u-22)/.8));
        if(u>=24){dir=-1;stride(24.4,37.4,-581);y+=10*ease((u-24)/2)}
        window.HongdaeAudio?.animal?.('chat',x*scale);
        shade(c,x,y,14);
        HongdaeWeather.litPose(c,x,y,94,58,q=>{
          if(assis)atlas(q,'cat',5,x,y,34+.3*sin(t*2),dir);
          else tabby(q,x,y,dir,(x-A)*dir/19.07,t,0,0,0,sip,l.night);
        },x*scale,false,1);
      }
      // Un autre chat veille sur le chaperon de tuiles du hanok.
      const [x,y,m]=ici(97.25,2.5,-.12,eye);
      if(see(x,32)&&present('wallCat',l.wet<1/3)){
        c.save();shade(c,x,y,9);
        HongdaeWeather.litPose(c,x,y,70,37,q=>atlas(q,'cat',5,x,y,(.43+.005*sin(t*2.15))*m,-1),x*scale,false,.31);c.restore();
      }
    }
    // L'entrée du parc : un grand-père donne des graines aux moineaux. Le soir, des lucioles.
    function garden(c,t,l,see){
      const A=4205,G=4217;
      if(!see(A,348))return;
      const dry=1-ease(l.wet*3.1),sun=1-l.night,feeding=event(t,69,2,31,2);
      if(present('feeder',l.wet<.24&&l.late<.63&&feeding>.05&&sun>.25)){
        shade(c,G,586,14);person(c,0,G,586,112,.10,.016*sin(t*2.7));
        if(feeding>.45)for(let i=0;i<5;i++){const u=phase(t*.87+i*.13);oval(c,G+26+u*(15+6*i),510+74*u*u,1,.76,'#eab16e');}
      }
      const retreat=l.gardenFlight;
      for(let i=0;i<5&&retreat<1;i++){
        const a=phase(t+i*.44+1,19+i*.23),take=ease((a-10)/3.2),land=1-ease((a-15)/3.3);
        const leave=ease((retreat-.024*i)/.9);
        const h=leave+(1-leave)*take*land;
        const x=A+53+i*13+sin(t*.87+i*4)*6+h*(87+31*i)+leave*295;
        const y=583+i%3*5-h*(136+i*17)-leave*690;
        if(y< -215)continue;
        if(i===2)road.state.flock={x:x*scale,level:(1-retreat)*sun*(.78+.22*l.morning),flying:h>.25};
        c.save();c.globalAlpha*=1-h;shade(c,x,583+i%3*5,6);c.restore();
        HongdaeWeather.litPose(c,x,y+5,38,27,q=>{
          q.translate(x,y);q.scale(i%2?-1:1,1);
          q.rotate((1-h)*.42*max(0,sin(t*4.4+i*21))**5);
          sprite(q,people,crops[5],-10,-13,19,14,.05);
          if(h>.01){q.rotate(-.8+1.06*sin(t*24+i));oval(q,0,-6,3,9,'#836146')}
        },x*scale,false,1-h);
      }
      for(let i=0;i<16;i++){
        const u=t*(.39+i%4*.06)+i*17,x=A+187*sin(u*.56)+13*cos(u*1.8),y=459+57*cos(u)+11*sin(u*3.4);
        const power=dry*l.night*(.5+.5*sin(u*3))**3;
        if(power>.01){glow(c,x,y,6,'#f2fa7b',power*.6);oval(c,x,y,1,1,'rgba(249,255,162,'+power+')')}
        if(i<4&&retreat<.94){
          const hide=ease((retreat-.06*i)/.75);
          c.save();c.translate(x+(i%2?1:-1)*36*hide,y-70*hide);
          c.scale(1-hide,1-hide);c.rotate(cos(u)*.6);c.scale(.16+.84*Math.abs(sin(t*16+i)),1);
          for(const d of [-1,1])oval(c,2.4*d,0,2.7,3.8,i%2?'#f7d359':'#fff4cd');c.restore();
        }
      }
    }
    const walkers=[['tan',1,73,3,595,118],['sage',-1,79,31,601,122],
      ['coal',1,84,53,591,125],['coat',-1,71,7,597,116]];
    function walkersAt(t,wet,hana){
      // Resolve both sides from the same unmodified trajectories. Never
      // integrate collision offsets into future frames or camera positions.
      const actors=walkers.map(([key,dir,rate,start,y,h],i)=>{
        const period=(width+400)/rate+7+i*2.39;
        const d=phase(t+start,period)*rate;
        return {key,dir,rate,d,y,h,i,x:dir>0?d-164:width+164-d};
      });
      for(const a of actors){
        let slow=0,avoid=0;
        for(const b of actors){
          if(b===a)continue;
          const gap=a.x-b.x;
          const weight=1-ease((Math.abs(gap)-36)/(134+wet*35));
          if(!weight)continue;
          const side=a.y<b.y?-1:1;
          avoid+=side*weight;
          slow-=gap*(a.dir===b.dir?.045:.092)*weight;
        }
        a.distance=a.d+slow*a.dir;
        a.pos=a.x+slow;
        const space=1-ease((Math.abs(a.pos-hana)-26)/139);
        const shelterX=(window.HongdaeBus?.stops.residential.x??5238)/scale;
        const stop=1-ease((Math.abs(a.pos-shelterX)-95)/149);
        a.foot=a.y+stop*5+Math.tanh(avoid)*(9.8+wet*3)-space*(4+wet*1.6);
        const devant=Math.max(...debout.map(x=>ease((150-Math.abs(a.pos-x))/90)));
        a.foot+=devant*(Math.max(a.foot,601)-a.foot);
        a.size=a.h*(1+.0028*(a.foot-a.y));
      }
      return actors.sort((a,b)=>a.foot-b.foot);
    }
    // Le lecteur, la cliente de Mira, la grand-mère et sa petite-fille restent sur le trottoir : on passe devant eux.
    const debout=[passage.origine+254,passage.origine+1368,6070,6162];
    const nearWalkers=[],laisse=new Map();
    function pedestrians(c,t,l,ground,left,right,hana){
      const life=KoreaStreetLife;
      const clock=HongdaeWeather.walkTime(t);
      const walkers=walkersAt(clock,l.wet,hana);
      const m=road.state.rider?.courier;
      if(m&&m.t>=0&&m.t<KoreaCourier.wait){
        for(const a of walkers){
          const y=a.foot;
          // The owner, the lead and the dog turn together.
          const center=a.pos+(a.i?0:32),radius=a.i?43:79;
          const p=KoreaCourier.pass(a.i,center,y,a.dir*a.rate,radius,m);
          a.pos+=p.x-center;a.distance+=(p.x-center)*a.dir;
          a.foot=p.y;
          a.size*=1+.002*(a.foot-y);
        }
        if(!m.hidden&&m.y<=pathY&&m.x>left-100&&m.x<right+100)walkers.push({rider:m,foot:m.y});
        walkers.sort((a,b)=>a.foot-b.foot);
      }
      // On contourne les trottinettes, à la borne ou au bord du trottoir.
      for(const a of walkers)if(!a.rider)a.foot=pathY+(KoreaTrottinette.ecarte('residential',a.pos*scale,ground+(a.foot-pathY)*scale)-ground)/scale;
      for(const a of walkers){
        if(a.foot>pathY+(road.state.playerOffset+KoreaTrottinette.courant.ecart)/scale){
          nearWalkers.push(a);continue;
        }
        drawWalker(c,a,t,l,ground,left,right);
      }
    }
    function drawWalker(c,a,t,l,ground,left,right){
        const life=KoreaStreetLife;
        if(a.rider){
          const {art,cell}=HongdaeDistrict.courier;
          c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
          KoreaCourier.rider(c,art,cell,a.rider,false,scale);c.restore();
          return;
        }
        const {key,dir,distance,i,pos:x,foot:y,size:h}=a;
        if(x<left-132||x>right+132||x< -145||x>width+145)return;
        if(i>1&&!present('walker'+i,l.late<(i===2?.38:.5)))return;
        c.save();
        if(!i){
          const lead=62+4*sin(distance/54)+1.4*sin(distance/22)-7*l.wet;
          c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
          window.HongdaeAudio?.animal?.('chien',(x+lead)*scale);
          const [cx,cy]=dog(c,x+lead,y+5,distance+lead,l.night*.68);
          // The hand on the lead follows the same step as the legs drawn below.
          const m=KoreaDemarche.suit(laisse,'laisse',{t,sol:x*scale,hauteur:h*scale,sens:dir});
          const stride=m.phase,swing=m.poids*cos(stride-.18);
          const handX=x+(4-10*swing)*(1-ease(l.wet*5))+11*ease(l.wet*5);
          const handY=y-h*(.46+.012*cos(2*stride));
          const sag=15-.62*(lead-61)+2*sin(stride+.33);
          c.strokeStyle='#532b31';c.lineWidth=1.14;c.beginPath();c.moveTo(handX,handY);
          c.quadraticCurveTo((handX+cx)*.5,(handY+cy)*.5+sag,cx,cy);c.stroke();
          oval(c,cx,cy,1.15,1.15,'#dec18f');c.restore();
        }
        const foot=ground+(y-pathY)*scale;
        const light={groceries:key==='coal',rain:l.umbrellaWet>.02?{id:i+1,amount:1}:null,alpha:.11*l.night,color:'#414069'};
        life.marcheur(c,i?'maison'+i:'laisse',key,x*scale,foot,h*scale,dir,light);
        c.restore();
    }
    // Dans le parc, en plus de ceux qui s'y promènent (parc-calme.js) : deux coureurs entre les deux files, et une lectrice sur un banc.
    // z : la distance où l'on en est, en mètres derrière les façades. Le banc d'abord, puis la promenade, plus proche de nous.
    const long=13500,debut=-3600,coureursDuParc=[[0,1,214,1100],[1,-1,196,7400]],LECTRICE=61.52;
    function promenade(c,l,eye,left,right,z=17.6){
      const P=KoreaParc,t=l.time,k=13/(13+z),[a,b]=P.portee(k,eye,left,right);
      c.save();P.dans(c,k,eye);
      if(z>19){
        const x=LECTRICE*POINT;
        if(x>a-60&&x<b+60&&present('reader',l.wet<.24&&l.night<.75))person(c,1,x,581,73,unit(l.night*.6+l.over*.3),.009*sin(t*1.7),-1);
      }else for(const [qui,dir,vite,depart] of coureursDuParc){
        const d=phase(t*vite+depart,long),x=dir>0?debut+d:debut+long-d,h=qui?100:106;
        if(x<a-90||x>b+90||!present('parc'+qui,l.wet<.18&&l.night<.78))continue;
        shade(c,x,580,14);
        // Si loin, les lampes de la rue ne l'éclairent pas.
        HongdaeWeather.litPose(c,x,580,150,112,q=>jog(q,x,580,h,dir,qui?1:2,d/(h*1.19)),-1e6,false,.5);
      }
      c.restore();
    }
    // Une grand-mère balaie les pétales devant le hanok pendant que sa petite-fille souffle des bulles.
    function famille(c,t,l,see){
      const sec=l.wet<.16,x=6096,y=591,tone=unit(l.night*.5+l.over*.14);
      if(!see(x+20,190))return;
      if(present('balayeuse',sec&&l.night<.6)){
        const u=phase(t,2.3)/2.3,pousse=u<.55,elan=pousse?ease(u/.5):1-ease((u-.55)/.42);
        shade(c,x,y,22);shade(c,x-62,y,17);
        for(let i=0;i<22;i++){
          const a=i*2.39,r=2+(i*7%13),px=x-73-4*elan+r*1.35*cos(a),py=y-.6-Math.abs(sin(a))*r*.34;
          oval(c,px,py,2.7,1.35,i%3?'#f3adc6':'#ffdbe7');
        }
        HongdaeWeather.litPose(c,x,y,190,130,q=>voisin(q,pousse?0:1,x+1.4*(elan-.5),y,1,tone,.012*sin(t*2.7)),x*scale);
        for(let i=0;i<4;i++){
          const a=phase(t/2.3+i*.05),h=sin(PI*unit(a*1.7));
          if(a<.58)oval(c,x-82-a*26-i*4,y-3-h*(6+3*i),2.3,1.2,'#ffcfdf');
        }
      }
      if(present('bulles',sec&&l.night<.34)){
        const g=x+66,souffle=ease(phase(t,13)/.8)*(1-ease((phase(t,13)-8.4)/.8));
        shade(c,g,y+1,11);
        HongdaeWeather.litPose(c,g,y+1,90,100,q=>voisin(q,2,g,y+1,1,tone,-.018*souffle+.008*sin(t*1.9)),g*scale);
        for(let i=0;i<11;i++){
          // Chaque bulle part de l'anneau, grossit, dérive avec le vent puis éclate.
          const a=phase(t*.15+i/11),ne=t-a/.15,vit=ease(phase(ne,13)/.8)*(1-ease((phase(ne,13)-8.4)/.8));
          if(vit<.3)continue;
          const r=(1.5+(i*5%7)*.42)*min(1,.35+a*4),bx=g+22+a*(74+i*5%31)+5*sin(t*1.1+i*2),by=y-68-a*(28+i*11%43)+4*sin(t*1.7+i);
          c.save();c.globalAlpha=.86*(1-ease((a-.86)/.14));
          c.strokeStyle=['#ffffffd9','#dff3ffd9','#ffe3f2d9'][i%3];c.lineWidth=.75;c.fillStyle='#e9f7ff2e';
          c.beginPath();c.ellipse(bx,by,r,r*(1+.05*sin(t*5+i)),0,0,tau);c.fill();c.stroke();
          oval(c,bx-r*.34,by-r*.38,r*.24,r*.17,'#fffffff0');c.restore();
        }
      }
    }
    // Devant la librairie et chez Mira : un lecteur qui tourne ses pages, une cliente et son bouquet.
    function clientele(c,t,l,see){
      const sec=l.wet<.2,tone=unit(l.night*.5+l.over*.14),lit=passage.origine+254,sent=passage.origine+1368;
      if(see(lit,60)&&present('lecteur',sec&&l.late<.2&&l.night<.75)){
        shade(c,lit,591,16);
        HongdaeWeather.litPose(c,lit,591,110,130,q=>voisin(q,phase(t+3,8.5)<1.15?4:3,lit,591,1,tone,.006*sin(t*1.35)),lit*scale);
      }
      if(see(sent,60)&&present('cliente',sec&&l.night<.5)){
        shade(c,sent,592,14);
        HongdaeWeather.litPose(c,sent,592,100,130,q=>voisin(q,5,sent,592,-1,tone,.014*sin(t*1.1)),sent*scale);
      }
    }
    function neighbours(c,t,l,see){
      famille(c,t,l,see);
      if(!see(2230,100)||!present('postbox',l.late<.65 && l.wet<.6))return;
      // Une locataire de Sodam prend son courrier dans la rangée du bas.
      const beat=phase(t,16);
      const reach=ease((beat-2)/.8)-ease((beat-8)/.8);
      const open=ease((beat-3)/.6)-ease((beat-7)/.5);
      const pull=ease((beat-4)/1.2);
      const x=2245-5*reach,y=588;
      shade(c,x,y,17);
      HongdaeWeather.litPose(c,x,y,142,143,q=>{
        KoreaStreetLife.figure(q,'waiting',reach>.34?3:2,x,y,122,1,-.04*reach+.007*sin(t*2));
      },x*scale);
      if(open>0){
        c.save();c.translate(2214+8*pull,480+10*pull);
        c.rotate(-.16*pull);c.scale(1,open);
        c.fillStyle='#ffedcd';c.fillRect(-7,-4.5,14,9);
        line(c,-7,-4.5,0,1,'#987253');line(c,0,1,7,-4.5,'#987253');
        c.restore();
      }
    }
    // Les lampes où tournent les papillons de nuit, et les bords de toits et de stores d'où la pluie goutte : [X, h, z] en mètres.
    const LAMPES=[[65.28,3.1,.95],[66.28,3.1,.95],[72.12,3.1,.95],[73.12,3.1,.95],[83.38,4.2,-.36],[87.13,4.2,-.36],[98.61,1.75,-.12],[101.17,1.75,-.12]];
    const GOUTTES=[[1.9,2.62,-.95],[4.3,2.62,-.95],[6.6,2.62,-.95],[9.5,2.98,-1.1],[13.4,2.98,-1.1],[45,2.93,-1],[48.6,2.93,-1],[52.3,2.93,-1],[58,2.93,-1],[61.4,2.93,-1],[64.9,2.93,-1],[74,2.57,-.95],[77.2,2.57,-.95],[80,2.57,-.95],[90.3,3.8,-.75],[98.3,2.64,-.6],[101.6,2.64,-.6]];
    function details(c,t,l,see,eye){
      const dry=1-unit(l.wet*2);
      if(l.night*dry>.02)for(const [X,h,z] of LAMPES){
        const [x,y]=ici(X,h,z,eye);if(!see(x,64))continue;
        c.save();c.globalAlpha=l.night*dry;
        for(let i=0;i<3;i++){
          const a=t*(1.71+i*.59)+i*4.6+X*60;
          oval(c,x+19*cos(a)+5*sin(3*a),y+15*sin(1.6*a),1.1,.65,'#fff0acbb');
        }
        c.restore();
      }
      for(let i=0;i<30;i++){
        const a=phase(t*.076+i*.781),x=phase(i*216+a*202,width),y=623-i%4*6;
        if(!see(x,10))continue;
        c.save();c.globalAlpha=sin(a*PI)*dry*(.89-l.night*.57);
        c.translate(x,y-5*Math.abs(sin(x*.07)));c.rotate(x*.097);
        oval(c,0,0,3.8,1.9,i%2?'#f0a3bf':'#ffd9e6');line(c,-3,0,1,.1,'#d9809f',.5);c.restore();
      }
      if(l.wet>.006)for(const [X,h,z] of GOUTTES){
        const [x,y]=ici(X,h,z,eye),sol=ici(X,0,z,eye)[1];if(!see(x,28))continue;
        for(let j=0;j<3;j++){
          const a=phase(t*(1.25+.09*(X*7%5))+j*.31+X*.37),u=min(1,a/.77);
          const px=x+j*3-5*u,py=y+(sol-y)*u*u;
          c.save();c.globalAlpha=l.wet*.67;
          if(a<.77)line(c,px,py,px-.2,py+2+8*u,'#e1f3ffd9',.86);
          else{const k=(a-.77)/.23;
            c.globalAlpha*=1-k;HongdaeWeather.splash(c,px,sol,k,13,l.wet);
            c.strokeStyle='#c9d9ed';c.lineWidth=.77;c.beginPath();c.ellipse(px,sol,k*11,k*2,0,0,tau);c.stroke()}
          c.restore();
        }
      }
      // Le carillon pend au coin du petit toit, devant le portail du hanok.
      const [x,y]=ici(101.62,2.62,-.55,eye);
      if(see(x,30)){
        const a=wind(x,t,l)*.48;
        c.save();c.translate(x,y);c.scale(.8,.8);c.rotate(a*.55);
        line(c,0,0,0,9,'#432d21');oval(c,0,11,4.8,4.3,'#90563c');oval(c,0,13,5,1.6,'#edc77f');line(c,0,14,0,22,'#734637');
        c.translate(0,22);c.rotate(a);c.fillStyle='#b5876a';c.fillRect(-2,0,4,12);c.restore();
      }
    }
    function behind(c,ground,l,cam,view,quiet,playerX){
      const left=cam/scale,right=left+view/scale,eye=(left+right)/2,see=(x,r)=>x+r>left&&x-r<right;
      const t=quiet?0:l.time;
      const hx=(playerX??-5000)/scale;
      nearWalkers.length=0;
      road.advance(l,quiet,hx);road.state.flock=null;
      road.state.playerOffset=quiet?0:(KoreaCourier.playerLane(hx,pathY,road.state.rider?.courier??null)-pathY)*scale;
      c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
      if(!quiet){garden(c,t,l,see);pets(c,t,l,see,eye);details(c,t,l,see,eye)}
      neighbours(c,t,l,see);clientele(c,t,l,see);c.restore();
      if(quiet)return;
      c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
      road.doorstep(c,left,right);
      c.restore();pedestrians(c,t,l,ground,left,right,(playerX??-5000)/scale);
    }
    function front(c,ground,l,cam,view,span,quiet,walkLine=.77){
      if(quiet)return;
      const left=cam/scale,right=left+view/scale;
      c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);
      road.draw(c,l,left,right);
      if(view<width*scale*.9)canopy(c,l,left,right,span/scale,walkLine);
      c.restore();
    }
    function ahead(c,l,ground,cam,view){
      for(const a of nearWalkers)drawWalker(c,a,l.time,l,ground,cam/scale,(cam+view)/scale);
      KoreaTrottinette.peintGaree(c,'residential',cam,view,true);
      if(!road.state.cars.length&&!road.state.rider)return;
      c.save();c.translate(0,ground-pathY*scale);c.scale(scale,scale);road.draw(c,l,cam/scale,(cam+view)/scale,true);c.restore();
    }
    return {road:road.state,habite,promenade,behind,ahead,front,resources};
  }
  window.ResidentialLife={create};
})();
