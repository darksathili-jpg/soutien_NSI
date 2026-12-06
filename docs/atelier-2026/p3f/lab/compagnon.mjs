const interventions={
  observer:['Observation','Repère un fait que tu pourras vérifier dans la trace.'],
  reflechir:['Réflexion','Avant de lancer, formule une prédiction que le résultat pourrait contredire.'],
  verifier:['Encouragement','Le cas vérifié te donne un point d’appui. Choisis maintenant un cas différent.'],
  questionner:['Questionnement','Relève le premier écart signalé et imagine une expérience qui sépare deux explications.'],
  experimenter:['Expérimentation','Change une seule donnée pour pouvoir expliquer son effet.'],
  expliquer:['Explication','Relie une variable ou un lien précis au résultat que tu observes.'],
  oral:['À voix haute','Annonce le résultat, indique ton indice et précise la limite de ton argument.']
};

export function configureCompanion(panel){
  const [title,body]=panel.querySelectorAll('[data-intervention]');
  const picture=panel.querySelector('img');
  const variants=new Set(['reflechir','verifier','questionner','experimenter','expliquer']);
  return state=>{
    const [label,prompt]=interventions[state];
    panel.dataset.attitude=state;
    const source=variants.has(state)?'microalbert-'+state+'.svg':'microalbert.svg';
    if(picture.getAttribute('src')!==source)picture.src=source;
    title.textContent='MicroAlbert · '+label;
    body.textContent=prompt;
  };
}
