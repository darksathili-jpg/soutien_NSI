import { createSnapshot, decodeText, isPython, limits, makeProject, workingProject } from './modele.mjs';
import { readProject, exportProject } from './archive.mjs';
import { openStorage } from './stockage.mjs';
import { createEngine } from './moteur.mjs';
import { renderEngine } from './moteur-console.mjs';
import { createViewer } from './visualiseur.mjs';
import { formatOf, isSidecar } from './formats.mjs';
import { manifest, detectProfiles } from './dependances.mjs';

const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(element => [element.id,element]));
const encoder = new TextEncoder();
const draftEdits = new Map();
const fileButtons = new Map();
let storage, project, active;
let saved = new Map();
let busy = true;
let resourceUrl;

const displayText = bytes => decodeText(bytes).replace(/\r\n?/g,'\n');
const original = file => displayText(file.bytes);
const currentSaved = file => saved.get(file.path) ?? original(file);
const setText = (id, value) => { ui[id].textContent = value; };
const imageOptions = {
  images:() => project ? workingProject(project).files : [],
  policy:ui['image-policy']
};
const resourceViewer = createViewer(ui['vue-ressource'],{...imageOptions,image:ui['resource-image']});
const renderRuntime = renderEngine(ui,download,addResult,imageOptions);
const externalOverrides = new Map();
const dependencyControls = new Map();
const dependencyScans = new Map();
let selectedExternal = [];
for (const [name,profile] of Object.entries(manifest.profiles)) {
  const row = document.createElement('label');
  const checkbox = document.createElement('input');
  const state = document.createElement('span');
  checkbox.id = 'external-' + name;
  checkbox.type = 'checkbox';
  state.id = checkbox.id + '-state';
  state.setAttribute('role','status');
  row.className = 'sqlite-option';
  row.append(checkbox,' Charger ' + profile.label,state);
  ui['external-profiles'].append(row);
  checkbox.addEventListener('change',()=>{
    externalOverrides.set(name,checkbox.checked);
    state.textContent = checkbox.checked ? 'Disponible' : 'Non nécessaire';
  });
  dependencyControls.set(name,{checkbox,state});
}

function scanDependencies(file,source) {
  dependencyScans.set(file.path,{
    profiles:detectProfiles([source]),
    tkinter:/^\s*(?:from|import)\s+tkinter\b/m.test(source)
  });
}

function refreshDependencies() {
  const scans = [...dependencyScans.values()];
  const detected = new Set(scans.flatMap(scan=>scan.profiles));
  for (const [name,{checkbox,state}] of dependencyControls) {
    checkbox.checked = externalOverrides.get(name) ?? detected.has(name);
    state.textContent = checkbox.checked ? 'Disponible' : 'Non nécessaire';
  }
  ui['external-incompatible'].hidden = !scans.some(scan=>scan.tkinter);
}

function renderDependencies(event) {
  if (event.type === 'begin') {
    selectedExternal = event.externalProfiles;
    ui['external-loaded'].textContent = '';
    for (const [name,{state}] of dependencyControls) {
      state.textContent = selectedExternal.includes(name) ? 'Disponible' : 'Non nécessaire';
    }
  } else if (event.type === 'state' && event.state === 'DEPENDANCES') {
    for (const name of selectedExternal) dependencyControls.get(name).state.textContent = 'En cours de chargement';
  } else if (event.type === 'external-ready') {
    for (const name of selectedExternal) dependencyControls.get(name).state.textContent = 'Chargée';
    ui['external-loaded'].textContent = event.packages.map(({name,version})=>`${name} ${version}`).join(', ');
  } else if (event.type === 'complete') {
    if (!event.externalPackages) for (const name of selectedExternal) {
      const {state} = dependencyControls.get(name);
      state.textContent = event.dependencyIncompatible ? 'Non compatible' : event.dependencyError ? 'Erreur de chargement' : 'Disponible';
    }
  } else if (event.type === 'clear') {
    selectedExternal = [];
    ui['external-loaded'].textContent = '';
  }
}

const engine = createEngine(event => {
  renderRuntime(event);
  renderDependencies(event);
  syncControls();
});

function status(message, error = false) {
  setText('status',message);
  ui.status.toggleAttribute('data-error',error);
}

