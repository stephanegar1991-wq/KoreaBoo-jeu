// New interiors share movement, interaction, depth and exit controls with Hongdae.
window.Venues=(()=>{
  const data={
    furniture:['Ongi Furniture','Jin','Ébéniste','Chaque meuble est fabriqué en petite série. Tu peux regarder les finitions près du canapé.','Bois et tissus','Les coussins sont tissés en lin et les tables en chêne clair.',.63,.32],
    apartments:['Résidence Hongdae','Sora','Gardienne','Tu trouveras les boîtes aux lettres à gauche et les ascenseurs au fond du hall.','Boîtes aux lettres','Chaque appartement a une petite plaque en laiton gravée à son numéro.',.37,.19],
    realty:['Daon Realty','Jiyoon','Agente immobilière','Les studios près de la résidence se libèrent souvent à la rentrée.','Annonces du quartier','Un studio côté parc et un deux-pièces lumineux donnent sur la rue résidentielle.',.71,.26],
    market:['Haru Mart','Jisoo','Caissière','On vient de recevoir des boissons au yuzu.','Rayon frais','Des briques de lait à la banane côtoient les thés glacés.',.87,.245],
    gym:['Core Fit','Taeho','Coach','Pense à bien t’échauffer avant de monter sur les tapis.','Espace cardio','Les tapis font face aux grandes fenêtres du quartier.',.279,.86],
    gosiwon:['Sodam Residence','Minseo','Responsable du goshiwon','Le couloir dessert les chambres. La petite cuisine est commune.','Chambres','Quelques chaussons sont rangés à côté des portes numérotées.',.22,.484],
    pets:['Paw Prints','Jiho','Soigneur','Tu as vu le chat près du jardin ? Je lui laisse toujours de l’eau dehors.','Accessoires','Des harnais colorés, des jouets et des coussins occupent les rayonnages.',.72,.34],
    restaurant:['Jeongdam Table','Eunji','Restauratrice','Installe-toi. Le bouillon mijote depuis ce matin.','Menu','Au menu aujourd’hui, riz, soupe et petits plats de légumes de saison.',.34,.66],
    villa:['Villa en briques','M. Baek','Habitant','Bienvenue dans notre maison. La lumière est très douce ici, en fin de journée.','Salon','Les photos de famille et les livres de M. Baek remplissent le salon.',.65,.32],
    house:['Hanok','Haeun','Habitante','Les panneaux de papier laissent entrer la lumière en douceur.','Boiseries','Les poutres assemblées à la main portent les traces du temps.',.34,.68],
    club:['Moon After Dark','Minho','Barman','La piste est à toi. Le DJ vient de commencer son set.','Carte du bar','La spécialité du Moon est un cocktail sans alcool au raisin et au citron vert.',.29,.15],
    kverse:['K-VERSE','Yeri','Disquaire','Les nouveautés sont arrivées ce matin. Les fans échangent leurs cartes le week-end.','Albums et photocards','Les éditions limitées sont présentées avec leurs cartes et leurs lightsticks.',.63,.27],
    respawn:['RESPAWN','Hyun','Gérant du PC Bang','Les habitués se retrouvent ici pour jouer en équipe après les cours.','Postes de jeu','Les écrans sont réglés pour la compétition. Un casque attend à chaque poste.',.31,.69]
  };
  function create(id,x,street,ko){
    const [name,person,role,line,label,description,n,p]=data[id];
    return {id,name,ko,street,world:x,custom:true,spots:[p,0,0,n],
      room:{npc:{name:person,role,line},props:[{name:label,description,action:'Observer'}]}};
  }
  // Ces deux pièces ont leur propre dessin de nuit : le soleil est peint sur leurs murs et leur sol.
  const nocturnes=['villa','house'],soirs=new Map();
  function nuit(id){
    if(!soirs.has(id))soirs.set(id,Object.assign(new Image(),{src:'assets/rooms/'+id+'-nuit.webp'}));
    return soirs.get(id);
  }
  function load(shop){
    if(nocturnes.includes(shop.id))shop.nuit??=nuit(shop.id);
    if(!shop.image)shop.image=Object.assign(new Image(),{src:'assets/rooms/'+(shop.art||shop.id)+'.webp'});
    return shop.image;
  }
  const nuits=id=>nocturnes.includes(id)?[nuit(id)]:[];
  let fondu;
  function piece(shop,nuit){
    const part=Math.round(nuit*60)/60;
    if(!part)return shop.image;
    if(part===1)return shop.nuit;
    if(fondu?.shop!==shop||fondu.part!==part){
      const toile=fondu?.toile||document.createElement('canvas'),c=toile.getContext('2d');
      toile.width=shop.image.naturalWidth;toile.height=shop.image.naturalHeight;
      c.drawImage(shop.image,0,0);c.globalAlpha=part;c.drawImage(shop.nuit,0,0,toile.width,toile.height);
      fondu={shop,part,toile};
    }
    return fondu.toile;
  }
  // Painted rooms use a 384 x 128 grid. Store the emitting point and
  // spread of each fixture and just the recesses with a view outside.
  // The last list holds small panes, a door or a round mirror (centre and
  // radius), that go dark at night without lighting the room.
  function rig(hue,polish,lights,glass=[],small=[]){
    return {grid:384,hue,sky:'#afdcff',polish,lights,glass,small};
  }
  const rigs={
    furniture:rig('#ffc784',.087,[[86,54,13],[154,40,13],[164,27,19],[291,52,14],[339,74,10],[375,35,13]],[],[[262,20,282,55,280,37,13.4]]),
    apartments:rig('#ffe1ac',.146,[[21,6,16],[76,6,19],[136,25,11],[150,32,12],[324,6,15],[363,6,14]],[[183,5,265,89]]),
    realty:rig('#fff2cd',.126,[[205,15,34],[315,15,32]],[[39,4,152,93]]),
    'local-market':rig('#ebfaff',.16,[[27,4,27],[136,4,27],[235,4,27],[327,30,15,'#ffb078'],[370,30,15,'#ffb078']]),
    gym:rig('#c5e1ff',.061,[[73,24,17],[131,24,15],[166,24,14]],[[198,16,384,78],[137,36,190,75]]),
    gosiwon:rig('#ffe0af',.103,[[50,11,17],[161,11,17],[263,11,17],[365,11,17],[49,56,10],[144,34,11],[202,34,11],[259,34,11],[323,34,11]],[[346,28,380,83]]),
    pets:rig('#ffe6ae',.095,[[162,6,16],[241,6,16],[277,17,14],[324,17,14]],[],[[10,22,33,56]]),
    'local-restaurant':rig('#ff9a54',.126,[[65,10,19],[143,10,19],[224,10,19],[303,30,14,'#ffdb93'],[350,30,14,'#ffdb93']],[[7,27,31,76]]),
    villa:rig('#ffc17a',.106,[[240,76,21,'#ff8b38'],[93,56,12]],[[78,0,184,91],[11,22,34,61]]),
    house:rig('#ffcb7a',.129,[[56,74,14],[342,36,13]],[[138,22,269,75],[111,22,128,75]]),
    club:rig('#ec6ade',.175,[[132,5,20],[178,13,16,'#a5a6ff'],[270,10,18],[296,13,18,'#8ba9ff'],[374,4,19,'#95c8ff']]),
    respawn:rig('#70e8ea',.144,[75,117,185,228,284,328,365].map(x=>[x,56,21])),
    kverse:rig('#ffa6db',.134,[62,96,164,218,276,310,345].map(x=>[x,10,16]))
  };
  // One reusable transmission map for the current interior. Dark ironwork,
  // warm foreground objects and plants screen the windows behind them.
  let transmission;
  function glazing(shop,a,preview=false){
    if(!preview&&transmission?.shop===shop)return transmission.tile;
    const id=shop.id,tile=document.createElement('canvas');
    const scale=preview?1.5:3;
    tile.width=384*scale;tile.height=128*scale;
    const p=tile.getContext('2d'),unit=v=>Math.max(0,Math.min(1,v));
    if(location.protocol==='file:')return null;
    p.drawImage(shop.image,0,0,tile.width,tile.height);
    const im=p.getImageData(0,0,tile.width,tile.height),d=im.data;
    const softBox=(x,y,x0,y0,x1,y1,r)=>unit(.5+Math.min(x-x0,y-y0,x1-x,y1-y)/r);
    const villa=id==='villa',gym=id==='gym',realty=id==='realty';
    for(let i=0;i<d.length;i+=4){
      const x=(i/4%tile.width)/scale,y=Math.floor(i/4/tile.width)/scale;
      const r=d[i],g=d[i+1],b=d[i+2],lum=.25*r+.62*g+.13*b;
      let cover=0;
      for(const rect of [...a.glass,...a.small]){
        let pane=softBox(x,y,...rect,villa&&rect[0]===78?11:3);
        if(rect.length>4)pane*=unit(.5+(rect[6]-Math.hypot(x-rect[4],y-rect[5]))/1.4);
        if(!pane)continue;
        if(gym){
          // Reflected skyline, behind the free weights and the cable pulley.
          pane*=unit((b-r+8)/38)*unit((b-g+13)/31);
          if(x<192)pane*=.72;
        }else if(realty){
          for(const sx of [71,95,120])for(const sy of [28,48])
            pane*=1-softBox(x,y,sx,sy,sx+20,sy+17,1.3);
        }else if(villa&&rect[0]===78){
          const sheer=unit(Math.max(111-x,x-155)/7);
          pane*=1-.56*sheer;
          pane*=1-softBox(x,y,86,48,103,67,5);
          pane*=1-softBox(x,y,89,67,166,96,6);
        }
        cover=Math.max(cover,pane);
      }
      const green=unit((g-b-12)/32)*unit((g-r+18)/30);
      const visible=cover*(.09+.91*unit((lum-27)/78))*(1-.64*green);
      // Compress the painted sun streaks in addition to the ambient layer.
      let stripe=0;
      if(villa){
        if(y>94){
          stripe=unit((lum-171)/91)*unit((y-94)/3)*unit((128-y)/14);
        }else if((x>46&&x<77)||(x>187&&x<222)||x>361){
          stripe=unit((lum-128)/100)*unit((r-g)/41)*(1-green);
        }
      }
      if(id==='house'&&y>95)stripe=.66*unit((lum-146)/100);
      // The blue transmission of glass does not apply to reddish brick.
      const brick=villa&&y<94&&stripe>0;
      d[i]=brick?69:26;d[i+1]=brick?23:39;d[i+2]=brick?8:77;
      d[i+3]=255*Math.max(visible,(brick?.84:.62)*stripe);
    }
    p.putImageData(im,0,0);
    if(!preview)transmission={shop,tile};
    return tile;
  }
  function lighting(id,...args){return ShopInteriors.field(rigs[id],...args);}
  function paint(c,shop,w,h,t,l,cam,view,lens){
    const id=shop.id,a=rigs[id],club=id==='club',screens=id==='respawn';
    const {shaft,halo}=HongdaeWeather;
    const night=shop.nuit?.naturalWidth?0:l.night,cover=l.over*(shop.nuit?.naturalWidth?1-l.night:1);
    RoomDepth.plate(c,night===l.night?shop.image:piece(shop,l.night),w,h,lens);
    c.save();c.scale(w/384,h/128);
    // Windowless rooms receive only a small change near the entrance.
    const shade=night*(1-.38*l.flash)+.34*cover;
    const reach=a.glass.length?348:94;
    const ambient=c.createLinearGradient(0,0,reach,0);
    ambient.addColorStop(0,'#1a2149');ambient.addColorStop(1,a.glass.length?'#26264788':'#26264700');
    c.save();c.globalCompositeOperation='multiply';
    c.globalAlpha=shade*(a.glass.length?.31:.14);c.fillStyle=ambient;c.fillRect(0,0,384,128);
    c.restore();
    halo(c,18,57,51,82,a.sky,.055*l.direct+.072*l.flash);
    if(a.glass.length||a.small.length){
      const mask=glazing(shop,a);
      if(mask){
        c.save();c.globalCompositeOperation='multiply';
        c.globalAlpha=Math.min(.91,.78*night+.29*cover)*(1-.42*l.flash);
        c.drawImage(mask,0,0,384,128);c.restore();
      }
    }
    for(const [x,y,r,b] of a.glass){
      const center=(x+r)/2,span=r-x;
      halo(c,center,(y+b)/2,span*.86,76,'#b4d7ff',.32*l.flash+.063*l.day);
      halo(c,center,60,span,88,'#ffb862',.23*l.gold);
      shaft(c,center,y,42*l.angle,139,span*1.38,'#ffe3ab',.198*l.direct+.085*l.flash);
      halo(c,center+33*l.angle,103,span*.85,14,'#ffe5ac',.166*l.direct);
      if(id==='villa'&&x===78){
        // Attenuate the bands of painted sunlight on wood and masonry.
        c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.52*shade;
        const g=c.createLinearGradient(0,86,0,128);
        g.addColorStop(0,'#1d224800');g.addColorStop(.31,'#292849');g.addColorStop(1,'#24203c91');
        c.fillStyle=g;c.fillRect(0,86,384,42);c.restore();
      }
    }
    for(const [i,[x,y,r,col=a.hue]] of a.lights.entries()){
      const swing=club?Math.sin(t*.84+i)*33:0;
      const flux=(club?.53:screens?.23:.134+.071*l.night+.028*l.over)*(KoreaSigns.isSoft()?.79:1);
      const radius=club?62:r*2.7;
      if(x+radius+35<cam*384/w||x-radius-35>(cam+view)*384/w)continue;
      if(!screens&&y<70)shaft(c,x,y,swing,119-y,radius,col,flux);
      halo(c,x,y,r*1.55,r*1.4,col,flux*(club?.45:.92));
      halo(c,x+swing*.83,101,radius*.61,club?12:9,col,flux*.55);
    }
    c.restore();
    if(!club)return;
    const at=x=>lighting(id,x,w,h,cam,view,l);
    const life=KoreaStreetLife;
    c.save();c.beginPath();c.rect(.8*w,0,.19*w,.52*h);c.clip();
    life.stand(c,'coal',.875*w,.69*h,.40*h,-1,t,at(.875*w),.05*Math.sin(t*5));c.restore();
    for(const [i,key] of ['lilac','olive','rose','denim'].entries()){
      const beat=t*4.8+i*2.7;
      const foot=.823*h;
      const x=lens.project(w*(.43+.094*i)+h*.009*Math.sin(beat),foot);
      life.groove(c,key,x,foot,h*.454,i%2?-1:1,beat,at(x));
    }
  }
  function previewMask(shop){
    const rig=rigs[shop.id];
    return rig.glass.length?glazing(shop,rig,true):null;
  }
  return {create,load,nuits,paint,lighting,previewMask};
})();
