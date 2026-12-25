// Activités jouables des préparatifs. Chacune s'affiche dans la fiche du jeu, se joue au clavier,
// à la souris ou au doigt, et rend un résultat à chapitre.js. Aucune ne peut bloquer l'histoire.
(() => {
  'use strict';
  const C=window.KoreaCarnet,S=window.KoreaScene;
  const calme=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let nettoyage=[];
  function stop(){const liste=nettoyage;nettoyage=[];liste.forEach(f=>f());}
  function boucle(dessin){
    let id=0,debut=null,actif=true;
    const tour=now=>{if(!actif)return;debut??=now;dessin((now-debut)/1000);id=requestAnimationFrame(tour);};
    id=requestAnimationFrame(tour);
    const fin=()=>{actif=false;cancelAnimationFrame(id);};nettoyage.push(fin);return fin;
  }
  function ecoute(cible,type,f,options){cible.addEventListener(type,f,options);nettoyage.push(()=>cible.removeEventListener(type,f,options));}
  const choisir=(host,attribut,valeur)=>host.querySelectorAll('['+attribut+']').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute(attribut)===valeur)));
  const consigne=(nom,texte)=>'<p class="at-consigne"><strong>'+nom+'</strong> · '+C.typo(texte)+'</p>';
  // Coupe propre du mot le plus long sur les petits écrans.
  const coupe=nom=>nom.replace('santh','san\u00adth');

  // --- Seoul Market -------------------------------------------------------
  const dessins={
    ruban:'<circle cx="24" cy="24" r="15" fill="#e0607f"/><circle cx="24" cy="24" r="10" fill="#f59ab0"/><circle cx="24" cy="24" r="5" fill="#fff1e6"/><path d="M36 31q8 3 6 11-6-5-12-3z" fill="#e0607f"/>',
    piles:'<rect x="9" y="13" width="12" height="25" rx="3" fill="#3f9c86"/><rect x="12" y="9" width="6" height="5" rx="1" fill="#d9e6ea"/><rect x="9" y="28" width="12" height="7" fill="#f3c567"/><rect x="27" y="13" width="12" height="25" rx="3" fill="#3f9c86"/><rect x="30" y="9" width="6" height="5" rx="1" fill="#d9e6ea"/><rect x="27" y="28" width="12" height="7" fill="#f3c567"/>',
    boissons:'<path d="M12 14h11l2 26H10z" fill="#ff9d5c"/><path d="M13 21h10l1 9H12z" fill="#fff0d8"/><path d="M27 12h10v28H27z" fill="#8f7be8"/><circle cx="32" cy="26" r="5" fill="#f2e6ff"/><path d="M18 14l3-9 4 1" fill="none" stroke="#fff0d8" stroke-width="2"/>',
    lanternes:'<path d="M4 8q20 10 40 0" fill="none" stroke="#f2dcc0" stroke-width="1.5"/><ellipse cx="13" cy="23" rx="8" ry="9" fill="#ff8b4d"/><ellipse cx="34" cy="24" rx="8" ry="9" fill="#ffcf73"/><path d="M13 32v7M34 33v7" stroke="#e0607f" stroke-width="2"/><path d="M8 23h10M29 24h10" stroke="#fff6" stroke-width="1.5"/>',
    biscuits:'<circle cx="18" cy="28" r="12" fill="#d79a55"/><circle cx="32" cy="20" r="11" fill="#e7b06a"/><g fill="#6b3a24"><circle cx="14" cy="26" r="1.8"/><circle cx="21" cy="32" r="1.8"/><circle cx="29" cy="17" r="1.8"/><circle cx="35" cy="22" r="1.8"/><circle cx="19" cy="23" r="1.5"/></g>'
  };
  function market(host,{bouton,valider}){
    const q=Object.fromEntries(C.rayon.map(a=>[a.id,0]));
    host.innerHTML='<div class="atelier at-market">'+consigne('Ara','Voilà la liste des stands. Tu as '+C.wons(C.budget)+' et pas un de plus. S’il reste de quoi, fais plaisir à l’équipe !')+
      '<div class="at-besoins" aria-live="polite">'+C.besoins.map(b=>'<span data-besoin="'+b.id+'">'+b.nom+' <b></b></span>').join('')+'</div>'+
      '<div class="at-rayon">'+C.rayon.map(a=>'<div class="at-article'+(a.extra?' at-extra':'')+'" data-article="'+a.id+'"><svg viewBox="0 0 48 48" aria-hidden="true">'+dessins[a.besoin||a.id]+'</svg><strong>'+a.nom+'</strong><span>'+C.wons(a.prix)+'</span><div class="at-pas"><button type="button" data-moins="'+a.id+'" aria-label="Retirer : '+a.nom+'">−</button><output>0</output><button type="button" data-plus="'+a.id+'" aria-label="Ajouter : '+a.nom+'">+</button></div></div>').join('')+'</div>'+
      '<div class="at-caisse"><div class="at-jauge"><i></i></div><p aria-live="polite"></p></div></div>';
    const payer=bouton('Passer en caisse',()=>{const p=C.panier(q);if(p.pret)valider({extra:p.extras[0]||null,reste:p.reste});});
    const caisse=host.querySelector('.at-caisse p'),jauge=host.querySelector('.at-jauge');
    function affiche(){
      const p=C.panier(q),trop=p.total>C.budget;
      for(const b of C.besoins){const n=host.querySelector('[data-besoin="'+b.id+'"]');n.lastElementChild.textContent=Math.min(p.acquis[b.id],b.quantite)+'/'+b.quantite+b.unite;n.classList.toggle('pret',p.acquis[b.id]>=b.quantite);}
      for(const a of C.rayon){
        const n=host.querySelector('[data-article="'+a.id+'"]');n.querySelector('output').textContent=q[a.id];n.classList.toggle('pris',q[a.id]>0);
        n.querySelector('[data-moins]').disabled=!q[a.id];n.querySelector('[data-plus]').disabled=q[a.id]>=(a.maximum||9);
      }
      jauge.firstElementChild.style.width=Math.min(100,p.total/C.budget*100)+'%';jauge.classList.toggle('trop',trop);
      caisse.textContent='Total : '+C.wons(p.total)+' · '+(trop?'Il manque '+C.wons(-p.reste)+'. Les grands paquets reviennent moins cher.':p.manque.length?'Il reste '+C.wons(p.reste):'La liste est complète, il reste '+C.wons(p.reste)+(p.extras.length||p.reste<5000?'.':'. De quoi ajouter une surprise ?'));
      payer.disabled=!p.pret;
    }
    host.querySelectorAll('[data-plus],[data-moins]').forEach(b=>b.onclick=()=>{const id=b.dataset.plus||b.dataset.moins;q[id]=Math.max(0,q[id]+(b.dataset.plus?1:-1));affiche();});
    affiche();
  }

  // --- Kimchi House -------------------------------------------------------
  const bols={
    tteokbokki:['#c8321f','<g fill="#fff0de"><rect x="17" y="19" width="16" height="5" rx="2.5" transform="rotate(-20 25 21)"/><rect x="26" y="28" width="16" height="5" rx="2.5" transform="rotate(15 34 30)"/><rect x="15" y="31" width="14" height="5" rx="2.5" transform="rotate(35 22 33)"/></g><g fill="#5fa35b"><circle cx="34" cy="21" r="1.8"/><circle cx="25" cy="27" r="1.8"/></g>'],
    bibimbap:['#fbf3e4','<path d="M30 30 30 15a15 15 0 0 1 13 8z" fill="#5fa35b"/><path d="M30 30l13-7a15 15 0 0 1 0 15z" fill="#f08a3c"/><path d="M30 30l13 8a15 15 0 0 1-13 7z" fill="#7a4a86"/><path d="M30 30v15a15 15 0 0 1-13-7z" fill="#e8d28a"/><path d="M30 30l-13 8a15 15 0 0 1 0-15z" fill="#8a5a3a"/><path d="M30 30l-13-7a15 15 0 0 1 13-8z" fill="#c9e0a4"/><circle cx="30" cy="30" r="5" fill="#fff"/><circle cx="30" cy="30" r="2.6" fill="#ffb93d"/>'],
    samgyetang:['#f0dfae','<ellipse cx="29" cy="30" rx="10" ry="7.5" fill="#f8efd4" stroke="#d8bb7c"/><path d="M36 25q7-5 8 1-3 4-8 3z" fill="#f8efd4" stroke="#d8bb7c"/><g fill="#6fae5d"><circle cx="20" cy="22" r="2"/><circle cx="35" cy="39" r="2"/><circle cx="24" cy="40" r="1.6"/></g><circle cx="40" cy="35" r="2.4" fill="#a8322d"/>'],
    pajeon:['#e9b85e','<g stroke="#5b9a4c" stroke-width="2.6" stroke-linecap="round"><path d="M18 22 41 27M17 31 43 34M22 40 38 41"/></g><g fill="none" stroke="#ff9f86" stroke-width="3"><path d="M25 25a4 4 0 1 1 5 4"/><path d="M34 36a4 4 0 1 1 5 3"/></g><path d="M30 15v30M15 30h30" stroke="#b9822f" stroke-width="1"/>'],
    kimchi:['#b5301c','<path d="M18 24q8-7 14 0t11 2q-3 8-11 5t-14-7z" fill="#f3b36c"/><path d="M19 35q7-4 12 1t10-1" fill="none" stroke="#ffd9a0" stroke-width="4" stroke-linecap="round"/><rect x="31" y="18" width="7" height="6" rx="1" fill="#fff6e4"/><rect x="23" y="38" width="7" height="5" rx="1" fill="#fff6e4"/><g fill="#5fa35b"><circle cx="39" cy="33" r="1.7"/><circle cx="22" cy="21" r="1.7"/></g>']
  };
  const bol=id=>'<svg class="at-bol" viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="33" rx="26" ry="24" fill="#0b061555"/><circle cx="30" cy="30" r="24" fill="#2d2430"/><circle cx="30" cy="30" r="20" fill="#54414c"/><circle cx="30" cy="30" r="17.5" fill="'+bols[id][0]+'"/>'+bols[id][1]+'<path d="M12 22a20 20 0 0 1 14-11" fill="none" stroke="#fff5" stroke-width="2" stroke-linecap="round"/></svg>';
  function melange(liste){const r=[...liste];for(let i=r.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;}
  function restaurant(host,{bouton,vider,portrait,valider}){
    const table=C.plats.map(p=>p.ami),ordre=melange(C.plats),justes=[];
    let n=0,rate=false;
    function commande(i){
      const nom=table[i];
      host.innerHTML='<div class="atelier at-repas">'+consigne('Dae','Les filles du studio donnent un coup de main aux stands. Prends leurs commandes, et retiens bien qui veut quoi !')+
        '<div class="at-commande">'+portrait(nom)+'<div><strong>'+nom+'</strong><p aria-live="polite">'+C.typo(C.commandes[nom])+'</p></div></div><p class="at-etape">Commande '+(i+1)+' sur '+table.length+'</p></div>';
      vider();bouton(i+1<table.length?'Commande suivante':'Passer en cuisine',()=>i+1<table.length?commande(i+1):service()).focus({preventScroll:true});
      if(i)bouton('Revenir',()=>commande(i-1),false);
    }
    function service(message=''){
      const plat=ordre[n];
      host.innerHTML='<div class="atelier at-repas">'+consigne('Dae','C’est prêt ! À qui va ce plat ?')+
        '<div class="at-plat" data-plat="'+plat.id+'">'+bol(plat.id)+'<div><strong>'+plat.nom+'</strong><p>'+plat.description+'</p></div></div>'+
        '<div class="at-convives" role="group" aria-label="Servir une danseuse">'+table.map(nom=>'<button type="button" data-servir="'+nom+'"'+(ordre.slice(0,n).some(p=>p.ami===nom)?' disabled':'')+'>'+portrait(nom)+'<span>'+nom+'</span></button>').join('')+'</div><p class="at-reponse" aria-live="polite">'+message+'</p></div>';
      vider();bouton('Réécouter les commandes',()=>{rate=true;rappel();},false);
      host.querySelectorAll('[data-servir]').forEach(b=>b.onclick=()=>{
        const nom=b.dataset.servir;
        if(nom!==plat.ami){rate=true;host.querySelector('.at-reponse').textContent=nom+' : Ça a l’air bon, mais ce n’est pas ma commande.';b.classList.add('non');return;}
        if(!rate)justes.push(nom);
        rate=false;n++;
        const merci=nom+' : C’est exactement ça, merci !';
        if(n<ordre.length)service(merci);else valider({justes});
      });
    }
    function rappel(){
      host.innerHTML='<div class="atelier at-repas"><ul class="at-rappel">'+table.map(nom=>'<li><strong>'+nom+'</strong> '+C.commandes[nom]+'</li>').join('')+'</ul></div>';
      vider();bouton('Reprendre le service',()=>service());
    }
    commande(0);
  }

  // --- Dream Books --------------------------------------------------------
  function calligraphie(host,{bouton,valider,depart}){
    let mot=C.mots.find(m=>m.id===depart?.mot)||C.mots[0],encre=C.encres.find(e=>e.id===depart?.encre)||C.encres[0],trait=0,pas=0,trace=false,ecarts=[];
    host.innerHTML='<div class="atelier at-calligraphie"><div class="at-feuille"><canvas aria-label="Feuille de calligraphie"></canvas></div><div class="at-reglages">'+
      consigne('Eun','Un seul mot, au-dessus de la scène. Choisis celui que tu veux offrir au quartier, puis suis le pinceau depuis le point lumineux.')+
      '<div class="at-choix" role="group" aria-label="Mot de la bannière">'+C.mots.map(m=>'<button type="button" data-mot="'+m.id+'"><b lang="ko">'+m.ko+'</b><span>'+m.nom+'</span></button>').join('')+'</div>'+
      '<div class="at-nuances" role="group" aria-label="Couleur de l’encre">'+C.encres.map(e=>'<button type="button" data-encre="'+e.id+'" aria-label="'+e.nom+'" title="'+e.nom+'"><i style="background:'+e.couleur+'"></i></button>').join('')+'</div><p class="at-reponse" aria-live="polite"></p></div></div>';
    const canvas=host.querySelector('canvas'),reponse=host.querySelector('.at-reponse');
    const guide=bouton('Laisser Eun guider ton geste',()=>avance(true),false),fin=bouton('Accrocher la bannière',()=>valider({mot:mot.id,encre:encre.id}));
    const fini=()=>trait>=mot.traits.length;
    function etat(texte){
      choisir(host,'data-mot',mot.id);choisir(host,'data-encre',encre.id);fin.disabled=!fini();guide.disabled=fini();
      const moyenne=ecarts.length?ecarts.reduce((a,b)=>a+b,0)/ecarts.length:0;
      reponse.textContent=texte||(fini()?(moyenne<3.6?'Eun : Quel geste sûr ! On dirait que tu as fait ça toute ta vie.':'Eun : C’est vivant, on sent la main derrière. Je l’adore.'):'Trait '+(trait+1)+' sur '+mot.traits.length);
    }
    function avance(){trait=Math.min(mot.traits.length,trait+1);pas=0;trace=false;etat();}
    function recommence(){trait=pas=0;trace=false;ecarts=[];etat();}
    host.querySelectorAll('[data-mot]').forEach(b=>b.onclick=()=>{mot=C.mots.find(m=>m.id===b.dataset.mot);recommence();});
    host.querySelectorAll('[data-encre]').forEach(b=>b.onclick=()=>{encre=C.encres.find(e=>e.id===b.dataset.encre);etat();});
    const lieu=e=>{const r=canvas.getBoundingClientRect(),k=Math.min(r.width,r.height)*.88;return [(e.clientX-r.left-(r.width-k)/2)/k*100,(e.clientY-r.top-(r.height-k)/2)/k*100];};
    const loin=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
    canvas.onpointerdown=e=>{
      e.preventDefault();if(fini())return;
      if(loin(lieu(e),S.points(mot.traits[trait])[pas])>15){etat('Pars du point lumineux.');return;}
      trace=true;try{canvas.setPointerCapture(e.pointerId);}catch{}
    };
    canvas.onpointermove=e=>{
      if(!trace||fini())return;
      const p=lieu(e),route=S.points(mot.traits[trait]);
      let proche=pas,d=loin(p,route[pas]);
      for(let i=pas+1;i<=Math.min(route.length-1,pas+9);i++){const v=loin(p,route[i]);if(v<=d){d=v;proche=i;}}
      if(d>19){trace=false;etat('Le pinceau s’est éloigné. Reprends au point lumineux.');return;}
      if(d<13){ecarts.push(d);pas=proche;}
      if(pas>=route.length-2)avance();
    };
    canvas.onpointerup=canvas.onpointercancel=()=>{trace=false;};
    boucle(t=>{
      const {c,w,h}=S.toile(canvas),k=Math.min(w,h)*.88,x=(w-k)/2,y=(h-k)/2;
      const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#f1dfc2');c.fillStyle=g;c.fillRect(0,0,w,h);
      c.strokeStyle='#c98f6a55';c.lineWidth=Math.max(1,k*.004);c.setLineDash([k*.02,k*.02]);c.strokeRect(x,y,k,k);c.beginPath();c.moveTo(x+k/2,y);c.lineTo(x+k/2,y+k);c.moveTo(x,y+k/2);c.lineTo(x+k,y+k/2);c.stroke();c.setLineDash([]);
      c.globalAlpha=.13;S.ecrire(c,mot.id,x,y,k,'#5b3a2a');c.globalAlpha=1;
      S.ecrire(c,mot.id,x,y,k,encre.couleur,trait+(fini()?0:pas/43));
      if(!fini()){
        const p=S.points(mot.traits[trait]),[u,v]=p[pas],pouls=calme?.matches?1:1+.18*Math.sin(t*5);
        c.fillStyle='#e85d8a';c.strokeStyle='#fff';c.lineWidth=k*.008;c.beginPath();c.arc(x+u*k/100,y+v*k/100,k*.026*pouls,0,7);c.fill();c.stroke();
        // Une petite étincelle montre le sens du trait.
        const s=p[Math.min(p.length-1,pas+Math.floor(((calme?.matches?.6:t*.8)%1)*(p.length-1-pas)))];c.globalAlpha=.7;c.fillStyle='#f09ab8';c.beginPath();c.arc(x+s[0]*k/100,y+s[1]*k/100,k*.013,0,7);c.fill();c.globalAlpha=1;
      }
    });
    etat();
  }

  // --- Bloom & Love -------------------------------------------------------
  function bouquets(host,{bouton,valider,depart,decor}){
    const choix=depart?[...depart.bouquets]:[null,null,null];let ruban=depart?.ruban||'or',place=0;
    const noms=['À gauche','Au centre','À droite'];
    host.innerHTML='<div class="atelier at-fleurs"><canvas class="at-apercu" aria-label="Aperçu de la scène fleurie"></canvas><div class="at-reglages">'+consigne('Mira','Trois bouquets pour la scène. Choisis un emplacement, puis une fleur. Chacune raconte quelque chose.')+
      '<div class="at-choix at-places" role="group" aria-label="Emplacement">'+noms.map((n,i)=>'<button type="button" data-place="'+i+'"><b>'+n+'</b><span></span></button>').join('')+'</div>'+
      '<div class="at-especes" role="group" aria-label="Fleur">'+C.fleurs.map(f=>'<button type="button" data-fleur="'+f.id+'"><canvas width="96" height="96" aria-hidden="true"></canvas><span>'+coupe(f.nom)+'</span></button>').join('')+'</div>'+
      '<div class="at-nuances" role="group" aria-label="Couleur du ruban">'+C.rubans.map(r=>'<button type="button" data-ruban="'+r.id+'" aria-label="Ruban '+r.nom.toLowerCase()+'" title="Ruban '+r.nom.toLowerCase()+'"><i style="background:'+r.couleur+'"></i></button>').join('')+'</div><p class="at-reponse" aria-live="polite"></p></div></div>';
    host.querySelectorAll('[data-fleur]').forEach(b=>S.fleur(b.firstElementChild.getContext('2d'),b.dataset.fleur,48,48,42));
    const canvas=host.querySelector('.at-apercu'),reponse=host.querySelector('.at-reponse');
    const fin=bouton('Installer les bouquets',()=>valider({bouquets:[...choix],ruban}));
    function etat(){
      choisir(host,'data-place',String(place));choisir(host,'data-fleur',choix[place]||'');choisir(host,'data-ruban',ruban);
      host.querySelectorAll('[data-place]').forEach((b,i)=>{b.lastElementChild.textContent=coupe(C.nomDe(C.fleurs,choix[i]))||'à choisir';});
      const f=C.fleurs.find(x=>x.id===choix[place]);
      reponse.textContent=choix.every(Boolean)?'Mira : '+[...new Set(choix)].map(id=>C.fleurs.find(x=>x.id===id).sens).join(', ').replace(/^./,x=>x.toUpperCase())+'. Quel beau message pour le quartier !':f?f.nom+' : '+f.sens+'.':'';
      fin.disabled=!choix.every(Boolean);
    }
    host.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{place=+b.dataset.place;etat();});
    host.querySelectorAll('[data-fleur]').forEach(b=>b.onclick=()=>{choix[place]=b.dataset.fleur;const libre=choix.findIndex(x=>!x);if(libre>=0){const f=C.fleurs.find(x=>x.id===b.dataset.fleur);place=libre;etat();reponse.textContent=f.nom+' : '+f.sens+'.';}else etat();});
    host.querySelectorAll('[data-ruban]').forEach(b=>b.onclick=()=>{ruban=b.dataset.ruban;etat();});
    boucle(t=>{const {c,w,h}=S.toile(canvas);S.festival(c,w,h,t,{...decor,bouquets:choix,ruban,costume:null,troupe:false,public:false,effets:false,ferveur:.25,bas:.9,haut:.98});});
    etat();
  }

  // --- Glow Beauty --------------------------------------------------------
  const bijoux={
    epingle:'<path d="M8 38 40 12" stroke="#c9a45c" stroke-width="4" stroke-linecap="round"/><circle cx="41" cy="11" r="5" fill="#7c3a58" stroke="#e6cd8f" stroke-width="2"/><path d="M36 16v14" stroke="#e6cd8f" stroke-width="1.5"/><path d="M32 30h8l-2 9h-4z" fill="#a8435b"/>',
    pampilles:'<circle cx="24" cy="12" r="7" fill="#e9bd52" stroke="#fff0bd" stroke-width="1.5"/><circle cx="24" cy="12" r="3" fill="#c8323e"/><g stroke-width="4" stroke-linecap="round"><path d="M16 19v18" stroke="#3f63c8"/><path d="M24 21v21" stroke="#d63540"/><path d="M32 19v18" stroke="#f2c444"/></g><g fill="#fff5e0"><circle cx="16" cy="24" r="2.4"/><circle cx="24" cy="27" r="2.4"/><circle cx="32" cy="24" r="2.4"/></g>',
    bronze:'<g fill="#9b7447" stroke="#d7b27a" stroke-width="1.2"><circle cx="18" cy="10" r="5"/><circle cx="26" cy="14" r="5"/><circle cx="24" cy="23" r="5"/><circle cx="13" cy="23" r="5"/><circle cx="10" cy="14" r="5"/></g><circle cx="18" cy="17" r="4" fill="#e7c88f"/><g fill="#8a6238" stroke="#d7b27a"><circle cx="35" cy="27" r="4"/><circle cx="41" cy="31" r="4"/><circle cx="37" cy="37" r="4"/><circle cx="31" cy="34" r="4"/></g><path d="M20 27v15" stroke="#d7b27a" stroke-width="3" stroke-linecap="round"/>'
  };
  function beaute(host,{bouton,valider,costume,depart}){
    let accessoire=depart?.accessoire||null,teinte=depart?.teinte||null;
    host.innerHTML='<div class="atelier at-beaute"><div class="at-miroir"><img src="assets/festival/'+costume.image+'" alt="'+costume.name+'" class="visage-'+costume.id+'"></div><div class="at-reglages">'+
      consigne('Jun','Regarde bien ton costume dans le miroir. Quel accessoire, et quelle couleur pour tes lèvres ? Tout doit parler la même langue.')+
      '<div class="at-choix" role="group" aria-label="Accessoire">'+C.accessoires.map(a=>'<button type="button" data-accessoire="'+a.id+'"><svg viewBox="0 0 48 48" aria-hidden="true">'+bijoux[a.id]+'</svg><span>'+a.nom+'</span></button>').join('')+'</div>'+
      '<div class="at-choix" role="group" aria-label="Teinte">'+C.teintes.map(a=>'<button type="button" data-teinte="'+a.id+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 23q9-13 16-11 4 1 4 3 0-2 4-3 7-2 16 11-9 14-20 14T4 23Z" fill="'+a.couleur+'"/><path d="M4 23q10-2 20 0 10-2 20 0-10 3-20 2-10 1-20-2Z" fill="#3a1020"/><path d="M15 30q9 4 18 0" stroke="#fff6" stroke-width="2" fill="none" stroke-linecap="round"/></svg><span>'+a.nom+'</span></button>').join('')+'</div><p class="at-reponse" aria-live="polite"></p></div></div>';
    const reponse=host.querySelector('.at-reponse'),avis=bouton('Demander l’avis de Jun',()=>{
      const n=C.harmonie(costume.id,{accessoire,teinte}),juste=C.accords[costume.id];
      reponse.textContent=n===2?'Jun : Voilà ! On croirait que ce costume a été cousu pour toi.':n===1?'Jun : Tu y es presque. '+(accessoire===juste.accessoire?'Compare la couleur des lèvres avec celle du miroir.':'Regarde ce qui brille dans tes cheveux, sur l’image.'):'Jun : C’est joli, mais je ne retrouve pas ton costume. Regarde les cheveux et les lèvres dans le miroir.';
    },false),fin=bouton('C’est ma tenue de scène',()=>valider({accessoire,teinte}));
    function etat(){choisir(host,'data-accessoire',accessoire||'');choisir(host,'data-teinte',teinte||'');fin.disabled=avis.disabled=!(accessoire&&teinte);}
    host.querySelectorAll('[data-accessoire]').forEach(b=>b.onclick=()=>{accessoire=b.dataset.accessoire;reponse.textContent='';etat();});
    host.querySelectorAll('[data-teinte]').forEach(b=>b.onclick=()=>{teinte=b.dataset.teinte;reponse.textContent='';etat();});
    etat();
  }

  // --- Seoul Memories -----------------------------------------------------
  // Le flou varie entre 0 et 1. Une photo prise au plus net vaut 100.
  const flou=t=>Math.abs(Math.sin(t*1.45+.9));
  function photo(host,{bouton,vider,valider,costume,depart}){
    const p={fond:depart?.fond||'neons',cadre:depart?.cadre||'blanc',place:depart?.place||'centre'};
    const groupe=(titre,cle,liste)=>'<div class="at-ligne"><span>'+titre+'</span><div class="at-choix at-fin" role="group" aria-label="'+titre+'">'+liste.map(x=>'<button type="button" data-'+cle+'="'+x.id+'"><span>'+x.nom+'</span></button>').join('')+'</div></div>';
    host.innerHTML='<div class="atelier at-photo"><div class="at-cliche"><canvas aria-label="Photo de groupe"></canvas><i class="at-eclair"></i></div><div class="at-reglages">'+consigne('Bomi','Tout le monde en place ! Choisis le décor, le cadre et ta position. Après, ce sera à toi de déclencher.')+
      groupe('Décor','fond',C.fonds)+groupe('Hana','place',C.places)+groupe('Cadre','cadre',C.cadres)+'<p class="at-reponse" aria-live="polite"></p></div></div>';
    const canvas=host.querySelector('canvas'),reponse=host.querySelector('.at-reponse'),reglages=[...host.querySelectorAll('.at-ligne button')];
    let phase='pose',net=0,t0=0,horloge=0;
    const dessine=()=>{const {c,w,h}=S.toile(canvas);S.photo(c,w,h,p,costume);};
    function etat(){for(const cle of ['fond','place','cadre'])choisir(host,'data-'+cle,p[cle]);reglages.forEach(b=>{b.disabled=phase!=='pose';});}
    for(const cle of ['fond','place','cadre'])host.querySelectorAll('[data-'+cle+']').forEach(b=>b.onclick=()=>{p[cle]=b.getAttribute('data-'+cle);etat();dessine();});
    function pose(){phase='pose';canvas.style.filter='';reponse.textContent='';vider();bouton('Tout le monde est prêt',vise).focus({preventScroll:true});etat();dessine();}
    function vise(){phase='vise';t0=horloge;reponse.textContent='Bomi : Je fais la mise au point… Déclenche quand l’image est nette !';vider();bouton('Déclencher',declenche).focus({preventScroll:true});etat();}
    function declenche(){
      if(phase!=='vise')return;
      net=Math.round(100*(1-flou(horloge-t0)));phase='tirage';window.HongdaeAudio?.objectSound?.('photo','photobooth');
      canvas.style.filter=net>=70?'':'blur('+((100-net)/100*3).toFixed(1)+'px)';
      if(!calme?.matches)host.querySelector('.at-eclair').animate?.([{opacity:.95},{opacity:0}],{duration:450,easing:'ease-out'});
      reponse.textContent=net>=85?'Bomi : Parfaite ! Na-ri a fermé les yeux, mais ça, on n’y peut rien.':net>=60?'Bomi : Très belle. On sent que vous vous amusez.':'Bomi : Un peu floue… mais pleine de vie. Tu la gardes ?';
      vider();bouton('Garder cette photo',()=>valider({...p,nettete:net})).focus({preventScroll:true});bouton('Recommencer',pose,false);
    }
    S.charge(costume).then(()=>{if(canvas.isConnected)dessine();});
    boucle(t=>{horloge=t;if(phase==='vise')canvas.style.filter='blur('+(flou(t-t0)*7).toFixed(2)+'px)';});
    ecoute(window,'resize',dessine);
    pose();
  }

  // --- Moon Karaoke -------------------------------------------------------
  // Maintenir pour monter, relâcher pour descendre. Paroles originales du projet.
  const melodie=[[1.2,2.7,.35],[2.9,4.2,.55],[4.4,5.9,.72],[6.4,7.7,.5],[7.9,9.1,.3],[9.3,10.8,.45],[11.3,12.5,.62],[12.7,13.8,.82],[14,15.3,.6],[15.8,17,.42],[17.2,19.3,.7]];
  const paroles=[[0,'Sous les lanternes de Hongdae'],[5.9,'la nuit n’est plus si noire'],[10.9,'une main pour me guider'],[15.5,'une chanson pour y croire']];
  const DUREE=20;
  const hauteur=t=>melodie.find(([a,b])=>t>=a&&t<=b)?.[2]??null;
  function karaoke(host,{bouton,vider,portrait,valider}){
    function partenaire(){
      host.innerHTML='<div class="atelier at-karaoke">'+consigne('Sol','La salle du fond est à vous ! Avec qui veux-tu chanter la première chanson ?')+'<div class="at-convives at-duo" role="group" aria-label="Partenaire">'+C.amis.map(nom=>'<button type="button" data-duo="'+nom+'">'+portrait(nom)+'<span>'+nom+'</span></button>').join('')+'</div></div>';
      vider();host.querySelectorAll('[data-duo]').forEach(b=>b.onclick=()=>chante(b.dataset.duo));
    }
    function chante(duo){
      host.innerHTML='<div class="atelier at-karaoke"><div class="at-ecran"><canvas aria-label="Ligne de chant"></canvas><p class="at-paroles" aria-live="off"></p></div><p class="at-reponse">Appuie et maintiens pour monter, relâche pour descendre. Suis les barres dorées.</p></div>';
      vider();
      const canvas=host.querySelector('canvas'),texte=host.querySelector('.at-paroles');
      const pousse=bouton('Chanter ↑',()=>{});pousse.classList.add('at-micro');
      let appui=false,voix=.35,vitesse=0,dernier=0,bon=0,total=0,finie=false,chantee=-1;const traine=[];
      const presse=e=>{e.preventDefault();appui=true;},lache=()=>{appui=false;};
      pousse.onpointerdown=canvas.onpointerdown=presse;ecoute(window,'pointerup',lache);ecoute(window,'pointercancel',lache);ecoute(window,'blur',lache);
      ecoute(document,'keydown',e=>{if([' ','ArrowUp','Enter'].includes(e.key)&&!e.target.closest?.('[data-fin]')){e.preventDefault();appui=true;}},true);
      ecoute(document,'keyup',e=>{if([' ','ArrowUp','Enter'].includes(e.key)&&!e.target.closest?.('[data-fin]')){e.preventDefault();lache();}},true);
      const conclut=()=>{if(finie)return;finie=true;stop();const justesse=Math.round(100*bon/Math.max(.01,total));resultat(duo,total<4?0:justesse);};
      bouton('Laisser '+duo+' finir la chanson',conclut,false).dataset.fin='';
      boucle(t=>{
        const dt=Math.min(.05,t-dernier);dernier=t;
        vitesse+=((appui?1.15:-1.05)-vitesse)*(1-Math.exp(-dt*6.5));voix=Math.max(.04,Math.min(.96,voix+vitesse*dt*.75));
        if(voix<=.04||voix>=.96)vitesse*=.5;
        const rang=melodie.findIndex(([a,b])=>t>=a&&t<=b);
        if(rang>=0&&rang!==chantee){chantee=rang;const [a,b,v]=melodie[rang];window.HongdaeAudio?.note?.(262*2**(Math.round(v*14)/12),.07,b-a+.3);}
        const note=hauteur(t);if(note!==null){total+=dt;if(Math.abs(voix-note)<.13)bon+=dt;}
        traine.push([t,voix,note!==null&&Math.abs(voix-note)<.13]);while(traine[0][0]<t-1.6)traine.shift();
        const {c,w,h}=S.toile(canvas),X=u=>w*(.24+(u-t)*.15),Y=v=>h*(.9-.8*v);
        const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#28114a');g.addColorStop(1,'#5c1f5e');c.fillStyle=g;c.fillRect(0,0,w,h);
        c.strokeStyle='#ffffff14';c.lineWidth=1;for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,h*i/6);c.lineTo(w,h*i/6);c.stroke();}
        for(const [a,b,v] of melodie){
          if(X(b)<-20||X(a)>w+20)continue;
          const actif=t>=a&&t<=b,r=h*.045;c.fillStyle=actif?'#ffe9b3':'#e6b765';c.shadowColor='#ffcb6b';c.shadowBlur=actif?h*.09:0;
          c.beginPath();c.roundRect(X(a),Y(v)-r,X(b)-X(a),r*2,r);c.fill();c.shadowBlur=0;
        }
        c.strokeStyle='#ffffff40';c.beginPath();c.moveTo(X(t),0);c.lineTo(X(t),h);c.stroke();
        for(let i=1;i<traine.length;i++){c.strokeStyle=traine[i][2]?'#ffc2ea':'#a98bff';c.globalAlpha=i/traine.length;c.lineWidth=h*.028;c.lineCap='round';c.beginPath();c.moveTo(X(traine[i-1][0]),Y(traine[i-1][1]));c.lineTo(X(traine[i][0]),Y(traine[i][1]));c.stroke();}
        c.globalAlpha=1;c.fillStyle='#fff';c.shadowColor='#ff86d2';c.shadowBlur=h*.12;c.beginPath();c.arc(X(t),Y(voix),h*.042,0,7);c.fill();c.shadowBlur=0;
        const ligne=paroles.filter(([a])=>a<=t).at(-1)[1];if(texte.textContent!==ligne)texte.textContent=ligne;
        if(t>=DUREE)conclut();
      });
    }
    function resultat(duo,justesse){
      const mot=justesse>=75?'La salle entière reprend le refrain avec vous !':justesse>=45?'Vous riez autant que vous chantez. C’est ça, un bon karaoké.':'Personne n’a chanté juste, et tout le monde en redemande.';
      host.innerHTML='<div class="atelier at-karaoke"><div class="at-commande">'+portrait(duo)+'<div><strong>Hana et '+duo+' · '+justesse+'\u00a0%</strong><p>'+C.typo(mot)+'</p></div></div></div>';
      vider();bouton('Finir la soirée ensemble',()=>valider({duo,justesse})).focus({preventScroll:true});bouton('Changer de duo',partenaire,false);
    }
    partenaire();
  }

  // --- Le geste oublié · mémoire des mouvements ----------------------------
  const gestes=[['←','Vague','ArrowLeft'],['↓','Racine','ArrowDown'],['↑','Envol','ArrowUp'],['→','Vent','ArrowRight']];
  const series=[[2,0,3],[2,0,3,1],[2,0,3,1,2]];
  function memoire(host,{valider}){
    let serie=0,index=0,ecouteJoueur=false,vivant=true;const minuteries=new Set();
    nettoyage.push(()=>{vivant=false;minuteries.forEach(clearTimeout);});
    const attendre=ms=>new Promise(r=>{const id=setTimeout(()=>{minuteries.delete(id);r();},ms);minuteries.add(id);});
    host.innerHTML='<div class="atelier at-memoire">'+consigne('Ji-won','Montre-moi ce que ta mère t’a appris. Regarde les gestes, puis refais-les dans le même ordre.')+
      '<div class="at-etapes">'+series.map(()=>'<i></i>').join('')+'</div><div class="at-gestes">'+gestes.map(([f,n],i)=>'<button type="button" class="lane-'+i+'" data-geste="'+i+'"><b>'+f+'</b><span>'+n+'</span></button>').join('')+'</div><p class="at-reponse" aria-live="polite"></p></div>';
    const touches=[...host.querySelectorAll('[data-geste]')],reponse=host.querySelector('.at-reponse'),etapes=[...host.querySelectorAll('.at-etapes i')];
    const eclaire=i=>{window.HongdaeAudio?.note?.([330,392,494,587][i],.06,.5);touches[i].classList.add('vif');const id=setTimeout(()=>touches[i].classList.remove('vif'),330);minuteries.add(id);};
    async function montre(texte){
      ecouteJoueur=false;index=0;touches.forEach(b=>{b.disabled=true;});reponse.textContent=texte;await attendre(850);
      for(const g of series[serie]){if(!vivant)return;eclaire(g);await attendre(560);}
      if(!vivant)return;touches.forEach(b=>{b.disabled=false;});ecouteJoueur=true;reponse.textContent='À toi !';
    }
    function joue(i){
      if(!ecouteJoueur||!vivant)return;
      eclaire(i);
      if(series[serie][index]!==i){montre('Presque. Regarde encore une fois…');return;}
      if(++index<series[serie].length)return;
      etapes[serie].classList.add('fait');ecouteJoueur=false;
      if(++serie<series.length)montre('Oui, c’est ça ! La suite…');
      else{reponse.textContent='Le geste est revenu, entier.';attendre(700).then(()=>vivant&&valider({}));}
    }
    touches.forEach((b,i)=>{b.onclick=()=>joue(i);});
    ecoute(document,'keydown',e=>{const i=gestes.findIndex(g=>g[2]===e.key);if(i>=0){e.preventDefault();e.stopPropagation();if(!e.repeat)joue(i);}},true);
    montre('Regarde bien…');
  }

  window.KoreaAteliers={market,restaurant,calligraphie,bouquets,beaute,photo,karaoke,memoire,stop,flou,hauteur,melodie,series,DUREE,boucle};
})();
