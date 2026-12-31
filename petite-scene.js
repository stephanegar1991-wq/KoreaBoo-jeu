// La petite scène de la grande rue et la vie du soir autour du Moon After Dark : qui est là, où et quand.
// Ce fichier décide, sans rien dessiner. district.js, neighborhood.js, street-life.js et soundscape.js suivent.
(() => {
  'use strict';
  // La scène, le coin de trottoir du guitariste, la place des trois amis au café et leur place devant le club.
  const SCENE=11970,COIN=6750,CAFE=1410,MOON=9894;
  const TEMPO=112,TAU=2*Math.PI;
  const borne=u=>Math.max(0,Math.min(1,u));

  // Ce qui se joue à cette heure-ci. Un jour sur deux, la danseuse et le guitariste échangent leurs heures.
  // calme : personne ne joue, le matin et au plus profond de la nuit. pluie : le matériel électrique reste couvert.
  // Le grand soir, le festival est au Playground : ici, le spectacle continue pour ceux qui passent.
  // sunPath descend toute la nuit : sous .25, il est environ deux heures du matin.
  const nuit=({night=0,sunPath=1})=>night>.5&&sunPath>=.25;
  function programme(l={}){
    const {jour=1,night=0,late=0,day=0,morning=0,gold=0,wet=0}=l;
    if(wet>.2)return 'pluie';
    if(night>.5?!nuit(l):morning>.5||morning>.02&&day<.5)return 'calme';
    // Après-midi, fin de journée, soirée, tard le soir.
    const moment=night>.5?late>.6?3:2:gold>.4||day<.5?1:0;
    return (moment+jour)%2?'danse':'guitare';
  }
  // Le guitariste n'est jamais à deux endroits. Quand la scène est prise, il joue sur son coin de trottoir, sauf tard le soir ou sous la pluie.
  function musicien(nom,{night=0,late=0}={}){
    if(nom==='guitare')return 'scene';
    return nom==='danse'&&!(night>.5&&late>.6)?'rue':null;
  }
  // Les trois amis passent la journée devant le café et finissent la soirée devant le Moon After Dark.
  // Aucun auvent ne les abrite et ils parlent avec les mains, sans parapluie : quand il pleut, ils sont rentrés.
  const amis=({night=0,wet=0}={})=>wet>=.2?'partis':night>.5?'moon':'cafe';

  // --- Le public ----------------------------------------------------------------
  // dx : à gauche ou à droite de la scène. attente : un dessin de la planche « waiting ». cle et tenue : un passant, dans d'autres couleurs.
  // Le soir, la file du club porte les tenues de la planche « waiting » : le public en a d'autres, pour que personne ne se voie en double.
  const jour=[{attente:0,dx:-343},{attente:2,dx:332},{attente:3,dx:-239},{attente:1,dx:236}];
  const soir=[
    {cle:'denim',tenue:{dye:3,hair:2,skin:0},dx:-343},{cle:'sage',tenue:{dye:1,hair:4,skin:0},dx:300},{cle:'coal',tenue:{dye:2,hair:0,skin:1},dx:-236},
    {cle:'rose',tenue:{dye:5,hair:1,skin:0},dx:212},{cle:'tan',tenue:{dye:4,hair:3,skin:0},dx:-146},{cle:'lilac',tenue:{dye:2,hair:0,skin:2},dx:386}
  ];
  // Combien de personnes s'arrêtent : le milieu de la soirée est le moment le plus animé. Personne ne regarde une scène vide.
  // Le grand soir, presque tout le monde est monté au parc.
  function public_(nom,{night=0,day=0,morning=0}={},fete=false){
    if(nom!=='danse'&&nom!=='guitare')return [];
    if(day+morning>=.35)return jour.slice(0,nom==='danse'&&!fete?3:2);
    return soir.slice(0,fete?2:night>.5?nom==='danse'?6:5:4);
  }

  // --- Ce qui se passe en ce moment ------------------------------------------------
  // Rien ne change sous les yeux du joueur : on attend que l'endroit sorte de l'écran, ou que Hana revienne dans la rue.
  let etat=null,vu=-9;
  function suit(t,lumiere,{jour:j=1,fete=false,camera=0,vue=0}={}){
    const voit=(x,r)=>x+r>camera&&x-r<camera+vue,neuf=!etat||t<vu||t-vu>1;vu=t;
    if(neuf||fete!==etat.fete||!voit(SCENE,640)&&!voit(COIN,240)){
      const nom=programme({...lumiere,jour:j});
      etat={...etat,nom,fete,musicien:musicien(nom,lumiere),public:public_(nom,lumiere,fete)};
    }
    if(neuf||!voit(CAFE,330)&&!voit(MOON,330))etat.amis=amis(lumiere);
    return etat;
  }
  const maintenant=()=>etat||{nom:'calme',fete:false,musicien:null,public:[],amis:'cafe'};
  // Où sont les trois amis. Rien quand ils sont rentrés.
  const placeAmis=()=>({moon:MOON,cafe:CAFE})[maintenant().amis]??null;
  // Où l'on entend la guitare. Rien quand il se repose.
  const guitare=()=>{const e=maintenant();return !e.musicien?null:e.musicien==='scene'?SCENE:COIN;};
  // Une phrase de seize secondes : il joue, laisse sonner la dernière note, puis salue.
  const MESURE=16,FIN=14,poses=[0,1,0,2,3,2,0,1,3,2,3,4];
  function jeu(t){
    const m=(t%MESURE+MESURE)%MESURE;
    return {image:m>FIN?5:m>11.8?4:poses[Math.floor(m*3.4)%12],penche:.019*Math.sin(t*5.34),leve:1.4*Math.sin(t*10.68),joue:m<FIN,fin:m>=FIN,tour:Math.floor(t/MESURE)};
  }
  // Le public suit la danseuse, ou se balance doucement avec la guitare.
  const cadence=(nom,t)=>nom==='danse'?Math.PI*t*TEMPO/60:t*2.67;

  // --- Les promeneurs du soir -----------------------------------------------------
  // Ils traversent toute la rue, mais leurs arrêts sont tous entre le club et le métro : c'est là que le quartier reste animé.
  // Le grand soir, ils vont tous vers la droite, au parc : les suivre mène Hana au festival.
  // arrets : [endroit, durée en secondes], dans l'ordre où ils les rencontrent.
  const promeneurs=[
    {cle:'rose',tenue:{dye:1,hair:2,skin:0},v:109,sens:1,arrets:[[11524,24],[13470,11]]},
    {cle:'coal',tenue:{dye:4,hair:0,skin:0},v:118,sens:-1,arrets:[[12372,21],[9590,8]]},
    {cle:'lilac',tenue:{dye:3,hair:1,skin:1},v:112,sens:1,arrets:[[11446,17],[13800,9]]},
    {cle:'olive',tenue:{dye:4,hair:0,skin:0},v:121,sens:-1,arrets:[[13540,10],[12400,19]]}
  ];
  const RAMPE=.74,BORD=200;
  // La distance parcourue après t secondes, arrêts compris. escale vient de demarche.js.
  function trajet(t,v,arrets,escale){
    let retard=0;
    for(const [d,pause] of arrets){
      const u=t-retard;
      if(u<d/v+pause+1.5*RAMPE)return escale(u,v,d,pause,RAMPE);
      retard+=pause+RAMPE;
    }
    return v*(t-retard);
  }
  function promenade(i,t,monde,escale,fete=false){
    const {cle,tenue,v}=promeneurs[i],sens=fete?1:promeneurs[i].sens,arrets=[...promeneurs[i].arrets].sort((a,b)=>sens*(a[0]-b[0])),long=monde+2*BORD;
    const places=arrets.map(([x,p])=>[sens===1?x+BORD:monde+BORD-x,p]),tour=long/v+arrets.reduce((s,a)=>s+a[1]+RAMPE,0);
    const u=((t+i*tour/promeneurs.length)%tour+tour)%tour,distance=trajet(u,v,places,escale);
    const poids=borne((trajet(u+.04,v,places,escale)-trajet(u-.04,v,places,escale))/(.08*v));
    return {key:cle,tenue,dir:sens,speed:v,distance,weight:poids,x:sens===1?distance-BORD:monde+BORD-distance};
  }
  const sort=(l={})=>nuit(l)&&(l.wet||0)<.45;

  window.KoreaPetiteScene={SCENE,COIN,CAFE,MOON,TEMPO,TAU,programme,musicien,amis,public:public_,suit,maintenant,placeAmis,guitare,jeu,cadence,promeneurs,promenade,sort,soir,jour};
})();
