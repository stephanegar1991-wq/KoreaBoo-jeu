// Dans quel ordre le jeu se télécharge : le menu, puis ce que le joueur va voir en premier, puis le reste.
// Une nouvelle histoire s'ouvre sur le film. Tant qu'il n'a pas quelques secondes d'avance, les images attendent ;
// ensuite elles viennent derrière lui, quatre à la fois. Sans film, elles viennent dix à la fois, dès le menu affiché.
// Un écran de chargement demande d'un coup toutes ses images, et le reste lui laisse la place.
// Une adresse d'essai (?jouer, ?lieu, ?meteo) n'est pas concernée : tout arrive à la fois.
// À charger avant tous les autres : chaque fichier du jeu demande ses images en s'ouvrant.
(() => {
  'use strict';
  const AVANCE=8,Natif=window.Image,file=[],suites=[];
  const q=new URLSearchParams(location.search);
  // film : null tant que le menu n'est pas affiché, false s'il n'y en a pas à montrer.
  let ouvert=!!q.get('lieu')||q.has('meteo')||q.has('jouer'),film=null,enCours=0,utiles=0,veille=0;
  const places=()=>film&&film.networkState>1?4:10;
  // Le navigateur qui ne demande plus rien a assez de film, ou attend qu'on le lance : la place est libre.
  function aLaise(){
    if(!film)return film===false;
    if(film.error||film.networkState<2)return true;
    const t=film.currentTime,b=film.buffered;
    for(let i=0;i<b.length;i++)if(b.start(i)<=t+.5&&b.end(i)>=t)return b.end(i)-t>=AVANCE;
    return false;
  }
  // utile : un écran de chargement l'attend.
  function lance(a,utile=false){
    const {img}=a;let rendu=false;
    const fini=()=>{if(rendu)return;rendu=true;enCours--;if(utile)utiles--;sert();};
    file.splice(file.indexOf(a),1);enCours++;if(utile)utiles++;
    // L'image redevient une image ordinaire.
    delete img.src;delete img.complete;delete img.decode;
    img.addEventListener('load',fini,{once:true});img.addEventListener('error',fini,{once:true});
    if(utile)img.fetchPriority='high';else if(film&&!ouvert)img.fetchPriority='low';
    img.src=a.src;a.part();
  }
  function sert(){
    while(file.length&&enCours<places()&&(ouvert||aLaise()))lance(file[0]);
    if(ouvert?!utiles:!file.length&&!enCours&&aLaise())suites.splice(0).forEach(r=>r());
    if(ouvert&&!file.length)clearInterval(veille);
  }
  function Attente(...taille){
    const img=new Natif(...taille),a={img,src:'',presse:false};
    const depart=new Promise(r=>{a.part=r;});
    Object.defineProperties(img,{
      src:{configurable:true,get:()=>a.src&&new URL(a.src,document.baseURI).href,set(v){a.src=String(v);if(!file.includes(a))file.push(a);}},
      complete:{configurable:true,get:()=>!a.src},
      // Une image que le jeu attend passe devant les autres.
      decode:{configurable:true,value(){
        if(!a.src)return Natif.prototype.decode.call(img);
        if(ouvert)lance(a);
        else if(!a.presse){a.presse=true;file.splice(file.indexOf(a),1);file.splice(file.filter(x=>x.presse).length,0,a);}
        return depart.then(()=>img.decode());
      }}
    });
    return img;
  }
  // Le jeu a besoin de ces images maintenant : elles partent toutes, et plus rien n'attend le film.
  function ouvre(images=[]){
    const voulues=new Set(images);
    if(!ouvert){ouvert=true;window.Image=Natif;}
    file.filter(a=>voulues.has(a.img)).forEach(a=>lance(a,true));file.filter(a=>a.presse).forEach(a=>lance(a));sert();
  }
  // La suite, dans l'ordre où elle servira.
  function ordre(images){
    const rang=new Map([...images].map((img,i)=>[img,i])),r=a=>rang.get(a.img)??Infinity;
    file.sort((a,b)=>b.presse-a.presse||(r(a)===r(b)?0:r(a)-r(b)));
  }
  if(!ouvert){Attente.prototype=Natif.prototype;window.Image=Attente;veille=setInterval(sert,250);}
  window.KoreaPriorite={
    film(v){film=v;},
    sansFilm(){film=false;},
    ordre,ouvre,
    // Ce qui peut attendre que l'écran s'ouvre, comme les bruits du quartier.
    ensuite:()=>ouvert&&!utiles?Promise.resolve():new Promise(r=>{suites.push(r);})
  };
})();
