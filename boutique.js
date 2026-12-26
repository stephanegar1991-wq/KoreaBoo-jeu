// Les petits achats de Hana et les cadeaux qu'elle offre à ses amies.
// Les prix et les règles sont dans carnet.js. Ici, les textes, les dessins et la mise en scène.
(() => {
  'use strict';
  const C=window.KoreaCarnet;
  const dessins={
    latte:'<path d="M11 15h22l-2 22a4 4 0 0 1-4 3H17a4 4 0 0 1-4-3z" fill="#fff3e8"/><path d="M33 19h4a5 5 0 0 1 0 11h-5" fill="none" stroke="#fff3e8" stroke-width="3"/><path d="M11 15h22l-.5 6q-5 3-10.500 0t-10.500 0z" fill="#f6b3c6"/><g fill="#e0607f"><circle cx="19" cy="17.500" r="1.500"/><circle cx="25" cy="18" r="1.300"/></g><path d="M18 10q-2-3 0-6M25 10q-2-3 0-6" fill="none" stroke="#fff8" stroke-width="2" stroke-linecap="round"/>',
    gimbap:'<g><circle cx="16" cy="29" r="11" fill="#1f2f2a"/><circle cx="16" cy="29" r="8.500" fill="#fffaf0"/><circle cx="14" cy="27" r="2.600" fill="#f08a3c"/><circle cx="19" cy="28" r="2.500" fill="#5fa35b"/><circle cx="16" cy="32" r="2.500" fill="#ffcf5e"/></g><g><circle cx="33" cy="20" r="11" fill="#1f2f2a"/><circle cx="33" cy="20" r="8.500" fill="#fffaf0"/><circle cx="31" cy="18" r="2.600" fill="#f08a3c"/><circle cx="36" cy="19" r="2.500" fill="#5fa35b"/><circle cx="33" cy="23" r="2.500" fill="#c8443f"/></g>',
    hotteok:'<ellipse cx="24" cy="27" rx="18" ry="13" fill="#b9722f"/><ellipse cx="24" cy="24" rx="18" ry="12" fill="#e9b060"/><ellipse cx="22" cy="22" rx="11" ry="6" fill="#d08b3f"/><path d="M36 28q4 5 1 9" fill="none" stroke="#6b3a24" stroke-width="3.500" stroke-linecap="round"/><g fill="#fff0cf"><circle cx="17" cy="22" r="1.200"/><circle cx="24" cy="20" r="1.200"/><circle cx="27" cy="25" r="1.200"/></g>',
    samgak:'<path d="M24 7q3 0 5 4l13 24q2 5-3 5H9q-5 0-3-5l13-24q2-4 5-4z" fill="#fffaf0"/><path d="M15 25h18v15H15z" fill="#1f3530"/><path d="M21 14h6" stroke="#e7a24f" stroke-width="4" stroke-linecap="round"/>',
    soupe:'<path d="M5 22h38a19 17 0 0 1-38 0z" fill="#3b2f3a"/><ellipse cx="24" cy="22" rx="19" ry="6" fill="#e8b767"/><g fill="#5fa35b"><circle cx="17" cy="22" r="2"/><circle cx="29" cy="20.500" r="1.800"/></g><rect x="22" y="21" width="6" height="3.500" rx="1" fill="#fff6e4"/><circle cx="35" cy="22" r="1.800" fill="#f08a3c"/><path d="M18 12q-2-3 0-6M27 12q-2-3 0-6" fill="none" stroke="#fff8" stroke-width="2" stroke-linecap="round"/>',
    cocktail:'<path d="M9 10h30L26 26v11h7v3H15v-3h7V26z" fill="#e9ddff66" stroke="#f4eaff" stroke-width="1.500"/><path d="M13 14h22l-11 12z" fill="#9a5bd6"/><circle cx="33" cy="10" r="6" fill="#b6df7a"/><circle cx="33" cy="10" r="3.500" fill="#e7f7bf"/><circle cx="21" cy="17" r="2" fill="#d9b8ff"/>',
    cadre:'<rect x="6" y="8" width="36" height="32" rx="2" fill="#a46a3b"/><rect x="10" y="12" width="28" height="24" fill="#bfe0ee"/><circle cx="31" cy="18" r="3.500" fill="#ffe7a3"/><path d="M10 36l10-15 6 8 4-5 8 12z" fill="#5d7f8e"/><path d="M20 21l3.200 4.300-3 1.700-3.200-1.600z" fill="#fff"/><path d="M10 31q8-3 14 0t14-1v6H10z" fill="#ffffffa8"/>',
    cahier:'<rect x="10" y="6" width="28" height="36" rx="3" fill="#7d4fa8"/><rect x="14" y="6" width="24" height="36" rx="2" fill="#a874d4"/><rect x="18" y="13" width="15" height="9" rx="1.500" fill="#fff3e2"/><path d="M21 34q3-7 6-1t6-3" fill="none" stroke="#ffe3b0" stroke-width="2" stroke-linecap="round"/><path d="M8 12h5M8 19h5M8 26h5M8 33h5" stroke="#f4e6ff" stroke-width="2" stroke-linecap="round"/>',
    'porte-cartes':'<rect x="8" y="9" width="32" height="31" rx="4" fill="#ec6fa8"/><path d="M24 9v31" stroke="#c94b87" stroke-width="2"/><rect x="11" y="13" width="10" height="14" rx="1.500" fill="#fff4fa"/><rect x="27" y="13" width="10" height="14" rx="1.500" fill="#fff4fa"/><circle cx="16" cy="19" r="3" fill="#c9a3e8"/><circle cx="32" cy="19" r="3" fill="#ffc37a"/><path d="M32 30l1.500 3 3.300.4-2.400 2.300.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.300 3.300-.4z" fill="#ffe38f"/>',
    jujube:'<rect x="7" y="18" width="34" height="22" rx="3" fill="#9a6236"/><rect x="7" y="13" width="34" height="8" rx="2.500" fill="#b87a46"/><rect x="18" y="24" width="12" height="11" rx="1.500" fill="#fbeed4"/><path d="M21 27h6M21 30h6M22.500 33h3" stroke="#9a3b2d" stroke-width="1.500"/><g fill="#a5322a"><ellipse cx="14" cy="10" rx="4" ry="5"/><ellipse cx="22" cy="8.500" rx="4" ry="5"/></g>',
    couronne:'<circle cx="24" cy="24" r="14" fill="none" stroke="#8a6a44" stroke-width="3.500"/><g fill="#d98a9e"><circle cx="24" cy="9.500" r="4.500"/><circle cx="36" cy="17" r="4"/><circle cx="12" cy="17" r="4"/></g><g fill="#e8c27a"><circle cx="37" cy="29" r="4"/><circle cx="11" cy="29" r="4"/><circle cx="24" cy="38.500" r="4.500"/></g><g fill="#7c9a6b"><circle cx="31" cy="11.500" r="2.500"/><circle cx="17" cy="11.500" r="2.500"/><circle cx="32" cy="36" r="2.500"/><circle cx="16" cy="36" r="2.500"/></g>',
    ecusson:'<path d="M24 5l16 6v13q0 13-16 19Q8 37 8 24V11z" fill="#2f2a4a" stroke="#ffd27d" stroke-width="2" stroke-dasharray="3 2"/><circle cx="24" cy="25" r="10" fill="#f39a3d"/><circle cx="16.500" cy="16.500" r="3" fill="#f39a3d"/><circle cx="31.500" cy="16.500" r="3" fill="#f39a3d"/><path d="M24 15v5M19.500 16l1.500 4M28.500 16L27 20M14.500 25h4M29.500 25h4" stroke="#2b1a20" stroke-width="2" stroke-linecap="round"/><ellipse cx="24" cy="29" rx="5" ry="4" fill="#fff3e2"/><circle cx="20.500" cy="24" r="1.400" fill="#2b1a20"/><circle cx="27.500" cy="24" r="1.400" fill="#2b1a20"/><path d="M24 27.500v2" stroke="#2b1a20" stroke-width="1.500" stroke-linecap="round"/>',
    laits:'<g stroke="#e2b94a" stroke-width="1"><path d="M8 16h8l2 5v18H6V21z" fill="#fff0a8"/><path d="M20 16h8l2 5v18H18V21z" fill="#fff0a8"/><path d="M32 16h8l2 5v18H30V21z" fill="#fff0a8"/></g><g fill="#5fa35b"><rect x="8" y="12" width="8" height="4" rx="1"/><rect x="20" y="12" width="8" height="4" rx="1"/><rect x="32" y="12" width="8" height="4" rx="1"/></g><path d="M5 27h38v7H5z" fill="#f2c13d"/><path d="M19 32q5 1.500 9-3" fill="none" stroke="#7a5312" stroke-width="2" stroke-linecap="round"/>'
  };
  // Le mot du commerçant, et le nom du bouton dans sa conversation.
  const comptoirs={
    cafe:{label:'Commander un café',texte:'Je te le prépare tout de suite ! Attention, c’est chaud.'},
    restaurant:{label:'Commander à manger',texte:'On ne danse pas le ventre vide. Règle de la maison.'},
    market:{label:'Faire une petite course',texte:'Cette fois, c’est ton argent à toi. Prends ton temps !'},
    'local-market':{label:'Acheter quelque chose',texte:'Le micro-ondes est à droite, si tu manges sur place.'},
    'local-restaurant':{label:'Commander à manger',texte:'Attention, le bol est brûlant. Souffle dessus !'},
    club:{label:'Commander à boire',texte:'Sans alcool, comme toute la carte de la semaine. On danse mieux.'},
    photo:{label:'Regarder les cadres',texte:'Celles-là, je les ai prises en me levant très tôt. Ça n’arrive pas souvent.'},
    stationery:{label:'Acheter quelque chose',texte:'Un cahier vide, c’est toujours pour quelqu’un.'},
    kverse:{label:'Acheter quelque chose',texte:'C’est pour toi, ou pour offrir ? Je peux faire un paquet.'},
    flowers:{label:'Acheter quelque chose',texte:'Celles-ci n’ont plus besoin d’eau. Juste d’un bel endroit.'},
    fashion:{label:'Acheter quelque chose',texte:'Il me restait du fil orange. Voilà ce que ça a donné.'}
  };
  // Comment Hana goûte chaque chose. Voir gestes.js.
  const facons={latte:'boit',cocktail:'boit',soupe:'soupe'};
  // Un petit moment après chaque dégustation.
  const moments={
    latte:'La mousse laisse une moustache rose à Hana. Yuna fait semblant de n’avoir rien vu.',
    gimbap:'Hana voulait en garder la moitié pour plus tard. Il n’y a pas eu de plus tard.',
    hotteok:'Le sucre coule sur les doigts de Hana. Elle les essuie en vitesse, l’air de rien.',
    samgak:'Il faut tirer la languette sans déchirer l’algue. Cette fois, Hana y arrive du premier coup.',
    soupe:'Le bol est presque trop grand. Hana le finit quand même. Eunji hoche la tête, satisfaite.',
    cocktail:'C’est violet, frais, un peu acide. Au fond du verre, les lumières de la piste dansent toutes seules.'
  };
  // Le bon cadeau : ce que la personne répond. Ailleurs, un mot gentil met Hana sur la piste, et le cadeau reste dans le sac.
  const mercis={
    'Yuna':[['Une montagne ! J’en cherchais une pour ce mur depuis des semaines.','surprise'],['Je la mets au-dessus de ta table. Comme ça, tu es un peu chez toi ici.','douce'],'Merci, Yuna'],
    'Seo-jin':[['Un cahier ? … Qui t’a parlé des serviettes en papier ?','surprise'],['Tu sais que j’ai perdu trois chorégraphies à la machine à laver ? Merci. Celui-ci, je ne le quitte plus.','rire'],'Avec plaisir'],
    'Na-ri':[['Des ÉTOILES ! Hana ! Il y a des étoiles dessus !','ravie'],['Fini, la boîte à chaussures ! La plus belle page, je la garde pour nous toutes.','emue'],'Je m’en doutais'],
    'Ji-won':[['Du thé au jujube… Il a exactement l’odeur de la cuisine de ma grand-mère.','surprise'],['Reste un peu. On en boit une tasse, et je te raconte la fois où elle a dansé sur la table.','douce'],'Avec plaisir'],
    'So-yeon':[['Elles ont été cueillies à l’aube. Ça se voit à la couleur.','surprise'],['On m’offre souvent des bouquets. Des fleurs qui restent, c’est la première fois.','emue'],'Elles t’attendaient'],
    'Hye-jin':[['Un tigre. … Quelqu’un t’a parlé de quelque chose ?','surprise'],['Bon. Il est trop beau, je le prends. Mais si on te demande, je l’ai gagné à un battle.','timide'],'Je n’ai rien vu'],
    'Yu-jin':[['QUATRE laits à la banane ? Pour moi toute seule ?','ravie'],['Tu viens d’entrer dans ma famille. C’est officiel, il n’y a pas de papier à signer.','rire'],'À la tienne !']
  };
  const pistes={
    cadre:'Quelle belle photo ! Tu as vu le mur vide du Sakura Café ? Yuna serait folle de joie.',
    cahier:'Un cahier ? Moi, je le perdrais. Seo-jin, par contre, note tout sur des serviettes en papier…',
    'porte-cartes':'C’est très mignon ! Mais la reine des photocards, c’est Na-ri. Demande-lui de te montrer sa boîte à chaussures.',
    jujube:'Hum, ça sent bon ! Garde-le pour Ji-won. Elle a pris froid, et elle ne se plaint jamais.',
    couronne:'Elle est magnifique. So-yeon saurait où la mettre, elle. Elle garde toutes les fleurs qu’on lui donne.',
    ecusson:'Un tigre ? Ça irait mieux sur un des blousons de Hye-jin. Ne lui dis pas que ça vient de moi !',
    laits:'Quatre d’un coup ? Offre-les à Yu-jin avant qu’elle ne vide encore le rayon !'
  };
  const icone=id=>'<svg viewBox="0 0 48 48" aria-hidden="true">'+dessins[id]+'</svg>';

  // L'éclair d'énergie du jeu. Dans une phrase affichée, « ⚡ » devient ce dessin : le même partout, sur tous les appareils.
  const eclair='<svg class="eclair" viewBox="0 0 13 20" role="img" aria-label="éclair"><path d="M8.300.8 1.200 11.200h4.500L4 19.200 12 7.900H7.300L10.200.8Z"/></svg>',muet=eclair.replace('role="img" aria-label="éclair"','aria-hidden="true"');
  const enDessin=html=>html.replace(/⚡/g,eclair);
  // Les éclairs pleins, puis les vides.
  const rangee=(n,total)=>muet.repeat(n)+'<i>'+muet.repeat(Math.max(0,total-n))+'</i>';
  const eclairsHtml=n=>'<span class="eclairs" role="img" aria-label="Énergie '+n+' sur '+C.energieMax+'">'+rangee(n,C.energieMax)+'</span>';

  window.KoreaBoutique=({api,carnet,suite,sauve,gains,contexte})=>{
    // 5 : après le festival.
    const jour=()=>carnet.fin?5:api.jour();
    const connue=nom=>api.past(nom==='Yuna'?'cafe':'arcade');
    const bourse=()=>C.bourse(carnet,contexte());
    // Un cadeau n'est en rayon que si Hana a déjà rencontré la personne à qui il fera plaisir.
    const rayon=lieu=>C.articles.filter(a=>a.lieu===lieu&&(!a.ami||connue(a.ami)));
    const etats={offert:'Déjà offert',sac:'Dans ton sac',goute:'Déjà goûté aujourd’hui',repas:'Un repas par jour',encas:'Un encas par jour'};
    // Les éclairs rendus par le dernier plat.
    let recu=0;
    function achete(id){
      if(C.refus(carnet,id,jour(),contexte()))return false;
      const a=C.article(id);if(a.force)recu=C.regagne(carnet,jour(),a.force);
      carnet.achats.push({id,jour:jour(),prix:C.prixDe(carnet,a)});sauve();gains();return true;
    }
    function ouvre(lieu){
      const nom=lieu.room.npc.name,ami=C.prixAmi(carnet,lieu.id);
      api.openSheet(lieu.name,'PETITS ACHATS','<div id="atelier"></div>');api.sheet.classList.add('atelier-ouvert');
      const host=document.querySelector('#atelier');
      function affiche(message=comptoirs[lieu.id].texte){
        const ligne=a=>{
          const non=C.refus(carnet,a.id,jour(),contexte());
          return '<div class="at-article bo-article'+(non==='sac'||non==='offert'?' pris':'')+'" data-article="'+a.id+'">'+icone(a.id)+'<div><strong>'+a.nom+(a.ami?'':(jour()<5?' <span class="bo-energie">'+(C.genre(a)==='repas'?'Repas':'Encas')+' +'+a.force+eclair+'</span>':''))+'</strong><p>'+C.typo(a.texte)+'</p></div>'+
            '<button type="button" data-achat="'+a.id+'"'+(non?' disabled':'')+'>'+(ami?'<s>'+C.typo(C.wons(a.prix))+'</s>':'')+'<b>'+C.typo(C.wons(C.prixDe(carnet,a)))+'</b>'+(non==='cher'?'Pas assez':etats[non]||(a.ami?'Acheter':'Goûter'))+'</button></div>';
        };
        host.innerHTML='<div class="atelier at-boutique"><p class="bo-bourse" aria-live="polite">'+(jour()<5?eclairsHtml(C.eclairs(carnet,jour()))+' ':'')+'<b>'+C.typo(C.wons(bourse()))+'</b></p><p class="at-consigne"><strong>'+nom+'</strong> · '+C.typo(message)+'</p><p class="bo-ami'+(ami?' oui':'')+'">'+(ami?'Prix d’amie : '+nom+' te connaît bien, maintenant.':'Discute un moment avec '+nom+' pour avoir un prix d’amie.')+'</p>'+rayon(lieu.id).map(ligne).join('')+'</div>';
        host.querySelectorAll('[data-achat]').forEach(b=>b.onclick=()=>{
          const a=C.article(b.dataset.achat);
          if(!achete(a.id))return;
          // La monnaie sur le comptoir, puis ce que le commerçant a en main.
          const son=window.HongdaeAudio,service=window.KoreaBanque?.pieces[lieu.id]?.service;son?.touche('pieces');if(service)son?.joue(service,{delai:.5});
          if(a.ami){affiche('Et voilà ! Il est dans ton sac. Tu sais déjà à qui l’offrir ?');document.querySelector('#sheetActions button')?.focus({preventScroll:true});return;}
          api.scene(facons[a.id]||'mange',a.id,()=>api.parle(null,moments[a.id],()=>{api.closeSheet();api.toast(recu?'Énergie +'+recu+' ⚡':jour()<5?'Hana a déjà toute son énergie · Une saveur de plus dans le carnet':'Encore une saveur à noter dans le carnet.');},'Miam !'));
        });
      }
      affiche();api.bouton('Terminer',api.closeSheet);
    }
    // Dans la conversation d'un commerçant.
    const vente=lieu=>comptoirs[lieu.id]&&rayon(lieu.id).length?[[comptoirs[lieu.id].label,()=>ouvre(lieu)]]:[];
    // Dans la conversation d'une amie, tant qu'elle n'a rien reçu.
    const offrir=nom=>connue(nom)&&!carnet.cadeaux.includes(nom)&&C.sac(carnet).length?[['Offrir un cadeau',()=>choisit(nom)]]:[];
    function choisit(nom){
      api.dialogue(null,'Hana ouvre son sac. Qu’est-ce qui ferait plaisir à '+nom+' ?');
      for(const a of C.sac(carnet))api.bouton(a.nom,()=>donne(nom,a));
      api.bouton('Refermer le sac',api.closeSheet,false);
    }
    function donne(nom,a){
      // Hana garde le cadeau s'il convient mieux à quelqu'un d'autre : rien n'est jamais gâché.
      if(a.ami!==nom){api.parle(nom,pistes[a.id],api.closeSheet,'Merci du conseil',{humeur:'sourire'});return;}
      const [debut,fin,label]=mercis[nom];
      // Elle tend le cadeau à deux mains, puis la conversation reprend.
      api.scene('offre',a.id,()=>suite([[nom,...debut],[nom,...fin]],()=>{
        window.HongdaeAudio?.touche('coeur');carnet.cadeaux=C.amis.filter(x=>x===nom||carnet.cadeaux.includes(x));sauve();
        const ferveur=/^Ferveur\D*(\+\d+)/.exec(gains().find(g=>g.startsWith('Ferveur'))||'')?.[1];
        api.closeSheet();api.toast((C.inseparables(carnet,contexte()).includes(nom)?'Inséparables ! '+nom+' peut t’aider à danser':'Ton lien avec '+nom+' se renforce')+(ferveur?' · Ferveur '+ferveur:''));
      },label));
    }
    // Dans le carnet de Hana.
    function carnetHtml(){
      const plein=C.sac(carnet),goutees=C.saveurs(carnet),total=C.articles.filter(a=>!a.ami).length;
      return '<h3>'+(jour()<5?'Porte-monnaie et énergie':'Porte-monnaie')+'</h3><p class="carnet-bourse"><b>'+C.typo(C.wons(bourse()))+'</b>'+(jour()<5?eclairsHtml(C.eclairs(carnet,jour())):'')+'</p>'+
        '<p class="carnet-note">Les commerçants remercient Hana pour son aide. Chaque espresso préparé au Sakura Café lui rapporte aussi un pourboire de '+C.typo(C.wons(C.pourboire))+(carnet.fin?'.':C.typo(' : '+C.pourboiresParJour+' par jour, et ceux qu’elle n’a pas encore pris l’attendent. Offrir ou se régaler : il faudra choisir !'))+(jour()<5?'<br>'+C.typo('S’entraîner ou rendre un service coûte un éclair. Chaque jour, un repas en rend deux et un encas un seul. Une nuit en rend deux, sans dépasser '+C.energieMatin+'. Pendant une danse, chaque éclair rattrape un pas raté.'):'')+'</p>'+
        (plein.length?'<h3>Dans son sac</h3><ul class="carnet-sac">'+plein.map(a=>'<li>'+icone(a.id)+'<span>'+a.nom+'</span></li>').join('')+'</ul>':'')+
        (goutees.length?'<h3>Saveurs · '+goutees.length+' sur '+total+'</h3><ul class="carnet-sac">'+goutees.map(a=>'<li>'+icone(a.id)+'<span>'+a.nom+'</span></li>').join('')+'</ul>':'');
    }
    // Un passant peut mettre Hana sur la piste d'un cadeau qu'elle n'a pas encore.
    const cherche=nom=>C.amis.includes(nom)&&connue(nom)&&!carnet.achats.some(x=>C.article(x.id).ami===nom);
    return {vente,offrir,carnetHtml,cherche,bourse};
  };
  Object.assign(window.KoreaBoutique,{eclairsHtml,eclair,rangee,enDessin,dessins,comptoirs,facons,moments,mercis,pistes});
})();
