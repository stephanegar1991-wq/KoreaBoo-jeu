// La page de mesure : ajouter ?mesure=1&meteo=sun au lien du jeu. Hana court toute seule pendant une minute, puis un tableau dit ce qui ralentit l'appareil.
// Avec &essai=puce en plus, il compare le pinceau actuel et celui de la puce graphique (puce.js), sur la grande rue seulement : la page se rouvre une fois au milieu.
// game.js ne charge ce fichier que pour ce lien. Rien n'est envoyé : le résultat reste à l'écran, on le montre avec une capture.
(() => {
  'use strict';
  const J=window.KoreaMesure,attends=s=>new Promise(r=>setTimeout(r,s*1000)),moyenne=l=>l.reduce((a,b)=>a+b,0)/Math.max(1,l.length);
  const boite=(style,parent=document.body)=>{const e=document.createElement('div');e.style.cssText=style;parent.append(e);return e;};
  const bandeau=boite('position:fixed;z-index:9999;left:50%;top:8px;transform:translateX(-50%);padding:7px 16px;border-radius:10px;background:#1b1230ee;color:#f4ecff;font:600 14px system-ui;white-space:nowrap');
  const dit=texte=>{bandeau.textContent=texte;};

  // Le temps de calcul de chaque image : ce que dure l'appel du navigateur au jeu.
  let calcul=0;const demande=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>demande(t=>{const a=performance.now();f(t);window.KoreaPuce?.presente();calcul+=performance.now()-a;});
  // Compte les images pendant tant de secondes.
  function compte(secondes){return new Promise(fin=>{const ecarts=[];let debut=0,avant=0;calcul=0;const tic=t=>{if(!debut){debut=t;calcul=0;}else ecarts.push(t-avant);avant=t;if(t-debut<secondes*1000){demande(tic);return;}
    const tri=[...ecarts].sort((a,b)=>a-b);fin({images:1000/moyenne(ecarts),calcul:calcul/Math.max(1,ecarts.length),pire:tri[Math.floor(tri.length*.95)]||0});};demande(tic);});}

  const LIEUX={street:5600,residential:3200,industrielle:7000};
  const rien=()=>{};
  const adresse=new URLSearchParams(location.search),compare=adresse.get('essai')==='puce',deuxieme=!!window.KoreaPuce,CARNET='koreaboo-essai-puce';
  // Les deux moitiés se jouent avec la même finesse : rien ne s'allège en route.
  if(compare)J.fige(true);
  const ESSAIS=[
    ['Grande rue, premier passage','street'],
    ['Grande rue, deuxième passage','street'],
    ['… image plus petite','street',()=>{const n=J.pixels(3e5);return ()=>J.pixels(n);}],
    ['… sans les passants','street',()=>{const L=KoreaStreetLife,p=L.pedestrians;L.pedestrians=rien;return ()=>{L.pedestrians=p;};}],
    ['… allégée au plus','street',()=>{const n=KoreaCalques.leger;KoreaCalques.leger=3;return ()=>{KoreaCalques.leger=n;};}],
    ['Rue résidentielle','residential'],
    ['Rue industrielle','industrielle']
  ].slice(0,compare?3:7);

  // Combien de petits dessins l'appareil pose par image sans ralentir : comme le jeu le fait aujourd'hui (2D), puis en parlant directement à la puce graphique (WebGL).
  function planche(){
    const a=document.createElement('canvas');a.width=a.height=1024;const g=a.getContext('2d');
    for(let i=0;i<64;i++){const x=i%8*128,y=Math.floor(i/8)*128,d=g.createLinearGradient(x,y,x+110,y+110);d.addColorStop(0,`hsl(${i*37} 70% 62%)`);d.addColorStop(1,`hsl(${i*37+60} 60% 38%)`);g.fillStyle=d;g.beginPath();g.roundRect(x+8,y+8,112,112,30);g.fill();}
    return a;
  }
  const TAILLE=52;
  const place=(i,n,t,W,H)=>[((i*97.3+t*.06*(1+i%3))%(W+TAILLE))-TAILLE,(i*61.7)%(H-TAILLE)];
  function en2d(toile,source){const c=toile.getContext('2d');c.imageSmoothingQuality='medium';return (n,t)=>{c.clearRect(0,0,toile.width,toile.height);for(let i=0;i<n;i++){const [x,y]=place(i,n,t,toile.width,toile.height),s=i%64;c.drawImage(source,s%8*128,Math.floor(s/8)*128,128,128,x,y,TAILLE,TAILLE);}};}
  function surPuce(toile,source){
    const g=toile.getContext('webgl',{alpha:false,antialias:false});if(!g)return null;
    const p=g.createProgram();
    for(const [genre,texte] of [[g.VERTEX_SHADER,'attribute vec4 a;uniform vec2 r;varying vec2 v;void main(){v=a.zw;gl_Position=vec4(a.x/r.x*2.-1.,1.-a.y/r.y*2.,0.,1.);}'],[g.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}']]){const s=g.createShader(genre);g.shaderSource(s,texte);g.compileShader(s);g.attachShader(p,s);}
    g.linkProgram(p);g.useProgram(p);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,source);
    g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_NEAREST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,4,g.FLOAT,false,0,0);g.uniform2f(g.getUniformLocation(p,'r'),toile.width,toile.height);g.viewport(0,0,toile.width,toile.height);
    let points=new Float32Array(0);
    return (n,t)=>{
      if(points.length<n*24)points=new Float32Array(n*24);let k=0;
      for(let i=0;i<n;i++){const [x,y]=place(i,n,t,toile.width,toile.height),s=i%64,u=s%8/8,v=Math.floor(s/8)/8;for(const [dx,dy] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){points[k++]=x+dx*TAILLE;points[k++]=y+dy*TAILLE;points[k++]=u+dx*.125;points[k++]=v+dy*.125;}}
      g.clear(g.COLOR_BUFFER_BIT);g.bufferData(g.ARRAY_BUFFER,points.subarray(0,n*24),g.DYNAMIC_DRAW);
      // Le jeu range ses dessins sur une vingtaine de feuilles : autant d'ordres à donner à la puce.
      const lot=Math.ceil(n/20);for(let i=0;i<n;i+=lot)g.drawArrays(g.TRIANGLES,i*6,Math.min(lot,n-i)*6);
    };
  }
  async function dessins(fabrique){
    const [W,H]=J.taille(),toile=document.createElement('canvas');toile.width=W;toile.height=H;toile.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:9990;background:#1b1230';document.body.append(toile);
    const peint=fabrique(toile,planche());let tenu=0;
    if(peint)for(let n=300;n<9e4;n=Math.round(n*1.4)){
      const ecarts=[];await new Promise(fin=>{let debut=0,avant=0;const tic=t=>{if(debut&&t-debut>120)ecarts.push(t-avant);debut||=t;avant=t;peint(n,t);if(t-debut<620)demande(tic);else fin();};demande(tic);});
      if(moyenne(ecarts)>24)break;tenu=n;
    }
    toile.remove();return tenu;
  }
  const puce=()=>{try{const g=document.createElement('canvas').getContext('webgl'),d=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(d?d.UNMASKED_RENDERER_WEBGL:g.RENDERER));}catch{return 'inconnue';}};

  async function mesure(){
    const lignes=[];J.fige(true);
    for(const [i,[nom,lieu,prepare]] of ESSAIS.entries()){
      dit(compare?`${deuxieme?'Nouveau':'Ancien'} pinceau · mesure ${i+1+(deuxieme?ESSAIS.length:0)} sur ${2*ESSAIS.length} · ne touche pas l'écran`:`Mesure ${i+1} sur ${ESSAIS.length+1} · ne touche pas l'écran`);
      await J.va(lieu,LIEUX[lieu]);const rend=prepare?.();J.court(true);await attends(1.5);
      lignes.push([nom,await compte(4.5)]);J.court(false);rend?.();
    }
    if(compare){
      J.fige(false);
      if(!deuxieme){sessionStorage[CARNET]=JSON.stringify(lignes);adresse.set('puce','1');location.search=adresse;return;}
      let avant=[];try{avant=JSON.parse(sessionStorage[CARNET]||'[]');}catch{}montre(lignes,0,0,avant);return;
    }
    dit(`Mesure ${ESSAIS.length+1} sur ${ESSAIS.length+1} · encore quelques secondes`);J.pause=true;await attends(.3);
    const a=await dessins(en2d),b=await dessins(surPuce);J.fige(false);montre(lignes,a,b);
  }
  function montre(lignes,a,b,avant){
    const [W,H]=J.taille(),n=v=>v.toFixed(0),fois=b/Math.max(1,a);
    const infos=[`${puce()}`,`écran ${screen.width}×${screen.height} ×${devicePixelRatio} · image ${W}×${H} · ${navigator.hardwareConcurrency||'?'} cœurs${navigator.deviceMemory?' · '+navigator.deviceMemory+' Go':''}`,navigator.userAgent.replace(/Mozilla\/5\.0 |\(KHTML, like Gecko\) |AppleWebKit\/\S+ /g,'')];
    bandeau.remove();const f=boite('position:fixed;inset:0;z-index:9999;overflow:auto;background:#1b1230;color:#f4ecff;font:15px/1.35 system-ui;padding:12px max(16px,env(safe-area-inset-left));display:grid;align-content:start;gap:7px');
    const ligne=(texte,style='')=>{boite(style,f).textContent=texte;};
    ligne('Résultat : fais une capture de cet écran','font-weight:700;font-size:18px;color:#ffd98a');
    const t=document.createElement('table');t.style.cssText='border-collapse:collapse;width:min(100%,560px)';f.append(t);
    const rangs=avant?[['',{titre:['images/s','calcul','les pires']}],...avant.map(([n,v])=>['Ancien · '+n,v]),...lignes.map(([n,v])=>['Nouveau · '+n,v])]:[['',{titre:['images/s','calcul','les pires']}],...lignes];
    for(const [k,l] of rangs.entries()){const r=t.insertRow(),v=l[1].titre||[n(l[1].images),n(l[1].calcul)+' ms',n(l[1].pire)+' ms'];for(const [i,q] of [l[0],...v].entries()){const c=r.insertCell();c.textContent=q;c.style.cssText=`padding:2px 10px 2px 0;text-align:${i?'right':'left'};border-bottom:1px solid #ffffff22;${k?i===1?'font-weight:700':'':'opacity:.7;font-size:13px'}`;}}
    if(avant){const s=KoreaPuce.stats,t=Math.max(1,KoreaPuce.tour);ligne(avant.length?`Deuxième passage : ${n(avant[1][1].images)} images par seconde avant, ${n(lignes[1][1].images)} avec la puce graphique`:'La première moitié manque : rouvre le lien depuis le début','font-weight:600');ligne(`par image : ${n(s.passes/t)} passes · ${n(s.lots/t)} lots · ${n(s.sommets/t)} sommets · ${n(KoreaPuce.octets/1e6)} Mo${s.inconnus.size?' · '+[...s.inconnus].join(', '):''}`,'font-size:12px;opacity:.75');}
    else ligne(`Petits dessins par image : ${a} comme aujourd'hui · ${b} avec la puce graphique (${fois.toFixed(1)} fois plus)`,'font-weight:600');
    for(const i of infos)ligne(i,'font-size:12px;opacity:.75;overflow-wrap:anywhere');
    const b0=document.createElement('button');b0.type='button';b0.textContent='Revenir au jeu';b0.style.cssText='justify-self:start;padding:9px 18px;border:0;border-radius:10px;background:#ffd98a;color:#1b1230;font:600 15px system-ui';b0.onclick=()=>{location.href=location.pathname;};f.append(b0);
    J.resultat={lignes,a,b};
  }
  dit('La mesure va commencer · ne touche pas l\'écran');
  (async()=>{while(!J.pret())await attends(.3);await attends(1.5);await mesure();})().catch(e=>dit('La mesure s\'est arrêtée : '+e.message));
})();
