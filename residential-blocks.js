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
  // Dream Books et Bloom & Love : un seul dessin entre Sodam et l’entrée du parc.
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

  // Les maisons sont découpées : derrière elles, on voit le vrai parc et le vrai ciel, peints par parc-rue.js.
  function paint(c,b,original){
    const {image,width:w,threshold,kerb,top}=b;
    if(b===passage)c.drawImage(image,recul,0,w,629);
    else{
      // Keep windows, signs and doors in the same proportions as their source.
      const sw=image.naturalWidth;
      c.drawImage(image,0,0,sw,threshold,0,top,w,580-top);
      c.drawImage(image,0,threshold,sw,kerb-threshold,0,580,w,49);
    }
    streetSurface(c,b,original);
  }
  // Le toit de la fleuriste déborde un peu devant l'entrée du parc : ce petit bout appartient au dessin voisin.
  const auvent=c=>c.drawImage(passage.image,1378,117,12,20,881,117,12,20);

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
  window.ResidentialBlocks={inserts,passage,places,paint,auvent,lighting,temperature,addedWidth:homes};
})();