function syncControls() {
  const locked = busy || !storage;
  for (const id of ['projects','archive','demo','data-demo','image-demo','figure-demo','calendar-demo','entry','export','reset']) ui[id].disabled = locked;
  ui.code.readOnly = locked;
  ui['python-run'].disabled = locked || !project || engine.active;
  ui['python-stop'].disabled = !engine.active;
  ui['python-input'].readOnly = engine.active;
  ui['python-sqlite'].disabled = locked || engine.active;
  ui['python-pillow'].disabled = locked || engine.active;
  ui['python-matplotlib'].disabled = locked || engine.active;
  for (const {checkbox} of dependencyControls.values()) checkbox.disabled = locked || engine.active;
  setText('python-entry',project?.entryPoint ?? '');
  ui.save.disabled = locked || !active || !draftEdits.has(active.path);
  for (const button of fileButtons.values()) button.disabled = locked;
}

async function act(task) {
  if (busy || !storage) return;
  busy = true;
  syncControls();
  try { await task(); }
  catch (error) {
    status(error instanceof DOMException ? 'Stockage local indisponible ou saturé. Votre édition en cours est conservée.' :
      error.message, true);
  } finally {
    busy = false;
    ui.projects.value = project?.id ?? '';
    ui.entry.value = project?.entryPoint ?? '';
    syncControls();
  }
}

function confirmAction(title,message,action) {
  const dialog = ui.confirmation;
  setText('confirm-title',title);
  setText('confirm-body',message);
  setText('confirm-ok',action);
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), {once:true}));
}

function canSwitch(id) {
  return project?.id === id || !draftEdits.size ||
    confirmAction('Changer de projet ?', 'Les modifications non enregistrées de ce projet seront perdues.', 'Changer de projet');
}

function renderStates() {
  for (const [path,button] of fileButtons) {
    const details = [];
    if (path === project.entryPoint) details.push('Point d’entrée');
    if (draftEdits.has(path)) details.push('Non enregistré');
    else if (saved.has(path)) details.push('Brouillon enregistré');
    button.lastElementChild.textContent = details.join(' · ');
    button.setAttribute('aria-pressed',String(path === active?.path));
  }
  if (active && isPython(active.path)) {
    setText('file-state',draftEdits.has(active.path) ? 'Modifications non enregistrées' :
      saved.has(active.path) ? 'Brouillon enregistré' : 'Original');
  }
  syncControls();
}

function showResource(file) {
  const extension = file.path.split('.').at(-1).toLowerCase();
  const detectedImage = {png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp'}[extension];
  const pdf = extension === 'pdf' && new TextDecoder().decode(file.bytes.subarray(0,5)) === '%PDF-';
  resourceUrl = URL.createObjectURL(new Blob([file.bytes],{type:detectedImage ?? (pdf ? 'application/pdf' : 'application/octet-stream')}));
  ui['resource-download'].href = resourceUrl;
  ui['resource-download'].download = file.path.split('/').at(-1);
  ui['resource-pdf'].href = resourceUrl;
  ui['resource-pdf'].hidden = !pdf;
  ui['resource-image'].hidden = !detectedImage;
  ui['resource-raw'].hidden = true;
  setText('resource-text','');
  let kind = pdf ? 'PDF' : detectedImage ? 'Image en lecture seule' : 'Fichier binaire ou format sans aperçu';
  const format = formatOf(file.path,file.bytes);
  function showRaw(open) {
    try {
      setText('resource-text',decodeText(file.bytes));
      ui['resource-raw'].hidden = false;
      ui['resource-raw'].open = open;
    } catch { /* Le fichier reste disponible en téléchargement. */ }
  }

  const companions = format === 'sqlite' && workingProject(project).files.some(source =>
    ['-wal','-shm','-journal'].some(suffix => source.path === file.path + suffix));
  const text = ['txt','md','obj','kml','ics','xml','log'].includes(extension);
  if (resourceViewer.show(file,{companions,binary:!text && !detectedImage && !pdf})) {
    if (format !== 'png') ui['resource-image'].hidden = true;
    kind = format === 'sqlite' ? 'Base SQLite · fichier binaire en lecture seule' : 'Ressource en lecture seule';
    if (format === 'csv' && file.bytes.length <= limits.python) showRaw(false);
  } else if (detectedImage) {
    ui['resource-image'].src = resourceUrl;
    ui['resource-image'].alt = file.path;
  } else if (text && file.bytes.length <= limits.python) {
    showRaw(true);
    if (!ui['resource-raw'].hidden) kind = 'Texte en lecture seule';
  }
  const origin = project.resources?.some(source => source.path === file.path) ? 'Copie intégrée' : 'Original';
  setText('resource-info',`${origin} · ${kind} · ${file.bytes.length.toLocaleString('fr-FR')} octets`);
}

function selectFile(file) {
  resourceViewer.clear();
  if (resourceUrl) {
    ui['resource-image'].removeAttribute('src');
    URL.revokeObjectURL(resourceUrl);
    resourceUrl = undefined;
  }
  active = file;
  const editable = isPython(file.path);
  ui['editor-pane'].hidden = !editable;
  ui.resource.hidden = editable;
  setText('file-title',file.path);
  setText('file-kind',editable ? 'Python' : 'Ressource');
  if (editable) ui.code.value = draftEdits.get(file.path) ?? currentSaved(file);
  else showResource(file);
  renderStates();
}

function renderProject(data,keepEdits = false) {
  const previous = active?.path;
  if (project?.id !== data.project.id) {
    engine.reset();
    externalOverrides.clear();
    ui['python-input'].value = '';
    const {files} = workingProject(data.project);
    ui['python-sqlite'].checked = files.some(file => formatOf(file.path,file.bytes) === 'sqlite');
    ui['python-pillow'].checked = files.some(file => formatOf(file.path,file.bytes) === 'png');
    ui['python-matplotlib'].checked = files.some(file => isPython(file.path) &&
      /(?:^|\n)\s*(?:from|import)\s+(?:matplotlib|mpl_toolkits)\b/.test(decodeText(file.bytes)));
  }
  ({project,drafts:saved} = data);
  const {files} = workingProject(project);
  ui['image-policy-label'].hidden = !files.some(file => formatOf(file.path,file.bytes) === 'png');
  if (!keepEdits) draftEdits.clear();
  dependencyScans.clear();
  for (const file of files) if (isPython(file.path)) scanDependencies(file,draftEdits.get(file.path) ?? currentSaved(file));
  refreshDependencies();
  fileButtons.clear();
  setText('project-title',project.title);
  ui.entry.replaceChildren(...files.filter(file => isPython(file.path)).map(file => new Option(file.path,file.path)));
  ui.entry.value = project.entryPoint;
  ui.files.replaceChildren(...files.map(file => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const name = document.createElement('span');
    button.className = 'file';
    button.type = 'button';
    name.textContent = file.path;
    button.append(name,document.createElement('small'));
    button.addEventListener('click',() => selectFile(file));
    fileButtons.set(file.path,button);
    item.append(button);
    return item;
  }));
  ui.workspace.hidden = false;
  selectFile(files.find(file => keepEdits && file.path === previous) ?? files.find(file => file.path === project.entryPoint) ?? files[0]);
}

