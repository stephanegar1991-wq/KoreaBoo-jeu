// Une nouvelle histoire s'ouvre sur le film : il passe d'abord.
// Tant qu'il n'a pas quelques secondes d'avance, les images du décor attendent leur tour. Ensuite elles se
// téléchargent derrière lui, quatre à la fois. Dès qu'un écran de chargement s'affiche, plus rien n'attend.
// Une partie déjà commencée n'est pas concernée : ce fichier ne change alors rien au jeu.
// À charger avant tous les autres : chaque fichier du jeu demande ses images en s'ouvrant.
(() => {
  'use strict';
  const AVANCE=8,ENSEMBLE=4,Natif=window.Image,file=[],suites=[];
  let ouvert=!nouvelle(),film=null,enCours=0,veille=0;
  function nouvelle(){
    const q=new URLSearchParams(location.search);
    if(q.get('lieu')||q.has('meteo')||q.has('jouer'))return false;
    try{return JSON.parse(localStorage.getItem('koreaboo-hana-prologue'))?.vu!==true;}catch{return true;}
  }
  // Le navigateur qui ne demande plus rien a assez de film, ou attend qu'on le lance : la place est libre.
  function aLaise(){
    if(!film)return false;
    if(film.error||film.networkState<2)return true;
    const t=film.currentTime,b=film.buffered;
    for(let i=0;i<b.length;i++)if(b.start(i)<=t+.5&&b.end(i)>=t)return b.end(i)-t>=AVANCE;
    return false;
  }
  function lance(a){
    const {img}=a;let rendu=false;
    const fini=()=>{if(rendu)return;rendu=true;enCours--;sert();};
    file.splice(file.indexOf(a),1);enCours++;
    // L'image redevient une image ordinaire.
    delete img.src;delete img.complete;delete img.decode;
    img.addEventListener('load',fini,{once:true});img.addEventListener('error',fini,{once:true});
    if(!ouvert)img.fetchPriority='low';
    img.src=a.src;a.part();
  }
  function sert(){
    while(file.length&&enCours<ENSEMBLE&&(ouvert||aLaise()))lance(file[0]);
    if(ouvert||!file.length&&!enCours&&aLaise())suites.splice(0).forEach(r=>r());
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
  // Tout arrive normalement : d'abord ce que le jeu attend déjà, puis le reste.
  function ouvre(){
    if(ouvert)return;
    ouvert=true;window.Image=Natif;
    file.filter(a=>a.presse).forEach(lance);sert();
  }
  if(!ouvert){Attente.prototype=Natif.prototype;window.Image=Attente;veille=setInterval(sert,250);}
  window.KoreaPriorite={
    film(v){film=v;},
    ouvre,
    // Ce qui peut attendre la fin des images, comme les bruits du quartier.
    ensuite:()=>ouvert?Promise.resolve():new Promise(r=>{suites.push(r);})
  };
})();
