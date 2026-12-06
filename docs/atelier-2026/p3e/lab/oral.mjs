import banque from './questions-v1.json' with {type:'json'};

const competences={P:'Programmation',A:'Autonomie',C:'Compréhension',O:'Oral'};
const typeLabels={annotation:'Annotation',hypothese:'Hypothèse',strategie:'Stratégie',autoexplication:'Auto-explication',
  preparation:'Préparation',autoevaluation:'Auto-évaluation',appreciation:'Appréciation humaine',observation:'Observation du moteur'};
const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text??''});
const locate=c=>[c.laboratoire,c.contrat,c.essai&&'essai '+c.essai,c.cas&&'cas '+c.cas,
  c.etat===null?'':'état '+(c.etat+1)].filter(Boolean).join(' · ');
const structure=new Set(['incorrect','invariant','conforme']);
export function createOral(root,{book,allowSolutions,onRestore,onEdit}){
  let active,observation,selected,relance=0;
  let exportURL;
  const $=id=>root.querySelector('#'+id);
  const status=message=>{$('paco-status').textContent=message;};
  function save(type,context,field){
    try{
      book.put(type,context,field);
      onEdit();
      status(field.trim()?'Production conservée dans ce carnet.':'Champ vide.');
      summary();
    }catch(error){status(error.message);}
  }
  const eligible=q=>q.laboratoire===active.laboratoire&&q.contrats.includes(active.contrat)&&
    (!q.id.endsWith('-observation')||observation!==null);
  function show(context,observed){
    active=context;
    observation=observed&&structure.has(observed.code)&&context.cas?observed:null;
    const questions=banque.questions.filter(eligible);
    selected=observation?questions.find(q=>q.id.endsWith('-observation')):questions.find(q=>q.id.endsWith('-transfert')&&active.contrat==='transfert');
    selected??=questions[0];
    $('paco-question').replaceChildren(...questions.map(q=>new Option(competences[q.competence]+' · '+q.objectif,q.id)));
    $('paco-question').value=selected.id;
    render();
  }
  function context(){
    const confirmed=observation&&selected.id.endsWith('-observation');
    return {...active,essai:confirmed?active.essai:null,cas:confirmed?active.cas:null,question:selected.id};
  }
  function render(){
    relance=0;
    $('paco-prompt').textContent=selected.activite;
    $('paco-scope').textContent=context().cas?
      'Observation du moteur · '+locate(context())+' · '+observation.observation+' '+observation.portee:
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
    const grouped=banque.questions.filter(eligible).map(q=>q.id);
    const entries=book.read().entrees;
    const list=$('paco-summary');
    list.replaceChildren();
    for(const [code,label] of Object.entries(competences)){
      const ids=banque.questions.filter(q=>q.competence===code&&grouped.includes(q.id)).map(q=>q.id);
      const relevant=entries.filter(e=>ids.includes(e.contexte.question)&&e.contexte.contrat===active.contrat);
      const self=relevant.some(e=>e.type==='autoevaluation');
      const written=relevant.some(e=>e.type==='preparation');
      list.append(node('li',label+' · '+(self?'Auto-évaluation renseignée':written?'Préparation renseignée':'Justification à compléter')+' · appréciation humaine nécessaire'));
    }
    const history=$('paco-history');
    history.replaceChildren();
    const type=$('paco-history-type').value;
    const filtered=entries.filter(e=>!type||e.type===type);
    $('paco-history-count').textContent=filtered.length>40?'40 entrées récentes. Le détail complet est disponible dans l’export.':filtered.length+' entrée(s).';
    for(const e of filtered.slice().reverse().slice(0,40)){
      const current=e.contexte.essai!==null&&e.contexte.essai===active.essai;
      const row=node('details');
      row.append(node('summary',typeLabels[e.type]+' · '+locate(e.contexte)+(current?' · essai actif':e.contexte.essai?' · historique':'')+
        (e.contexte.question?' · '+e.contexte.question:'')),node('pre',e.texte));
      history.append(row);
    }
  }
  $('paco-history-type').addEventListener('change',summary);
  $('paco-question').addEventListener('change',()=>{
    selected=banque.questions.find(q=>q.id===$('paco-question').value&&eligible(q))??selected;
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
    exportURL=URL.createObjectURL(new Blob([JSON.stringify(book.read(),null,2)],{type:'application/json'}));
    const a=node('a');
    a.href=exportURL;
    a.download='carnet-atelier-nsi-v1.json';
    a.click();
  });
  $('paco-import').addEventListener('change',async event=>{
    const file=event.target.files[0];
    event.target.value='';
    if(!file)return;
    try{
      if(file.size>2*1024*1024)throw Error('Fichier trop volumineux.');
      const input=JSON.parse(await file.text());
      if(book.read().entrees.length&&!confirm('Remplacer le carnet de cette page par ce fichier ?'))return;
      book.restore(input);
      onRestore();
      render();
      status('Carnet rouvert. Ses essais importés restent historiques.');
    }catch(error){status('Import impossible. '+error.message);}
  });
  window.addEventListener('pagehide',()=>{if(exportURL)URL.revokeObjectURL(exportURL);});
  return {show,refresh:render,summary};
}
