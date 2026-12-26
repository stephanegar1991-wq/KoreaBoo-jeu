// Local paint passes only. Native plate coordinates keep the shop signs,
// street furniture and shadows together through camera motion and resizing.
(() => {
  'use strict';
  const props=new Image(),letters=new Image(),lobby=new Image(),enseignes=new Image();
  function resources(){
    if(!props.src)props.src='assets/residential/mobilier-printemps.webp';
    if(!letters.src)letters.src='assets/residential/lettrage.webp';
    if(!lobby.src)lobby.src='assets/rooms/gosiwon.webp';
    if(!enseignes.src)enseignes.src='assets/residential/enseignes.webp';
    return [props,letters,lobby,enseignes];
  }
  const sprites=[
    [19,75,459,375],[525,106,499,351],[1114,78,357,382],
    [17,614,481,344],[563,522,401,470],[1039,572,493,406]
  ];
  function dress(c,panel,source){
    const base=!panel.src,west=panel===ResidentialBlocks.inserts[0];
    const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)};
    function ramp(x,y,w,h,...colors){
      const g=c.createLinearGradient(x,y,x+w,y+h);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    function line(path,color,size=1){
      c.strokeStyle=color;c.lineWidth=size;c.stroke(new Path2D(path));
    }
    function ellipse(x,y,w,h,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
    }
    function shade(x,y,w,h,alpha=.64){
      c.save();c.translate(x,y);c.scale(w,h);
      const g=c.createRadialGradient(0,0,0,.1,0,0,1);
      g.addColorStop(0,'#1c1122');g.addColorStop(.58,'#291622a0');g.addColorStop(1,'#29162200');
      c.globalAlpha=alpha;rect(-1,-1,2,2,g);c.restore();
    }
    function item(id,x,y,w,h=w*sprites[id][3]/sprites[id][2]){
      if(id!==2)shade(x-2,y-1,w*.6,w*.063,.82);
      c.drawImage(props,...sprites[id],x-w/2,y-h,w,h);
    }
    // Borrow one bare length of the existing fascia, retaining its trim,
    // raised pictogram and the leaves hanging in front of the shop.
    function fascia(row,x,y,w,h,sx,sw,cx,cy,scale=1){
      c.drawImage(source,sx,y,sw,h,x,y,w,h);
      c.drawImage(letters,0,row*152,720,152,cx-180*scale,cy-38*scale,360*scale,76*scale);
    }
    // Les noms dessinés par Tests/enseignes-rue.cjs, trois fois plus grands que dans la rue.
    const nom=(ligne,haut,x,y)=>c.drawImage(enseignes,0,(ligne-haut/2)*3,1080,haut*3,x-180,y-haut/2,360,haut);
    const plaque=(ligne,x,y)=>c.drawImage(enseignes,(ligne-24)*3,360,144,60,x-24,y-10,48,20);
    function plate(x,y,n,k=1){
      c.save();c.translate(x,y);c.scale(k,k);
      rect(-1,1,29,19,'#2c1917a0');rect(0,0,28,18,'#e1cfaa');
      rect(.9,.9,26.2,16.2,ramp(0,0,0,17,'#45647c','#172d4c'));
      rect(5,3,18,.8,'#d7e5dfaf');c.fillStyle='#fffae7';c.font='bold 11px Arial';
      c.textAlign='center';c.fillText(n,14,14.7);c.restore();
    }
    function intercom(x,y,k=1){
      c.save();c.translate(x,y);c.scale(k,k);
      rect(-1,1,17,30,'#2217259e');rect(0,0,15,28,ramp(0,0,15,20,'#806f62','#d6bd9a','#72605a'));
      rect(2,3,11,8,'#332c32');ellipse(7,7,2,2,'#0e1221');ellipse(6.6,6.2,.8,.8,'#adc6ce');
      for(let i=0;i<3;i++)rect(4,14+i*1.6,7,.7,'#534233');
      rect(4,21,7,3,'#493528');rect(5,21,5,1.3,'#f9e6d1');c.restore();
    }
    function mail(x,y,cols,rows){
      rect(x-2,y,cols*22+4,rows*13+3,'#23161cb3');
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const a=x+i*22,b=y+j*13;
        rect(a,b,21.5,12.5,ramp(a,b,0,13,'#c8af90','#957d69','#6a564c'));
        rect(a+2,b+2,17,2,'#40302a');rect(a+3,b+6,10,3,'#e5d3b9');
        ellipse(a+17,b+8,1.2,1.2,'#36282c');
      }
    }
    function porchLamp(x,y){
      c.save();c.translate(x,y);
      const light=c.createRadialGradient(0,0,3,0,0,38);
      light.addColorStop(0,'#ffde8d88');light.addColorStop(1,'#ffab4900');
      rect(-38,-38,76,76,light);
      rect(-6,-12,12,24,'#403535');
      rect(-4,-9,8,18,ramp(-4,0,8,0,'#ffac51','#fff9c6','#e69744'));
      for(const row of [-7,6])rect(-6,row,12,1.4,'#653c2d');
      c.restore();
    }
    function bollard(x,y){
      shade(x-5,y,16,3);rect(x-4,y-42,8,41,ramp(x-4,y,8,0,'#211d26','#65534c','#302937','#957860','#3e302e'));
      ellipse(x,y-42,4,1.5,'#c3a989');ellipse(x,y-41,4,1.3,'#574436');
      rect(x-4,y-35,8,3,'#f6c575');rect(x-4,y-29,8,1,'#c1ac89');
      ellipse(x,y-1,6,2,'#332730');
    }
    function alley(x,y,w,h){
      rect(x,y,w,h,ramp(x,y,w,0,'#24132488','#26162c25','#29182277'));
      shade(x+w*.5,y+h,w*.86,7,.42);
    }
    function wayfinder(){
      // The post sits just beyond the head of the tactile strips, behind
      // the walk line. The overhanging tiled roof clears the shop canopy.
      shade(87,588,26,4);
      rect(88,419,11,169,ramp(88,0,11,0,'#2c1919','#7b4828','#995d33','#61301c','#d79757'));
      rect(91,448,.9,129,'#edc48680');rect(95,466,.7,109,'#31180f99');
      for(const y of [461,565,578])rect(87,y,13,3,ramp(87,y,13,0,'#211924','#665543','#b49768','#322932'));
      rect(86,579,15,9,ramp(86,0,15,0,'#30232a','#877367','#594436'));
      rect(57,414,119,38,'#291617');rect(58,414,117,34,ramp(0,414,0,34,'#59331f','#af6e3e','#784326','#63361f'));
      for(let i=0;i<14;i++)rect(61+i*13%45,417+i*2,22+(17*i)%49,.6,i%2?'#fadca62b':'#1f121549');
      rect(61,418,111,27,'#351c167a');rect(58,447,117,1,'#bd8b52');
      line('M78 431.5H65M71 425.5L65 431.5L71 437.5','#fff1c8',2.4);
      c.drawImage(letters,250,1096,220,56,71,417.5,108,27.5);
      for(const x of [61,172])for(const y of [421,443])ellipse(x,y,1,1,'#dbad6c');
      rect(58,411,117,5,'#46201a');
      rect(56,409,121,3,'#9b6036');
      const roof='M51 402 Q79 405 116 387 Q150 404 182 402 L177 411 Q116 418 56 411Z';
      c.fillStyle=ramp(0,389,0,24,'#544342','#958471','#393543','#26212a');c.fill(new Path2D(roof));
      line(roof,'#322126',1.4);
      for(let i=-9;i<=9;i++){
        const u=Math.abs(i/9),x=116+6.6*i,y=412-u*u*4;
        const path='M'+(116+i*6.82)+' '+(389+u*(24-10*u))+' Q'+(x+.23*i)+' '+(404+3*u)+' '+x+' '+y;
        line(path,'#2f2831',4);line(path,'#948679',2.3);line(path,'#e2c29c',.7);
        ellipse(x,y,2.4,2.3,'#342b30');ellipse(x+.2,y-.5,1.6,1.3,'#a2917a');
      }
      const top='M51 400 Q79 403 116 386 Q152 403 182 400';
      line(top,'#322629',5);line(top,'#78655a',3);line(top,'#f4cca0',1);
      ellipse(116,386,5,5,'#352932');ellipse(116,385,3.8,3.5,'#99836b');ellipse(116,385,2,2,'#564039');
    }
    // Cool the luminaires more than the room. Keep labels, plants and
    // equipment in their painted colours below the fluorescent strips.
    function tubes(columns,rows,cold){
      c.save();c.beginPath();
      for(const [x,r] of columns)for(const [y,b] of rows)c.rect(x,y,r-x,b-y);
      c.clip();c.globalCompositeOperation='color';
      c.globalAlpha=cold?.37:.22;rect(430,150,1000,530,cold?'#82b5e3':'#d6ecf4');
      const [top,bottom]=rows[0];
      c.globalAlpha=cold?.53:.65;
      rect(430,top,1000,bottom-top,ramp(0,top,0,(bottom-top)*.46,cold?'#bcdfff':'#ebfaff','#effaff00'));
      c.restore();
    }
    function lodging(){
      // Reuse the original opening, lintel and three steps. Brushed
      // aluminium rails, clear glass, individual postboxes and notices.
      rect(1629,498,128,146,'#443933');
      // The window looks towards the same reception desk as the playable room.
      // Bake this before the bars, door hardware and notice, for both light maps.
      if(lobby.naturalWidth){
        const h=lobby.naturalHeight,w=h*116/137;
        c.drawImage(lobby,lobby.naturalWidth*.23-w*.5,0,w,h,1635,502,116,137);
        rect(1635,502,116,137,ramp(0,502,0,137,'#31180c76','#31180c15','#2c160b59'));
      }else c.drawImage(source,1635,502,116,137,1635,502,116,137);
      rect(1636,503,114,17,'#dbc79e36');
      for(const x of [1631,1690,1750])rect(x,500,5,143,ramp(x,0,5,0,'#4c4540','#c7b9a2','#5a5850'));
      for(const y of [521,571,625,636])rect(1633,y,121,5,ramp(0,y,0,5,'#dcc4a1','#7f7261','#493e39'));
      for(const x of [1637,1697]){
        rect(x,532,51,37,ramp(x,532,51,8,'#f3d9a82a','#fff2c000'));
        rect(x+5,535,1.4,76,'#fff5df4f');
        const handle=x+(x<1690?43:6);
        rect(handle,546,3.5,38,'#453927');rect(handle+1,546,2,36,'#d4c2a8');
      }
      rect(1646,544,21,21,'#e7d9bb');rect(1649,546,15,3,'#b84938');
      for(let i=0;i<3;i++)rect(1649,553+i*3,14,1,'#665b51');
      rect(1670,510,46,3,'#fff2c5');rect(1633,641,120,4,'#352725');
      mail(1510,519,3,3);intercom(1774,555,1.2);plate(1780,493,'32');
      rect(1781,599,33,4,'#403331');rect(1782,604,31,16,'#a99b84');
      for(let i=0;i<4;i++)rect(1786,606+i*3,23,1,'#464039');
    }
    c.save();c.imageSmoothingQuality='high';
    if(!base){c.translate(0,panel.top);c.scale(panel.ratio,panel.ratio)}
    if(base){
      fascia(0,196,341,139,36,139,55,264,360,.93);
      alley(431,378,33,196);plate(279,418,'20',.78);plate(750,446,'22',1.04);
      plate(1497,382,'38',.84);plate(2044,469,'40',.8);
      porchLamp(1349,455);
      item(4,1326,584,46);item(3,811,582,58);
      item(2,1520,512,35);item(3,523,581,115,91);
      item(5,593,337,76,57);
      c.save();c.translate(1605,0);c.scale(-1,1);item(0,0,588,130);c.restore();
      item(1,418,586,132);wayfinder();
      shade(161,582,87,5,.44);shade(738,580,73,4,.34);
      // Résidence Hongdae : lettres de bronze debout sur l'auvent, le nom français sur sa tranche.
      rect(612,363.4,132,1.3,'#3b291f');nom(77,24,678,353.8);nom(103,18,678,377.3);
      plaque(60,1509,408);plaque(140,2055,494);
    }else if(panel===ResidentialBlocks.passage){
      nom(14,28,359,341.5);nom(44,28,1131,341.5);
    }else if(west){
      fascia(1,139,420,209,44,104,41,267,442,.94);
      c.drawImage(source,146,424,60,37,110,424,60,37);
      fascia(2,588,423,182,45,596,13,679,443,.98);
      fascia(3,1190,409,143,50,1352,58,1257,434,1);
      fascia(4,1622,440,140,41,1768,86,1695,461,1);
      tubes([[468,887]],[[488,670]],false);
      tubes([[1052,1413]],[[171,398]],true);
      tubes([[1001,1413]],[[471,666]],true);
      alley(408,299,15,379);alley(923,423,15,254);alley(1455,366,24,307);
      plate(345,552,'24',.86);plate(885,524,'26');plate(1420,489,'28');
      intercom(348,579,.88);item(2,455,574,37);
      item(4,91,686,87);item(5,482,684,119,97);
      item(3,829,382,101,73);item(4,997,684,111,135);
      item(0,926,686,150);bollard(553,690);bollard(829,690);
      porchLamp(1842,544);
      item(3,1813,683,84);
      lodging();item(5,1548,683,151,117);
      shade(1695,681,110,5,.43);
    }else{
      fascia(5,260,524,306,48,571,85,371,550,1.04);
      fascia(6,1046,508,188,58,873,91,1142,539,1.02);
      alley(692,556,58,304);
      plate(590,705,'34',1.27);plate(774,557,'36',1.24);
      item(3,93,872,150,112);item(4,626,866,106,140);
      item(5,1237,874,112,107);item(2,721,747,50);
      item(1,713,870,178);
      shade(1092,861,130,8,.35);shade(481,862,101,6,.37);
    }
    c.restore();
  }
  window.ResidentialDetails={resources,dress};
})();
