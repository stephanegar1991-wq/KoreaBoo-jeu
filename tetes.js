// Le visage montré dans une bulle est découpé dans le dessin de la personne qui parle : même tête, mêmes vêtements.
// Aucune image en plus. Tous ces dessins regardent vers la droite, et bulle.js retourne le portrait quand il le faut.
(() => {
  'use strict';
  const borne=(v,a,b)=>Math.min(b,Math.max(a,v));
  const toile=(l,h)=>Object.assign(document.createElement('canvas'),{width:l,height:h});
  // Un carré autour de la tête, en part de la hauteur du corps : les cheveux touchent presque le haut, le bas coupe les épaules.
  const CARRE=.185;

  // La couleur du rond : celle des vêtements, adoucie pour que les cheveux sombres et les chemises blanches s'en détachent.
  function teinte(source,x,y,l,h){
    const c=toile(6,6),p=c.getContext('2d',{willReadFrequently:true});p.drawImage(source,x,y,l,h,0,0,6,6);
    const d=p.getImageData(0,0,6,6).data;let r=0,v=0,b=0,n=0;
    for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;r+=d[i]*a;v+=d[i+1]*a;b+=d[i+2]*a;n+=a;}
    if(!n)return '#a58bb5';
    return adoucit(r/n/255,v/n/255,b/n/255);
  }
  function adoucit(r,v,b){
    const haut=Math.max(r,v,b),bas=Math.min(r,v,b),e=haut-bas,l=(haut+bas)/2;
    const t=!e?290:60*(haut===r?((v-b)/e+6)%6:haut===v?(b-r)/e+2:(r-v)/e+4),s=e?e/(1-Math.abs(2*l-1)):0;
    const S=borne(s,.2,.5),L=borne(l,.5,.64),a=S*Math.min(L,1-L),f=n=>{const k=(n+t/30)%12;return Math.round(255*(L-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');};
    return '#'+f(0)+f(8)+f(4);
  }
  // boite : le corps dans l'image [x, y, largeur, hauteur]. axe : le milieu de la tête, compté depuis le bord de la boîte.
  function tete(source,[x,y,l,h],axe,part=CARRE,c=toile(0,0)){
    const cote=c.width=c.height=Math.round(h*part),gauche=axe-cote/2,marge=cote*.04,p=c.getContext('2d');
    // Rien ne déborde du dessin voisin quand plusieurs poses partagent la même image.
    p.beginPath();p.rect(-gauche,marge,l,h);p.clip();
    p.drawImage(source,x,y,l,h,-gauche,marge,l,h);return c;
  }
  const decoupe=(source,boite,axe,buste=axe)=>({visage:tete(source,boite,axe),couleur:teinte(source,boite[0]+buste-boite[3]*.045,boite[1]+boite[3]*.24,boite[3]*.09,boite[3]*.12)});

  const gardees=new Map();
  // Un commerçant parle avec la pose qu'il prend pour accueillir ou répondre.
  function commercant(qui,pose=1){
    if(!window.KoreaCommercants.gens[qui].poses[pose])pose=0;
    const cle=qui+pose;if(gardees.has(cle))return gardees.get(cle);
    const C=window.KoreaCommercants,image=C.image(qui,pose),l=image.naturalWidth,h=image.naturalHeight,[tete,pieds]=C.gens[qui].poses[pose];
    const nom=window.KoreaVoisins?.gens[qui]?.nom||qui[0].toUpperCase()+qui.slice(1);
    if(!l)return {nom};
    const r={nom,...decoupe(image,[0,0,l,h],tete*l,(tete+pieds)/2*l)};gardees.set(cle,r);return r;
  }
  // Les danseuses : leur grand dessin des conversations, coupé à mi-corps, donc une tête plus grande sur l'image.
  const BUSTE=.255;
  function danseuse(nom){
    if(gardees.has(nom))return gardees.get(nom);
    const D=window.KoreaDialogue,{fichier,axe}=D.dessin(nom),image=new Image(),c=toile(1,1);
    image.onload=()=>tete(image,[0,0,image.naturalWidth,image.naturalHeight],axe*image.naturalWidth,BUSTE,c);image.src='assets/'+fichier+'.webp';
    const r={nom,visage:c,couleur:D.couleur(nom)};gardees.set(nom,r);return r;
  }
  // Un passant ou un client n'a pas de prénom : Hana ne le connaît pas.
  function passant(habit){
    const d=window.KoreaStreetLife.dessin(habit.key,habit.image);if(!d)return {};
    const [x,y,l,h,pivot]=d.boite;return decoupe(d.source,[x,y,l,h],pivot+h*.012,pivot);
  }
  window.KoreaTetes={commercant,danseuse,passant,adoucit};
})();
