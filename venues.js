// Qui habite ou travaille dans chaque pièce, et ce que cette personne dit à Hana. Les salles sont dans salle-*.js.
window.Venues=(()=>{
  const data={
    furniture:['Ongi Furniture','Jin','Ébéniste','Chaque meuble est fabriqué en petite série. Tu peux regarder les finitions près du canapé.'],
    apartments:['Résidence Hongdae','Sora','Gardienne','Tu trouveras les boîtes aux lettres à gauche et les ascenseurs au fond du hall.'],
    realty:['Daon Realty','Jiyoon','Agente immobilière','Les studios près de la résidence se libèrent souvent à la rentrée.'],
    market:['Haru Mart','Jisoo','Caissière','On vient de recevoir des boissons au yuzu.'],
    gym:['Core Fit','Taeho','Coach','Pense à bien t’échauffer avant de monter sur les tapis.'],
    gosiwon:['Sodam Residence','Minseo','Responsable du goshiwon','Le couloir dessert les chambres. La petite cuisine est commune.'],
    pets:['Paw Prints','Jiho','Soigneur','Tu as vu le chat près du jardin ? Je lui laisse toujours de l’eau dehors.'],
    restaurant:['Jeongdam Table','Eunji','Restauratrice','Installe-toi. Le bouillon mijote depuis ce matin.'],
    villa:['Villa en briques','M. Baek','Habitant','Une visite ? Attends, j’arrive à mon pas. La rue est belle, en fin de journée.'],
    house:['Hanok','Haeun','Habitante','J’ai entendu la sonnette. Les panneaux de papier laissent passer tous les bruits de la rue.'],
    club:['Moon After Dark','Minho','Barman','La piste est à toi. Le DJ règle son prochain set.'],
    kverse:['K-VERSE','Yeri','Disquaire','Les nouveautés sont arrivées ce matin. Les fans échangent leurs cartes le week-end.'],
    respawn:['RESPAWN','Hyun','Gérant du PC Bang','Les habitués se retrouvent ici pour jouer en équipe après les cours.']
  };
  // La porte de la chambre de Hana est dans le couloir de Sodam.
  const props={gosiwon:[{name:'Chambre 104',verbe:'Entrer',type:'porte'}]};
  function create(id,x,street,ko){
    const [name,person,role,line]=data[id];
    return {id,name,ko,street,world:x,room:{npc:{name:person,role,line},props:props[id]||[]}};
  }
  return {create};
})();
