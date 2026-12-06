import {openStorage} from '../../../../session-2026/projets/stockage.mjs';
import {missions as labs} from './missions.mjs';
import {createSaveQueue,maxWorkBytes,profiles,spaces,validateWork} from './travail.mjs';
import {referenceData,referenceGraph,linkGraphic,pixelsComparison,decoderStockage} from './sciences.mjs';
import {setupSpaces} from './espaces.mjs';
import {createCarnet} from './carnet.mjs';
import {createOral} from './oral.mjs';
import {createTimeline} from './chronologie.mjs';
import {configureCompanion} from './compagnon.mjs';
import {createEditor} from './editor.js';
import {diagnostic,assess,help,probes} from './diagnostic.mjs';

const $ = id => document.getElementById(id);
const sessionId=crypto.randomUUID?.()??Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-');
const book=createCarnet();
const oral=createOral($('paco'),{book,allowSolutions,onEdit:changed, restoreScope:()=>profileEpoch,onRestore:()=>{
  invalidate('Carnet rouvert. Relancez pour produire une observation actuelle.');changed();
}});
const timeline=createTimeline($('timeline'),{table,links:renderLinks,
  notesFor:(context,etat)=>book.get('annotation',{...context.carnet,etat})?.texte,
  recordNote:(context,etat,texte,instantane)=>{
    const anchor={...context.carnet,etat};
    record('annotation',anchor,texte,{...instantane,contexte:anchor});
  }});
function contextFor(snapshot,cas=null){
  return {laboratoire:snapshot?.lab??lab,contrat:(snapshot?.step??step)===4?'transfert':'initial',
    essai:snapshot?.handle??null,cas,etat:null,question:null};
}
function allowSolutions(){return $('mode').value==='apprentissage';}
function record(type,context,texte,instantane){
  try{book.put(type,context,texte,instantane);changed();
    oral.summary();}
  catch(error){$('paco-status').textContent=error.message;$('conservation').textContent='Ajout refusé. Le carnet précédent reste disponible.';}
}

const companion=configureCompanion($('compagnon'));
setupSpaces();

const editor = createEditor($('editor'), () => {
  if (!switching && step >= 3) {
    changed();
    invalidate('Programme modifié. Exécutez à nouveau pour observer ce programme.');
  }
});
let lab, step = 0, worker, timer, baseline, prediction, switching, revision = 0;
let jobId=0, issue, hints=[], hintIndex=0, ticketView, viewedCases=[];
const drafts=new Map();
let solutionRevision=0, solutionViewer;
function syncSolution(){
  solutionRevision++;
  solutionViewer?.destroy();
  solutionViewer=undefined;
  $('solution').hidden=true;
  $('solution').textContent='';
  $('solution-button').hidden=step<2||!allowSolutions();
  $('charger-rle').hidden=lab!=='rle'||step<2||!allowSolutions();
}
const display = value => typeof value==='string'?value:JSON.stringify(value) ?? '—';

function feedback(next) {
  issue=next;
  companion(next?(next.code==='conforme'?'verifier':'questionner'):'observer');
  const panel=$('feedback');
  panel.replaceChildren();
  $('help-list').replaceChildren();
  hints=help(next,$('mode').value);
  hintIndex=0;
  $('next-help').hidden=!hints.length;
  if (!next) return;
  panel.dataset.category=next.code;
  const fields=element('dl');
  for(const [label,key] of [['Contrat','contrat'],['Observation','observation'],['Attendu','attendu'],
    ['Obtenu','obtenu'],['Portée','portee'],['Prochain essai','action']]) {
    fields.append(element('dt',label),element('dd',display(next[key]).slice(0,600)));
  }
  const details=element('details');
  details.append(element('summary',next.observation),fields);
  panel.append(details);
}

function invalidate(message) {
  solutionRevision++;
  if(worker) stop();
  ticketView=undefined;
  viewedCases=[];
  timeline.clear();
  $('cases-label').hidden=true;
  $('cases').replaceChildren();
  $('explanation').value='';
  $('make').hidden=true;
  $('status').textContent=message;
  $('engine').textContent='';
  $('console').hidden=$('error').hidden=true;
  $('visual').replaceChildren(element('p','Aucun résultat pour ce programme et ces données.'));
  $('feedback').removeAttribute('data-category');
  feedback(null);
  if(lab)oral.show(contextFor());
}
const names = ['Prédire','Exécuter','Examiner','Modifier','Créer'];
const headings = ['Registre des sommets','Assemblage 1','Assemblage 2'];

function element(name, text) {
  const node = document.createElement(name);
  if (text !== undefined) node.textContent = text;
  return node;
}