async function refreshProjects() {
  const projects = await storage.list();
  const counts = new Map();
  for (const {title} of projects) counts.set(title,(counts.get(title) ?? 0) + 1);
  ui.projects.replaceChildren(new Option('Aucun projet sélectionné',''),
    ...projects.map(({id,title}) => new Option(counts.get(title) > 1 ? `${title} · ${id.slice(0,8)}` : title,id)));
  ui.projects.options[0].disabled = true;
}

async function openImported(next) {
  if (!await canSwitch(next.id)) return;
  if (project?.id !== next.id) {
    await storage.register(next);
    await refreshProjects();
    renderProject(await storage.load(next.id));
  }
  status(`Projet ouvert · ${project.files.length} fichiers`);
}

function download(blob,name) {
  const href = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), {href,download:name});
  link.click();
  setTimeout(() => URL.revokeObjectURL(href),30000);
}

ui.demo.addEventListener('click',() => act(async () => openImported(makeProject('demo-v1','Projet exemple',[
  {path:'main.py',bytes:encoder.encode('from message import MESSAGE\n\nprint(MESSAGE)\n')},
  {path:'message.py',bytes:encoder.encode('MESSAGE = "Bonjour !"\n')},
  {path:'ressources/donnees.csv',bytes:encoder.encode('nom,valeur\nbleu,3\nvert,5\n')},
  {path:'ressources/donnee.bin',bytes:Uint8Array.of(0,255,1,128)}
]))));

function loadExample(button,path,name) {
  ui[button].addEventListener('click',() => act(async () => {
    const response = await fetch(new URL(path,import.meta.url));
    if (!response.ok) throw new Error('L’exemple est indisponible.');
    await openImported(await readProject(new File([await response.blob()],name)));
  }));
}

loadExample('data-demo','./exemple-donnees.zip','Exemple de données.zip');
loadExample('image-demo','./exemple-images.zip','Exemple d’images.zip');
loadExample('figure-demo','./exemple-figures.zip','Exemple de figures.zip');
loadExample('calendar-demo','./exemple-calendrier.zip','Exemple de calendrier.zip');

ui.archive.addEventListener('change',() => {
  const file = ui.archive.files[0];
  ui.archive.value = '';
  if (file) void act(async () => {
    status('Lecture du ZIP…');
    await openImported(await readProject(file));
    if (ui.status.textContent === 'Lecture du ZIP…') status('Import annulé.');
  });
});

