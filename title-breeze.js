// The three portraits, in the original 1670 x 941 artwork coordinates.
(() => {
  'use strict';
  const {sin,cos,PI,atan2,hypot}=Math;
  // A breeze travels down the street from Naïa towards Sira. The same field
  // drives the droplets, the blossom trajectories and the hanging joints.
  const fronts=[[.76,.49,0],[1.87,.28,.7],[3.21,.13,1.57],[5.16,.06,2.4]];
  function pressure(t,x){
    let p=0;
    for(const [w,a,phase] of fronts)p+=a*sin((t+(x-1100)/1730)*w+phase);
    return p;
  }
  // Integrate the wind over the time each drop or petal has spent in flight.
  function drift(t,x,age){
    let d=0;
    for(const [w,a,phase] of fronts){
      const theta=(t+(x-1100)/1730)*w+phase;
      d+=a*(cos(theta-age*w)-cos(theta))/w;
    }
    return d;
  }
  // Steady response of a damped torsion spring to the gusts above. Solving
  // per frequency avoids variable step jitter, warm-up and jumps on resume.
  function joint(x,w0,damping,lag){
    const modes=fronts.map(([w,a,phase])=>{
      const r=w/w0,k=1-r*r,b=2*damping*r;
      return [w,a/hypot(k,b),phase+w*((x-1100)/1730-lag)-atan2(b,k)];
    });
    return t=>{
      let p=0;
      for(const [w,a,phase] of modes)p+=a*sin(w*t+phase);
      return p;
    };
  }
  // A shorter inhalation, a slower return and a moment of rest at the bottom.
  function breath(t,period,phase){
    const a=2*PI*t/period+phase+.14*sin(.59*t+phase);
    return .5-.5*cos(a+.31*(1-cos(a)));
  }
  // A free lock is a chain of constant-length links, sampled along the
  // painted curve. Rotation builds towards the free end. Depth turns the
  // highlight away from the viewer as the lock twists in the gust.
  function lock(c,path,width,bend,delay,palette){
    const [rootX,rootY,a,b,d,e,u,v]=path;
    const [base,sheen,rim]=palette;
    const count=16;
    const curve=(x0,x1,x2,x3,s)=>x0*(1-s)**3+3*x1*s*(1-s)**2+3*x2*s*s*(1-s)+x3*s**3;
    let lastX=rootX,lastY=rootY;
    const links=Array.from({length:count},(_,i)=>{
      const s=(i+1)/count,x=curve(rootX,a,d,u,s),y=curve(rootY,b,e,v,s);
      const length=hypot(x-lastX,y-lastY),angle=atan2(y-lastY,x-lastX);
      lastX=x;lastY=y;
      return {length,angle,s,r:width*sin(PI*s)**.72*(1.15-.7*s)};
    });
    const xs=new Float32Array(count+1),ys=new Float32Array(count+1);
    const ox=new Float32Array(count+1),oy=new Float32Array(count+1);
    xs[0]=rootX;ys[0]=rootY;
    const stem=joint(rootX,5.4,.59,delay),tip=joint(rootX,4.6,.5,delay+.48);
    const tint=c.createLinearGradient(rootX,rootY,u,v);
    tint.addColorStop(0,base+'00');tint.addColorStop(.24,base);
    tint.addColorStop(.78,sheen);tint.addColorStop(1,base+'40');
    const highlight=c.createLinearGradient(rootX,rootY,u,v);
    highlight.addColorStop(0,rim+'00');highlight.addColorStop(.42,rim);
    highlight.addColorStop(1,rim+'00');
    return t=>{
      const w=stem(t),end=tip(t);
      let i=0;
      for(const {length,angle,s,r} of links){
        const pressure=w*(1-s)+s*end;
        const turn=angle+bend*s*(.42+pressure+.1*sin(t*4.4-5*s+delay));
        const depth=.35*s*(w-end)+.08*sin(s*PI);
        const dx=cos(turn),dy=sin(turn),len=length*cos(depth);
        xs[i+1]=xs[i]+len*dx;ys[i+1]=ys[i]+len*dy;
        const radius=r*cos(depth*1.7);
        ox[++i]=-dy*radius;oy[i]=dx*radius;
      }
      c.beginPath();c.moveTo(rootX,rootY);
      for(let j=1;j<=count;j++)c.lineTo(xs[j]+ox[j],ys[j]+oy[j]);
      for(let j=count-1;j>=0;j--)c.lineTo(xs[j]-ox[j],ys[j]-oy[j]);
      c.fillStyle=tint;c.fill();
      c.beginPath();c.moveTo(rootX,rootY);
      for(let j=1;j<=count;j++)c.lineTo(xs[j]+ox[j]*.79,ys[j]+oy[j]*.79);
      c.strokeStyle=highlight;c.lineWidth=Math.min(1.38,.55+width*.28);c.stroke();
    };
  }
  function portraits(ctx,image){
    // Cut articulated parts once. Keep the original painted texture, embroidery
    // and highlights rigid within each piece. Back-to-front overlaps follow seams.
    const c=ctx;
    function piece(x,y,w,h,outline){
      const layer=document.createElement('canvas');
      layer.width=w;layer.height=h;
      const p=layer.getContext('2d');
      p.translate(-x,-y);
      p.clip(new Path2D(outline));
      p.drawImage(image,0,0);
      if(y+h>941)p.drawImage(image,0,940,1670,1,0,941,1670,y+h-941);
      return (cx=0,cy=0,angle=0)=>{
        if(angle){c.save();c.translate(cx,cy);c.rotate(angle);c.translate(-cx,-cy)}
        c.drawImage(layer,x,y);
        if(angle)c.restore();
      };
    }
    // Narrow occlusion plates for the sky, the braid ties and collar. These
    // sit behind the joints so a moving tip never leaves its still twin behind.
    function backing(path,dx,dy,x,y,w,h){
      const clip=new Path2D(path);
      return ()=>{
        c.save();c.clip(clip);
        c.drawImage(image,x+dx,y+dy,w,h,x,y,w,h);
        c.restore();
      };
    }
    function shade(path,color){
      const clip=new Path2D(path);
      return ()=>{c.fillStyle=color;c.fill(clip)};
    }
    const skyA=shade('M658 313 Q666 288 689 284 Q701 291 683 306 Q675 311 678 323 Q677 337 665 334 Q652 333 658 313Z','#392655');
    const skyB=shade('M885 128 Q899 109 945 118 Q961 129 955 139 Q932 142 894 137Z','#39274c');
    const darkLock=backing('M711 414 L719 381 L724 379 L727 473 L706 473Z',24,-4,705,378,24,96);
    const cordGap=backing('M798 395 L809 397 L811 419 L799 419Z',12,0,796,392,20,31);
    const shoulder=new Path2D('M699 471 Q715 473 731 473 Q728 493 715 498 Q699 499 699 485Z');
    const skin=c.createLinearGradient(0,471,0,498);
    skin.addColorStop(0,'#ffb064');skin.addColorStop(.19,'#b44b2e');skin.addColorStop(1,'#943822');
    const brass=new Path2D('M799 419 L810 418 L810 435 L815 436 L816 470 Q806 471 795 470 L795 439 L800 437Z');
    const shadeNeck=shade('M794 470 L818 469 Q819 486 805 489 Q792 486 794 470Z','#843720');
    const shadeLock=shade('M705 448 Q718 453 726 448 L726 473 L705 472Z','#1b0c15');
    const vest=piece(531,441,407,510,
      'M537 951 L539 938 Q556 837 588 794 Q610 766 611 675 L620 605 Q613 465 698 468 L725 472 L759 470 L784 447 Q818 461 881 449 L929 487 L931 951 Z');
    const lowerHem=piece(614,762,150,180,
      'M684 772 L759 784 Q750 819 694 935 L617 878 Q638 837 676 799 Z');
    const braids=piece(645,210,123,136,
      'M741 219 Q739 243 711 269 Q698 296 674 315 Q681 330 665 333 Q654 331 659 322 Q654 308 666 300 Q679 294 685 282 Q700 267 741 219Z');
    const topBraid=piece(819,108,143,69,
      'M825 158 Q870 88 945 117 Q962 126 952 139 Q946 143 938 135 Q925 139 922 134 Q906 146 897 136 Q870 146 846 157Z');
    const beadA=piece(695,377,35,126,
      'M717 378 L724 378 L720 451 L725 454 L722 476 Q729 493 713 495 Q699 495 701 482 L709 452 L713 451 Z');
    const beadB=piece(788,388,37,106,
      'M798 392 L809 392 L810 436 L814 439 L814 461 Q823 483 806 484 Q788 484 797 464 L798 438 L801 437Z');
    const choker=piece(772,393,119,94,
      'M777 410 Q843 417 865 400 L889 457 Q841 479 787 474 Z');
    const gold=piece(686,355,41,68,'M712 359 L724 366 L718 381 L722 388 L713 419 L687 411 L699 380 L708 377Z');
    const redHair=piece(1284,149,189,268,
      'M1411 160 Q1400 200 1382 244 Q1374 276 1382 296 Q1390 342 1409 347 Q1378 362 1363 383 Q1319 408 1311 345 Q1287 299 1287 251 L1371 180Z');
    const curl=piece(1557,166,86,215,
      'M1563 172 L1600 183 L1639 287 L1625 369 L1565 370 Q1571 356 1584 342 Q1596 328 1583 305 Q1598 259 1571 222Z');
    const coat=piece(1316,333,354,620,
      'M1324 431 L1340 396 L1371 379 Q1396 346 1476 340 Q1544 325 1596 373 Q1656 400 1643 442 Q1660 538 1670 665 V953 H1340 L1343 501Z');
    const hood=piece(1318,330,337,182,
      'M1327 428 L1341 400 L1371 378 Q1403 344 1500 339 Q1548 336 1599 373 Q1647 399 1646 448 Q1612 409 1590 427 Q1561 447 1492 476 Q1458 503 1427 501 Q1399 516 1374 500 L1350 499Z');
    const laceGap=shade('M1345 456 L1397 472 L1501 436 L1586 394 L1603 418 Q1519 458 1456 494 L1426 496 Q1398 514 1349 494Z','#170f19');
    const sleeve=piece(1532,424,138,530,
      'M1635 427 Q1556 455 1547 632 Q1531 792 1578 952 H1670 V663 Q1661 518 1635 427Z');
    const jacket=piece(855,428,600,526,
      'M867 951 L877 898 Q849 823 876 790 L885 724 Q849 657 894 533 L920 473 Q941 446 1001 446 L1083 456 Q1191 480 1266 435 L1352 497 Q1372 498 1378 555 L1412 791 Q1446 921 1445 952Z');
    const lapel=piece(1224,430,149,210,
      'M1231 439 L1348 501 L1353 539 L1281 526 L1365 590 L1354 627 L1273 549 Z');
    const arm=piece(850,512,301,441,
      'M886 953 Q844 845 878 800 L908 685 L965 590 L981 529 L1025 519 L1061 536 L1113 542 L1148 557 L1141 595 L1068 672 Q1092 712 1072 760 L1042 850 L1019 951Z');
    const hairLeft=piece(926,242,151,226,
      'M1012 245 Q994 321 1037 374 Q1080 432 1037 461 Q994 443 931 459 Q941 437 945 389 Q944 336 974 305Z');
    const hairRight=piece(1210,301,148,212,
      'M1222 341 L1250 316 Q1292 345 1335 490 Q1303 465 1261 468 L1214 397 Z');
    const longTips=piece(1035,642,143,232,
      'M1112 647 L1155 650 Q1140 712 1175 758 Q1148 762 1131 731 Q1132 822 1042 870 Q1104 807 1080 721 Z');
    const chain=piece(1162,478,88,113,'M1165 483 L1236 481 L1247 578 L1215 585 L1192 540Z');
    // Keep each joint tied to its material and its distance from the root.
    const braidsSwing=joint(718,3.8,.58,.12),tieSwing=joint(760,6.6,.41,.19);
    const hem=joint(711,3.0,.79,.05),hide=joint(1294,3.7,.85,.09);
    const lace=joint(1490,5.3,.63,.1),coatSwing=joint(1600,2.9,.75,.22);
    const hair=joint(1070,5.1,.56,.11),tips=joint(1120,4.0,.59,.38);
    const curls=joint(1390,4.3,.57,.07),ends=joint(1586,5.7,.59,.16);
    const black=['#1b0e1c','#562137','#ff8e86'],red=['#511b16','#aa4123','#ffad75'];
    const looseHana=[
      lock(c,[1011,192,955,254,989,318,928,366],2.65,.23,.09,black),
      lock(c,[1003,234,968,298,1022,380,936,435],3.9,.27,.12,black),
      lock(c,[995,287,1009,379,925,378,917,476],1.2,.27,.19,black),
      lock(c,[1021,339,1050,390,1107,450,1001,461],2.8,.22,.11,black),
      lock(c,[1252,276,1316,335,1294,406,1356,445],2.3,.22,.12,black),
      lock(c,[1146,591,1146,713,1071,724,1139,789],2.9,.24,.31,black),
      lock(c,[1111,720,1118,824,1069,852,1002,881],2.6,.33,.41,black)
    ];
    const looseNaia=[
      lock(c,[1386,198,1358,245,1280,235,1300,296],2.65,.36,.04,red),
      lock(c,[1378,226,1371,273,1306,268,1296,336],4.6,.37,.09,red),
      lock(c,[1367,278,1324,309,1349,373,1290,376],2.6,.43,.14,red),
      lock(c,[1390,275,1372,319,1398,369,1334,395],3.1,.37,.03,red),
      lock(c,[1583,192,1609,218,1654,268,1611,287],1.9,.32,.13,red),
      lock(c,[1582,248,1618,278,1629,357,1579,354],2.2,.37,.08,red)
    ];
    const looseSira=[
      lock(c,[743,224,694,250,689,284,652,292],.82,.31,.05,black),
      lock(c,[700,318,695,351,652,345,646,382],.76,.39,.21,black)
    ];
    // Local light anchors share the transforms of the parts they belong to.
    const pose={handX:0,handY:0,bead:[0,0,1.3],pendant:[0,0,8.2]};
    function sira(t,b){
      const w=braidsSwing(t),v=hem(t),beads=tieSwing(t);
      skyA();skyB();darkLock();
      c.save();
      c.translate(-1.6*b,-4.5*b);
      vest();
      shadeLock();
      c.fillStyle=skin;c.fill(shoulder);
      lowerHem(739,784,.019*(v+.36));
      c.restore();
      c.save();c.translate(852,404);c.rotate(.013*b);c.translate(-852,-404);
      choker();cordGap();
      shadeNeck();
      c.save();c.clip(brass);
      c.drawImage(image,815,418,9,53,794,418,23,53);
      c.restore();c.restore();
      braids(733,228,.063*(.66+w));
      topBraid(852,145,-.049*(.48+braidsSwing(t-.14)));
      gold(716,361,.032*(.35+w));
      beadA(720,380,.069*(.48+beads));
      const theta=.056*(.38+tieSwing(t-.21));
      beadB(804,391,theta);
      pose.bead[0]=804-cos(theta)-80*sin(theta);
      pose.bead[1]=391-sin(theta)+80*cos(theta);
      for(const strand of looseSira)strand(t);
    }
    function naia(t,b){
      const w=curls(t),v=coatSwing(t);
      redHair(1413,176,.044*(.58+w));
      curl(1577,196,.034*(.60+ends(t)));
      for(const strand of looseNaia)strand(t);
      c.save();
      c.translate(.68*b,-4.6*b);
      coat();
      sleeve(1619,446,.0036*v);
      laceGap();
      hood(1608,387,.014*(.48+lace(t)));
      c.restore();
    }
    function hana(t,b){
      const w=hair(t),v=hide(t);
      c.save();
      c.translate(-.97*b,-5.1*b);
      jacket();
      lapel(1249,456,.017*(.35+v));
      const angle=.02*tieSwing(t-.33);
      chain(1208,495,angle);
      pose.pendant[0]=1208-.97*b+18*cos(angle)-74*sin(angle);
      pose.pendant[1]=495-5.1*b+18*sin(angle)+74*cos(angle);
      longTips(1126,649,.044*(.5+tips(t)));
      c.restore();
      hairLeft(1005,267,.044*(.47+w));
      hairRight(1233,327,.033*(.42+hair(t-.19)));
      for(const strand of looseHana)strand(t);
      pose.handX=-.41*b;pose.handY=-1.92*b;
      c.save();c.translate(pose.handX,pose.handY);arm();c.restore();
    }
    function draw(t){
      const b=breath(t,4.49,.26);
      sira(t,breath(t,5.22,2.65));
      naia(t,breath(t,4.83,4.73));
      hana(t,b);
      return pose;
    }
    return draw;
  }
  window.KoreaTitleBreeze={portraits,joint,pressure,drift};
})();