function table(title, cols, rows) {
  const wrapper = element('div');
  wrapper.className = 'table-wrap';
  const tbl = element('table');
  tbl.append(element('caption', title));
  const head = tbl.createTHead().insertRow();
  for (const col of cols) {
    const th = element('th', col);
    th.scope = 'col';
    head.append(th);
  }
  const body = tbl.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value === null ? 'NULL' : String(value);
  }
  wrapper.append(tbl);
  return wrapper;
}

function renderLinks(rows,phase,ancien) {
  const group=element('section');
  group.className='trace-group';
  const data=referenceData(rows,headings,ancien);
  const targets=data.nodes;
  const instances=element('ul');
  for(const [id,x] of targets)instances.append(element('li',`Instance #${id} · x = ${x}`));
  group.append(element('h3',phase+' · identifiants symboliques'),referenceGraph(data));
  const text=element('details');
  text.append(element('summary','Alternative textuelle des références'),instances);
  rows.forEach((row,index)=>{
    const links=element('p');
    links.append(element('strong',headings[index]+' '));
    row.forEach(({instance},position)=>{
      const token=element('span',`[${position}] → #${instance}`);
      token.className='token';
      links.append(token);
    });
    text.append(links);
  });
  text.append(element('p',`Nom du harnais « ancien » → #${ancien} · instance initiale du registre.`));
  group.append(text);
  return group;
}

function renderReferences(result) {
  const yes=value=>value?'oui':'non';
  $('visual').append(element('p',`Constat Python après l’opération — assemblage 1 partage le sommet du registre : ${yes(result.partage[0])}, assemblage 2 : ${yes(result.partage[1])}.`));
}
function renderRle(result,input,outcome) {
  const decoded=decoderStockage(result.stockes,input.bits,input.pixels.length);
  const series=[['Entrée observée',input.pixels],['Sortie déclarée',result.sortie]];
  if(decoded)series.push(['Décodage indépendant du stockage',decoded]);
  $('visual').append(pixelsComparison(series),
    table(`Couples stockés · ${Math.min(result.stockes.length,24)} sur ${result.stockes.length}`,
      ['Compteur','Valeur'],result.stockes.slice(0,24)),
    element('p',outcome.code==='conforme'?'Reconstruction vérifiée à partir du stockage pour ce cas.':
      'Conformité de la reconstruction non établie sur ce cas.'));
}

function renderSql(result,input,trace) {
  const relations=element('div');
  relations.className='relations';
  relations.append(table('Objets · code (clé primaire)',['Code','Section'],input.objets),
    table('Emprunts · code (clé primaire), objet (clé étrangère)',
      ['Code','Objet → objets.code','Jour'],input.emprunts));
  $('visual').append(element('p','Relation · emprunts.objet → objets.code'),relations);
  const join=trace?.etats.find(e=>e.phase==='Jointure');
  if(join){
    const relation=element('details');
    const codes=new Set(join.lignes.map(([code])=>code));
    const links=input.emprunts.filter(([code])=>codes.has(code)).map(([code,object])=>({name:'Emprunt '+code,target:object}));
    const nodes=new Map(input.objets);
    relation.append(element('summary','Graphe des associations de la jointure guidée'),
      linkGraphic({nodes,links},(id,value)=>id+' · '+value),
      table('Associations · alternative textuelle',['Emprunt','Code objet associé'],
        links.map(link=>[link.name,link.target])));
    $('visual').append(relation);
  }
  const selection=trace?.etats.find(e=>e.phase==='Sélection');
  if(selection){
    const retained=new Set(selection.lignes.map(([code])=>code));
    $('visual').append(table('Étape logique guidée · filtre exécuté par SQLite',['Emprunt','Statut'],
      input.emprunts.map(([code])=>[code,retained.has(code)?'Retenu':'Exclu'])));
  }

  const inspect=element('details');
  inspect.append(element('summary','Requête et plan SQLite'),element('pre',result.requete));
  const plan=element('ul');
  for(const line of result.plan) plan.append(element('li',line));
  inspect.append(plan,element('p','Reliez les clauses SELECT, JOIN et WHERE aux colonnes, liaisons et filtres du résultat.'));
  $('visual').append(table('Projection produite par la requête',result.colonnes,result.lignes),inspect,
    element('p', result.tronque ? 'Aperçu limité aux 100 premières lignes.' : `${result.lignes.length} ligne(s). L’ordre observé est comparé aux clés de tri du contrat.`));
}

