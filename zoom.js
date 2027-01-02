// Zoom à deux doigts, sur un écran tactile. La vue grossit sous les doigts et reste ainsi tant qu'un doigt touche l'écran.
// Quand plus aucun doigt ne touche, elle revient toute seule. Dans la rue et les pièces, seul le décor grossit : les boutons restent en place.
(() => {
  'use strict';
  const MAX=3,RETOUR=260,NET=1.2;
  // Les doigts posés ici servent à jouer : ils ne comptent pas pour le zoom.
  const AILLEURS='.pad,input,select,.pl-carte,.dance-controls,.at-gestes,.at-micro,.atelier canvas';
  const borne=(v,a,b)=>Math.min(b,Math.max(a,v));
  const milieu=d=>({x:d.reduce((s,p)=>s+p.x,0)/d.length,y:d.reduce((s,p)=>s+p.y,0)/d.length});
  // Deux doigts presque collés donneraient un zoom brutal : leur écart compte toujours au moins 36 pixels.
  const ecart=d=>d.length<2?0:Math.max(36,Math.hypot(d[0].x-d[1].x,d[0].y-d[1].y));
  // Une vue {z,x,y} montre le point p du décor en x+z*p. Les bords du décor ne rentrent jamais dans l'écran.
  function cadre(v,l,h){const z=borne(v.z,1,MAX);return {z,x:borne(v.x,l*(1-z),0),y:borne(v.y,h*(1-z),0)};}
  // Ce que les doigts tiennent : le point du décor sous leur milieu, et leur écart à ce moment-là.
  function saisit(v,doigts){const m=milieu(doigts);return {z:v.z,ecart:ecart(doigts),x:(m.x-v.x)/v.z,y:(m.y-v.y)/v.z};}
  function suit(prise,doigts,l,h){
    const m=milieu(doigts),e=ecart(doigts),z=borne(e&&prise.ecart?prise.z*e/prise.ecart:prise.z,1,MAX);
    return cadre({z,x:m.x-z*prise.x,y:m.y-z*prise.y},l,h);
  }
  // Le retour part vite et se pose en douceur, autour du même endroit.
  function revient(v,part){const r=(1-borne(part,0,1))**3;return {z:1+(v.z-1)*r,x:v.x*r,y:v.y*r};}

  // quoi() : ce qui grossit maintenant, {id,noeuds,coupe}, ou rien. net(oui) : le décor peut se dessiner plus finement.
  window.KoreaZoom=({quoi,net=()=>{},calme=()=>false,utilise=()=>{}})=>{
    let vue={z:1,x:0,y:0},sujet=null,prise=null,l=1,h=1,gauche=0,haut=0,retour=0,fini=-1e9,fin=false,pose=0;
    const doigts=e=>[...e.touches].filter(t=>!t.target.closest?.(AILLEURS)).slice(0,2).map(t=>({x:t.clientX-gauche,y:t.clientY-haut}));
    function montre(){
      for(const n of sujet.noeuds){n.style.transformOrigin='0 0';n.style.translate=vue.x.toFixed(2)+'px '+vue.y.toFixed(2)+'px';n.style.scale=vue.z.toFixed(4);}
      // Sur un téléphone tenu debout, le décor ne passe pas derrière les flèches.
      if(sujet.coupe)sujet.noeuds[0].style.clipPath='inset('+[-vue.y/vue.z,l-(l-vue.x)/vue.z,h-(h-vue.y-1)/vue.z,-vue.x/vue.z].map(v=>Math.max(0,v).toFixed(1)+'px').join(' ')+')';
      if(!fin&&vue.z>NET){fin=true;if(sujet.id==='monde')net(true);}
    }
    // Pendant le geste, l'image glisse sans être redessinée. Dès que les doigts s'arrêtent, les textes redeviennent nets.
    function bouge(){
      clearTimeout(pose);const s=sujet;for(const n of s.noeuds)n.style.willChange='translate,scale';
      pose=setTimeout(()=>{for(const n of s.noeuds)n.style.willChange='';},140);
    }
    function termine(){
      cancelAnimationFrame(retour);retour=0;if(!sujet)return;
      clearTimeout(pose);
      for(const n of sujet.noeuds)for(const c of ['transformOrigin','translate','scale','clipPath','willChange'])n.style[c]='';
      vue={z:1,x:0,y:0};prise=sujet=null;if(fin){fin=false;net(false);}
    }
    function lache(){
      if(!sujet||retour)return;prise=null;fini=performance.now();
      if(calme()||vue.z<1.005){termine();return;}
      const depart=vue,debut=performance.now(),pas=t=>{
        const part=(t-debut)/RETOUR;if(part>=1){termine();return;}
        vue=revient(depart,part);montre();bouge();retour=requestAnimationFrame(pas);
      };
      retour=requestAnimationFrame(pas);
    }
    function commence(e){
      const s=quoi();if(!s){termine();return;}
      cancelAnimationFrame(retour);retour=0;
      if(sujet?.id!==s.id){
        termine();const r=s.noeuds[0].getBoundingClientRect();
        sujet=s;l=r.width;h=r.height;gauche=r.left;haut=r.top;
      }
      prise=saisit(vue,doigts(e));utilise();
    }
    function touche(e){
      const d=doigts(e);
      if(d.length<2)return;
      if(e.cancelable)e.preventDefault();
      commence(e);
    }
    function glisse(e){
      // Le navigateur a son propre zoom, qui resterait bloqué : dans le jeu, c'est toujours celui-ci.
      if((prise||e.touches.length>1)&&e.cancelable)e.preventDefault();
      if(!prise)return;
      const d=doigts(e);if(!d.length)return;
      vue=suit(prise,d,l,h);montre();bouge();
    }
    function leve(e){
      if(!prise)return;
      fini=performance.now();const d=doigts(e);
      if(d.length)prise=saisit(vue,d);else lache();
    }
    const ecoute={passive:false,capture:true};
    document.addEventListener('touchstart',touche,ecoute);
    document.addEventListener('touchmove',glisse,ecoute);
    for(const type of ['touchend','touchcancel'])document.addEventListener(type,leve,ecoute);
    for(const type of ['gesturestart','gesturechange'])document.addEventListener(type,e=>e.preventDefault(),ecoute);
    // Le doigt qui se lève après un zoom n'appuie sur rien.
    document.addEventListener('click',e=>{if(e.isTrusted&&(prise||performance.now()-fini<350)){e.preventDefault();e.stopPropagation();}},true);
    return {
      // À chaque image : une fiche qui s'ouvre ou un passage de porte ferme le zoom.
      veille(){if(sujet&&quoi()?.id!==sujet.id)termine();},
      termine,get z(){return vue.z;},get actif(){return !!sujet;}
    };
  };
  Object.assign(window.KoreaZoom,{cadre,saisit,suit,revient,MAX});
})();
