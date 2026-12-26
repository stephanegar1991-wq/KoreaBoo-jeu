// Récits illustrés plein écran : le prologue de Hana et le lendemain du festival.
// Le texte du prologue est celui du découpage V6. Chaque écran avance quand le joueur le décide.
(() => {
  'use strict';
  const prologue=[
    {image:'prologue/01',alt:'Hongdae à la tombée du jour',texte:['Ce soir, à Hongdae, tout le monde attend la tombée de la nuit.','Hana Moon aussi.','Cela ne lui était pas arrivé depuis des années.']},
    {image:'prologue/02',alt:'Le campement',texte:['Adolescente, Hana partit camper avec son petit ami en Corée du Sud, au pied d’une montagne qu’on disait maudite.']},
    {image:'prologue/03',alt:'La fuite',texte:['À la nuit tombée, un ours affolé fonça sur leur tente.','Dans leur fuite, ils se perdirent de vue.']},
    {image:'prologue/04',alt:'La voix',texte:['Hana erra plusieurs jours en forêt, sans réseau.','Puis elle entendit une voix familière l’appeler.']},
    {image:'prologue/05',alt:'L’autre bord',texte:['Son petit ami lui tendait la main, de l’autre côté d’une crevasse.','Il lui demanda de sauter. Il la rattraperait par le bras.','Hana hésita.','Mais elle lui faisait confiance.']},
    {image:'prologue/06',alt:'Les mains',texte:['Elle prit son élan et sauta.','Sa main traversa celle du garçon.','Et tout devint noir.']},
    {image:'prologue/07',alt:'Au fond du ravin',texte:['Au fond du ravin, Hana reprit connaissance. Grièvement blessée, elle ouvrit à peine les yeux.','Tout près d’elle gisait le corps sans vie de son petit ami.','La chute lui avait brisé la mâchoire. Aucun son ne sortit de sa bouche béante.']},
    {image:'prologue/08',alt:'Le marché',texte:['Un fantôme au visage lisse, sans yeux, sans nez, sans bouche, se pencha sur elle.','Il s’appelait Dalgyal Gwishin.','Il lui proposa un marché. Si elle le servait, il lui sauverait la vie et lui rendrait son visage.','Hana accepta d’un clignement de paupières.']},
    {image:'prologue/09',alt:'Le premier matin',texte:['À l’aube, Hana contempla son reflet dans un ruisseau.','Ses blessures avaient disparu.']},
    {image:'prologue/10',alt:'Le premier soir',texte:['Au crépuscule, elle y retourna.','Le monstre dans l’eau leva la main en même temps qu’elle.','Désormais, chaque soir, Hana dissimulerait son visage derrière un masque rouge.']},
    {image:'prologue/11',alt:'Les années auprès de Dalgyal',texte:['Prisonnier de sa montagne, Dalgyal ne pouvait rien toucher. Il avait besoin des mains de Hana.','Il lui enseigna la magie et l’art de tracer des talismans coréens, les Bujeok.','Des années durant, elle déroba des objets et accomplit d’étranges rituels pour lui.','Leur pacte lui permettait de rendre à Hana son visage chaque matin, où qu’elle soit.','Tant qu’elle lui obéissait.']},
    {image:'prologue/12',alt:'Les trois pierres',texte:['Un jour, Dalgyal lui demanda de dérober trois Aetherystals.','Ces pierres renfermaient une énergie utilisée en magie comme dans les technologies modernes.','Celles qu’il voulait comptaient parmi les plus rares au monde.','Une noire, une verte et une blanche.']},
    {image:'prologue/13',alt:'La base de l’AFROS',texte:['Au Burkina Faso, Hana s’infiltra dans une base militaire de l’AFROS.','Sira Bayala, une jeune Burkinabè, y étudiait l’Aetherystal verte, placée au centre d’un rituel magique.']},
    {image:'prologue/14',alt:'L’instant propice',texte:['Dès que la pierre fut sans surveillance, Hana s’en empara.','Quand Sira revint, il était trop tard.']},
    {image:'prologue/15',alt:'La faux de l’Ankou',texte:['Hana se rendit ensuite en Breizh, un pays indépendant de l’ouest de l’Europe.','Sur l’île d’Ouessant, elle affronta Warok Konomor, le porteur de la faux de l’Ankou.']},
    {image:'prologue/16',alt:'Le piège',texte:['À chaque coup de faux, Hana reculait.','Puis les trois Bujeok qu’elle avait disposés autour de Warok s’illuminèrent.','Il était pris au piège.']},
    {image:'prologue/17',alt:'L’extraction',texte:['Hana accomplit le rituel et, lentement, retira l’Aetherystal noire du corps de Warok.']},
    {image:'prologue/18',alt:'L’hésitation',texte:['Il tomba à genoux et la supplia de lui rendre la pierre.','Hana hésita.','Puis elle disparut dans la nuit.']},
    {image:'prologue/19',alt:'La résidence de Séoul',texte:['En Corée, Hana remit les deux premières Aetherystals à Dalgyal.','Puis, juste avant le coucher du soleil, elle déroba la blanche dans la résidence d’une famille influente de Séoul.']},
    {image:'prologue/20',alt:'La vitrine',texte:['Hana sortit son masque rouge.','Dans la vitrine d’une supérette, elle aperçut son reflet.','La nuit était tombée.','Elle ne s’était pas transformée en monstre.']},
    {image:'prologue/21',alt:'Minuit',texte:['Une heure passa. Puis deux.','À minuit, elle sourit à son reflet.','Les larmes aux yeux, Hana serra l’Aetherystal blanche.','La pierre lui permettait de rester humaine, même la nuit. Elle n’avait plus besoin de Dalgyal.','Elle ne retournerait jamais dans cette montagne.']},
    {image:'prologue/22',alt:'Une chambre à Hongdae',texte:['À Hongdae, dans sa nouvelle chambre, Hana rangea sa cape et ses Bujeok.','Elle voulait une vie ordinaire.']},
    {image:'prologue/22',cadre:[2.4,'100%','30%'],alt:'Hongdae depuis la fenêtre de Hana',texte:['Les cerisiers de Séoul sont en fleurs.','Aujourd’hui, Hongdae fête le printemps.']},
    {image:'prologue/23',alt:'Le tiroir',texte:['Avant de sortir, Hana effleure le masque rouge dans le tiroir de l’entrée.','Elle prend ses clés et referme le tiroir.']},
    {image:'prologue/24',alt:'La guirlande',texte:['Devant le Sakura Café, Hana aide une jeune femme à suspendre une guirlande de lanternes.','La jeune femme s’appelle Yuna. Il lui manque des bénévoles pour le festival.','Elle demande à Hana jusqu’à quelle heure elle peut rester.']},
    {image:'prologue/01',cadre:[1.7,'99%','15%'],alt:'Le sourire de Hana',texte:['Hana lève les yeux vers le ciel.','Le soleil vient de disparaître derrière les bâtiments.','Elle sourit.','Pour la première fois depuis des années, elle n’a pas peur de la nuit.','Elle restera jusqu’à la fin.']},
    {carton:true,texte:['Trois jours plus tôt…']}
  ];
  // Mise en scène du vol. L'inconnue n'est pas nommée.
  const lendemain=[
    {image:'prologue/01',alt:'Le festival de Hongdae, tard dans la nuit',texte:['Hana est restée jusqu’à la fin.','Jusqu’à la dernière chanson, jusqu’à la dernière lanterne.']},
    {image:'prologue/24',alt:'Hana et Yuna devant le Sakura Café',texte:['Le lendemain matin, elle aide Yuna à décrocher les guirlandes.','Sa vie ordinaire a commencé.']},
    {image:'prologue/lendemain',alt:'La rue de Hongdae le matin',texte:['Au milieu des passants, une inconnue s’arrête.','Elle regarde Hana comme si elle la cherchait depuis très longtemps.']},
    {image:'prologue/lendemain',sombre:true,cadre:[1.7,'62%','85%'],alt:'La rue de Hongdae, assombrie',texte:['L’inconnue hésite.','Une épaule heurte celle de Hana. Un « pardon », à peine audible.','Quand Hana se retourne, il n’y a plus personne.']},
    {image:'prologue/20',alt:'Hana face à son reflet, la nuit',texte:['Le soir tombe sur Hongdae.','Hana n’y prête plus attention. Elle n’a plus peur de la nuit.','Puis son reflet cesse de lui ressembler.']},
    {carton:true,texte:['Elle fouille son sac. Ses poches. Son sac, encore.','La pierre blanche a disparu.']},
    {image:'prologue/23',sombre:true,alt:'Le masque rouge dans le tiroir de l’entrée',texte:['Dans le tiroir de l’entrée, le masque rouge l’attendait.']},
    {carton:true,titre:true,texte:['Fin du chapitre 1','Le festival des chamans']}
  ];

  let actif=null;
  const calme=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const source=d=>'assets/'+d.image+'.webp';
  // L'image suivante passe avant le décor de la rue, qui peut encore se télécharger derrière le récit.
  function precharge(d){
    if(!d?.image)return Promise.resolve();
    const img=new Image();img.fetchPriority='high';img.src=source(d);return img.decode().catch(()=>{});
  }
  function jouer({diapos,nom,fin}){
    actif?.();
    const avant=document.activeElement,ecran=document.createElement('section');
    ecran.className='recit';ecran.setAttribute('role','dialog');ecran.setAttribute('aria-modal','true');ecran.setAttribute('aria-label',nom);
    ecran.innerHTML='<div class="recit-vues"></div><div class="recit-voile"></div><div class="recit-texte" aria-live="polite"></div><div class="recit-commandes"><button type="button" data-recit="retour">Retour</button><div class="recit-avance" aria-hidden="true"><i></i></div><button type="button" data-recit="passer">Passer</button><button type="button" class="primary" data-recit="suite">Continuer</button></div>';
    document.body.appendChild(ecran);
    const vues=ecran.querySelector('.recit-vues'),texte=ecran.querySelector('.recit-texte'),jauge=ecran.querySelector('.recit-avance i');
    const retour=ecran.querySelector('[data-recit="retour"]'),suite=ecran.querySelector('[data-recit="suite"]');
    let index=-1,visibles=0;
    const minuteries=new Set();
    const prechauffe=i=>precharge(diapos[i]);
    function revele(tout){
      const lignes=[...texte.children];
      if(tout){minuteries.forEach(clearTimeout);minuteries.clear();visibles=lignes.length;lignes.forEach(p=>p.classList.add('vu'));return;}
      lignes.forEach((p,i)=>{
        const montre=()=>{p.classList.add('vu');visibles=Math.max(visibles,i+1);};
        if(!i||calme?.matches)montre();else{const id=setTimeout(()=>{minuteries.delete(id);montre();},i*1050);minuteries.add(id);}
      });
    }
    function affiche(i){
      if(index>=0)window.HongdaeAudio?.touche?.('page');
      minuteries.forEach(clearTimeout);minuteries.clear();
      const d=diapos[i],precedente=diapos[index];index=i;visibles=0;
      const vue=document.createElement('div');vue.className='recit-vue'+(d.sombre?' sombre':'')+(d.carton?' carton':'');
      if(d.image){
        const cadre=document.createElement('div'),img=document.createElement('img');
        const [k,x,y]=d.cadre||[1,'50%','35%'];
        cadre.style.cssText='transform:scale('+k+');transform-origin:'+x+' '+y;img.style.objectPosition=x+' '+y;
        img.alt=d.alt||'';img.draggable=false;img.fetchPriority='high';img.src=source(d);cadre.appendChild(img);vue.appendChild(cadre);
      }
      const anciennes=[...vues.children];vues.appendChild(vue);
      const pose=()=>{vue.classList.add('vu');setTimeout(()=>anciennes.forEach(v=>v.remove()),precedente&&!calme?.matches?900:0);};
      const img=vue.querySelector('img');
      if(img)Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,2500))]).then(()=>requestAnimationFrame(pose));else requestAnimationFrame(pose);
      ecran.classList.toggle('est-carton',!!d.carton);ecran.classList.toggle('est-titre',!!d.titre);
      texte.replaceChildren(...d.texte.map(ligne=>{const p=document.createElement('p');p.textContent=window.KoreaCarnet?.typo(ligne)??ligne;return p;}));
      jauge.style.width=(i+1)/diapos.length*100+'%';retour.disabled=!i;
      suite.textContent=i===diapos.length-1?'Commencer':'Continuer';if(i===diapos.length-1&&d.titre)suite.textContent='Terminer';
      requestAnimationFrame(()=>revele(false));prechauffe(i+1);
    }
    function avance(){
      if(visibles<texte.children.length){revele(true);return;}
      if(index+1<diapos.length)affiche(index+1);else termine();
    }
    function termine(){ferme();fin?.();}
    function touche(e){
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='Tab'){
        // Le focus reste dans le récit tant qu'il est ouvert.
        const boutons=[...ecran.querySelectorAll('button:not(:disabled)')],i=boutons.indexOf(document.activeElement);
        e.preventDefault();boutons[(i+(e.shiftKey?-1:1)+boutons.length)%boutons.length].focus();
      }else if(e.key==='Escape'){e.preventDefault();if(!e.repeat)termine();}
      else if(e.key==='ArrowRight'||((e.key==='Enter'||e.key===' ')&&!document.activeElement?.matches?.('.recit button:not([data-recit="suite"])'))){e.preventDefault();if(!e.repeat)avance();}
      else if(e.key==='ArrowLeft'){e.preventDefault();if(index)affiche(index-1);}
      e.stopImmediatePropagation();
    }
    const relache=e=>{if((e.key==='Enter'||e.key===' ')&&document.activeElement===suite)e.preventDefault();e.stopImmediatePropagation();};
    function ferme(){
      minuteries.forEach(clearTimeout);window.removeEventListener('keydown',touche,true);window.removeEventListener('keyup',relache,true);
      ecran.remove();actif=null;if(avant?.isConnected&&avant.offsetParent)avant.focus?.({preventScroll:true});
    }
    ecran.addEventListener('click',e=>{
      const action=e.target.closest('[data-recit]')?.dataset.recit;
      if(action==='passer')termine();else if(action==='retour'){if(index)affiche(index-1);}else avance();
    });
    window.addEventListener('keydown',touche,true);window.addEventListener('keyup',relache,true);
    actif=ferme;affiche(0);suite.focus({preventScroll:true});
  }
  window.KoreaRecit={prologue,lendemain,jouer,precharge,get actif(){return !!actif;}};
})();