function setStep(value) {
  step = value;
  $('objectif').hidden=step!==3;
  $('objectif').textContent={
    rle:'Objectif : remplacer la saturation par un fractionnement sans perte.',
    references:'Objectif : remplacer l’affectation du registre par une tranche unitaire, avec les mêmes identités observables.',
    sql:'Objectif : exprimer le filtre des objets avec une sous-requête IN en conservant le tri et les types.',
  }[lab];
  $('guide-label').hidden=lab!=='sql'||step===4;
  $('guide-unavailable').hidden=lab!=='sql'||step!==4;
  $('guide').disabled=step===4;
  $('strategy-label').hidden=step!==3;
  if(step!==3)$('strategy').value='';
  oral.show(contextFor());
  document.querySelectorAll('.steps li').forEach((item,i) => {
    if (i === step) item.setAttribute('aria-current','step');
    else item.removeAttribute('aria-current');
  });
  $('phase').textContent = `${names[step]} · étape ${step + 1} sur 5`;
  $('modify').hidden = step !== 2;
  $('make').hidden = true;
  $('transfer').hidden = step !== 4;
  syncSolution();
  $('transfer-task').textContent = labs[lab].transfer;
  $('hypothesis-label').hidden = step !== 0;
  $('predire-question').hidden=$('predire-aide').hidden=step!==0;
  if(step!==0)$('predire-indice').hidden=true;
  document.documentElement.dataset.etape=String(step);
  $('editor-shell').hidden = step === 0 && lab === 'rle';
  $('intro-code').hidden = step > 0 || lab !== 'rle';
  $('run').textContent = step === 0 ? 'Enregistrer et exécuter' : 'Exécuter le programme';
  editor.writable(step >= 3);
}

function labelled(name, control) {
  const label = element('label',name);
  label.append(control);
  return label;
}

function setupInputs(input) {
  $('inputs').replaceChildren();
  if (lab === 'references') {
    const select = element('select');
    select.id = 'operation';
    for (const [value,name] of [['remplacer','Remplacer l’élément 0'],['modifier','Modifier l’attribut x']]) {
      if(step!==4 || value==='remplacer') select.append(new Option(name,value));
    }
    $('inputs').append(labelled('Opération',select),element('p','Coordonnées initiales · ' + input.positions.join(' / ')));
  } else if (lab === 'rle') {
    const bits = element('input');
    bits.id = 'bits'; bits.type = 'number'; bits.min = '1'; bits.max = '8'; bits.value = input.bits;
    const recipe = element('input');
    recipe.id = 'recipe'; recipe.maxLength=4000; recipe.value = input.recipe;
    const band=element('div');
    band.className='pixel-editor';
    band.setAttribute('role','group');
    band.setAttribute('aria-label','Pixels à modifier');
    const refresh=(focus=-1)=>{
      band.replaceChildren();
      let pixels;
      try {pixels=currentInput().pixels;}catch{return;}
      if(pixels.length>32) {
        band.append(element('p','Bande longue : éditez les suites dans le champ ci-dessus.'));
        return;
      }
      pixels.forEach((value,i)=>{
        const button=element('button',String(value));
        button.type='button';
        button.className='outline';
        button.setAttribute('aria-label',`Pixel ${i+1}, valeur ${value}; changer`);
        button.addEventListener('click',()=>{
          pixels[i]=(value+1)%6;
          const groups=[];
          for(const pixel of pixels) {
            if(groups.at(-1)?.[1]===pixel)groups.at(-1)[0]++;
            else groups.push([1,pixel]);
          }
          recipe.value=groups.map(([length,pixel])=>length+':'+pixel).join(', ');
          invalidate('Pixel modifié. Relancez pour observer cette bande.');
          refresh(i);
          changed();
        });
        band.append(button);
      });
      if(focus>=0)band.children[focus]?.focus();
    };
    $('inputs').append(labelled('Bits par compteur',bits),labelled('Suites, longueur:pixel',recipe),
      element('p','Valeurs de 0 à 5. Séparez les suites par des virgules.'), band);
    recipe.addEventListener('input',()=>refresh());
    refresh();
  } else {
    $('inputs').append(table('Objets', ['code · PK','section'], input.objets),
      table('Emprunts', ['code · PK','objet · FK','jour'], input.emprunts),
      element('p','Relation · emprunts.objet → objets.code. Le programme contient la requête à éditer.'));
  }
}

function currentInput() {
  const input = step === 4 ? labs[lab].next : labs[lab].initial;
  if (lab === 'references') return {...input,operation:$('operation').value};
  if (lab !== 'rle') return input;
  const bits = Number($('bits').value);
  if (!Number.isInteger(bits) || bits < 1 || bits > 8) throw Error('Choisissez de 1 à 8 bits.');
  const recipe=$('recipe').value.trim();
  const entries = recipe ? recipe.split(',') : [];
  const pixels = [];
  for (const entry of entries) {
    const pair = /^\s*([1-9]\d{0,2}):([0-5])\s*$/.exec(entry);
    if (!pair || pixels.length + Number(pair[1]) > 300) throw Error('Utilisez longueur:pixel, pour un total de 300 pixels au plus.');
    pixels.push(...Array(Number(pair[1])).fill(Number(pair[2])));
  }
  return {bits,pixels};
}

