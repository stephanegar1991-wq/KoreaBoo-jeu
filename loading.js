// Reuse the renderer's Image objects, including the character animation atlases.
(() => {
  'use strict';
  const screen=document.getElementById('streetLoading'), stage=screen.parentNode;
  const vues=[...screen.querySelectorAll('.load-view')],[hongdae,residential]=vues;
  const vueDe=nom=>vues.find(v=>v.dataset.vue===nom)||residential;
  const logo=screen.querySelector('.load-logo'), failure=screen.querySelector('.load-failure');
  const [retry,cancel]=failure.querySelectorAll('button');
  const bar=screen.querySelector('.load-track'), count=screen.querySelector('.load-meter span');
  const decoded=new WeakMap(), pending=new WeakMap(), failed=new WeakSet();
  const ready=image=>image.complete && image.naturalWidth>0 && decoded.get(image)===image.src;
  function decode(image){
    if(ready(image))return Promise.resolve();
    if(pending.has(image))return pending.get(image);
    if(failed.has(image)){
      const source=image.src;
      image.removeAttribute('src');
      image.src=source;
    }
    let timer;
    const loading=Promise.race([
      image.decode(),
      // A stalled connection is a failure, never permission to show a partial scene.
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Timeout')),90000)})
    ]).then(async()=>{
      if(!image.complete||!image.naturalWidth)throw new Error('Empty image');
      // Sur téléphone, la planche est déballée maintenant, pas au milieu de la rue (deballe.js).
      await window.KoreaDeballe?.prepare(image);
      decoded.set(image,image.src);
      failed.delete(image);
    }).catch(error=>{failed.add(image);throw error})
      .finally(()=>{clearTimeout(timer);pending.delete(image)});
    pending.set(image,loading);
    return loading;
  }

  function show({title,local,images,view=hongdae,onReady,onCancel}){
    const job={ready:false,closed:false};
    const resources=[...new Set([logo,view,...images])];
    const controls=[...stage.children].filter(el=>el!==screen&&!el.inert);
    controls.forEach(el=>{el.inert=true});
    for(const art of vues)art.hidden=art!==view;
    screen.querySelector('#loadPlace').textContent=title;
    screen.querySelector('.load-local').textContent=local;
    screen.style.opacity=onCancel?'0':'1';
    failure.hidden=true;
    cancel.hidden=!onCancel;
    if(!screen.isConnected)stage.append(screen);
    job.opacity=value=>{screen.style.opacity=value};
    job.close=()=>{
      if(job.closed)return;
      job.closed=true;
      screen.remove();
      retry.onclick=cancel.onclick=null;
      controls.forEach(el=>{el.inert=false});
    };
    cancel.onclick=()=>{job.close();onCancel?.()};
    function run(){
      failure.hidden=true;
      const queue=resources.filter(img=>!ready(img));
      let done=resources.length-queue.length;
      function progress(){
        const n=Math.floor(100*done/resources.length);
        bar.setAttribute('aria-valuenow',n);
        bar.setAttribute('aria-valuetext',done+' / '+resources.length);
        bar.firstElementChild.style.width=n+'%';
        count.textContent=n+' %';
      }
      function finish(){
        if(job.closed)return;
        if(done===resources.length){
          const ouvre=()=>{if(job.closed)return;job.ready=true;onReady?.(job);},reste=window.KoreaDeballe?.echauffe();
          if(reste)reste.then(ouvre);else ouvre();
        }else{
          failure.hidden=false;
          retry.focus({preventScroll:true});
        }
      }
      progress();
      if(!queue.length){finish();return}
      // Bound concurrent decodes to avoid a memory spike on phones.
      async function worker(){
        while(queue.length&&!job.closed){
          const image=queue.shift();
          try{await decode(image)}
          catch{continue}
          if(!job.closed){done++;progress()}
        }
      }
      Promise.all(Array.from({length:Math.min(queue.length,5)},worker)).then(finish);
    }
    retry.onclick=run;
    run();
    return job;
  }

  function create(){
    const life=window.KoreaStreetLife;
    const characters=life.people;
    const street=[...characters,...life.props,...BusArt.images,...window.KoreaDreamsAtmosphere.images,...KoreaGrandeRue.images,
      ...window.KoreaSigns.images,KoreaPanneaux.image()];
    const home={title:'Hongdae',local:'홍대',images:street},rue=[residential,...street];
    return {
      // Le menu ne demande que son illustration : la rue se télécharge derrière lui.
      launch(onReady,menu){
        return show({...home,images:menu?[window.HanaWelcome.image]:[window.HanaWelcome.image,...rue],onReady});
      },
      // dabord : ce qu'il faut en premier, quand l'histoire ne s'ouvre pas dans la grande rue.
      // avant : le film d'une nouvelle histoire, qui passe devant les images (priorite.js).
      async prepare(avant,dabord){
        if(!avant)window.KoreaPriorite?.sansFilm();
        await avant;
        const queue=[...new Set([...(dabord?.()||[]),...rue])];
        window.KoreaPriorite?.ordre(queue);
        const worker=async()=>{while(queue.length)await decode(queue.shift()).catch(()=>{})};
        await Promise.all([worker(),worker(),worker()]);
        if(!avant)window.KoreaPriorite?.ouvre();
        await window.KoreaDeballe?.echauffe(120);
      },
      get rueLa(){return rue.every(ready)},
      rue(onReady){window.KoreaPriorite?.ouvre(rue);return show({...home,images:rue,onReady})},
      // gens : ceux que l'on peut voir dans cette pièce.
      travel({district,shop,room,extra=[],gens=[...characters,...life.props]},onCancel,onReady){
        let target=home;
        if(district){
          if(!district.image.src)district.image.src=district.src;
          const vue=vueDe(district.vue);if(!vue.src)vue.src=vue.dataset.src;
          target={title:district.title,local:district.local,view:vue,
            images:[...characters,...BusArt.images,KoreaPanneaux.image(),district.image,...(district.resources||[]),...(district.parc?life.props:[])]};
        }else if(shop){
          const sign=window.KoreaSigns.byId[shop.id];
          target={title:shop.name,local:shop.ko||sign?.ko||shop.name,images:[room,...extra,...gens]};
        }
        window.KoreaPriorite?.ouvre(target.images);
        return show({...target,onCancel,onReady});
      }
    };
  }
  window.KoreaLoading={create};
})();
