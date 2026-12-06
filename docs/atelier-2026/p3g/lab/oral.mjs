import {questions,forContext,observationQuestion} from './questions.mjs';
import {maxBytes} from './carnet.mjs';

const competences={P:'Programmation',A:'Autonomie',C:'Compréhension',O:'Oral'};
const typeLabels={annotation:'Annotation',hypothese:'Hypothèse',strategie:'Stratégie',autoexplication:'Auto-explication',
  preparation:'Préparation',autoevaluation:'Auto-évaluation',appreciation:'Appréciation humaine',observation:'Observation du moteur'};
const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text??''});
const locate=c=>[c.laboratoire,c.contrat,c.essai&&'essai '+c.essai,c.cas&&'cas '+c.cas,
  c.etat===null?'':'état '+(c.etat+1)].filter(Boolean).join(' · ');

export function createOral(root,{book,allowSolutions,onRestore,onEdit,restoreScope}){
  let active,observation,selected,relance=0;
  let exportURL, historyLimit=40;
  const shortIds=new Map();
  const short=id=>{if(!shortIds.has(id))shortIds.set(id,shortIds.size+1);return shortIds.get(id);};
  const $=id=>document.getElementById(id);
  const status=message=>{$('paco-status').textContent=message;};
  function save(type,context,field){
    try{
      book.put(type,context,field);
      onEdit();
      $('conservation').textContent='Carnet modifié en mémoire. Exportez-le pour le conserver.';
      status(field.trim()?'Production conservée dans ce carnet.':'Champ vide.');
      summary();
    }catch(error){status(error.message);}
  }
  const eligible=q=>forContext(q,active)&&!q.id.endsWith('-observation')&&
    (!q.observation||q===observationQuestion(active,observation));
  function show(context,observed){
    active=context;
    observation=observed;
    const available=questions.filter(eligible);
    selected=observationQuestion(active,observation)??available.find(q=>q.id.endsWith('-transfert')&&active.contrat==='transfert')??available[0];
    $('paco-question').replaceChildren(...available.map(q=>new Option(competences[q.competence]+' · '+q.objectif,q.id)));
    $('paco-question').value=selected.id;
    render();
  }
  function context(){
    const confirmed=selected.observation;
    return {...active,essai:confirmed?active.essai:null,cas:confirmed?active.cas:null,question:selected.id};
  }
  function render(){
    relance=0;
    $('paco-prompt').textContent=selected.activite;
    $('paco-scope').textContent=context().cas?
      'Observation du moteur · '+active.laboratoire+' · '+active.contrat+' · essai '+short(active.essai)+' · cas '+active.cas+' · '+observation.observation+' '+observation.portee:
      'Question générique liée au contrat '+active.contrat+'.';
    $('paco-followups').replaceChildren();
    $('paco-next').disabled=false;
    $('paco-next').hidden=!allowSolutions();
    $('paco-compare').hidden=!allowSolutions();
    $('paco-answers').hidden=true;
    $('paco-answers').replaceChildren();
    $('paco-transfer').textContent=selected.transfert;
    for(const id of ['preparation','autoevaluation','appreciation']){
      $(id).value=book.get(id,context())?.texte??'';
    }
    summary();
  }
  function summary(){
    if(!active)return;
    const grouped=questions.filter(q=>forContext(q,active)).map(q=>q.id);
    const entries=book.read().entrees;
    const list=$('paco-summary');
    list.replaceChildren();
    for(const [code,label] of Object.entries(competences)){
      const ids=questions.filter(q=>q.competence===code&&grouped.includes(q.id)).map(q=>q.id);
      const relevant=entries.filter(e=>ids.includes(e.contexte.question)&&e.contexte.contrat===active.contrat);
      const self=relevant.some(e=>e.type==='autoevaluation');
      const written=relevant.some(e=>e.type==='preparation');
      list.append(node('li',label+' · '+(self?'Auto-évaluation renseignée':written?'Préparation renseignée':'Justification à compléter')+' · appréciation humaine nécessaire'));
    }
    const history=$('paco-history'), currentList=$('carnet-current');
    history.replaceChildren();currentList.replaceChildren();
    const type=$('paco-history-type').value;
    const entriesToShow=entries.filter(e=>!type||e.type===type).reverse();
    $('paco-history-count').textContent=`${Math.min(historyLimit,entriesToShow.length)} entrée(s) affichée(s) sur ${entriesToShow.length}.`;
    $('paco-history-more').hidden=entriesToShow.length<=historyLimit;
    for(const entry of entriesToShow.slice(0,historyLimit)){
      const c=entry.contexte;
      const current=c.essai!==null&&c.essai===active.essai;
      const row=node('details');
      row.className='carnet-row';
      row.dataset.type=entry.type;
      const label=[typeLabels[entry.type],c.laboratoire,c.contrat,c.essai&&'essai '+short(c.essai),
        c.cas&&'cas '+c.cas,c.etat!==null&&'état '+(c.etat+1)].filter(Boolean).join(' · ');
      row.append(node('summary',label),node('p',locate(c)+(c.question?' · '+c.question:'')),
        node('pre',entry.texte));
      if(entry.type==='annotation'){
        const snapshot=entry.instantane;
        if(snapshot){
          const state=snapshot.etat;
          const detail=node('details');
          const origin={python:'Trace Python',harnais:'Harnais Python','sqlite-guide':'Requête guidée SQLite'}[state.source];
          detail.append(node('summary','Instantané annoté · '+origin),
            node('p',current?'État de cet essai.':'État historique. Document local non authentifié.'),node('p',state.phase));
          if(state.source==='python')detail.append(node('p',`Ligne ${state.ligne} · ${state.fonction}`),node('pre',snapshot.extrait),
            node('pre',JSON.stringify(state.variables,null,2)));
          if(state.source==='harnais')detail.append(node('pre',JSON.stringify(state.liens,null,2)));
          if(state.source==='sqlite-guide')detail.append(node('pre',state.requete),node('pre',JSON.stringify(state.lignes,null,2)));
          row.append(detail);
        }else row.append(node('p','Annotation ancienne. Instantané absent de cet export.'));
      }
      (current?currentList:history).append(row);
    }
    if(!currentList.children.length)currentList.append(node('p','Aucune production liée à l’essai actuel.'));
    if(!history.children.length)history.append(node('p','Aucune entrée historique pour ce filtre.'));
  }
  $('paco-history-type').addEventListener('change',()=>{historyLimit=40;summary();});
  $('paco-history-more').addEventListener('click',()=>{historyLimit+=40;summary();});
  $('paco-question').addEventListener('change',()=>{
    selected=questions.find(q=>q.id===$('paco-question').value&&eligible(q))??selected;
    render();
  });
  $('paco-next').addEventListener('click',()=>{
    if(!allowSolutions()||relance>=selected.relances.length)return;
    $('paco-followups').append(node('li',selected.relances[relance++]));
    $('paco-next').disabled=relance>=selected.relances.length;
  });
  $('paco-compare').addEventListener('click',()=>{
    if(!allowSolutions())return;
    $('paco-answers').replaceChildren(node('h4','Éléments de comparaison'),...selected.elements.map(s=>node('p',s)),
      node('h4','À discuter avec un enseignant'),...selected.appreciation.map(s=>node('p',s)));
    $('paco-answers').hidden=false;
  });
  for(const id of ['preparation','autoevaluation','appreciation'])
    $(id).addEventListener('input',()=>save(id,context(),$(id).value));
  $('paco-export').addEventListener('click',()=>{
    if(exportURL)URL.revokeObjectURL(exportURL);
    exportURL=URL.createObjectURL(new Blob([book.export()],{type:'application/json'}));
    const a=node('a');
    a.href=exportURL;
    a.download='carnet-atelier-nsi-v1.json';
    a.click();
    $('conservation').textContent='Export demandé. Le carnet courant reste en mémoire.';
  });
  $('paco-import').addEventListener('change',async event=>{
    const file=event.target.files[0];
    event.target.value='';
    if(!file)return;
    const scope=restoreScope();
    try{
      if(file.size>maxBytes)throw Error('Fichier trop volumineux.');
      const input=JSON.parse(await file.text());
      if(scope!==restoreScope())throw Error('Profil changé pendant l’import.');
      if(book.read().entrees.length&&!confirm('Remplacer le carnet de cette page par ce fichier ?'))return;
      book.restore(input);
      shortIds.clear();
      onRestore();
      $('conservation').textContent='Carnet rouvert en mémoire. Les contenus importés ne sont pas authentifiés.';
      render();
      status('Carnet rouvert. Ses essais importés restent historiques.');
    }catch(error){status('Import impossible. '+error.message);}
  });
  window.addEventListener('pagehide',()=>{if(exportURL)URL.revokeObjectURL(exportURL);});
  return {show,refresh:render,summary};
}
