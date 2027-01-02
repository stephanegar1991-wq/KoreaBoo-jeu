// Essai (v109) : le jeu dessiné par la puce graphique. Il ne sert que si l'adresse contient ?puce=1 ; sans cela, ce fichier s'arrête à sa première ligne et rien ne change.
// Le jeu donne des milliers de petits ordres de dessin par image. Le navigateur les transmet un par un à la puce graphique, et c'est ce trajet qui ralentit un téléphone.
// Ici, les mêmes ordres sont reçus par un pinceau qui les rassemble et les envoie par gros paquets (WebGL). Aucun fichier du jeu n'est changé : il croit toujours dessiner sur une toile ordinaire.
//   Toile : une toile du jeu, gardée dans la mémoire de la puce. carnet : ce qui reste à y peindre. execute(T) : le peint.
//   Une toile n'est peinte que lorsqu'on a besoin d'elle : l'écran se peint donc une seule fois, à la fin de l'image (presente).
//   lus : qui attend encore de lire une toile. Si elle doit changer avant, elle prend une autre place en mémoire, ou on fait passer d'abord ceux qui la lisent.
//   clip : une découpe simple se calcule (coupe) ; une découpe compliquée devient un masque.
//   Bords lisses : chaque forme porte une frange d'un point, de pleine à transparente. Comme le navigateur.
// Ce que la puce ne sait pas faire seule passe par une toile ordinaire : les textes, et les toiles que le jeu relit point par point.
(() => {
  'use strict';
  const params=new URLSearchParams(location.search);
  if(params.get('puce')!=='1'||!window.WebGL2RenderingContext)return;
  const {min,max,abs,ceil,floor,round,sqrt,sin,cos,tan,acos,atan2,log2,PI}=Math,TAU=2*PI,hypot=(x,y)=>sqrt(x*x+y*y);
  const E=HTMLCanvasElement.prototype,ouvreContexte=E.getContext,[LARGE,HAUT]=['width','height'].map(n=>Object.getOwnPropertyDescriptor(E,n));
  const brut=(w,h,o)=>{const e=document.createElement('canvas');LARGE.set.call(e,w);HAUT.set.call(e,h);return ouvreContexte.call(e,'2d',o);};
  const ecran=document.getElementById('game');
  const gl=ecran&&ouvreContexte.call(ecran,'webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  if(!gl)return;
  // Un appareil peut reprendre sa puce à tout moment : le jeu se rouvre alors avec son pinceau habituel.
  // Pendant la mesure, il le dit au lieu de recommencer sans fin.
  ecran.addEventListener('webglcontextlost',()=>{if(params.has('mesure')){document.body.innerHTML=`<p style="padding:24px;font:600 18px system-ui;color:#f4ecff">La puce graphique de ce téléphone s'est arrêtée (${round((octets+poids)/1e6)} Mo). Fais une capture de cet écran.</p>`;return;}params.delete('puce');location.search=params;});

  const stats={passes:0,lots:0,sommets:0,envois:0,copies:0,masques:0,rares:0,textes:0,places:0,relectures:0,forces:0,inconnus:new Set()};

  // --- Les programmes de la puce -------------------------------------------------------------------
  // IMAGES : combien d'images un même paquet peut mélanger.
  const IMAGES=10,RAMPE=IMAGES,MASQUE=IMAGES+1,FOND=IMAGES+2,RESTE=IMAGES+3,RAMPES=1024,PAS=9;
  const cherche=(a,b)=>{if(a===b)return `return texture(s[${a}],u,-.5);`;const m=a+b>>1;return `if(k<${m+1}){${cherche(a,m)}}else{${cherche(m+1,b)}}`;};
  const SOMMETS=`#version 300 es
  layout(location=0) in vec2 p;layout(location=1) in vec2 u;layout(location=2) in vec4 r;layout(location=3) in vec4 c;layout(location=4) in float f;layout(location=5) in vec4 i;
  uniform vec2 T;out vec2 U;out float F;flat out vec4 R;flat out vec4 C;flat out ivec3 K;
  void main(){gl_Position=vec4(p*T-1.,0.,1.);U=u;F=f;R=r;C=c;K=ivec3(int(i.x+.5),int(i.y+.5),int(i.z+i.w*256.+.5));}`;
  // K.x : 0 une couleur, 1 une image, 2 une image très réduite, 3 un dégradé droit, 4 un dégradé rond, 5 la forme d'une image dans une couleur.
  const COULEURS=savant=>`#version 300 es
  precision highp float;precision highp int;
  in vec2 U;in float F;flat in vec4 R;flat in vec4 C;flat in ivec3 K;
  uniform sampler2D s[${IMAGES}];uniform sampler2D rampe;uniform sampler2D masque;uniform vec4 M;out vec4 o;
  vec4 lit(vec2 u){int k=K.y;${cherche(0,IMAGES-1)}}
  ${savant?`uniform sampler2D fond;uniform int mode;
  float clarte(vec3 c){return dot(c,vec3(.3,.59,.11));}
  vec3 dans(vec3 c){float l=clarte(c),n=min(c.r,min(c.g,c.b)),x=max(c.r,max(c.g,c.b));if(n<0.)c=l+(c-l)*l/(l-n);if(x>1.)c=l+(c-l)*(1.-l)/(x-l);return c;}
  vec3 mele(vec3 b,vec3 s){
    if(mode==1)return mix(b-(1.-2.*s)*b*(1.-b),b+(2.*s-1.)*(mix(((16.*b-12.)*b+4.)*b,sqrt(b),step(.25,b))-b),step(.5,s));
    if(mode==2)return mix(min(vec3(1.),b/max(1.-s,1e-4)),vec3(0.),step(b,vec3(0.)));
    if(mode==3)return mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,b));
    if(mode==4)return mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,s));
    if(mode==5)return min(b,s);if(mode==6)return max(b,s);
    if(mode==7)return dans(s+clarte(b)-clarte(s));
    if(mode==8)return abs(b-s);
    return s;}`:''}
  void main(){
    vec4 c;
    if(K.x==0)c=vec4(C.rgb*C.a,C.a);
    else if(K.x==3||K.x==4){float t=K.x==3?U.x:(length(U)-R.x)/(1.-R.x);c=texture(rampe,vec2((clamp(t,0.,1.)*255.+.5)/256.,(float(K.z)+.5)/${RAMPES}.));}
    else{
      if(K.x==2){vec2 a=dFdx(U)*.25,b=dFdy(U)*.25;c=.25*(lit(clamp(U+a+b,R.xy,R.zw))+lit(clamp(U+a-b,R.xy,R.zw))+lit(clamp(U-a+b,R.xy,R.zw))+lit(clamp(U-a-b,R.xy,R.zw)));}
      else c=lit(clamp(U,R.xy,R.zw));
      if(K.x==5)c=vec4(C.rgb*C.a,C.a)*c.a;
    }
    float f=F;if(M.x>0.){vec2 q=(gl_FragCoord.xy-M.zw)*M.xy;f*=q==clamp(q,0.,1.)?texture(masque,q).a:0.;}
    c*=f;
    ${savant?`vec4 d=texelFetch(fond,ivec2(gl_FragCoord.xy),0);vec3 cb=d.a>0.?d.rgb/d.a:vec3(0.),cs=c.a>0.?c.rgb/c.a:vec3(0.);
    o=vec4(c.rgb*(1.-d.a)+c.a*d.a*mele(cb,cs)+d.rgb*(1.-c.a),c.a+d.a*(1.-c.a));`:'o=c;'}
  }`;
  // Un flou dans un sens, ou un changement de couleurs.
  const SOMMETS_FILTRE=`#version 300 es
  uniform vec4 Z;uniform vec2 T;out vec2 U;void main(){vec2 q=mix(Z.xy,Z.zw,vec2(gl_VertexID&1,gl_VertexID>>1));U=q*T;gl_Position=vec4(q*T*2.-1.,0.,1.);}`;
  const FILTRE=`#version 300 es
  precision highp float;precision highp int;uniform sampler2D t;uniform vec2 D;uniform float S;uniform int N;uniform mat4 A;in vec2 U;out vec4 o;
  void main(){vec4 c=vec4(0.);float w=0.;for(int i=-N;i<=N;i++){float g=N==0?1.:exp(-.5*float(i*i)/(S*S));c+=g*textureLod(t,U+D*float(i),0.);w+=g;}c/=w;
    if(c.a>0.)c.rgb=clamp((A*vec4(c.rgb/c.a,1.)).rgb,0.,1.)*c.a;o=c;}`;
  function programme(v,f,noms){
    const p=gl.createProgram();
    for(const [genre,texte] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(genre);gl.shaderSource(s,texte);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={p};for(const n of noms)u[n]=gl.getUniformLocation(p,n);return u;
  }
  let SIMPLE,SAVANT,FILTRER;
  try{
    SIMPLE=programme(SOMMETS,COULEURS(false),['T','M']);SAVANT=programme(SOMMETS,COULEURS(true),['T','M','mode','fond']);FILTRER=programme(SOMMETS_FILTRE,FILTRE,['Z','T','D','S','N','A','t']);
  }catch(erreur){console.warn('puce',erreur.message);ecran.dataset.puce='refusée';params.delete('puce');location.search=params;return;}
  for(const q of [SIMPLE,SAVANT]){gl.useProgram(q.p);for(let i=0;i<IMAGES;i++)gl.uniform1i(gl.getUniformLocation(q.p,`s[${i}]`),i);gl.uniform1i(gl.getUniformLocation(q.p,'rampe'),RAMPE);gl.uniform1i(gl.getUniformLocation(q.p,'masque'),MASQUE);}
  gl.uniform1i(SAVANT.fond,FOND);gl.useProgram(FILTRER.p);gl.uniform1i(FILTRER.t,RESTE);
  gl.disable(gl.DITHER);gl.enable(gl.BLEND);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  const points=gl.createBuffer(),ordres=gl.createBuffer(),plan=gl.createVertexArray(),nu=gl.createVertexArray();
  gl.bindVertexArray(plan);gl.bindBuffer(gl.ARRAY_BUFFER,points);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ordres);
  for(const [i,n,type,norme,ou] of [[0,2,gl.FLOAT,false,0],[1,2,gl.FLOAT,false,8],[2,4,gl.UNSIGNED_SHORT,true,16],[3,4,gl.UNSIGNED_BYTE,true,24],[4,1,gl.FLOAT,false,28],[5,4,gl.UNSIGNED_BYTE,false,32]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,norme,PAS*4,ou);}

  // --- Les mélanges ----------------------------------------------------------------------------------
  // f : comment la puce mélange [source, fond, source (transparence), fond (transparence)]. entier : ce mélange efface aussi tout ce qui est hors de la forme. savant : il doit relire ce qui est déjà peint.
  const {ZERO,ONE,SRC_ALPHA:SA,ONE_MINUS_SRC_ALPHA:NSA,DST_ALPHA:DA,ONE_MINUS_DST_ALPHA:NDA,DST_COLOR:DC,ONE_MINUS_SRC_COLOR:NSC}=gl;
  const MODES={
    'source-over':{f:[ONE,NSA,ONE,NSA]},'source-atop':{f:[DA,NSA,ZERO,ONE]},'source-in':{f:[DA,ZERO,DA,ZERO],entier:true},'source-out':{f:[NDA,ZERO,NDA,ZERO],entier:true},
    'destination-over':{f:[NDA,ONE,NDA,ONE]},'destination-in':{f:[ZERO,SA,ZERO,SA],entier:true},'destination-out':{f:[ZERO,NSA,ZERO,NSA]},'destination-atop':{f:[NDA,SA,NDA,SA],entier:true},
    lighter:{f:[ONE,ONE,ONE,ONE]},copy:{f:[ONE,NSA,ONE,NSA],entier:true},xor:{f:[NDA,NSA,NDA,NSA]},screen:{f:[ONE,NSC,ONE,NSA]},multiply:{f:[DC,NSA,ZERO,ONE]},
    'soft-light':{savant:1},'color-dodge':{savant:2},overlay:{savant:3},'hard-light':{savant:4},darken:{savant:5},lighten:{savant:6},color:{savant:7},difference:{savant:8}
  };
  for(const [nom,m] of Object.entries(MODES)){m.nom=nom;if(m.savant)m.f=[ONE,ZERO,ONE,ZERO];}
  const DESSUS=MODES['source-over'],EFFACE=MODES['destination-out'],MULTIPLIE=MODES.multiply,COPIE=MODES.copy;
  // Sur une toile transparente, « multiply » se fait en deux fois. gain : éclaircir ce qui est déjà peint, sans le relire.
  const MULTIPLIE_BIS={nom:'multiply 2',f:[NDA,ONE,ONE,NSA]},GAIN={nom:'gain',f:[DC,ONE,ZERO,ONE]};

  // --- La mémoire de la puce --------------------------------------------------------------------------
  // liees : l'image branchée sur chaque entrée de la puce. Une toile que l'on peint ne doit être branchée nulle part.
  const liees=new Array(16).fill(null);let active=-1,tour=1;
  function lie(i,t){if(liees[i]===t)return;if(active!==i){gl.activeTexture(gl.TEXTURE0+i);active=i;}gl.bindTexture(gl.TEXTURE_2D,t?t.g:vide.g);liees[i]=t;}
  // Un mur vu de côté se resserre dans un seul sens : biais lui garde ses détails.
  const biais=gl.getExtension('EXT_texture_filter_anisotropic');
  const regle=mip=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(biais)gl.texParameterf(gl.TEXTURE_2D,biais.TEXTURE_MAX_ANISOTROPY_EXT,mip?4:1);};
  function texture(){const g=gl.createTexture();if(active!==RESTE){gl.activeTexture(gl.TEXTURE0+RESTE);active=RESTE;}gl.bindTexture(gl.TEXTURE_2D,g);liees[RESTE]=null;
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);regle(false);return g;}
  const vide={g:texture(),lus:[]};gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  for(let i=0;i<16;i++)lie(i,vide);
  const branche=t=>{if(active!==RESTE){gl.activeTexture(gl.TEXTURE0+RESTE);active=RESTE;}gl.bindTexture(gl.TEXTURE_2D,t.g);liees[RESTE]=t;};
  // Les places déjà prises puis rendues, par taille : on les ressert au lieu d'en créer.
  const libres=new Map(),RONDS=[32,64,96,128,192,256,384,512,640,768,896,1024];let octets=0;
  const rond=n=>{for(let i=0;i<RONDS.length;i++)if(RONDS[i]>=n)return RONDS[i];return n;};
  function prend(w,h){
    const l=libres.get(w*65536+h);let t=l?.pop();
    if(t){t.orpheline=false;if(t.mip){branche(t);regle(false);t.mip=false;}return t;}
    t={g:texture(),w,h,lus:[],mip:false,orpheline:false,rendue:0};gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);octets+=w*h*4;stats.places++;
    t.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.g,0);return t;
  }
  function rend(t){if(t.lus.length){t.orpheline=true;return;}const n=t.w*65536+t.h;let l=libres.get(n);if(!l)libres.set(n,l=[]);t.rendue=tour;l.push(t);}
  function jette(t){for(let i=0;i<16;i++)if(liees[i]===t)lie(i,vide);gl.deleteFramebuffer(t.f);gl.deleteTexture(t.g);octets-=t.w*t.h*4;}
  const perdues=new FinalizationRegistry(b=>{if(b.t)rend(b.t);b.t=null;});

  // --- Les carnets --------------------------------------------------------------------------------------
  // Un sommet tient en neuf cases : place, place dans l'image, bord de l'image à ne pas dépasser, couleur, force, genre.
  const carnets=[],encours=new Set();
  function carnet(T){
    const r=carnets.pop()||{F:new Float32Array(0),U:null,I:new Uint32Array(0),lots:[],lectures:[]};
    r.T=T;r.nv=r.ni=0;r.lots.length=r.lectures.length=0;r.x0=r.y0=1e9;r.x1=r.y1=-1e9;T.r=r;encours.add(T);return r;
  }
  function agrandit(r,nv,ni){
    if((r.nv+nv)*PAS>r.F.length){const b=new ArrayBuffer(4*PAS*max(512,(r.nv+nv)*2)),F=new Float32Array(b);F.set(r.F.subarray(0,r.nv*PAS));r.F=F;r.U=new Uint32Array(b);}
    if(r.ni+ni>r.I.length){const I=new Uint32Array(max(1536,(r.ni+ni)*2));I.set(r.I.subarray(0,r.ni));r.I=I;}
  }
  function relache(r){
    for(const t of r.lectures){const l=t.lus;let n=0;for(let i=0;i<l.length;i+=5)if(l[i]!==r){if(n!==i)for(let j=0;j<5;j++)l[n+j]=l[i+j];n+=5;}l.length=n;if(t.orpheline&&!n)rend(t);}
    r.lectures.length=r.lots.length=0;if(carnets.length<24)carnets.push(r);
  }
  const lecture=(r,t,x0,y0,x1,y1)=>{if(!t.lus)return;if(!r.lectures.includes(t))r.lectures.push(t);t.lus.push(r,x0,y0,x1,y1);};

  class Toile{
    constructor(w,h,e=null){this.w=w;this.h=h;this.tw=this.pw=rond(w);this.th=this.ph=rond(h);this.e=e;this.b={t:null};this.r=null;this.change=0;this.fixe=tour;this.opaque=false;this.z=null;this.copie=null;perdues.register(this,this.b);}
    get t(){return this.b.t;}
    vide(){const r=this.r;if(r){this.r=null;encours.delete(this);relache(r);}if(this.b.t){rend(this.b.t);this.b.t=null;}this.z=null;this.change++;}
    taille(w,h){this.vide();this.w=w;this.h=h;this.tw=this.pw=this===principale?w:rond(w);this.th=this.ph=this===principale?h:rond(h);}
  }
  let programmeActif=null,melange=null,clarte=1;
  const emploie=p=>{if(programmeActif!==p){gl.useProgram(p.p);programmeActif=p;}};
  function execute(T){
    const r=T.r;if(!r)return;T.r=null;encours.delete(T);window.KoreaPuce?.espion?.('passe',T.w+'x'+T.h);
    if(!r.ni){relache(r);return;}
    const z=T.z;T.z=z?[min(z[0],r.x0),min(z[1],r.y0),max(z[2],r.x1),max(z[3],r.y1)]:[r.x0,r.y0,r.x1,r.y1];
    let t=T.b.t,neuve=false;
    if(t&&t.lus.length){
      // Quelqu'un attend encore de lire l'endroit que l'on va repeindre : il passe d'abord.
      for(let i=0;i<t.lus.length;i+=5){const l=t.lus;if(l[i+1]<r.x1&&l[i+3]>r.x0&&l[i+2]<r.y1&&l[i+4]>r.y0){stats.forces++;execute(l[i].T);i=-5;}}
    }
    if(!t){t=T.b.t=prend(T.tw,T.th);neuve=true;}
    for(let i=0;i<16;i++)if(liees[i]===t)lie(i,vide);
    envoieRampes();
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,T.tw,T.th);
    // Une toile déjà peinte : la puce ne touche qu'à l'endroit qui change.
    const partie=!neuve&&!r.lots.some(q=>q.tout);if(partie){gl.enable(gl.SCISSOR_TEST);const a=max(0,floor(r.x0)),b=max(0,floor(r.y0));gl.scissor(a,b,max(0,min(T.w,ceil(r.x1))-a),max(0,min(T.h,ceil(r.y1))-b));}
    if(neuve){if(T===principale)gl.clearColor(...PAGE[0].map((v,i)=>(v+(PAGE[1][i]-v)*clarte)/255),1);else gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}
    gl.bindBuffer(gl.ARRAY_BUFFER,points);gl.bufferData(gl.ARRAY_BUFFER,r.F,gl.STREAM_DRAW,0,r.nv*PAS);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,r.I,gl.STREAM_DRAW,0,r.ni);
    lie(RAMPE,rampes.t);let poses=0;
    for(let i=0;i<r.lots.length;i++){
      const q=r.lots[i],n=(i+1<r.lots.length?r.lots[i+1].de:r.ni)-q.de;if(!n)continue;
      const p=q.mode.savant?SAVANT:SIMPLE;emploie(p);if(!(poses&(p===SAVANT?2:1))){gl.uniform2f(p.T,2/T.tw,2/T.th);poses|=p===SAVANT?2:1;p.M0=null;}
      if(melange!==q.mode){const f=q.mode.f;gl.blendFuncSeparate(f[0],f[1],f[2],f[3]);melange=q.mode;}
      for(let j=0;j<q.t.length;j++)lie(j,q.t[j]);
      const m=q.masque;if(m){lie(MASQUE,m.T.b.t);gl.uniform4f(p.M,1/m.T.tw,1/m.T.th,m.x+q.dx,m.y+q.dy);p.M0=m;}else if(p.M0!==0){gl.uniform4f(p.M,0,0,0,0);p.M0=0;}
      let fond=null;
      if(p===SAVANT&&q.tout){
        // Ce mélange couvre toute la toile : elle passe sur une autre, et la première lui sert de modèle. Rien n'est recopié.
        gl.uniform1i(p.mode,q.mode.savant);fond=t;t=T.b.t=prend(T.tw,T.th);for(let j=0;j<16;j++)if(liees[j]===t)lie(j,vide);lie(FOND,fond);gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);
      }else if(p===SAVANT){
        gl.uniform1i(p.mode,q.mode.savant);fond=prend(T.tw,T.th);branche(fond);const [x0,y0,x1,y1]=q.zone;gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,x0,y0,x0,y0,x1-x0,y1-y0);lie(RESTE,vide);lie(FOND,fond);stats.copies++;
      }
      gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,q.de*4);stats.lots++;
      if(fond){lie(FOND,vide);rend(fond);}
    }
    if(partie)gl.disable(gl.SCISSOR_TEST);
    stats.passes++;stats.sommets+=r.nv;t.mip=t.mip&&(branche(t),regle(false),false);T.change++;T.fixe=tour;relache(r);
    if(T.e&&T!==principale)peintes.add(T);
  }
  const peintes=new Set(),PAGE=[[22,21,24],[50,47,42]]; // PAGE : ce que l'on voit, la nuit puis le jour, là où le jeu laisse un petit vide dans son décor (sous la bordure du trottoir).

  // --- Les dégradés ------------------------------------------------------------------------------------
  // Chacun tient sur une ligne de 256 points, au même endroit tant qu'on s'en sert.
  const rampes={t:{g:texture(),lus:null},places:new Map(),lignes:new Array(RAMPES).fill(null),points:new Uint8Array(256*RAMPES*4),suite:0,de:RAMPES,a:0};
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,RAMPES,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  function envoieRampes(){
    const R=rampes;if(R.de>=R.a)return;branche(R.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,R.de,256,R.a-R.de,gl.RGBA,gl.UNSIGNED_BYTE,R.points,R.de*1024);R.de=RAMPES;R.a=0;
  }
  function ligne(d){
    let q=d.q;if(q&&rampes.lignes[q.n]===q&&!d.neuf){q.vu=tour;return q.n;}
    const cle=d.s.join();d.neuf=false;q=rampes.places.get(cle);if(q){q.vu=tour;d.q=q;return q.n;}
    let n=rampes.suite;for(let k=0;k<RAMPES;k++,n=(n+1)%RAMPES){const o=rampes.lignes[n];if(!o||o.vu<tour)break;}
    rampes.suite=(n+1)%RAMPES;const o=rampes.lignes[n];if(o)rampes.places.delete(o.cle);
    rampes.lignes[n]=q={n,cle,vu:tour};rampes.places.set(cle,q);d.q=q;
    const s=[];for(let i=0;i<d.s.length;i+=2)s.push([d.s[i],couleur(d.s[i+1]),i]);s.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
    const P=rampes.points;let j=0,k=n*1024;
    for(let i=0;i<256;i++){
      const t=i/255;while(j<s.length&&s[j][0]<=t)j++;const A=s[max(0,j-1)],B=s[min(s.length-1,j)],u=B[0]>A[0]?(t-A[0])/(B[0]-A[0]):0,a=A[1],b=B[1],m=(x,y)=>x+(y-x)*min(1,max(0,u)),f=m(a>>>24,b>>>24)/255;
      P[k++]=round(m(a&255,b&255)*f);P[k++]=round(m(a>>8&255,b>>8&255)*f);P[k++]=round(m(a>>16&255,b>>16&255)*f);P[k++]=round(f*255);
    }
    rampes.de=min(rampes.de,n);rampes.a=max(rampes.a,n+1);return n;
  }
  class Degrade{
    constructor(...c){this.p=c;this.s=[];this.q=null;this.neuf=true;}
    addColorStop(ou,teinte){this.s.push(ou,teinte);this.neuf=true;}
  }

  // --- Les couleurs ------------------------------------------------------------------------------------
  const plume=brut(4,4,{willReadFrequently:true}),teintes=new Map();
  function couleur(s){
    let v=teintes.get(s);if(v!==undefined)return v;
    let m;const octet=x=>min(255,max(0,round(x)));
    if(s.charCodeAt(0)===35&&/^#[0-9a-f]+$/i.test(s)){const h=s.length<6?s.slice(1).replace(/./g,'$&$&'):s.slice(1),n=i=>parseInt(h.slice(i,i+2),16);if(h.length===6||h.length===8)v=(n(0)|n(2)<<8|n(4)<<16|(h.length===8?n(6):255)<<24)>>>0;}
    else if(m=/^rgba?\(\s*([-\d.e]+)[\s,]+([-\d.e]+)[\s,]+([-\d.e]+)(?:[\s,/]+([-\d.e]+)(%?))?\s*\)$/i.exec(s))v=(octet(+m[1])|octet(+m[2])<<8|octet(+m[3])<<16|octet((m[4]===undefined?1:m[5]?m[4]/100:+m[4])*255)<<24)>>>0;
    if(v===undefined){plume.fillStyle='#000';plume.fillStyle=s;const r=plume.fillStyle;v=r===s||r==='#000000'&&s!=='black'?r==='#000000'?0xff000000:0:couleur(r);}
    if(teintes.size>6000)teintes.clear();teintes.set(s,v);return v;
  }

  // --- Ce que l'on est en train de peindre ---------------------------------------------------------------
  // cible : la toile. DX, DY : le décalage d'un masque. D : la découpe. Puis l'encre : sa place dans l'image (ux…v0), son bord (RA, RB), sa couleur, son genre, sa force.
  let cible,DX=0,DY=0,D,ux=0,uy=0,u0=0,vx=0,vy=0,v0=0,RA=0,RB=0,COL=0,GENRE=0,RANG=0,INFO=0,FORCE=1;
  // La forme : un parallélogramme (px…by), des contours (formes, sens), ou un trait déjà préparé.
  // Ou bien l'encre d'un parallélogramme dans une découpe creuse (3), ou des traits droits (4 : droits, six nombres chacun).
  let FORME=0,px=0,py=0,ax=0,ay=0,bx=0,by=0,X0=0,Y0=0,X1=0,Y1=0,formes=null,traits=null,droits=null;
  let P=new Float64Array(1024),Q=new Float64Array(1024);
  function sommet(r,x,y,f){const F=r.F,U=r.U,k=r.nv*PAS;F[k]=x+DX;F[k+1]=y+DY;F[k+2]=ux*x+uy*y+u0;F[k+3]=vx*x+vy*y+v0;U[k+4]=RA;U[k+5]=RB;U[k+6]=COL;F[k+7]=f;U[k+8]=INFO;return r.nv++;}
  const dedans=(d,x0,y0,x1,y1)=>{for(let i=0;i<d.n;i++)if(max(d.nx[i]*x0,d.nx[i]*x1)+max(d.ny[i]*y0,d.ny[i]*y1)>d.k[i]+.01)return false;return true;};
  // Coupe les n points de P par la découpe, côté par côté.
  function coupe(n){
    for(let i=0;i<D.n&&n>2;i++){
      const a=D.nx[i],b=D.ny[i],k=D.k[i];let m=0,x0=P[2*n-2],y0=P[2*n-1],d0=a*x0+b*y0-k;
      for(let j=0;j<n;j++){const x=P[2*j],y=P[2*j+1],d=a*x+b*y-k;if(d<=0!==d0<=0){const t=d0/(d0-d);Q[2*m]=x0+(x-x0)*t;Q[2*m+1]=y0+(y-y0)*t;m++;}if(d<=0){Q[2*m]=x;Q[2*m+1]=y;m++;}x0=x;y0=y;d0=d;}
      const s=P;P=Q;Q=s;n=m;if(2*n+8>P.length){P=Float64Array.from({length:P.length*2},(_,i)=>P[i]||0);Q=new Float64Array(P.length);}
    }
    return n;
  }
  // Une forme sans creux : les n points de P. C'est la fonction la plus appelée : elle écrit elle-même ses sommets.
  function convexe(r,n){
    const p=P;let m=0;for(let i=0;i<n;i++){const x=p[2*i],y=p[2*i+1];if(m&&abs(x-p[2*m-2])<.004&&abs(y-p[2*m-1])<.004)continue;p[2*m]=x;p[2*m+1]=y;m++;}
    while(m>1&&abs(p[0]-p[2*m-2])<.004&&abs(p[1]-p[2*m-1])<.004)m--;n=m;if(n<3)return;
    let aire=0,long=0,x0=p[2*n-2],y0=p[2*n-1];for(let i=0;i<n;i++){const x=p[2*i],y=p[2*i+1],u=x-x0,v=y-y0;aire+=x0*y-x*y0;long+=sqrt(u*u+v*v);x0=x;y0=y;}
    const s=aire<0?-1:1;aire=abs(aire)/2;if(aire<1e-4)return;
    const fin=2*aire/long,d=min(.5,fin/2),f=FORCE*(fin<1?2*fin/(1+fin):1);agrandit(r,2*n,9*n);
    const F=r.F,U=r.U,I=r.I,de=r.nv,dx=DX,dy=DY,A=ux,B=uy,C=u0,G=vx,H=vy,K=v0,ra=RA,rb=RB,col=COL,info=INFO;let k=r.ni,q=de*PAS;
    x0=p[2*n-2];y0=p[2*n-1];let x1=p[0],y1=p[1],u=x1-x0,v=y1-y0,l=s/(sqrt(u*u+v*v)||1),ax=v*l,ay=-u*l;
    for(let i=0;i<n;i++){
      const j=i+1<n?i+1:0,x2=p[2*j],y2=p[2*j+1];u=x2-x1;v=y2-y1;l=s/(sqrt(u*u+v*v)||1);const bx=v*l,by=-u*l,g=1/max(.35,1+ax*bx+ay*by),mx=(ax+bx)*g,my=(ay+by)*g;
      let x=x1-mx*d,y=y1-my*d;F[q]=x+dx;F[q+1]=y+dy;F[q+2]=A*x+B*y+C;F[q+3]=G*x+H*y+K;U[q+4]=ra;U[q+5]=rb;U[q+6]=col;F[q+7]=f;U[q+8]=info;
      x=x1+mx*.5;y=y1+my*.5;F[q+9]=x+dx;F[q+10]=y+dy;F[q+11]=A*x+B*y+C;F[q+12]=G*x+H*y+K;U[q+13]=ra;U[q+14]=rb;U[q+15]=col;F[q+16]=0;U[q+17]=info;q+=18;
      const a=de+2*i,b=de+2*j;if(i>1){I[k]=de;I[k+1]=a-2;I[k+2]=a;k+=3;}I[k]=a;I[k+1]=a+1;I[k+2]=b;I[k+3]=b;I[k+4]=a+1;I[k+5]=b+1;k+=6;
      x1=x2;y1=y2;ax=bx;ay=by;
    }
    r.nv=de+2*n;r.ni=k;
  }
  // Coupe des triangles déjà posés (depuis le sommet v0 et l'ordre i0) par les côtés d'une découpe. La frange se coupe avec le reste.
  let dehors=new Uint32Array(256);const A3=new Float64Array(240),B3=new Float64Array(240);
  function taille(r,v0,i0,D){for(let s=0;s<D.n;s+=30)taille30(r,v0,i0,D.n<=30?D:{n:min(30,D.n-s),nx:D.nx.slice(s,s+30),ny:D.ny.slice(s,s+30),k:D.k.slice(s,s+30)});}
  function taille30(r,v0,i0,D){
    const n=D.n,{nx,ny,k}=D,nv=r.nv-v0;if(dehors.length<nv)dehors=new Uint32Array(nv*2);let tout=0;
    for(let i=0;i<nv;i++){const q=(v0+i)*PAS,x=r.F[q]-DX,y=r.F[q+1]-DY;let b=0;for(let j=0;j<n;j++)if(nx[j]*x+ny[j]*y>k[j]+1e-4)b|=1<<j;dehors[i]=b;tout|=b;}
    if(!tout)return;const fin=r.ni,avant=r.I.slice(i0,fin);r.ni=i0;
    for(let t=0;t<avant.length;t+=3){
      const a=avant[t],b=avant[t+1],c=avant[t+2],ba=dehors[a-v0],bb=dehors[b-v0],bc=dehors[c-v0];if(ba&bb&bc)continue;const ou=ba|bb|bc;
      if(!ou){agrandit(r,0,3);r.I[r.ni++]=a;r.I[r.ni++]=b;r.I[r.ni++]=c;continue;}
      let p=A3,q=B3,m=3;const F=r.F;p[0]=F[a*PAS]-DX;p[1]=F[a*PAS+1]-DY;p[2]=F[a*PAS+7];p[3]=F[b*PAS]-DX;p[4]=F[b*PAS+1]-DY;p[5]=F[b*PAS+7];p[6]=F[c*PAS]-DX;p[7]=F[c*PAS+1]-DY;p[8]=F[c*PAS+7];
      for(let j=0;j<n&&m>2;j++){
        if(!(ou&1<<j))continue;const u=nx[j],v=ny[j],w=k[j];let o=0,X=p[3*m-3],Y=p[3*m-2],Z=p[3*m-1],e=u*X+v*Y-w;
        for(let i=0;i<m;i++){const x=p[3*i],y=p[3*i+1],z=p[3*i+2],d=u*x+v*y-w;if(d<=0!==e<=0){const t=e/(e-d);q[o]=X+(x-X)*t;q[o+1]=Y+(y-Y)*t;q[o+2]=Z+(z-Z)*t;o+=3;}if(d<=0){q[o]=x;q[o+1]=y;q[o+2]=z;o+=3;}X=x;Y=y;Z=z;e=d;}
        const s=p;p=q;q=s;m=o/3;
      }
      if(m<3)continue;agrandit(r,m,3*m);const de=r.nv;for(let i=0;i<m;i++)sommet(r,p[3*i],p[3*i+1],p[3*i+2]);for(let i=2;i<m;i++){r.I[r.ni++]=de;r.I[r.ni++]=de+i-1;r.I[r.ni++]=de+i;}
    }
  }
  const pile=v=>abs(v-round(v))<.02;
  function parallelogramme(r){
    if(D.n&&!dedans(D,X0,Y0,X1,Y1)){P[0]=px;P[1]=py;P[2]=px+ax;P[3]=py+ay;P[4]=px+ax+bx;P[5]=py+ay+by;P[6]=px+bx;P[7]=py+by;const n=coupe(4);if(n>2)convexe(r,n);return;}
    const aire=abs(ax*by-ay*bx),W=aire/hypot(bx,by),H=aire/hypot(ax,ay);if(!(W>.002&&H>.002))return;
    if(ay===0&&bx===0&&pile(px)&&pile(py)&&pile(px+ax)&&pile(py+by)){
      agrandit(r,4,6);const a=sommet(r,px,py,FORCE),I=r.I;sommet(r,px+ax,py,FORCE);sommet(r,px+ax,py+by,FORCE);sommet(r,px,py+by,FORCE);let k=r.ni;I[k++]=a;I[k++]=a+1;I[k++]=a+2;I[k++]=a;I[k++]=a+2;I[k++]=a+3;r.ni=k;return;
    }
    let f=FORCE,i=.5/W,j=.5/H;const o=-i,u=-j;if(W<1){i=.5;f*=2*W/(1+W);}if(H<1){j=.5;f*=2*H/(1+H);}
    agrandit(r,8,30);const a=r.nv,I=r.I,s=(g,h,f)=>sommet(r,px+ax*g+bx*h,py+ay*g+by*h,f);
    s(i,j,f);s(1-i,j,f);s(1-i,1-j,f);s(i,1-j,f);s(o,u,0);s(1-o,u,0);s(1-o,1-u,0);s(o,1-u,0);
    let k=r.ni;I[k++]=a;I[k++]=a+1;I[k++]=a+2;I[k++]=a;I[k++]=a+2;I[k++]=a+3;
    for(let n=0;n<4;n++){const b=a+n,c=a+(n+1)%4;I[k++]=b;I[k++]=b+4;I[k++]=c;I[k++]=c;I[k++]=b+4;I[k++]=c+4;}r.ni=k;
  }

  // --- Découper une forme creuse en triangles -------------------------------------------------------------
  // L : [x, y, …] de tous les contours à la suite. bouts : où finit chacun ; le premier est le tour, les autres sont des trous. Le tour tourne dans un sens, les trous dans l'autre.
  function triangles(L,bouts){
    const croix=(a,b,c)=>(L[2*b]-L[2*a])*(L[2*c+1]-L[2*a+1])-(L[2*b+1]-L[2*a+1])*(L[2*c]-L[2*a]);
    let suite=[];for(let i=0;i<bouts[0];i++)suite.push(i);
    const trous=[];for(let h=1;h<bouts.length;h++){const t=[];for(let i=bouts[h-1];i<bouts[h];i++)t.push(i);let m=0;t.forEach((v,i)=>{if(L[2*v]>L[2*t[m]])m=i;});trous.push([...t.slice(m),...t.slice(0,m)]);}
    trous.sort((a,b)=>L[2*b[0]]-L[2*a[0]]);
    for(const t of trous){
      // Le pont : le point du tour le plus proche que l'on voit depuis le trou.
      const x=L[2*t[0]],y=L[2*t[0]+1];let mieux=-1,dist=1e18;
      const coupeTout=(x1,y1)=>{for(let i=0;i<suite.length;i++){const a=suite[i],b=suite[(i+1)%suite.length],ax=L[2*a],ay=L[2*a+1],bx=L[2*b],by=L[2*b+1];if(ax===x1&&ay===y1||bx===x1&&by===y1)continue;const s=(px,py,qx,qy,rx,ry)=>(qx-px)*(ry-py)-(qy-py)*(rx-px);if(s(x,y,x1,y1,ax,ay)*s(x,y,x1,y1,bx,by)<0&&s(ax,ay,bx,by,x,y)*s(ax,ay,bx,by,x1,y1)<0)return true;}return false;};
      for(let i=0;i<suite.length;i++){const v=suite[i],d=(L[2*v]-x)**2+(L[2*v+1]-y)**2;if(d<dist&&!coupeTout(L[2*v],L[2*v+1])){dist=d;mieux=i;}}
      if(mieux<0)continue;suite=[...suite.slice(0,mieux+1),...t,t[0],...suite.slice(mieux)];
    }
    const sortie=[];let n=suite.length,i=0,rate=0;
    while(n>3&&rate<n){
      const a=suite[(i+n-1)%n],b=suite[i%n],c=suite[(i+1)%n],s=croix(a,b,c);let oreille=s>1e-9;
      if(oreille)for(let j=0;j<n;j++){const q=suite[j];if(q===a||q===b||q===c)continue;const X=L[2*q],Y=L[2*q+1];if(X===L[2*a]&&Y===L[2*a+1]||X===L[2*b]&&Y===L[2*b+1]||X===L[2*c]&&Y===L[2*c+1])continue;if(croix(a,b,q)>=0&&croix(b,c,q)>=0&&croix(c,a,q)>=0){oreille=false;break;}}
      if(oreille||abs(s)<=1e-9){if(oreille)sortie.push(a,b,c);suite.splice(i%n,1);n--;rate=0;if(i>=n)i=0;}else{i=(i+1)%n;rate++;}
    }
    if(n===3)sortie.push(suite[0],suite[1],suite[2]);return sortie;
  }
  const aire=p=>{let a=0;for(let i=0,n=p.length,x=p[n-2],y=p[n-1];i<n;i+=2){a+=x*p[i+1]-p[i]*y;x=p[i];y=p[i+1];}return a/2;};
  function bombe(p){
    const n=p.length;let s=0,cx=0,cy=0,X=0,Y=0,x0=p[n-2],y0=p[n-1],ux=x0-p[n-4],uy=y0-p[n-3],mx=0,my=0;
    for(let i=0;i<n;i+=2){
      const x=p[i],y=p[i+1],vx=x-x0,vy=y-y0,k=ux*vy-uy*vx;if(k>1e-7||k<-1e-7){if(s&&k>0!==s>0)return false;s=k;}
      const a=vx>1e-7?1:vx<-1e-7?-1:0,b=vy>1e-7?1:vy<-1e-7?-1:0;if(a){if(!X)mx=a;else if(a!==X)cx++;X=a;}if(b){if(!Y)my=b;else if(b!==Y)cy++;Y=b;}ux=vx;uy=vy;x0=x;y0=y;
    }
    if(X!==mx)cx++;if(Y!==my)cy++;return cx<=2&&cy<=2;
  }
  const contient=(p,x,y)=>{let w=0;for(let i=0,n=p.length,x0=p[n-2],y0=p[n-1];i<n;i+=2){const x1=p[i],y1=p[i+1];if(y0<=y!==y1<=y&&(x1-x0)*(y-y0)/(y1-y0)+x0>x)w+=y1>y0?1:-1;x0=x1;y0=y1;}return w;};
  // Range les contours d'un tracé : lesquels sont des formes, lesquels sont des trous. Le résultat reste vrai quand le tracé est déplacé, tourné ou étiré.
  function range(anneaux,regle){
    if(anneaux.length===1&&anneaux[0].c)return [{p:[anneaux[0].p],convexe:true,tri:null,m:null}];
    const a=[];for(const q of anneaux){let p=q.p,n=p.length;while(n>6&&abs(p[0]-p[n-2])<1e-6&&abs(p[1]-p[n-1])<1e-6)n-=2;if(n<p.length)p=p.slice(0,n);if(n>=6&&abs(aire(p))>1e-9)a.push(p);}
    if(a.length===1)return [{p:[a[0]],convexe:bombe(a[0]),tri:null,m:null}];
    const infos=a.map(p=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<p.length;i+=2){x0=min(x0,p[i]);x1=max(x1,p[i]);y0=min(y0,p[i+1]);y1=max(y1,p[i+1]);}return {p,x0,y0,x1,y1,s:aire(p)>0?1:-1,autour:0,nombre:0,parent:null,taille:abs(aire(p))};});
    for(const q of infos)for(const o of infos)if(o!==q&&o.taille>q.taille&&o.x0<=q.x0+1e-3&&o.x1>=q.x1-1e-3&&o.y0<=q.y0+1e-3&&o.y1>=q.y1-1e-3&&contient(o.p,(q.p[0]+q.p[2]+q.p[4])/3,(q.p[1]+q.p[3]+q.p[5])/3)){q.autour+=o.s;q.nombre++;if(!q.parent||o.taille<q.parent.taille)q.parent=o;}
    const groupes=new Map();
    for(const q of infos){const avant=regle==='evenodd'?q.nombre%2:q.autour,apres=regle==='evenodd'?(q.nombre+1)%2:q.autour+q.s;if(!avant&&apres)groupes.set(q,{p:[q.p],convexe:false,tri:null});}
    for(const q of infos){const avant=regle==='evenodd'?q.nombre%2:q.autour,apres=regle==='evenodd'?(q.nombre+1)%2:q.autour+q.s;if(avant&&!apres){let o=q.parent;while(o&&!groupes.has(o))o=o.parent;if(o)groupes.get(o).p.push(q.p);}}
    for(const [q,g] of groupes)g.convexe=g.p.length===1&&bombe(q.p);return [...groupes.values()];
  }
  function etudie(g){
    // Le tour dans le sens positif, les trous dans l'autre : la frange est toujours dehors.
    const L=[],b=[];for(const [i,p] of g.p.entries()){const q=aire(p)>0===(i===0)?p:null;if(q)for(let j=0;j<p.length;j++)L.push(p[j]);else for(let j=p.length-2;j>=0;j-=2)L.push(p[j],p[j+1]);b.push(L.length/2);}g.L=L;g.b=b;g.tri=triangles(L,b);
  }
  function creuse(r,g){
    if(!g.tri&&g.o){if(!g.o.tri)etudie(g.o);g.L=g.o.L;g.b=g.o.b;g.tri=g.o.tri;}else if(!g.tri)etudie(g);
    const L=g.L,M=g.m,n=L.length/2;agrandit(r,2*n,g.tri.length+6*n);const de=r.nv,I=r.I,s=M&&M.a*M.d-M.b*M.c<0?-1:1;let k=r.ni,debut=0;
    const X=i=>M?M.a*L[2*i]+M.c*L[2*i+1]+M.e:L[2*i],Y=i=>M?M.b*L[2*i]+M.d*L[2*i+1]+M.f:L[2*i+1];
    for(const bout of g.b){
      const c=bout-debut;let x0=X(bout-1),y0=Y(bout-1),x1=X(debut),y1=Y(debut),l=hypot(x1-x0,y1-y0)||1,ax=(y1-y0)/l*s,ay=(x0-x1)/l*s;
      for(let i=0;i<c;i++){
        const j=i+1<c?i+1:0,x2=X(debut+j),y2=Y(debut+j);l=hypot(x2-x1,y2-y1);const bx=l?(y2-y1)/l*s:ax,by=l?(x1-x2)/l*s:ay,g=1/max(.35,1+ax*bx+ay*by),mx=(ax+bx)*g*.5,my=(ay+by)*g*.5;
        sommet(r,x1-mx,y1-my,FORCE);sommet(r,x1+mx,y1+my,0);const a=de+2*(debut+i),b=de+2*(debut+j);I[k++]=a;I[k++]=a+1;I[k++]=b;I[k++]=b;I[k++]=a+1;I[k++]=b+1;x1=x2;y1=y2;ax=bx;ay=by;
      }
      debut=bout;
    }
    for(const i of g.tri)I[k++]=de+2*i;r.ni=k;
  }
  function simple(r,g,cote){
    const p=g.p[0],M=g.m,n=p.length/2;if(4*n+64>P.length){P=new Float64Array(8*n+128);Q=new Float64Array(8*n+128);}
    if(M)for(let i=0;i<n;i++){const x=p[2*i],y=p[2*i+1];P[2*i]=M.a*x+M.c*y+M.e;P[2*i+1]=M.b*x+M.d*y+M.f;}else for(let i=0;i<2*n;i++)P[i]=p[i];
    const m=cote?coupe(n):n;if(m>2)convexe(r,m);
  }
  function contours(r){
    const cote=D.n&&!dedans(D,X0,Y0,X1,Y1);
    for(const g of formes){if(g.convexe){simple(r,g,cote);continue;}const v=r.nv,i=r.ni;creuse(r,g);if(cote)taille(r,v,i,D);}
  }
  // L'encre d'un parallélogramme vue à travers une découpe creuse : c'est la découpe qui est peinte, coupée par les côtés de l'image.
  function atravers(r){
    const s=ax*by-ay*bx<0?-1:1,l=hypot(ax,ay)||1,h=hypot(bx,by)||1,a=[ay/l*s,-ax/l*s],b=[-by/h*s,bx/h*s],g=D,c={n:4+D.n,nx:[a[0],-a[0],b[0],-b[0]],ny:[a[1],-a[1],b[1],-b[1]],k:[a[0]*px+a[1]*py,-a[0]*(px+bx)-a[1]*(py+by),b[0]*px+b[1]*py,-b[0]*(px+ax)-b[1]*(py+ay)]};
    for(let i=0;i<D.n;i++){c.nx.push(D.nx[i]);c.ny.push(D.ny[i]);c.k.push(D.k[i]);}
    D=c;for(const f of g.g){if(f.convexe){simple(r,f,true);continue;}const v=r.nv,i=r.ni;creuse(r,f);taille(r,v,i,c);}D=g;
  }
  function lignes(r){for(let i=0;i<droits.length;i+=6){px=droits[i];py=droits[i+1];ax=droits[i+2];ay=droits[i+3];bx=droits[i+4];by=droits[i+5];X0=px+min(0,ax)+min(0,bx);X1=px+max(0,ax)+max(0,bx);Y0=py+min(0,ay)+min(0,by);Y1=py+max(0,ay)+max(0,by);if(visible())parallelogramme(r);}}
  // Un trait : une bande, quatre points de large (frange, bord, bord, frange). Chaque étape : [x, y, demi-largeur en x, en y, force].
  function bandes(r){
    const v0=r.nv,i0=r.ni;
    for(const {p,ferme} of traits){
      const n=p.length/5;if(n<2)continue;agrandit(r,4*n,18*n);const de=r.nv,I=r.I;let k=r.ni;
      for(let i=0;i<n;i++){
        const x=p[5*i],y=p[5*i+1],ox=p[5*i+2],oy=p[5*i+3],l=hypot(ox,oy)||1e-6,w=2*l,fin=w<1,i0=fin?0:1-.5/l,i1=1+.5/l,f=FORCE*p[5*i+4]*(fin?2*w/(1+w):1);
        sommet(r,x+ox*i1,y+oy*i1,0);sommet(r,x+ox*i0,y+oy*i0,f);sommet(r,x-ox*i0,y-oy*i0,f);sommet(r,x-ox*i1,y-oy*i1,0);
        if(i+1<n||ferme){const a=de+4*i,b=de+4*(i+1<n?i+1:0);for(let j=0;j<3;j++){I[k++]=a+j;I[k++]=a+j+1;I[k++]=b+j;I[k++]=b+j;I[k++]=a+j+1;I[k++]=b+j+1;}}
      }
      r.ni=k;
    }
    if(D.n&&!dedans(D,X0,Y0,X1,Y1))taille(r,v0,i0,D);
  }

  // --- Poser --------------------------------------------------------------------------------------------
  // Hors de la découpe, rien n'est envoyé.
  const visible=()=>X1>D.x0&&X0<D.x1&&Y1>D.y0&&Y0<D.y1;
  function lot(mode,t){
    const r=cible.r||carnet(cible),q=r.lots[r.lots.length-1],m=D.m;
    if(q&&q.mode===mode&&q.masque===m&&q.dx===DX&&q.dy===DY&&!mode.savant){if(!t)return 0;const i=q.t.indexOf(t);if(i>=0)return i;if(q.t.length<IMAGES){q.t.push(t);return q.t.length-1;}}
    const n={mode,masque:m,dx:DX,dy:DY,de:r.ni,t:t?[t]:[],zone:null,tout:!!mode.savant&&!m&&!D.n&&FORME===0&&ay===0&&bx===0&&X0<=0&&Y0<=0&&X1>=cible.w&&Y1>=cible.h&&cible.tw===cible.w&&cible.th===cible.h};
    if(mode.savant)n.zone=[max(0,floor(max(X0,D.x0)+DX)-1),max(0,floor(max(Y0,D.y0)+DY)-1),min(cible.w,ceil(min(X1,D.x1)+DX)+1),min(cible.h,ceil(min(Y1,D.y1)+DY)+1)];
    if(m)lecture(r,m.T.b.t,0,0,m.T.w,m.T.h);
    r.lots.push(n);return 0;
  }
  function etale(mode,t){
    INFO=(GENRE|lot(mode,t)<<8|RANG<<16)>>>0;const r=cible.r;
    r.x0=min(r.x0,max(X0,D.x0)+DX-1);r.y0=min(r.y0,max(Y0,D.y0)+DY-1);r.x1=max(r.x1,min(X1,D.x1)+DX+1);r.y1=max(r.y1,min(Y1,D.y1)+DY+1);
    if(FORME===0)parallelogramme(r);else if(FORME===1)contours(r);else if(FORME===2)bandes(r);else if(FORME===3)atravers(r);else lignes(r);
  }
  // t : l'image posée, s'il y en a une. [x0, y0, x1, y1] : ce qu'on y lit.
  function pose(mode,t){
    // Une découpe creuse : l'image est peinte à travers elle. Pour le reste (rare), elle devient un masque.
    const garde=D;if(D.g){if(FORME===0&&!mode.savant)FORME=3;else D=enMasque(D);}
    if(D.m){if(D.m.tour!==tour)refaitMasque(D.m);if(D.m.T.r)execute(D.m.T);if(!D.m.T.b.t){D=garde;return;}}
    if(mode===MULTIPLIE&&!cible.opaque){etale(MULTIPLIE,t);etale(MULTIPLIE_BIS,t);}
    else{
      if(mode.savant&&GENRE===0&&mode.savant<3){
        const c=[COL&255,COL>>8&255,COL>>16&255].map(v=>v/255),a=(COL>>>24)/255,doux=mode.savant===1;
        // Éclaircir d'une couleur unie ne demande pas de relire l'écran : chaque point est multiplié.
        const g=doux?c.every(v=>v>=.5)&&a*FORCE*max(...c.map(v=>2*v-1))<.06?c.map(v=>.55*(2*v-1)):null:a===1&&cible.opaque&&c.every(v=>v<=.5)?c.map(v=>1/(1-v)-1):null;
        if(g){const col=COL;COL=(round(g[0]*255)|round(g[1]*255)<<8|round(g[2]*255)<<16|round(a*255)<<24)>>>0;etale(GAIN,null);COL=col;D=garde;return;}
      }
      etale(mode,t);
    }
    D=garde;
  }
  const u16=v=>min(65535,max(0,round(v*65535)));
  function encre(c,style,force){
    FORCE=force;if(!(force>.0015))return false;
    if(typeof style==='string'){COL=couleur(style);if(!(COL>>>24))return false;ux=uy=u0=vx=vy=v0=0;RA=RB=GENRE=RANG=0;return true;}
    if(!(style instanceof Degrade)){stats.inconnus.add('encre '+(style?.constructor?.name||typeof style));return false;}
    if(!style.s.length)return false;const det=c.a*c.d-c.b*c.c,p=style.p;if(abs(det)<1e-12)return false;
    const xx=c.d/det,xy=-c.c/det,x0=-(xx*c.e+xy*c.f),yx=-c.b/det,yy=c.a/det,y0=-(yx*c.e+yy*c.f);COL=0;RB=0;RANG=ligne(style);
    if(p.length===4){const gx=p[2]-p[0],gy=p[3]-p[1],l=gx*gx+gy*gy;if(!l)return false;ux=(xx*gx+yx*gy)/l;uy=(xy*gx+yy*gy)/l;u0=((x0-p[0])*gx+(y0-p[1])*gy)/l;vx=vy=v0=0;RA=0;GENRE=3;}
    else{const R=p[5];if(!(R>0))return false;ux=xx/R;uy=xy/R;u0=(x0-p[3])/R;vx=yx/R;vy=yy/R;v0=(y0-p[4])/R;RA=u16(min(.999,p[2]/R));GENRE=4;if(p[2]>R)stats.inconnus.add('dégradé retourné');}
    return true;
  }

  // --- Les découpes ---------------------------------------------------------------------------------------
  // x0…y1 : sa place. n, nx, ny, k : ses côtés, quand elle n'a pas de creux. m : son masque, quand elle est compliquée.
  // g : les contours d'une découpe creuse, tant qu'elle n'a pas eu besoin d'un masque. q : ce masque, une fois fait.
  const entiere=T=>({x0:0,y0:0,x1:T.w,y1:T.h,n:0,nx:null,ny:null,k:null,p:null,m:null,g:null,q:null});
  const masques=[];
  function refaitMasque(m){m.tour=tour;m.fait();}
  function masque(avant,x0,y0,x1,y1,g){
    x0=floor(max(x0-1,avant.x0));y0=floor(max(y0-1,avant.y0));x1=ceil(min(x1+1,avant.x1));y1=ceil(min(y1+1,avant.y1));
    const d={x0,y0,x1:max(x0,x1),y1:max(y0,y1),n:0,nx:null,ny:null,k:null,p:null,m:null,g:null,q:null};if(x1<=x0||y1<=y0)return d;
    const T=new Toile(x1-x0,y1-y0),m=d.m={T,x:x0,y:y0,tour,fait:()=>{
      const s=[cible,DX,DY,D,ux,uy,u0,vx,vy,v0,RA,RB,COL,GENRE,RANG,FORCE,FORME,X0,Y0,X1,Y1,formes];
      T.vide();cible=T;DX=-x0;DY=-y0;D=avant;ux=uy=u0=vx=vy=v0=0;RA=RB=GENRE=RANG=0;COL=0xffffffff;FORCE=1;FORME=1;formes=g;X0=x0;Y0=y0;X1=x1;Y1=y1;pose(DESSUS,null);masques.push(T);stats.masques++;window.KoreaPuce?.espion?.('masque',FORME);
      [cible,DX,DY,D,ux,uy,u0,vx,vy,v0,RA,RB,COL,GENRE,RANG,FORCE,FORME,X0,Y0,X1,Y1,formes]=s;
    }};
    m.fait();return d;
  }
  function enMasque(d){if(!d.q||d.q.m&&d.q.m.tour!==tour)d.q=d.g?masque({...d,g:null,q:null},d.x0,d.y0,d.x1,d.y1,d.g):masque({...d,n:0,g:null,q:null},d.x0,d.y0,d.x1,d.y1,[{p:[d.p],convexe:true,tri:null,m:null}]);return d.q;}
  const rien=d=>({x0:d.x0,y0:d.y0,x1:d.x0,y1:d.y0,n:0,nx:null,ny:null,k:null,p:null,m:null,g:null,q:null});
  function decoupe(d,anneaux,regle,M){
    if(d.g)d=enMasque(d);const g=range(anneaux,regle);if(!g.length)return rien(d);
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,p=null;
    for(const f of g){const q=f.p[0];p=M?new Array(q.length):q.slice();for(let i=0;i<q.length;i+=2){let x=q[i],y=q[i+1];if(M){const X=M.a*x+M.c*y+M.e;y=M.b*x+M.d*y+M.f;x=X;p[i]=x;p[i+1]=y;}if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
    if(g.length>1||!g[0].convexe)return {x0:max(d.x0,x0-1),y0:max(d.y0,y0-1),x1:min(d.x1,x1+1),y1:min(d.y1,y1+1),n:d.n,nx:d.nx,ny:d.ny,k:d.k,p:d.p,m:d.m,g:g.map(f=>({p:f.p,convexe:f.convexe,tri:null,o:f,m:M})),q:null};
    // Une découpe sans creux, dans une autre : il en reste une seule.
    if(d.n&&!dedans(d,x0,y0,x1,y1)){const s=D;while(P.length<p.length*2+2*d.n+64){P=new Float64Array(P.length*2);Q=new Float64Array(P.length);}for(let i=0;i<p.length;i++)P[i]=p[i];D=d;const n=coupe(p.length/2);D=s;if(n<3)return rien(d);
      p=new Array(2*n);x0=y0=1e9;x1=y1=-1e9;for(let i=0;i<2*n;i+=2){const x=p[i]=P[i],y=p[i+1]=P[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
    const n=p.length,s=aire(p)<0?-1:1,nx=[],ny=[],k=[];let x=p[n-2],y=p[n-1];for(let i=0;i<n;i+=2){const X=p[i],Y=p[i+1],l=hypot(X-x,Y-y);if(l>1e-5){const a=(Y-y)/l*s,b=(x-X)/l*s;nx.push(a);ny.push(b);k.push(a*X+b*Y);}x=X;y=Y;}
    return {x0:max(d.x0,x0),y0:max(d.y0,y0),x1:min(d.x1,x1),y1:min(d.y1,y1),n:nx.length,nx,ny,k,p,m:d.m,g:null,q:null};
  }

  // --- Les tracés ------------------------------------------------------------------------------------------
  // Les courbes deviennent de petits segments, plus nombreux quand elles sont grandes à l'écran. Chaque morceau : {p: [x, y, …], f: fermé}.
  const ECART=.18,CERCLES=[8,12,16,20,24,32,40,48,64,80].map(n=>{const t=new Float64Array(2*n);for(let i=0;i<n;i++){t[2*i]=cos(TAU*i/n);t[2*i+1]=sin(TAU*i/n);}return t;}),DROIT={a:1,b:0,c:0,d:1,e:0,f:0};
  class Chemin{
    constructor(){this.s=[];this.p=null;this.x=this.y=0;this.dx=this.dy=0;this.g=1;}
    raz(){this.s=[];this.p=null;}
    bouge(m,x,y){this.p=[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f];this.s.push({p:this.p,f:false});this.x=this.dx=x;this.y=this.dy=y;}
    ligne(m,x,y){if(!this.p||this.s[this.s.length-1].c){if(this.p){const q=this.s[this.s.length-1];q.c=q.rond=false;q.p.push(q.p[0],q.p[1]);this.p.push(m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f);this.x=x;this.y=y;return;}if(!this.s.length){this.bouge(m,x,y);return;}this.bouge(m,this.dx,this.dy);}this.p.push(m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f);this.x=x;this.y=y;}
    ferme(){const q=this.s[this.s.length-1];if(q&&this.p){q.f=true;this.p=null;this.x=this.dx;this.y=this.dy;}}
    quadratique(m,x1,y1,x,y){
      if(!this.p)this.ligne(m,this.s.length?this.dx:x1,this.s.length?this.dy:y1);const p=this.p,n0=p.length,X0=p[n0-2],Y0=p[n0-1],X1=m.a*x1+m.c*y1+m.e,Y1=m.b*x1+m.d*y1+m.f,X2=m.a*x+m.c*y+m.e,Y2=m.b*x+m.d*y+m.f;
      const n=min(32,max(1,ceil(sqrt(hypot(X0-2*X1+X2,Y0-2*Y1+Y2)*this.g/(4*ECART)))));for(let i=1;i<=n;i++){const t=i/n,u=1-t;p.push(u*u*X0+2*u*t*X1+t*t*X2,u*u*Y0+2*u*t*Y1+t*t*Y2);}this.x=x;this.y=y;
    }
    cubique(m,x1,y1,x2,y2,x,y){
      if(!this.p)this.ligne(m,this.s.length?this.dx:x1,this.s.length?this.dy:y1);const p=this.p,n0=p.length,X0=p[n0-2],Y0=p[n0-1],X1=m.a*x1+m.c*y1+m.e,Y1=m.b*x1+m.d*y1+m.f,X2=m.a*x2+m.c*y2+m.e,Y2=m.b*x2+m.d*y2+m.f,X3=m.a*x+m.c*y+m.e,Y3=m.b*x+m.d*y+m.f;
      const n=min(48,max(1,ceil(sqrt(.75*max(hypot(X0-2*X1+X2,Y0-2*Y1+Y2),hypot(X1-2*X2+X3,Y1-2*Y2+Y3))*this.g/ECART))));
      for(let i=1;i<=n;i++){const t=i/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;p.push(a*X0+b*X1+c*X2+d*X3,a*Y0+b*Y1+c*Y2+d*Y3);}this.x=x;this.y=y;
    }
    ellipse(m,x,y,rx,ry,rot,a0,a1,envers){
      let arc=a1-a0;if(!envers){if(arc>=TAU-1e-6)arc=TAU;else{arc%=TAU;if(arc<0)arc+=TAU;}}else if(-arc>=TAU-1e-6)arc=-TAU;else{arc%=TAU;if(arc>0)arc-=TAU;}
      const cr=rot?cos(rot):1,sr=rot?sin(rot):0,R=max(rx*max(hypot(m.a,m.b),hypot(m.c,m.d)),ry*max(hypot(m.a,m.b),hypot(m.c,m.d)))*this.g,plein=abs(arc)>TAU-1e-6&&!this.p,n=abs(arc)/2/sqrt(2*min(.3,ECART/max(.2,R)));
      // Le centre et les deux rayons, à l'écran.
      const X=m.a*x+m.c*y+m.e,Y=m.b*x+m.d*y+m.f,ax=rx*(cr*m.a+sr*m.c),ay=rx*(cr*m.b+sr*m.d),bx=ry*(cr*m.c-sr*m.a),by=ry*(cr*m.d-sr*m.b);
      if(plein){let k=0;while(k<9&&CERCLES[k].length<2*n)k++;const t=CERCLES[k],l=t.length,p=new Array(l);for(let i=0;i<l;i+=2){p[i]=X+ax*t[i]+bx*t[i+1];p[i+1]=Y+ay*t[i]+by*t[i+1];}this.p=p;this.s.push({p,f:false,rond:true,c:true});this.dx=x+rx*cos(a0)*cr;this.dy=y+rx*cos(a0)*sr;this.x=this.dx;this.y=this.dy;return;}
      const pas=min(80,max(2,ceil(n))),u=cos(arc/pas),v=sin(arc/pas);let c=cos(a0),d=sin(a0);const x0=x+rx*c*cr-ry*d*sr,y0=y+rx*c*sr+ry*d*cr;if(this.p)this.ligne(m,x0,y0);else{this.bouge(m,x0,y0);}
      for(let i=0;i<pas;i++){const e=c*u-d*v;d=d*u+c*v;c=e;this.p.push(X+ax*c+bx*d,Y+ay*c+by*d);}this.x=x+rx*c*cr-ry*d*sr;this.y=y+rx*c*sr+ry*d*cr;
    }
    rect(m,x,y,w,h){this.bouge(m,x,y);this.ligne(m,x+w,y);this.ligne(m,x+w,y+h);this.ligne(m,x,y+h);this.s[this.s.length-1].c=true;this.ferme();this.dx=this.x=x;this.dy=this.y=y;}
    arrondi(m,x,y,w,h,r=0){
      let l=(Array.isArray(r)?r:[r]).map(v=>typeof v==='number'?v:v?.x||0);l=l.length===1?[l[0],l[0],l[0],l[0]]:l.length===2?[l[0],l[1],l[0],l[1]]:l.length===3?[l[0],l[1],l[2],l[1]]:l;
      if(w<0){x+=w;w=-w;l=[l[1],l[0],l[3],l[2]];}if(h<0){y+=h;h=-h;l=[l[3],l[2],l[1],l[0]];}
      const k=min(1,w/max(1e-9,l[0]+l[1]),w/max(1e-9,l[2]+l[3]),h/max(1e-9,l[1]+l[2]),h/max(1e-9,l[3]+l[0])),[a,b,c,d]=l.map(v=>v*k);
      this.bouge(m,x+a,y);this.ligne(m,x+w-b,y);if(b)this.ellipse(m,x+w-b,y+b,b,b,0,-PI/2,0);this.ligne(m,x+w,y+h-c);if(c)this.ellipse(m,x+w-c,y+h-c,c,c,0,0,PI/2);this.ligne(m,x+d,y+h);if(d)this.ellipse(m,x+d,y+h-d,d,d,0,PI/2,PI);this.ligne(m,x,y+a);if(a)this.ellipse(m,x+a,y+a,a,a,0,PI,PI*1.5);this.s[this.s.length-1].c=true;this.ferme();this.x=this.dx=x;this.y=this.dy=y;
    }
    coin(m,x1,y1,x2,y2,r){
      const ax=this.x-x1,ay=this.y-y1,bx=x2-x1,by=y2-y1,la=hypot(ax,ay),lb=hypot(bx,by),k=ax*by-ay*bx;if(!la||!lb||!r||abs(k)<1e-9){this.ligne(m,x1,y1);return;}
      const a=acos(max(-1,min(1,(ax*bx+ay*by)/la/lb))),t=r/tan(a/2),px=x1+ax/la*t,py=y1+ay/la*t,qx=x1+bx/lb*t,qy=y1+by/lb*t,h=r/sin(a/2),mx=ax/la+bx/lb,my=ay/la+by/lb,lm=hypot(mx,my),cx=x1+mx/lm*h,cy=y1+my/lm*h;
      this.ligne(m,px,py);this.ellipse(m,cx,cy,r,r,0,atan2(py-cy,px-cx),atan2(qy-cy,qx-cx),k>0);
    }
    // Un tracé écrit comme dans un fichier SVG.
    texte(m,d){
      const J=d.match(/[a-z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi)||[];let i=0,c='',ax=0,ay=0,avant='';const n=()=>+J[i++],nombre=()=>i<J.length&&!/^[a-z]$/i.test(J[i]);
      while(i<J.length){
        if(!nombre())c=J[i++];const r=c===c.toLowerCase(),X=r?this.x:0,Y=r?this.y:0,C=c.toUpperCase();
        if(C==='Z'){this.ferme();avant=C;continue;}
        if(!nombre())break;
        if(C==='M'){this.bouge(m,X+n(),Y+n());c=r?'l':'L';}
        else if(C==='L')this.ligne(m,X+n(),Y+n());else if(C==='H')this.ligne(m,X+n(),this.y);else if(C==='V')this.ligne(m,this.x,Y+n());
        else if(C==='C'||C==='S'){let x1,y1;if(C==='C'){x1=X+n();y1=Y+n();}else{x1='CS'.includes(avant)&&avant?2*this.x-ax:this.x;y1='CS'.includes(avant)&&avant?2*this.y-ay:this.y;}ax=X+n();ay=Y+n();const x=X+n(),y=Y+n();this.cubique(m,x1,y1,ax,ay,x,y);}
        else if(C==='Q'||C==='T'){if(C==='Q'){ax=X+n();ay=Y+n();}else{ax='QT'.includes(avant)&&avant?2*this.x-ax:this.x;ay='QT'.includes(avant)&&avant?2*this.y-ay:this.y;}const x=X+n(),y=Y+n();this.quadratique(m,ax,ay,x,y);}
        else if(C==='A'){
          let rx=abs(n()),ry=abs(n());const phi=n()*PI/180;
          // Les deux drapeaux peuvent être collés au nombre qui suit.
          const drapeau=()=>{const s=J[i];if(s.length>1&&/^[01]/.test(s)&&!/^[01]\.?$/.test(s)){J[i]=s.slice(1);return +s[0];}i++;return +s;};
          const grand=drapeau(),sens=drapeau(),x=X+n(),y=Y+n(),x0=this.x,y0=this.y;if(!rx||!ry||x===x0&&y===y0){this.ligne(m,x,y);avant=C;continue;}
          const cp=cos(phi),sp=sin(phi),u=(x0-x)/2*cp+(y0-y)/2*sp,v=-(x0-x)/2*sp+(y0-y)/2*cp,l=(u/rx)**2+(v/ry)**2;if(l>1){rx*=sqrt(l);ry*=sqrt(l);}
          const q=(grand===sens?-1:1)*sqrt(max(0,(rx*rx*ry*ry-rx*rx*v*v-ry*ry*u*u)/(rx*rx*v*v+ry*ry*u*u))),cu=q*rx*v/ry,cv=-q*ry*u/rx,cx=cu*cp-cv*sp+(x0+x)/2,cy=cu*sp+cv*cp+(y0+y)/2;
          this.ellipse(m,cx,cy,rx,ry,phi,atan2((v-cv)/ry,(u-cu)/rx),atan2((-v-cv)/ry,(-u-cu)/rx),!sens);this.x=x;this.y=y;
        }else{stats.inconnus.add('tracé '+c);break;}
        avant=C;
      }
    }
  }
  // Path2D, qui se souvient en plus de ses gestes. Une toile ordinaire s'en sert comme avant.
  const Natif=window.Path2D,M6=m=>({a:m.a??1,b:m.b??0,c:m.c??0,d:m.d??1,e:m.e??0,f:m.f??0});
  class Trace extends Natif{
    constructor(d){super(d);this.g=d instanceof Trace?[...d.g]:typeof d==='string'?[['texte',d]]:[];this.plats=new Map();}
    note(...g){this.g.push(g);if(this.plats.size)this.plats.clear();}
    addPath(p,m){super.addPath(p,m);this.note('ajoute',p,m?M6(m):null);}
    moveTo(x,y){super.moveTo(x,y);this.note('bouge',x,y);}
    lineTo(x,y){super.lineTo(x,y);this.note('ligne',x,y);}
    closePath(){super.closePath();this.note('ferme');}
    quadraticCurveTo(...a){super.quadraticCurveTo(...a);this.note('quadratique',...a);}
    bezierCurveTo(...a){super.bezierCurveTo(...a);this.note('cubique',...a);}
    arc(x,y,r,a,b,c){super.arc(x,y,r,a,b,c);this.note('ellipse',x,y,r,r,0,a,b,c);}
    ellipse(...a){super.ellipse(...a);this.note('ellipse',...a);}
    rect(...a){super.rect(...a);this.note('rect',...a);}
    roundRect(...a){super.roundRect(...a);this.note('arrondi',...a);}
    arcTo(...a){super.arcTo(...a);this.note('coin',...a);}
    rejoue(c,m){for(const [n,...a] of this.g)if(n==='ferme')c.ferme();else if(n==='ajoute'){const b=a[1]||DROIT;c.p=null;a[0].rejoue(c,{a:m.a*b.a+m.c*b.b,b:m.b*b.a+m.d*b.b,c:m.a*b.c+m.c*b.d,d:m.b*b.c+m.d*b.d,e:m.a*b.e+m.c*b.f+m.e,f:m.b*b.e+m.d*b.f+m.f});c.p=null;}else c[n](m,...a);}
    // Ses segments, pour cette taille à l'écran, et la façon de le remplir : calculés une seule fois.
    plat(m){const g=2**ceil(log2(max(1e-3,hypot(m.a,m.b),hypot(m.c,m.d))));let q=this.plats.get(g);if(!q){const c=new Chemin();c.g=g;this.rejoue(c,DROIT);this.plats.set(g,q={s:c.s,nonzero:null,evenodd:null});if(this.plats.size>6)this.plats.delete(this.plats.keys().next().value);}return q;}
  }
  window.Path2D=Trace;

  // --- Les images -------------------------------------------------------------------------------------------
  // Chaque image est envoyée une fois à la puce, avec ses versions réduites. MEMOIRE : au-delà, celles que l'on n'a pas vues depuis longtemps rendent leur place.
  const images=new Map(),MEMOIRE=matchMedia('(pointer: coarse)').matches?250e6:600e6,TOILE=Symbol('toile'),ETAT=Symbol('état');let poids=0;
  function envoie(q,s,mip=true){
    branche(q.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,s);regle(mip);if(mip)gl.generateMipmap(gl.TEXTURE_2D);
    poids-=q.octets;q.octets=q.tw*q.th*(mip?5.4:4);poids+=q.octets;q.t.mip=mip;stats.envois++;
  }
  function garde(s,w,h,tw,th,quoi,mip){const q={w,h,pw:w,ph:h,tw,th,t:{g:texture(),lus:null,mip:false},octets:0,vu:tour,version:0};envoie(q,quoi,mip);images.set(s,q);return q;}
  const oublie=s=>{const q=images.get(s);if(!q)return;images.delete(s);for(let i=0;i<16;i++)if(liees[i]===q.t)lie(i,vide);gl.deleteTexture(q.t.g);poids-=q.octets;};
  function source(s){
    const T=s[TOILE];if(T){if(T.r)execute(T);return T.b.t?T:null;}
    let q=images.get(s);
    if(s instanceof HTMLImageElement){
      if(q){q.vu=tour;return q;}if(!s.complete||!s.naturalWidth)return null;
      s.addEventListener('load',()=>oublie(s),{once:true});let quoi=s,w=s.naturalWidth,h=s.naturalHeight;
      if(/\.svg(?:$|\?)|^data:image\/svg/.test(s.src)){const c=brut(w*2,h*2);c.drawImage(s,0,0,w*2,h*2);quoi=c.canvas;}
      stats.surprises=(stats.surprises||0)+1;return garde(s,w,h,quoi.width||w,quoi.height||h,quoi,true);
    }
    const w=s.videoWidth||s.width,h=s.videoHeight||s.height;if(!w||!h)return null;
    const v=s[ETAT]?.v??(s instanceof HTMLCanvasElement?tour:0);
    if(q&&(q.w!==w||q.h!==h)){oublie(s);q=null;}if(!q){q=garde(s,w,h,w,h,s,w*h>4096);q.version=v;}else if(q.version!==v){envoie(q,s,q.t.mip);q.version=v;}
    q.vu=tour;return q;
  }

  // --- Le pinceau ---------------------------------------------------------------------------------------------
  class Matrice{
    constructor(a,b,c,d,e,f){this.a=this.m11=a;this.b=this.m12=b;this.c=this.m21=c;this.d=this.m22=d;this.e=this.m41=e;this.f=this.m42=f;}
    transformPoint({x=0,y=0}){return {x:this.a*x+this.c*y+this.e,y:this.b*x+this.d*y+this.f,z:0,w:1};}
    multiply(m){return new Matrice(this.a*m.a+this.c*m.b,this.b*m.a+this.d*m.b,this.a*m.c+this.c*m.d,this.b*m.c+this.d*m.d,this.a*m.e+this.c*m.f+this.e,this.b*m.e+this.d*m.f+this.f);}
    inverse(){const d=this.a*this.d-this.b*this.c;return new Matrice(this.d/d,-this.b/d,-this.c/d,this.a/d,(this.c*this.f-this.d*this.e)/d,(this.b*this.e-this.a*this.f)/d);}
  }
  const CALME=Object.freeze({font:'10px sans-serif',textAlign:'start',textBaseline:'alphabetic',direction:'inherit',letterSpacing:'0px',filter:'none',shadowColor:'rgba(0, 0, 0, 0)',flou:0,shadowOffsetX:0,shadowOffsetY:0,miterLimit:10,lineDashOffset:0,imageSmoothingEnabled:true,pointille:[],ombre:false,detour:false,suite:new Map()});
  const copieEtat=(a,b)=>{a.a=b.a;a.b=b.b;a.c=b.c;a.d=b.d;a.e=b.e;a.f=b.f;a.D=b.D;a._alpha=b._alpha;a.mode=b.mode;a.fillStyle=b.fillStyle;a.strokeStyle=b.strokeStyle;a._ligne=b._ligne;a.lineCap=b.lineCap;a.lineJoin=b.lineJoin;a.imageSmoothingQuality=b.imageSmoothingQuality;a.R=b.R;};
  const textes=new Map();document.fonts?.addEventListener?.('loadingdone',()=>{for(const q of textes.values()){gl.deleteTexture(q.t.g);poids-=q.octets;}textes.clear();liees.fill(null);});
  class Pinceau{
    constructor(T,canvas){this.T=T;this.canvas=canvas;this.raz();}
    raz(){
      this.a=this.d=1;this.b=this.c=this.e=this.f=0;this.D=entiere(this.T);this._alpha=1;this.mode=DESSUS;this.fillStyle=this.strokeStyle='#000000';this._ligne=1;this.lineCap='butt';this.lineJoin='miter';this.imageSmoothingQuality='low';this.R=CALME;this.n=0;
      this.pile=[];this.ch=new Chemin();
    }
    reset(){this.T.vide();this.raz();}
    get globalAlpha(){return this._alpha;}set globalAlpha(v){if(v>=0&&v<=1)this._alpha=+v;}
    get globalCompositeOperation(){return this.mode.nom;}set globalCompositeOperation(v){const m=MODES[v];if(m)this.mode=m;else stats.inconnus.add('mélange '+v);}
    get lineWidth(){return this._ligne;}set lineWidth(v){if(v>0&&v<Infinity)this._ligne=+v;}
    get shadowBlur(){return this.R.flou;}set shadowBlur(v){if(v>=0&&v<Infinity)this.regle('flou',+v);}
    // suite : les réglages déjà vus après celui-ci. Le jeu repasse toujours par les mêmes.
    regle(n,v){if(this.R[n]===v)return;const S=this.R.suite,cle=n+v,vu=S.get(cle);if(vu){this.R=vu;return;}const R={...this.R,[n]:v,suite:new Map()};R.ombre=(R.flou>0||!!R.shadowOffsetX||!!R.shadowOffsetY)&&couleur(R.shadowColor)>>>24>0;R.detour=R.ombre||R.filter!=='none'&&!!R.filter;this.R=R;if(S.size>60)S.clear();S.set(cle,R);}
    save(){const n=this.n++;copieEtat(this.pile[n]||(this.pile[n]={}),this);}
    restore(){if(this.n)copieEtat(this,this.pile[--this.n]);}
    translate(x,y){this.e+=this.a*x+this.c*y;this.f+=this.b*x+this.d*y;}
    scale(x,y=x){this.a*=x;this.b*=x;this.c*=y;this.d*=y;}
    rotate(t){const u=cos(t),v=sin(t),{a,b,c,d}=this;this.a=a*u+c*v;this.b=b*u+d*v;this.c=c*u-a*v;this.d=d*u-b*v;}
    transform(a,b,c,d,e,f){const {a:A,b:B,c:C,d:G}=this;this.a=A*a+C*b;this.b=B*a+G*b;this.c=A*c+C*d;this.d=B*c+G*d;this.e+=A*e+C*f;this.f+=B*e+G*f;}
    setTransform(a=1,b=0,c=0,d=1,e=0,f=0){if(typeof a==='object'){const m=M6(a);this.a=m.a;this.b=m.b;this.c=m.c;this.d=m.d;this.e=m.e;this.f=m.f;return;}this.a=+a;this.b=+b;this.c=+c;this.d=+d;this.e=+e;this.f=+f;}
    resetTransform(){this.setTransform();}
    getTransform(){return new Matrice(this.a,this.b,this.c,this.d,this.e,this.f);}

    beginPath(){this.ch.raz();}
    moveTo(x,y){this.ch.bouge(this,x,y);}
    lineTo(x,y){this.ch.ligne(this,x,y);}
    closePath(){this.ch.ferme();}
    quadraticCurveTo(a,b,c,d){this.ch.quadratique(this,a,b,c,d);}
    bezierCurveTo(a,b,c,d,e,f){this.ch.cubique(this,a,b,c,d,e,f);}
    arc(x,y,r,a,b,c){this.ch.ellipse(this,x,y,r,r,0,a,b,c);}
    ellipse(x,y,rx,ry,rot,a,b,c){this.ch.ellipse(this,x,y,rx,ry,rot,a,b,c);}
    arcTo(a,b,c,d,r){this.ch.coin(this,a,b,c,d,r);}
    rect(x,y,w,h){this.ch.rect(this,x,y,w,h);}
    roundRect(x,y,w,h,r){this.ch.arrondi(this,x,y,w,h,r);}

    createLinearGradient(a,b,c,d){return new Degrade(a,b,c,d);}
    createRadialGradient(a,b,c,d,e,f){return new Degrade(a,b,c,d,e,f);}
    createPattern(){stats.inconnus.add('motif');return null;}
    setLineDash(l){if(l.length||this.R.pointille.length)this.regle('pointille',l.length%2?[...l,...l]:[...l]);}
    getLineDash(){return [...this.R.pointille];}
    measureText(t){for(const n of ['font','textAlign','textBaseline','letterSpacing'])plume[n]=this[n];return plume.measureText(t);}
    isPointInPath(p,x,y,r){return p instanceof Natif?plume.isPointInPath(p,x,y,r):this.ch.s.some(q=>contient(q.p,p,x));}
    createImageData(w,h){return plume.createImageData(w,h);}

    // Prépare la pose. Faux : rien à peindre, ou ce dessin demande un détour (rare).
    _pret(){cible=this.T;DX=DY=0;D=this.D;}
    _place(x,y,w,h){
      const {a,b,c,d}=this;px=a*x+c*y+this.e;py=b*x+d*y+this.f;ax=a*w;ay=b*w;bx=c*h;by=d*h;FORME=0;
      X0=px+min(0,ax)+min(0,bx);X1=px+max(0,ax)+max(0,bx);Y0=py+min(0,ay)+min(0,by);Y1=py+max(0,ay)+max(0,by);
    }
    _couvre(){return !this.D.n&&!this.D.m&&!this.D.g&&(ay===0&&bx===0||ax===0&&by===0)&&X0<=.01&&Y0<=.01&&X1>=this.T.w-.01&&Y1>=this.T.h-.01;}
    _toutpris(){const {z,r,w,h}=this.T,D=this.D,dans=(a,b,c,d)=>X0<=max(0,a)&&Y0<=max(0,b)&&X1>=min(w,c)&&Y1>=min(h,d);return !D.n&&!D.m&&!D.g&&ay===0&&bx===0&&(!z||dans(...z))&&(!r||dans(r.x0,r.y0,r.x1,r.y1));}
    clearRect(x,y,w,h){
      this._pret();this._place(x,y,w,h);// L'écran repart toujours d'une toile neuve, même si l'arrondi laisse un bord : la puce d'un téléphone n'a alors rien à relire.
      if(this._couvre()||this._toutpris()||this.T===principale&&X0<=2&&Y0<=2&&X1>=this.T.w-2&&Y1>=this.T.h-2){this.T.vide();return;}if(!visible()||!this.T.r&&!this.T.b.t)return;
      FORCE=1;COL=0xffffffff;ux=uy=u0=vx=vy=v0=0;RA=RB=GENRE=RANG=0;pose(EFFACE,null);
    }
    fillRect(x,y,w,h){
      if(this.R.detour)return rare(this,'fillRect',[x,y,w,h]);
      this._pret();this._place(x,y,w,h);const m=this.mode,autour=m.entier&&!this._couvre();if(autour&&!(ay===0&&bx===0))return rare(this,'fillRect',[x,y,w,h]);
      if(m===COPIE&&!autour)this.T.vide();const z=autour&&[X0,Y0,X1,Y1];if(visible()&&encre(this,this.fillStyle,this._alpha))pose(m,null);if(z)efface(this,z);
    }
    strokeRect(x,y,w,h){const g=this.ch;this.ch=new Chemin();this.ch.rect(this,x,y,w,h);this.stroke();this.ch=g;}
    _formes(a,b){
      const t=a instanceof Trace?a:null,regle=(t?b:a)==='evenodd'?'evenodd':'nonzero';let g;
      if(t){const p=t.plat(this);g=p[regle]??=range(p.s,regle);for(const q of g)q.m=this;}else g=range(this.ch.s,regle);
      X0=Y0=1e9;X1=Y1=-1e9;
      for(const q of g){const p=q.p[0];for(let i=0;i<p.length;i+=2){let x=p[i],y=p[i+1];if(t){const X=this.a*x+this.c*y+this.e;y=this.b*x+this.d*y+this.f;x=X;}if(x<X0)X0=x;if(x>X1)X1=x;if(y<Y0)Y0=y;if(y>Y1)Y1=y;}}
      FORME=1;formes=g;return g.length>0;
    }
    fill(a,b){
      if(this.R.detour||this.mode.entier)return rare(this,'fill',[a,b]);
      this._pret();if(this._formes(a,b)&&visible()&&encre(this,this.fillStyle,this._alpha))pose(this.mode,null);formes=null;
    }
    clip(a,b){
      const t=a instanceof Trace?a:null,regle=(t?b:a)==='evenodd'?'evenodd':'nonzero',M=t?{a:this.a,b:this.b,c:this.c,d:this.d,e:this.e,f:this.f}:null;
      this.D=decoupe(this.D,t?t.plat(this).s:this.ch.s,regle,M);
    }
    stroke(a){
      if(this.R.detour||this.mode.entier)return rare(this,'stroke',[a]);
      this._pret();const t=a instanceof Trace?a:null;let s=this.ch.s;if(t)s=t.plat(this).s.map(q=>({f:q.f,rond:q.rond,p:q.p.map((v,i,p)=>i%2?this.b*p[i-1]+this.d*v+this.f:this.a*v+this.c*p[i+1]+this.e)}));
      if(this._droits(s)){if(visible()&&encre(this,this.strokeStyle,this._alpha))pose(this.mode,null);droits=null;return;}
      traits=rubans(s,this);if(!traits.length)return;X0=Y0=1e9;X1=Y1=-1e9;
      for(const {p} of traits)for(let i=0;i<p.length;i+=5){const u=abs(p[i+2])+1,v=abs(p[i+3])+1;if(p[i]-u<X0)X0=p[i]-u;if(p[i]+u>X1)X1=p[i]+u;if(p[i+1]-v<Y0)Y0=p[i+1]-v;if(p[i+1]+v>Y1)Y1=p[i+1]+v;}
      FORME=2;if(visible()&&encre(this,this.strokeStyle,this._alpha))pose(this.mode,null);traits=null;
    }
    // Des traits droits et fins : chacun est un simple rectangle incliné.
    _droits(s){
      if(this.R.pointille.length||!s.length)return false;const {a,b,c,d}=this,e=sqrt(abs(a*d-b*c)),hw=this._ligne/2*e;if(abs(hypot(a,b)-hypot(c,d))>.002*e||abs(a*c+b*d)>.002*e*e||this.lineCap==='round'&&hw>1.6)return false;
      for(let i=0;i<s.length;i++)if(s[i].p.length!==4)return false;
      const o=[],bout=this.lineCap==='butt'?0:this.lineCap==='square'?hw:hw*.785;X0=Y0=1e9;X1=Y1=-1e9;
      for(const {p} of s){
        let u=p[2]-p[0],v=p[3]-p[1];const l=hypot(u,v);if(l<.01&&!bout)continue;if(l<.01){u=1;v=0;}else{u/=l;v/=l;}
        const x=p[0]-u*bout+v*hw,y=p[1]-v*bout-u*hw,L=l+2*bout,ax=u*L,ay=v*L,bx=-2*v*hw,by=2*u*hw;o.push(x,y,ax,ay,bx,by);
        X0=min(X0,x+min(0,ax)+min(0,bx)-1);X1=max(X1,x+max(0,ax)+max(0,bx)+1);Y0=min(Y0,y+min(0,ay)+min(0,by)-1);Y1=max(Y1,y+max(0,ay)+max(0,by)+1);
      }
      droits=o;FORME=4;return true;
    }
    drawImage(s,a,b,c,d,e,f,g,h){
      const n=arguments.length;if(this.R.detour)return rare(this,'drawImage',[...arguments]);
      let q=source(s);if(!q)return;let sx=0,sy=0,sw=q.w,sh=q.h,x=a,y=b,w=q.w,l=q.h;
      if(n>6){sx=a;sy=b;sw=c;sh=d;x=e;y=f;w=g;l=h;if(sw<0){sx+=sw;sw=-sw;}if(sh<0){sy+=sh;sh=-sh;}}else if(n>4){w=c;l=d;}
      if(w<0){x+=w;w=-w;}if(l<0){y+=l;l=-l;}if(!(sw>0&&sh>0&&w>0&&l>0))return;
      // Ce qui dépasse de l'image n'existe pas.
      if(sx<0){const k=-sx/sw;x+=w*k;w-=w*k;sw+=sx;sx=0;}if(sy<0){const k=-sy/sh;y+=l*k;l-=l*k;sh+=sy;sy=0;}
      if(sx+sw>q.w){const k=(q.w-sx)/sw;if(k<=0)return;w*=k;sw=q.w-sx;}if(sy+sh>q.h){const k=(q.h-sy)/sh;if(k<=0)return;l*=k;sh=q.h-sy;}
      this._pret();this._place(x,y,w,l);const m=this.mode,autour=m.entier&&!this._couvre();if(autour&&!(ay===0&&bx===0))return rare(this,'drawImage',[...arguments]);const z=autour&&[X0,Y0,X1,Y1];
      if(!(this._alpha>.0015)||!visible()){if(z)efface(this,z);return;}
      if(q===this.T)q=double(q);if(m===COPIE&&!autour)this.T.vide();
      imageSur(this,q,sx,sy,sw,sh,x,y,w,l);FORCE=this._alpha;COL=0xffffffff;pose(m,q.t);if(q.b&&cible.r)lecture(cible.r,q.t,sx,sy,sx+sw,sy+sh);if(z)efface(this,z);
    }
    fillText(t,x,y,l){texte(this,t,x,y,l,false);}
    strokeText(t,x,y,l){texte(this,t,x,y,l,true);}
    getImageData(x,y,w,h){
      const T=this.T;execute(T);const sortie=plume.createImageData(w,h);if(!T.b.t)return sortie;stats.relectures++;
      const o=sortie.data,b=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,T.b.t.f);gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);
      for(let i=0;i<b.length;i+=4){const a=b[i+3];if(a){const k=255/a;o[i]=b[i]*k;o[i+1]=b[i+1]*k;o[i+2]=b[i+2]*k;o[i+3]=a;}}return sortie;
    }
    putImageData(image,x,y){
      const c=brut(image.width,image.height);c.putImageData(image,0,0);this.save();this.setTransform(1,0,0,1,0,0);this.D=entiere(this.T);this._alpha=1;this.mode=DESSUS;this.filter='none';this.shadowColor='#0000';
      this.clearRect(x,y,image.width,image.height);this.drawImage(c.canvas,x,y);execute(this.T);oublie(c.canvas);this.restore();
    }
    getContextAttributes(){return {alpha:true,desynchronized:false,colorSpace:'srgb',willReadFrequently:false};}
  }
  for(const n of ['font','textAlign','textBaseline','direction','letterSpacing','filter','shadowColor','shadowOffsetX','shadowOffsetY','miterLimit','lineDashOffset','imageSmoothingEnabled'])Object.defineProperty(Pinceau.prototype,n,{get(){return this.R[n];},set(v){this.regle(n,v);}});
  // Où chaque point de l'écran tombe dans l'image. Une toile très réduite est lue quatre fois par point ; si elle ne change plus, elle reçoit ses versions réduites.
  function imageSur(c,q,sx,sy,sw,sh,x,y,w,h){
    const det=c.a*c.d-c.b*c.c||1e-12,ku=sw/w/q.pw,kv=sh/h/q.ph;ux=c.d/det*ku;uy=-c.c/det*ku;u0=sx/q.pw-x*ku-(ux*c.e+uy*c.f);vx=-c.b/det*kv;vy=c.a/det*kv;v0=sy/q.ph-y*kv-(vx*c.e+vy*c.f);
    const du=min(.5/q.tw,sw/q.pw/2),dv=min(.5/q.th,sh/q.ph/2);RA=(u16(sx/q.pw+du)|u16(sy/q.ph+dv)<<16)>>>0;RB=(u16((sx+sw)/q.pw-du)|u16((sy+sh)/q.ph-dv)<<16)>>>0;RANG=0;GENRE=1;
    if(!q.b){const g=min(hypot(ux*q.tw,vx*q.th),hypot(uy*q.tw,vy*q.th));if(!(q.g<=g))q.g=g;}
    if(!q.t.mip){const g=max(hypot(ux*q.tw,vx*q.th),hypot(uy*q.tw,vy*q.th));if(g>1.35){if(g>2.6&&q.b&&tour-q.fixe>8){branche(q.t);gl.generateMipmap(gl.TEXTURE_2D);regle(true);q.t.mip=true;stats.reduites=(stats.reduites||0)+1;}else GENRE=2;}}
  }
  // Une toile qui se dessine sur elle-même : on part d'une copie.
  const passagers=[];
  function double(T){execute(T);const C=new Toile(T.w,T.h);C.b.t=prend(C.tw,C.th);branche(C.b.t);gl.bindFramebuffer(gl.FRAMEBUFFER,T.b.t.f);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,T.tw,T.th);passagers.push(C);stats.copies++;return C;}
  // Les bandes d'un trait : une étape par coin, avec sa demi-largeur.
  function rubans(s,c){
    const sortie=[],det=c.a*c.d-c.b*c.c;if(abs(det)<1e-12)return sortie;const e=sqrt(abs(det)),egal=abs(hypot(c.a,c.b)-hypot(c.c,c.d))<.002*e&&abs(c.a*c.c+c.b*c.d)<.002*e*e,hw=c._ligne/2*(egal?e:1);
    // Un pinceau étiré (une ellipse écrasée) se calcule à plat, puis s'étire.
    const M=egal?null:{a:c.d/det,b:-c.b/det,c:-c.c/det,d:c.a/det};
    for(const q of s){
      let p=[];for(let i=0;i<q.p.length;i+=2){const x=M?M.a*(q.p[i]-c.e)+M.c*(q.p[i+1]-c.f):q.p[i],y=M?M.b*(q.p[i]-c.e)+M.d*(q.p[i+1]-c.f):q.p[i+1],n=p.length;if(n&&hypot(x-p[n-2],y-p[n-1])<(M?.01/e:.01))continue;p.push(x,y);}
      let ferme=q.f||q.rond;if(ferme&&p.length>4&&hypot(p[0]-p[p.length-2],p[1]-p[p.length-1])<(M?.01/e:.01))p.length-=2;
      if(p.length<4){if(c.lineCap==='round'&&p.length===2)p.push(p[0]+(M?.01/e:.01),p[1]);else continue;}if(p.length<6)ferme=false;
      for(const m of c.R.pointille.length&&c.R.pointille.some(v=>v>0)?coupures(p,ferme,c.R.pointille.map(v=>v*(egal?e:1)),c.R.lineDashOffset*(egal?e:1)):[{p,ferme}])bande(sortie,m.p,m.ferme,hw,c,M?c:null,e);
    }
    return sortie;
  }
  function coupures(p,ferme,motif,decalage){
    const sortie=[],n=p.length/2,total=motif.reduce((a,b)=>a+b,0);let i=0,reste=((decalage%total)+total)%total;while(reste>=motif[i]){reste-=motif[i];i=(i+1)%motif.length;}reste=motif[i]-reste;let q=i%2?null:[p[0],p[1]];
    for(let k=0;k<(ferme?n:n-1);k++){const x0=p[2*k],y0=p[2*k+1],j=(k+1)%n,x1=p[2*j],y1=p[2*j+1],l=hypot(x1-x0,y1-y0);let fait=0;while(l-fait>reste){fait+=reste;const x=x0+(x1-x0)*fait/l,y=y0+(y1-y0)*fait/l;if(q){q.push(x,y);sortie.push({p:q,ferme:false});q=null;}else q=[x,y];i=(i+1)%motif.length;reste=motif[i];if(sortie.length>4000)return sortie;}reste-=l-fait;q?.push(x1,y1);}
    if(q&&q.length>2)sortie.push({p:q,ferme:false});return sortie;
  }
  function bande(sortie,p,ferme,hw,c,M,e){
    const n=p.length/2;let t=[];const un=M?1/e:1;
    const met=(x,y,ox,oy,f=1)=>{if(M)t.push(M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f,M.a*ox+M.c*oy,M.b*ox+M.d*oy,f);else t.push(x,y,ox,oy,f);};
    const sens=(i,j)=>{const x=p[2*j]-p[2*i],y=p[2*j+1]-p[2*i+1],l=hypot(x,y)||1;return [x/l,y/l];},rond=c.lineCap==='round'&&hw/un>.6,carre=c.lineCap==='square';
    const bout=(x,y,dx,dy,debut)=>{
      const nx=-dy*hw,ny=dx*hw,s=debut?-1:1;
      if(rond){const pas=hw/un>6?6:4,l=[];for(let i=0;i<=pas;i++){const a=PI/2*i/pas,k=hw*sin(a)*s,w=max(.02,cos(a));l.push([x+dx*k,y+dy*k,nx*w,ny*w,1]);}l.push([x+dx*(hw+.5*un)*s,y+dy*(hw+.5*un)*s,nx*.02,ny*.02,0]);if(debut)l.reverse();for(const q of l)met(...q);return;}
      const k=carre?hw:0,a=[x+dx*(k-.5*un)*s,y+dy*(k-.5*un)*s,nx,ny,1],b=[x+dx*(k+.5*un)*s,y+dy*(k+.5*un)*s,nx,ny,0];for(const q of debut?[b,a]:[a,b])met(...q);
    };
    let [dx,dy]=ferme?sens(n-1,0):sens(0,1);if(!ferme)bout(p[0],p[1],dx,dy,true);
    for(let i=ferme?0:1;i<(ferme?n:n-1);i++){
      const x=p[2*i],y=p[2*i+1],[ex,ey]=sens(i,(i+1)%n),k=1+dx*ex+dy*ey,limite=c.lineJoin==='miter'?2/c.R.miterLimit**2:.5;
      if(k>limite&&k>.02){const g=hw/k;met(x,y,-(dy+ey)*g,(dx+ex)*g);}
      else{
        // Un virage serré : la bande s'arrête, l'autre repart, et le coin est comblé.
        met(x,y,-dy*hw,dx*hw);if(c.lineJoin==='round'&&hw/un>.6){const a=atan2(dx,-dy),b=atan2(ex,-ey);let d=b-a;while(d>PI)d-=TAU;while(d<-PI)d+=TAU;const m=max(2,ceil(abs(d)/.5));for(let j=1;j<m;j++){const u=a+d*j/m;met(x,y,cos(u)*hw,sin(u)*hw);}}met(x,y,-ey*hw,ex*hw);
      }
      dx=ex;dy=ey;
    }
    if(!ferme)bout(p[2*n-2],p[2*n-1],dx,dy,false);sortie.push({p:t,ferme:!!ferme});
  }
  // Un texte est écrit une fois par une toile ordinaire, à la taille de l'écran, puis posé comme une image.
  function texte(c,t,x,y,large,trait){
    t=String(t);if(!t)return;if(c.R.detour||c.mode.entier)return rare(c,trait?'strokeText':'fillText',large===undefined?[t,x,y]:[t,x,y,large]);
    const style=trait?c.strokeStyle:c.fillStyle,e=max(.25,min(8,ceil(hypot(c.a,c.b)*16)/16)),l=trait?c._ligne:0,teinte=typeof style==='string'?style:null,cle=[c.font,t,teinte||'d',c.textAlign,c.textBaseline,c.letterSpacing,e,l,c.lineJoin,large??''].join('|');
    let q=teinte&&textes.get(cle);
    if(!q){
      const m=c.measureText(t),g=l+2,G=m.actualBoundingBoxLeft+g,R=(large!==undefined?min(m.actualBoundingBoxRight,large+4):m.actualBoundingBoxRight)+g,A=m.actualBoundingBoxAscent+g,B=m.actualBoundingBoxDescent+g,W=ceil((G+R)*e),H=ceil((A+B)*e);if(!(W>0&&H>0))return;
      const o=brut(W,H);for(const n of ['font','textAlign','textBaseline','letterSpacing','lineJoin'])o[n]=c[n];o.setTransform(e,0,0,e,G*e,A*e);o.lineWidth=l||1;
      let s=style;if(!teinte){const p=style.p,d=p.length===4?o.createLinearGradient(p[0]-x,p[1]-y,p[2]-x,p[3]-y):o.createRadialGradient(p[0]-x,p[1]-y,p[2],p[3]-x,p[4]-y,p[5]);for(let i=0;i<style.s.length;i+=2)d.addColorStop(style.s[i],style.s[i+1]);s=d;}
      o[trait?'strokeStyle':'fillStyle']=s;o[trait?'strokeText':'fillText'](t,0,0,...large===undefined?[]:[large]);
      q={w:W,h:H,pw:W,ph:H,tw:W,th:H,t:{g:texture(),lus:null,mip:false},octets:0,G,A,e};envoie(q,o.canvas,false);stats.textes++;
      if(textes.size>300){const [k,v]=textes.entries().next().value;textes.delete(k);for(let i=0;i<16;i++)if(liees[i]===v.t)lie(i,vide);gl.deleteTexture(v.t.g);poids-=v.octets;}textes.set(teinte?cle:cle+tour+textes.size,q);
    }
    c._pret();c._place(x-q.G,y-q.A,q.w/q.e,q.h/q.e);if(!(c._alpha>.0015)||!visible())return;
    imageSur(c,q,0,0,q.w,q.h,x-q.G,y-q.A,q.w/q.e,q.h/q.e);FORCE=c._alpha;COL=0xffffffff;pose(c.mode,q.t);
  }

  // --- Les détours --------------------------------------------------------------------------------------------
  // Une ombre, un filtre, ou un mélange qui efface autour de la forme : le dessin est d'abord fait à part.
  const identite=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],filtres=new Map();
  function lisFiltre(s){
    let q=filtres.get(s);if(q)return q;let A=identite,flou=0;const fois=(m,n)=>{const r=new Array(16).fill(0);for(let c=0;c<4;c++)for(let l=0;l<4;l++)for(let k=0;k<4;k++)r[c*4+l]+=m[k*4+l]*n[c*4+k];return r;};
    for(const [,nom,v] of s.matchAll(/([a-z-]+)\(([^)]*)\)/g)){
      const x=parseFloat(v)/(v.includes('%')?100:1),colonnes=(a,b,c,d,e,f,g,h,i)=>[a,d,g,0,b,e,h,0,c,f,i,0,0,0,0,1];let m=null;
      if(nom==='blur'){flou=x;continue;}
      if(nom==='brightness')m=[x,0,0,0,0,x,0,0,0,0,x,0,0,0,0,1];else if(nom==='contrast'){const o=.5-.5*x;m=[x,0,0,0,0,x,0,0,0,0,x,0,o,o,o,1];}
      else if(nom==='saturate'||nom==='grayscale'){const k=nom==='saturate'?x:1-min(1,x);m=colonnes(.213+.787*k,.715-.715*k,.072-.072*k,.213-.213*k,.715+.285*k,.072-.072*k,.213-.213*k,.715-.715*k,.072+.928*k);}
      else stats.inconnus.add('filtre '+nom);
      if(m)A=fois(m,A);
    }
    filtres.set(s,q={A,flou});return q;
  }
  function passe(de,T,zone,dx,dy,sigma,n,A){
    const t=T.b.t=prend(T.tw,T.th);for(let i=0;i<16;i++)if(liees[i]===t)lie(i,vide);gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,T.tw,T.th);
    emploie(FILTRER);gl.uniform4f(FILTRER.Z,...zone);gl.uniform2f(FILTRER.T,1/T.tw,1/T.th);gl.uniform2f(FILTRER.D,dx/T.tw,dy/T.th);gl.uniform1f(FILTRER.S,sigma||1);gl.uniform1i(FILTRER.N,n);gl.uniformMatrix4fv(FILTRER.A,false,A);
    branche(de.b.t);gl.disable(gl.BLEND);gl.bindVertexArray(nu);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(plan);gl.enable(gl.BLEND);stats.passes++;
  }
  function filtre(S,zone,A,sigma){
    const n=min(40,ceil(sigma*2.6)),B=new Toile(S.w,S.h);passagers.push(B);
    if(!n){passe(S,B,zone,0,0,1,0,A);return B;}
    // Le premier passage lit un peu plus haut et plus bas : le second en a besoin.
    const C=new Toile(S.w,S.h),large=[zone[0],max(0,zone[1]-n),zone[2],min(S.h,zone[3]+n)];passagers.push(C);passe(S,C,large,1,0,sigma,n,A);passe(C,B,zone,0,1,sigma,n,identite);return B;
  }
  // Pose sur la toile du pinceau c, à sa place (zone), un dessin fait à part. teinte : n'en garder que la forme.
  function compose(c,S,zone,mode,force,teinte){
    if(S.r)execute(S);if(!S.b.t)return;cible=c.T;DX=DY=0;D=c.D;FORME=0;[px,py]=zone;ax=zone[2]-zone[0];by=zone[3]-zone[1];ay=bx=0;X0=px;Y0=py;X1=zone[2];Y1=zone[3];if(!visible())return;
    ux=1/S.tw;vy=1/S.th;uy=vx=0;u0=-px/S.tw;v0=-py/S.th;RA=0;RB=(u16((S.w-.5)/S.tw)|u16((S.h-.5)/S.th)<<16)>>>0;RANG=0;GENRE=teinte===undefined?1:5;COL=teinte??0xffffffff;FORCE=force;pose(mode,S.b.t);if(cible.r)lecture(cible.r,S.b.t,0,0,S.w,S.h);
  }
  function efface(c,[x0,y0,x1,y1]){
    const {w,h}=c.T;c._pret();x0=max(0,x0);y0=max(0,y0);x1=min(w,x1);y1=min(h,y1);FORCE=1;COL=0xffffffff;ux=uy=u0=vx=vy=v0=0;RA=RB=GENRE=RANG=0;
    for(const [a,b,c1,d] of x1<=x0||y1<=y0?[[0,0,w,h]]:[[0,0,w,y0],[0,y1,w,h],[0,y0,x0,y1],[x1,y0,w,y1]]){if(c1-a<.01||d-b<.01)continue;FORME=0;X0=px=a;Y0=py=b;X1=c1;Y1=d;ax=c1-a;by=d-b;ay=bx=0;if(visible())pose(EFFACE,null);}
  }
  function recadre(S,z){
    const r=S.r,F=r.F,[x,y]=z;for(let i=0,q=0;i<r.nv;i++,q+=PAS){F[q]-=x;F[q+1]-=y;}
    for(const q of r.lots){q.dx-=x;q.dy-=y;q.tout=false;}r.x0-=x;r.x1-=x;r.y0-=y;r.y1-=y;S.w=z[2]-x;S.h=z[3]-y;S.tw=S.pw=rond(S.w);S.th=S.ph=rond(S.h);execute(S);return [0,0,S.w,S.h];
  }
  function rare(c,geste,mots){
    stats.rares++;window.KoreaPuce?.espion?.('détour',geste+' '+c.mode.nom+' '+c.R.filter+' flou '+c.R.flou);const T=c.T,S=new Toile(T.w,T.h),p=new Pinceau(S,c.canvas),f=c.filter!=='none'&&c.filter?lisFiltre(c.filter):null,ombre=c.R.ombre;passagers.push(S);
    const meme=(p,dx=0,dy=0)=>{copieEtat(p,c);p.D=entiere(p.T);p.mode=DESSUS;p.filter='none';p.shadowColor='#0000';p._alpha=c._alpha;p.e+=dx;p.f+=dy;p.ch=c.ch;if(dx||dy){p.ch=new Chemin();p.ch.s=c.ch.s.map(q=>({...q,p:q.p.map((v,i)=>v+(i%2?dy:dx))}));}};
    const zone=(S,m)=>{const r=S.r;return r?[max(0,floor(r.x0)-m),max(0,floor(r.y0)-m),min(S.w,ceil(r.x1)+m),min(S.h,ceil(r.y1)+m)]:null;};
    if(ombre&&!f){
      const sigma=c.R.flou/2,m=ceil(sigma*2.6)+1;
      // L'ombre a la forme du dessin, décalée, floue et d'une seule couleur. Puis le dessin lui-même, par-dessus.
      meme(p,c.shadowOffsetX,c.shadowOffsetY);p[geste](...mots);const z=zone(S,m);if(z&&z[2]>z[0]&&z[3]>z[1]){const q=recadre(S,z);compose(c,sigma>.1?filtre(S,q,identite,sigma):S,z,c.mode.entier?DESSUS:c.mode,1,couleur(c.shadowColor));}
      const garde=c.shadowColor;c.shadowColor='#0000';c[geste](...mots);c.shadowColor=garde;return;
    }
    meme(p);p[geste](...mots);const z=zone(S,f?ceil(f.flou*2.6)+1:0);
    if(!z||z[2]<=z[0]||z[3]<=z[1]){if(c.mode.entier)efface(c,[0,0,0,0]);return;}const q=recadre(S,z);compose(c,f?filtre(S,q,f.A,f.flou):S,z,c.mode,1);if(c.mode.entier)efface(c,z);
  }

  // --- Les toiles du jeu ----------------------------------------------------------------------------------------
  // Une toile devient celle de la puce quand le jeu demande son pinceau. Celles de la page, et celles que le jeu relit point par point, restent ordinaires.
  const toutes=new Set();
  const GESTES=['drawImage','fillRect','clearRect','fill','stroke','fillText','strokeText','putImageData','strokeRect','reset'];
  function adopte(e,T){
    e[TOILE]=T;toutes.add(new WeakRef(T));
    for(const [n,D0] of [['width',LARGE],['height',HAUT]])Object.defineProperty(e,n,{configurable:true,get:()=>n==='width'?T.w:T.h,set(v){v=max(0,v|0);if(e===ecran)D0.set.call(e,v);T.taille(n==='width'?v:T.w,n==='width'?T.h:v);T.pinceau?.raz();}});
    return T.pinceau=new Pinceau(T,e);
  }
  const principale=new Toile(ecran.width,ecran.height,ecran);principale.opaque=true;adopte(ecran,principale);
  E.getContext=function(genre,options){
    if(genre!=='2d')return ouvreContexte.call(this,genre,options);if(this[TOILE])return this[TOILE].pinceau;
    if(!this[ETAT]&&!this.isConnected&&!options?.willReadFrequently)return adopte(this,new Toile(this.width,this.height,this));
    const c=ouvreContexte.call(this,genre,options);
    // Une toile ordinaire que la puce lit : elle est renvoyée seulement quand elle a changé.
    if(c&&!this[ETAT]){const q=this[ETAT]={v:1};if(!this.isConnected)for(const n of GESTES)if(c[n]){const geste=c[n];c[n]=function(...a){q.v++;return CanvasRenderingContext2D.prototype[n].apply(this,a);};}}
    return c;
  };
  // Relire une toile de la puce coûte cher : seulement si une toile ordinaire en a besoin.
  function ordinaire(T){
    execute(T);if(T.copie&&T.copie.change===T.change)return T.copie.c;const c=brut(max(1,T.w),max(1,T.h));if(T.b.t)c.putImageData(T.pinceau.getImageData(0,0,T.w,T.h),0,0);T.copie={c:c.canvas,change:T.change};return c.canvas;
  }
  const N=CanvasRenderingContext2D.prototype,poseNative=N.drawImage;
  N.drawImage=function(s,...a){const T=s?.[TOILE];return poseNative.call(this,T?ordinaire(T):s,...a);};
  // Une toile de la puce que le jeu a mise dans la page (un visage dans une bulle, par exemple) : ses points y sont recopiés.
  function affiche(T){
    if(T.affichee===T.change)return;const e=T.e,c=ouvreContexte.call(e,'2d');LARGE.set.call(e,T.w);HAUT.set.call(e,T.h);if(T.w&&T.h&&T.b.t)c.putImageData(T.pinceau.getImageData(0,0,T.w,T.h),0,0);T.affichee=T.change;
  }

  // --- La fin de chaque image --------------------------------------------------------------------------------------
  let montree=-1;
  function presente(){
    execute(principale);for(const T of [...encours])execute(T);
    const t=principale.b.t;
    if(t&&principale.change!==montree){
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,t.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);gl.blitFramebuffer(0,0,t.w,t.h,0,t.h,t.w,0,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);montree=principale.change;
      for(const T of masques)T.vide();masques.length=0;for(const T of passagers)T.vide();passagers.length=0;
      tour++;
      for(const T of peintes)if(T.e.isConnected)affiche(T);peintes.clear();
      if(tour%15===0)for(const r of toutes){const T=r.deref();if(!T)toutes.delete(r);else if(T.affichee!==T.change&&T.e.isConnected&&T!==principale)affiche(T);}
      if(tour%40===0){
        for(const [n,l] of libres){while(l.length&&tour-l[0].rendue>90)jette(l.shift());if(!l.length)libres.delete(n);}
        if(poids>MEMOIRE)for(const [s,q] of [...images].sort((a,b)=>a[1].vu-b[1].vu)){if(poids<MEMOIRE*.85||tour-q.vu<120)break;oublie(s);}
      }
    }
  }
  const demande=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>demande(t=>{try{f(t);}finally{presente();}});

  // --- Les planches, préparées à l'avance (à la place de deballe.js) -----------------------------------------------
  // Une planche se déballe à côté du jeu, puis part à la puce ; une seule par image. Les personnages sont gardés deux fois plus petits sur téléphone.
  const LEGERES=/assets\/(?:visages|traffic|festival|bus01|dusk|layers|trottinettes|residential\/(?:habitants|voisins|coureurs|cycliste))/,promesses=new WeakMap(),arrivees=[];
  function prepare(s,pres){
    if(images.has(s)){images.get(s).vu=tour;return;}if(promesses.has(s))return promesses.get(s);if(!s?.complete||!s.naturalWidth||/\.svg/.test(s.src))return;
    const w=s.naturalWidth,h=s.naturalHeight,f=window.KoreaCalques?.telephone?.()&&LEGERES.test(s.src)&&w*h>6e5?.5:1,l=round(w*f),t=round(h*f);
    const p=fetch(s.src,{cache:'force-cache'}).then(r=>r.ok?r.blob():s,()=>s).then(b=>createImageBitmap(b,...f<1?[{resizeWidth:l,resizeHeight:t,resizeQuality:'high'}]:[])).then(i=>{
      const pose=()=>{promesses.delete(s);if(!images.has(s)){s.addEventListener('load',()=>oublie(s),{once:true});garde(s,w,h,i.width,i.height,i,true);}i.close();};
      if(pres)arrivees.push(pose);else pose();
    }).catch(()=>promesses.delete(s));promesses.set(s,p);return p;
  }
  let encoursChauffe=null,reste=null;
  function echauffe(pause=0){
    if(encoursChauffe)return encoursChauffe;reste??=[...window.KoreaStreetLife?.echauffe?.()||[],...window.KoreaDreamsAtmosphere?.echauffe?.()||[]];const file=reste.filter(t=>t.pret());if(!file.length)return;
    return encoursChauffe=(async()=>{for(const t of file){await new Promise(r=>setTimeout(r,pause));try{t.fait();}catch(erreur){console.warn(erreur);}}reste=reste.filter(t=>!file.includes(t));encoursChauffe=null;})();
  }
  const deballe={prepare:s=>prepare(s,false),avance:s=>{prepare(s,true);},tic(){arrivees.shift()?.();},echauffe};
  Object.defineProperty(window,'KoreaDeballe',{configurable:true,get:()=>deballe,set(){}});
  // Au passage, il retient s'il fait jour (clarte).
  let lumiere;Object.defineProperty(window,'KoreaLumiere',{configurable:true,get:()=>lumiere,set(v){lumiere=v;v.lue=s=>s;const jour=v.jour;v.jour=l=>clarte=jour(l);}});

  window.KoreaPuce={stats,gl,Toile,execute,presente,images,toutes,get octets(){return octets+poids;},get tour(){return tour;},raz(){for(const n in stats)if(typeof stats[n]==='number')stats[n]=0;}};
})();
