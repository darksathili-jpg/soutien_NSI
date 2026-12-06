export function setupSpaces(){
  const nav=document.querySelector('.spaces');
  const workspace=document.querySelector('#workspace');
  const links=[...nav.querySelectorAll('a')];
  const apply=()=>{
    const active=links.find(link=>link.hash===location.hash)??links[0];
    for(const link of links){
      if(link===active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  };
  nav.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(link?.hash==='#paco')document.querySelector('#paco').open=true;
    if(link?.hash==='#carnet')document.querySelector('#carnet-history').open=true;
  });
  window.addEventListener('hashchange',apply);
  const position=document.querySelector('#split-size');
  position.addEventListener('input',()=>{
    workspace.style.setProperty('--studio-share',position.value+'%');
    position.setAttribute('aria-valuetext',position.value+' % pour le code');
  });
  apply();
}
