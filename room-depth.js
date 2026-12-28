// Coordinates on the 540 x 180 room survey. The floor starts below the
// last solid object. The second value is the clerk's foot line. A third
// value places the counter lip in front of the clerk, in the same grid.
// Sodam's corridor and Hana's room keep this height but have their own width.
window.RoomDepth=(()=>{
  'use strict';
  const rooms={
    cafe:[127,122,84],fashion:[118,132],music:[132,137],
    restaurant:[119,131],market:[122,118,84],karaoke:[112,131],
    arcade:[124,134],photo:[112,130],stationery:[131,138],flowers:[126,136],
    furniture:[146,150],apartments:[134,129,91],realty:[136,141],
    'local-market':[149,143,101],gym:[145,149],gosiwon:[138,129,86.5],chambre:[154,150],
    pets:[131,128,86],'local-restaurant':[138,144],villa:[137,143],
    house:[138,145],club:[147,141,94.5],respawn:[139,145],kverse:[145,149]
  };
  const clamp=x=>Math.min(1,Math.max(0,x));
  // Effective standing height at the rear line in the additional rooms,
  // measured from a nearby door, counter or chair instead of the viewport.
  const statures={furniture:84,apartments:83,realty:84,'local-market':88,
    gym:85,gosiwon:85.2,chambre:93.9,pets:84,'local-restaurant':88,villa:86,house:85,
    club:83,respawn:87,kverse:89};
  function height(id,y,h){
    const [seam]=rooms[id],size=statures[id],eye=seam-size*1.03;
    return (y-eye*h/180)/1.03;
  }
  function lane(id,x,staff,h){
    const [seam,line,desk]=rooms[id];
    const rear=Math.max(.724,(seam+2)/180);
    // At the club the barman is behind his counter, but Hana walks in front
    // of the people seated in the lounge and of both rows of dancers.
    if(desk&&id!=='club')return rear*h;
    // The path is tangent to the normal floor at either end of the detour.
    const gap=id==='club'?Math.max(1.03*h-x,x-2.36*h,0):Math.abs(x-staff);
    const near=clamp(1-gap/(.32*h));
    const front=id==='club'?.912:Math.min(.923,Math.max(rear,(line+16)/180));
    return (rear+(front-rear)*near*near*(3-2*near))*h;
  }
  function lens(id,w,h,cam,view,quiet){
    const [seam,staff,counter]=rooms[id];
    const slope=quiet?0:Math.max(-.31,Math.min(.31,(w*.5-cam-view*.5)/h*.34));
    const horizon=seam*h/180,feet=staff*h/180;
    return {slope,feet,counter:counter*h/180||0,seam:seam/180,
      project:(x,foot)=>x+Math.max(0,foot-horizon)*slope};
  }
  // Project only clear floor below the furniture, with a continuous join.
  // Static art above that line keeps its original proportions. At the two
  // ends of the room a triangular return shares the edge of the projected
  // floor. Tiles continue out of shot without a reflected V at the skirting.
  function plate(c,art,w,h,lens){
    c.drawImage(art,0,0,w,h);
    if(!lens?.slope)return;
    const y=lens.seam*h,k=lens.slope;
    c.save();c.beginPath();c.rect(0,y,w,h-y);c.clip();
    c.transform(1,0,k,1,-k*y,0);
    c.drawImage(art,0,0,w,h);c.restore();
    const edge=w*.15,span=edge+Math.abs(k)*(h-y);
    c.save();
    if(k<0){c.translate(w,0);c.scale(-1,1)}
    c.beginPath();c.moveTo(0,y);c.lineTo(span,h);c.lineTo(0,h);c.closePath();c.clip();
    c.scale(span/edge,1);
    if(k<0){c.translate(w,0);c.scale(-1,1)}
    c.drawImage(art,0,0,w,h);c.restore();
  }
  // Custom fixtures sampled from the corresponding room. Each contour
  // ends on furniture, below the lower screen edge, never on a patch of wall.
  const details={
    furniture:[414,92,55,47,'M415 138V115Q413 111 418 110L419 98Q438 88 455 97L459 112Q468 111 467 116V139Z'],
    apartments:[386,57,25,68,'M386 60L410 58V125H387Z'],
    realty:[255,89,30,40,'M256 129L258 96Q258 89 265 90H278Q282 90 282 96L284 129Z'],
    'local-market':[276,99,77,47,'M276 146V115H280V106L284 102L290 103L293 100L298 104L304 100L314 103L320 100L325 106L330 105L331 100L336 106L341 104L346 107L350 104L353 117V146Z'],
    gym:[122,92,82,44,'M122 136V98Q125 91 131 96Q136 91 142 96Q147 91 152 96Q157 91 163 96Q168 91 173 96Q178 91 183 96Q188 91 194 96Q200 91 204 98V136Z'],
    pets:[116,14,100,66,'M116 80V36H119Q124 30 130 36H135Q141 29 150 36H159Q169 27 180 36H189Q201 28 211 36H216V80Z'],
    'local-restaurant':[79,90,25,42,'M84 132L80 96Q80 91 83 92H96L102 132Z'],
    villa:[403,89,47,45,'M404 134V108Q403 104 412 103L416 92Q429 89 446 92L445 103Q451 103 449 108V134Z'],
    house:[182,119,63,17,'M182 135Q182 127 195 125L200 121H230L237 125L244 135Z'],
    club:[179,96,88,31,'M179 127L180 99Q200 96 220 98Q239 95 264 100L267 127Z'],
    respawn:[99,77,37,56,'M100 133L103 109L100 94L104 88L110 79H124L130 89L134 94L132 112L135 133Z'],
    kverse:[128,90,77,51,'M128 141V94H143V92H165V95H186V92H205V141Z']
  };
  // Anchor, top, visible scale. The nearest seats and displays sit on the
  // audience side of the walking lane, away from doors and action markers.
  const near={
    furniture:[483,153,75],apartments:[502,144,92],realty:[37,154,58],
    'local-market':[31,151,61],gym:[471,154,60],
    pets:[473,151,58],'local-restaurant':[41,148,70],villa:[44,153,65],
    house:[475,161,28],club:[476,155,47],respawn:[31,144,83],kverse:[481,144,72]
  };
  const cutouts=new Map();
  function fixture(id,image){
    if(cutouts.has(id))return cutouts.get(id);
    const [x,y,w,h,d]=details[id],s=3;
    const tile=document.createElement('canvas');
    tile.width=w*s;tile.height=h*s;
    const c=tile.getContext('2d');c.setTransform(s,0,0,s,-x*s,-y*s);
    c.clip(new Path2D(d));c.drawImage(image,0,0,540,180);
    const soft=document.createElement('canvas');
    soft.width=tile.width+16;soft.height=tile.height+16;
    const p=soft.getContext('2d');p.filter='blur(2.1px) brightness(.77) saturate(.91)';
    p.drawImage(tile,8,8);cutouts.set(id,soft);return soft;
  }
  function foreground(c,id,image,w,h,cam,view,px,lens){
    const [anchor,y,size]=near[id],tile=fixture(id,image);
    const x=lens.project(anchor*w/540,(y+size)*h/180);
    const height=size*h/180,width=height*tile.width/tile.height;
    if(x+width/2<cam||x-width/2>cam+view)return;
    c.save();c.globalAlpha=.22+.78*clamp((Math.abs(px-x)-.4*width)/(.13*h));
    c.drawImage(tile,x-width/2,y*h/180,width,height);c.restore();
  }
  return {height,lane,lens,plate,foreground,seam:id=>rooms[id][0]/180};
})();