function stop() {
  clearTimeout(timer);
  worker?.terminate();
  worker = undefined;
  $('run').disabled = false;
  $('stop').hidden = true;
  $('modify').disabled = false;
}

function showError(message) {
  $('error').textContent = message;
  $('error').hidden = false;
}

function run() {
  if (worker || loading || switchingProfile) return;
  $('error').hidden = true;
  if(new TextEncoder().encode(editor.value()).length>98304){
    invalidate('Programme trop volumineux.');
    feedback(diagnostic('precondition',lab+' v2','Programme supérieur à 96 Kio.'));
    return;
  }
  let input;
  try {
    input=currentInput();
  } catch(error) {
    invalidate('Corrigez les données avant de recommencer.');
    feedback(diagnostic('precondition',lab+' v1',error.message));
    return;
  }
  if(step===0) {
    const hypothesis=$('hypothesis').value.trim();
    if(!hypothesis) {
      $('hypothesis').focus();
      showError('Écrivez votre hypothèse avant d’exécuter.');
      return;
    }
    prediction=hypothesis;
    $('original-hypothesis').textContent='Votre hypothèse · '+prediction;
    $('original-hypothesis').hidden=false;
    setStep(1);
  }
  if(step>=3 && editor.value()===baseline) {
    showError('Modifiez le programme Python avant cet essai.');
    return;
  }
  invalidate('Démarrage du moteur Python…');
  const snapshot={id:++jobId,handle:sessionId+'-'+jobId,lab,step,code:editor.value(),inputs:structuredClone(probes(lab,input,step===4))};
  let job;
  try { job=worker=new Worker(new URL('./worker.js',import.meta.url)); }
  catch {
    feedback(diagnostic('dependance',lab+' v1','Création du Worker impossible.'));
    $('status').textContent='Le moteur n’a pas démarré.';
    return;
  }
  ticketView=snapshot;
  record('observation',contextFor(snapshot),JSON.stringify({programme:snapshot.code,donnees:snapshot.inputs,etat:'essai lancé'},null,2));
  if(prediction)record('hypothese',contextFor(snapshot),prediction);
  if(step===3&&$('strategy').value.trim())record('strategie',contextFor(snapshot),$('strategy').value);
  $('run').disabled=true;
  $('stop').hidden=false;
  $('modify').disabled=true;
  const fail=(code,message)=>{
    if(ticketView!==snapshot) return;
    stop();
    if(step===1 && ['syntaxe','exception','format'].includes(code)) setStep(3);
    $('visual').replaceChildren(element('p','Aucun résultat pour cet essai.'));
    $('status').textContent='Vous pouvez reprendre sur le même programme.';
    feedback(diagnostic(code,snapshot.lab+' v1',message));
    record('observation',contextFor(snapshot),JSON.stringify({programme:snapshot.code,donnees:snapshot.inputs,etat:code,message},null,2));
    oral.show(contextFor(snapshot));
    showError(message);
  };
  timer=setTimeout(()=>fail('delai','Délai de démarrage dépassé.'),35000);
  job.onerror=event=>{event.preventDefault(); fail('dependance','Le moteur Python n’a pas pu démarrer.');};
  job.onmessage=({data})=>{
    if(worker!==job || data.id!==snapshot.id || ticketView!==snapshot) return;
    if(data.started) {
      clearTimeout(timer);
      timer=setTimeout(()=>fail('delai','Délai de 6 secondes dépassé.'),6000);
      $('status').textContent='Programme en cours…';
      return;
    }
    if(data.error) {fail(data.category,data.error);return;}
    stop();
    const observations=data.observations.map((observation,i)=>({...observation,input:snapshot.inputs[i]}));
    const assessment=assess(snapshot.lab,observations,snapshot.step===4);
    viewedCases=assessment.cases;
    for(const entry of viewedCases)record('observation',contextFor(snapshot,entry.id),JSON.stringify({
      entree:entry.input,attendu:entry.expected,diagnostic:entry.outcome,
      obtenu:entry.execution?.lignes??(snapshot.lab==='rle'?entry.result?.sortie:entry.result?.apres),
      invariants:entry.invariants},null,2));
    $('cases').replaceChildren(...viewedCases.map(entry=>new Option(`Cas ${entry.id} · ${entry.outcome.code}`,entry.id)));
    $('cases-label').hidden=!viewedCases.length;
    $('engine').textContent=`Essai ${snapshot.id} · Python ${data.python} · Pyodide ${data.pyodide}`;
    if(data.consoleLines?.length) {
      $('console').textContent=data.consoleLines.join('\n');
      $('console').hidden=false;
    }
    if(step===1) setStep(2);
    changed();
    if(step===3) $('make').hidden=assessment.summary.code!=='conforme'||!data.modification||!$('strategy').value.trim();
    $('revise').hidden=false;
    if(viewedCases.length) showCase(assessment.summary.cas ?? 1);
    else feedback(assessment.summary);
    $('status').textContent=step===3&&!data.modification?'Aucune différence structurelle retenue. Un commentaire ou pass seul ne suffit pas.':
      step===3?'Cas vérifiés. Pour poursuivre, indiquez comment le changement répond à l’objectif et relancez. La stratégie reste à discuter.':
      'Exécution terminée. Consultez le diagnostic et expliquez votre observation.';
  };
  job.postMessage({...snapshot,baseline,trace:true,guide:lab==='sql'&&step!==4&&$('guide').checked,sql:lab==='sql',support});
}

