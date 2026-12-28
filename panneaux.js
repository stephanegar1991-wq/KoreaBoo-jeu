// Les panneaux à flèche : un poteau d'acier et une flèche de bois, avec le nom du lieu en coréen et en lettres latines.
// La pointe montre toujours le côté où Hana doit marcher (sens : -1 à gauche, 1 à droite). Au bout, elle continue toute seule.
// Les dessins viennent de Tests/decors-panneaux.cjs. Mesures en unités du monde : 121,7 par mètre.
(()=>{
  'use strict';
  // gauche, droite : les flèches vers Hongdae et le Playground. industrielle, hongdae : celles des deux bouts de la rue industrielle.
  const planche={gauche:[0,0,560,190],droite:[0,196,560,190],industrielle:[0,392,560,190],hongdae:[0,588,560,190],poteau:[566,0,65,485]},SOIR=637;
  // La flèche fait 1,65 m. Son attache de métal est posée au milieu du poteau.
  const L=201,H=L*190/560,ATTACHE=.974;
  // Le poteau : son chapeau et son socle gardent leur taille, seul le tube s'allonge.
  const E=.5,CHAPEAU=69,SOCLE=53,DESSUS=16,calme=matchMedia('(prefers-reduced-motion: reduce)');
  let dessin;
  const image=()=>{if(!dessin){dessin=new Image();dessin.src='assets/panneaux.webp';}return dessin;};
  const gauche=(x,sens)=>x-L*(sens<0?ATTACHE:1-ATTACHE);
  // La zone que l'on peut aussi toucher, autour de la flèche.
  const repere=(x,sens,dy)=>({x:gauche(x,sens)+L/2,dy,width:L,height:H});
  // x : le poteau. dy : le milieu de la flèche, au-dessus du sol. pied : la hauteur du socle dans l'image.
  // nom : la flèche à poser, quand ce n'est pas celle de son côté.
  function pose(c,{x,sens,dy,pied,l,montre,nom=sens<0?'gauche':'droite'}){
    const img=image();if(!img.complete||!img.naturalWidth)return;
    const soir=KoreaParc.penombre(l),x0=gauche(x,sens),y0=pied+dy-H/2,haut=y0-CHAPEAU*E+DESSUS,w=65*E;
    c.save();c.globalAlpha=.3;c.fillStyle='#1b1e33';c.beginPath();c.ellipse(x+3,pied-1.5,w*.66,4,0,0,7);c.fill();c.restore();
    const peint=dx=>{
      const [a,b,q,t]=planche.poteau,tube=t-CHAPEAU-SOCLE,bas=pied-SOCLE*E,sous=haut+CHAPEAU*E;
      c.drawImage(img,a+dx,b+CHAPEAU,q,tube,x-w/2,sous-.5,w,bas-sous+1);
      c.drawImage(img,a+dx,b,q,CHAPEAU,x-w/2,haut,w,CHAPEAU*E);
      c.drawImage(img,a+dx,b+t-SOCLE,q,SOCLE,x-w/2,bas,w,SOCLE*E);
      // L'ombre de la planche sur le tube.
      c.save();c.globalAlpha*=.38;c.fillStyle='#141626';c.fillRect(x-6.5,y0+H,13,5);c.restore();
      const [u,v,m,n]=planche[nom];c.drawImage(img,u+dx,v,m,n,x0,y0,L,H);
    };
    if(soir<1)peint(0);
    if(soir>0){c.save();c.globalAlpha=soir;peint(SOIR);c.restore();}
    if(!montre)return;
    // Hana est tout près : le bord de la flèche s'éclaire doucement.
    const pulse=calme.matches?.7:.5+.5*Math.sin(l.time*3),pointe=L*170/1120,bord=x=>sens<0?x0+x:x0+L-x;
    c.save();c.globalCompositeOperation='screen';c.shadowColor='#ffbf5d';c.shadowBlur=12;c.strokeStyle='#ffde9e';c.lineWidth=2.2;c.globalAlpha=.55+.25*pulse;
    c.beginPath();c.moveTo(bord(0),y0+H/2);c.lineTo(bord(pointe),y0);c.lineTo(bord(L),y0);c.lineTo(bord(L),y0+H);c.lineTo(bord(pointe),y0+H);c.closePath();c.stroke();c.restore();
  }
  window.KoreaPanneaux={image,planche,SOIR,L,H,repere,pose};
})();
