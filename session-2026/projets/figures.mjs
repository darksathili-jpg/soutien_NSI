export function captureName(id,frame) {
  return `figure-${id.slice(0,8)}-${frame.show}-${frame.figure}.png`;
}

export function captureDetails(frame) {
  return `${frame.width} × ${frame.height} px · affichage ${frame.show}, figure ${frame.figure} · ${frame.threeD ? 'vue 3D statique' : 'rendu statique'}`;
}

export function figureGallery(ui,download) {
  const panel=ui['python-figures'];
  const thumbs=ui['figure-thumbs'];
  const image=ui['figure-image'];
  const info=ui['figure-info'];
  const enlarge=ui['figure-enlarge'];
  const previous=ui['figure-previous'];
  const next=ui['figure-next'];
  let frames=[], index=0, execution='', expanded=false;

  function select(indexToShow) {
    if (!frames.length) return;
    index=(indexToShow+frames.length)%frames.length;
    const frame=frames[index];
    image.src=frame.url;
    image.alt=`Figure ${index+1} produite par Matplotlib`;
    image.width=frame.width;
    image.height=frame.height;
    info.textContent=`${index+1} / ${frames.length} · ${captureDetails(frame)}`;
    [...thumbs.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }

  previous.addEventListener('click',()=>select(index-1));
  next.addEventListener('click',()=>select(index+1));
  enlarge.addEventListener('click',()=>{
    expanded=!expanded;
    panel.classList.toggle('figure-expanded',expanded);
    enlarge.textContent=expanded?'Réduire':'Agrandir';
    enlarge.setAttribute('aria-expanded',String(expanded));
  });
  ui['figure-download'].addEventListener('click',()=>{
    if (frames.length) download(frames[index].blob,captureName(execution,frames[index]));
  });

  function clear() {
    image.removeAttribute('src');
    for (const frame of frames) URL.revokeObjectURL(frame.url);
    frames=[];
    thumbs.replaceChildren();
    execution='';
    ui['figure-execution'].textContent='';
    info.textContent='';
    panel.hidden=true;
    expanded=false;
    panel.classList.remove('figure-expanded');
    enlarge.textContent='Agrandir';
    enlarge.setAttribute('aria-expanded','false');
  }

  return {
    clear,
    show(id,captures) {
      clear();
      const usable=(captures??[]).filter(frame=>frame.bytes?.length && frame.width>0 && frame.height>0);
      if (!usable.length) return;
      execution=id;
      ui['figure-execution'].textContent=`Exécution ${id}`;
      frames=usable.map((frame,i)=>{
        const blob=new Blob([frame.bytes],{type:'image/png'});
        const url=URL.createObjectURL(blob);
        const button=document.createElement('button');
        const preview=document.createElement('img');
        button.type='button';
        button.className='figure-thumb';
        button.setAttribute('aria-label',`Afficher la capture ${i+1}`);
        preview.src=url;
        preview.alt='';
        button.append(preview);
        button.addEventListener('click',()=>select(i));
        thumbs.append(button);
        return {...frame,blob,url};
      });
      const many=frames.length>1;
      previous.hidden=next.hidden=thumbs.hidden=!many;
      panel.hidden=false;
      select(0);
    }
  };
}