ui.projects.addEventListener('change',() => {
  const id = ui.projects.value;
  void act(async () => {
    if (!await canSwitch(id)) return;
    const next = await storage.load(id);
    await storage.select(id);
    renderProject(next);
    status(`Projet ouvert · ${project.files.length} fichiers`);
  });
});

ui.entry.addEventListener('change',() => {
  const entryPoint = ui.entry.value;
  void act(async () => {
    await storage.setEntry(project.id,entryPoint);
    project.entryPoint = entryPoint;
    status('Point d’entrée enregistré.');
    renderStates();
  });
});

ui.code.addEventListener('input',() => {
  const content = ui.code.value;
  if (content === currentSaved(active)) draftEdits.delete(active.path);
  else draftEdits.set(active.path,content);
  scanDependencies(active,content);
  if (!engine.active) refreshDependencies();
  renderStates();
});

ui.save.addEventListener('click',() => act(async () => {
  const content = draftEdits.get(active.path);
  if (content === undefined) return;
  if (encoder.encode(content).length > limits.python) throw new Error('Un fichier Python est limité à 2 Mio.');
  if (content.includes('\0')) throw new Error('Le fichier Python contient un caractère nul.');
  const value = content === original(active) ? undefined : content;
  await storage.save(project.id,active.path,value);
  if (value === undefined) saved.delete(active.path);
  else saved.set(active.path,value);
  draftEdits.delete(active.path);
  status(`${active.path} enregistré.`);
  renderStates();
}));

ui.reset.addEventListener('click',() => act(async () => {
  if (!await confirmAction('Restaurer le projet ?', 'Les brouillons enregistrés et les modifications en cours de ce projet seront supprimés.', 'Restaurer les originaux')) return;
  await storage.restore(project.id);
  engine.reset();
  renderProject(await storage.load(project.id));
  status('Originaux restaurés.');
}));

function effectiveEdits() {
  const edits = new Map(saved);
  for (const file of project.files) {
    if (!draftEdits.has(file.path)) continue;
    const content = draftEdits.get(file.path);
    if (content === original(file)) edits.delete(file.path);
    else edits.set(file.path,content);
  }
  return edits;
}

ui['python-run'].addEventListener('click',() => {
  if (busy || !project || engine.active) return;
  try {
    refreshDependencies();
    engine.run(createSnapshot(workingProject(project),effectiveEdits()),ui['python-input'].value,
      {sqlite:ui['python-sqlite'].checked,pillow:ui['python-pillow'].checked,matplotlib:ui['python-matplotlib'].checked,
        external:[...dependencyControls].filter(([,control])=>control.checkbox.checked).map(([name])=>name)});
  } catch (error) {
    status(error.message,true);
  }
});
ui['python-stop'].addEventListener('click',() => engine.stop());
window.addEventListener('pagehide',() => engine.reset());

function addResult(file) {
  return act(async () => {
    if (!await confirmAction('Intégrer ce résultat ?', `${file.path} sera ajouté ou remplacé dans la copie de travail. L’original restera disponible après restauration.`, 'Intégrer au projet')) return;
    await storage.integrate(project.id,file);
    renderProject(await storage.load(project.id),true);
    status(`${file.path} intégré au projet.`);
  });
}

ui.export.addEventListener('click',() => act(async () => {
  const effective = workingProject(project);
  const blob = await exportProject(effective,effectiveEdits());
  const safeName = project.title.replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/^[.-]+|[.-]+$/g,'') || 'projet';
  download(blob,`${safeName}.zip`);
  const containsJournal = effective.files.some(file => isSidecar(file.path) ||
    (formatOf(file.path,file.bytes) === 'sqlite' && file.bytes[18] === 2));
  status(containsJournal ? 'ZIP exporté. Les ressources d’origine en mode WAL ou leurs journaux sont conservés sans normalisation.' : 'ZIP exporté.');
}));

ui['resource-image'].addEventListener('error', () => {
  if (!resourceUrl || ui['resource-image'].hidden) return;
  ui['resource-image'].hidden = true;
  setText('resource-info','Image illisible. La ressource reste disponible en téléchargement.');
});

window.addEventListener('beforeunload',event => {
  if (!draftEdits.size) return;
  event.preventDefault();
  event.returnValue = '';
});

async function start() {
  try {
    storage = await openStorage();
    await refreshProjects();
    const id = await storage.selected();
    if (id) {
      renderProject(await storage.load(id));
      ui.projects.value = id;
    }
    status('');
  } catch {
    storage = undefined;
    status('Stockage local indisponible. Autorisez le stockage du navigateur puis rechargez cette page.',true);
  } finally {
    busy = false;
    syncControls();
  }
}
void start();