function showCase(id) {
  const entry=viewedCases[id-1];
  if(!entry || !ticketView) return;
  $('cases').value=String(id);
  $('explanation').value=book.get('autoexplication',contextFor(ticketView,id))?.texte??'';
  const position=ticketView.lab;
  feedback(entry.outcome);
  oral.show(contextFor(ticketView,id),entry.outcome);
  timeline.show(entry.trace,{carnet:contextFor(ticketView,id),id:ticketView.id,cas:id,code:ticketView.code,donnees:entry.input,hypothese:prediction});
  $('visual').replaceChildren(element('h3',`Cas ${id} · données, résultats et invariants`));
  const evidence=element('dl');
  const actual=position==='sql'?(entry.execution?.lignes ?? entry.result):
    position==='references'?{partage:entry.result?.partage,meme_instance_faces:entry.result?.meme_instance_faces,
      remplace:entry.result?.remplace}:entry.result?.sortie;
  for(const [label,value] of [['Données utilisées',entry.input],['Attendu',entry.expected],
    ['Obtenu',actual],['Invariants contrôlés',entry.invariants]]) {
    evidence.append(element('dt',label),element('dd',JSON.stringify(value) ?? '—'));
  }
  const details=element('details');
  details.append(element('summary','Données, attendu et obtenu de ce cas'),evidence);
  $('visual').append(details);
  try {
    if(entry.outcome.code!=='format') {
      if(position==='rle') renderRle(entry.result,entry.input,entry.outcome);
      if(position==='references') renderReferences(entry.result);
      if(position==='sql' && entry.execution) renderSql(entry.execution,entry.input,entry.trace);
    }
  } catch {
    $('visual').append(element('p','Aperçu indisponible pour cette structure.'));
  }
  const provenance=element('details');
  provenance.append(element('summary','Code exécuté'),element('pre',ticketView.code));
  $('visual').append(provenance);
}
$('guide').addEventListener('change',()=>{invalidate('Parcours SQL changé. Relancez pour appliquer ce choix.');changed();});
$('charger-rle').addEventListener('click',async()=>{
  if(worker||lab!=='rle'||step<2||!allowSolutions())return;
  if(editor.value()!==baseline&&!window.confirm('Remplacer le brouillon de ce laboratoire par l’exemple fondamental ?'))return;
  const ticket=++solutionRevision, original=editor.value();
  try {
    const code=await source('solutions/rle-fondamental.py');
    if(ticket!==solutionRevision||worker||!allowSolutions()||editor.value()!==original)return;
    if(step<3)setStep(3);
    editor.set(code);
    editor.focus();
  } catch(error) {if(ticket===solutionRevision&&allowSolutions())showError(error.message);}
});
$('cases').addEventListener('change',()=>showCase(Number($('cases').value)));

async function source(file) {
  const response = await fetch(new URL(file,import.meta.url));
  if (!response.ok) throw Error('Source du laboratoire indisponible.');
  return response.text();
}

