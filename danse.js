// Règles de la danse : les pas, les points, les éclairs d'énergie et l'aide des amies.
// Aucun affichage ici. studio.js s'en sert à l'entraînement et sur la scène du festival.
(() => {
  'use strict';
  const temps=[2.42,3.39,4.35,5.32,6.29,7.26,8.22,9.19,10.16,11.13,12.1,13.06,14.03,15.35,16.21,16.93,17.90,18.87,19.84,20.81,21.77,22.74,23.70,24.68,25.64,26.61,27.58,28.54,29.26];
  const couloirs=[0,1,2,3,2,1,0,3,0,2,1,3,1,2,0,0,3,2,1,0,3,3,2,1,0,2,1,3,0];
  // debut : les premiers pas, montrés par Seo-jin. fin : les derniers, où So-yeon suit Hana. doubles : les pas « étoile » de Na-ri.
  // milieu : le passage du solo, pour Hye-jin. refrain : la figure de Yu-jin.
  const debut=10,fin=19,doubles=[11,22],milieu=[13.4,18.2],refrain=18.45;
  // rattrape : ce que vaut un pas sauvé par un éclair d'énergie. cri : par Yuna, qui en sauve deux. figure : les points de Yu-jin.
  const valeurs={rattrape:65,cri:100,cris:2,figure:200,soutien:85};
  const total=temps.length*100;
  const note=ecart=>ecart<=.05?100:ecart<=.10?85:ecart<=.16?65:40;

  function creer({marge=.22,aides=[],eclairs=0}={}){
    const avec=nom=>aides.includes(nom);
    const pas=temps.map((at,i)=>({i,at,lane:couloirs[i],status:null,double:avec('Na-ri')&&doubles.includes(i)}));
    const d={pas,score:0,combo:0,best:0,perfect:0,good:0,miss:0,eclairs,sauves:0,apports:{},suivi:null};
    let cris=avec('Yuna')?valeurs.cris:0,figure=!avec('Yu-jin');
    const reussis=()=>d.perfect+d.good;
    const doux=n=>(avec('So-yeon')&&n.i>=fin)||d.suivi===n;
    const portee=n=>marge*(doux(n)?1.5:1);
    const montre=n=>avec('Seo-jin')&&n.i<debut;
    const ajoute=(points,qui)=>{d.score+=points;if(qui&&points)d.apports[qui]=(d.apports[qui]||0)+points;};
    // Hana appuie sur une flèche. Rien si aucun pas n'est assez proche.
    d.frappe=(lane,t)=>{
      const n=pas.filter(n=>n.status===null&&n.lane===lane).sort((a,b)=>Math.abs(a.at-t)-Math.abs(b.at-t))[0];
      if(!n||Math.abs(n.at-t)>portee(n)){d.combo=0;return null;}
      const ecart=Math.abs(n.at-t),base=note(ecart);let aide=null;
      const gagne=(points,qui)=>{if(points>0){ajoute(points,qui);aide=qui;}};
      ajoute(base);
      if(d.suivi===n)gagne(100-base,'Ji-won');
      else if(montre(n))gagne(valeurs.soutien-base,'Seo-jin');
      else if(avec('So-yeon')&&n.i>=fin)gagne(valeurs.soutien-base,'So-yeon');
      if(avec('Hye-jin')&&n.at>=milieu[0]&&n.at<=milieu[1]&&ecart<=.10)gagne(50,'Hye-jin');
      if(n.double)gagne(Math.max(base,valeurs.soutien),'Na-ri');
      if(d.suivi===n)d.suivi=null;
      n.status='hit';d.combo++;d.best=Math.max(d.best,d.combo);if(ecart<=.10)d.perfect++;else d.good++;
      return {pas:n,ecart,aide};
    };
    // Le temps passe : les pas oubliés sont perdus, ou rattrapés. Le premier l'est toujours, les suivants se méritent par un pas réussi.
    d.avance=t=>{
      const faits=[];
      if(!figure&&t>=refrain){figure=true;if(reussis()){ajoute(valeurs.figure,'Yu-jin');faits.push('Yu-jin');}}
      for(const n of pas){
        if(n.status!==null||t<=n.at+portee(n))continue;
        const possible=reussis()>=d.sauves;
        if(possible&&cris){cris--;d.sauves++;n.status='sauve';ajoute(valeurs.cri,'Yuna');faits.push('Yuna');}
        else if(possible&&d.eclairs){d.eclairs--;d.sauves++;n.status='sauve';ajoute(valeurs.rattrape,'eclairs');faits.push('eclair');}
        else{n.status='miss';d.miss++;d.combo=0;faits.push('rate');}
        d.suivi=avec('Ji-won')?pas.find(x=>x.status===null)||null:null;
      }
      return faits;
    };
    d.montre=montre;d.doux=doux;
    d.precision=()=>Math.min(100,Math.round(d.score/total*100));
    return d;
  }
  window.KoreaDanse={temps,couloirs,total,refrain,valeurs,creer};
})();
