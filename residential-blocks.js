// The new facades are separate plates. Measurements on the source art are
// projected to the original street's 580 px threshold and 629 px kerb.
(() => {
  'use strict';
  function block(file,cut,sourceWidth,threshold,kerb,top){
    const ratio=(580-top)/threshold;
    return {image:new Image(),src:'assets/residential/'+file+'.webp',cut,threshold,kerb,top,
      ratio,width:Math.round(sourceWidth*ratio),at:x=>Math.round(x*ratio)};
  }
  const west=block('commerces-ouest-printemps',881,1961,680,722,0);
  const east=block('commerces-est-printemps',1334,1474,862,928,-4);
  const inserts=[west,east];
  // Dream Books et Bloom & Love, avec leurs arbres : un seul dessin entre Sodam et le parc.
  // « debut » : sa place dans la rue. « recul » : les maisons sont poussées vers la droite, pour que la fleuriste
  // touche le parc ; « origine » est le zéro du dessin dans la rue. Les deux noms sont posés par residential-details.js.
  const recul=28;
  const passage={image:new Image(),src:'assets/residential/passage-printemps.webp',cut:881,top:0,ratio:1,recul,
    width:1406,debut:west.cut+west.width,origine:west.cut+west.width+recul,at:x=>x+recul,
    pools:[[215,112,.40],[355,58,.34],[500,112,.40],[1000,112,.40],[1150,58,.34],[1282,96,.38]]};
  const garden=west.width,homes=west.width+east.width;
  // Survey marks only. No handlers, prompts or targets in the interaction system.
  // All positions are in street art pixels, before world scaling. The villa
  // has no proposed access point.
  const places=[
    ['furniture','온기 가구',290,'Ongi Furniture'],['apartments','홍대 레지던스',660,'Résidence Hongdae'],
    ['realty','다온 부동산',west.cut+west.at(298),'Daon Realty'],
    ['market','하루 마트',west.cut+west.at(700),'Haru Mart'],
    ['gym','코어핏',west.cut+west.at(1206),'Core Fit'],
    ['gosiwon','소담 고시원',west.cut+west.at(1693),'Sodam Residence'],
    ['garden','공원',garden+1118],
    ['pets','발자국',garden+east.cut+east.at(518),'Paw Prints'],
    ['restaurant','정담 밥상',garden+east.cut+east.at(1080),'Jeongdam Table'],
    ['villa','벽돌집',homes+1434],['house','한옥',homes+1971]
  ].map(([id,ko,x,en])=>({id,ko,x,en,door:id==='villa'||id==='garden'?null:{x,y:580}}));

  // Composite inside the new strips only. The edges of the original street
  // are always sampled at their original coordinates, including the pavement.
  function streetSurface(c,b,original){
    const {cut,width:w}=b;
    c.save();
    // Preserve the short contact shadows just below the shop thresholds.
    const blend=c.createLinearGradient(0,583,0,599);
    blend.addColorStop(0,'#0000');blend.addColorStop(1,'#000');
    c.globalCompositeOperation='destination-out';c.fillStyle=blend;c.fillRect(0,583,w,46);
    // Lay two native runs of paving. Both ends meet the very next pixel
    // of the existing road. The overlap falls in the middle of the block.
    const join=b===west?1150:b===passage?860:507;
    const floor=document.createElement('canvas');
    floor.width=w;floor.height=144;
    const p=floor.getContext('2d');
    p.drawImage(original,cut,580,join+42,144,0,0,join+42,144);
    p.globalCompositeOperation='destination-out';
    const fade=p.createLinearGradient(join-42,0,join+42,0);
    fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
    p.fillStyle=fade;p.fillRect(join-42,0,84,144);
    p.globalCompositeOperation='destination-over';
    p.drawImage(original,cut-(w-join+42),580,w-join+42,144,join-42,0,w-join+42,144);
    c.globalCompositeOperation='destination-over';c.drawImage(floor,0,580);
    c.restore();
  }

  function skyline(c,b){
    // Recess the cropped foreground maple boughs behind the roof silhouettes.
    const sky=c.createLinearGradient(0,0,0,140);
    sky.addColorStop(0,b===west?'#a9d0fd':'#add2fc');
    sky.addColorStop(.55,b===west?'#b7d8fd':'#b5d6fd');
    sky.addColorStop(1,b===west?'#d1eafe':'#beddfb');
    c.save();c.fillStyle=sky;c.translate(0,b.top);c.scale(b.ratio,b.ratio);
    const silhouettes=b===west?[
      [0,0,455,0,452,74,323,79,252,116,209,152,115,148,0,159],
      [1744,0,1964,0,1964,145,1896,147,1893,83,1879,54,1870,52,1744,45]
    ]:[
      [0,0,368,0,361,27,281,31,278,85,188,89,158,99,113,91,36,117,0,128],
      [1100,0,1478,0,1478,170,1458,156,1449,165,1413,143,1360,135,1291,113,1185,87]
    ];
    for(const shape of silhouettes){
      c.beginPath();c.moveTo(shape[0],shape[1]);
      for(let i=2;i<shape.length;i+=2)c.lineTo(shape[i],shape[i+1]);
      c.closePath();c.fill();
    }
    c.restore();
  }
  // Deux dessins d'arbres se rejoignent sous des touffes de feuilles, prises dans leur propre feuillage.
  // Le hasard est toujours le même : chaque côté du raccord dessine la moitié des mêmes touffes.
  function couture(c,x,source,zone,debut,fin,graine){
    let n=graine;const hasard=()=>(n=n*16807%2147483647)/2147483647;
    for(let y=debut;y<fin;y+=8)for(let i=0;i<3;i++){
      const r=6.5+5.5*hasard(),cx=x+(i<2?(hasard()-.5)*5:(hasard()-.5)*25),cy=y+hasard()*8,tour=hasard()*6.3;
      // Sans zone, chaque touffe copie le feuillage voisin, à sa propre hauteur : fleurs, ombres et branches se suivent.
      const [sx,sy,sw,sh]=zone||[2,cy-1.7*r-7,3.4*r+30,3.4*r+14];
      const u=sx+hasard()*(sw-3.4*r),v=sy+hasard()*(sh-3.4*r),touffe=new Path2D();
      touffe.ellipse(cx,cy,r*.86,r*.74,tour,0,7);
      for(let k=0;k<8;k++){
        const a=tour+k*.785+.3*hasard(),d=r*(.78+.3*hasard()),lx=cx+d*Math.cos(a),ly=cy+d*Math.sin(a)*.9;
        touffe.moveTo(lx,ly);touffe.ellipse(lx,ly,r*.46,r*.2,a+.5,0,7);
      }
      c.save();c.translate(.6,1.8);c.fillStyle='#17301a4a';c.fill(touffe);c.restore();
      c.save();c.clip(touffe);c.drawImage(source,u,v,3.4*r,3.4*r,cx-1.7*r,cy-1.7*r,3.4*r,3.4*r);c.restore();
    }
  }
  const raccords={
    animalerie:(c,x,original)=>couture(c,x,original,[908,122,104,104],114,470,47)
  };
  // Entre Sodam et la librairie, un seul bosquet va d'un mur à l'autre : celui qui sépare les deux boutiques, vu dans
  // l'autre sens. Le bord des deux morceaux de rue tombe au milieu d'un même dessin, il ne peut pas se voir.
  // zero : où tombe le bord gauche de la librairie.
  const lisiere=57;
  function bosquet(c,zero){
    const large=150+recul+lisiere;
    c.save();c.translate(zero,0);c.scale(-1,1);c.drawImage(passage.image,570,0,large,629,-150,0,large,629);c.restore();
  }
  function bosquetSodam(c,w){
    const a=document.createElement('canvas');a.width=lisiere;a.height=599;
    const q=a.getContext('2d');bosquet(q,lisiere+recul);
    // Une ombre légère au pied du mur : les feuilles passent derrière lui, elles ne s'arrêtent pas contre lui.
    const ombre=q.createLinearGradient(0,0,13,0);ombre.addColorStop(0,'#0d1f1c6b');ombre.addColorStop(1,'#0d1f1c00');
    q.fillStyle=ombre;q.fillRect(0,168,13,412);
    // Au-dessus des arbres, le ciel de Sodam devient peu à peu celui de la librairie. En bas, le trottoir reprend.
    q.globalCompositeOperation='destination-out';
    const ciel=q.createLinearGradient(0,0,46,0);ciel.addColorStop(0,'#000');ciel.addColorStop(1,'#0000');q.fillStyle=ciel;q.fillRect(0,0,46,92);
    const sol=q.createLinearGradient(0,583,0,599);sol.addColorStop(0,'#0000');sol.addColorStop(1,'#000');q.fillStyle=sol;q.fillRect(0,583,lisiere,16);
    c.save();c.translate(w-lisiere,0);c.beginPath();
    c.moveTo(0,0);for(const [x,y] of [[lisiere,0],[lisiere,599],[7,599],[7,541],[9,536],[9,526],[4,520],[0,514]])c.lineTo(x,y);
    c.closePath();c.clip();c.drawImage(a,0,0);c.restore();
  }
  // Les deux bords du parc, dessinés sur le grand panorama. À gauche, le toit de la fleuriste déborde devant les arbres.
  function parc(c,original){
    c.drawImage(passage.image,1378,117,12,20,881,117,12,20);
    c.save();c.beginPath();c.rect(881,0,453,580);c.clip();raccords.animalerie(c,1334,original);c.restore();
  }
  // Le ciel de deux dessins n'a jamais tout à fait le même bleu : celui du voisin se fond peu à peu, de x1 vers x0.
  // Une seule colonne de ciel pur suffit, prise au-dessus de ses arbres et de ses fils.
  function cielVoisin(c,source,colonne,pur,x0,x1,zone){
    const large=Math.abs(x1-x0),a=document.createElement('canvas');a.width=large;a.height=pur+30;
    const q=a.getContext('2d');q.drawImage(source,colonne,0,1,pur,0,0,large,pur);q.drawImage(source,colonne,pur-2,1,1,0,pur,large,30);
    q.globalCompositeOperation='destination-out';
    const g=q.createLinearGradient(x0<x1?0:large,0,x0<x1?large:0,0);g.addColorStop(0,'#000');g.addColorStop(.75,'#0000');q.fillStyle=g;q.fillRect(0,0,large,a.height);
    c.save();c.clip(new Path2D(zone));c.drawImage(a,Math.min(x0,x1),0);c.restore();
  }
  function gardenEdges(c,b,original){
    const w=b.width;
    // Feather the new tree line into the existing foliage, retaining the
    // original planter's end stones and the profile of the brick villa.
    function feather(right,size,y,h,mirror){
      c.save();
      const f=c.createLinearGradient(0,0,size,0);
      f.addColorStop(0,'#000');f.addColorStop(1,'#0000');
      if(right){c.translate(w,0);c.scale(-1,1)}
      c.fillStyle=f;c.globalCompositeOperation='destination-out';c.fillRect(0,y,size,h);
      c.globalCompositeOperation='destination-over';
      if(mirror){c.scale(-1,1);c.drawImage(original,b.cut-size,y,size,h,-size,y,size,h)}
      else c.drawImage(original,b.cut,y,size,h,0,y,size,h);
      c.restore();
    }
    if(b===west){
      bosquetSodam(c,w);
    }else{
      cielVoisin(c,original,1330,92,74,0,'M0 0H74V56L50 63L30 68L20 73V97L10 104L0 106Z');
      cielVoisin(c,original,1338,88,w-60,w,'M'+(w-60)+' 0H'+w+'V92H'+(w-60)+'Z');
      raccords.animalerie(c,0,original);
      // Les vrais arbres de la maison de briques dépassent en touffes pleines devant le restaurant, sans voile transparent.
      const large=26,bas=350,a=document.createElement('canvas');a.width=large;a.height=bas;
      const q=a.getContext('2d');let n=83;const hasard=()=>(n=n*16807%2147483647)/2147483647;
      q.fillRect(large-5,0,5,bas);
      for(let y=2;y<bas;y+=5)for(let i=0;i<3;i++){
        const u=hasard()**1.6,r=3.4+3.2*hasard()*(1-u);
        q.beginPath();q.ellipse(large-4-u*(large-11),y+5*hasard(),r*1.3,r*.8,3.1*hasard(),0,7);q.fill();
      }
      q.globalCompositeOperation='source-in';q.drawImage(original,b.cut-large,122,large,bas,0,0,large,bas);
      c.save();c.shadowColor='#14281870';c.shadowBlur=2;c.shadowOffsetX=-1;c.drawImage(a,w-large,122);c.restore();
      feather(true,16,470,110,true);
      c.save();c.beginPath();c.moveTo(0,476);c.lineTo(13,482);c.lineTo(15,501);
      c.lineTo(10,519);c.lineTo(26,532);c.lineTo(32,545);c.lineTo(32,578);
      c.lineTo(0,579);c.closePath();c.clip();
      c.drawImage(original,1334,476,34,104,0,476,34,104);c.restore();
    }
  }

  // Les fils passent derrière les deux maisons et rejoignent ceux des voisins à la même hauteur.
  const ciel=new Path2D('M-28 0H1378V629H-28Z M84 172L148 91H570L632 172V580H84Z M874 118H891V97H1338V118H1378V580H874Z');
  const bois=new Path2D('M-28 0H150V88L84.5 171.5L97.4 173V629H-28Z');
  function paintPassage(c,original){
    const w=passage.width;
    c.save();c.translate(recul,0);
    c.drawImage(passage.image,0,0,w,629);
    c.save();c.clip(bois);bosquet(c,0);c.restore();c.restore();
    streetSurface(c,passage,original);cielVoisin(c,original,884,110,w-39,w,'M0 0H1406V118H0Z');
    c.save();c.translate(recul,0);c.clip(ciel,'evenodd');c.translate(-recul,0);
    [114,117.5,132.5].forEach((y,i)=>{
      c.lineWidth=i?1.05:1.45;c.strokeStyle=i?'#382e2cb8':'#372c2ada';c.beginPath();c.moveTo(0,y);
      for(const [a,b] of [[0,355],[355,1150],[1150,w]])c.quadraticCurveTo((a+b)/2,y+(b-a)*.03,b,y);
      c.stroke();
    });
    c.restore();
  }
  function paint(c,b,original){
    if(b===passage)return paintPassage(c,original);
    const {image,width:w,threshold,kerb,top}=b;
    const sw=image.naturalWidth;
    // Keep windows, signs and doors in the same proportions as their source.
    c.drawImage(image,0,0,sw,threshold,0,top,w,580-top);
    c.drawImage(image,0,threshold,sw,kerb-threshold,0,580,w,49);
    streetSurface(c,b,original);
    skyline(c,b);
    gardenEdges(c,b,original);
    // The power lines meet the two ends of the cut at identical heights.
    const wire=b===west?[114,117.5,132.5]:[96.5,107,117.5,134];
    c.save();
    wire.forEach((y,i)=>{
      c.lineWidth=i===0?1.45:1.05;
      c.strokeStyle=i===0?'#372c2ada':'#382e2cb8';
      c.beginPath();c.moveTo(0,y);
      c.quadraticCurveTo(w*.48,y+24+i*6,w,y);c.stroke();
    });
    c.restore();
  }

  function lighting(c,b,{wash,glazing,down,paving,late}){
    // Work on the native facade grid for exact jambs and mullions.
    c.save();
    c.translate(b.recul||0,b.top);c.scale(b.ratio,b.ratio);
    if(b===passage){
      // Une lampe reste allumée à l'étage de la librairie. En bas, les deux vitrines éclairent leurs livres et leurs bouquets.
      const haut=[[213,286]],vitrine=[[405,508]];
      glazing([[156,197],[204,245],[251,292]],haut,236,250,88,62,late?.12:.74);
      glazing([[419,459],[466,506],[514,554]],haut,480,256,80,58,late?.42:.2);
      for(const x of [262,359,456])wash(x,341,92,27,.5,'#ffe7bd');wash(355,470,300,118,.2);
      glazing([[132,184],[192,240],[247,298]],vitrine,214,452,128,92,.95,'#ffe3b0');
      glazing([[412,467],[474,526],[534,588]],vitrine,500,452,128,92,.95,'#ffe3b0');
      glazing([[323,389]],[[411,521]],356,458,56,92,.92,'#ffe3b0');
      wash(150,540,70,48,.2);wash(592,520,44,48,.22);
      glazing([[942,983],[990,1031],[1039,1079]],[[200,286]],1004,238,86,62,late?.06:.26);
      glazing([[1202,1243],[1251,1290],[1298,1338]],[[200,286]],1272,238,88,64,late?.5:.7);
      for(const x of [1034,1131,1228])wash(x,341,92,27,.48,'#fff0d4');wash(1131,470,280,118,.2);
      glazing([[917,969],[977,1028],[1037,1088]],vitrine,1004,452,126,92,.95,'#ffe9c6');
      glazing([[1211,1274],[1282,1345]],vitrine,1278,452,112,92,.95,'#ffe9c6');
      glazing([[1117,1183]],[[411,549]],1150,470,58,104,.92,'#ffe9c6');
      wash(1044,545,72,46,.3);wash(1276,545,82,46,.3);
    }else if(b===west){
      // Estate agent. Listing cards are backlit through the glass.
      glazing([[110,167],[174,207],[212,243],[251,285],[289,318],[325,367]],
        [[256,288],[294,336],[341,373]],281,309,170,102,.83);
      wash(301,306,25,26,.76,'#ffecb3');
      wash(238,443,219,47,.57,'#fff0c1');
      wash(234,575,184,147,.24);
      glazing([[109,176],[181,249],[264,331]],[[485,505],[522,626]],229,543,188,140,.9);
      glazing([[346,367]],[[485,548]],229,543,188,140,.9);
      glazing([[108,176],[182,248]],[[507,516]],178,503,109,48,.84);
      for(const x of [81,388]){
        wash(x,521,38,77,.53);wash(x,510,11,16,1,'#ffefcc');
      }
      // Shop fascia, refrigerator, display bays and automatic doors.
      glazing([[509,537],[540,615],[621,678],[686,768],[775,819],[824,872]],
        [[233,316],[326,374]],785,295,181,114,.85);
      wash(799,298,29,25,.75,'#ffe9b7');
      wash(677,443,430,59,.76,'#ffedcd');
      for(const x of [494,594,716,801,858])down(x,481,54,30,.82);
      wash(664,562,370,158,.43,'#fffdf7');
      const grocery=[[470,535],[543,624],[635,695],[706,764],[777,838],[846,883]];
      glazing(grocery,[[491,515],[522,669]],633,553,342,216,.98,'#fffefa');
      glazing(grocery.slice(4),[[521,665]],810,574,120,146,.92,'#deeeff');
      wash(495,636,56,52,.28);wash(883,632,46,74,.26);
      // Gym. Daylight tubes above the training floor and entrance.
      const studio=[[1056,1119],[1126,1195],[1202,1269],[1276,1340],[1348,1408]];
      glazing(studio,[[174,248],[255,361],[369,394]],1224,288,287,156,.85,'#cee5ff');
      for(const y of [273,282])wash(1240,y,48,3,.97,'#ecfbff');
      wash(1228,431,198,45,.68,'#dbedff');
      const lobby=[[1002,1044],[1052,1130],[1139,1197],[1215,1267],[1280,1341],[1348,1408]];
      wash(1201,490,242,65,.52,'#d9ebff');
      glazing(lobby,[[473,501],[508,666]],1212,536,322,204,.97,'#deefff');
      wash(1201,490,79,6,1,'#f1faff');wash(1000,617,85,51,.34);
      // Gosiwon. Different rooms are occupied on each floor.
      const rooms=late?[[.11,.7,.09],[.04,.17,.63],[.42,.13,.06]]:
        [[.86,.19,.68],[.28,.77,.13],[.93,.36,.78]];
      for(const [row,y] of [142,264,368].entries()){
        for(const [col,x] of [1527,1654,1779].entries()){
          const strength=rooms[row][col];
          glazing([[x,x+34],[x+40,x+75]],[[y,y+29],[y+34,y+56]],
            x+47,y+35,81,58,strength);
          wash(x+48,y+33,11,12,strength*.76,'#ffeecc');
        }
      }
      wash(1694,459,214,44,.44);
      for(const x of [1604,1784]){
        wash(x,544,41,97,.48);wash(x,527,10,14,.91,'#fff5ce');
      }
      glazing([[1636,1687],[1698,1749]],[[503,519],[533,569],[578,624]],1696,550,120,131,.5,'#ffedcd');
      for(const [i,y] of [651,662,673].entries())wash(1693,y,110,5,.41-i*.07);
      wash(1585,608,75,56,.29);wash(1802,609,79,57,.28);
    }else{
      // Pet supplies. Soft light behind the shelving and the corner balcony.
      const upstairs=[[123,186],[195,284],[293,351],[362,424]];
      glazing(upstairs,[[216,298],[305,341]],303,283,217,131,.77);
      glazing(upstairs,[[434,502]],254,463,201,87,.86);
      glazing([[505,554],[563,624]],[[234,296],[437,506]],565,457,117,107,.8);
      wash(315,281,23,21,.98);wash(264,469,28,27,.91);down(560,209,111,85,.76);
      wash(371,550,371,60,.55,'#f1ffda');
      wash(264,731,279,171,.32);
      glazing([[123,193],[202,330],[342,452]],[[634,710],[718,809]],
        299,700,269,199,.99,'#fff1c8');
      glazing([[480,504],[510,530],[537,558]],[[650,688],[695,735],[742,785]],
        522,714,99,151,.84);
      for(const x of [247,408])wash(x,650,34,13,.9,'#ffefcf');
      wash(622,668,52,98,.68);wash(622,659,13,20,1,'#fff3dc');
      wash(598,788,87,68,.32);wash(122,786,103,71,.34);
      // Family restaurant. Keep timber frames dark and light each paper panel.
      for(const x of [877,1158]){
        glazing([[x,x+50],[x+61,x+121],[x+132,x+180]],[[285,405]],
          x+87,335,163,111,.89);
        wash(x+84,328,26,23,.9,'#ffeccc');
      }
      for(const x of [954,1104,1254])down(x,495,82,114,.94);
      wash(1109,535,302,59,.49);
      for(const x of [826,1397]){
        wash(x,669,68,124,.66);wash(x,639,16,19,1,'#fff3cf');
      }
      for(const x of [849,1165]){
        glazing([[x,x+49],[x+56,x+123],[x+130,x+149]],[[586,626],[633,717],[725,789]],
          x+77,677,171,168,1,'#ffce87');
        wash(x+92,647,42,27,.98,'#fff3c6');
      }
      glazing([[1019,1077],[1085,1140]],[[587,616],[649,832]],1081,694,119,197,.84);
      wash(1271,810,124,80,.23);
    }
    c.restore();
    for(const [x,r,power] of b.pools)paving(b.at(x),579,r,47,power,temperature(b,x));
  }
  west.pools=[[81,57,.22],[193,109,.42],[387,63,.24],[680,189,.57],[838,91,.31],
    [1206,190,.48],[1604,68,.22],[1694,90,.33],[1784,59,.21]];
  east.pools=[[289,144,.49],[524,80,.36],[622,54,.24],[826,51,.25],
    [944,87,.55],[1082,71,.39],[1257,106,.55],[1398,67,.23]];
  function temperature(b,x){
    if(b===west&&x===1206)return '#bad9ff';
    if(b===west&&x===680)return '#fff6e2';
    if(b===east&&x>=826)return '#ffb462';
    return '#ffc586';
  }
  window.ResidentialBlocks={inserts,passage,places,paint,parc,lighting,temperature,addedWidth:homes};
})();