let support = '', loading = false;
async function select(preserve=true) {
  if(preserve)saveDraft();
  invalidate('');
  const ticket = ++revision;
  $('retry-mission').hidden=true;
  lab = $('lab').value;
  loading = true;
  $('run').disabled = true;
  const mission=labs[lab];
  $('mission-titre').textContent=mission.title;
  document.documentElement.dataset.mission=lab;
  $('brief').textContent=mission.brief;
  $('mission-exemple').textContent=mission.exemple;
  $('predire-question').textContent=mission.question;
  $('predire-indice').textContent=mission.indice;
  $('predire-indice').hidden=true;
  $('mission-objective').textContent=mission.objective;
  $('mission-prerequisite').textContent='Prérequis · '+mission.prerequisite;
  $('mission-contract').textContent=mission.contract;
  $('mission-tasks').replaceChildren(...mission.tasks.map(task=>element('li',task)));
  companion('reflechir');
  setStep(0);
  $('editor-shell').hidden=true;
  setupInputs(labs[lab].initial);
  prediction='';
  $('hypothesis').value=$('explanation').value=$('strategy').value='';
  $('revise').hidden=true;
  $('error').hidden = $('console').hidden = $('original-hypothesis').hidden = true;
  $('engine').textContent = $('status').textContent = '';
  $('visual').replaceChildren(element('p','Les résultats de l’exécution apparaîtront ici.'));
  try {
    const [code, helper] = await Promise.all([source(lab+'.py'),lab==='sql' ? source('sql-support.py') : '']);
    if (ticket !== revision) return;
    support = helper;
    const draft=drafts.get(lab);
    baseline=draft?.baseline ?? code;
    switching = true;
    editor.set(draft?.code ?? code);
    setStep(draft?.step ?? 0);
    if(draft) {
      setupInputs(draft.step===4?labs[lab].next:labs[lab].initial);
      for(const [id,value] of draft.values) if($('inputs').contains($(id))) $(id).value=value;
      $('recipe')?.dispatchEvent(new Event('input'));
      prediction=$('hypothesis').value=draft.prediction;
      $('explanation').value=draft.explanation;
      $('strategy').value=draft.strategy;
      if(draft.step>0) {
        $('original-hypothesis').textContent='Votre hypothèse · '+prediction;
        $('original-hypothesis').hidden=false;
        $('revise').hidden=false;
      }
    }
    switching = false;
    loading = false;
    $('run').disabled = false;
    if(preserve)changed();
  } catch (error) {
    if (ticket === revision) {
      showError('La mission n’a pas pu être ouverte. Vérifiez le serveur local puis réessayez.');
      $('retry-mission').hidden=false;
    }
  }
}

$('retry-mission').addEventListener('click',()=>void select(false));
$('predire-aide').addEventListener('click',()=>{$('predire-indice').hidden=!$('predire-indice').hidden;});
$('run').addEventListener('click',run);
$('stop').addEventListener('click', () => {
  const interrupted=ticketView;
  if(interrupted)record('observation',contextFor(interrupted),JSON.stringify({
    programme:interrupted.code,donnees:interrupted.inputs,etat:'arrêt demandé'},null,2));
  invalidate('Essai interrompu. Vous pouvez reprendre.');
  feedback(diagnostic('arret',lab+' v1','Arrêt demandé.'));
});
$('modify').addEventListener('click', () => {if(worker)return;setStep(3); changed(); editor.focus();});
$('make').addEventListener('click', () => {
  if(worker || step!==3 || $('make').hidden) return;
  invalidate('');
  baseline = editor.value();
  setStep(4);
  setupInputs(labs[lab].next);
  $('engine').textContent = '';
  $('visual').replaceChildren(element('p','Le prochain essai utilisera les nouvelles données.'));
  companion('experimenter');
  $('status').textContent = 'Adaptez votre programme à la nouvelle situation.';
  changed();
  editor.focus();
});
$('inputs').addEventListener('input',()=>{invalidate('Données modifiées. Relancez pour observer cette entrée.');changed();});
$('mode').addEventListener('change',()=>{
  syncSolution();
  feedback(issue);
  oral.refresh();
  changed();
});
$('solution-button').addEventListener('click',async()=>{
  if(step<2||!allowSolutions()) return;
  const revision=++solutionRevision;
  try {
    const stem=lab+(step===4?'-transfert':'');
    const correction=JSON.parse(await source('solutions/'+stem+'.json'));
    if(revision!==solutionRevision||!allowSolutions())return;
    const programs=await Promise.all(correction.variantes.map(item=>source('solutions/'+item.programme)));
    if(revision!==solutionRevision||!allowSolutions())return;
    solutionViewer?.destroy();
    const panel=$('solution');
    panel.replaceChildren(element('h3',correction.titre));
    const sections={contrat:'Contrat',prerequis:'Prérequis',analyse:'Analyse',raisonnement:'Raisonnement',
      algorithme:'Algorithme',trace:'Trace',tests:'Tests',erreurs:'Erreurs fréquentes',comparaison:'Comparaison',
      auto_explication:'Auto-explication',oral:'Préparation à l’oral',transfert:'Transfert'};
    for(const [key,label] of Object.entries(sections)) {
      if(!correction[key])continue;
      const section=element('details');
      section.append(element('summary',label),element('p',correction[key]));
      if(key==='contrat') section.open=true;
      panel.append(section);
    }
    const select=element('select');
    select.setAttribute('aria-label','Variante de correction');
    correction.variantes.forEach((item,index)=>select.append(new Option(item.titre,index)));
    const block=element('div');
    block.id='solution-editor';
    panel.append(select,block);
    const viewer=solutionViewer=createEditor(block,()=>{});
    viewer.set(programs[0]);
    select.addEventListener('change',()=>viewer.set(programs[Number(select.value)]));
    const copy=element('button','Copier le programme');
    copy.type='button';
    const status=element('p');
    status.setAttribute('role','status');
    copy.addEventListener('click',async()=>{
      try {await navigator.clipboard.writeText(viewer.value());status.textContent='Programme copié.';}
      catch {status.textContent='Copie indisponible. Sélectionnez le code dans l’éditeur pour le copier.';}
    });
    panel.append(copy,status);
    panel.hidden=false;
  } catch(error) {
    if(revision===solutionRevision&&allowSolutions()) showError(error.message);
  }
});
$('strategy').addEventListener('input',()=>{
  $('make').hidden=true;
  record('strategie',contextFor(),$('strategy').value);
});
$('hypothesis').addEventListener('input',()=>record('hypothese',contextFor(),$('hypothesis').value));
$('explanation').addEventListener('input',()=>record('autoexplication',contextFor(ticketView,Number($('cases').value)||null),$('explanation').value));
window.addEventListener('beforeunload',event=>{
  if(hasUnconfirmed()) {event.preventDefault();event.returnValue=true;}
});
$('next-help').addEventListener('click',()=>{
  if(hintIndex>=hints.length) return;
  companion('expliquer');
  $('help-list').append(element('li',hints[hintIndex++]));
  $('next-help').hidden=hintIndex>=hints.length;
});
$('lab').addEventListener('change',()=>void select());
$('theme').addEventListener('change', () => {document.documentElement.dataset.theme = $('theme').value;changed();});
window.addEventListener('pagehide',()=>{stop();timeline.clear();if(exportURL)URL.revokeObjectURL(exportURL);});

