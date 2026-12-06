(() => {
  const panel=document.querySelector('#boot-panel');
  const message=document.querySelector('#boot-message');
  const workspace=document.querySelector('#workspace');
  if(location.protocol==='file:'){
    message.textContent='Ce fichier est ouvert directement. Lancez le serveur du dossier extrait, puis ouvrez le portail à l’adresse HTTP indiquée.';
    return;
  }
  message.textContent='Vérification des modules et ouverture du stockage local…';
  let expired=false;
  const timer=setTimeout(()=>{
    expired=true;
    message.textContent='L’ouverture n’a pas abouti. Vérifiez le serveur et fermez les anciens onglets de cet atelier, puis rechargez cette page.';
  },15000);
  import(new URL('atelier.mjs',document.currentScript.src)).then(async module=>{
    await module.demarrage;
    if(expired)return;
    panel.hidden=true;
    workspace.hidden=false;
    document.querySelector('#theme').disabled=false;
  }).catch(error=>{
    message.textContent='Démarrage impossible. Vérifiez que le ZIP est entièrement extrait et servi par le lanceur. Détail : '+error.message;
  }).finally(()=>clearTimeout(timer));
})();
