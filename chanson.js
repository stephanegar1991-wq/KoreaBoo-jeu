// La chanson du Moon Karaoke : ses notes, ses paroles et ses règles. Aucun affichage ici, karaoke.js s'en charge.
// Les notes ont été relevées sur la voix enregistrée : ce que le joueur suit est exactement ce qu'il entend.
(() => {
  'use strict';
  const {abs,min,max,round}=Math;
  // Une pulsation de la musique, et la première. DUREE : la fin du morceau, en secondes.
  const TEMPO=.5172,DEPART=.045,DUREE=30.6,TITRE={ko:'홍대의 밤',sens:'La nuit de Hongdae'};
  // [début, fin, syllabes, prononciation, début de chaque syllabe, courbe de la voix de 0 à 100 tous les dixièmes de seconde].
  // « _ » : une espace entre deux mots.
  const releve=[
    [3.84,5.46,'홍 대 의_밤','hong dae ui bam',[3.84,4.17,4.41,4.64],[19,19,18,18,19,28,40,49,58,68,71,70,70,70,69,70,71,71]],
    [5.94,7.46,'빛 나 는_달','bin na neun dal',[5.94,6.24,6.47,6.74],[18,17,16,17,23,35,48,56,64,69,71,71,71,70,70,70,69]],
    [8.04,9.49,'너 와_나','neo wa na',[8.04,8.47,8.82],[57,56,55,57,62,67,71,74,78,81,82,83,83,83,83,84]],
    [10.04,11.39,'노 래 해','no rae hae',[10.04,10.31,10.58],[54,54,55,54,55,58,64,69,71,71,70,70,71,71,72]],
    [12.4,12.89,'빛 나','bin na',[12.4,12.68],[41,48,53,49,44,43]],
    [12.98,13.84,'빛 나','bin na',[12.98,13.39],[57,54,51,53,55,49,39,35,35,36]],
    [14.22,15.79,'홍 대 의_밤','hong dae ui bam',[14.22,14.49,14.79,15.27],[48,48,50,51,50,55,65,70,70,73,75,71,44,12,8,8,8]],
    [16.27,17.06,'노 래 해','no rae hae',[16.27,16.58,16.82],[35,40,46,55,66,68,58,49,47]],
    [17.32,18.02,'노 래 해','no rae hae',[17.32,17.61,17.8],[43,44,44,42,41,41,41,40]],
    [18.34,19.64,'너 와_나','neo wa na',[18.34,18.62,18.91],[39,43,51,63,75,81,77,71,69,65,59,58,58,55]],
    [20.65,21.12,'빛 나','bin na',[20.65,20.96],[37,40,43,43,41,40]],
    [21.22,22.09,'빛 나','bin na',[21.22,21.55],[50,51,53,54,54,50,46,42,41,41]],
    [22.47,23.99,'우 리 의_밤','u ri ui bam',[22.47,22.8,23.05,23.54],[49,51,52,50,50,55,63,68,68,68,68,66,65,70,76,80]],
    [24.54,25.86,'노 래 해','no rae hae',[24.54,24.85,25.12],[34,39,47,59,66,58,44,37,35,33,32,30,29,29]],
    [26.34,27.94,'내 일 까 지','nae il kka ji',[26.34,26.65,26.89,27.24],[11,14,21,26,26,27,31,32,34,41,47,50,51,53,56,59,60]]
  ];
  const REFRAIN=12;
  // Les lignes à l'écran : les notes qu'elles contiennent, et leur sens en français.
  const lignes=[
    {notes:[0,1],sens:'La nuit de Hongdae, la lune qui brille'},{notes:[2,3],sens:'Toi et moi, on chante'},
    {notes:[4,5,6],sens:'Brille, brille, nuit de Hongdae'},{notes:[7,8,9],sens:'On chante, on chante, toi et moi'},
    {notes:[10,11,12],sens:'Brille, brille, notre nuit'},{notes:[13,14],sens:'On chante, jusqu’à demain'}
  ];
  const partition=releve.map(([debut,fin,mots,lu,quand,courbe],i)=>{
    const sons=lu.split(' '),syllabes=[];
    for(const [n,mot] of mots.split('_').entries())for(const [k,ko] of mot.split(' ').entries())
      syllabes.push({ko,lu:sons[syllabes.length],t:quand[syllabes.length],espace:n>0&&k===0});
    syllabes.forEach((s,k)=>{s.fin=syllabes[k+1]?.t??fin;});
    return {i,debut,fin,syllabes,courbe:courbe.map(v=>v/100),refrain:debut>REFRAIN};
  });
  // La hauteur de la voix à un instant de la note, de 0 à 1.
  function hauteur(n,t){
    const k=max(0,min(n.courbe.length-1,(t-n.debut)/.1)),j=Math.floor(k),a=n.courbe[j],b=n.courbe[min(n.courbe.length-1,j+1)];
    return a+(b-a)*(k-j);
  }

  // --- Les règles -----------------------------------------------------------
  // On appuie quand la note arrive, on garde, on relâche à la fin. Rien ne se perd d'un coup : reprendre au milieu compte encore.
  const parfait=.12,bien=.26,avance=.3,souffle=.24,valeur={parfait:1,bien:.8,lie:.8,tard:.5};
  function creer(){
    const notes=partition.map(n=>({...n,attaque:null,ecart:0,tenue:0,tranches:[],note:0,verdict:null}));
    const d={notes,combo:0,record:0,lune:.1,parfaites:0,appui:false,active:null,t:0};
    // Les deux premières notes pardonnent davantage : on apprend en chantant.
    const marge=(n,x)=>x*(n.i<2?1.5:1);
    const ouverte=(n,t)=>!n.verdict&&t>=n.debut-marge(n,avance)&&t<n.fin-.08;
    d.prochaine=t=>notes.find(n=>!n.verdict&&t<n.fin)||null;
    // Le joueur appuie. Rend les notes finies entre-temps, et celle qu'il attrape s'il y en a une à portée.
    d.appuie=t=>{
      if(d.appui)return null;
      const faites=d.avance(t);d.appui=true;
      const n=notes.find(n=>ouverte(n,t));if(!n)return {faites,note:null};
      d.active=n;
      const premiere=!n.attaque;
      if(premiere){n.ecart=t-n.debut;const e=abs(n.ecart);n.attaque=e<=marge(n,parfait)?'parfait':e<=marge(n,bien)?'bien':'tard';}
      return {faites,note:n,premiere};
    };
    d.lache=t=>{if(!d.appui)return [];const faites=d.avance(t);d.appui=false;d.active=null;return faites;};
    // Vrai quand la voix de Hana s'entend.
    d.chante=t=>{const n=d.active;return !!n&&d.appui&&t>=n.debut-.06&&t<=n.fin;};
    // Le temps passe. Rend les notes qui viennent de se terminer.
    d.avance=t=>{
      const faites=[],avant=d.t;if(t<avant)return faites;d.t=t;
      for(const n of notes){
        if(n.verdict)continue;
        if(n===d.active&&d.appui){
          const a=max(avant,n.debut),b=min(t,n.fin);
          if(b>a){n.tenue+=b-a;const der=n.tranches.at(-1);if(der&&a-der[1]<.02)der[1]=b;else n.tranches.push([a,b]);}
        }
        if(t<n.fin)break;
        const longueur=n.fin-n.debut,part=min(1,n.tenue/(longueur-min(souffle,longueur*.35)));
        n.note=n.attaque&&n.tenue>0?round(100*(.4*valeur[n.attaque]+.6*part)):0;
        // Une voix tenue jusqu'au bout reste belle, même partie un peu tôt ou un peu tard.
        n.verdict=n.note>=90?'parfait':n.note>=70?'super':n.note>=40?'bien':'rate';
        if(n.verdict==='parfait')d.parfaites++;
        if(n.verdict==='rate'){d.combo=0;d.lune=max(.05,d.lune-.06);}
        else{d.combo++;d.record=max(d.record,d.combo);d.lune=min(1,d.lune+.085*n.note/100);}
        // Deux notes collées se chantent d'un seul souffle. Sinon, la suivante demande un nouveau geste.
        if(d.active===n){
          const suite=notes[n.i+1];d.active=null;
          if(d.appui&&suite&&suite.debut-n.fin<.12){d.active=suite;suite.attaque='lie';}
        }
        faites.push(n);
      }
      return faites;
    };
    d.finies=()=>notes.filter(n=>n.verdict);
    // La justesse compte ce qui a été chanté, sur la moitié de la chanson au moins : trois lunes ne se gagnent pas en quatre notes.
    // Moins de quatre notes : l'amie a fait le travail.
    d.justesse=()=>{const l=d.finies();return l.length<4?0:round(l.reduce((s,n)=>s+n.note,0)/max(l.length,Math.ceil(notes.length/2)));};
    return d;
  }
  // Une à trois lunes pour le résultat.
  const lunes=justesse=>justesse>=85?3:justesse>=60?2:1;
  window.KoreaChanson={TEMPO,DEPART,DUREE,REFRAIN,TITRE,partition,lignes,hauteur,creer,lunes};
})();