let storage, storageError, saveQueue, profile='A', profileEpoch=0, switchingProfile=false, saveTimer, unconfirmed=false, exportURL;
const entryMission=new URLSearchParams(location.search).get('mission');
if(new URLSearchParams(location.search).get('parcours')==='guide')document.documentElement.dataset.parcours='guide';
function report(state,message){
  if(state==='confirme'&&saveTimer)return;
  $('work-status').dataset.state=state;
  $('work-status').textContent=message;
  $('conservation').textContent=state==='confirme'
    ?'Carnet sauvegardé sur ce navigateur. Un export permet de le transférer.'
    :state==='erreur'?'Sauvegarde non confirmée. Le travail de cet onglet peut être exporté.':'Carnet en cours de sauvegarde…';
  if(state==='confirme'&&!saveTimer)unconfirmed=false;
}
function hasUnconfirmed(){return unconfirmed||Boolean(saveTimer)||Boolean(saveQueue?.busy());}
function saveDraft(){
  if(!lab||loading)return;
  drafts.set(lab,{code:editor.value(),baseline,prediction:$('hypothesis').value,
    explanation:$('explanation').value,strategy:$('strategy').value,step:step===1?0:step,
    values:[...$('inputs').querySelectorAll('input,select')].map(input=>[input.id,input.value])});
}
function capture(){
  saveDraft();
  return {version:1,mission:lab,theme:$('theme').value,mode:$('mode').value,guide:$('guide').checked,
    espace:spaces.includes(location.hash)?location.hash:'',largeur:Number($('split-size').value),
    carnet:book.read(),brouillons:Object.fromEntries(drafts)};
}
function changed(){
  if(switchingProfile||switching||loading)return;
  unconfirmed=true;
  clearTimeout(saveTimer);
  report('modifie','Travail modifié · en attente d’enregistrement.');
  saveTimer=setTimeout(saveNow,150);
}
async function saveNow(){
  clearTimeout(saveTimer);saveTimer=undefined;
  try{
    if(!saveQueue)throw Error('Stockage local indisponible. Exportez votre travail.');
    saveQueue.enqueue(capture());
    await saveQueue.flush();
  }catch(error){report('erreur',error.message);}
}
function locked(disabled){
  for(const id of ['work-profile','work-save','work-delete','work-import','lab'])$(id).disabled=disabled;
}
async function applyWork(value,requestedMission){
  const doc=value?validateWork(value):null;
  drafts.clear();
  for(const [key,draft] of Object.entries(doc?.brouillons??{}))drafts.set(key,draft);
  book.restore(doc?.carnet??{version:1,entrees:[]});
  $('theme').value=document.documentElement.dataset.theme=doc?.theme??'clair';
  $('mode').value=doc?.mode??'apprentissage';
  $('guide').checked=doc?.guide??true;
  $('split-size').value=doc?.largeur??55;
  $('split-size').dispatchEvent(new Event('input'));
  $('lab').value=Object.hasOwn(labs,requestedMission)?requestedMission:doc?.mission??'references';
  history.replaceState(null,'',location.pathname+'?profil='+profile+(doc?.espace??''));
  window.dispatchEvent(new Event('hashchange'));
  await select(false);
  if(doc?.espace){
    if(doc.espace==='#paco')$('paco').open=true;
    $(doc.espace.slice(1))?.scrollIntoView();
  }
}
async function loadProfile(target,requestedMission){
  const saved=storage?await storage.mission(target):null;
  if(saved?.value)validateWork(saved.value);
  profile=target;
  profileEpoch++;
  saveQueue=storage?createSaveQueue(storage,profile,saved?.revision??0,report):null;
  await applyWork(saved?.value,requestedMission);
  unconfirmed=false;
  if(storage){
    if(saved?.value) report('confirme','Profil '+profile+' rouvert depuis IndexedDB.');
    else report('pret','Profil '+profile+' prêt. Les modifications seront enregistrées localement.');
  }else report('erreur','Stockage local indisponible. '+(storageError??'')+' Exportez votre travail.');
}
async function initialize(){
  switchingProfile=true;
  locked(true);
  try{storage=await openStorage();}catch(error){storageError=error.message;}
  const requested=new URLSearchParams(location.search).get('profil');
  const target=profiles.includes(requested)?requested:'A';
  $('work-profile').value=target;
  try{await loadProfile(target,entryMission);}
  catch(error){report('erreur',error.message);await select(false);}
  finally{switchingProfile=false;locked(false);}
}
$('work-save').addEventListener('click',saveNow);
$('split-size').addEventListener('input',changed);
window.addEventListener('hashchange',changed);
$('work-profile').addEventListener('change',async()=>{
  const target=$('work-profile').value;
  switchingProfile=true;
  locked(true);
  try{
    if(hasUnconfirmed())await saveNow();
    if(hasUnconfirmed()&&!confirm('Quitter ce profil malgré une sauvegarde non confirmée ?')){
      $('work-profile').value=profile;
      return;
    }
    await loadProfile(target);
  }catch(error){report('erreur',error.message);$('work-profile').value=profile;}
  finally{switchingProfile=false;locked(false);}
});
$('work-export').addEventListener('click',()=>{
  try{
    const doc=validateWork(capture());
    if(exportURL)URL.revokeObjectURL(exportURL);
    exportURL=URL.createObjectURL(new Blob([JSON.stringify(doc)],{type:'application/json'}));
    const a=element('a');a.href=exportURL;a.download='missions-atelier-nsi-v1.json';a.click();
  }catch(error){report('erreur',error.message);}
});
$('work-import').addEventListener('change',async event=>{
  const file=event.target.files[0];event.target.value='';
  if(!file)return;
  switchingProfile=true;locked(true);
  try{
    if(file.size>maxWorkBytes)throw Error('Document trop volumineux.');
    const doc=validateWork(JSON.parse(await file.text()));
    if(!confirm('Remplacer les productions du profil courant par ce fichier ?'))return;
    if(hasUnconfirmed())await saveNow();
    if(!storage||!saveQueue||hasUnconfirmed())throw Error('Import annulé : sauvegarde précédente non confirmée.');
    await storage.saveMission(profile,saveQueue.revision(),doc);
    await loadProfile(profile);
    report('confirme','Profil importé et sauvegardé. Les anciens essais restent historiques.');
  }catch(error){report('erreur',error.message);}
  finally{switchingProfile=false;locked(false);}
});
$('work-delete').addEventListener('click',async()=>{
  if(!storage||!saveQueue||!confirm('Effacer les programmes et le carnet de ce profil sur ce navigateur ?'))return;
  switchingProfile=true;locked(true);
  try{
    if(hasUnconfirmed())await saveNow();
    if(hasUnconfirmed())throw Error('Effacement annulé : sauvegarde précédente non confirmée.');
    await storage.deleteMission(profile,saveQueue.revision());
    await loadProfile(profile);
    report('pret','Données de ce profil effacées.');
  }catch(error){report('erreur',error.message);}
  finally{switchingProfile=false;locked(false);}
});

export const demarrage=initialize();
