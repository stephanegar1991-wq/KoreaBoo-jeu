// Le plan du quartier, dans le téléphone de Hana. Il est calculé à partir des vraies rues du jeu : même place, même longueur, même ordre.
// s : la distance le long de la grande rue, en mètres, depuis son bout gauche. t : la distance en travers, positive vers nous.
// La gauche du jeu reste toujours à gauche sur le plan, et ce qui est derrière une rue est au-dessus d'elle.
// KoreaPlan.ou(rue, x) donne l'endroit d'une position du jeu. KoreaPlan.creer(...) affiche la carte et la fait bouger sous le doigt.
(() => {
  'use strict';
  const {min,max,abs,hypot,cos,sin,round,PI}=Math;
  const ANGLE=-31,A=ANGLE*PI/180,CA=cos(A),SA=sin(A);
  // --- Les rues, en mètres ------------------------------------------------------------------------
  // ligne : où marche Hana. de : le bout gauche de la rue sur le plan. t : la ligne des façades.
  const grande=window.KoreaGrandeRue,calme=window.KoreaRueCalme,club=window.KoreaIndustrielle,parc=window.KoreaPlayground,rues=window.HongdaeStreets.scenes,jardin=rues.residential.places.find(p=>p.id==='garden').x;
  const MC=window.KoreaParcCalme.M||calme.POINT*1.57,LARGEUR=14256,passage=(window.HongdaeDistrict?.crossing??10660)/grande.M;
  const LONG=LARGEUR/grande.M,CLUB=club.LONG,COIN=LONG+7,CALME=passage-3.1,FACE=63,LARGEUR_PARC=parc.LARGE/parc.METRE;
  const SECTEURS={
    street:{s:x=>x/grande.M,t:3,long:LONG},
    industrielle:{s:x=>-13-CLUB+x/club.METRE,t:4.2,long:CLUB},
    playground:{s:x=>COIN+x/parc.METRE,t:4,long:LARGEUR_PARC},
    place:{s:x=>COIN+x/parc.METRE,t:-23,long:LARGEUR_PARC},
    residential:{s:x=>CALME+x/MC,t:FACE+2.6,long:rues.residential.width/MC}
  };
  const FIN=CALME+SECTEURS.residential.long,AVENUE=passage-9;
  const tourne=([s,t])=>[s*CA-t*SA,s*SA+t*CA],droit=([x,y])=>[x*CA+y*SA,-x*SA+y*CA];
  const ou=(rue,x)=>{const r=SECTEURS[rue]||SECTEURS.street;return [r.s(x),r.t];};

  // --- Les bâtiments où l'on entre -----------------------------------------------------------------
  // [dessin du repère, couleur]. Les dessins tiennent dans un carré de 24.
  const GENRES={
    tasse:'M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3',cintre:'M12 9V7.5a2 2 0 1 0-2-2M12 9 4 15.2c-1.2.9-.5 2.8 1 2.8h14c1.5 0 2.2-1.9 1-2.8z',
    levres:'M9 12h6v8H9zM10 12V6.5l4-2.5v8',couverts:'M7 3v6a2.2 2.2 0 0 0 4.4 0V3M9.2 11.2V21M16.5 3C14.7 5 14 8 14 11.5h2.5zM16.5 11.5V21',panier:'M4 9.5h16L18.4 19H5.6zM8 9.5 11 4M16 9.5 13 4',
    micro:'M9 4.5a3 3 0 0 1 6 0V11a3 3 0 0 1-6 0zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6',etoile:'m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',photo:'M4 8h4l1.5-2.5h5L16 8h4v11H4zM12 10.3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    manette:'M7.5 8h9a4.5 4.5 0 0 1 4.5 4.5l-.4 3.3a2.4 2.4 0 0 1-4.3 1L14.5 15h-5l-1.8 1.8a2.4 2.4 0 0 1-4.3-1L3 12.5A4.5 4.5 0 0 1 7.5 8zM8.5 10.3v3M7 11.8h3M15.5 12.7h.1M17.5 10.7h.1',note:'M9 18V5.5l10-2V16M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
    verre:'M5 4.5h14l-7 8zM12 12.5V20M8 20h8',livre:'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13',fleur:'M12 9.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM12 9.8c-3-3-1.5-6 0-6s3 3 0 6zM14.1 12.6c4-1.6 6.3.8 5.8 2.2s-3.8 1.5-5.8-2.2zM9.9 12.6c-4-1.6-6.3.8-5.8 2.2s3.8 1.5 5.8-2.2z',
    patte:'M12 12.5c-2.5 0-4.5 2.3-4.5 4.3 0 1.5 1.1 2.2 2.3 2.2.9 0 1.3-.4 2.2-.4s1.3.4 2.2.4c1.2 0 2.3-.7 2.3-2.2 0-2-2-4.3-4.5-4.3zM6 9.5v1.8M10 6v2M14 6v2M18 9.5v1.8',maison:'M4 11.5 12 4l8 7.5M6.2 10v9.5h11.6V10M10 19.5v-5h4v5',haltere:'M3 12h18M6 8v8M18 8v8M8.7 6v12M15.3 6v12',
    lit:'M3 19V6.5M3 15.5h18V19M21 15.5V13a3 3 0 0 0-3-3h-7.5v5.5M6.7 11.8h.1',fauteuil:'M6.5 11V7.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2V11M4 12.5a1.8 1.8 0 0 1 3.5 0V15h9v-2.5a1.8 1.8 0 0 1 3.5 0V18H4zM6 18v2M18 18v2',disque:'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    plume:'M5 19.5 6.2 15 16 5.2l3 3L9.2 18zM13.8 7.4l3 3',cle:'M8.5 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12.5 12H21v3.5M17.5 12v2.8',globe:'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c-5 5-5 12 0 17 5-5 5-12 0-17z',eventail:'M12 19 3.5 11a12 12 0 0 1 17 0zM12 19 8.3 8.2M12 19l3.7-10.8M12 19V7.5',
    scene:'M4 18.5h16M6 18.5v-4h12v4M6 5.5h12M8 5.5v3M12 5.5v3M16 5.5v3',bus:'M6 4.5h12a1.5 1.5 0 0 1 1.5 1.5v11h-15V6A1.5 1.5 0 0 1 6 4.5zM4.5 11.5h15M7.5 17v2.5M16.5 17v2.5M7.8 14.3h.1M16.2 14.3h.1',trottinette:'M6.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8.5 17h7L13.8 5H10.5',croix:'M7 7l10 10M17 7 7 17'
  };
  const LIEUX={
    cafe:['tasse','#c56a86'],fashion:['cintre','#a4649c'],music:['levres','#c7597f'],restaurant:['couverts','#c8643f'],market:['panier','#3f8d78'],karaoke:['micro','#8757c0'],arcade:['etoile','#4c74c9'],photo:['photo','#b8607c'],
    respawn:['manette','#5c62c4'],kverse:['note','#a957b4'],club:['verre','#6a4fb5'],stationery:['livre','#4f7d9c'],flowers:['fleur','#c0618d'],furniture:['fauteuil','#8f6a4f'],apartments:['maison','#7d7385'],realty:['cle','#6c8450'],
    'local-market':['panier','#3f8d78'],gym:['haltere','#4c7fae'],gosiwon:['lit','#9b6a52'],pets:['patte','#a97a3e'],'local-restaurant':['couverts','#c8643f'],villa:['maison','#8a7a5c'],house:['maison','#8a5f48'],
    ink:['plume','#5b6cae'],akma:['verre','#a3475a'],back:['cintre','#8f6a9c'],ghost:['disque','#5f7f9f'],bam:['micro','#b05a58'],godong:['globe','#8d7348'],hostel:['lit','#5c8a8f'],uri:['eventail','#b3704c'],seven:['panier','#3f8d78'],pig:['couverts','#c8643f'],'iii-house':['disque','#7a55b8'],
    scene:['scene','#d0679b'],jardin:['patte','#5f9160']
  };
  // rect : la maison sur le plan [s, t, largeur, profondeur]. La rue d'un lieu et son nom viennent de game.js.
  const BOITES={};
  for(const b of grande.BATIMENTS)BOITES[b.id]=[b.X,-grande.P,b.l,grande.P,'street'];
  for(const b of calme.BATIMENTS)BOITES[b.id]=[CALME+b.X,FACE-9,b.l,9,'residential'];
  for(const b of club.BATIMENTS)BOITES[b.id]=[-13-CLUB+b.X+CLUB/2,-10.5,b.l,10.5,'industrielle'];
  const milieu=(parc.MILIEU||parc.LARGE/2)/parc.METRE;
  BOITES.scene=[COIN+milieu+(parc.scene?.x??-6),-41,parc.scene?.l??13,6.5,'place'];
  // Le jardin du chat, entre deux maisons.
  BOITES.jardin=[CALME+jardin/MC-2.5,FACE-8,5,8,'residential'];
  // Le repère d'un lieu : devant sa porte, au bord de la rue. La scène a le sien en son milieu.
  const lieu=id=>{const b=BOITES[id];return b?[b[0]+b[2]/2,id==='scene'?b[1]+b[3]/2:b[1]+b[3]-2]:null;};

  // --- Le dessin ---------------------------------------------------------------------------------------
  const r1=n=>round(n*10)/10,boite=([s,t,l,p])=>'M'+r1(s)+' '+r1(t)+'h'+r1(l)+'v'+r1(p)+'h'+r1(-l)+'z';
  // Les pâtés de maisons autour des rues du jeu : toujours les mêmes, pour que le plan ne change jamais.
  function ilots(s0,s1,t0,t1,graine){
    let g=graine,a=s0;const h=()=>(g=(g*16807)%2147483647)/2147483647,sortie=[];
    while(a<s1-4){
      const l=min(s1-a,6+h()*9);let b=t0;
      while(b<t1-3){const p=min(t1-b,6+h()*9);if(h()>.07)sortie.push([a+.5,b+.5,l-1,p-1]);b+=p;}
      a+=l+(h()>.84?2.6:0);
    }
    return sortie;
  }
  const PARC=[AVENUE+12,35,FIN-AVENUE-8,15];
  const AUTOUR=[...ilots(-10,LONG+2,-52,-20,71),...ilots(-16-CLUB,-16,-52,-17,313),...ilots(-16-CLUB,AVENUE-7,17,48,907),...ilots(-16-CLUB,AVENUE-7,56,92,1543),...ilots(AVENUE+12,FIN+4,17,31,41),...ilots(AVENUE+6,FIN+4,FACE+15,FACE+38,2207),...ilots(COIN+LARGEUR_PARC+6,FIN+4,-52,2,17),...ilots(COIN,COIN+LARGEUR_PARC,-60,-47,99)];
  const bandes=(points,l)=>'<path d="M'+points.map(p=>p.map(r1).join(' ')).join('L')+'" stroke-width="'+l+'"/>';
  const SUITE=420,CHAUSSEES=[[[-7,8.3],[FIN+SUITE,8.3]],[[-7,-SUITE],[-7,SUITE]],[[AVENUE,8.3],[AVENUE,SUITE]],[[AVENUE,FACE+8.2],[FIN+SUITE,FACE+8.2]],[[-SUITE-CLUB,52],[AVENUE,52]],[[COIN+LARGEUR_PARC+2.5,8.3],[COIN+LARGEUR_PARC+2.5,-SUITE]]];
  const arret=rue=>{const b=window.HongdaeBus?.stops[rue];return b&&[SECTEURS[rue].s(b.x),rue==='street'?8.3:FACE+8.2];};
  function trajet(){const a=arret('street'),b=arret('residential');return a&&b?[a,[AVENUE-3,8.3],[AVENUE,11.3],[AVENUE,FACE+5.2],[AVENUE+3,FACE+8.2],b]:[];}
  let garde=null;
  function dessin(){
    if(garde)return garde;
    let g=5;const h=()=>(g=(g*48271)%2147483647)/2147483647,arbres=(n,s0,s1,t0,t1,couleurs)=>Array.from({length:n},(_,i)=>'<circle cx="'+r1(s0+(s1-s0)*((i+.2+h()*.6)/n))+'" cy="'+r1(t0+(t1-t0)*h())+'" r="'+r1(1.1+h()*.9)+'" fill="'+couleurs[Math.floor(h()*couleurs.length)]+'"/>').join('');
    const [ps,pt,pl,pp]=PARC,ROSE=['#f2b3cb','#f7c7d8','#eda3c0'],VERT=['#8fbf83','#a5cf90','#7fb07c'],murs=AUTOUR.map(boite).join(''),nos=Object.entries(BOITES).filter(([id])=>id!=='scene'&&id!=='jardin');
    const fond=nos.map(([,b])=>boite(b)).join(''),bas=COIN,lg=LARGEUR_PARC;
    return garde=
      // La ville continue tout autour, en plus pâle : on ne voit jamais le bord du plan.
      '<defs><pattern id="pl-ville" width="46" height="38" patternUnits="userSpaceOnUse"><path d="M2 2h9v11h-9zM12.5 2h7v11h-7zM21 2h10v7h-10zM21 10.5h10v5h-10zM2 14.5h13v8h-13zM16.5 17h14.5v9h-14.5zM2 24h7v10h-7zM10.5 27.5h11v6.5h-11zM23 27.5h8v6.5h-8zM36 2h8v9h-8zM36 12.5h8v12h-8zM36 26h8v8h-8z" fill="#e4dce7"/></pattern></defs>'+
      '<g transform="rotate('+ANGLE+')"><path d="M-620-460H900V560H-620z" fill="url(#pl-ville)"/>'+
      // Les quatre quartiers, chacun sa couleur de sol.
      '<path d="'+boite([-20-CLUB,-60,CLUB+10,69])+'" fill="#d3d0df"/><path d="'+boite([-4,-60,LONG+8,64])+'" fill="#f1dfe7"/><path d="'+boite([AVENUE+4,32,FIN-AVENUE+6,40])+'" fill="#e9ecd9"/>'+
      '<path d="'+boite([bas-3,-48,lg+4,52])+'" fill="#cfe3b8"/><path d="'+boite([ps,pt,pl,pp])+'" fill="#bfdca6"/>'+
      // Les rues : le bord clair, puis la chaussée. La Rue industrielle est piétonne.
      '<g fill="none" stroke="#cdbfd0" stroke-linejoin="round">'+CHAUSSEES.map(p=>bandes(p,8.2)).join('')+'</g><g fill="none" stroke="#fffdfb" stroke-linejoin="round">'+CHAUSSEES.map(p=>bandes(p,7)).join('')+'</g>'+
      '<path d="'+boite([-13-CLUB,0,CLUB+3,8.3])+'" fill="#f6f1f4"/><path d="'+boite([0,0,LONG+4,4.6])+boite([CALME,FACE,FIN-CALME,4.5])+boite([AVENUE+3.8,8,3.6,FACE-4])+'" fill="#f9efe9"/>'+
      // Le passage piéton.
      '<path d="M'+[0,1,2,3,4].map(i=>r1(passage-2.4+i*1.2)+' 5v6.6').join('M')+'" stroke="#c9a9c4" stroke-width=".55"/>'+
      // Le parc de l'ancienne voie ferrée : l'allée, le ruisseau et les rails.
      '<path d="M'+ps+' '+(pt+11.3)+'H'+r1(ps+pl)+'" stroke="#f3ead2" stroke-width="2.6"/><path d="M'+ps+' '+(pt+5)+'q12-2.5 24 0t24 0 24 0 24 0" fill="none" stroke="#9cc9e0" stroke-width="1.8"/><path d="M'+ps+' '+(pt+8)+'H'+r1(ps+pl)+'" stroke="#b4a28c" stroke-width="1.5" stroke-dasharray=".4 .8"/><path d="M'+ps+' '+(pt+7.5)+'h'+r1(pl)+'M'+ps+' '+(pt+8.5)+'h'+r1(pl)+'" stroke="#8d7f78" stroke-width=".2"/>'+
      // Le Playground : le grand escalier et la place.
      '<path d="'+boite([bas+3,-44,lg-7,31])+'" fill="#efe2cf"/><path d="M'+Array.from({length:8},(_,i)=>r1(bas+milieu-9)+' '+r1(-12.5+i*1.3)+'h18').join('M')+'" stroke="#c9b49a" stroke-width=".7"/>'+
      '</g>'+
      // Les maisons, posées sur leur ombre : le plan a un peu de relief.
      '<g transform="translate(.9 1.5)"><g transform="rotate('+ANGLE+')"><path d="'+murs+fond+'" fill="#a893b0" opacity=".42"/></g></g>'+
      '<g transform="rotate('+ANGLE+')"><path d="'+murs+'" fill="#e6dbe6" stroke="#d2c2d4" stroke-width=".25"/>'+
      nos.map(([id,b])=>'<path d="'+boite(b)+'" fill="'+LIEUX[id][1]+'" fill-opacity=".38" stroke="'+LIEUX[id][1]+'" stroke-width=".5"/><path d="'+boite([b[0]+.8,b[1]+b[3]-1.3,b[2]-1.6,.9])+'" fill="'+LIEUX[id][1]+'"/>').join('')+
      '<path d="'+boite(BOITES.jardin)+'" fill="#a9cf95" stroke="#7fa873" stroke-width=".4"/><path d="'+boite(BOITES.scene)+'" fill="#d0679b" fill-opacity=".55" stroke="#b4497f" stroke-width=".6"/>'+
      arbres(38,ps+1,ps+pl-1,pt+1,pt+3.6,[...VERT,...VERT,ROSE[0]])+arbres(26,ps+1,ps+pl-1,pt+13,pt+14.4,[...VERT,ROSE[1]])+arbres(12,4,LONG-4,4.3,4.7,ROSE)+arbres(9,bas+1,bas+lg-2,-45.5,-43.5,[...ROSE,VERT[0]])+arbres(5,bas,bas+2.5,-40,-14,ROSE)+arbres(5,bas+lg-3,bas+lg-.5,-40,-14,VERT)+arbres(9,CALME+2,FIN-3,FACE+4.4,FACE+4.7,[...VERT,ROSE[2]])+
      '<path class="pl-bus" d="M'+trajet().map(p=>p.map(r1).join(' ')).join('L')+'" fill="none" stroke="#3d79c9" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'+
      // Le nom des rues, couché le long de chacune, loin des arrêts de bus.
      '<g class="pl-rues" text-anchor="middle"><text x="'+r1(LONG*.2)+'" y="9.4">Grande rue de Hongdae</text><text x="'+r1(LONG*.86)+'" y="9.4">홍대 거리</text><text x="'+r1(-13-CLUB*.5)+'" y="5.4">Rue industrielle · 공업 거리</text><text x="'+r1((CALME+FIN)/2-22)+'" y="'+r1(FACE+9.3)+'">Rue résidentielle · 주택가</text><text class="pl-vert" x="'+r1(ps+pl*.5)+'" y="'+r1(pt+12.2)+'">Parc de l’ancienne voie ferrée</text></g></g>';
  }
  // Les noms des quartiers, pour la vue d'ensemble : [nom, coréen, s, t].
  const QUARTIERS=[['Hongdae','홍대',LONG*.5,-46],['Rue industrielle','공업 거리',-13-CLUB*.47,-34],['Playground','놀이터',COIN+milieu,-52],['Rue résidentielle','주택가',(CALME+FIN)/2-80,FACE+50]];
  const BORDS=[[-20-CLUB,-60],[FIN+8,-60],[-20-CLUB,100],[FIN+8,100]].map(tourne),CADRE=[min(...BORDS.map(p=>p[0])),min(...BORDS.map(p=>p[1])),max(...BORDS.map(p=>p[0])),max(...BORDS.map(p=>p[1]))];
  const picto=(nom,plus='')=>'<svg viewBox="0 0 24 24" aria-hidden="true"'+plus+'><path d="'+GENRES[nom]+'"/></svg>';

  // --- La carte sous le doigt ------------------------------------------------------------------------------------
  // epingles : [{id, s, t, html, nom, classe, des, mot, rang, rayon}] ; des : le zoom à partir duquel on la voit. choisit(id) : le joueur en touche une, ou rien.
  // mot : le nom écrit à côté. rang : 0 toujours écrit, 1 une mission, 2 le reste. Deux noms ne se touchent jamais, et aucun ne passe sur un repère.
  // k : combien de points de l'écran pour un mètre.
  const MINI=.6,MAXI=9,ECRIT=[0,1.7,2.7];
  function creer(boiteCarte,{epingles,choisit,calme:doux=()=>false,depart}){
    boiteCarte.innerHTML='<svg class="pl-sol" aria-hidden="true"><g>'+dessin()+'</g></svg><div class="pl-calque"></div>';
    const toile=boiteCarte.querySelector('.pl-sol>g'),calque=boiteCarte.querySelector('.pl-calque'),vue={x:0,y:0,k:3,...depart};
    let noeuds=[],w=0,h=0,attendu=0,glisse=0,fin=false,ecrits=0;
    const MX=(CADRE[0]+CADRE[2])/2,MY=(CADRE[1]+CADRE[3])/2,DX=(CADRE[2]-CADRE[0])/2,DY=(CADRE[3]-CADRE[1])/2;
    const borne=(v,a,b)=>min(b,max(a,v)),mini=()=>max(MINI,min(w/(CADRE[2]-CADRE[0]),h/(CADRE[3]-CADRE[1]))*.89);
    function peint(){
      attendu=0;if(fin||!w)return;
      vue.k=borne(vue.k,mini(),MAXI);
      // De loin, tout le quartier se centre tout seul. De près, on peut mettre n'importe quel coin au milieu.
      const loin=borne((2.2-vue.k)/(2.2-mini()),0,1),rx=max(0,DX-20-loin*(w/2/vue.k-20)),ry=max(0,DY-25-loin*(h/2/vue.k-25));vue.x=borne(vue.x,MX-rx,MX+rx);vue.y=borne(vue.y,MY-ry,MY+ry);
      toile.setAttribute('transform','translate('+(w/2-vue.x*vue.k).toFixed(2)+' '+(h/2-vue.y*vue.k).toFixed(2)+') scale('+vue.k.toFixed(4)+')');
      boiteCarte.dataset.zoom=vue.k<1.7?'loin':vue.k<3.9?'moyen':'pres';
      if(abs(vue.k/ecrits-1)>.02)ecrit();
      for(const {n,e} of noeuds){
        const x=w/2+(e.x-vue.x)*vue.k,y=h/2+(e.y-vue.y)*vue.k,vu=vue.k>=(e.des||0)&&vue.k<(e.jusque||99)&&x>-60&&x<w+60&&y>-50&&y<h+60;
        n.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';if(n.hidden===vu)n.hidden=!vu;
      }
    }
    // La place de chaque nom : dessous, à droite, à gauche ou dessus, la première qui est libre. Elle ne dépend que du zoom : rien ne saute quand on déplace la carte.
    function ecrit(){
      const k=ecrits=vue.k,vus=noeuds.filter(({e})=>k>=(e.des||0)&&k<(e.jusque||99)),pris=vus.map(({e})=>{const x=e.x*k,y=e.y*k,r=e.rayon||13;return e.moi?[x-23,y-53,46,62,e]:[x-r,y-r,r*2,r*2,e];});
      const libre=(x,y,l,a,e)=>pris.every(q=>q[4]===e||x>=q[0]+q[2]||x+l<=q[0]||y>=q[1]+q[3]||y+a<=q[1]);
      for(const {n,e,l,a} of noeuds.filter(q=>q.e.mot).sort((p,q)=>p.e.rang-q.e.rang)){
        const mot=n.lastElementChild,x=e.x*k,y=e.y*k,r=(e.rayon||13)+2;let ou=null;
        if(k>=ECRIT[e.rang]&&vus.some(q=>q.e===e)){const places=[[-l/2,r],[r,-a/2],[-l-r,-a/2],[-l/2,-a-r],[-7,r-1],[4-l,-a-r+1]];ou=places.find(([dx,dy])=>libre(x+dx-2,y+dy,l+4,a,null))||(e.rang?null:places[0]);}
        mot.hidden=!ou;if(ou){mot.style.transform='translate('+ou[0].toFixed(1)+'px,'+ou[1].toFixed(1)+'px)';pris.push([x+ou[0]-2,y+ou[1],l+4,a,null]);}
      }
    }
    const demande=()=>{attendu||=requestAnimationFrame(peint);};
    function pose(){
      const garde=document.activeElement?.dataset?.epingle;
      calque.innerHTML='';noeuds=[...QUARTIERS.map(([nom,ko,s,t])=>({s,t,jusque:1.9,classe:'pl-quartier',html:'<b>'+nom+'</b><small lang="ko">'+ko+'</small>'})),...epingles()].map(e=>{
        const n=document.createElement(e.id?'button':'div');if(e.id){n.type='button';n.dataset.epingle=e.id;n.setAttribute('aria-label',e.nom);}
        n.className='pl-epingle '+(e.classe||'');n.innerHTML=e.html;if(e.couleur)n.style.setProperty('--teinte',e.couleur);calque.append(n);
        const [x,y]=tourne([e.s,e.t]);return {n,e:{...e,x,y},l:0,a:0};
      });
      for(const q of noeuds)if(q.e.mot){const mot=q.n.lastElementChild;q.l=mot.offsetWidth;q.a=mot.offsetHeight;}ecrits=0;
      if(garde)calque.querySelector('[data-epingle="'+CSS.escape(garde)+'"]')?.focus({preventScroll:true});
      demande();
    }
    function mesure(){const r=boiteCarte.getBoundingClientRect();w=boiteCarte.clientWidth||r.width;h=boiteCarte.clientHeight||r.height;demande();}
    // Aller doucement à un endroit, à un certain zoom. bas : ce que la fiche du lieu cache en bas de la carte.
    // cache : ce que la fiche couvre, en bas ou à gauche. Le lieu se place au milieu de ce qui reste visible.
    function va([s,t],k=vue.k,{bas=0,gauche=0}={},vite=false,temps=420){
      cancelAnimationFrame(glisse);const [x,y]=tourne([s,t]),de={...vue},a=performance.now(),duree=vite||doux()?0:temps;
      const but={x:x-gauche/2/k,y:y+bas/2/k,k};
      const pas=n=>{const q=duree?min(1,(n-a)/duree):1,e=1-(1-q)**3;vue.k=de.k*(but.k/de.k)**e;vue.x=de.x+(but.x-de.x)*e;vue.y=de.y+(but.y-de.y)*e;peint();if(q<1&&!fin)glisse=requestAnimationFrame(pas);};
      pas(a);if(duree)glisse=requestAnimationFrame(pas);
    }
    // Zoomer autour d'un point de l'écran : ce qui est sous le doigt y reste.
    function zoome(f,px=w/2,py=h/2){cancelAnimationFrame(glisse);const k=borne(vue.k*f,mini(),MAXI),x=vue.x+(px-w/2)/vue.k,y=vue.y+(py-h/2)/vue.k;vue.x=x-(px-w/2)/k;vue.y=y-(py-h/2)/k;vue.k=k;demande();}
    // Les boutons + et − : le même mouvement, en douceur.
    const pousse=f=>va(droit([vue.x,vue.y]),borne(vue.k*f,mini(),MAXI),{},false,230);
    const doigts=new Map();let bouge=0,elan=[0,0,0],cible=null;
    const ici=e=>{const r=boiteCarte.getBoundingClientRect(),z=r.width/(boiteCarte.clientWidth||r.width)||1;return [(e.clientX-r.left)/z,(e.clientY-r.top)/z];};
    boiteCarte.addEventListener('pointerdown',e=>{
      if(e.button>0||e.target.closest('.pl-outils'))return;cancelAnimationFrame(glisse);
      if(!doigts.size){bouge=0;cible=e.target.closest('[data-epingle]');}
      doigts.set(e.pointerId,ici(e));elan=[0,0,performance.now()];boiteCarte.setPointerCapture?.(e.pointerId);
    });
    boiteCarte.addEventListener('pointermove',e=>{
      const avant=doigts.get(e.pointerId);if(!avant)return;const p=ici(e),dx=p[0]-avant[0],dy=p[1]-avant[1];
      if(doigts.size===1){
        bouge+=hypot(dx,dy);if(bouge<6)return;
        doigts.set(e.pointerId,p);vue.x-=dx/vue.k;vue.y-=dy/vue.k;const n=performance.now(),dt=max(1,n-elan[2]);elan=[elan[0]*.6+dx/dt*.4,elan[1]*.6+dy/dt*.4,n];boiteCarte.classList.add('bouge');demande();
      }else{
        bouge+=9;const autre=[...doigts].find(([id])=>id!==e.pointerId)[1],de=hypot(avant[0]-autre[0],avant[1]-autre[1]),a=hypot(p[0]-autre[0],p[1]-autre[1]);
        doigts.set(e.pointerId,p);if(de>8)zoome(a/de,(p[0]+autre[0])/2,(p[1]+autre[1])/2);vue.x-=dx/2/vue.k;vue.y-=dy/2/vue.k;demande();
      }
    });
    const leve=e=>{
      if(!doigts.delete(e.pointerId)||doigts.size)return;boiteCarte.classList.remove('bouge');
      if(e.type==='pointercancel')return;
      if(bouge<6){touche(ici(e));return;}
      // La carte continue un peu sur sa lancée, puis s'arrête.
      if(doux()||performance.now()-elan[2]>70)return;let [vx,vy]=elan,avant=performance.now();
      const pas=n=>{const dt=min(40,n-avant);avant=n;vue.x-=vx*dt/vue.k;vue.y-=vy*dt/vue.k;const f=Math.exp(-dt/170);vx*=f;vy*=f;peint();if(hypot(vx,vy)>.02&&!fin)glisse=requestAnimationFrame(pas);};glisse=requestAnimationFrame(pas);
    };
    boiteCarte.addEventListener('pointerup',leve);boiteCarte.addEventListener('pointercancel',leve);
    // Le clic du clavier arrive sur le bouton lui-même ; celui de la souris est déjà traité quand elle se lève.
    calque.addEventListener('click',e=>{if(e.detail===0){const n=e.target.closest('[data-epingle]');if(n)choisit(n.dataset.epingle);}});
    boiteCarte.addEventListener('wheel',e=>{e.preventDefault();zoome(Math.exp(-e.deltaY*(e.deltaMode?.05:.0016)),...ici(e));},{passive:false});
    // Toucher une maison la choisit, même si son nom n'est pas encore écrit.
    function touche([px,py]){
      if(cible?.isConnected){choisit(cible.dataset.epingle);return;}
      const [s,t]=droit([vue.x+(px-w/2)/vue.k,vue.y+(py-h/2)/vue.k]),marge=vue.k<2?5:1.5;
      const trouve=Object.entries(BOITES).filter(([,b])=>s>b[0]-marge&&s<b[0]+b[2]+marge&&t>b[1]-marge&&t<b[1]+b[3]+marge).sort(([,a],[,b])=>abs(a[0]+a[2]/2-s)-abs(b[0]+b[2]/2-s))[0];
      choisit(trouve?trouve[0]:null);
    }
    const veille=window.ResizeObserver?new ResizeObserver(mesure):null;veille?.observe(boiteCarte);
    pose();mesure();
    return {vue,pose,va,zoome,pousse,mesure,arrete(){fin=true;cancelAnimationFrame(glisse);cancelAnimationFrame(attendu);veille?.disconnect();}};
  }
  window.KoreaPlan={ou,lieu,tourne,droit,creer,dessin,picto,arret,trajet,LIEUX,GENRES,BOITES,SECTEURS,QUARTIERS,CADRE,AUTOUR,PARC,FIN,LONG,COIN,CALME,FACE,AVENUE,passage};
})();
