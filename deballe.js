// Les planches de dessins, sur téléphone (v108). Une planche de personnages pèse 6 Mo une fois déballée, même si son fichier est tout petit.
// Le navigateur la déballe au moment où elle apparaît, ce qui arrête le jeu un instant ; s'il manque de place, il la jette et recommence à l'image suivante.
// Ici, elles sont déballées à l'avance, à côté du jeu :
//   prepare(image) : pendant le chargement (loading.js). Les personnages et le mobilier sont gardés deux fois plus petits : une personne y mesure encore 200 points, et l'écran en montre 120.
//   avance(image) : un peu avant que Hana arrive devant une boutique (metres.js). Le dessin est gardé entier, et rendu dès qu'on ne le regarde plus.
// Le reste du jeu n'en sait rien : il dessine la même image, aux mêmes mesures. Sur un ordinateur, ce fichier ne fait rien.
(() => {
  'use strict';
  if(!window.KoreaCalques?.telephone()||!window.createImageBitmap)return;
  // LEGERES : les personnages, les véhicules, le mobilier. Les façades et les pièces gardent leur finesse (metres.js les range déjà).
  // PLACE : combien de points gardés en tout. Au-delà, ce que l'on n'a pas vu depuis OUBLI images rend sa place. BREF : la même chose pour avance, qui ne garde jamais plus de PRES points.
  const LEGERES=/assets\/(?:visages|traffic|festival|bus01|dusk|layers|trottinettes|residential\/(?:habitants|voisins|coureurs|cycliste))/,PLACE=24e6,OUBLI=600,BREF=45,PRES=10e6;
  // Chaque image porte sa copie : rien, si elle n'a pas encore été vue ; null, si elle se dessine telle quelle.
  const COPIE=Symbol('copie'),gardees=new Set();let poids=0,pres=0,tour=0,entier=false;
  function rend(image){const q=image[COPIE];if(q){q.i?.close();q.i=null;poids-=q.poids;if(q.bref)pres-=q.poids;gardees.delete(image);}delete image[COPIE];}
  // Le fichier est relu depuis la mémoire du navigateur : il se déballe alors à côté, sans arrêter le jeu. Ne rate jamais : sans copie, l'image se dessine comme avant.
  function copie(image,f,bref){
    const w=image.naturalWidth,h=image.naturalHeight,l=Math.round(w*f),t=Math.round(h*f),q=image[COPIE]={i:null,x:l/w,y:t/h,w,h,bref,vu:tour,poids:l*t},regle=f<1?{resizeWidth:l,resizeHeight:t,resizeQuality:'high'}:undefined;
    poids+=q.poids;if(bref)pres+=q.poids;gardees.add(image);image.addEventListener('load',()=>image[COPIE]===q&&rend(image),{once:true});
    const sans=()=>{if(image[COPIE]===q){rend(image);image[COPIE]=null;}};
    return q.attend=fetch(image.src,{cache:'force-cache'}).then(r=>r.ok?r.blob():image,()=>image).then(s=>image[COPIE]===q&&createImageBitmap(s,...regle?[regle]:[])).then(i=>{if(!i)return;if(image[COPIE]===q&&i.width===l)q.i=i;else{i.close();sans();}}).catch(sans);
  }
  function prepare(image){
    const q=image[COPIE];if(q!==undefined)return q?.attend;
    if(!image.complete||!image.naturalWidth)return;
    if(!LEGERES.test(image.src)){image[COPIE]=null;return;}
    return copie(image,image.naturalWidth*image.naturalHeight>6e5?.5:1,false);
  }
  function avance(image){const q=image?.[COPIE];if(q)q.vu=tour;else if(image instanceof HTMLImageElement&&image.complete&&image.naturalWidth&&pres+image.naturalWidth*image.naturalHeight<=PRES)copie(image,1,true);}
  const P=CanvasRenderingContext2D.prototype,dessine=P.drawImage;
  P.drawImage=function(image,a,b,c,d,e,f,g,h){
    const n=arguments.length,q=image[COPIE];
    if(q){q.vu=tour;if(q.i&&!entier)return n>6?dessine.call(this,q.i,a*q.x,b*q.y,c*q.x,d*q.y,e,f,g,h):n>4?dessine.call(this,q.i,a,b,c,d):dessine.call(this,q.i,a,b,q.w,q.h);}
    // Elle a rendu sa place et on la revoit : elle est préparée de nouveau, à côté.
    else if(q===undefined&&image instanceof HTMLImageElement)prepare(image);
    return n>6?dessine.call(this,image,a,b,c,d,e,f,g,h):n>4?dessine.call(this,image,a,b,c,d):dessine.call(this,image,a,b);
  };
  // À chaque image du jeu (game.js).
  function tic(){
    if(++tour%30)return;
    for(const image of gardees){const q=image[COPIE];if(q.bref&&tour-q.vu>BREF)rend(image);}
    if(poids>PLACE)for(const image of [...gardees].sort((a,b)=>a[COPIE].vu-b[COPIE].vu)){if(poids<PLACE||tour-image[COPIE].vu<OUBLI)break;rend(image);}
  }
  // Les vestes reteintes et les dessins détourés se préparent une seule fois, tant que l'écran de chargement est là. Ils partent du dessin entier.
  // Rend une promesse s'il y a du travail, rien sinon. pause : le temps laissé au menu entre deux dessins.
  let reste=null,encours=null;
  function echauffe(pause=0){
    if(encours)return encours;
    reste??=[...window.KoreaStreetLife?.echauffe?.()||[],...window.KoreaDreamsAtmosphere?.echauffe?.()||[]];
    const file=reste.filter(t=>t.pret());if(!file.length)return;
    return encours=(async()=>{for(const t of file){await new Promise(r=>setTimeout(r,pause));entier=true;try{t.fait();}catch(erreur){console.warn(erreur);}finally{entier=false;}}reste=reste.filter(t=>!file.includes(t));encours=null;})();
  }
  window.KoreaDeballe={prepare,avance,tic,echauffe,rend,gardees,COPIE,PLACE,PRES,BREF,get poids(){return poids;},get pres(){return pres;}};
})();
